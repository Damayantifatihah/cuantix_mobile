import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryList from '@/components/home/CategoryList';
import {
  SectionHeading,
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { fetchEvents } from '@/services/events';
import type { Event } from '@/types/event';

const { colors, radius, shadow } = CUANTIX_UI;

export default function ExploreScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = useCallback(() => {
    setLoading(true);
    setError('');
    fetchEvents()
      .then(setEvents)
      .catch(() => setError('Gagal memuat daftar event. Periksa koneksi backend.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        activeCategory === 'Semua' ||
        event.category?.toLowerCase() === activeCategory.toLowerCase();

      const matchesSearch =
        !query ||
        [
          event.title,
          event.category,
          event.location,
          event.venue,
          event.organizer,
        ].some((value) => value?.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [events, activeCategory, searchQuery]);

  const formatDate = (value?: string) => {
    if (!value) return 'Tanggal TBA';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>DISCOVER CONCERTS</Text>
          <Text style={styles.heading}>Jelajahi Event</Text>
          <Text style={styles.subtitle}>
            Cari konser, festival, dan pertunjukan favoritmu di CuanTix.
          </Text>
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari judul, kota, venue, atau promotor..."
            placeholderTextColor={colors.textSubtle}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textSubtle} />
            </Pressable>
          ) : null}
        </View>

        <CategoryList
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <SectionHeading
          title="Semua Event"
          subtitle={
            loading
              ? 'Sedang memuat...'
              : `${filteredEvents.length} event tersedia`
          }
          style={styles.listHeading}
        />

        {loading ? (
          <View style={styles.statePad}>
            <StateFeedbackCard mode="loading" message="Memuat daftar event..." />
          </View>
        ) : error ? (
          <View style={styles.statePad}>
            <StateFeedbackCard
              mode="error"
              title="Event Belum Termuat"
              message={error}
              actionLabel="Coba Lagi"
              onAction={loadEvents}
            />
          </View>
        ) : filteredEvents.length === 0 ? (
          <View style={styles.statePad}>
            <StateFeedbackCard
              mode="empty"
              title="Tidak Ada Hasil"
              message="Belum ada event yang cocok dengan pencarian atau kategori ini."
            />
          </View>
        ) : (
          <View style={styles.list}>
            {filteredEvents.map((event) => {
              const imageUrl = event.poster || event.image;
              return (
                <Pressable
                  key={event.id}
                  onPress={() => {
                    if (!event.slug) return;
                    router.push({
                      pathname: '/event/[slug]' as any,
                      params: { slug: event.slug },
                    });
                  }}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                >
                  {imageUrl ? (
                    <Image
                      source={{ uri: imageUrl }}
                      style={styles.cardImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.cardImage, styles.cardPlaceholder]}>
                      <Text style={styles.cardPlaceholderText}>CUANTIX</Text>
                    </View>
                  )}

                  <View style={styles.cardBody}>
                    <StatusPill
                      label={(event.category || 'EVENT').toUpperCase()}
                      tone="purple"
                    />
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {event.title}
                    </Text>

                    <View style={styles.metaRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={13}
                        color={colors.textMuted}
                      />
                      <Text style={styles.metaText} numberOfLines={1}>
                        {formatDate(event.date)}
                      </Text>
                    </View>

                    <View style={styles.metaRow}>
                      <Ionicons
                        name="location-outline"
                        size={13}
                        color={colors.textMuted}
                      />
                      <Text style={styles.metaText} numberOfLines={1}>
                        {event.location || event.venue || 'Lokasi belum tersedia'}
                      </Text>
                    </View>

                    <View style={styles.cardDivider} />

                    <View style={styles.cardFooter}>
                      <Text style={styles.cardPrice} numberOfLines={1}>
                        {event.price || 'Lihat harga tiket'}
                      </Text>
                      <StatusPill label="LIHAT DETAIL" tone="purple" />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: 14,
    paddingBottom: 125,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 6,
  },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.7,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  searchWrap: {
    marginHorizontal: 20,
    marginBottom: 16,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    paddingVertical: 0,
  },
  listHeading: {
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 14,
  },
  statePad: {
    paddingHorizontal: 20,
  },
  list: {
    paddingHorizontal: 20,
    gap: 14,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow,
  },
  pressed: {
    opacity: 0.9,
  },
  cardImage: {
    width: '100%',
    height: 164,
    backgroundColor: colors.softBackground,
  },
  cardPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPlaceholderText: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 3,
  },
  cardBody: {
    padding: 16,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
    marginTop: 10,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardPrice: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
    marginRight: 8,
  },
});
