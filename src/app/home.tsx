
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { StatusBar } from "expo-status-bar";

import HomeHeader from "@/components/home/HomeHeader";
import HeroBanner from "@/components/home/HeroBanner";
import CategoryList from "@/components/home/CategoryList";
import EventSection from "@/components/home/EventSection";
import UpcomingEventCard from "@/components/home/UpcomingEventCard";
import CreatorsBanner from "@/components/home/CreatorsBanner";

import { fetchEvents } from "@/services/events";
import type { Event } from "@/types/event";

export default function HomeScreen() {
  const [events, setEvents] = useState<Event[]>([]);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents()
      .then(setEvents)
      .catch(() => setError("Gagal memuat event. Periksa koneksi backend."))
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        activeCategory === "Semua" ||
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
    [filteredEvents]
  );

  const newestEvents = useMemo(
    () =>
      [...filteredEvents].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      ),
    [filteredEvents]
  );

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((event) => {
          const date = new Date(event.date);
          return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
        })
        .sort(
          (a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        )
        .slice(0, 4),
    [events]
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

        <View style={styles.categoryHeading}>
          <Text style={styles.categoryTitle}>Jelajahi Kategori</Text>
          <Text style={styles.categorySubtitle}>
            Temukan event sesuai minatmu.
          </Text>
        </View>

        <CategoryList
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color="#7C3AED" size="large" />
            <Text style={styles.loadingText}>Memuat event...</Text>
          </View>
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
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

            {filteredEvents.length === 0 && (
              <Text style={styles.empty}>
                Event yang kamu cari tidak ditemukan.
              </Text>
            )}
          </>
        )}

        <CreatorsBanner />

        <View style={styles.upcomingSection}>
          <Text style={styles.upcomingTitle}>Akan Segera Datang</Text>
          <Text style={styles.upcomingSubtitle}>
            Tandai kalender untuk event pilihanmu.
          </Text>

          {loading ? null : error ? null : upcomingEvents.length === 0 ? (
            <Text style={styles.empty}>
              Belum ada event yang akan datang.
            </Text>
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
          <Text style={styles.footerText}>MADE FOR MUSIC LOVERS ✦</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingBottom: 35,
  },
  categoryHeading: {
    paddingHorizontal: 20,
    marginTop: 27,
  },
  categoryTitle: {
    color: "#241532",
    fontSize: 17,
    fontWeight: "900",
  },
  categorySubtitle: {
    color: "#8A8292",
    fontSize: 11,
    marginTop: 5,
  },
  loading: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 10,
  },
  loadingText: {
    color: "#8A8292",
    fontSize: 12,
  },
  error: {
    color: "#E5484D",
    fontSize: 12,
    textAlign: "center",
    padding: 25,
  },
  upcomingSection: {
    marginTop: 32,
  },
  upcomingTitle: {
    color: "#241532",
    fontSize: 18,
    fontWeight: "900",
    paddingHorizontal: 20,
  },
  upcomingSubtitle: {
    color: "#8A8292",
    fontSize: 11,
    paddingHorizontal: 20,
    marginTop: 5,
    marginBottom: 15,
  },
  upcomingList: {
    gap: 12,
  },
  empty: {
    color: "#8A8292",
    fontSize: 12,
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  footer: {
    alignItems: "center",
    marginTop: 40,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: "#EEE8F3",
  },
  footerBrand: {
    color: "#7C3AED",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 3,
  },
  footerText: {
    color: "#9B91A3",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 2,
    marginTop: 7,
  },
});
