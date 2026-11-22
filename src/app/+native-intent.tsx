/**
 * Réécrit les liens natifs entrants avant qu'Expo Router ne les traite.
 *
 * Quand on partage un lien vers ThinkB4Buy depuis le menu « Partager » d'Android, le module
 * expo-sharing ouvre l'app avec l'adresse `thinkb4buy://expo-sharing`. On la redirige vers
 * l'écran d'ajout ; le paramètre `shared` change à chaque partage pour que l'écran relise
 * le contenu même s'il est déjà ouvert.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    if (/^([a-z][a-z0-9+.-]*:\/\/)?expo-sharing\b/i.test(path)) {
      return `/add?shared=${Date.now()}`;
    }
    return path;
  } catch {
    return '/';
  }
}
