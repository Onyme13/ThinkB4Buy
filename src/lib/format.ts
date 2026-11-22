import { getLocale, t } from '../i18n';
import type { WishItem } from '../types';

/** Devises proposées dans le formulaire et les réglages. */
export const CURRENCIES = ['CHF', 'EUR', 'USD', 'GBP', 'CAD', 'AUD', 'JPY', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK'];

// Devise par défaut (réglage utilisateur), mise à jour par SettingsProvider.
let defaultCurrency = 'CHF';
export function setDefaultCurrency(currency: string): void {
  defaultCurrency = currency;
}
export const getDefaultCurrency = () => defaultCurrency;

export function formatPrice(price?: number, currency?: string): string {
  if (price === undefined) return '';
  const cur = currency || defaultCurrency;
  try {
    return new Intl.NumberFormat(getLocale(), {
      style: 'currency',
      currency: cur,
      // Prix rond sans décimales, comme en magasin (« 199 CHF » plutôt que « 199,00 CHF »).
      ...(Number.isInteger(price) ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
    }).format(price);
  } catch {
    return `${price.toFixed(2)} ${cur}`;
  }
}

/** "dans 2 j 5 h", "dans 3 h", "dans 12 min" (selon la langue). */
export function formatRemaining(ms: number): string {
  if (ms <= 0) return t('time.now');
  const min = Math.ceil(ms / 60_000);
  if (min < 60) return t('time.inMinutes', min);
  const h = Math.floor(min / 60);
  if (h < 24) return t('time.inHours', h);
  return t('time.inDays', Math.floor(h / 24), h % 24);
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(getLocale(), { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Total des montants par devise, ex. "245,00 CHF + 30,00 €". */
export function sumByCurrency(items: WishItem[]): string {
  const totals = new Map<string, number>();
  for (const it of items) {
    if (it.price === undefined) continue;
    const cur = it.currency || defaultCurrency;
    totals.set(cur, (totals.get(cur) ?? 0) + it.price);
  }
  if (totals.size === 0) return formatPrice(0, defaultCurrency);
  return [...totals].map(([cur, total]) => formatPrice(total, cur)).join(' + ');
}

/** Rappel à J+N à 18h (heure où l'on est plus disponible pour réfléchir). */
export function reminderDate(fromMs: number, days: number): number {
  const d = new Date(fromMs);
  d.setDate(d.getDate() + days);
  d.setHours(18, 0, 0, 0);
  return d.getTime();
}

/** Délais de réflexion proposés, en jours (libellé : t('delay.days', n)). */
export const DELAY_DAYS = [3, 7, 14, 30];
