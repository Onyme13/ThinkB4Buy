import { DEFAULT_SETTINGS, parseSettings } from '../src/context/SettingsContext';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('parseSettings', () => {
  it('aucun réglage enregistré → valeurs par défaut (tutoriel pas encore vu)', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.onboardingDone).toBe(false);
  });

  it('relit des réglages valides', () => {
    const saved = { currency: 'EUR', theme: 'dark', language: 'de', onboardingDone: true };
    expect(parseSettings(JSON.stringify(saved))).toEqual(saved);
  });

  it('remplace chaque valeur invalide par sa valeur par défaut, sans perdre les autres', () => {
    const raw = JSON.stringify({ currency: 'eur', theme: 'violet', language: 'it', onboardingDone: 'oui' });
    expect(parseSettings(raw)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(JSON.stringify({ theme: 'light', language: 'xx' }))).toEqual({
      ...DEFAULT_SETTINGS,
      theme: 'light',
    });
  });

  it('JSON illisible → valeurs par défaut', () => {
    expect(parseSettings('{ cassé')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('42')).toEqual(DEFAULT_SETTINGS);
  });
});
