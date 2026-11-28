import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { cancelReminder, getScheduledIds, scheduleReminder } from '../lib/notifications';
import { loadItems, saveItems } from '../lib/storage';
import type { WishItem } from '../types';

export type NewItem = Omit<WishItem, 'id' | 'createdAt' | 'status' | 'snoozeCount' | 'notificationId'>;
/** Champs modifiables après l'ajout. */
export type ItemChanges = Partial<
  Pick<
    WishItem,
    'url' | 'title' | 'price' | 'currency' | 'imageUrl' | 'siteName' | 'reason' | 'remindAt' | 'flashSaleEndsAt'
  >
>;

interface ItemsContextValue {
  items: WishItem[];
  loaded: boolean;
  /** Ajoute l'objet et planifie le rappel. Renvoie false si les notifications sont refusées. */
  addItem: (input: NewItem) => Promise<{ item: WishItem; notificationsOk: boolean }>;
  /** Modifie un objet ; si son rappel est encore à venir, il est reprogrammé. */
  updateItem: (id: string, changes: ItemChanges) => Promise<void>;
  /** Reprogramme les rappels à venir qui ont disparu du système. Renvoie le nombre réparé. */
  resyncReminders: () => Promise<number>;
  decide: (id: string, decision: 'bought' | 'skipped') => Promise<void>;
  snooze: (id: string, remindAt: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const ItemsContext = createContext<ItemsContextValue | null>(null);

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function ItemsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  // Référence toujours à jour pour sérialiser les écritures sans dépendre des closures.
  const itemsRef = useRef<WishItem[]>([]);

  useEffect(() => {
    loadItems()
      .catch((): WishItem[] => [])
      .then((stored) => {
      itemsRef.current = stored;
      setItems(stored);
      setLoaded(true);
    });
  }, []);

  const commit = useCallback(async (next: WishItem[]) => {
    itemsRef.current = next;
    setItems(next);
    await saveItems(next);
  }, []);

  const patch = useCallback(
    (id: string, changes: Partial<WishItem>) =>
      commit(itemsRef.current.map((it) => (it.id === id ? { ...it, ...changes } : it))),
    [commit],
  );

  const addItem = useCallback<ItemsContextValue['addItem']>(
    async (input) => {
      const item: WishItem = {
        ...input,
        id: newId(),
        createdAt: Date.now(),
        status: 'waiting',
        snoozeCount: 0,
      };
      const notificationId = await scheduleReminder(item);
      const saved = { ...item, notificationId };
      await commit([saved, ...itemsRef.current]);
      return { item: saved, notificationsOk: notificationId !== undefined };
    },
    [commit],
  );

  const updateItem = useCallback<ItemsContextValue['updateItem']>(
    async (id, changes) => {
      const item = itemsRef.current.find((it) => it.id === id);
      if (!item) return;
      const updated: WishItem = { ...item, ...changes };
      let notificationId = item.notificationId;
      if (item.status === 'waiting') {
        // Le titre et la date figurent dans la notification : on la refait dans tous les cas.
        await cancelReminder(item.notificationId);
        notificationId = updated.remindAt > Date.now() ? await scheduleReminder(updated) : undefined;
      }
      await patch(id, { ...changes, notificationId });
    },
    [patch],
  );

  const resyncing = useRef(false);
  const resyncReminders = useCallback<ItemsContextValue['resyncReminders']>(async () => {
    if (resyncing.current) return 0; // évite de programmer deux fois le même rappel
    resyncing.current = true;
    try {
      const now = Date.now();
      const scheduled = await getScheduledIds();
      let fixed = 0;
      for (const item of itemsRef.current) {
        if (item.status !== 'waiting' || item.remindAt <= now) continue;
        if (item.notificationId && scheduled.has(item.notificationId)) continue;
        const notificationId = await scheduleReminder(item, { askPermission: false });
        if (!notificationId) break; // notifications non autorisées : inutile d'insister
        await patch(item.id, { notificationId });
        fixed++;
      }
      return fixed;
    } finally {
      resyncing.current = false;
    }
  }, [patch]);

  // Au démarrage et à chaque retour dans l'app (ex. après avoir autorisé les notifications
  // dans les réglages Android), on vérifie que chaque objet en réflexion a bien son rappel.
  useEffect(() => {
    if (!loaded) return;
    const run = () => resyncReminders().catch((e) => console.info('[rappels] resynchronisation impossible', e));
    run();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });
    return () => sub.remove();
  }, [loaded, resyncReminders]);

  const decide = useCallback<ItemsContextValue['decide']>(
    async (id, decision) => {
      const item = itemsRef.current.find((it) => it.id === id);
      await cancelReminder(item?.notificationId);
      await patch(id, { status: decision, decidedAt: Date.now(), notificationId: undefined });
    },
    [patch],
  );

  const snooze = useCallback<ItemsContextValue['snooze']>(
    async (id, remindAt) => {
      const item = itemsRef.current.find((it) => it.id === id);
      if (!item) return;
      await cancelReminder(item.notificationId);
      const updated: WishItem = { ...item, remindAt, snoozeCount: item.snoozeCount + 1 };
      const notificationId = await scheduleReminder(updated);
      await patch(id, { remindAt, snoozeCount: updated.snoozeCount, notificationId });
    },
    [patch],
  );

  const remove = useCallback<ItemsContextValue['remove']>(
    async (id) => {
      const item = itemsRef.current.find((it) => it.id === id);
      await cancelReminder(item?.notificationId);
      await commit(itemsRef.current.filter((it) => it.id !== id));
    },
    [commit],
  );

  const value = useMemo(
    () => ({ items, loaded, addItem, updateItem, resyncReminders, decide, snooze, remove }),
    [items, loaded, addItem, updateItem, resyncReminders, decide, snooze, remove],
  );

  return <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>;
}

export function useItems(): ItemsContextValue {
  const ctx = useContext(ItemsContext);
  if (!ctx) throw new Error('useItems doit être utilisé dans <ItemsProvider>');
  return ctx;
}

/** Re-rend le composant toutes les minutes (pour les comptes à rebours). */
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
