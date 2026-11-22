import { Redirect, router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ItemCard } from '../components/ItemCard';
import { useItems, useNow } from '../context/ItemsContext';
import { useI18n, useSettings, useTheme } from '../context/SettingsContext';
import { sumByCurrency } from '../lib/format';
import { radius, type Colors } from '../theme';
import type { WishItem } from '../types';

export default function HomeScreen() {
  const { items, loaded } = useItems();
  const { settings, loaded: settingsLoaded } = useSettings();
  const { colors } = useTheme();
  const { t } = useI18n();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const now = useNow();
  const insets = useSafeAreaInsets();

  const { sections, skipped, waitingCount } = useMemo(() => {
    const waiting = items.filter((i) => i.status === 'waiting');
    const due = waiting.filter((i) => i.remindAt <= now).sort((a, b) => a.remindAt - b.remindAt);
    const thinking = waiting.filter((i) => i.remindAt > now).sort((a, b) => a.remindAt - b.remindAt);
    const history = items
      .filter((i) => i.status !== 'waiting')
      .sort((a, b) => (b.decidedAt ?? 0) - (a.decidedAt ?? 0));
    const s: { title: string; data: WishItem[] }[] = [];
    if (due.length) s.push({ title: t('home.section.due'), data: due });
    if (thinking.length) s.push({ title: t('home.section.thinking'), data: thinking });
    if (history.length) s.push({ title: t('home.section.history'), data: history });
    return {
      sections: s,
      skipped: items.filter((i) => i.status === 'skipped'),
      waitingCount: waiting.length,
    };
  }, [items, now, t]);

  // Premier lancement : tutoriel avant tout le reste.
  if (settingsLoaded && !settings.onboardingDone) return <Redirect href="/onboarding" />;

  const open = (id: string) => router.push({ pathname: '/item/[id]', params: { id } });

  return (
    <View style={{ flex: 1 }}>
      <SectionList
        sections={sections}
        keyExtractor={(i) => i.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={styles.stats}>
            <Stat styles={styles} colors={colors} value={String(waitingCount)} label={t('home.stat.waiting')} />
            <Stat styles={styles} colors={colors} value={String(skipped.length)} label={t('home.stat.skipped')} />
            <Stat styles={styles} colors={colors} value={sumByCurrency(skipped)} label={t('home.stat.saved')} highlight />
          </View>
        }
        renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
        renderItem={({ item }) => <ItemCard item={item} now={now} onPress={() => open(item.id)} />}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          loaded ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🧘</Text>
              <Text style={styles.emptyTitle}>{t('home.empty.title')}</Text>
              <Text style={styles.emptyText}>{t('home.empty.text')}</Text>
            </View>
          ) : undefined
        }
      />
      <Pressable
        onPress={() => router.push('/add')}
        style={({ pressed }) => [styles.fab, { bottom: insets.bottom + 20 }, pressed && { opacity: 0.8 }]}
      >
        <Text style={styles.fabText}>{t('home.fab')}</Text>
      </Pressable>
    </View>
  );
}

type Styles = ReturnType<typeof makeStyles>;

function Stat({
  styles,
  colors,
  value,
  label,
  highlight,
}: {
  styles: Styles;
  colors: Colors;
  value: string;
  label: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.stat, highlight && { backgroundColor: colors.primarySoft }]}>
      <Text style={[styles.statValue, highlight && { color: colors.primary }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    list: { padding: 16 },
    stats: { flexDirection: 'row', gap: 8, marginBottom: 8 },
    stat: {
      flex: 1,
      backgroundColor: c.card,
      borderRadius: radius,
      padding: 12,
      borderWidth: 1,
      borderColor: c.border,
    },
    statValue: { fontSize: 20, fontWeight: '700', color: c.text },
    statLabel: { fontSize: 12, color: c.muted, marginTop: 2 },
    sectionTitle: { fontSize: 15, fontWeight: '700', color: c.text, marginTop: 20, marginBottom: 10 },
    empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 24 },
    emptyEmoji: { fontSize: 48 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: c.text, marginTop: 12 },
    emptyText: { fontSize: 15, color: c.muted, textAlign: 'center', marginTop: 8, lineHeight: 22 },
    fab: {
      position: 'absolute',
      left: 16,
      right: 16,
      backgroundColor: c.primary,
      borderRadius: 999,
      paddingVertical: 16,
      alignItems: 'center',
      elevation: 4,
    },
    fabText: { color: c.onPrimary, fontSize: 16, fontWeight: '700' },
  });
