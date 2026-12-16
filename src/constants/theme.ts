/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#24192D',
    background: '#FFFFFF',
    backgroundElement: '#F8F5FC',
    backgroundSelected: '#F1E8FF',
    textSecondary: '#887D93',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/**
 * Shared CuanTix Mobile Light Design System tokens.
 * Matches CuanTix web brand identity: clean white canvas, primary purple, and pink accents.
 */
export const CUANTIX_UI = {
  colors: {
    primary: '#7C3AED',
    primaryDeep: '#5B21B6',
    primarySoft: '#F3EBFF',
    pink: '#E91E8C',
    pinkSoft: '#FDF2F8',
    pinkBorder: '#FBCFE8',
    text: '#24192D',
    textMuted: '#887D93',
    textSubtle: '#A89CB5',
    background: '#FFFFFF',
    softBackground: '#F8F5FC',
    border: '#EEE7F4',
    borderStrong: '#E2D6EE',
    danger: '#DC2626',
    dangerSoft: '#FEF2F2',
    success: '#16A078',
    successSoft: '#ECFDF5',
    warning: '#D97706',
    warningSoft: '#FFFBEB',
    booked: '#D6D1DC',
  },
  gradients: {
    primary: ['#7C3AED', '#C026D3', '#E91E8C'] as const,
    button: ['#7C3AED', '#E91E8C'] as const,
    banner: ['#3A1472', '#5B21B6', '#7C3AED'] as const,
  },
  spacing: {
    screenX: 20,
    sectionGap: 24,
    cardPadding: 18,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 22,
    pill: 999,
  },
  shadow: {
    shadowColor: '#5B21B6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
