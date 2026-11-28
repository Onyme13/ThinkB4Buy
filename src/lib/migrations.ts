import type { ItemStatus, WishItem } from '../types';

/**
 * Version actuelle du format des données stockées.
 *
 * Pour changer le format (ajouter un champ obligatoire, renommer, restructurer…) :
 *   1. incrémenter CURRENT_VERSION ;
 *   2. ajouter dans MIGRATIONS l'étape qui transforme l'ancienne version vers la nouvelle ;
 *   3. ajouter un test dans __tests__/migrations.test.ts.
 *
 * Exemple pour passer en v3 en renommant un champ :
 *   export const CURRENT_VERSION = 3;
 *   export const MIGRATIONS = {
 *     1: …,
 *     2: (items) => items.map(({ reason, ...it }) => ({ ...it, motivation: reason })),
 *   };
 *
 * ⚠ Ne jamais DIMINUER CURRENT_VERSION : les données déjà enregistrées en version supérieure
 * seraient prises pour des données « du futur » et mises de côté (liste vide).
 *
 * Historique :
 *   v1 : format initial.
 *   v2 : ajout puis retrait d'un champ `category` (fonction CO2 abandonnée). Contenu identique
 *        à la v1 ; le numéro 2 est conservé car des téléphones ont déjà des données en v2.
 *        Un champ `category` restant est simplement ignoré par normalizeItem.
 *        Ajout du champ optionnel `flashSaleEndsAt` sans changer de version : il est facultatif,
 *        donc les anciennes données restent valides telles quelles.
 */
export const CURRENT_VERSION = 2;

/** MIGRATIONS[n] transforme les objets de la version n vers la version n + 1. */
export type Migration = (items: unknown[]) => unknown[];
export const MIGRATIONS: Record<number, Migration> = {
  1: (items) => items, // v1 → v2 : aucun changement de contenu (voir l'historique)
};

/** Enveloppe enregistrée dans le stockage. */
export interface StoredData {
  version: number;
  items: WishItem[];
}

export interface MigrationResult extends StoredData {
  /** Version lue avant migration (pour savoir s'il faut réenregistrer). */
  from: number;
}

/** Les données viennent d'une version plus récente de l'app (retour à une ancienne version). */
export class FutureVersionError extends Error {
  constructor(public readonly version: number) {
    super(`Données en version ${version}, plus récente que celle de l'app (${CURRENT_VERSION}).`);
  }
}

function isEnvelope(raw: unknown): raw is { version: number; items: unknown[] } {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  return Number.isInteger(r.version) && Array.isArray(r.items);
}

/**
 * Lit des données brutes (déjà passées par JSON.parse) et les amène à la version courante.
 * Formats acceptés :
 * - null / undefined : aucune donnée ;
 * - un tableau : format historique v1, sans enveloppe (versions de l'app avant le versionnage) ;
 * - { version, items } : format versionné.
 * Lève une erreur si le format est inconnu, s'il manque une migration, ou si la version est future.
 */
export function migrate(
  raw: unknown,
  migrations: Record<number, Migration> = MIGRATIONS,
  target: number = CURRENT_VERSION,
): MigrationResult {
  if (raw == null) return { version: target, from: target, items: [] };

  let version: number;
  let items: unknown[];
  if (Array.isArray(raw)) {
    version = 1;
    items = raw;
  } else if (isEnvelope(raw)) {
    version = raw.version;
    items = raw.items;
  } else {
    throw new Error('Format de données inconnu');
  }

  const from = version;
  if (version > target) throw new FutureVersionError(version);
  while (version < target) {
    const step = migrations[version];
    if (!step) throw new Error(`Migration manquante : v${version} → v${version + 1}`);
    items = step(items);
    version++;
  }

  return { version, from, items: items.map(normalizeItem).filter((it): it is WishItem => it !== null) };
}

const STATUSES: ItemStatus[] = ['waiting', 'bought', 'skipped'];

const str = (v: unknown) => (typeof v === 'string' ? v : undefined);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

/**
 * Vérifie un objet stocké et complète les champs manquants avec des valeurs sûres.
 * Seuls les éléments inutilisables (pas un objet, ou sans identifiant) sont écartés.
 */
export function normalizeItem(raw: unknown): WishItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = str(r.id);
  if (!id) return null;

  const createdAt = num(r.createdAt) ?? Date.now();
  const status = STATUSES.includes(r.status as ItemStatus) ? (r.status as ItemStatus) : 'waiting';
  return {
    id,
    url: str(r.url) ?? '',
    title: str(r.title) || 'Sans nom',
    price: num(r.price),
    currency: str(r.currency),
    imageUrl: str(r.imageUrl),
    siteName: str(r.siteName),
    reason: str(r.reason),
    createdAt,
    remindAt: num(r.remindAt) ?? createdAt,
    notificationId: str(r.notificationId),
    status,
    decidedAt: num(r.decidedAt),
    snoozeCount: num(r.snoozeCount) ?? 0,
    flashSaleEndsAt: num(r.flashSaleEndsAt),
  };
}
