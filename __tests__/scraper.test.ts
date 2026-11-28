import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  decodeEntities,
  extractUrl,
  fetchProductInfo,
  hostnameOf,
  parsePrice,
  shopName,
  titleFromSharedText,
  titleFromUrl,
  withBrand,
} from '../src/lib/scraper';

const fixture = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');

describe('parsePrice', () => {
  it.each([
    ['1 299,90 €', 1299.9],
    ["CHF 1'299.90", 1299.9],
    ['1,299.90', 1299.9],
    ['1.299,90', 1299.9],
    ['29,99', 29.99],
    ['12.50', 12.5],
    ['1,234', 1234], // virgule suivie de 3 chiffres = séparateur de milliers
    ['59.95', 59.95],
    [59.95, 59.95],
    [149, 149],
  ])('%p → %p', (input, expected) => {
    expect(parsePrice(input)).toBe(expected);
  });

  it('lit "1.234" comme 1,234 (format des données structurées, point décimal)', () => {
    expect(parsePrice('1.234')).toBe(1.234);
  });

  it.each([['gratuit'], [''], ['0'], [0], [-5], [NaN], [null], [undefined], [{}]])(
    'renvoie undefined pour %p',
    (input) => {
      expect(parsePrice(input)).toBeUndefined();
    },
  );
});

describe('extractUrl', () => {
  it('extrait un lien seul', () => {
    expect(extractUrl('https://www.galaxus.ch/fr/s1/product/123')).toBe('https://www.galaxus.ch/fr/s1/product/123');
  });

  it('extrait le lien d’un texte partagé par un navigateur', () => {
    expect(extractUrl('Casque X200 | Boutique https://shop.example.com/casque?id=4 ')).toBe(
      'https://shop.example.com/casque?id=4',
    );
  });

  it('retire la ponctuation collée à la fin', () => {
    expect(extractUrl('Regarde ça : https://www.galaxus.ch/fr/s1/product/123. Cool !')).toBe(
      'https://www.galaxus.ch/fr/s1/product/123',
    );
    expect(extractUrl('(voir http://example.com/a)')).toBe('http://example.com/a');
  });

  it('prend le premier lien', () => {
    expect(extractUrl('https://a.com/1 et https://b.com/2')).toBe('https://a.com/1');
  });

  it('renvoie undefined sans lien', () => {
    expect(extractUrl('pas de lien ici')).toBeUndefined();
    expect(extractUrl('ftp://example.com')).toBeUndefined();
  });
});

describe('hostnameOf', () => {
  it.each([
    ['https://www.amazon.fr/dp/B0', 'amazon.fr'],
    ['http://shop.example.com:8080/x', 'shop.example.com'],
    ['https://ikea.com?x=1', 'ikea.com'],
  ])('%s → %s', (url, host) => {
    expect(hostnameOf(url)).toBe(host);
  });
});

describe('decodeEntities', () => {
  it('décode les entités numériques et nommées', () => {
    expect(decodeEntities('Caf&eacute; &#233; &#xE9; &laquo;ok&raquo; 10&nbsp;&euro;')).toBe('Café é é «ok» 10 €');
  });

  it('ne double-décode pas &amp;', () => {
    expect(decodeEntities('&amp;eacute; &amp; &inconnue;')).toBe('&eacute; & &inconnue;');
  });
});

describe('fetchProductInfo (pages enregistrées)', () => {
  const realFetch = global.fetch;
  let fetchMock: jest.Mock;

  function serve(html: string, status = 200) {
    fetchMock = jest.fn().mockResolvedValue({ ok: status < 400, status, text: async () => html });
    global.fetch = fetchMock;
  }

  afterEach(() => {
    global.fetch = realFetch;
  });

  it('JSON-LD Product (type IKEA) : prioritaire sur Open Graph', async () => {
    serve(fixture('jsonld-product.html'));
    await expect(fetchProductInfo('https://www.ikea.com/ch/fr/p/billy-00263850/')).resolves.toEqual({
      title: 'BILLY Bibliothèque - blanc 80x28x202 cm',
      price: 59.95,
      currency: 'CHF',
      imageUrl: 'https://www.ikea.com/images/billy__s5.jpg',
      siteName: 'IKEA',
    });
  });

  it('JSON-LD dans un @graph, offres multiples, bloc invalide ignoré', async () => {
    serve(fixture('jsonld-graph.html'));
    await expect(fetchProductInfo('https://www.boutique.example/casque')).resolves.toEqual({
      title: 'Casque Bluetooth X200',
      price: 149,
      currency: 'EUR',
      imageUrl: 'https://cdn.example.com/x200.png',
      siteName: 'boutique.example',
    });
  });

  it('Open Graph seul : entités décodées, image relative rendue absolue', async () => {
    serve(fixture('opengraph-only.html'));
    await expect(fetchProductInfo('https://shop.example.com/fr/canape?id=3')).resolves.toEqual({
      title: 'Canapé 3 places "Oslo" & coussins',
      price: 1299.9,
      currency: 'EUR',
      imageUrl: 'https://shop.example.com/media/oslo.jpg',
      siteName: 'shop.example.com',
    });
  });

  it('page type Amazon : prix dans a-offscreen, devise devinée, titre nettoyé', async () => {
    serve(fixture('amazon-like.html'));
    await expect(fetchProductInfo('https://www.amazon.fr/dp/B0TEST')).resolves.toEqual({
      title: 'Gourde isotherme 500 ml : Amazon.fr: Sports et Loisirs',
      price: 24.99,
      currency: 'EUR',
      imageUrl: 'https://m.media-amazon.com/images/gourde.jpg',
      siteName: 'Amazon',
    });
  });

  it('page sans infos produit : seulement le titre et le site', async () => {
    serve(fixture('bare.html'));
    await expect(fetchProductInfo('https://example.org/page')).resolves.toEqual({
      title: 'Page sans infos produit',
      price: undefined,
      currency: undefined,
      imageUrl: undefined,
      siteName: 'example.org',
    });
  });

  it('envoie un User-Agent de navigateur mobile', async () => {
    serve(fixture('bare.html'));
    await fetchProductInfo('https://example.org/page');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://example.org/page');
    expect(init.headers['User-Agent']).toMatch(/Android/);
  });

  it('lève une erreur lisible si le site refuse (ex. 403)', async () => {
    serve('Forbidden', 403);
    await expect(fetchProductInfo('https://www.decathlon.ch/p/1')).rejects.toThrow('Le site a répondu 403');
  });
});

describe('marché suisse', () => {
  describe('formats de prix suisses', () => {
    it.each([
      ['Fr. 49.90', 49.9],
      ['CHF 1’299.90', 1299.9],
      ["CHF 1'299.–", 1299],
      ['49.–', 49],
      ['SFr 12.50', 12.5],
      ['CHF 1 299.95', 1299.95],
      ['statt CHF 1’499.– jetzt', 1499],
    ])('%p → %p', (input, expected) => {
      expect(parsePrice(input)).toBe(expected);
    });
  });

  describe('nom des boutiques', () => {
    it.each([
      ['https://www.galaxus.ch/fr/s2/product/x-123', 'Galaxus'],
      ['https://www.digitec.ch/de/s1/product/x-123', 'Digitec'],
      ['https://www.ricardo.ch/fr/a/x-1285464412/', 'Ricardo'],
      ['https://www.manor.ch/fr/p/10004216382', 'Manor'],
      ['https://m.ricardo.ch/de/a/x-1/', 'Ricardo'],
      ['https://www.brack.ch/x', 'Brack'],
      ['https://www.qoqa.ch/fr/offers/98905', 'QoQa'],
      ['https://shop.example.com/x', 'shop.example.com'],
    ])('%s → %s', (url, name) => {
      expect(shopName(url)).toBe(name);
    });
  });

  describe('marque ajoutée au nom', () => {
    it('ajoute la marque absente du nom', () => {
      expect(withBrand('Ultimate Multi-Drink', 'SodaStream')).toBe('SodaStream Ultimate Multi-Drink');
    });
    it('met une majuscule à une marque toute en minuscules', () => {
      expect(withBrand('Lisseur sans fil', 'dyson')).toBe('Dyson Lisseur sans fil');
    });
    it('ne double pas une marque déjà présente, garde la casse voulue (iPhone…)', () => {
      expect(withBrand('Apple iPhone 16', 'Apple')).toBe('Apple iPhone 16');
      expect(withBrand('Rival Pro WL', 'SteelSeries')).toBe('SteelSeries Rival Pro WL');
      expect(withBrand('Rival', undefined)).toBe('Rival');
    });
  });

  describe('nom de secours quand la page est bloquée (Ricardo)', () => {
    it('depuis l’adresse', () => {
      expect(titleFromUrl('https://www.ricardo.ch/fr/a/iphone-13-pro-128-go-1285464412/')).toBe('Iphone 13 pro 128 go');
      expect(titleFromUrl('https://www.ricardo.ch/de/a/velo-de-course-carbone-taille-56-1301234567/?x=1')).toBe(
        'Velo de course carbone taille 56',
      );
      expect(titleFromUrl('https://www.amazon.fr/dp/B0BDHWDR12')).toBeUndefined();
      expect(titleFromUrl('https://www.manor.ch/fr/p/10004216382')).toBeUndefined();
    });

    it('depuis le texte partagé avec le lien', () => {
      const url = 'https://www.ricardo.ch/fr/a/iphone-1285464412/';
      expect(titleFromSharedText(`iPhone 13 Pro 128 Go bleu alpin ${url}`, url)).toBe('iPhone 13 Pro 128 Go bleu alpin');
      expect(titleFromSharedText(`Schau dir diesen Artikel an: Velo Cube 56 cm ${url}`, url)).toBe('Velo Cube 56 cm');
      expect(titleFromSharedText(url, url)).toBeUndefined();
    });
  });

  describe('pages enregistrées', () => {
    const realFetch = global.fetch;
    const serve = (html: string, status = 200) => {
      global.fetch = jest.fn().mockResolvedValue({ ok: status < 400, status, text: async () => html });
    };
    afterEach(() => {
      global.fetch = realFetch;
    });

    it('Galaxus / Digitec : marque + nom, prix CHF, nom de boutique lisible', async () => {
      serve(fixture('galaxus-like.html'));
      await expect(fetchProductInfo('https://www.galaxus.ch/fr/s2/product/sodastream-78408780')).resolves.toEqual({
        title: 'SodaStream Ultimate Multi-Drink',
        price: 199,
        currency: 'CHF',
        imageUrl: 'https://static01.galaxus.com/productimages/ultimate_sea.jpeg',
        siteName: 'Galaxus',
      });
      serve(fixture('galaxus-like.html'));
      await expect(fetchProductInfo('https://www.digitec.ch/fr/s1/product/x-1')).resolves.toMatchObject({
        siteName: 'Digitec',
      });
    });

    it('Manor : marque en minuscules, prix en texte', async () => {
      serve(fixture('manor-like.html'));
      await expect(fetchProductInfo('https://www.manor.ch/fr/p/10004216382')).resolves.toEqual({
        title: 'Dyson Lisseur sans fil',
        price: 269,
        currency: 'CHF',
        imageUrl: 'https://i8.amplience.net/i/manor/10004216382_01',
        siteName: 'Manor',
      });
    });

    it('QoQa : offre en cours, prix « dès » de la fourchette (AggregateOffer)', async () => {
      serve(fixture('qoqa-offer.html'));
      await expect(fetchProductInfo('https://www.qoqa.ch/fr/offers/98905')).resolves.toEqual({
        title: 'Dreamland Coussins et couvertures chauffants',
        price: 52.9,
        currency: 'CHF',
        imageUrl: 'https://public-storage.qoqa.ch/05nzahpce4vmulp27td6v8ey8bdg',
        siteName: 'QoQa',
        flashSaleEndsAt: Date.parse('2026-11-25T12:15:00+01:00'),
      });
    });

    it('QoQa : date de fin de la vente flash (priceValidUntil)', async () => {
      serve(fixture('qoqa-offer.html'));
      const info = await fetchProductInfo('https://www.qoqa.ch/fr/offers/98905');
      expect(info.flashSaleEndsAt).toBe(Date.parse('2026-11-25T12:15:00+01:00'));
    });

    it('pas de date de fin hors des sites de ventes flash, même avec priceValidUntil', async () => {
      serve(fixture('qoqa-offer.html'));
      const info = await fetchProductInfo('https://www.galaxus.ch/fr/s2/product/x-1');
      expect(info.flashSaleEndsAt).toBeUndefined();
    });

    it('QoQa : offre terminée, plus de prix mais la photo de couverture est retrouvée', async () => {
      serve(fixture('qoqa-ended.html'));
      await expect(fetchProductInfo('https://www.qoqa.ch/fr/offers/90000')).resolves.toEqual({
        title: 'Ravensburger CreArt Magical Light',
        price: undefined,
        currency: undefined,
        imageUrl: 'https://public-storage.qoqa.ch/7u1gg9dmk4ojdnpubye2210jswqb',
        siteName: 'QoQa',
      });
    });

    it('Ricardo : la page captcha (403) est signalée comme un échec', async () => {
      serve(fixture('ricardo-captcha.html'), 403);
      await expect(fetchProductInfo('https://www.ricardo.ch/fr/a/iphone-1285464412/')).rejects.toThrow('403');
    });
  });
});
