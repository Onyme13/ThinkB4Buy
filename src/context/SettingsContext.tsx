import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import {
  makeTranslate,
  resolveLanguage,
  setCurrentLanguage,
  localeFor,
  LANGUAGES,
  type Language,
  type Translate,
} from '../i18n';
import { setDefaultCurrency } from '../lib/format';
import { darkColors, lightColors, type ColorScheme, type Colors } from '../theme';

export type ThemePreference = 'system' | ColorScheme;
export type LanguagePreference = 'system' | Language;

export interface Settings {
  /** Devise des nouveaux objets quand le site n'en indique pas, et des totaux. */
  currency: string;
  theme: ThemePreference;
  language: LanguagePreference;
  /** Le tutoriel du premier lancement a été vu (ou passé). */
  onboardingDone: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  currency: 'CHF',
  theme: 'system',
  language: 'system',
  onboardingDone: false,
};

const SETTINGS_KEY = 'thinkb4buy/settings';

/** Lit les réglages en ignorant toute valeur invalide (on garde alors la valeur par défaut). */
export function parseSettings(raw: string | null): Settings {
  let data: Record<string, unknown> = {};
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object') data = parsed as Record<string, unknown>;
  } catch {
    // réglages illisibles : valeurs par défaut
  }
  const pick = <T,>(value: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  return {
    currency:
      typeof data.currency === 'string' && /^[A-Z]{3}$/.test(data.currency) ? data.currency : DEFAULT_SETTINGS.currency,
    theme: pick<ThemePreference>(data.theme, ['system', 'light', 'dark'], DEFAULT_SETTINGS.theme),
    language: pick<LanguagePreference>(data.language, ['system', ...LANGUAGES], DEFAULT_SETTINGS.language),
    onboardingDone: data.onboardingDone === true,
  };
}

interface SettingsContextValue {
  settings: Settings;
  loaded: boolean;
  updateSettings: (changes: Partial<Settings>) => Promise<void>;
  colors: Colors;
  scheme: ColorScheme;
  lang: Language;
  locale: string;
  t: Translate;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const systemScheme = useColorScheme();

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY)
      .catch(() => null)
      .then((raw) => {
        const parsed = parseSettings(raw);
        settingsRef.current = parsed;
        setSettings(parsed);
        setLoaded(true);
      });
  }, []);

  const updateSettings = useCallback(async (changes: Partial<Settings>) => {
    const next = { ...settingsRef.current, ...changes };
    settingsRef.current = next;
    setSettings(next);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }, []);

  const scheme: ColorScheme =
    settings.theme === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : settings.theme;
  const lang = resolveLanguage(settings.language);

  const value = useMemo<SettingsContextValue>(() => {
    // Le code hors composants (notifications, formatage) lit ces valeurs globales.
    setCurrentLanguage(lang);
    setDefaultCurrency(settings.currency);
    return {
      settings,
      loaded,
      updateSettings,
      colors: scheme === 'dark' ? darkColors : lightColors,
      scheme,
      lang,
      locale: localeFor(lang),
      t: makeTranslate(lang),
    };
  }, [settings, loaded, updateSettings, scheme, lang]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

function useSettingsContext(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('À utiliser dans <SettingsProvider>');
  return ctx;
}

export function useSettings() {
  const { settings, loaded, updateSettings } = useSettingsContext();
  return { settings, loaded, updateSettings };
}

/** Couleurs du thème actif (clair / sombre). */
export function useTheme() {
  const { colors, scheme } = useSettingsContext();
  return { colors, scheme };
}

/** Fonction de traduction de la langue active ; le composant se met à jour si elle change. */
export function useI18n() {
  const { t, lang, locale } = useSettingsContext();
  return { t, lang, locale };
}
