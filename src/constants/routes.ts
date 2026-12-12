/**
 * Centralized application route paths for structured Expo Router navigation.
 * Task 2+ auth screens will live at AUTH_ENTRY without needing edits to Splash logic.
 */
export const APP_ROUTES = {
  SPLASH: '/splash',
  ONBOARDING: '/onboarding',
  AUTH_ENTRY: '/auth',
} as const;

export const POST_SPLASH_ROUTE = APP_ROUTES.ONBOARDING;
