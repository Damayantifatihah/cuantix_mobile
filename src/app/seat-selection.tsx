
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { apiRequest } from "@/services/api";
import VenueMapNative from "@/components/seating/VenueMapNative";
import { PaymentTimerBanner, PrimaryGradientButton } from "@/components/ui/CuanTixPrimitives";
import { CUANTIX_UI } from "@/constants/theme";

import type {
  BookedSeatRecord,
  SelectedSeatItem,
  SeatingLayout as SharedSeatingLayout,
  SeatingZone,
  StagePosition,
  VenueType,
} from "@/types/seating";

type Ticket = {
  id: number | string;
  name: string;
  price?: number | string;
};

type SeatZone = SeatingZone & {
  isNumbered?: boolean;
  isTribune?: boolean;
  gate?: string;
};

type MobileSeatingLayout = Omit<
  SharedSeatingLayout,
  "zones"
> & {
  zones?: SeatZone[];
  image_url?: string | null;
  svg_string?: string;
};

type BookedSeat = BookedSeatRecord;

type EventDetail = {
  id: number | string;
  slug: string;
  title: string;
  seating_layout?: MobileSeatingLayout | null;
  booked_seats?: BookedSeat[];
  tickets?: Ticket[];
};

type SelectedSeat = SelectedSeatItem;

const C = {
  purple: "#7C3AED",
  pink: "#E91E8C",
  dark: "#24192D",
  muted: "#887D93",
  border: "#EEE7F4",
  soft: "#F8F5FC",
  booked: "#D6D1DC",
  green: "#16A078",
  white: "#FFFFFF",
};

function getRowLabel(index: number): string {
  let number = index + 1;
  let label = "";

  while (number > 0) {
    number--;
    label =
      String.fromCharCode(65 + (number % 26)) + label;
    number = Math.floor(number / 26);
  }

  return label;
}

function getSeatCode(
  zone: SeatZone,
  rowIndex: number,
  colIndex: number
): string {
  const prefix = String(zone.rowPrefix || "")
    .trim()
    .toUpperCase();

  if (!prefix || prefix === "A") {
    return `${getRowLabel(rowIndex)}${colIndex + 1}`;
  }

  return `${prefix}${getRowLabel(rowIndex)}${colIndex + 1}`;
}

function isBooked(
  bookedSeats: BookedSeat[],
  section: string,
  seat: string
): boolean {
  return bookedSeats.some((item) => {
    if (
      String(item.seat).toUpperCase() !==
      seat.toUpperCase()
    ) {
      return false;
    }

    return (
      !item.section ||
      item.section.toLowerCase() === section.toLowerCase()
    );
  });
}

function getZoneSeatCount(zone: SeatZone): number {
  const rows = Math.max(0, Number(zone.rows) || 0);
  const cols = Math.max(0, Number(zone.cols) || 0);

  return rows * cols;
}

export default function SeatSelectionScreen() {
  const params = useLocalSearchParams<{
    event?: string | string[];
    eventId?: string;
    ticketId?: string;
    ticket?: string;
    quantity?: string;
    expiresAt?: string | string[];
  }>();

  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const mapFrameHeight = Math.round(
    Math.min(Math.max((width - 66) * (500 / 800), 205), 310)
  );

  const eventSlug = Array.isArray(params.event)
    ? params.event[0]
    : params.event;

  const expiresAtParam = Array.isArray(params.expiresAt)
    ? params.expiresAt[0]
    : params.expiresAt;

  const [deadline] = useState<string>(
    () =>
      expiresAtParam ||
      new Date(Date.now() + 15 * 60 * 1000).toISOString()
  );

  const ticketName = String(params.ticket || "");

  const quantity = Math.max(
    1,
    Math.min(4, Number(params.quantity) || 1)
  );

  const [event, setEvent] = useState<EventDetail | null>(
    null
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSeats, setSelectedSeats] = useState<
    SelectedSeat[]
  >([]);

  const [activeZoneId, setActiveZoneId] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadEvent() {
      try {
        if (!eventSlug) {
          throw new Error("Slug event tidak ditemukan.");
        }

        const response = await apiRequest(
          `/api/events/${encodeURIComponent(eventSlug)}`
        );

        if (!response.ok) {
          throw new Error(
            "Gagal mengambil denah tempat acara."
          );
        }

        const result = await response.json();

        if (mounted) {
          setEvent(result.event ?? result);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat denah tempat acara."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadEvent();

    return () => {
      mounted = false;
    };
  }, [eventSlug]);

  const bookedSeats = event?.booked_seats ?? [];

  const layout = event?.seating_layout ?? null;

  // Semua zona tetap ditampilkan pada denah.
  // Pemilihan kursi hanya dibatasi ke zona bernomor
  // yang sesuai dengan kategori tiket.
  const allZones = useMemo<SeatZone[]>(() => {
    return layout?.zones ?? [];
  }, [layout]);

  const numberedZones = useMemo(() => {
    const target = ticketName.trim().toLowerCase();
    return allZones.filter((zone) => {
      const zTicket = String(zone.ticketName || "").trim().toLowerCase();
      const zName = String(zone.name || "").trim().toLowerCase();
      const matches = zTicket === target || (!zTicket && zName === target);

      return (
        matches &&
        zone.type === "seated" &&
        zone.isNumbered !== false
      );
    });
  }, [allZones, ticketName]);

  useEffect(() => {
    if (numberedZones.length === 0) {
      setActiveZoneId("");
      return;
    }

    const activeExists = numberedZones.some(
      (zone) => zone.id === activeZoneId
    );

    if (!activeExists) {
      setActiveZoneId(numberedZones[0].id);
    }
  }, [numberedZones, activeZoneId]);

  const activeZone = numberedZones.find(
    (zone) => zone.id === activeZoneId
  );

  const rows = Math.max(
    1,
    Math.min(30, Number(activeZone?.rows) || 4)
  );

  const cols = Math.max(
    1,
    Math.min(40, Number(activeZone?.cols) || 10)
  );

  const selectedCount = selectedSeats.length;

  const availableCount = activeZone
    ? Math.max(
        0,
        getZoneSeatCount(activeZone) -
          bookedSeats.filter(
            (seat) =>
              seat.section?.toLowerCase() ===
              activeZone.name.toLowerCase()
          ).length
      )
    : 0;

  function toggleSeat(
    zone: SeatZone,
    seatCode: string
  ) {
    const exists = selectedSeats.some(
      (seat) =>
        seat.zoneId === zone.id &&
        seat.seat === seatCode
    );

    if (exists) {
      setSelectedSeats((current) =>
        current.filter(
          (seat) =>
            !(
              seat.zoneId === zone.id &&
              seat.seat === seatCode
            )
        )
      );

      return;
    }

    if (selectedSeats.length >= quantity) {
      return;
    }

    setSelectedSeats((current) => [
      ...current,
      {
        zoneId: zone.id,
        section: zone.name,
        seat: seatCode,
      },
    ]);
  }

  function navigateToCustomerData(
    seats: SelectedSeat[]
  ) {
    if (!event) return;

    router.push({
      pathname: "/customer-data",
      params: {
        event: event.slug,
        eventId: String(event.id),
        ticketId: String(params.ticketId ?? ""),
        ticket: ticketName,
        quantity: String(quantity),
        selectedSeats: JSON.stringify(seats),
        expiresAt: deadline,
      },
    });
  }

  function handleZoneClick(zone: SeatingZone) {
    const matchingZone = numberedZones.find(
      (item) => item.id === zone.id
    );

    if (matchingZone) {
      setActiveZoneId(matchingZone.id);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Pilih Kursi" }} />

        <ActivityIndicator
          size="large"
          color={C.purple}
        />

        <Text style={styles.muted}>
          Memuat denah venue...
        </Text>
      </View>
    );
  }

  if (error || !event) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Pilih Kursi" }} />

        <Text style={styles.errorTitle}>
          Denah belum tersedia
        </Text>

        <Text style={styles.muted}>
          {error || "Data acara tidak ditemukan."}
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.primaryButtonText}>
            Kembali
          </Text>
        </Pressable>
      </View>
    );
  }

  if (numberedZones.length === 0) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "Konfirmasi Tiket",
            headerTintColor: C.dark,
            headerStyle: {
              backgroundColor: C.white,
            },
          }}
        />

        <View style={styles.center}>
          <View style={styles.successIcon}>
            <Text style={styles.successIconText}>
              ✓
            </Text>
          </View>

          <Text style={styles.emptyTitle}>
            Tidak perlu memilih kursi
          </Text>

          <Text style={styles.emptyDescription}>
            Kategori {ticketName} tidak menggunakan kursi
            bernomor. Kamu bisa melanjutkan ke pengisian
            data pembeli.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => navigateToCustomerData([])}
          >
            <Text style={styles.primaryButtonText}>
              Lanjutkan
            </Text>
          </Pressable>
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: "Pilih Kursi",
          headerTintColor: C.dark,
          headerStyle: {
            backgroundColor: C.white,
          },
          headerTitleStyle: {
            color: C.dark,
            fontWeight: "700",
          },
        }}
      />

      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <PaymentTimerBanner expiresAt={deadline} />

          {/* PROGRESS */}

          <View style={styles.stepRow}>
            <Text style={styles.stepText}>
              LANGKAH 2 DARI 4
            </Text>

            <View style={styles.stepTrack}>
              <View style={styles.stepProgress} />
            </View>
          </View>

          {/* HEADING */}

          <Text style={styles.title}>
            Pilih kursimu
          </Text>

          <Text style={styles.subtitle}>
            Tentukan tempat terbaik untuk menikmati acara.
          </Text>

          {/* EVENT CARD */}

          <View style={styles.eventCard}>
            <View style={styles.eventIcon}>
              <Ionicons
                name="musical-notes-outline"
                size={21}
                color={C.purple}
              />
            </View>

            <View style={styles.eventInfo}>
              <Text
                style={styles.eventName}
                numberOfLines={2}
              >
                {event.title}
              </Text>

              <Text style={styles.eventMeta}>
                {ticketName} · {quantity} tiket
              </Text>
            </View>

            <View style={styles.ticketBadge}>
              <Text style={styles.ticketBadgeText}>
                TIKET
              </Text>
            </View>
          </View>

          {/* DENAH VENUE NATIVE */}

          {layout !== null ? (
            <View style={styles.mapCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.flexOne}>
                  <Text style={styles.sectionTitle}>
                    Denah venue
                  </Text>

                  <Text style={styles.sectionDescription}>
                    Ketuk zona untuk memilih area tempat duduk
                  </Text>
                </View>

                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>
                    INTERAKTIF
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.mapFrame,
                  { height: mapFrameHeight },
                ]}
              >
                <VenueMapNative
                  zones={allZones}
                  venueId={layout.venueId}
                  venueType={
                    (layout.venueType as VenueType) ||
                    "custom"
                  }
                  stagePosition={
                    (layout.stagePosition as StagePosition) ||
                    "top"
                  }
                  stageLabel={
                    layout.stageLabel || "PANGGUNG / STAGE"
                  }
                  hasCatwalk={layout.hasCatwalk}
                  selectedZoneId={activeZoneId}
                  bookedSeats={bookedSeats}
                  selectedSeats={selectedSeats}
                  onZoneClick={handleZoneClick}
                  showSeatGridInSvg
                />
              </View>

              <View style={styles.mapLegend}>
                <View style={styles.mapLegendItem}>
                  <View
                    style={[
                      styles.mapLegendDot,
                      { backgroundColor: C.purple },
                    ]}
                  />
                  <Text style={styles.mapLegendText}>
                    Zona kursi
                  </Text>
                </View>

                <View style={styles.mapLegendItem}>
                  <View
                    style={[
                      styles.mapLegendDot,
                      { backgroundColor: "#475569" },
                    ]}
                  />
                  <Text style={styles.mapLegendText}>
                    Kursi terpesan
                  </Text>
                </View>

                <View style={styles.mapLegendItem}>
                  <View
                    style={[
                      styles.mapLegendDot,
                      { backgroundColor: C.pink },
                    ]}
                  />
                  <Text style={styles.mapLegendText}>
                    Zona dipilih
                  </Text>
                </View>
              </View>

              <Text style={styles.mapFooterText}>
                Denah menampilkan seluruh area venue. Pilih
                zona yang sesuai dengan kategori tiketmu.
              </Text>
            </View>
          ) : null}

          {/* PILIH ZONA */}

          <View style={styles.zoneSection}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Pilih zona
                </Text>

                <Text style={styles.sectionDescription}>
                  {numberedZones.length} zona tersedia untuk
                  kategori ini
                </Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.zoneList}
            >
              {numberedZones.map((zone) => {
                const active = zone.id === activeZoneId;
                const color = zone.color || C.purple;

                return (
                  <Pressable
                    key={zone.id}
                    onPress={() =>
                      setActiveZoneId(zone.id)
                    }
                    style={[
                      styles.zoneChip,
                      active && {
                        borderColor: color,
                        backgroundColor: `${color}12`,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.zoneColor,
                        { backgroundColor: color },
                      ]}
                    />

                    <Text
                      style={[
                        styles.zoneChipText,
                        active && { color: C.purple },
                      ]}
                    >
                      {zone.name}
                    </Text>

                    {active ? (
                      <Text style={styles.zoneCheck}>
                        ✓
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* DETAIL KURSI */}

          {activeZone ? (
            <View style={styles.seatCard}>
              <View style={styles.seatHeader}>
                <View style={styles.flexOne}>
                  <Text style={styles.sectionTitle}>
                    {activeZone.name}
                  </Text>

                  <Text style={styles.sectionDescription}>
                    {rows} baris · {cols} kursi per baris
                  </Text>
                </View>

                <View style={styles.numberedBadge}>
                  <Text style={styles.numberedBadgeText}>
                    {activeZone.isBalcony
                      ? "BALCONY"
                      : activeZone.isTribune
                        ? "TRIBUNE"
                        : "NUMBERED"}
                  </Text>
                </View>
              </View>

              {/* STAGE INDICATOR */}

              <View style={styles.stage}>
                <Text style={styles.stageArrow}>
                  ▲
                </Text>

                <Text style={styles.stageText}>
                  {layout?.stageLabel || "PANGGUNG"}
                </Text>

                <Text style={styles.stageArrow}>
                  ▲
                </Text>
              </View>

              {/* SEAT LEGEND */}

              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={styles.availableDot} />
                  <Text style={styles.legendText}>
                    Tersedia
                  </Text>
                </View>

                <View style={styles.legendItem}>
                  <View style={styles.selectedDot} />
                  <Text style={styles.legendText}>
                    Dipilih
                  </Text>
                </View>

                <View style={styles.legendItem}>
                  <View style={styles.bookedDot} />
                  <Text style={styles.legendText}>
                    Terpesan
                  </Text>
                </View>
              </View>

              {/* SEAT GRID */}

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator
                contentContainerStyle={styles.gridScroll}
              >
                <View style={styles.seatGrid}>
                  {Array.from(
                    { length: rows },
                    (_, rowIndex) => (
                      <View
                        key={rowIndex}
                        style={styles.seatRow}
                      >
                        <Text style={styles.rowLabel}>
                          {getRowLabel(rowIndex)}
                        </Text>

                        {Array.from(
                          { length: cols },
                          (_, colIndex) => {
                            const seatCode = getSeatCode(
                              activeZone,
                              rowIndex,
                              colIndex
                            );

                            const booked = isBooked(
                              bookedSeats,
                              activeZone.name,
                              seatCode
                            );

                            const selected = selectedSeats.some(
                              (seat) =>
                                seat.zoneId === activeZone.id &&
                                seat.seat === seatCode
                            );

                            const disabled =
                              booked ||
                              (!selected &&
                                selectedSeats.length >= quantity);

                            return (
                              <Pressable
                                key={seatCode}
                                disabled={disabled}
                                onPress={() =>
                                  toggleSeat(
                                    activeZone,
                                    seatCode
                                  )
                                }
                                style={[
                                  styles.seat,
                                  {
                                    borderColor:
                                      activeZone.color ||
                                      C.purple,
                                  },
                                  booked && styles.seatBooked,
                                  selected && styles.seatSelected,
                                  disabled &&
                                    !booked &&
                                    !selected &&
                                    styles.seatDisabled,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.seatText,
                                    (booked || selected) &&
                                      styles.seatTextLight,
                                  ]}
                                >
                                  {seatCode}
                                </Text>
                              </Pressable>
                            );
                          }
                        )}

                        <Text style={styles.rowLabel}>
                          {getRowLabel(rowIndex)}
                        </Text>
                      </View>
                    )
                  )}
                </View>
              </ScrollView>

              <Text style={styles.gridHint}>
                {availableCount} kursi tersedia. Ketuk kursi
                untuk memilih atau membatalkan pilihan.
              </Text>
            </View>
          ) : null}

          {/* SELECTED SEATS */}

          <View style={styles.selectionCard}>
            <View style={styles.selectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Pilihan kursimu
                </Text>

                <Text style={styles.sectionDescription}>
                  Kursi yang akan kamu pesan
                </Text>
              </View>

              <Text style={styles.selectionCount}>
                {selectedCount}/{quantity}
              </Text>
            </View>

            {selectedSeats.length === 0 ? (
              <View style={styles.emptySelectionBox}>
                <Text style={styles.emptySelection}>
                  Belum ada kursi yang dipilih.
                </Text>
              </View>
            ) : (
              <View style={styles.selectedList}>
                {selectedSeats.map((seat) => (
                  <View
                    key={`${seat.zoneId}-${seat.seat}`}
                    style={styles.selectedChip}
                  >
                    <Text style={styles.selectedChipText}>
                      {seat.section} · {seat.seat}
                    </Text>

                    <Pressable
                      onPress={() => {
                        const zone = numberedZones.find(
                          (item) => item.id === seat.zoneId
                        );

                        if (zone) {
                          toggleSeat(zone, seat.seat);
                        }
                      }}
                      hitSlop={8}
                    >
                      <Text style={styles.removeSeat}>
                        ×
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>

        {/* BOTTOM CHECKOUT BAR */}

        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 14) },
          ]}
        >
          <View>
            <Text style={styles.bottomLabel}>
              Kursi dipilih
            </Text>

            <Text style={styles.bottomValue}>
              {selectedCount} dari {quantity}
            </Text>
          </View>

          <PrimaryGradientButton
            title="Lanjutkan"
            disabled={selectedCount !== quantity}
            onPress={() =>
              navigateToCustomerData(selectedSeats)
            }
            style={styles.continueCta}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.white,
  },

  center: {
    flex: 1,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  content: {
    padding: 20,
    paddingBottom: 32,
  },

  flexOne: {
    flex: 1,
  },

  stepRow: {
    marginBottom: 15,
  },

  stepText: {
    color: C.purple,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.6,
  },

  stepTrack: {
    height: 4,
    borderRadius: 5,
    backgroundColor: "#F0EAF6",
    marginTop: 9,
    overflow: "hidden",
  },

  stepProgress: {
    width: "50%",
    height: "100%",
    backgroundColor: C.pink,
    borderRadius: 5,
  },

  title: {
    color: C.dark,
    fontSize: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
  },

  subtitle: {
    color: C.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },

  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderRadius: 17,
    backgroundColor: C.soft,
    borderWidth: 1,
    borderColor: C.border,
    marginTop: 20,
    marginBottom: 20,
  },

  eventIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#EDE3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  eventIconText: {
    color: C.purple,
    fontSize: 24,
    fontWeight: "900",
  },

  eventInfo: {
    flex: 1,
  },

  eventName: {
    color: C.dark,
    fontSize: 14,
    fontWeight: "900",
  },

  eventMeta: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },

  ticketBadge: {
    backgroundColor: "#F0E7FF",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },

  ticketBadgeText: {
    color: C.purple,
    fontSize: 9,
    fontWeight: "900",
  },

  mapCard: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    padding: 13,
    backgroundColor: C.white,
    marginBottom: 22,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 13,
  },

  sectionTitle: {
    color: C.dark,
    fontSize: 16,
    fontWeight: "900",
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
  },

  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F1E9FF",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.green,
  },

  liveText: {
    color: C.purple,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  mapFrame: {
    width: "100%",
    backgroundColor: "#0B1020",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: CUANTIX_UI.colors.border,
  },

  mapLegend: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 15,
    paddingTop: 13,
  },

  mapLegendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  mapLegendDot: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },

  mapLegendText: {
    color: C.muted,
    fontSize: 9,
  },

  mapFooterText: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 11,
  },

  zoneSection: {
    marginBottom: 17,
  },

  zoneList: {
    gap: 9,
    paddingTop: 12,
    paddingBottom: 3,
  },

  zoneChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 11,
    backgroundColor: C.white,
  },

  zoneColor: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  zoneChipText: {
    color: "#62566D",
    fontSize: 11,
    fontWeight: "800",
  },

  zoneCheck: {
    color: C.purple,
    fontWeight: "900",
    fontSize: 12,
  },

  seatCard: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    padding: 15,
    backgroundColor: C.white,
  },

  seatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 17,
  },

  numberedBadge: {
    backgroundColor: "#F1E9FF",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },

  numberedBadgeText: {
    color: C.purple,
    fontSize: 8,
    fontWeight: "900",
  },

  stage: {
    alignSelf: "center",
    width: "78%",
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: "#F3EAFE",
    borderWidth: 1,
    borderColor: "#E1D1F5",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 11,
    marginBottom: 20,
  },

  stageArrow: {
    color: C.purple,
    fontSize: 10,
  },

  stageText: {
    color: C.purple,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  legend: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 17,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  availableDot: {
    width: 11,
    height: 11,
    borderRadius: 4,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: "#BFB3CE",
  },

  selectedDot: {
    width: 11,
    height: 11,
    borderRadius: 4,
    backgroundColor: C.purple,
  },

  bookedDot: {
    width: 11,
    height: 11,
    borderRadius: 4,
    backgroundColor: C.booked,
  },

  legendText: {
    color: C.muted,
    fontSize: 10,
  },

  gridScroll: {
    paddingHorizontal: 3,
    paddingBottom: 5,
  },

  seatGrid: {
    gap: 9,
    alignItems: "center",
  },

  seatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  rowLabel: {
    width: 18,
    textAlign: "center",
    color: C.muted,
    fontSize: 10,
    fontWeight: "900",
  },

  seat: {
    width: 34,
    height: 33,
    borderRadius: 9,
    borderWidth: 1,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },

  seatBooked: {
    backgroundColor: C.booked,
    borderColor: C.booked,
  },

  seatSelected: {
    backgroundColor: C.purple,
    borderColor: C.purple,
  },

  seatDisabled: {
    opacity: 0.3,
  },

  seatText: {
    color: "#5D506B",
    fontSize: 8,
    fontWeight: "900",
  },

  seatTextLight: {
    color: C.white,
  },

  gridHint: {
    textAlign: "center",
    color: C.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 12,
  },

  selectionCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
  },

  selectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  selectionCount: {
    color: C.purple,
    fontSize: 17,
    fontWeight: "900",
  },

  emptySelectionBox: {
    marginTop: 13,
    padding: 14,
    backgroundColor: C.soft,
    borderRadius: 11,
  },

  emptySelection: {
    color: C.muted,
    fontSize: 12,
  },

  selectedList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 13,
  },

  selectedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#F1E8FF",
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },

  selectedChipText: {
    color: "#6D28D9",
    fontSize: 11,
    fontWeight: "800",
  },

  removeSeat: {
    color: "#6D28D9",
    fontSize: 18,
    fontWeight: "900",
  },

  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 13,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  continueCta: {
    minWidth: 152,
  },

  bottomLabel: {
    color: C.muted,
    fontSize: 10,
  },

  bottomValue: {
    color: C.dark,
    fontSize: 17,
    fontWeight: "900",
    marginTop: 3,
  },

  primaryButton: {
    backgroundColor: C.purple,
    paddingHorizontal: 23,
    paddingVertical: 14,
    borderRadius: 13,
    alignItems: "center",
  },

  primaryButtonText: {
    color: C.white,
    fontWeight: "900",
    fontSize: 13,
  },

  buttonDisabled: {
    opacity: 0.4,
  },

  muted: {
    color: C.muted,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 20,
  },

  errorTitle: {
    color: C.dark,
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center",
  },

  successIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#F1E8FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  successIconText: {
    color: C.purple,
    fontSize: 30,
    fontWeight: "900",
  },

  emptyTitle: {
    color: C.dark,
    fontSize: 21,
    fontWeight: "900",
    textAlign: "center",
  },

  emptyDescription: {
    color: C.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 24,
  },
});
