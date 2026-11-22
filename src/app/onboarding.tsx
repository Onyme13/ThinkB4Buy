import { useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { useI18n, useSettings, useTheme } from '../context/SettingsContext';
import { goBack } from '../lib/navigation';
import { ensurePermission } from '../lib/notifications';
import type { Colors } from '../theme';

const PAGES = [
  { emoji: '🛍️', title: 'onb.1.title', text: 'onb.1.text' },
  { emoji: '⏳', title: 'onb.2.title', text: 'onb.2.text' },
  { emoji: '🌱', title: 'onb.3.title', text: 'onb.3.text' },
] as const;

/**
 * Tutoriel en 3 pages, affiché au premier lancement (et depuis Réglages).
 * La dernière page propose d'activer les notifications, indispensables aux rappels.
 */
export default function OnboardingScreen() {
  const { updateSettings } = useSettings();
  const { colors } = useTheme();
  const { t } = useI18n();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const [notifsOn, setNotifsOn] = useState(false);

  const last = page === PAGES.length - 1;

  const goTo = (index: number) => {
    scroller.current?.scrollTo({ x: index * width, animated: true });
    setPage(index);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const finish = async () => {
    await updateSettings({ onboardingDone: true });
    goBack();
  };

  const enableNotifications = async () => {
    setNotifsOn(await ensurePermission());
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.topBar}>
        {!last && (
          <Pressable onPress={finish} hitSlop={12} accessibilityRole="button">
            <Text style={styles.skip}>{t('onb.skip')}</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        style={{ flex: 1 }}
      >
        {PAGES.map((p, i) => (
          <View key={p.title} style={[styles.page, { width }]}>
            <Text style={styles.emoji}>{p.emoji}</Text>
            <Text style={styles.title}>{t(p.title)}</Text>
            <Text style={styles.text}>{t(p.text)}</Text>
            {i === PAGES.length - 1 && (
              <View style={styles.notifBox}>
                <Text style={styles.notifText}>{t('onb.3.notif')}</Text>
                <Button
                  title={notifsOn ? t('onb.notifsOn') : t('onb.enableNotifs')}
                  variant="secondary"
                  onPress={enableNotifications}
                  disabled={notifsOn}
                />
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {PAGES.map((p, i) => (
          <View key={p.title} style={[styles.dot, i === page && styles.dotActive]} />
        ))}
      </View>

      <View style={styles.footer}>
        <Button title={last ? t('onb.start') : t('onb.next')} onPress={last ? finish : () => goTo(page + 1)} />
      </View>
    </View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bg },
    topBar: { height: 48, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 20 },
    skip: { color: c.muted, fontSize: 16, fontWeight: '600' },
    page: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 16 },
    emoji: { fontSize: 88 },
    title: { fontSize: 26, fontWeight: '800', color: c.text, textAlign: 'center' },
    text: { fontSize: 17, color: c.muted, textAlign: 'center', lineHeight: 25 },
    notifBox: { marginTop: 16, gap: 12, alignSelf: 'stretch' },
    notifText: { fontSize: 14, color: c.muted, textAlign: 'center' },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 20 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.border },
    dotActive: { width: 24, backgroundColor: c.primary },
    footer: { paddingHorizontal: 20 },
  });
