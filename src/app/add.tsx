import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../components/Button';
import { ChoiceChips } from '../components/ChoiceChips';
import { emptyForm, ItemFields, itemFieldsFromForm, useFormStyles, type ItemFormValues } from '../components/ItemForm';
import { useItems } from '../context/ItemsContext';
import { useI18n, useSettings, useTheme } from '../context/SettingsContext';
import { DELAY_DAYS, formatDate, reminderDate } from '../lib/format';
import { goBack } from '../lib/navigation';
import { extractUrl, fetchProductInfo, shopName, titleFromSharedText, titleFromUrl } from '../lib/scraper';
import { takeSharedText } from '../lib/share';
import { radius, type Colors } from '../theme';

/** Délai 0 = option de test « 15 s », proposée seulement en développement. */
const TEST_DELAY = 0;

export default function AddScreen() {
  const { addItem } = useItems();
  const { settings } = useSettings();
  const { colors } = useTheme();
  const { t } = useI18n();
  const formStyles = useFormStyles();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [link, setLink] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [scanError, setScanError] = useState<string>();
  const [form, setForm] = useState<ItemFormValues>(() => emptyForm(settings.currency));
  const [days, setDays] = useState(3);
  const [saving, setSaving] = useState(false);
  const [openedAt] = useState(() => Date.now());

  const delays = [
    ...(__DEV__ ? [{ key: TEST_DELAY, label: t('delay.test') }] : []),
    ...DELAY_DAYS.map((d) => ({ key: d, label: t('delay.days', d) })),
  ];

  const update = (changes: Partial<ItemFormValues>) => setForm((f) => ({ ...f, ...changes }));

  const scan = async (raw: string) => {
    const url = extractUrl(raw);
    if (!url) {
      Alert.alert(t('add.linkNotFound.title'), t('add.linkNotFound.text'));
      return;
    }
    setLink(url);
    setScanning(true);
    setScanError(undefined);
    // Indice de nom si la page ne se laisse pas lire (ex. Ricardo et son captcha) :
    // le texte partagé avec le lien, sinon les mots de l'adresse.
    const titleHint = titleFromSharedText(raw, url) ?? titleFromUrl(url);
    try {
      const info = await fetchProductInfo(url);
      update({
        title: info.title ?? titleHint ?? '',
        price: info.price !== undefined ? String(info.price) : '',
        ...(info.currency ? { currency: info.currency } : {}),
        imageUrl: info.imageUrl,
        siteName: info.siteName ?? shopName(url),
        flashSaleEndsAt: info.flashSaleEndsAt,
      });
      if (!info.title || info.price === undefined) setScanError(t('add.scanPartial'));
    } catch {
      update({ siteName: shopName(url), flashSaleEndsAt: undefined, ...(titleHint ? { title: titleHint } : {}) });
      setScanError(titleHint ? t('add.scanBlockedWithHint') : t('add.scanFailed'));
    } finally {
      setScanning(false);
      setScanned(true);
    }
  };

  // Ouvert via le menu « Partager » d'Android (voir +native-intent.tsx) : on lit le contenu
  // partagé puis on lance le scan automatiquement.
  const { shared } = useLocalSearchParams<{ shared?: string }>();
  const onShared = useEffectEvent((text: string | undefined) => {
    if (!text) return;
    if (extractUrl(text)) {
      scan(text);
    } else {
      // Texte partagé sans lien : on s'en sert comme nom, le reste se saisit à la main.
      update({ title: text.slice(0, 120) });
      setScanned(true);
    }
  });
  useEffect(() => {
    if (shared) takeSharedText().then(onShared);
  }, [shared]);

  const pasteAndScan = async () => {
    const text = await Clipboard.getStringAsync();
    if (!text) {
      Alert.alert(t('add.clipboardEmpty.title'), t('add.clipboardEmpty.text'));
      return;
    }
    await scan(text);
  };

  const save = async () => {
    if (!form.title.trim()) {
      Alert.alert(t('form.missingName.title'), t('form.missingName.text'));
      return;
    }
    setSaving(true);
    try {
      const now = Date.now();
      const { notificationsOk } = await addItem({
        ...itemFieldsFromForm(form),
        url: link,
        remindAt: days === TEST_DELAY ? now + 15_000 : reminderDate(now, days),
      });
      if (!notificationsOk) Alert.alert(t('add.notifOff.title'), t('add.notifOff.text'));
      goBack();
    } finally {
      setSaving(false);
    }
  };

  const remindHint =
    days === TEST_DELAY ? t('delay.previewTest') : t('delay.preview', formatDate(reminderDate(openedAt, days)));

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
          onSubmitEditing={() => scan(link)}
        />
        <View style={formStyles.row}>
          <Button title={t('add.paste')} variant="secondary" onPress={pasteAndScan} style={{ flex: 1 }} />
          <Button title={t('add.analyze')} onPress={() => scan(link)} loading={scanning} style={{ flex: 1 }} />
        </View>
        {!scanned && (
          <Pressable onPress={() => setScanned(true)}>
            <Text style={styles.link}>{t('add.manual')}</Text>
          </Pressable>
        )}

        {scanned && (
          <>
            {scanError && <Text style={styles.warning}>{scanError}</Text>}
            <ItemFields values={form} onChange={update} />
            <ChoiceChips label={t('add.delayLabel')} options={delays} selected={days} onSelect={setDays} hint={remindHint} />
            <Button title={t('add.submit')} onPress={save} loading={saving} style={{ marginTop: 24 }} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    link: { color: c.primary, textAlign: 'center', marginTop: 12, fontWeight: '600' },
    warning: {
      backgroundColor: c.warningSoft,
      color: c.text,
      padding: 12,
      borderRadius: radius,
      marginTop: 12,
    },
  });
