
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  usePathname,
  useRouter,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useColorScheme, View } from 'react-native';
import BottomNavigation from '@/components/navigation/BottomNavigation';

import { CUANTIX_BRAND } from '@/constants/branding';
import { APP_ROUTES } from '@/constants/routes';
import { apiRequest } from '@/services/api';

SplashScreen.preventAutoHideAsync();

const ONBOARDING_KEY = 'cuantix_onboarding_completed';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const pathname = usePathname();

  const [authStatus, setAuthStatus] = useState<
    'checking' | 'authenticated' | 'unauthenticated' | 'error'
  >('checking');
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  useEffect(() => {
    let active = true;

    const checkAppStatus = async () => {
      try {
        const completed = await AsyncStorage.getItem(ONBOARDING_KEY);
        const response = await apiRequest('/api/auth/me');

        if (!active) return;

        setOnboardingCompleted(completed === 'true');
        setAuthStatus(
          response.ok ? 'authenticated' :
          response.status === 401 ? 'unauthenticated' : 'error'
        );
      } catch {
        if (active) setAuthStatus('error');
      }
    };

    setAuthStatus('checking');
    checkAppStatus();

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (authStatus === 'checking') return;

    if (pathname === APP_ROUTES.SPLASH) return;

    if (pathname === '/') {
      router.replace(
        authStatus === 'authenticated' ? '/home' : APP_ROUTES.SPLASH
      );
      return;
    }

    if (authStatus === 'authenticated') {
      if (
        pathname.startsWith('/auth') ||
        pathname === APP_ROUTES.ONBOARDING
      ) {
        router.replace('/home');
      }
      return;
    }

   if (
      ['/home', '/explore', '/wishlist', '/tickets', '/profile'].includes(pathname)
    ) {
      router.replace(
        onboardingCompleted ? '/auth/login' : APP_ROUTES.ONBOARDING
      );
      return;
    }

    if (
      pathname === APP_ROUTES.ONBOARDING &&
      onboardingCompleted
    ) {
      router.replace('/auth/login');
    }
  }, [authStatus, onboardingCompleted, pathname, router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={{ flex: 1, backgroundColor: CUANTIX_BRAND.colors.purpleDeepest }}>
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="splash" options={{ gestureEnabled: false }} />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="auth/login" options={{ gestureEnabled: false }} />
          <Stack.Screen name="auth/register" options={{ gestureEnabled: false }} />

          <Stack.Screen name="index" />
          <Stack.Screen name="home" />
          <Stack.Screen name="explore" />
        </Stack>
         <BottomNavigation />
      </View>
    </ThemeProvider>
  );
}
