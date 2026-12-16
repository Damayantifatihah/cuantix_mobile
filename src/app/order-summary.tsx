import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  PaymentTimerBanner,
  PrimaryGradientButton,
  SecondaryOutlineButton,
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { useDeadlineTimer } from '@/hooks/useDeadlineTimer';
import { apiRequest } from '@/services/api';
import type { SelectedSeatItem } from '@/types/seating';

const { colors, radius, shadow } = CUANTIX_UI;

type TicketItem = {
  id: number | string;
  name: string;
  price: number;
};

type EventDetail = {
  id: number | string;
  slug: string;
  title: string;
  date?: string;
  city?: string;
  venue?: string;
  location?: string;
  tickets?: TicketItem[];
};

function getParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function parseSeats(raw?: string): SelectedSeatItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatPrice(value: number) {
  return `Rp${(Number(value) || 0).toLocaleString('id-ID')}`;
}

function formatDate(value?: string) {
  if (!value) return 'Tanggal belum tersedia';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OrderSummaryScreen() {
  const params = useLocalSearchParams<{
    event?: string | string[];
    eventId?: string | string[];
    ticketId?: string | string[];
    ticket?: string | string[];
    quantity?: string | string[];
    selectedSeats?: string | string[];
    expiresAt?: string | string[];
    buyerName?: string | string[];
    buyerEmail?: string | string[];
    buyerPhone?: string | string[];
  }>();

  const router = useRouter();

  const eventSlug = getParam(params.event) || '';
  const eventId = getParam(params.eventId) || '';
  const ticketId = getParam(params.ticketId) || '';
  const ticketName = getParam(params.ticket) || 'Tiket';
  const quantity = Math.max(1, Number(getParam(params.quantity)) || 1);
  const selectedSeatsRaw = getParam(params.selectedSeats) || '';
  const selectedSeats = useMemo(
    () => parseSeats(selectedSeatsRaw),
    [selectedSeatsRaw],
  );
  const expiresAt = getParam(params.expiresAt) || '';
  const buyerName = getParam(params.buyerName) || '';
  const buyerEmail = getParam(params.buyerEmail) || '';
  const buyerPhone = getParam(params.buyerPhone) || '';

  const { expired } = useDeadlineTimer(expiresAt);

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [seatConflict, setSeatConflict] = useState(false);

  const submittingRef = useRef(false);
  const createdOrderRef = useRef<{
    orderCode: string;
    redirectUrl: string;
    snapToken: string;
    expiresAt: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      try {
        setLoading(true);
        setLoadError('');

        if (!eventSlug) {
          throw new Error('Data event tidak tersedia.');
        }

        const res = await apiRequest(
          `/api/events/${encodeURIComponent(eventSlug)}`,
        );

        if (!res.ok) {
          throw new Error('Gagal memuat detail event untuk ringkasan pesanan.');
        }

        const data = await res.json();
        const detail: EventDetail = data.event ?? data;

        if (active) setEvent(detail);
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Gagal memuat ringkasan pesanan.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvent();
    return () => {
      active = false;
    };
  }, [eventSlug]);

  const matchedTicket = useMemo(() => {
    return event?.tickets?.find((t) => String(t.id) === String(ticketId));
  }, [event, ticketId]);

  const unitPrice = Number(matchedTicket?.price) || 0;
  const subtotal = unitPrice * quantity;

  async function submitOrder() {
    if (submittingRef.current) return;

    if (createdOrderRef.current) {
      router.replace({
        pathname: '/payment' as any,
        params: createdOrderRef.current,
      });
      return;
    }

    if (expired) {
      Alert.alert(
        'Waktu pemesanan habis',
        'Batas waktu pemesanan 15 menit telah habis. Silakan ulangi pemesanan.',
      );
      return;
    }

    if (!eventId || !ticketId) {
      setOrderError('Data event atau kategori tiket tidak valid.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setOrderError('');
    setSeatConflict(false);

    try {
      const effectiveDeadline =
        expiresAt && new Date(expiresAt).getTime() > Date.now()
          ? expiresAt
          : new Date(Date.now() + 15 * 60 * 1000).toISOString();

      const itemPayload: {
        ticket_type_id: number;
        quantity: number;
        selected_seats?: { zone_id: string; section: string; seat_code: string }[];
      } = {
        ticket_type_id: Number(ticketId),
        quantity,
      };

      if (selectedSeats.length > 0) {
        itemPayload.selected_seats = selectedSeats.map((s) => ({
          zone_id: s.zoneId,
          section: s.section,
          seat_code: s.seat,
        }));
      }

      const response = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          event_id: Number(eventId),
          items: [itemPayload],
          customer_details: {
            name: buyerName,
            email: buyerEmail,
            phone: buyerPhone,
          },
          expires_at: effectiveDeadline,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 409 && result?.code === 'SEAT_CONFLICT') {
          setSeatConflict(true);
        }
        throw new Error(result?.message || 'Pesanan gagal dibuat.');
      }

      const orderCode = result.order?.order_code;
      const redirectUrl = result.redirect_url || '';
      const snapToken = result.snap_token || '';
      const serverExpiresAt = result.order?.expires_at || effectiveDeadline;

      if (!orderCode) {
        throw new Error('Kode pesanan tidak diterima dari server.');
      }

      createdOrderRef.current = {
        orderCode,
        redirectUrl,
        snapToken,
        expiresAt: serverExpiresAt,
      };

      router.replace({
        pathname: '/payment' as any,
        params: createdOrderRef.current,
      });
    } catch (err) {
      setOrderError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat membuat pesanan.',
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function handleBackToSeats() {
    router.replace({
      pathname: '/seat-selection' as any,
      params: {
        event: eventSlug,
        eventId,
        ticketId,
        ticket: ticketName,
        quantity: String(quantity),
        expiresAt,
      },
    });
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Ringkasan Pesanan',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard mode="loading" message="Memuat ringkasan pesanan..." />
      </View>
    );
  }

  if (loadError || !event || !matchedTicket) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Ringkasan Pesanan',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="error"
          title="Ringkasan Tidak Tersedia"
          message={loadError || 'Detail tiket tidak ditemukan.'}
          actionLabel="Kembali"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const venueText = [event.venue || event.location, event.city]
    .filter(Boolean)
    .join(', ');

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'Ringkasan Pesanan',
          headerShown: true,
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
        }}
      />

      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <PaymentTimerBanner expiresAt={expiresAt} />

          <View style={styles.stepWrap}>
            <Text style={styles.stepLabel}>
              {selectedSeats.length > 0
                ? 'LANGKAH 4 DARI 4 · RINGKASAN PESANAN'
                : 'LANGKAH 3 DARI 3 · RINGKASAN PESANAN'}
            </Text>
            <View style={styles.stepTrack}>
              <View style={styles.stepProgress} />
            </View>
          </View>

          <Text style={styles.title}>Tinjau Pesananmu</Text>
          <Text style={styles.subtitle}>
            Periksa kembali detail acara, kursi, dan data pemesan sebelum
            melanjutkan ke pembayaran.
          </Text>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>INFORMASI EVENT</Text>
              <StatusPill label={`${quantity} TIKET`} tone="purple" />
            </View>
            <Text style={styles.eventTitle}>{event.title}</Text>

            <View style={styles.metaRow}>
              <Ionicons
                name="calendar-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.metaText}>{formatDate(event.date)}</Text>
            </View>

            <View style={styles.metaRow}>
              <Ionicons
                name="location-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.metaText}>
                {venueText || 'Lokasi belum tersedia'}
              </Text>
            </View>

            <View style={styles.divider} />

            <Text style={styles.label}>KATEGORI TIKET</Text>
            <Text style={styles.valueStrong}>
              {matchedTicket.name} · {quantity} tiket
            </Text>

            {selectedSeats.length > 0 ? (
              <View style={styles.seatsWrap}>
                {selectedSeats.map((s) => (
                  <View
                    key={`${s.zoneId}-${s.seat}`}
                    style={styles.seatChip}
                  >
                    <Text style={styles.seatChipText}>
                      {s.section} · {s.seat}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>DATA PEMESAN</Text>
            <Text style={styles.valueStrong}>{buyerName}</Text>
            <Text style={styles.buyerSub}>{buyerEmail}</Text>
            <Text style={styles.buyerSub}>{buyerPhone}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Rincian Pembayaran</Text>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>
                {matchedTicket.name} ({quantity} × {formatPrice(unitPrice)})
              </Text>
              <Text style={styles.priceValue}>{formatPrice(subtotal)}</Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Biaya layanan</Text>
              <Text style={styles.priceValue}>Rp0</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.priceRow}>
              <Text style={styles.totalLabel}>Total Pembayaran</Text>
              <Text style={styles.totalValue}>{formatPrice(subtotal)}</Text>
            </View>
          </View>

          {orderError ? (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.danger}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.errorText}>{orderError}</Text>
                {seatConflict ? (
                  <SecondaryOutlineButton
                    title="Kembali Pilih Kursi"
                    onPress={handleBackToSeats}
                    style={styles.conflictBtn}
                  />
                ) : null}
              </View>
            </View>
          ) : null}

          <PrimaryGradientButton
            title="Buat Pesanan & Bayar"
            onPress={submitOrder}
            loading={submitting}
            disabled={expired}
            style={styles.payButton}
          />
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  stepWrap: {
    marginBottom: 16,
  },
  stepLabel: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  stepTrack: {
    height: 4,
    borderRadius: 4,
    backgroundColor: colors.softBackground,
    marginTop: 8,
    overflow: 'hidden',
  },
  stepProgress: {
    width: '92%',
    height: '100%',
    backgroundColor: colors.pink,
    borderRadius: 4,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 14,
    ...shadow,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  eventTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
  },
  metaText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  valueStrong: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  buyerSub: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  seatsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  seatChip: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#E2D4FC',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  seatChipText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  priceLabel: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 13,
    marginRight: 10,
  },
  priceValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  totalLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  totalValue: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '900',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 14,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  conflictBtn: {
    marginTop: 10,
  },
  payButton: {
    marginTop: 6,
  },
});
