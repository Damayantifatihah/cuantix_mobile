import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CUANTIX_UI } from '@/constants/theme';

const { colors, gradients } = CUANTIX_UI;

const menus = [
  { label: 'Home', route: '/home', icon: 'home-outline', activeIcon: 'home' },
  { label: 'Explore', route: '/explore', icon: 'compass-outline', activeIcon: 'compass' },
  { label: 'Tiket Saya', route: '/tickets', icon: 'ticket-outline', activeIcon: 'ticket' },
  { label: 'Profile', route: '/profile', icon: 'person-outline', activeIcon: 'person' },
] as const;

export default function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (!menus.some((menu) => menu.route === pathname)) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: Math.max(insets.bottom, 10) + 6 }]}
    >
      <View style={styles.container}>
        {menus.map((menu) => {
          const active = pathname === menu.route;

          return (
            <Pressable
              key={menu.route}
              accessibilityRole="tab"
              accessibilityLabel={menu.label}
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
              onPress={() => {
                if (!active) router.replace(menu.route as any);
              }}
            >
              {active ? (
                <LinearGradient
                  colors={gradients.button}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.iconPill, styles.activePill]}
                >
                  <Ionicons name={menu.activeIcon} size={19} color="#FFFFFF" />
                </LinearGradient>
              ) : (
                <View style={styles.iconPill}>
                  <Ionicons name={menu.icon} size={21} color={colors.textMuted} />
                </View>
              )}

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                style={[styles.label, active && styles.activeLabel]}
              >
                {menu.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 100,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 6,
    paddingVertical: 8,
    shadowColor: '#5B21B6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 10,
  },
  item: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  label: {
    color: colors.textMuted,
    fontSize: 10.5,
    fontWeight: '600',
  },
  activeLabel: {
    color: colors.primary,
    fontWeight: '800',
  },
});
