
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  usePathname,
  useRouter,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useColorScheme, View } from 'react-native';

import BottomNavigation from '@/components/navigation/BottomNavigation';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { CUANTIX_BRAND } from '@/constants/branding';
import { APP_ROUTES } from '@/constants/routes';

SplashScreen.preventAutoHideAsync();

const MAIN_ROUTES = [
  '/home',
  '/explore',
  '/wishlist',
  '/tickets',
  '/profile',
];

function RootNavigator() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const pathname = usePathname();
  const { authenticated } = useAuth();

  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    setAppReady(true);
  }, []);

  useEffect(() => {
    if (!appReady) return;

    if (pathname === '/') {
      router.replace(APP_ROUTES.SPLASH);
      return;
    }

    if (
      MAIN_ROUTES.includes(pathname) &&
      !authenticated
    ) {
      router.replace('/auth/login');
    }
  }, [appReady, authenticated, pathname, router]);

  const showBottomNavigation =
    authenticated && MAIN_ROUTES.includes(pathname);

  return (
    <ThemeProvider
      value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: CUANTIX_BRAND.colors.purpleDeepest,
        }}
      >
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="splash" options={{ gestureEnabled: false }} />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="auth/login" options={{ gestureEnabled: false }} />
          <Stack.Screen name="auth/register" options={{ gestureEnabled: false }} />
          <Stack.Screen name="index" />
          <Stack.Screen name="home" />
          <Stack.Screen name="explore" />
        </Stack>

        {showBottomNavigation && <BottomNavigation />}
      </View>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
