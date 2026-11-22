import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/SettingsContext';
import type { Colors } from '../theme';

interface Props<K extends string | number> {
  label?: string;
  options: { key: K; label: string }[];
  selected: K;
  onSelect: (key: K) => void;
  hint?: string;
  /** Une seule ligne qui défile horizontalement (au lieu de passer à la ligne). */
  horizontal?: boolean;
}

/** Rangée de puces à choix unique (délai, devise, thème, langue…). */
export function ChoiceChips<K extends string | number>({
  label,
  options,
  selected,
  onSelect,
  hint,
  horizontal,
}: Props<K>) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const chips = options.map((o) => {
    const active = o.key === selected;
    return (
      <Pressable
        key={o.key}
        onPress={() => onSelect(o.key)}
        accessibilityRole="radio"
        accessibilityState={{ selected: active }}
        style={[styles.chip, active && styles.chipActive]}
      >
        <Text style={[styles.chipText, active && styles.chipTextActive]}>{o.label}</Text>
      </Pressable>
    );
  });
  return (
    <>
      {label && <Text style={styles.label}>{label}</Text>}
      {horizontal ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.chipsRow}
        >
          {chips}
        </ScrollView>
      ) : (
        <View style={styles.chips}>{chips}</View>
      )}
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    label: { fontSize: 14, fontWeight: '600', color: c.text, marginTop: 12 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chipsRow: { flexDirection: 'row', gap: 8, paddingRight: 8 },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
    },
    chipActive: { backgroundColor: c.primary, borderColor: c.primary },
    chipText: { color: c.text, fontWeight: '600' },
    chipTextActive: { color: c.onPrimary },
    hint: { fontSize: 13, color: c.muted },
  });
