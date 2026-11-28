/**
 * Textes en français : langue de référence.
 * Les dictionnaires de/en doivent avoir exactement les mêmes clés (vérifié par TypeScript).
 * Une valeur peut être une fonction pour les textes avec variables ou pluriels.
 */
const s = (n: number) => (n > 1 ? 's' : '');

export const fr = {
  'common.cancel': 'Annuler',
  'common.save': 'Enregistrer',
  'common.delete': 'Supprimer',
  'common.loading': 'Chargement…',
  'common.itemGone': 'Cet objet n’existe plus.',

  'nav.home': 'ThinkB4Buy',
  'nav.add': 'Nouvelle envie',
  'nav.edit': 'Modifier',
  'nav.settings': 'Réglages',

  'home.section.due': '⏰ À décider maintenant',
  'home.section.thinking': '🤔 En réflexion',
  'home.section.history': '📜 Historique',
  'home.stat.waiting': 'en réflexion',
  'home.stat.skipped': 'achats évités',
  'home.stat.saved': 'économisés',
  'home.empty.title': 'Aucune envie en attente',
  'home.empty.text':
    'Tu as envie d’acheter quelque chose ? Ajoute le lien ici au lieu de l’acheter tout de suite. On te redemandera dans quelques jours si tu en as toujours besoin.',
  'home.fab': '＋ J’ai envie d’acheter…',

  'card.bought': 'Acheté',
  'card.skipped': 'Évité 🌱',
  'card.due': 'À décider',

  'time.now': 'maintenant',
  'time.inMinutes': (n: number) => `dans ${n} min`,
  'time.inHours': (n: number) => `dans ${n} h`,
  'time.inDays': (d: number, h: number) => (h ? `dans ${d} j ${h} h` : `dans ${d} j`),

  'delay.days': (days: number) =>
    days === 7 ? '1 semaine' : days === 14 ? '2 semaines' : days === 30 ? '1 mois' : `${days} jour${s(days)}`,
  'delay.test': 'Test 15 s',
  'delay.keep': 'Garder la date',
  'delay.previewTest': 'Rappel dans 15 secondes.',
  'delay.preview': (date: string) => `Rappel le ${date} à 18h.`,
  'delay.elapsed': 'Ce délai est déjà écoulé : l’objet passera dans « À décider ».',

  'form.link': 'Lien de l’objet',
  'form.name': 'Nom',
  'form.price': 'Prix',
  'form.currency': 'Devise',
  'form.otherCurrency': 'Autre',
  'form.site': 'Site',
  'form.reason': 'Pourquoi tu en as envie ? (optionnel)',
  'form.reasonPlaceholder': 'Ex. : mon vieux casque est cassé / je l’ai vu sur Instagram…',
  'form.reasonHint': 'On te remontrera ta réponse au moment de décider.',
  'form.missingName.title': 'Il manque le nom',
  'form.missingName.text': 'Donne au moins un nom à l’objet.',

  'add.paste': '📋 Coller le lien',
  'add.analyze': '🔍 Analyser',
  'add.manual': 'Pas de lien ? Saisir à la main',
  'add.linkNotFound.title': 'Lien introuvable',
  'add.linkNotFound.text': 'Colle un lien qui commence par http:// ou https://',
  'add.clipboardEmpty.title': 'Presse-papiers vide',
  'add.clipboardEmpty.text': 'Copie d’abord le lien de l’objet depuis ton navigateur.',
  'add.scanPartial': 'Certaines infos n’ont pas pu être lues automatiquement, complète-les ci-dessous.',
  'add.scanFailed': 'Ce site n’a pas voulu se laisser analyser. Remplis les infos à la main.',
  'add.scanBlockedWithHint':
    'Ce site bloque la lecture automatique (ex. Ricardo). Le nom a été repris du lien : vérifie-le et ajoute le prix.',
  'add.delayLabel': 'Me redemander dans',
  'add.submit': 'Je prends le temps d’y réfléchir',
  'add.notifOff.title': 'Notifications désactivées',
  'add.notifOff.text':
    'L’objet est enregistré, mais sans notification tu ne recevras pas le rappel. Active-les depuis l’écran Réglages ⚙️.',

  'edit.delayLabel': 'Me redemander (depuis l’ajout)',

  'item.q1': 'As-tu déjà quelque chose qui fait la même chose ?',
  'item.q2': 'L’utiliseras-tu encore dans 6 mois ?',
  'item.q3': 'L’achèterais-tu s’il n’était pas en promo ?',
  'item.q4': 'Combien d’heures de travail représente ce prix ?',
  'item.skipDone.title': 'Bravo 🌱',
  'item.skipDone.withPrice': (price: string) => `${price} économisés et un objet de moins à produire.`,
  'item.skipDone.noPrice': 'Un achat impulsif de moins !',
  'item.snooze.title': 'Encore un peu de réflexion',
  'item.snooze.text': 'Quand veux-tu qu’on te repose la question ?',
  'item.delete.title': 'Supprimer ?',
  'item.delete.text': 'L’objet sera retiré de ta liste et de tes statistiques.',
  'item.addedOn': (date: string) => `Ajouté le ${date}`,
  'item.reasonLabel': 'Ce que tu disais à l’époque :',
  'item.thinking.title': '⏳ Temps de réflexion',
  'item.thinking.text': (when: string, date: string) =>
    `On te reposera la question ${when} (${date}). D’ici là, essaie de ne plus y penser.`,
  'item.giveUpEarly': 'Finalement, je n’en veux plus',
  'item.flashOver.title': '⚡ Vente flash terminée',
  'item.flashOver.text': (date: string) =>
    `L’offre s’est terminée le ${date}, et tu t’en passes très bien. Sans le compte à rebours, en as-tu encore vraiment envie ?`,
  'item.due.title': (days: number) => `Ça fait ${days} jour${s(days)}. Toujours envie ?`,
  'item.decide.skip': '🌱 Je n’en ai plus besoin',
  'item.decide.buy': '🛒 Oui, je l’achète',
  'item.decide.snooze': '🤔 J’ai besoin de plus de temps',
  'item.status.skipped': (date: string) => `🌱 Achat évité le ${date}`,
  'item.status.bought': (date: string) => `🛒 Acheté le ${date}`,
  'item.snoozedTimes': (n: number) => `Après ${n} report${s(n)}.`,
  'item.edit': '✏️ Modifier',
  'item.openPage': 'Voir la page du produit',

  'settings.notifications': '🔔 Notifications',
  'settings.notif.checking': 'Vérification…',
  'settings.notif.granted': 'Autorisées',
  'settings.notif.undetermined': 'Pas encore autorisées',
  'settings.notif.denied': 'Refusées',
  'settings.notif.why': 'Sans notifications, ThinkB4Buy ne peut pas te reposer la question au bout de quelques jours.',
  'settings.notif.test': 'Envoyer une notification de test',
  'settings.notif.allow': 'Autoriser les notifications',
  'settings.notif.blocked':
    'Android ne permet plus de redemander : active-les dans les réglages de l’app, puis reviens ici.',
  'settings.notif.openSettings': 'Ouvrir les réglages Android',
  'settings.notif.testSent.title': 'Notification envoyée',
  'settings.notif.testSent.text': 'Elle arrive dans 5 secondes.',
  'settings.notif.off': 'Notifications désactivées',
  'settings.reminders': '⏰ Rappels',
  'settings.reminders.summary': (waiting: number, active: number | undefined) =>
    `${waiting} objet${s(waiting)} en réflexion · ` +
    (active === undefined ? '…' : `${active} rappel${s(active)} programmé${s(active)}`),
  'settings.reminders.hint':
    'L’app vérifie automatiquement les rappels à chaque ouverture (utile après une restauration ou une mise à jour du téléphone).',
  'settings.reminders.check': 'Vérifier les rappels maintenant',
  'settings.reminders.fixed.title': 'Rappels réparés',
  'settings.reminders.fixed.text': (n: number) =>
    n > 1 ? `${n} rappels ont été reprogrammés.` : '1 rappel a été reprogrammé.',
  'settings.reminders.ok.title': 'Tout est en ordre',
  'settings.reminders.ok.text': 'Chaque objet en réflexion a bien son rappel.',
  'settings.prefs': '🎨 Préférences',
  'settings.currency': 'Devise par défaut',
  'settings.currency.hint':
    'Utilisée pour les nouveaux objets quand le site n’indique pas de devise, et pour le total économisé.',
  'settings.theme': 'Thème',
  'settings.theme.system': 'Système',
  'settings.theme.light': 'Clair',
  'settings.theme.dark': 'Sombre',
  'settings.language': 'Langue',
  'settings.language.system': 'Système',
  'settings.tutorial': 'Revoir le tutoriel',
  'settings.about': 'ℹ️ À propos',
  'settings.about.privacy': 'Toutes tes données restent sur ce téléphone. Aucun compte, aucun serveur.',

  'notif.channel.name': 'Rappels de réflexion',
  'notif.channel.description': 'Te demande si tu veux toujours acheter un objet',
  'notif.reminder.title': (title: string) => `Tu veux toujours « ${title} » ?`,
  'notif.reminder.body': (days: number) =>
    `Ça fait ${days} jour${s(days)}. Prends 30 secondes pour décider si tu en as encore besoin.`,
  'notif.reminder.bodySnoozed': 'Ta réflexion supplémentaire est terminée. Alors, toujours besoin ?',
  'notif.test.title': 'ThinkB4Buy fonctionne 🌱',
  'notif.test.body': 'Tu recevras tes rappels de réflexion comme celui-ci.',

  'onb.skip': 'Passer',
  'onb.next': 'Suivant',
  'onb.start': 'C’est parti !',
  'onb.1.title': 'Une envie d’acheter ?',
  'onb.1.text':
    'Au lieu d’acheter tout de suite, partage la page du produit vers ThinkB4Buy depuis ton navigateur, ou colle le lien dans l’app.',
  'onb.2.title': 'Laisse passer quelques jours',
  'onb.2.text':
    'L’app garde l’objet de côté et te le rappelle après 3 jours, une semaine ou un mois : c’est toi qui choisis.',
  'onb.3.title': 'Décide à tête reposée',
  'onb.3.text':
    'Toujours envie ? Achète-le sereinement. Plus besoin ? Bravo : c’est de l’argent économisé et un objet de moins.',
  'onb.3.notif': 'Pour te reposer la question au bon moment, ThinkB4Buy a besoin des notifications.',
  'onb.enableNotifs': '🔔 Activer les rappels',
  'onb.notifsOn': '✅ Rappels activés',
};

/** Forme commune à toutes les langues : même clés, mêmes signatures de fonctions. */
export type Messages = {
  [K in keyof typeof fr]: (typeof fr)[K] extends (...args: infer A) => string ? (...args: A) => string : string;
};
