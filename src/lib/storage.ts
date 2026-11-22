import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WishItem } from '../types';
import { CURRENT_VERSION, migrate, type StoredData } from './migrations';

/** Clé actuelle : { version, items } (voir migrations.ts). */
export const STORAGE_KEY = 'thinkb4buy/data';
/** Clé des premières versions de l'app : tableau brut, sans numéro de version. */
export const LEGACY_V1_KEY = 'thinkb4buy/items/v1';
/** Préfixe des sauvegardes de données illisibles (jamais supprimées automatiquement). */
export const BACKUP_PREFIX = 'thinkb4buy/backup/';

/**
 * Charge les objets en migrant si besoin vers le format courant.
 * Si les données sont illisibles (corrompues, ou écrites par une version plus récente de l'app),
 * elles sont mises de côté sous BACKUP_PREFIX avant de repartir d'une liste vide :
 * on ne les écrase jamais.
 */
export async function loadItems(): Promise<WishItem[]> {
  let raw = await AsyncStorage.getItem(STORAGE_KEY);
  const fromLegacyKey = raw === null;
  if (fromLegacyKey) raw = await AsyncStorage.getItem(LEGACY_V1_KEY);
  if (raw === null) return restoreFromBackup();

  try {
    const data = migrate(JSON.parse(raw));
    if (fromLegacyKey || data.from !== CURRENT_VERSION) {
      await saveItems(data.items);
      if (fromLegacyKey) await AsyncStorage.removeItem(LEGACY_V1_KEY);
    }
    return data.items;
  } catch (error) {
    console.warn('[stockage] données illisibles, mises de côté', error);
    await AsyncStorage.setItem(`${BACKUP_PREFIX}${Date.now()}`, raw);
    await AsyncStorage.removeItem(fromLegacyKey ? LEGACY_V1_KEY : STORAGE_KEY);
    return [];
  }
}

/**
 * Aucune donnée principale : si une sauvegarde est devenue lisible (ex. données d'une version
 * « future » mises de côté, puis l'app a été mise à jour), on la restaure. La plus récente gagne.
 * Les sauvegardes elles-mêmes sont conservées.
 * Ne se déclenche jamais quand l'utilisateur a vidé sa liste : la clé principale existe alors
 * (avec une liste vide).
 */
async function restoreFromBackup(): Promise<WishItem[]> {
  const keys = (await AsyncStorage.getAllKeys())
    .filter((k) => k.startsWith(BACKUP_PREFIX))
    .sort((a, b) => Number(b.slice(BACKUP_PREFIX.length)) - Number(a.slice(BACKUP_PREFIX.length)));
  for (const key of keys) {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) continue;
    try {
      const { items } = migrate(JSON.parse(raw));
      if (items.length === 0) continue;
      await saveItems(items);
      console.info(`[stockage] ${items.length} objet(s) restauré(s) depuis ${key}`);
      return items;
    } catch {
      // toujours illisible : on essaie la suivante
    }
  }
  return [];
}

export async function saveItems(items: WishItem[]): Promise<void> {
  const data: StoredData = { version: CURRENT_VERSION, items };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
