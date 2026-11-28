import { CURRENT_VERSION, FutureVersionError, migrate, normalizeItem, type Migration } from '../src/lib/migrations';

const item = (overrides: Record<string, unknown> = {}) => ({
  id: 'a1',
  url: 'https://example.com/p',
  title: 'Lampe',
  price: 39.9,
  currency: 'CHF',
  createdAt: 1_000,
  remindAt: 2_000,
  status: 'waiting',
  snoozeCount: 0,
  ...overrides,
});

describe('migrate', () => {
  it('aucune donnée → liste vide en version courante', () => {
    expect(migrate(null)).toEqual({ version: CURRENT_VERSION, from: CURRENT_VERSION, items: [] });
  });

  it('lit le format historique (tableau sans enveloppe) comme la v1', () => {
    const result = migrate([item()]);
    expect(result.from).toBe(1);
    expect(result.version).toBe(CURRENT_VERSION);
    expect(result.items).toEqual([expect.objectContaining({ id: 'a1', title: 'Lampe', price: 39.9 })]);
  });

  it('lit le format versionné', () => {
    const result = migrate({ version: CURRENT_VERSION, items: [item()] });
    expect(result.from).toBe(CURRENT_VERSION);
    expect(result.items).toHaveLength(1);
  });

  it('applique les migrations dans l’ordre jusqu’à la version cible', () => {
    const migrations: Record<number, Migration> = {
      1: (items) => items.map((it) => ({ ...(it as object), title: `${(it as { title: string }).title} v2` })),
      2: (items) => items.map((it) => ({ ...(it as object), title: `${(it as { title: string }).title} v3` })),
    };
    const result = migrate({ version: 1, items: [item()] }, migrations, 3);
    expect(result).toMatchObject({ version: 3, from: 1 });
    expect(result.items[0].title).toBe('Lampe v2 v3');
  });

  it('refuse s’il manque une étape de migration', () => {
    expect(() => migrate({ version: 1, items: [] }, {}, 2)).toThrow('Migration manquante : v1 → v2');
  });

  it('refuse des données venant d’une version plus récente de l’app', () => {
    expect(() => migrate({ version: CURRENT_VERSION + 1, items: [] })).toThrow(FutureVersionError);
  });

  it('refuse un format inconnu', () => {
    expect(() => migrate({ foo: 'bar' })).toThrow('Format de données inconnu');
    expect(() => migrate('texte')).toThrow('Format de données inconnu');
  });
});

describe('normalizeItem', () => {
  it('garde un objet valide tel quel', () => {
    expect(normalizeItem(item())).toEqual({
      id: 'a1',
      url: 'https://example.com/p',
      title: 'Lampe',
      price: 39.9,
      currency: 'CHF',
      imageUrl: undefined,
      siteName: undefined,
      reason: undefined,
      createdAt: 1_000,
      remindAt: 2_000,
      notificationId: undefined,
      status: 'waiting',
      decidedAt: undefined,
      snoozeCount: 0,
    });
  });

  it('complète les champs manquants ou invalides', () => {
    const result = normalizeItem({ id: 'b2', createdAt: 5_000, status: 'n/importe', price: 'cher', snoozeCount: null });
    expect(result).toMatchObject({
      id: 'b2',
      url: '',
      title: 'Sans nom',
      price: undefined,
      remindAt: 5_000,
      status: 'waiting',
      snoozeCount: 0,
    });
  });

  it('garde la date de fin d’une vente flash si elle est valide', () => {
    expect(normalizeItem(item({ flashSaleEndsAt: 9_000 }))?.flashSaleEndsAt).toBe(9_000);
    expect(normalizeItem(item({ flashSaleEndsAt: 'demain' }))?.flashSaleEndsAt).toBeUndefined();
  });

  it('écarte ce qui est inutilisable', () => {
    expect(normalizeItem(null)).toBeNull();
    expect(normalizeItem('x')).toBeNull();
    expect(normalizeItem({ title: 'sans id' })).toBeNull();
  });

  it('migrate filtre les éléments inutilisables sans perdre les autres', () => {
    expect(migrate([item(), { title: 'sans id' }, 42]).items.map((i) => i.id)).toEqual(['a1']);
  });
});
