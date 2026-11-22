import { LANGUAGES, makeTranslate, resolveLanguage, setCurrentLanguage, type MessageKey } from '../src/i18n';
import { de } from '../src/i18n/de';
import { en } from '../src/i18n/en';
import { fr } from '../src/i18n/fr';
import { formatRemaining, setDefaultCurrency, sumByCurrency } from '../src/lib/format';

const DAY = 86_400_000;

describe('dictionnaires', () => {
  const keys = Object.keys(fr) as MessageKey[];

  it.each([
    ['de', de],
    ['en', en],
  ])('%s a exactement les mêmes clés que fr, avec le même type', (_, dict) => {
    expect(Object.keys(dict).sort()).toEqual([...keys].sort());
    for (const k of keys) expect(typeof dict[k]).toBe(typeof fr[k]);
  });

  it.each(LANGUAGES)('%s : aucun texte vide, fonctions appelables', (lang) => {
    const t = makeTranslate(lang) as (key: MessageKey, ...args: unknown[]) => string;
    for (const k of keys) {
      // valeurs d'exemple suffisantes pour toutes les signatures (nombres, textes)
      const out = t(k, 2, 3);
      expect(typeof out).toBe('string');
      expect(out.trim().length).toBeGreaterThan(0);
      expect(out).not.toMatch(/undefined|NaN|\[object/);
    }
  });
});

describe('traduction', () => {
  it('passe les variables et gère le pluriel', () => {
    expect(makeTranslate('fr')('item.due.title', 1)).toBe('Ça fait 1 jour. Toujours envie ?');
    expect(makeTranslate('fr')('item.due.title', 3)).toBe('Ça fait 3 jours. Toujours envie ?');
    expect(makeTranslate('en')('item.due.title', 1)).toBe('It’s been 1 day. Still want it?');
    expect(makeTranslate('de')('item.due.title', 4)).toBe('Schon 4 Tage. Willst du es immer noch?');
  });

  it('libellés des délais', () => {
    expect([3, 7, 14, 30].map((d) => makeTranslate('fr')('delay.days', d))).toEqual([
      '3 jours',
      '1 semaine',
      '2 semaines',
      '1 mois',
    ]);
    expect(makeTranslate('de')('delay.days', 30)).toBe('1 Monat');
    expect(makeTranslate('en')('delay.days', 7)).toBe('1 week');
  });

  it('resolveLanguage : choix explicite, ou langue prise en charge pour « système »', () => {
    expect(resolveLanguage('de')).toBe('de');
    expect(LANGUAGES).toContain(resolveLanguage('system'));
  });
});

describe('formatage selon la langue courante', () => {
  afterAll(() => setCurrentLanguage('fr'));

  it.each([
    ['fr', 'dans 3 j'],
    ['de', 'in 3 Tagen'],
    ['en', 'in 3 days'],
  ] as const)('%s : %s', (lang, expected) => {
    setCurrentLanguage(lang);
    expect(formatRemaining(3 * DAY)).toBe(expected);
  });

  it('durées courtes', () => {
    setCurrentLanguage('fr');
    expect(formatRemaining(0)).toBe('maintenant');
    expect(formatRemaining(5 * 60_000)).toBe('dans 5 min');
    expect(formatRemaining(26 * 3_600_000)).toBe('dans 1 j 2 h');
  });

  it('la devise par défaut sert au total quand rien n’est chiffré', () => {
    setDefaultCurrency('EUR');
    expect(sumByCurrency([])).toMatch(/€|EUR/);
    setDefaultCurrency('CHF');
    expect(sumByCurrency([])).toMatch(/CHF/);
  });
});
