import type { ProductInfo } from '../types';

const USER_AGENT =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

/** Extrait le premier lien http(s) d'un texte (ex. texte partagé "Regarde ça https://..."). */
export function extractUrl(text: string): string | undefined {
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  return match?.[0].replace(/[).,;!?]+$/, '');
}

export function hostnameOf(url: string): string {
  const match = url.match(/^https?:\/\/([^/?#:]+)/i);
  return (match?.[1] ?? url).replace(/^www\./i, '').toLowerCase();
}

/**
 * Nom lisible des boutiques suisses courantes (et de quelques internationales), quand la page
 * ne donne pas de og:site_name. Clé = domaine sans « www. » ; les sous-domaines sont reconnus.
 */
const KNOWN_SHOPS: Record<string, string> = {
  'galaxus.ch': 'Galaxus',
  'digitec.ch': 'Digitec',
  'ricardo.ch': 'Ricardo',
  'manor.ch': 'Manor',
  'brack.ch': 'Brack',
  'interdiscount.ch': 'Interdiscount',
  'microspot.ch': 'Microspot',
  'fust.ch': 'Fust',
  'mediamarkt.ch': 'MediaMarkt',
  'tutti.ch': 'tutti.ch',
  'anibis.ch': 'anibis.ch',
  'coop.ch': 'Coop',
  'migros.ch': 'Migros',
  'doitbaumarkt.ch': 'Do it + Garden',
  'jumbo.ch': 'Jumbo',
  'pfister.ch': 'Pfister',
  'conforama.ch': 'Conforama',
  'jelmoli.ch': 'Jelmoli',
  'globus.ch': 'Globus',
  'ochsnersport.ch': 'Ochsner Sport',
  'sportxx.ch': 'SportX',
  'qoqa.ch': 'QoQa',
  'zalando.ch': 'Zalando',
  'decathlon.ch': 'Decathlon',
  'ikea.com': 'IKEA',
  'amazon.de': 'Amazon',
  'amazon.fr': 'Amazon',
  'aliexpress.com': 'AliExpress',
};

/** Sites de ventes flash : l'offre ne dure qu'un ou deux jours. */
const FLASH_SALE_SITES = ['qoqa.ch'];

export function isFlashSaleSite(url: string): boolean {
  const host = hostnameOf(url);
  return FLASH_SALE_SITES.some((d) => host === d || host.endsWith(`.${d}`));
}

/** Nom de la boutique : connu, sinon le domaine (ex. "shop.example.com"). */
export function shopName(url: string): string {
  const host = hostnameOf(url);
  const known = Object.keys(KNOWN_SHOPS).find((d) => host === d || host.endsWith(`.${d}`));
  return known ? KNOWN_SHOPS[known] : host;
}

/**
 * Devine un nom d'objet à partir de l'adresse, pour les sites qui bloquent la lecture
 * (ex. Ricardo : /fr/a/iphone-13-pro-128-go-1285464412/ → « Iphone 13 pro 128 go »).
 */
export function titleFromUrl(url: string): string | undefined {
  const path = url.replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*$/, '');
  const segments = path
    .split('/')
    .map((seg) => {
      try {
        return decodeURIComponent(seg);
      } catch {
        return seg;
      }
    })
    .map((seg) => seg.replace(/\.(html?|php|aspx?)$/i, ''))
    // identifiant numérique final (« -1285464412 ») et segments purement techniques
    .map((seg) => seg.replace(/[-_]\d{5,}$/, ''))
    .filter((seg) => /[a-zà-ÿ]{3,}/i.test(seg) && seg.includes('-'));
  const best = segments.sort((a, b) => b.length - a.length)[0];
  if (!best) return undefined;
  const words = best.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Texte qui accompagne un lien partagé (souvent le titre de la page), sans le lien ni les
 * formules d'appel courantes. undefined s'il ne reste rien d'utile.
 */
export function titleFromSharedText(text: string, url: string): string | undefined {
  const rest = text
    .replace(url, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(
      /^(regarde (ça|cet article)|découvre|schau (dir )?(das|mal|diesen artikel)( an)?|check (this|it) out|look at this)\b[^:]*:?/i,
      '',
    )
    .replace(/\s+/g, ' ')
    .replace(/^[\s:|–-]+|[\s:|–-]+$/g, '')
    .trim();
  return rest.length >= 3 ? rest.slice(0, 120) : undefined;
}

function absolutize(src: string, base: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith('//')) return 'https:' + src;
  const origin = base.match(/^https?:\/\/[^/?#]+/i)?.[0] ?? '';
  if (src.startsWith('/')) return origin + src;
  const dir = base.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  return dir + src;
}

// Entités nommées les plus fréquentes sur les sites francophones (&amp; est traité en dernier).
const NAMED_ENTITIES: Record<string, string> = {
  quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', euro: '€', pound: '£', copy: '©', reg: '®',
  trade: '™', deg: '°', laquo: '«', raquo: '»', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
  hellip: '…', ndash: '–', mdash: '—', middot: '·', times: '×',
  agrave: 'à', acirc: 'â', auml: 'ä', eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë',
  icirc: 'î', iuml: 'ï', ocirc: 'ô', ouml: 'ö', ugrave: 'ù', ucirc: 'û', uuml: 'ü', ccedil: 'ç',
  Agrave: 'À', Eacute: 'É', Egrave: 'È', Ecirc: 'Ê', Ccedil: 'Ç', oelig: 'œ', szlig: 'ß',
};

export function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-zA-Z]+);/g, (m, name: string) => (name === 'amp' ? m : (NAMED_ENTITIES[name] ?? m)))
    .replace(/&amp;/g, '&')
    .trim();
}

/**
 * "1 299,90 €" → 1299.9 ; "CHF 1'299.90" → 1299.9 ; "1,299.90" → 1299.9
 * Formats suisses : "Fr. 49.90" → 49.9 ; "CHF 1’299.–" → 1299 ; "49.–" → 49
 */
export function parsePrice(raw: unknown): number | undefined {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw > 0 ? raw : undefined;
  if (typeof raw !== 'string') return undefined;
  // Seul le premier nombre compte : le point de « Fr. » ne doit pas devenir une décimale.
  const token = raw.match(/\d[\d\s  '’.,]*/)?.[0];
  if (!token) return undefined;
  let s = token.replace(/[^\d.,]/g, '').replace(/[.,]+$/, ''); // « 49.– » → « 49 »
  if (!s) return undefined;
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > lastDot) {
    // La virgule est le séparateur décimal si elle est suivie de 1-2 chiffres.
    s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else {
    s = s.replace(/,/g, '');
  }
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function guessCurrency(text: string): string | undefined {
  if (/€|EUR/.test(text)) return 'EUR';
  if (/CHF|\bFr\.|\bSFr\b/.test(text)) return 'CHF';
  if (/£|GBP/.test(text)) return 'GBP';
  if (/\$|USD/.test(text)) return 'USD';
  return undefined;
}

/** Lit toutes les balises <meta> en une table nom -> contenu (première occurrence gagnante). */
function readMetaTags(html: string): Map<string, string> {
  const metas = new Map<string, string>();
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const attrs: Record<string, string> = {};
    for (const m of tag.matchAll(/([a-zA-Z:_-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
      attrs[m[1].toLowerCase()] = m[3] ?? m[4] ?? '';
    }
    const key = (attrs.property ?? attrs.name ?? attrs.itemprop)?.toLowerCase();
    if (key && attrs.content && !metas.has(key)) metas.set(key, decodeEntities(attrs.content));
  }
  return metas;
}

type Json = Record<string, unknown>;

function asArray<T>(v: T | T[] | undefined | null): T[] {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}

/** Cherche un objet schema.org "Product" dans les blocs JSON-LD de la page. */
function findJsonLdProduct(html: string): Json | undefined {
  const blocks = html.matchAll(
    /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );
  for (const block of blocks) {
    let data: unknown;
    try {
      data = JSON.parse(block[1].trim());
    } catch {
      continue;
    }
    const queue: unknown[] = [data];
    while (queue.length) {
      const node = queue.shift();
      if (Array.isArray(node)) {
        queue.push(...node);
      } else if (node && typeof node === 'object') {
        const obj = node as Json;
        const types = asArray(obj['@type'] as string | string[]);
        if (types.some((t) => /product/i.test(String(t)))) return obj;
        if (obj['@graph']) queue.push(obj['@graph']);
        if (obj.mainEntity) queue.push(obj.mainEntity);
      }
    }
  }
  return undefined;
}

/** Nom de marque schema.org : texte, ou objet { name }, éventuellement en tableau. */
function brandName(brand: unknown): string | undefined {
  const first = asArray(brand as unknown)[0];
  const name = typeof first === 'string' ? first : (first as Json | undefined)?.name;
  return typeof name === 'string' && name.trim() ? decodeEntities(name) : undefined;
}

/**
 * Ajoute la marque devant le nom quand le site la sépare (Galaxus, Digitec, Manor…) :
 * « Ultimate Multi-Drink » + « SodaStream » → « SodaStream Ultimate Multi-Drink ».
 * Une marque toute en minuscules (« dyson ») reçoit une majuscule.
 */
export function withBrand(title: string, brand: string | undefined): string {
  if (!brand || title.toLowerCase().includes(brand.toLowerCase())) return title;
  const pretty = brand === brand.toLowerCase() ? brand.charAt(0).toUpperCase() + brand.slice(1) : brand;
  return `${pretty} ${title}`;
}

function infoFromJsonLd(product: Json): ProductInfo {
  const info: ProductInfo = {};
  if (typeof product.name === 'string') info.title = withBrand(decodeEntities(product.name), brandName(product.brand));

  const image = asArray(product.image as unknown)[0];
  if (typeof image === 'string') info.imageUrl = image;
  else if (image && typeof image === 'object' && typeof (image as Json).url === 'string') {
    info.imageUrl = (image as Json).url as string;
  }

  for (const offer of asArray(product.offers as Json | Json[])) {
    const spec = asArray(offer.priceSpecification as Json | Json[])[0];
    const price = parsePrice(offer.price ?? offer.lowPrice ?? spec?.price);
    if (price !== undefined) {
      info.price = price;
      const cur = offer.priceCurrency ?? spec?.priceCurrency;
      if (typeof cur === 'string') info.currency = cur.toUpperCase();
      break;
    }
  }
  return info;
}

/** Date de fin de l'offre JSON-LD (priceValidUntil), en ms. */
function offerEndsAt(product: Json): number | undefined {
  for (const offer of asArray(product.offers as Json | Json[])) {
    const until = typeof offer.priceValidUntil === 'string' ? Date.parse(offer.priceValidUntil) : NaN;
    if (Number.isFinite(until)) return until;
  }
  return undefined;
}

/**
 * Image principale affichée dans la page, quand aucune balise ne la donne.
 * QoQa : une offre terminée perd og:image et son JSON-LD, mais garde
 * <img data-testid="offer-cover-image" src="…">.
 */
function coverImage(html: string): string | undefined {
  const tag = html.match(/<img\b[^>]*data-testid=["']offer-cover-image["'][^>]*>/i)?.[0];
  const src = tag?.match(/\ssrc=["']([^"']+)["']/i)?.[1];
  return src && !src.startsWith('data:') ? decodeEntities(src) : undefined;
}

/**
 * Télécharge la page et essaie d'en extraire nom, prix, image et site.
 * Ordre de priorité : JSON-LD schema.org > balises Open Graph / meta > heuristiques.
 * Les sites protégés contre les robots peuvent ne rien renvoyer : l'utilisateur complète à la main.
 */
export async function fetchProductInfo(url: string): Promise<ProductInfo> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let html: string;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'fr-CH,fr;q=0.9,en;q=0.8',
      },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Le site a répondu ${res.status}`);
    html = await res.text();
  } finally {
    clearTimeout(timeout);
  }

  const metas = readMetaTags(html);
  const product = findJsonLdProduct(html);
  const ld = product ? infoFromJsonLd(product) : {};

  const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const title =
    ld.title ??
    metas.get('og:title') ??
    metas.get('twitter:title') ??
    (titleTag ? decodeEntities(titleTag) : undefined);

  const rawImage =
    ld.imageUrl ??
    metas.get('og:image') ??
    metas.get('og:image:url') ??
    metas.get('twitter:image') ??
    coverImage(html);

  let price =
    ld.price ??
    parsePrice(metas.get('product:price:amount')) ??
    parsePrice(metas.get('og:price:amount')) ??
    parsePrice(metas.get('price'));
  let currency =
    ld.currency ??
    metas.get('product:price:currency') ??
    metas.get('og:price:currency') ??
    metas.get('pricecurrency');

  // Heuristique pour les pages type Amazon : <span class="a-offscreen">29,99 €</span>.
  // Il peut y en avoir plusieurs (et pas toutes des prix) : on prend la première lisible.
  if (price === undefined) {
    for (const m of html.matchAll(/class="a-offscreen"[^>]*>([^<]+)</g)) {
      const text = decodeEntities(m[1]);
      const candidate = parsePrice(text);
      if (candidate !== undefined) {
        price = candidate;
        currency ??= guessCurrency(text);
        break;
      }
    }
  }

  return {
    title: title?.replace(/\s+/g, ' ').trim() || undefined,
    price,
    currency: currency?.toUpperCase(),
    imageUrl: rawImage ? absolutize(rawImage, url) : undefined,
    siteName: metas.get('og:site_name') ?? shopName(url),
    // Seulement pour les ventes flash : ailleurs, priceValidUntil ne veut pas dire que l'objet
    // disparaît (souvent une date arbitraire en fin d'année).
    flashSaleEndsAt: product && isFlashSaleSite(url) ? offerEndsAt(product) : undefined,
  };
}
