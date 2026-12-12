
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { apiRequest } from "@/services/api";

type Ticket = {
  id: number;
  name: string;
  price: number;
  available: number;
  sold: number;
  description?: string | null;
  sale_start?: string | null;
  sale_end?: string | null;
};

type EventData = {
  id: number;
  slug: string;
  title: string;
  category?: string;
  poster?: string;
  image?: string;
  description?: string;
  date?: string;
  end_at?: string;
  city?: string;
  location?: string;
  venue?: string;
  venue_address?: string;
  location_info?: string;
  organizer?: string;
  tickets?: Ticket[];
};

export default function EventDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();

  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/home");
    }
  };

  useEffect(() => {
    let mounted = true;

    async function loadEvent() {
      try {
        const response = await apiRequest(
          `/api/events/${encodeURIComponent(String(params.slug))}`
        );

        if (!response.ok) {
          throw new Error("Event gagal dimuat");
        }

        const payload = await response.json();
        const eventData = payload.event ?? payload.data ?? payload;

        if (mounted) {
          setEvent(eventData);

          const tickets = eventData.tickets ?? [];

          if (tickets.length > 0) {
            setSelectedTicket(tickets[0]);
          }
        }
      } catch {
        if (mounted) {
          setError("Event tidak dapat dimuat. Periksa koneksi.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadEvent();

    return () => {
      mounted = false;
    };
  }, [params.slug]);

  const formatDate = (value?: string) => {
    if (!value) return "Tanggal belum tersedia";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatPrice = (value: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#963DCE" size="large" />
        <Text style={styles.muted}>Memuat detail event...</Text>
      </View>
    );
  }

  if (error || !event) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error || "Event tidak ditemukan."}
        </Text>

        <Pressable onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  const tickets = event.tickets ?? [];
  const poster = event.poster || event.image;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <Stack.Screen
        options={{
          title: "Detail Event",
          headerShown: true,
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#292033",
          headerTitleStyle: { fontWeight: "700" },
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={handleBack}
              hitSlop={12}
              style={styles.headerBack}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
            >
              <Ionicons
                name="arrow-back"
                size={23}
                color="#292033"
              />
            </Pressable>
          ),
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.posterContainer}>
          {poster ? (
            <Image
              source={{ uri: poster }}
              style={styles.poster}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.posterFallback}>
              <Text style={styles.fallbackBrand}>CUANTIX</Text>
              <Text style={styles.fallbackText}>
                YOUR NEXT EXPERIENCE
              </Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <Text style={styles.category}>
            {(event.category || "EVENT").toUpperCase()}
          </Text>

          <Text style={styles.title}>{event.title}</Text>

          {event.organizer ? (
            <Text style={styles.organizer}>
              Diselenggarakan oleh {event.organizer}
            </Text>
          ) : null}

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Text>▦</Text>
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>TANGGAL EVENT</Text>
                <Text style={styles.infoValue}>
                  {formatDate(event.date)}
                </Text>
              </View>
            </View>

            <View style={styles.separator} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Text>⌖</Text>
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>LOKASI</Text>
                <Text style={styles.infoValue}>
                  {event.venue ||
                    event.city ||
                    event.venue_address ||
                    "Lokasi belum tersedia"}
                </Text>

                {event.venue && event.location ? (
                  <Text style={styles.infoSecondary}>
                    {event.location}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>

          {event.description ? (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>Tentang Event</Text>
              <Text style={styles.description}>
                {event.description}
              </Text>
            </View>
          ) : null}

          <View style={styles.ticketSection}>
            <Text style={styles.sectionTitle}>Pilih Tiket</Text>

            <Text style={styles.sectionSubtitle}>
              Pilih kategori tiket yang ingin kamu pesan.
            </Text>

            {tickets.length === 0 ? (
              <Text style={styles.empty}>
                Tiket belum tersedia untuk event ini.
              </Text>
            ) : (
              tickets.map((ticket) => {
                const active = selectedTicket?.id === ticket.id;

                return (
                  <Pressable
                    key={ticket.id}
                    onPress={() => setSelectedTicket(ticket)}
                    style={[
                      styles.ticketCard,
                      active && styles.ticketCardActive,
                    ]}
                  >
                    <View style={styles.ticketLeft}>
                      <View
                        style={[
                          styles.radio,
                          active && styles.radioActive,
                        ]}
                      >
                        {active ? (
                          <View style={styles.radioDot} />
                        ) : null}
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.ticketName}>
                          {ticket.name}
                        </Text>

                        {ticket.description ? (
                          <Text style={styles.ticketDescription}>
                            {ticket.description}
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    <Text style={styles.ticketPrice}>
                      {formatPrice(Number(ticket.price || 0))}
                    </Text>
                  </Pressable>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>

      {tickets.length > 0 ? (
        <View style={styles.bottomBar}>
          <View style={styles.bottomPrice}>
            <Text style={styles.bottomLabel}>Harga tiket</Text>
            <Text style={styles.bottomAmount}>
              {formatPrice(Number(selectedTicket?.price || 0))}
            </Text>
          </View>

          <Pressable
            disabled={!selectedTicket}
            onPress={() => {
              if (!selectedTicket) return;

              router.push({
                pathname: "/checkout" as any,
                params: {
                  event: event.slug || String(params.slug),
                  eventId: String(event.id),
                  ticketId: String(selectedTicket.id),
                  ticket: selectedTicket.name,
                },
              });
            }}
            style={({ pressed }) => [
              styles.buyButton,
              pressed && styles.buyButtonPressed,
              !selectedTicket && styles.buyButtonDisabled,
            ]}
          >
            <LinearGradient
              colors={["#963DCE", "#E91E8C"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buyButtonGradient}
            >
              <Text style={styles.buyButtonText}>Pilih Tiket</Text>
            </LinearGradient>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    padding: 24,
    gap: 12,
  },
  headerBack: {
    marginRight: 12,
    paddingVertical: 6,
    paddingRight: 8,
  },
  posterContainer: {
    width: "100%",
    height: 245,
    backgroundColor: "#F6F0FA",
  },
  poster: {
    width: "100%",
    height: "100%",
  },
  posterFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FBF5FE",
  },
  fallbackBrand: {
    fontSize: 30,
    fontWeight: "900",
    color: "#923ED0",
    letterSpacing: 4,
  },
  fallbackText: {
    color: "#A18AAE",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 8,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 30,
  },
  category: {
    color: "#A044D2",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 2.4,
    marginBottom: 10,
  },
  title: {
    color: "#21182B",
    fontSize: 27,
    lineHeight: 34,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  organizer: {
    color: "#89818E",
    fontSize: 12,
    marginTop: 8,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginTop: 23,
    borderWidth: 1,
    borderColor: "#EEE5F3",
    shadowColor: "#5B247E",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7EEFC",
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: "#A044D2",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  infoValue: {
    color: "#302638",
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "600",
  },
  infoSecondary: {
    color: "#8C8393",
    fontSize: 12,
    marginTop: 4,
  },
  separator: {
    height: 1,
    backgroundColor: "#F0E8F4",
    marginVertical: 17,
  },
  descriptionSection: {
    marginTop: 28,
  },
  sectionTitle: {
    color: "#24192D",
    fontSize: 18,
    fontWeight: "800",
  },
  description: {
    color: "#746B7B",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 10,
  },
  ticketSection: {
    marginTop: 28,
  },
  sectionSubtitle: {
    color: "#8D8493",
    fontSize: 12,
    marginTop: 6,
    marginBottom: 15,
  },
  ticketCard: {
    borderWidth: 1,
    borderColor: "#EDE5F2",
    borderRadius: 15,
    padding: 16,
    marginBottom: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
  },
  ticketCardActive: {
    borderColor: "#A044D2",
    backgroundColor: "#FCF8FF",
  },
  ticketLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  radio: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#CFC4D8",
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    borderColor: "#A044D2",
  },
  radioDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#A044D2",
  },
  ticketName: {
    color: "#302638",
    fontSize: 13,
    fontWeight: "800",
  },
  ticketDescription: {
    color: "#8D8493",
    fontSize: 11,
    marginTop: 4,
  },
  ticketPrice: {
    color: "#913BD0",
    fontSize: 12,
    fontWeight: "800",
  },
  empty: {
    color: "#8D8493",
    paddingVertical: 15,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 13,
    paddingBottom: 18,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#F0E8F4",
  },
  bottomPrice: {
    flex: 1,
  },
  bottomLabel: {
    color: "#8D8493",
    fontSize: 10,
  },
  bottomAmount: {
    color: "#2A2031",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 4,
  },
  buyButton: {
    borderRadius: 13,
    overflow: "hidden",
  },
  buyButtonGradient: {
    minWidth: 145,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 13,
  },
  buyButtonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
  buyButtonDisabled: {
    opacity: 0.5,
  },
  buyButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  muted: {
    color: "#8D8493",
    fontSize: 12,
  },
  error: {
    color: "#D94355",
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "#963DD0",
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
