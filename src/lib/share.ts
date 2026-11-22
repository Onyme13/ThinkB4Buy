import * as Sharing from 'expo-sharing';

/**
 * Récupère (et consomme) le texte partagé vers l'app depuis le menu « Partager » d'Android.
 * Un navigateur envoie soit le lien seul (shareType "url"), soit "Titre de la page https://…"
 * (shareType "text") : dans les deux cas on renvoie la chaîne brute, `extractUrl` fera le tri.
 *
 * Renvoie undefined si rien n'a été partagé, ou si le module natif n'est pas disponible
 * (ex. dans Expo Go, qui ne contient pas le filtre d'intent de partage).
 */
export async function takeSharedText(): Promise<string | undefined> {
  try {
    const payload = Sharing.getSharedPayloads().find(
      (p) => (p.shareType === 'url' || p.shareType === 'text') && p.value.trim(),
    );
    Sharing.clearSharedPayloads();
    return payload?.value.trim();
  } catch {
    return undefined;
  }
}
