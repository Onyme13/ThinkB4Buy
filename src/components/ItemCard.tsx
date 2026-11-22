import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n, useTheme } from '../context/SettingsContext';
import { formatDate, formatPrice, formatRemaining } from '../lib/format';
import { radius, type Colors } from '../theme';
import type { WishItem } from '../types';

interface Props {
  item: WishItem;
  now: number;
  onPress: () => void;
}

export function ItemCard({ item, now, onPress }: Props) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const due = item.status === 'waiting' && item.remindAt <= now;

  let badge: { text: string; color: string; bg: string };
  if (item.status === 'bought') badge = { text: t('card.bought'), color: colors.muted, bg: colors.border };
  else if (item.status === 'skipped') badge = { text: t('card.skipped'), color: colors.primary, bg: colors.primarySoft };
  else if (due) badge = { text: t('card.due'), color: colors.warning, bg: colors.warningSoft };
  else badge = { text: formatRemaining(item.remindAt - now), color: colors.muted, bg: colors.bg };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, due && styles.cardDue, pressed && { opacity: 0.7 }]}
    >
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.image} resizeMode="contain" />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={{ fontSize: 26 }}>🛍️</Text>
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {[formatPrice(item.price, item.currency), item.siteName].filter(Boolean).join(' · ')}
        </Text>
        <View style={styles.row}>
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.badgeText, { color: badge.color }]}>{badge.text}</Text>
          </View>
          {item.decidedAt && <Text style={styles.date}>{formatDate(item.decidedAt)}</Text>}
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: c.card,
      borderRadius: radius,
      padding: 12,
      gap: 12,
      borderWidth: 1,
      borderColor: c.border,
    },
    cardDue: { borderColor: c.warning, borderWidth: 2 },
    image: { width: 72, height: 72, borderRadius: 10, backgroundColor: c.imageBg },
    placeholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg },
    body: { flex: 1, gap: 4 },
    title: { fontSize: 15, fontWeight: '600', color: c.text },
    meta: { fontSize: 13, color: c.muted },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
    badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
    badgeText: { fontSize: 12, fontWeight: '600' },
    date: { fontSize: 12, color: c.muted },
  });
