import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Pressable, Text } from 'react-native';
import { ItemsProvider } from '../context/ItemsContext';
import { SettingsProvider, useI18n, useSettings, useTheme } from '../context/SettingsContext';
import { refreshNotificationChannel } from '../lib/notifications';

// L'écran de démarrage reste affiché jusqu'au chargement des réglages : évite un flash
// du mauvais thème ou de la mauvaise langue au lancement.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

// Garantit que l'accueil est toujours sous l'écran ouvert, même quand l'app démarre
// directement sur l'ajout (partage) ou sur une fiche (notification) : le bouton retour y ramène.
export const unstable_settings = { initialRouteName: 'index' };

/**
 * Quand l'utilisateur touche un rappel, on ouvre directement la fiche de l'objet.
 * Schéma recommandé par la doc expo-notifications pour Expo Router :
 * - app fermée (démarrage à froid) : on lit la dernière réponse au lancement ;
 * - app ouverte ou en arrière-plan : on écoute les nouvelles réponses.
 */
function useNotificationObserver() {
  useEffect(() => {
    let lastHandled: string | undefined;

    function redirect(response: Notifications.NotificationResponse) {
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
      const { identifier, content } = response.notification.request;
      if (identifier === lastHandled) return; // évite une double navigation
      lastHandled = identifier;
      const itemId = content.data?.itemId;
      if (typeof itemId === 'string') {
        router.push({ pathname: '/item/[id]', params: { id: itemId } });
      }
      Notifications.clearLastNotificationResponseAsync();
    }

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) redirect(response);
    });
    const subscription = Notifications.addNotificationResponseReceivedListener(redirect);
    return () => subscription.remove();
  }, []);
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <ItemsProvider>
        <AppNavigator />
      </ItemsProvider>
    </SettingsProvider>
  );
}

function AppNavigator() {
  const { loaded } = useSettings();
  const { colors, scheme } = useTheme();
  const { t, lang } = useI18n();
  useNotificationObserver();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [loaded]);

  // Nom du canal de notification (visible dans les réglages Android) dans la bonne langue.
  useEffect(() => {
    if (loaded) refreshNotificationChannel();
  }, [loaded, lang]);

  // Couleur de fond de la fenêtre native : pas de flash blanc en mode sombre.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg).catch(() => undefined);
  }, [colors.bg]);

  // La navigation est rendue dès le premier affichage (Expo Router en a besoin pour les liens
  // entrants) ; tant que `loaded` est faux, l'écran de démarrage la masque.
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: t('nav.home'),
            headerRight: () => (
              <Pressable onPress={() => router.push('/settings')} hitSlop={12} accessibilityLabel={t('nav.settings')}>
                <Text style={{ fontSize: 22 }}>⚙️</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen name="add" options={{ title: t('nav.add'), presentation: 'modal' }} />
        <Stack.Screen name="item/[id]" options={{ title: '' }} />
        <Stack.Screen name="edit/[id]" options={{ title: t('nav.edit'), presentation: 'modal' }} />
        <Stack.Screen name="settings" options={{ title: t('nav.settings') }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
      </Stack>
    </>
  );
}
