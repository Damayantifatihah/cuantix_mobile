import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TicketQrCode from '@/components/tickets/TicketQrCode';
import {
  PrimaryGradientButton,
  SecondaryOutlineButton,
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

type TicketRow = {
  id: number | string;
  ticket_code: string;
  holder_name?: string | null;
  is_used?: boolean;
  used_at?: string | null;
  order_item_id: number | string;
  gate?: string | null;
  section?: string | null;
  seat?: string | null;
};

type OrderItem = {
  id: number | string;
  quantity: number;
  unit_price: number;
  ticket_types?: {
    id: number | string;
    name: string;
    gate?: string | null;
  };
};

type OrderDetail = {
  id: number | string;
  order_code: string;
  total_amount: number;
  status: string;
  customer_name?: string;
  events?: {
    title?: string;
    slug?: string;
    city?: string;
    venue?: string;
    start_at?: string;
  };
  order_items?: OrderItem[];
  tickets?: TicketRow[];
};

function getParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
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

export default function ETicketScreen() {
  const params = useLocalSearchParams<{
    orderCode?: string | string[];
  }>();
  const router = useRouter();
  const orderCode = getParam(params.orderCode) || '';

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrder = useCallback(async () => {
    if (!orderCode) {
      setError('Nomor pesanan tidak tersedia.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const res = await apiRequest(
        `/api/orders/${encodeURIComponent(orderCode)}`,
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'Gagal memuat detail e-ticket.');
      }

      setOrder(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat e-ticket.',
      );
    } finally {
      setLoading(false);
    }
  }, [orderCode]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'E-Ticket',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard mode="loading" message="Memuat e-ticket resmi..." />
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'E-Ticket',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="error"
          title="E-Ticket Belum Dapat Dimuat"
          message={error || 'Pesanan tidak ditemukan.'}
          actionLabel="Coba Lagi"
          onAction={loadOrder}
        />
        <SecondaryOutlineButton
          title="Kembali"
          onPress={() => router.back()}
          style={{ marginTop: 12 }}
        />
      </View>
    );
  }

  if (order.status !== 'paid') {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'E-Ticket',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="error"
          title="Pembayaran Belum Terkonfirmasi"
          message={`E-ticket hanya tersedia setelah pembayaran berhasil dikonfirmasi. Status pesanan saat ini: ${order.status}.`}
          actionLabel="Periksa Pembayaran"
          onAction={() =>
            router.replace({
              pathname: '/payment-result' as any,
              params: { orderCode: order.order_code },
            })
          }
        />
      </View>
    );
  }

  const tickets = order.tickets || [];
  const itemsById = new Map(
    (order.order_items || []).map((item) => [String(item.id), item]),
  );
  const locationText = [order.events?.venue, order.events?.city]
    .filter(Boolean)
    .join(', ');

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'E-Ticket Resmi',
          headerShown: true,
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
        }}
      />

      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.eventCard}>
            <View style={styles.rowBetween}>
              <StatusPill label="E-TICKET TERVERIFIKASI" tone="success" />
              <Text style={styles.orderCodeTag}>{order.order_code}</Text>
            </View>

            <Text style={styles.eventTitle}>
              {order.events?.title || 'Event CuanTix'}
            </Text>

            <View style={styles.metaRow}>
              <Ionicons
                name="calendar-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.metaText}>
                {formatDate(order.events?.start_at)}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Ionicons
                name="location-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.metaText}>
                {locationText || 'Lokasi akan diinformasikan'}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>
            Daftar Tiket ({tickets.length})
          </Text>

          {tickets.length === 0 ? (
            <StateFeedbackCard
              mode="empty"
              title="Tiket Sedang Disinkronkan"
              message="Pembayaran sudah lunas, silakan muat ulang beberapa detik lagi."
              actionLabel="Muat Ulang"
              onAction={loadOrder}
            />
          ) : (
            <View style={styles.ticketList}>
              {tickets.map((ticket, index) => {
                const item = itemsById.get(String(ticket.order_item_id));
                const categoryName = item?.ticket_types?.name || 'Tiket Konser';
                const seatInfo = [
                  ticket.section,
                  ticket.seat ? `Kursi ${ticket.seat}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <View key={ticket.id} style={styles.ticketCard}>
                    <View style={styles.ticketTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.ticketNumber}>
                          TIKET {index + 1} DARI {tickets.length}
                        </Text>
                        <Text style={styles.ticketCategory}>{categoryName}</Text>
                      </View>

                      <StatusPill
                        label={ticket.is_used ? 'SUDAH DIPAKAI' : 'AKTIF'}
                        tone={ticket.is_used ? 'neutral' : 'success'}
                      />
                    </View>

                    <View style={styles.qrSection}>
                      <TicketQrCode value={ticket.ticket_code} size={172} />
                      <Text style={styles.ticketCode}>{ticket.ticket_code}</Text>
                      <Text style={styles.qrHint}>
                        Tunjukkan QR code ini ke petugas pintu masuk saat
                        check-in.
                      </Text>
                    </View>

                    <View style={styles.perforation} />

                    <View style={styles.detailGrid}>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>PEMEGANG TIKET</Text>
                        <Text style={styles.detailValue}>
                          {ticket.holder_name ||
                            order.customer_name ||
                            'Pemegang Tiket'}
                        </Text>
                      </View>

                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>PINTU MASUK</Text>
                        <Text style={styles.detailValue}>
                          {ticket.gate || 'Akan diinformasikan'}
                        </Text>
                      </View>

                      {seatInfo ? (
                        <View style={styles.detailItemFull}>
                          <Text style={styles.detailLabel}>ZONA & KURSI</Text>
                          <Text style={styles.detailValue}>{seatInfo}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          <View style={styles.actions}>
            <SecondaryOutlineButton
              title="Lihat Semua Tiket Saya"
              onPress={() => router.replace('/tickets' as any)}
              style={styles.actionBtn}
            />
            <PrimaryGradientButton
              title="Kembali ke Beranda"
              onPress={() => router.replace('/home' as any)}
              style={styles.actionBtn}
            />
          </View>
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
  eventCard: {
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 20,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  orderCodeTag: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  eventTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 25,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  metaText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 13,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  ticketList: {
    gap: 16,
  },
  ticketCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 18,
    ...shadow,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  ticketNumber: {
    color: colors.pink,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  ticketCategory: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 4,
  },
  qrSection: {
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 16,
  },
  ticketCode: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginTop: 12,
  },
  qrHint: {
    color: colors.textMuted,
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 5,
    maxWidth: 250,
  },
  perforation: {
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    marginVertical: 14,
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  detailItem: {
    minWidth: '45%',
    flex: 1,
  },
  detailItemFull: {
    width: '100%',
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 3,
  },
  detailValue: {
    color: colors.text,
    fontSize: 13.5,
    fontWeight: '700',
  },
  actions: {
    marginTop: 22,
    gap: 10,
  },
  actionBtn: {
    width: '100%',
  },
});
