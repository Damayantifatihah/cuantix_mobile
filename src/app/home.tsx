import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import CategoryList from '@/components/home/CategoryList';
import CreatorsBanner from '@/components/home/CreatorsBanner';
import EventSection from '@/components/home/EventSection';
import HeroBanner from '@/components/home/HeroBanner';
import HomeHeader from '@/components/home/HomeHeader';
import UpcomingEventCard from '@/components/home/UpcomingEventCard';
import {
  SectionHeading,
  StateFeedbackCard,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { fetchEvents } from '@/services/events';
import type { Event } from '@/types/event';

const { colors } = CUANTIX_UI;

export default function HomeScreen() {
  const [events, setEvents] = useState<Event[]>([]);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvents()
      .then(setEvents)
      .catch(() => setError('Gagal memuat event. Periksa koneksi backend.'))
      .finally(() => setLoading(false));
  }, []);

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

  const bestEvents = useMemo(
    () => [...filteredEvents].sort((a, b) => b.soldCount - a.soldCount),
    [filteredEvents],
  );

  const newestEvents = useMemo(
    () =>
      [...filteredEvents].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [filteredEvents],
  );

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((event) => {
          const date = new Date(event.date);
          return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
        })
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        )
        .slice(0, 4),
    [events],
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <HomeHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <HeroBanner />

        <SectionHeading
          title="Jelajahi Kategori"
          subtitle="Temukan event sesuai minatmu."
          style={styles.categoryHeading}
        />

        <CategoryList
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {loading ? (
          <View style={styles.stateWrap}>
            <StateFeedbackCard
              mode="loading"
              message="Memuat daftar event..."
            />
          </View>
        ) : error ? (
          <View style={styles.stateWrap}>
            <StateFeedbackCard
              mode="error"
              title="Gagal Memuat Event"
              message={error}
            />
          </View>
        ) : (
          <>
            <EventSection
              title="Konser Terlaris"
              subtitle="Event yang sedang populer dan banyak diminati."
              events={bestEvents}
              loading={false}
              error=""
            />

            <EventSection
              title="Konser Terbaru"
              subtitle="Temukan event terbaru untuk pengalaman berikutnya."
              events={newestEvents}
              loading={false}
              error=""
            />

            {filteredEvents.length === 0 ? (
              <View style={styles.stateWrap}>
                <StateFeedbackCard
                  mode="empty"
                  title="Event Tidak Ditemukan"
                  message="Coba gunakan kata kunci atau kategori lain."
                />
              </View>
            ) : null}
          </>
        )}

        <CreatorsBanner />

        <View style={styles.upcomingSection}>
          <SectionHeading
            title="Akan Segera Datang"
            subtitle="Tandai kalender untuk event pilihanmu."
            style={styles.upcomingHeading}
          />

          {loading || error ? null : upcomingEvents.length === 0 ? (
            <View style={styles.stateWrap}>
              <StateFeedbackCard
                mode="empty"
                message="Belum ada event yang akan datang."
              />
            </View>
          ) : (
            <View style={styles.upcomingList}>
              {upcomingEvents.map((event) => (
                <UpcomingEventCard key={event.id} event={event} />
              ))}
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>CUANTIX</Text>
          <Text style={styles.footerText}>YOUR TICKET, YOUR MOMENT.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 125,
  },
  categoryHeading: {
    paddingHorizontal: 20,
    marginTop: 26,
  },
  stateWrap: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  upcomingSection: {
    marginTop: 30,
  },
  upcomingHeading: {
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  upcomingList: {
    gap: 12,
  },
  footer: {
    alignItems: 'center',
    marginTop: 36,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginHorizontal: 20,
  },
  footerBrand: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 3,
  },
  footerText: {
    color: colors.textSubtle,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 6,
  },
});
