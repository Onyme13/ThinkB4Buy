import type { Messages } from './fr';

const n1 = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const de: Messages = {
  'common.cancel': 'Abbrechen',
  'common.save': 'Speichern',
  'common.delete': 'Löschen',
  'common.loading': 'Wird geladen…',
  'common.itemGone': 'Dieser Artikel existiert nicht mehr.',

  'nav.home': 'ThinkB4Buy',
  'nav.add': 'Neuer Wunsch',
  'nav.edit': 'Bearbeiten',
  'nav.settings': 'Einstellungen',

  'home.section.due': '⏰ Jetzt entscheiden',
  'home.section.thinking': '🤔 Bedenkzeit',
  'home.section.history': '📜 Verlauf',
  'home.stat.waiting': 'in Bedenkzeit',
  'home.stat.skipped': 'Käufe vermieden',
  'home.stat.saved': 'gespart',
  'home.empty.title': 'Keine offenen Wünsche',
  'home.empty.text':
    'Du möchtest etwas kaufen? Füge den Link hier hinzu, statt sofort zu kaufen. In ein paar Tagen fragen wir dich, ob du es immer noch brauchst.',
  'home.fab': '＋ Ich möchte etwas kaufen…',

  'card.bought': 'Gekauft',
  'card.skipped': 'Vermieden 🌱',
  'card.due': 'Entscheiden',

  'time.now': 'jetzt',
  'time.inMinutes': (n) => `in ${n} Min.`,
  'time.inHours': (n) => `in ${n} Std.`,
  'time.inDays': (d, h) => (h ? `in ${d} T. ${h} Std.` : `in ${d} ${n1(d, 'Tag', 'Tagen')}`),

  'delay.days': (days) =>
    days === 7 ? '1 Woche' : days === 14 ? '2 Wochen' : days === 30 ? '1 Monat' : `${days} ${n1(days, 'Tag', 'Tage')}`,
  'delay.test': 'Test 15 s',
  'delay.keep': 'Datum behalten',
  'delay.previewTest': 'Erinnerung in 15 Sekunden.',
  'delay.preview': (date) => `Erinnerung am ${date} um 18 Uhr.`,
  'delay.elapsed': 'Diese Frist ist schon vorbei: Der Artikel landet unter «Jetzt entscheiden».',

  'form.link': 'Link zum Artikel',
  'form.name': 'Name',
  'form.price': 'Preis',
  'form.currency': 'Währung',
  'form.otherCurrency': 'Andere',
  'form.site': 'Shop',
  'form.reason': 'Warum willst du es? (optional)',
  'form.reasonPlaceholder': 'z. B.: Mein alter Kopfhörer ist kaputt / auf Instagram gesehen…',
  'form.reasonHint': 'Wir zeigen dir deine Antwort wieder, wenn du entscheidest.',
  'form.missingName.title': 'Name fehlt',
  'form.missingName.text': 'Gib dem Artikel wenigstens einen Namen.',

  'add.paste': '📋 Link einfügen',
  'add.analyze': '🔍 Analysieren',
  'add.manual': 'Kein Link? Von Hand eingeben',
  'add.linkNotFound.title': 'Kein Link gefunden',
  'add.linkNotFound.text': 'Füge einen Link ein, der mit http:// oder https:// beginnt.',
  'add.clipboardEmpty.title': 'Zwischenablage leer',
  'add.clipboardEmpty.text': 'Kopiere zuerst den Link des Artikels in deinem Browser.',
  'add.scanPartial': 'Einige Infos konnten nicht automatisch gelesen werden, bitte unten ergänzen.',
  'add.scanFailed': 'Dieser Shop lässt sich nicht analysieren. Bitte die Infos von Hand eingeben.',
  'add.scanBlockedWithHint':
    'Dieser Shop blockiert das automatische Auslesen (z. B. Ricardo). Der Name stammt aus dem Link: bitte prüfen und den Preis ergänzen.',
  'add.delayLabel': 'Erneut fragen in',
  'add.submit': 'Ich nehme mir Bedenkzeit',
  'add.notifOff.title': 'Benachrichtigungen deaktiviert',
  'add.notifOff.text':
    'Der Artikel ist gespeichert, aber ohne Benachrichtigungen bekommst du keine Erinnerung. Aktiviere sie in den Einstellungen ⚙️.',

  'edit.delayLabel': 'Erneut fragen (ab dem Hinzufügen)',

  'item.q1': 'Hast du schon etwas, das dasselbe kann?',
  'item.q2': 'Wirst du es in 6 Monaten noch benutzen?',
  'item.q3': 'Würdest du es auch ohne Rabatt kaufen?',
  'item.q4': 'Wie viele Arbeitsstunden kostet dich dieser Preis?',
  'item.skipDone.title': 'Bravo 🌱',
  'item.skipDone.withPrice': (price) => `${price} gespart und ein Artikel weniger, der produziert werden muss.`,
  'item.skipDone.noPrice': 'Ein Spontankauf weniger!',
  'item.snooze.title': 'Noch etwas Bedenkzeit',
  'item.snooze.text': 'Wann sollen wir dich wieder fragen?',
  'item.delete.title': 'Löschen?',
  'item.delete.text': 'Der Artikel wird aus deiner Liste und deinen Statistiken entfernt.',
  'item.addedOn': (date) => `Hinzugefügt am ${date}`,
  'item.reasonLabel': 'Was du damals gesagt hast:',
  'item.thinking.title': '⏳ Bedenkzeit',
  'item.thinking.text': (when, date) =>
    `Wir fragen dich ${when} wieder (${date}). Versuch bis dahin, nicht mehr daran zu denken.`,
  'item.giveUpEarly': 'Ich will es doch nicht mehr',
  'item.flashOver.title': '⚡ Flash-Sale vorbei',
  'item.flashOver.text': (date) =>
    `Das Angebot ist am ${date} abgelaufen, und du kommst sehr gut ohne aus. Willst du es ohne Countdown wirklich noch?`,
  'item.due.title': (days) => `Schon ${days} ${n1(days, 'Tag', 'Tage')}. Willst du es immer noch?`,
  'item.decide.skip': '🌱 Ich brauche es nicht mehr',
  'item.decide.buy': '🛒 Ja, ich kaufe es',
  'item.decide.snooze': '🤔 Ich brauche mehr Zeit',
  'item.status.skipped': (date) => `🌱 Kauf vermieden am ${date}`,
  'item.status.bought': (date) => `🛒 Gekauft am ${date}`,
  'item.snoozedTimes': (n) => `Nach ${n} ${n1(n, 'Aufschub', 'Aufschüben')}.`,
  'item.edit': '✏️ Bearbeiten',
  'item.openPage': 'Produktseite öffnen',

  'settings.notifications': '🔔 Benachrichtigungen',
  'settings.notif.checking': 'Wird geprüft…',
  'settings.notif.granted': 'Erlaubt',
  'settings.notif.undetermined': 'Noch nicht erlaubt',
  'settings.notif.denied': 'Abgelehnt',
  'settings.notif.why': 'Ohne Benachrichtigungen kann ThinkB4Buy dich nach ein paar Tagen nicht erneut fragen.',
  'settings.notif.test': 'Test-Benachrichtigung senden',
  'settings.notif.allow': 'Benachrichtigungen erlauben',
  'settings.notif.blocked':
    'Android fragt nicht mehr nach: Aktiviere sie in den App-Einstellungen und komm dann hierher zurück.',
  'settings.notif.openSettings': 'Android-Einstellungen öffnen',
  'settings.notif.testSent.title': 'Benachrichtigung gesendet',
  'settings.notif.testSent.text': 'Sie kommt in 5 Sekunden.',
  'settings.notif.off': 'Benachrichtigungen deaktiviert',
  'settings.reminders': '⏰ Erinnerungen',
  'settings.reminders.summary': (waiting, active) =>
    `${waiting} ${n1(waiting, 'Artikel', 'Artikel')} in Bedenkzeit · ` +
    (active === undefined ? '…' : `${active} ${n1(active, 'Erinnerung', 'Erinnerungen')} geplant`),
  'settings.reminders.hint':
    'Die App prüft die Erinnerungen bei jedem Öffnen (nützlich nach einer Wiederherstellung oder einem Update des Telefons).',
  'settings.reminders.check': 'Erinnerungen jetzt prüfen',
  'settings.reminders.fixed.title': 'Erinnerungen repariert',
  'settings.reminders.fixed.text': (n) =>
    n > 1 ? `${n} Erinnerungen wurden neu geplant.` : '1 Erinnerung wurde neu geplant.',
  'settings.reminders.ok.title': 'Alles in Ordnung',
  'settings.reminders.ok.text': 'Jeder Artikel in Bedenkzeit hat seine Erinnerung.',
  'settings.prefs': '🎨 Einstellungen',
  'settings.currency': 'Standardwährung',
  'settings.currency.hint':
    'Für neue Artikel, wenn der Shop keine Währung angibt, und für die gesparte Summe.',
  'settings.theme': 'Design',
  'settings.theme.system': 'System',
  'settings.theme.light': 'Hell',
  'settings.theme.dark': 'Dunkel',
  'settings.language': 'Sprache',
  'settings.language.system': 'System',
  'settings.tutorial': 'Einführung erneut ansehen',
  'settings.about': 'ℹ️ Über',
  'settings.about.privacy': 'Alle deine Daten bleiben auf diesem Telefon. Kein Konto, kein Server.',

  'notif.channel.name': 'Bedenkzeit-Erinnerungen',
  'notif.channel.description': 'Fragt dich, ob du einen Artikel immer noch kaufen willst',
  'notif.reminder.title': (title) => `Willst du «${title}» immer noch?`,
  'notif.reminder.body': (days) =>
    `Schon ${days} ${n1(days, 'Tag', 'Tage')}. Nimm dir 30 Sekunden, um zu entscheiden, ob du es noch brauchst.`,
  'notif.reminder.bodySnoozed': 'Deine zusätzliche Bedenkzeit ist vorbei. Brauchst du es noch?',
  'notif.test.title': 'ThinkB4Buy funktioniert 🌱',
  'notif.test.body': 'So sehen deine Erinnerungen aus.',

  'onb.skip': 'Überspringen',
  'onb.next': 'Weiter',
  'onb.start': 'Los geht’s!',
  'onb.1.title': 'Lust, etwas zu kaufen?',
  'onb.1.text':
    'Statt sofort zu kaufen, teile die Produktseite aus deinem Browser mit ThinkB4Buy oder füge den Link in der App ein.',
  'onb.2.title': 'Lass ein paar Tage vergehen',
  'onb.2.text':
    'Die App legt den Artikel zur Seite und erinnert dich nach 3 Tagen, einer Woche oder einem Monat – du entscheidest.',
  'onb.3.title': 'Entscheide mit kühlem Kopf',
  'onb.3.text':
    'Willst du es noch? Dann kauf es entspannt. Brauchst du es nicht mehr? Bravo: Geld gespart und ein Artikel weniger.',
  'onb.3.notif': 'Damit ThinkB4Buy dich im richtigen Moment fragen kann, braucht es Benachrichtigungen.',
  'onb.enableNotifs': '🔔 Erinnerungen aktivieren',
  'onb.notifsOn': '✅ Erinnerungen aktiviert',
};
