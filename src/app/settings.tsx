import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Alert, AppState, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { ChoiceChips } from '../components/ChoiceChips';
import { useItems, useNow } from '../context/ItemsContext';
import {
  useI18n,
  useSettings,
  useTheme,
  type LanguagePreference,
  type ThemePreference,
} from '../context/SettingsContext';
import { LANGUAGE_NAMES, LANGUAGES } from '../i18n';
import { CURRENCIES } from '../lib/format';
import {
  ensurePermission,
  getPermissionState,
  getScheduledIds,
  sendTestNotification,
  type PermissionState,
} from '../lib/notifications';
import { radius, type Colors } from '../theme';

interface Status {
  permission: PermissionState;
  /** Objets en réflexion dont le rappel est bien programmé dans le système. */
  activeReminders: number;
}

export default function SettingsScreen() {
  const { items, resyncReminders } = useItems();
  const { settings, updateSettings } = useSettings();
  const { colors } = useTheme();
  const { t } = useI18n();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const now = useNow();
  const [status, setStatus] = useState<Status>();
  const [busy, setBusy] = useState(false);

  const notificationIds = useMemo(
    () => items.flatMap((i) => (i.status === 'waiting' && i.notificationId ? [i.notificationId] : [])),
    [items],
  );

  const refresh = useCallback(() => {
    Promise.all([getPermissionState(), getScheduledIds()])
      .then(([permission, scheduled]) =>
        setStatus({ permission, activeReminders: notificationIds.filter((id) => scheduled.has(id)).length }),
      )
      .catch(() => undefined);
  }, [notificationIds]);

  // Rafraîchit en arrivant sur l'écran et au retour des réglages Android.
  useFocusEffect(refresh);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);

  const allow = async () => {
    setBusy(true);
    try {
      if (await ensurePermission()) await resyncReminders();
      refresh();
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    const ok = await sendTestNotification();
    if (ok) Alert.alert(t('settings.notif.testSent.title'), t('settings.notif.testSent.text'));
    else Alert.alert(t('settings.notif.off'));
  };

  const checkReminders = async () => {
    setBusy(true);
    try {
      const fixed = await resyncReminders();
      refresh();
      if (fixed) Alert.alert(t('settings.reminders.fixed.title'), t('settings.reminders.fixed.text', fixed));
      else Alert.alert(t('settings.reminders.ok.title'), t('settings.reminders.ok.text'));
    } finally {
      setBusy(false);
    }
  };

  const waitingCount = items.filter((i) => i.status === 'waiting' && i.remindAt > now).length;
  const p = status?.permission;

  let notifText = t('settings.notif.checking');
  let notifColor = colors.muted;
  if (p?.granted) {
    notifText = t('settings.notif.granted');
    notifColor = colors.primary;
  } else if (p?.undetermined) {
    notifText = t('settings.notif.undetermined');
    notifColor = colors.warning;
  } else if (p) {
    notifText = t('settings.notif.denied');
    notifColor = colors.danger;
  }

  const themeOptions: { key: ThemePreference; label: string }[] = [
    { key: 'system', label: t('settings.theme.system') },
    { key: 'light', label: t('settings.theme.light') },
    { key: 'dark', label: t('settings.theme.dark') },
  ];
  const languageOptions: { key: LanguagePreference; label: string }[] = [
    { key: 'system', label: t('settings.language.system') },
    ...LANGUAGES.map((l) => ({ key: l, label: LANGUAGE_NAMES[l] })),
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Section styles={styles} title={t('settings.notifications')}>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: notifColor }]} />
          <Text style={[styles.statusText, { color: notifColor }]}>{notifText}</Text>
        </View>
        {p && !p.granted && <Text style={styles.text}>{t('settings.notif.why')}</Text>}
        {p?.granted && <Button title={t('settings.notif.test')} variant="secondary" onPress={test} />}
        {p && !p.granted && p.canAskAgain && <Button title={t('settings.notif.allow')} onPress={allow} loading={busy} />}
        {p && !p.granted && !p.canAskAgain && (
          <>
            <Text style={styles.text}>{t('settings.notif.blocked')}</Text>
            <Button title={t('settings.notif.openSettings')} onPress={() => Linking.openSettings()} />
          </>
        )}
      </Section>

      <Section styles={styles} title={t('settings.reminders')}>
        <Text style={styles.text}>{t('settings.reminders.summary', waitingCount, status?.activeReminders)}</Text>
        <Text style={styles.hint}>{t('settings.reminders.hint')}</Text>
        <Button title={t('settings.reminders.check')} variant="secondary" onPress={checkReminders} loading={busy} />
      </Section>

      <Section styles={styles} title={t('settings.prefs')}>
        <ChoiceChips
          label={t('settings.currency')}
          options={CURRENCIES.map((c) => ({ key: c, label: c }))}
          selected={settings.currency}
          onSelect={(currency) => updateSettings({ currency })}
          hint={t('settings.currency.hint')}
        />
        <ChoiceChips
          label={t('settings.theme')}
          options={themeOptions}
          selected={settings.theme}
          onSelect={(theme) => updateSettings({ theme })}
        />
        <ChoiceChips
          label={t('settings.language')}
          options={languageOptions}
          selected={settings.language}
          onSelect={(language) => updateSettings({ language })}
        />
        <Button
          title={t('settings.tutorial')}
          variant="secondary"
          onPress={() => router.push('/onboarding')}
          style={{ marginTop: 12 }}
        />
      </Section>

      <Section styles={styles} title={t('settings.about')}>
        <Text style={styles.text}>ThinkB4Buy v{Constants.expoConfig?.version ?? '?'}</Text>
        <Text style={styles.hint}>{t('settings.about.privacy')}</Text>
      </Section>
    </ScrollView>
  );
}

type Styles = ReturnType<typeof makeStyles>;

function Section({ styles, title, children }: { styles: Styles; title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={{ gap: 10 }}>{children}</View>
    </View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    container: { padding: 16, paddingBottom: 48, gap: 16 },
    section: {
      backgroundColor: c.card,
      borderRadius: radius,
      borderWidth: 1,
      borderColor: c.border,
      padding: 16,
    },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: c.text, marginBottom: 10 },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dot: { width: 10, height: 10, borderRadius: 5 },
    statusText: { fontSize: 16, fontWeight: '600' },
    text: { fontSize: 15, color: c.text, lineHeight: 21 },
    hint: { fontSize: 13, color: c.muted, lineHeight: 18 },
  });
