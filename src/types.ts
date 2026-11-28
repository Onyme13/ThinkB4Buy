export type ItemStatus = 'waiting' | 'bought' | 'skipped';

export interface WishItem {
  id: string;
  url: string;
  title: string;
  price?: number;
  currency?: string;
  imageUrl?: string;
  siteName?: string;
  /** Pourquoi je veux cet objet (écrit au moment de l'ajout). */
  reason?: string;
  createdAt: number;
  /** Date (ms) à laquelle on doit reposer la question. */
  remindAt: number;
  notificationId?: string;
  status: ItemStatus;
  decidedAt?: number;
  /** Nombre de fois où l'utilisateur a repoussé sa décision. */
  snoozeCount: number;
  /** Fin de l'offre (ms) quand l'objet vient d'une vente flash (QoQa…). */
  flashSaleEndsAt?: number;
}

/** Résultat de l'analyse d'une page produit. Tous les champs sont optionnels. */
export interface ProductInfo {
  title?: string;
  price?: number;
  currency?: string;
  imageUrl?: string;
  siteName?: string;
  /** Fin de l'offre (ms), seulement pour les sites de ventes flash. */
  flashSaleEndsAt?: number;
}
