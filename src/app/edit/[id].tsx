import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, Text, TextInput, View } from 'react-native';
import { Button } from '../../components/Button';
import { ChoiceChips } from '../../components/ChoiceChips';
import { formFromItem, ItemFields, itemFieldsFromForm, useFormStyles, type ItemFormValues } from '../../components/ItemForm';
import { useItems } from '../../context/ItemsContext';
import { useI18n, useSettings, useTheme } from '../../context/SettingsContext';
import { DELAY_DAYS, formatDate, reminderDate } from '../../lib/format';
import { goBack } from '../../lib/navigation';
import type { WishItem } from '../../types';

export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, loaded } = useItems();
  const { colors } = useTheme();
  const { t } = useI18n();
  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.muted }}>{loaded ? t('common.itemGone') : t('common.loading')}</Text>
      </View>
    );
  }
  // Le formulaire n'est monté qu'une fois l'objet trouvé : son état initial vient de l'objet.
  return <EditForm item={item} />;
}

type DelayKey = 'keep' | 'test' | `${number}`;

/** Date du rappel pour une option : les délais comptent depuis l'ajout de l'objet, comme à la création. */
function remindAtFor(key: DelayKey, item: WishItem, now: number): number {
  if (key === 'keep') return item.remindAt;
  if (key === 'test') return now + 15_000;
  return reminderDate(item.createdAt, Number(key));
}

function EditForm({ item }: { item: WishItem }) {
  const { updateItem } = useItems();
  const { settings } = useSettings();
  const { colors } = useTheme();
  const { t } = useI18n();
  const formStyles = useFormStyles();

  const [form, setForm] = useState<ItemFormValues>(() => formFromItem(item, settings.currency));
  const [link, setLink] = useState(item.url);
  const [delay, setDelay] = useState<DelayKey>('keep');
  const [saving, setSaving] = useState(false);
  const [openedAt] = useState(() => Date.now());

  const waiting = item.status === 'waiting';
  const update = (changes: Partial<ItemFormValues>) => setForm((f) => ({ ...f, ...changes }));

  const delayOptions: { key: DelayKey; label: string }[] = [
    { key: 'keep', label: t('delay.keep') },
    ...(__DEV__ ? [{ key: 'test' as const, label: t('delay.test') }] : []),
    ...DELAY_DAYS.map((d) => ({ key: `${d}` as const, label: t('delay.days', d) })),
  ];

  const previewAt = remindAtFor(delay, item, openedAt);
  let delayHint: string;
  if (delay === 'test') delayHint = t('delay.previewTest');
  else if (previewAt <= openedAt) delayHint = t('delay.elapsed');
  else delayHint = t('delay.preview', formatDate(previewAt));

  const save = async () => {
    if (!form.title.trim()) {
      Alert.alert(t('form.missingName.title'), t('form.missingName.text'));
      return;
    }
    setSaving(true);
    try {
      await updateItem(item.id, {
        ...itemFieldsFromForm(form),
        url: link.trim(),
        // Un autre lien n'est plus la même vente flash : on oublie sa date de fin.
        ...(link.trim() !== item.url ? { flashSaleEndsAt: undefined } : {}),
        ...(waiting ? { remindAt: remindAtFor(delay, item, Date.now()) } : {}),
      });
      goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={formStyles.container} keyboardShouldPersistTaps="handled">
        <Text style={formStyles.label}>{t('form.link')}</Text>
        <TextInput
          value={link}
          onChangeText={setLink}
          placeholder="https://…"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={formStyles.input}
        />

        <ItemFields values={form} onChange={update} />

        {waiting && (
          <ChoiceChips
            label={t('edit.delayLabel')}
            options={delayOptions}
            selected={delay}
            onSelect={setDelay}
            hint={delayHint}
          />
        )}

        <Button title={t('common.save')} onPress={save} loading={saving} style={{ marginTop: 24 }} />
        <Button title={t('common.cancel')} variant="ghost" onPress={goBack} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
