import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

type WishlistRow = {
  id: number | string;
  event_id: number | string;
  created_at: string;
  event?: {
    id: number | string;
    title: string;
    slug: string;
    banner_url?: string;
    poster_url?: string;
    city?: string;
    venue?: string;
    start_at?: string;
    status?: string;
  } | null;
};

function formatDate(value?: string) {
  if (!value) return 'Tanggal TBA';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function WishlistScreen() {
  const router = useRouter();
  const [items, setItems] = useState<WishlistRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const res = await apiRequest('/api/wishlists');
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'Gagal memuat wishlist.');
      }

      setItems(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal mengambil daftar wishlist.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWishlist();
    }, [loadWishlist]),
  );

  async function removeWishlist(eventId: number | string) {
    try {
      const res = await apiRequest(
        `/api/wishlists/${encodeURIComponent(String(eventId))}`,
        { method: 'DELETE' },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || 'Gagal menghapus dari wishlist.');
      }

      setItems((prev) =>
        prev.filter((item) => String(item.event_id) !== String(eventId)),
      );
    } catch (err) {
      Alert.alert(
        'Gagal menghapus',
        err instanceof Error ? err.message : 'Terjadi kesalahan.',
      );
    }
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'Wishlist',
          headerShown: true,
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
        }}
      />

      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.header}>
            <Text style={styles.heading}>Event Disimpan</Text>
            <Text style={styles.subtitle}>
              Daftar event favorit yang kamu simpan ke wishlist.
            </Text>
          </View>

          {loading ? (
            <StateFeedbackCard mode="loading" message="Memuat wishlist..." />
          ) : error ? (
            <StateFeedbackCard
              mode="error"
              title="Wishlist Gagal Dimuat"
              message={error}
              actionLabel="Coba Lagi"
              onAction={loadWishlist}
            />
          ) : items.length === 0 ? (
            <StateFeedbackCard
              mode="empty"
              title="Wishlist Masih Kosong"
              message="Simpan konser atau event favoritmu dari halaman detail event."
              actionLabel="Jelajahi Event"
              onAction={() => router.replace('/explore' as any)}
            />
          ) : (
            <View style={styles.list}>
              {items.map((item) => {
                const ev = item.event;
                if (!ev) return null;
                const poster = ev.poster_url || ev.banner_url;
                const locationText = [ev.venue, ev.city]
                  .filter(Boolean)
                  .join(', ');

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      if (!ev.slug) return;
                      router.push({
                        pathname: '/event/[slug]' as any,
                        params: { slug: ev.slug },
                      });
                    }}
                    style={({ pressed }) => [
                      styles.card,
                      pressed && styles.pressed,
                    ]}
                  >
                    {poster ? (
                      <Image
                        source={{ uri: poster }}
                        style={styles.poster}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.poster, styles.posterPlaceholder]}>
                        <Ionicons
                          name="heart-outline"
                          size={24}
                          color={colors.primary}
                        />
                      </View>
                    )}

                    <View style={styles.cardBody}>
                      <StatusPill label="WISHLIST" tone="pink" />
                      <Text style={styles.eventTitle} numberOfLines={2}>
                        {ev.title}
                      </Text>

                      <View style={styles.metaRow}>
                        <Ionicons
                          name="calendar-outline"
                          size={13}
                          color={colors.textMuted}
                        />
                        <Text style={styles.metaText} numberOfLines={1}>
                          {formatDate(ev.start_at)}
                        </Text>
                      </View>

                      {locationText ? (
                        <View style={styles.metaRow}>
                          <Ionicons
                            name="location-outline"
                            size={13}
                            color={colors.textMuted}
                          />
                          <Text style={styles.metaText} numberOfLines={1}>
                            {locationText}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <Pressable
                      onPress={() => removeWishlist(item.event_id)}
                      hitSlop={10}
                      style={styles.removeBtn}
                      accessibilityLabel="Hapus dari wishlist"
                    >
                      <Ionicons name="heart" size={20} color={colors.pink} />
                    </Pressable>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 18,
  },
  heading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 12,
    ...shadow,
  },
  pressed: {
    opacity: 0.9,
  },
  poster: {
    width: 82,
    height: 92,
    borderRadius: radius.md,
    backgroundColor: colors.softBackground,
  },
  posterPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  eventTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  metaText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11.5,
  },
  removeBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.pinkSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
