import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const COLORS = {
  bar: '#1E1430',
  border: 'rgba(255,255,255,0.08)',
  inactive: '#8E86A0',
  active: '#FFFFFF',
  purple: '#7C3AED',
  pink: '#E91E8C',
};

const menus = [
  { label: 'Home', route: '/home', icon: 'home-outline', activeIcon: 'home' },
  { label: 'Explore', route: '/explore', icon: 'compass-outline', activeIcon: 'compass' },
  { label: 'Wishlist', route: '/wishlist', icon: 'heart-outline', activeIcon: 'heart' },
  { label: 'My Tickets', route: '/tickets', icon: 'ticket-outline', activeIcon: 'ticket' },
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
                  colors={[COLORS.purple, COLORS.pink]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.iconPill, styles.activePill]}
                >
                  <Ionicons name={menu.activeIcon} size={20} color={COLORS.active} />
                </LinearGradient>
              ) : (
                <View style={styles.iconPill}>
                  <Ionicons name={menu.icon} size={22} color={COLORS.inactive} />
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
    backgroundColor: COLORS.bar,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 8,
    shadowColor: COLORS.purple,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 14,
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
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  iconPill: {
    width: 52,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
  label: {
    color: COLORS.inactive,
    fontSize: 11,
    fontWeight: '600',
  },
  activeLabel: {
    color: COLORS.active,
    fontWeight: '800',
  },
});