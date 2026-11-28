import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { useItems, useNow } from '../../context/ItemsContext';
import { useI18n, useTheme } from '../../context/SettingsContext';
import { DELAY_DAYS, formatDate, formatPrice, formatRemaining, reminderDate } from '../../lib/format';
import { goBack } from '../../lib/navigation';
import { radius, type Colors } from '../../theme';

const QUESTIONS = ['item.q1', 'item.q2', 'item.q3', 'item.q4'] as const;

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, loaded, decide, snooze, remove } = useItems();
  const { colors } = useTheme();
  const { t } = useI18n();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const now = useNow();
  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{loaded ? t('common.itemGone') : t('common.loading')}</Text>
      </View>
    );
  }

  const due = item.status === 'waiting' && item.remindAt <= now;
  // Vente flash (QoQa…) terminée pendant la réflexion : l'urgence est retombée, on le souligne.
  const flashEnd = item.status === 'waiting' ? item.flashSaleEndsAt : undefined;
  const daysThinking = Math.max(0, Math.floor((now - item.createdAt) / 86_400_000));

  const buy = async () => {
    await decide(item.id, 'bought');
    if (item.url) Linking.openURL(item.url);
    goBack();
  };

  const skip = async () => {
    await decide(item.id, 'skipped');
    Alert.alert(
      t('item.skipDone.title'),
      item.price !== undefined
        ? t('item.skipDone.withPrice', formatPrice(item.price, item.currency))
        : t('item.skipDone.noPrice'),
    );
    goBack();
  };

  const askSnooze = () => {
    Alert.alert(
      t('item.snooze.title'),
      t('item.snooze.text'),
      [
        ...DELAY_DAYS.slice(0, 3).map((d) => ({
          text: t('delay.days', d),
          onPress: () => snooze(item.id, reminderDate(Date.now(), d)),
        })),
        { text: t('common.cancel'), style: 'cancel' as const },
      ],
      { cancelable: true },
    );
  };

  const confirmDelete = () => {
    Alert.alert(t('item.delete.title'), t('item.delete.text'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await remove(item.id);
          goBack();
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.image} resizeMode="contain" />}
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.price}>{formatPrice(item.price, item.currency)}</Text>
      {item.siteName && <Text style={styles.muted}>{item.siteName}</Text>}
      <Text style={styles.muted}>{t('item.addedOn', formatDate(item.createdAt))}</Text>

      {item.reason && (
        <View style={styles.reason}>
          <Text style={styles.reasonLabel}>{t('item.reasonLabel')}</Text>
          <Text style={styles.reasonText}>« {item.reason} »</Text>
        </View>
      )}

      {flashEnd !== undefined && flashEnd <= now && (
        <View style={[styles.box, styles.flashBox]}>
          <Text style={styles.boxTitle}>{t('item.flashOver.title')}</Text>
          <Text style={styles.boxText}>{t('item.flashOver.text', formatDate(flashEnd))}</Text>
        </View>
      )}

      {item.status === 'waiting' && !due && (
        <View style={styles.box}>
          <Text style={styles.boxTitle}>{t('item.thinking.title')}</Text>
          <Text style={styles.boxText}>
            {t('item.thinking.text', formatRemaining(item.remindAt - now), formatDate(item.remindAt))}
          </Text>
          <Button title={t('item.giveUpEarly')} variant="secondary" onPress={skip} style={{ marginTop: 12 }} />
        </View>
      )}

      {due && (
        <View style={[styles.box, { borderColor: colors.warning }]}>
          <Text style={styles.boxTitle}>{t('item.due.title', daysThinking)}</Text>
          {QUESTIONS.map((q) => (
            <Text key={q} style={styles.question}>
              • {t(q)}
            </Text>
          ))}
          <View style={{ gap: 10, marginTop: 14 }}>
            <Button title={t('item.decide.skip')} onPress={skip} />
            <Button title={t('item.decide.buy')} variant="secondary" onPress={buy} />
            <Button title={t('item.decide.snooze')} variant="ghost" onPress={askSnooze} />
          </View>
        </View>
      )}

      {item.status !== 'waiting' && (
        <View style={styles.box}>
          <Text style={styles.boxTitle}>
            {item.status === 'skipped'
              ? t('item.status.skipped', formatDate(item.decidedAt ?? item.createdAt))
              : t('item.status.bought', formatDate(item.decidedAt ?? item.createdAt))}
          </Text>
          {item.snoozeCount > 0 && <Text style={styles.boxText}>{t('item.snoozedTimes', item.snoozeCount)}</Text>}
        </View>
      )}

      <Button
        title={t('item.edit')}
        variant="secondary"
        onPress={() => router.push({ pathname: '/edit/[id]', params: { id: item.id } })}
        style={{ marginTop: 8 }}
      />
      {item.url ? <Button title={t('item.openPage')} variant="ghost" onPress={() => Linking.openURL(item.url)} /> : null}
      <Button title={t('common.delete')} variant="danger" onPress={confirmDelete} />
    </ScrollView>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    container: { padding: 16, paddingBottom: 48, gap: 6 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    image: { width: '100%', height: 260, borderRadius: radius, backgroundColor: c.imageBg, marginBottom: 8 },
    title: { fontSize: 22, fontWeight: '700', color: c.text },
    price: { fontSize: 20, fontWeight: '700', color: c.primary },
    muted: { fontSize: 14, color: c.muted },
    reason: {
      backgroundColor: c.card,
      borderRadius: radius,
      padding: 14,
      marginTop: 12,
      borderLeftWidth: 4,
      borderLeftColor: c.primary,
    },
    reasonLabel: { fontSize: 13, color: c.muted },
    reasonText: { fontSize: 16, color: c.text, fontStyle: 'italic', marginTop: 4 },
    box: {
      backgroundColor: c.card,
      borderRadius: radius,
      borderWidth: 2,
      borderColor: c.border,
      padding: 16,
      marginTop: 16,
      marginBottom: 8,
    },
    flashBox: { backgroundColor: c.primarySoft, borderColor: c.primary, marginBottom: 0 },
    boxTitle: { fontSize: 17, fontWeight: '700', color: c.text, marginBottom: 6 },
    boxText: { fontSize: 15, color: c.muted, lineHeight: 21 },
    question: { fontSize: 15, color: c.text, marginTop: 6, lineHeight: 21 },
  });
