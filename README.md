# ThinkB4Buy

Une app pour réfléchir avant d'acheter. Tu ajoutes le lien d'un objet qui te fait envie, l'app récupère sa photo, son prix et son site, puis te redemande quelques jours plus tard si tu en as toujours besoin.

## Lancer l'app sur ton téléphone Android

Depuis l'ajout du **partage depuis le navigateur**, l'app a besoin d'un *development build*. C'est ta propre version de l'app, installée sur le téléphone à la place d'Expo Go. La compilation se fait dans le cloud avec EAS, donc tu n'as pas besoin d'Android Studio.

### Première fois (≈ 15–20 min, à refaire seulement si on ajoute un module natif)

1. Crée un compte gratuit sur [expo.dev](https://expo.dev/signup).
2. Dans ce dossier, connecte-toi :
   ```bash
   npm run eas -- login
   ```
   Passe toujours par `npm run eas -- <commande>` (ou `npm run build:dev`) plutôt que par `npx eas-cli` directement. Le script [scripts/eas.mjs](scripts/eas.mjs) force l'utilisation de Git pour Windows, car le git de devkitPro/MSYS2 fait échouer l'envoi avec `spawn git ENOENT`.
3. Lance la compilation :
   ```bash
   npm run build:dev
   ```
   La première fois, EAS te propose de créer le projet sur expo.dev (réponds **oui**) et de générer une clé de signature Android (réponds **oui**).
4. À la fin, EAS affiche un **lien vers l'APK**. Ouvre-le sur ton téléphone, télécharge le fichier puis installe-le. Android te demandera d'autoriser l'installation depuis le navigateur.

### Au quotidien

```bash
npm start
```
Ouvre l'app **ThinkB4Buy** sur le téléphone. Elle trouve le serveur du PC si vous êtes sur le même Wi‑Fi. Sinon, scanne le QR code depuis l'app.

En mode développement, l'écran d'ajout propose un délai **« Test 15 s »**. Il sert à tester la notification sans attendre 3 jours.

> Expo Go marche encore pour tester le reste, mais le partage depuis le navigateur n'y fonctionne pas.

### Version de test sans PC

`npm run build:preview` produit un APK autonome. Il marche sans serveur de développement, mais n'a pas l'option « Test 15 s ». Tu peux le donner à des amis pour tester.

## Fonctionnement

| Étape | Ce qui se passe |
|---|---|
| Ajout | Depuis le navigateur : **Partager → ThinkB4Buy** (ou coller le lien dans l'app) → l'app lit la page (JSON-LD schema.org, puis balises Open Graph, puis quelques règles de secours) → tu corriges si besoin, tu notes pourquoi tu en as envie et tu choisis le délai (3 j, 1 sem., 2 sem., 1 mois). |
| Réflexion | Une notification locale est programmée pour J+N à 18h. |
| Décision | En touchant la notification, tu arrives sur la fiche de l'objet. Elle affiche ta raison de l'époque et quelques questions. Tu choisis ensuite : **je n'en ai plus besoin** (comptabilisé comme économisé), **je l'achète** (ouvre le site) ou **plus de temps**. |

Toutes les données restent sur le téléphone (AsyncStorage). Il n'y a ni compte ni serveur.

## Structure

```
src/app/            écrans (Expo Router) : liste, ajout, fiche, modification, réglages, tutoriel
src/context/        état global (objets + rappels) et réglages (devise, thème, langue)
src/i18n/           textes fr / de / en (fr = référence ; TypeScript vérifie que rien ne manque)
src/theme.ts        couleurs des thèmes clair et sombre
scripts/generate-assets.js  régénère icônes et écran de démarrage (voir l'en-tête du fichier)
src/lib/scraper.ts  extraction nom / prix / image / site depuis une URL
src/lib/notifications.ts
src/lib/share.ts    lecture du contenu partagé depuis une autre app
src/app/+native-intent.tsx  redirige un partage entrant vers l'écran d'ajout
eas.json            profils de build EAS (development / preview / production)
```

## Commandes utiles

```bash
npm test            # tests unitaires (Jest)
npm run test:watch  # tests relancés à chaque modification
npm run typecheck   # vérification TypeScript
npx expo lint       # lint
```

Les tests sont dans [`__tests__/`](__tests__/), et jamais dans `src/app/` qui est réservé aux écrans d'Expo Router. Les pages produit de test sont dans [`__tests__/fixtures/`](__tests__/fixtures/). Pour couvrir un nouveau site, ajoute un fichier HTML minimal qui reproduit sa structure, ainsi qu'un test.

## Limites connues / prochaines étapes

- Certains sites bloquent les robots (ex. Decathlon : 403, Amazon souvent). Dans ce cas, on saisit les infos à la main.
- Le partage vers l'app utilise la réception de partage d'`expo-sharing`, encore **expérimentale** dans le SDK 58. Ce n'est configuré que pour Android : iOS demandera une « share extension ».
- Rappel à heure approximative : Android peut décaler un peu la notification (pas de permission « alarme exacte », ce qui est volontaire et sans gravité pour un rappel de plusieurs jours).
