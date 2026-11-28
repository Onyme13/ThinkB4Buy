# ThinkB4Buy

Une app pour réfléchir avant d'acheter. Tu ajoutes le lien d'un objet qui te fait envie, l'app récupère sa photo, son prix et son site, puis te redemande quelques jours plus tard si tu en as toujours besoin.

## Lancer l'app sur ton téléphone Android

Depuis l'ajout du **partage depuis le navigateur**, l'app a besoin d'un *development build*. C'est ta propre version de l'app, installée sur le téléphone à la place d'Expo Go. La compilation se fait dans le cloud avec EAS, donc tu n'as pas besoin d'Android Studio.

## Fonctionnement

| Étape | Ce qui se passe |
|---|---|
| Ajout | Depuis le navigateur : **Partager → ThinkB4Buy** (ou coller le lien dans l'app) → l'app lit la page (JSON-LD schema.org, puis balises Open Graph, puis quelques règles de secours) → tu corriges si besoin, tu notes pourquoi tu en as envie et tu choisis le délai (3 j, 1 sem., 2 sem., 1 mois). |
| Réflexion | Une notification locale est programmée pour J+N à 18h. |
| Décision | En touchant la notification, tu arrives sur la fiche de l'objet. Elle affiche ta raison de l'époque et quelques questions. Tu choisis ensuite : **je n'en ai plus besoin** (comptabilisé comme économisé), **je l'achète** (ouvre le site) ou **plus de temps**. |

Toutes les données restent sur le téléphone (AsyncStorage). Il n'y a ni compte ni serveur.
