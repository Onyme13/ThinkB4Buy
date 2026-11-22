import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import { t } from '../i18n';
import type { WishItem } from '../types';

const CHANNEL_ID = 'reflection-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let channelSetup: Promise<boolean> | undefined;

/**
 * Crée le canal Android des rappels (une seule fois, résultat mémorisé).
 * Sur Android 13+, un canal doit exister avant de demander la permission.
 *
 * Renvoie false si le canal n'a pas pu être créé : c'est le cas dans Expo Go, dont le
 * module natif rejette l'appel (NullPointerException). Les rappels passent alors par le
 * canal par défaut d'expo-notifications, ce qui ne les empêche pas d'arriver.
 */
export function setupNotificationChannel(): Promise<boolean> {
  channelSetup ??= (async () => {
    if (Platform.OS !== 'android') return false;
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: t('notif.channel.name'),
        description: t('notif.channel.description'),
        importance: AndroidImportance.HIGH,
      });
      return true;
    } catch (error) {
      console.info('[notifications] Canal personnalisé indisponible, canal par défaut utilisé.', error);
      return false;
    }
  })();
  return channelSetup;
}

/**
 * Réapplique le nom et la description du canal (visibles dans les réglages Android)
 * après un changement de langue. Android autorise à modifier ces deux champs.
 */
export function refreshNotificationChannel(): Promise<boolean> {
  channelSetup = undefined;
  return setupNotificationChannel();
}

export interface PermissionState {
  granted: boolean;
  /** false quand Android ne réaffichera plus la demande : il faut passer par les réglages. */
  canAskAgain: boolean;
  /** Jamais demandée jusqu'ici. */
  undetermined: boolean;
}

export async function getPermissionState(): Promise<PermissionState> {
  const p = await Notifications.getPermissionsAsync();
  return { granted: p.granted, canAskAgain: p.canAskAgain, undetermined: p.status === 'undetermined' };
}

export async function ensurePermission(): Promise<boolean> {
  await setupNotificationChannel(); // Android 13+ : le canal doit exister avant la demande
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Identifiants des notifications actuellement programmées dans le système. */
export async function getScheduledIds(): Promise<Set<string>> {
  const requests = await Notifications.getAllScheduledNotificationsAsync();
  return new Set(requests.map((r) => r.identifier));
}

/**
 * Programme le rappel d'un objet (dans la langue active à ce moment). Renvoie l'identifiant
 * de la notification, ou undefined si les notifications ne sont pas autorisées.
 * Avec `askPermission: false`, ne montre jamais la demande de permission (usage en arrière-plan).
 */
export async function scheduleReminder(
  item: WishItem,
  { askPermission = true }: { askPermission?: boolean } = {},
): Promise<string | undefined> {
  const hasChannel = await setupNotificationChannel();
  const granted = askPermission ? await ensurePermission() : (await getPermissionState()).granted;
  if (!granted) return undefined;
  const days = Math.max(1, Math.round((item.remindAt - item.createdAt) / 86_400_000));
  return Notifications.scheduleNotificationAsync({
    content: {
      title: t('notif.reminder.title', truncate(item.title, 40)),
      body: item.snoozeCount > 0 ? t('notif.reminder.bodySnoozed') : t('notif.reminder.body', days),
      data: { itemId: item.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(item.remindAt),
      // Ne cibler notre canal que s'il existe : un canal inexistant empêcherait l'affichage.
      ...(hasChannel ? { channelId: CHANNEL_ID } : {}),
    },
  });
}

export async function cancelReminder(notificationId?: string): Promise<void> {
  if (notificationId) await Notifications.cancelScheduledNotificationAsync(notificationId);
}

/** Notification de test envoyée dans quelques secondes (écran Réglages). */
export async function sendTestNotification(): Promise<boolean> {
  const hasChannel = await setupNotificationChannel();
  if (!(await ensurePermission())) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: t('notif.test.title'), body: t('notif.test.body') },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      ...(hasChannel ? { channelId: CHANNEL_ID } : {}),
    },
  });
  return true;
}

function truncate(s: string, max: number): string {
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}
