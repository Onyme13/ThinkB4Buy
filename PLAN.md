# PLAN — ThinkB4Buy

> Feuille de route vivante. Coche les cases au fur et à mesure (`[x]`), ajoute tes idées, change les priorités.
> Légende priorité : 🔴 indispensable · 🟠 important · 🟢 bonus

---

## ✅ Fait — MVP (v0.1)

- [x] Projet Expo SDK 58 + Expo Router + TypeScript
- [x] Ajout d'un objet par lien (bouton « Coller ») ou saisie manuelle
- [x] Scan automatique : nom, prix, devise, photo, site (JSON-LD → Open Graph → heuristiques)
- [x] Champ « Pourquoi tu en as envie ? » réaffiché au moment de décider
- [x] Délai au choix (3 j / 1 sem. / 2 sem. / 1 mois) + option « Test 15 s » en dev
- [x] Notification locale à J+N à 18h → tap = ouvre la fiche de l'objet
- [x] Décision : « plus besoin » / « je l'achète » / « plus de temps »
- [x] Accueil : à décider / en réflexion / historique + total économisé
- [x] Stockage 100 % local (AsyncStorage)

---

## Étape 1 — Tester le MVP sur un vrai téléphone 🔴

- [x] Installer Expo Go, lancer `npm start`, scanner le QR code
- [x] Vérifier la demande de permission de notification (Android 13+)
- [x] Tester le cycle complet avec « Test 15 s » : app ouverte, app en arrière-plan, app fermée
- [X] Tester le scan sur les sites que j'utilise vraiment 
- [x] Noter ici les bugs trouvés ⤵

### Bugs trouvés

- [x] Console Error

Uncaught (in promise, id: 0) Error: Call to function 'ExpoNotificationChannelManager.setNotificationChannelAsync' has been rejected.
→ Caused by: java.lang.NullPointerException: Attempt to invoke virtual method 'java.lang.Class java.lang.Object.getClass()' on a null object reference

Source:
C:\Users\jocor\Desktop\ThinkB4Buy\node_modules\expo-modules-core\build\errors\CodedError.js (9:13)

Call Stack:
constructor (C:\Users\jocor\Desktop\ThinkB4Buy\node_modules\expo-modules-core\build\errors\CodedError.js:9)

  > 🔧 **Corrigé (à re-tester)** : bug du module natif d'Expo Go à la création du canal. L'erreur est maintenant interceptée et les rappels passent par le canal par défaut s'il le faut (`src/lib/notifications.ts`).

- [x] Quand je clique sur la notification, l'app ne souvre pas 

  > 🔧 **Corrigé (à re-tester)** : gestion du tap réécrite selon le schéma de la doc Expo (démarrage à froid + app en arrière-plan) dans `src/app/_layout.tsx`. À tester dans les 3 cas : app ouverte, en arrière-plan, fermée. Si ça ne marche toujours pas **app fermée**, c'est probablement une limite d'Expo Go → re-tester avec le development build de l'étape 2.

---

## Étape 2 — Partager directement depuis le navigateur 🔴

Le geste le plus naturel : sur la page produit → **Partager** → **ThinkB4Buy**. Aujourd'hui il faut copier/coller.

- [x] Choisir le module de « share intent » compatible SDK 58 → **`expo-sharing`** (module officiel, réception de partage expérimentale), pas de librairie tierce
- [x] Configurer le **development build** : `expo-dev-client` installé, `eas.json` créé (profils `development` / `preview` / `production` en APK), scripts `npm run build:dev` et `npm run build:preview`
- [x] À la réception d'un partage : ouvrir directement l'écran d'ajout avec le lien pré-rempli et lancer le scan (`src/app/+native-intent.tsx` + `src/lib/share.ts`)
- [x] Gérer le texte partagé qui contient autre chose que le lien : le lien est extrait du texte, et s'il n'y a pas de lien, le texte sert de nom
- [x] Bouton retour cohérent quand l'app s'ouvre directement sur l'ajout ou sur une fiche (l'accueil est toujours en dessous)
- [x] Compte expo.dev, login, projet EAS lié (`projectId` dans app.json), clé de signature créée
- [x] Bug `spawn git ENOENT` à l'envoi : le git de devkitPro/MSYS2 renvoyait un chemin Unix. Corrigé par `scripts/eas.mjs`, qui force Git pour Windows
- [ ] **À faire par toi** : `npm run build:dev` → installer l'APK (voir README)
- [x] Tester : Chrome → page produit → Partager → ThinkB4Buy, avec l'app fermée **et** l'app déjà ouverte
- [x] Re-tester le tap sur la notification avec l'app fermée (le bug vu dans Expo Go)

---

## Étape 3 — Robustesse 🟠

- [x] Re-programmer les rappels au démarrage si une notification a disparu (restauration du téléphone, mise à jour…). La vérification se fait aussi à chaque retour dans l'app, sans jamais afficher la demande de permission
- [x] Écran **Réglages** (⚙️ sur l'accueil) : statut des notifications, bouton « Autoriser » ou « Ouvrir les réglages Android », notification de test, nombre de rappels programmés, bouton « Vérifier les rappels »
- [x] Pouvoir **modifier** un objet après l'ajout (lien, nom, prix, devise, site, raison, délai). Le rappel est reprogrammé automatiquement. Le formulaire est partagé avec l'écran d'ajout (`src/components/ItemForm.tsx`)
- [ ] **À tester sur le téléphone** : refuser puis autoriser les notifications depuis Réglages, modifier le délai d'un objet (avec « Test 15 s »), notification de test
- [x] Versionner le format des données stockées (`src/lib/migrations.ts`) :
  - les données sont enregistrées sous la forme `{ version, items }` ;
  - l'ancien format est migré automatiquement au premier lancement ;
  - chaque objet est vérifié et ses champs manquants complétés ;
  - les données illisibles ou venant d'une version plus récente de l'app sont **sauvegardées à part** au lieu d'être écrasées.
  - Pour changer le format plus tard : la marche à suivre est en tête de `migrations.ts`.
- [x] Tests unitaires avec Jest + `jest-expo` (`npm test`), soit 54 tests :
  - scanner : `parsePrice`, `extractUrl`, `hostnameOf`, décodage des entités HTML, extraction sur 5 pages HTML enregistrées (JSON-LD, `@graph`, Open Graph seul, type Amazon, page vide), erreur 403 ;
  - migrations et stockage.
  - Les tests ont révélé et fait corriger 2 vrais défauts du scanner : les entités comme `&eacute;` n'étaient pas décodées, et sur les pages type Amazon seul le premier `a-offscreen` était lu.

---

## Étape 4 — Finitions visuelles 🟢

- [x] Icône de l'app + écran de démarrage (splash) personnalisés
  - Le motif est un sac de courses avec un sablier découpé (« attends avant d'acheter »), aux couleurs de l'app.
  - Icône adaptative Android, icône thématique (Android 13+), écran de démarrage clair et sombre.
  - Images régénérables avec `scripts/generate-assets.js`.
- [x] Ajout des devises dans les options de l'app
  - Réglages : choix de la **devise par défaut** (12 devises), utilisée pour les nouveaux objets et pour le total économisé.
  - Formulaire : sélecteur de devise par puces, plus « Autre » pour saisir n'importe quel code ISO.
- [x] Icône de notification monochrome (96×96, blanche sur transparent)
- [x] Mode sombre : thème **Système / Clair / Sombre** au choix dans Réglages. Toute l'app suit, y compris la barre d'état et l'écran de démarrage.
- [x] Petit tutoriel au premier lancement (3 écrans)
  - La dernière page propose d'activer les notifications.
  - On peut le revoir depuis Réglages.
- [x] Traduction (allemand, anglais) 🟢
  - Langue **Système / Français / Deutsch / English** au choix dans Réglages. Sur Android 13+, elle est aussi réglable dans les paramètres de langue de l'app.
  - Dates, montants, notifications et nom du canal de notification sont traduits.
  - TypeScript et les tests vérifient qu'aucune traduction ne manque.
- [x] Se focus sur le marché suisse. Une app qui gère bien Galaxus, Digitec, Ricardo, Manor et les francs suisses
  - **Galaxus / Digitec / Manor** : vérifiés sur de vraies pages produit. On obtient le nom **avec la marque** (« SodaStream Ultimate Multi-Drink », « Dyson Lisseur sans fil »), le prix en CHF, la photo et le nom de la boutique.
  - **Francs suisses** : prix lus au format suisse (`Fr. 49.90`, `CHF 1'299.–`, `49.–`). Un bug corrigé au passage : `Fr. 49.90` était lu 0.49. Les prix ronds s'affichent sans décimales (« 199 CHF »).
  - Noms lisibles pour une vingtaine de boutiques suisses : Brack, Interdiscount, Microspot, Fust, tutti, Coop, Migros…
  - 22 tests ajoutés (97 au total)
- [ ] **À faire par toi : recompiler le development build** (`npm run build:dev`) : 3 nouveaux modules natifs (écran de démarrage, mode sombre Android, langue). ⚠️ L'ancien build **plantera au démarrage** avec ce code.
- [ ] À tester sur le téléphone :
  - [x] tutoriel au premier lancement
  - [x] thème sombre, et passage clair/sombre du système
  - [x] changement de langue
  - [x] devise par défaut
  - [x] icône sur l'écran d'accueil et dans les notifications
  - [x] écran de démarrage : à vérifier sur un build **preview** (`npm run build:preview`), car un build de développement ne l'affiche pas fidèlement
- [x] Correction de bugs :
  - [x] `unstable_settings.initialRouteName` is deprecated. Use `unstable_settings.anchor` instead. Remplacé par `anchor: 'index'` dans `src/app/_layout.tsx` (même rôle : l'accueil reste sous l'écran ouvert par un partage ou une notification).
- [x] Compatible avec le site Qoqa.ch
  - Vérifié sur 4 vraies offres, en français et en allemand. On obtient le nom avec la marque, le prix en CHF, la photo et « QoQa ».
  - Quand une offre a plusieurs prix (« De 52.90 à 119.– »), l'app prend le **prix de départ**. Corrige-le si tu vises une variante plus chère.
  - Une offre **terminée** n'affiche plus de prix : seuls le nom et la photo sont repris.
  - 3 tests ajoutés (100 au total).
  - [x] Message **« ⚡ Vente flash terminée »** dans la fiche quand l'offre a expiré pendant la réflexion : « L'offre s'est terminée le …, et tu t'en passes très bien. Sans le compte à rebours, en as-tu encore vraiment envie ? »
    - La date de fin est lue sur la page au moment de l'ajout. Ça ne marche que pour les sites de ventes flash (QoQa pour l'instant), car ailleurs cette date ne veut rien dire.
    - Les objets déjà ajoutés n'ont pas cette date : seuls les nouveaux ajouts afficheront le message.
    - 3 tests ajoutés (103 au total).
    - [ ] **À tester sur le téléphone** : ajouter une offre QoQa du jour, attendre la fin de l'offre puis ouvrir la fiche
  - [ ] **À tester sur le téléphone** : partager une offre depuis l'app QoQa (pas seulement depuis Chrome) et vérifier que le lien arrive bien


---

## Étape 5 — Publication sur le Play Store 🟠

- [x] Vérifier que le nom est libre (recherche du 25.11.2026)
  - **Play Store** : aucune app « ThinkB4Buy ». L'identifiant `com.thinkb4buy.app` est libre.
  - **App Store** (Suisse, France, USA) : aucune app « ThinkB4Buy ».
  - **Web** : aucun produit de ce nom. Les domaines `thinkb4buy.com`, `.ch` et `.app` semblent libres (aucune entrée DNS, à confirmer chez un registraire).
  - ⚠️ **Catégorie très concurrencée**, une vingtaine d'apps similaires :
    - noms proches : « BuySift | Think Before You Buy », « ThinkTwice - Save Money », « Think Twice, Buy Once » (5K+ téléchargements), « HOLD UP: Think Before You Buy » et « DelayBuy: Think Before You Buy » (iOS) ;
    - même concept : StillWant, 48-Hour Rule, BuyLater, ImpulStop…
    - « ThinkB4Buy » reste distinct grâce au « B4 ». L'atout à mettre en avant dans la fiche, c'est le **partage depuis le navigateur + scan automatique**, et le **marché suisse** (Galaxus, Digitec, QoQa, CHF, FR/DE).
  - Pas vérifié : les **marques déposées** → recherche gratuite sur [swissreg.ch](https://www.swissreg.ch) (et EUIPO si publication dans l'UE)
- [x] **À décider par toi** : garder « ThinkB4Buy » (recommandé) et choisir le titre de la fiche (30 caractères max sur le Play Store), par ex. « ThinkB4Buy – Achats réfléchis » ou « ThinkB4Buy: Stop impulse buys »
- [x] Créer un compte développeur Google Play (frais unique)
- [ ] Rédiger une politique de confidentialité (simple : aucune donnée ne quitte le téléphone)
- [ ] Configurer EAS (`eas.json`) et faire un build de production
- [ ] Captures d'écran + description de la fiche Play Store
- [ ] Test fermé avec quelques amis avant la publication publique

---

## Plus tard 💭

- [ ] Option premium achat unique, don unique aide le développement de l'application. 1chf, 5chf & 20chf
- [ ] Version iOS (le code est déjà compatible, il faudra un compte Apple Developer)

---

## Idées en vrac

- _(ajoute tes idées ici)_
