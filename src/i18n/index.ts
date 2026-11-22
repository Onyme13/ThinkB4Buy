import { getLocales } from 'expo-localization';
import { de } from './de';
import { en } from './en';
import { fr, type Messages } from './fr';

export type Language = 'fr' | 'de' | 'en';
export const LANGUAGES: Language[] = ['fr', 'de', 'en'];
/** Nom de chaque langue dans sa propre langue (non traduit, volontairement). */
export const LANGUAGE_NAMES: Record<Language, string> = { fr: 'Français', de: 'Deutsch', en: 'English' };

const DICTIONARIES: Record<Language, Messages> = { fr, de, en };

export type MessageKey = keyof Messages;
/** Arguments attendus par une clé : aucun pour un texte simple, ceux de la fonction sinon. */
export type MessageArgs<K extends MessageKey> = Messages[K] extends (...args: infer A) => string ? A : [];
export type Translate = <K extends MessageKey>(key: K, ...args: MessageArgs<K>) => string;

export function makeTranslate(lang: Language): Translate {
  const dict = DICTIONARIES[lang];
  return (key, ...args) => {
    const message = dict[key] as string | ((...a: unknown[]) => string);
    return typeof message === 'function' ? message(...args) : message;
  };
}

function deviceLocale() {
  try {
    return getLocales()[0];
  } catch {
    return undefined;
  }
}

/** Langue effective : celle choisie, ou celle du téléphone (anglais si non prise en charge). */
export function resolveLanguage(preference: Language | 'system'): Language {
  if (preference !== 'system') return preference;
  const code = deviceLocale()?.languageCode;
  return LANGUAGES.includes(code as Language) ? (code as Language) : 'en';
}

/** Locale pour les dates et les montants, ex. "fr-CH" : langue de l'app + région du téléphone. */
export function localeFor(lang: Language): string {
  const region = deviceLocale()?.regionCode;
  if (region) return `${lang}-${region}`;
  return { fr: 'fr-FR', de: 'de-DE', en: 'en-US' }[lang];
}

// --- Langue courante pour le code hors composants (notifications, formatage) ---
// Mise à jour par SettingsProvider dès que la langue change.
let currentLanguage: Language = 'fr';
let currentLocale = 'fr-CH';
let currentTranslate: Translate = makeTranslate('fr');

export function setCurrentLanguage(lang: Language): void {
  currentLanguage = lang;
  currentLocale = localeFor(lang);
  currentTranslate = makeTranslate(lang);
}

export const getLanguage = () => currentLanguage;
export const getLocale = () => currentLocale;
export const t: Translate = (key, ...args) => currentTranslate(key, ...args);
