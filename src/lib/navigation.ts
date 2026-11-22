import { router } from 'expo-router';

/**
 * Revient à l'écran précédent, ou à l'accueil s'il n'y en a pas
 * (ex. app ouverte directement sur l'écran d'ajout via un partage).
 */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
