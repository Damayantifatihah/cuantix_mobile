import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  PaymentTimerBanner,
  PrimaryGradientButton,
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';
import type { SeatingZone } from '@/types/seating';

const { colors, radius, shadow } = CUANTIX_UI;

type Ticket = {
  id: number | string;
  name: string;
  price: number | string;
  available?: number;
  quota?: number;
  description?: string;
};

type SeatingZoneWithMeta = SeatingZone & {
  isNumbered?: boolean;
};

type EventDetail = {
  id: number | string;
  slug: string;
  title: string;
  seating_layout?: {
    image_url?: string | null;
    zones?: SeatingZoneWithMeta[];
  } | null;
  tickets?: Ticket[];
};

function getParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function formatPrice(value: number | string) {
  return `Rp${(Number(value) || 0).toLocaleString('id-ID')}`;
}

export default function CheckoutScreen() {
  const params = useLocalSearchParams<{
    event?: string | string[];
    eventId?: string | string[];
    ticketId?: string | string[];
    ticket?: string | string[];
    expiresAt?: string | string[];
  }>();

  const router = useRouter();
  const insets = useSafeAreaInsets();

  const eventSlug = getParam(params.event);
  const ticketIdParam = getParam(params.ticketId);
  const [deadline] = useState<string>(
    () =>
      getParam(params.expiresAt) ||
      new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  );

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCheckout() {
      try {
        setLoading(true);
        setError('');

        if (!eventSlug) {
          throw new Error('Slug event tidak ditemukan.');
        }

        const response = await apiRequest(
          `/api/events/${encodeURIComponent(eventSlug)}`,
        );

        if (!response.ok) {
          throw new Error('Gagal mengambil informasi event.');
        }

        const result = await response.json();
        const detail: EventDetail = result.event ?? result;

        const selected = detail.tickets?.find(
          (item) => String(item.id) === String(ticketIdParam),
        );

        if (!selected) {
          throw new Error('Tiket tidak ditemukan.');
        }

        if (!active) return;

        setEvent(detail);
        setTicket(selected);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Terjadi kesalahan saat memuat checkout.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCheckout();

    return () => {
      active = false;
    };
  }, [eventSlug, ticketIdParam]);

  const hasNumberedSeating = useMemo(() => {
    const layout = event?.seating_layout;
    if (!layout || layout.image_url || !Array.isArray(layout.zones) || !ticket) {
      return false;
    }

    const target = String(ticket.name || '').trim().toLowerCase();
    return layout.zones.some((zone) => {
      const zTicket = String(zone.ticketName || '').trim().toLowerCase();
      const zName = String(zone.name || '').trim().toLowerCase();
      const matches = zTicket === target || (!zTicket && zName === target);
      return matches && zone.type === 'seated' && zone.isNumbered !== false;
    });
  }, [event, ticket]);

  const total = ticket ? Number(ticket.price) * quantity : 0;
  const available = ticket?.available ?? ticket?.quota ?? 4;

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  function increaseQuantity() {
    setQuantity((current) => Math.min(4, available, current + 1));
  }

  function continueCheckout() {
    if (!event || !ticket) return;

    const nextParams = {
      event: event.slug,
      eventId: String(event.id),
      ticketId: String(ticket.id),
      ticket: ticket.name,
      quantity: String(quantity),
      expiresAt: deadline,
    };

    if (hasNumberedSeating) {
      router.push({
        pathname: '/seat-selection' as any,
        params: nextParams,
      });
      return;
    }

    router.push({
      pathname: '/customer-data' as any,
      params: nextParams,
    });
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Checkout',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard mode="loading" message="Memuat checkout..." />
      </View>
    );
  }

  if (error || !event || !ticket) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Checkout',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="error"
          title="Checkout Belum Tersedia"
          message={error || 'Tiket tidak ditemukan.'}
          actionLabel="Kembali"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'Checkout',
          headerShown: true,
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
        }}
      />

      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <PaymentTimerBanner expiresAt={deadline} />

          <View style={styles.stepWrap}>
            <Text style={styles.stepLabel}>
              {hasNumberedSeating
                ? 'LANGKAH 1 DARI 4 · PILIH JUMLAH'
                : 'LANGKAH 1 DARI 3 · PILIH JUMLAH'}
            </Text>
            <View style={styles.stepTrack}>
              <View style={styles.stepProgress} />
            </View>
          </View>

          <Text style={styles.title}>Detail Pemesanan</Text>
          <Text style={styles.subtitle}>
            {hasNumberedSeating
              ? 'Tentukan jumlah tiket sebelum memilih kursi di denah venue.'
              : 'Tentukan jumlah tiket sebelum mengisi data pemesan.'}
          </Text>

          <View style={styles.card}>
            <View style={styles.cardTopRow}>
              <Text style={styles.label}>EVENT</Text>
              <StatusPill
                label={hasNumberedSeating ? 'KURSI BERNOMOR' : 'TERSEDIA'}
                tone="purple"
              />
            </View>
            <Text style={styles.eventTitle}>{event.title}</Text>

            <View style={styles.divider} />

            <Text style={styles.label}>JENIS TIKET</Text>
            <Text style={styles.ticketName}>{ticket.name}</Text>
            <Text style={styles.price}>
              {formatPrice(ticket.price)} / tiket
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Jumlah Tiket</Text>

            <View style={styles.quantityRow}>
              <Pressable
                onPress={decreaseQuantity}
                disabled={quantity <= 1}
                style={[
                  styles.quantityButton,
                  quantity <= 1 && styles.disabled,
                ]}
              >
                <Ionicons name="remove" size={22} color={colors.primary} />
              </Pressable>

              <Text style={styles.quantity}>{quantity}</Text>

              <Pressable
                onPress={increaseQuantity}
                disabled={quantity >= 4 || quantity >= available}
                style={[
                  styles.quantityButton,
                  (quantity >= 4 || quantity >= available) && styles.disabled,
                ]}
              >
                <Ionicons name="add" size={22} color={colors.primary} />
              </Pressable>
            </View>

            <Text style={styles.helper}>
              Maksimal pembelian 4 tiket per transaksi.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Rincian Sementara</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {ticket.name} × {quantity}
              </Text>
              <Text style={styles.summaryValue}>{formatPrice(total)}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalPrice}>{formatPrice(total)}</Text>
            </View>
          </View>

          <View style={styles.noticeBox}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={styles.notice}>
              {hasNumberedSeating
                ? 'Pada langkah berikutnya kamu akan memilih nomor kursi sesuai jumlah tiket.'
                : 'Total akhir mengikuti perhitungan dan validasi ketersediaan dari backend saat pesanan dibuat.'}
            </Text>
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 14) },
          ]}
        >
          <View style={styles.bottomTotal}>
            <Text style={styles.bottomLabel}>Total pembayaran</Text>
            <Text style={styles.bottomPrice}>{formatPrice(total)}</Text>
          </View>

          <PrimaryGradientButton
            title={hasNumberedSeating ? 'Pilih Kursi' : 'Lanjutkan'}
            onPress={continueCheckout}
            style={styles.continueButton}
          />
        </View>
      </View>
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
    paddingBottom: 28,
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
    width: '28%',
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
    marginTop: 5,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 14,
    ...shadow,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  eventTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
    lineHeight: 24,
  },
  ticketName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 7,
  },
  price: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 15,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  quantityButton: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#E2D4FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    minWidth: 68,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.35,
  },
  helper: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 12,
    marginTop: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 13,
    flex: 1,
    marginRight: 10,
  },
  summaryValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  totalLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  totalPrice: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '900',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 2,
  },
  notice: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 13,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bottomTotal: {
    flex: 1,
  },
  bottomLabel: {
    color: colors.textMuted,
    fontSize: 11,
  },
  bottomPrice: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  continueButton: {
    minWidth: 148,
  },
});
