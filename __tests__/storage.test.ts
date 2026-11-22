import AsyncStorage from '@react-native-async-storage/async-storage';
import { CURRENT_VERSION } from '../src/lib/migrations';
import { BACKUP_PREFIX, LEGACY_V1_KEY, loadItems, saveItems, STORAGE_KEY } from '../src/lib/storage';
import type { WishItem } from '../src/types';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const sample: WishItem = {
  id: 'a1',
  url: 'https://example.com/p',
  title: 'Lampe',
  price: 39.9,
  currency: 'CHF',
  createdAt: 1_000,
  remindAt: 2_000,
  status: 'waiting',
  snoozeCount: 0,
};

const stored = async (key: string) => {
  const raw = await AsyncStorage.getItem(key);
  return raw === null ? null : JSON.parse(raw);
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => jest.restoreAllMocks());

describe('stockage versionné', () => {
  it('enregistre dans une enveloppe { version, items }', async () => {
    await saveItems([sample]);
    expect(await stored(STORAGE_KEY)).toEqual({ version: CURRENT_VERSION, items: [sample] });
  });

  it('relit ce qui a été enregistré', async () => {
    await saveItems([sample]);
    expect(await loadItems()).toEqual([expect.objectContaining(sample)]);
  });

  it('aucune donnée → liste vide', async () => {
    expect(await loadItems()).toEqual([]);
  });

  it('migre l’ancienne clé v1 vers la nouvelle puis la supprime', async () => {
    await AsyncStorage.setItem(LEGACY_V1_KEY, JSON.stringify([sample]));

    const items = await loadItems();

    expect(items).toEqual([expect.objectContaining(sample)]);
    expect(await stored(STORAGE_KEY)).toMatchObject({ version: CURRENT_VERSION, items: [{ id: 'a1' }] });
    expect(await AsyncStorage.getItem(LEGACY_V1_KEY)).toBeNull();
  });

  it('met de côté des données corrompues au lieu de les écraser', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{ pas du json');

    expect(await loadItems()).toEqual([]);

    const keys = await AsyncStorage.getAllKeys();
    const backupKey = keys.find((k) => k.startsWith(BACKUP_PREFIX));
    expect(backupKey).toBeDefined();
    expect(await AsyncStorage.getItem(backupKey!)).toBe('{ pas du json');
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('met de côté des données d’une version future de l’app', async () => {
    const future = JSON.stringify({ version: CURRENT_VERSION + 1, items: [sample] });
    await AsyncStorage.setItem(STORAGE_KEY, future);

    expect(await loadItems()).toEqual([]);

    const keys = await AsyncStorage.getAllKeys();
    const backupKey = keys.find((k) => k.startsWith(BACKUP_PREFIX));
    expect(await AsyncStorage.getItem(backupKey!)).toBe(future);
  });

  it('lit des données v2 contenant un ancien champ `category` (fonction CO2 retirée)', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, items: [{ ...sample, category: 'jean' }] }));
    const items = await loadItems();
    expect(items).toEqual([expect.objectContaining(sample)]);
    expect(items[0]).not.toHaveProperty('category');
  });
});

describe('restauration depuis une sauvegarde', () => {
  it('restaure la sauvegarde lisible la plus récente quand il n’y a plus de données', async () => {
    const older = JSON.stringify({ version: 1, items: [{ ...sample, id: 'ancien' }] });
    const newer = JSON.stringify({ version: 2, items: [sample] });
    await AsyncStorage.setItem(`${BACKUP_PREFIX}1000`, older);
    await AsyncStorage.setItem(`${BACKUP_PREFIX}2000`, newer);

    const items = await loadItems();

    expect(items.map((i) => i.id)).toEqual(['a1']);
    expect(await stored(STORAGE_KEY)).toMatchObject({ items: [{ id: 'a1' }] });
    // les sauvegardes sont conservées
    expect(await AsyncStorage.getItem(`${BACKUP_PREFIX}2000`)).toBe(newer);
  });

  it('ignore les sauvegardes encore illisibles', async () => {
    await AsyncStorage.setItem(`${BACKUP_PREFIX}3000`, '{ cassé');
    await AsyncStorage.setItem(`${BACKUP_PREFIX}1000`, JSON.stringify({ version: 1, items: [sample] }));
    expect((await loadItems()).map((i) => i.id)).toEqual(['a1']);
  });

  it('ne restaure rien si l’utilisateur a vidé sa liste', async () => {
    await AsyncStorage.setItem(`${BACKUP_PREFIX}1000`, JSON.stringify({ version: 1, items: [sample] }));
    await saveItems([]);
    expect(await loadItems()).toEqual([]);
  });
});
