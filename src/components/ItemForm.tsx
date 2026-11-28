import { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TextInput } from 'react-native';
import { useI18n, useTheme } from '../context/SettingsContext';
import { CURRENCIES } from '../lib/format';
import { parsePrice } from '../lib/scraper';
import { radius, type Colors } from '../theme';
import type { WishItem } from '../types';
import { ChoiceChips } from './ChoiceChips';

/** Valeurs du formulaire, en texte brut tel que saisi. */
export interface ItemFormValues {
  title: string;
  price: string;
  currency: string;
  siteName: string;
  reason: string;
  imageUrl?: string;
  /** Rempli par le scan, pas affiché dans le formulaire. */
  flashSaleEndsAt?: number;
}

export function emptyForm(currency: string): ItemFormValues {
  return { title: '', price: '', currency, siteName: '', reason: '' };
}

export function formFromItem(item: WishItem, defaultCurrency: string): ItemFormValues {
  return {
    title: item.title,
    price: item.price !== undefined ? String(item.price) : '',
    currency: item.currency ?? defaultCurrency,
    siteName: item.siteName ?? '',
    reason: item.reason ?? '',
    imageUrl: item.imageUrl,
    flashSaleEndsAt: item.flashSaleEndsAt,
  };
}

/** Convertit le formulaire en champs d'objet (nettoyés, vides → undefined). */
export function itemFieldsFromForm(form: ItemFormValues) {
  return {
    title: form.title.trim(),
    price: parsePrice(form.price),
    currency: form.currency.trim().toUpperCase() || undefined,
    siteName: form.siteName.trim() || undefined,
    reason: form.reason.trim() || undefined,
    imageUrl: form.imageUrl,
    flashSaleEndsAt: form.flashSaleEndsAt,
  };
}

/** Styles partagés des formulaires (ajout, modification), selon le thème actif. */
export function useFormStyles() {
  const { colors } = useTheme();
  return useMemo(() => makeFormStyles(colors), [colors]);
}

const makeFormStyles = (c: Colors) =>
  StyleSheet.create({
    container: { padding: 16, paddingBottom: 48, gap: 8 },
    label: { fontSize: 14, fontWeight: '600', color: c.text, marginTop: 12 },
    input: {
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: radius,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 16,
      color: c.text,
    },
    row: { flexDirection: 'row', gap: 10 },
    hint: { fontSize: 13, color: c.muted },
    image: { width: '100%', height: 220, borderRadius: radius, backgroundColor: c.imageBg, marginTop: 12 },
  });

interface FieldsProps {
  values: ItemFormValues;
  onChange: (changes: Partial<ItemFormValues>) => void;
}

/** Photo + nom, prix, devise, site, raison. */
export function ItemFields({ values, onChange }: FieldsProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const formStyles = useFormStyles();

  return (
    <>
      {values.imageUrl && <Image source={{ uri: values.imageUrl }} style={formStyles.image} resizeMode="contain" />}

      <Text style={formStyles.label}>{t('form.name')}</Text>
      <TextInput
        value={values.title}
        onChangeText={(title) => onChange({ title })}
        style={formStyles.input}
        placeholderTextColor={colors.muted}
        multiline
      />

      <Text style={formStyles.label}>{t('form.price')}</Text>
      <TextInput
        value={values.price}
        onChangeText={(price) => onChange({ price })}
        keyboardType="decimal-pad"
        style={formStyles.input}
      />
      <CurrencyField value={values.currency} onChange={(currency) => onChange({ currency })} />

      <Text style={formStyles.label}>{t('form.site')}</Text>
      <TextInput value={values.siteName} onChangeText={(siteName) => onChange({ siteName })} style={formStyles.input} />

      <Text style={formStyles.label}>{t('form.reason')}</Text>
      <TextInput
        value={values.reason}
        onChangeText={(reason) => onChange({ reason })}
        placeholder={t('form.reasonPlaceholder')}
        placeholderTextColor={colors.muted}
        style={[formStyles.input, { minHeight: 70 }]}
        multiline
      />
      <Text style={formStyles.hint}>{t('form.reasonHint')}</Text>
    </>
  );
}

const OTHER = '__other__';

/**
 * Choix de la devise : puces pour les devises courantes + « Autre » pour saisir un code ISO
 * (ex. BRL). Une devise lue sur le site et absente de la liste est ajoutée en tête.
 */
export function CurrencyField({ value, onChange }: { value: string; onChange: (currency: string) => void }) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const formStyles = useFormStyles();
  const listed = CURRENCIES.includes(value);
  const [typing, setTyping] = useState(false);

  const options = [
    ...(value && !listed && !typing ? [{ key: value, label: value }] : []),
    ...CURRENCIES.map((c) => ({ key: c, label: c })),
    { key: OTHER, label: `✎ ${t('form.otherCurrency')}` },
  ];

  return (
    <>
      <ChoiceChips
        label={t('form.currency')}
        options={options}
        selected={typing ? OTHER : value}
        horizontal
        onSelect={(key) => {
          setTyping(key === OTHER);
          if (key !== OTHER) onChange(key);
        }}
      />
      {typing && (
        <TextInput
          value={value}
          onChangeText={(v) => onChange(v.replace(/[^a-zA-Z]/g, '').toUpperCase())}
          placeholder="BRL, MXN, INR…"
          placeholderTextColor={colors.muted}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={3}
          autoFocus
          style={[formStyles.input, { width: 120 }]}
        />
      )}
    </>
  );
}
