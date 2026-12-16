import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

type OrderListItem = {
  id: number | string;
  order_code: string;
  total_amount: number;
  status: 'pending' | 'paid' | 'cancelled' | 'expired' | string;
  expires_at: string;
  created_at: string;
  events?: {
    id: number | string;
    title: string;
    slug: string;
    banner_url?: string;
    poster_url?: string;
    city?: string;
    venue?: string;
    start_at?: string;
  };
  order_items?: {
    id: number | string;
    quantity: number;
    ticket_types?: {
      id: number | string;
      name: string;
    };
  }[];
};

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'paid', label: 'Lunas' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'ended', label: 'Gagal / Kedaluwarsa' },
] as const;

type FilterKey = (typeof FILTERS)[number]['key'];

function formatPrice(value: number) {
  return `Rp${(Number(value) || 0).toLocaleString('id-ID')}`;
}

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

export default function MyTicketsScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const res = await apiRequest('/api/orders');
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'Gagal memuat riwayat pesanan.');
      }

      setOrders(Array.isArray(data?.orders) ? data.orders : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Tidak dapat memuat tiket dan riwayat pesanan.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders]),
  );

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'paid') return orders.filter((o) => o.status === 'paid');
    if (filter === 'pending') return orders.filter((o) => o.status === 'pending');
    return orders.filter(
      (o) => o.status === 'expired' || o.status === 'cancelled',
    );
  }, [orders, filter]);

  function openOrder(order: OrderListItem) {
    if (order.status === 'paid') {
      router.push({
        pathname: '/e-ticket' as any,
        params: { orderCode: order.order_code },
      });
      return;
    }

    if (order.status === 'pending') {
      router.push({
        pathname: '/payment' as any,
        params: {
          orderCode: order.order_code,
          expiresAt: order.expires_at,
        },
      });
      return;
    }

    router.push({
      pathname: '/payment-result' as any,
      params: { orderCode: order.order_code },
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MY ORDERS & PASSES</Text>
          <Text style={styles.heading}>Tiket Saya</Text>
          <Text style={styles.subtitle}>
            Kelola e-ticket aktif dan pantau status pembayaran pesananmu.
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setFilter(item.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[styles.filterText, active && styles.filterTextActive]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.statePad}>
            <StateFeedbackCard
              mode="loading"
              message="Memuat daftar tiket dan pesanan..."
            />
          </View>
        ) : error ? (
          <View style={styles.statePad}>
            <StateFeedbackCard
              mode="error"
              title="Gagal Memuat Pesanan"
              message={error}
              actionLabel="Coba Lagi"
              onAction={loadOrders}
            />
          </View>
        ) : filteredOrders.length === 0 ? (
          <View style={styles.statePad}>
            <StateFeedbackCard
              mode="empty"
              title="Belum Ada Pesanan"
              message="Tiket dan riwayat pemesananmu akan muncul di sini setelah memesan event."
              actionLabel="Jelajahi Event"
              onAction={() => router.replace('/explore' as any)}
            />
          </View>
        ) : (
          <View style={styles.list}>
            {filteredOrders.map((order) => {
              const event = order.events;
              const poster = event?.poster_url || event?.banner_url;
              const totalQty =
                order.order_items?.reduce(
                  (sum, it) => sum + Number(it.quantity || 0),
                  0,
                ) || 1;
              const categoryName =
                order.order_items?.[0]?.ticket_types?.name || 'Tiket Konser';
              const paid = order.status === 'paid';
              const pending = order.status === 'pending';

              return (
                <Pressable
                  key={order.id}
                  onPress={() => openOrder(order)}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.cardTop}>
                    <Text style={styles.orderCode}>{order.order_code}</Text>
                    <StatusPill
                      label={
                        paid
                          ? 'LUNAS'
                          : pending
                            ? 'MENUNGGU'
                            : order.status === 'expired'
                              ? 'KEDALUWARSA'
                              : 'DIBATALKAN'
                      }
                      tone={paid ? 'success' : pending ? 'warning' : 'danger'}
                    />
                  </View>

                  <View style={styles.cardMiddle}>
                    {poster ? (
                      <Image
                        source={{ uri: poster }}
                        style={styles.poster}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.poster, styles.posterPlaceholder]}>
                        <Ionicons
                          name="ticket-outline"
                          size={22}
                          color={colors.primary}
                        />
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <Text style={styles.eventTitle} numberOfLines={2}>
                        {event?.title || 'Event CuanTix'}
                      </Text>

                      <Text style={styles.ticketInfo} numberOfLines={1}>
                        {categoryName} · {totalQty} tiket
                      </Text>

                      <View style={styles.metaRow}>
                        <Ionicons
                          name="calendar-outline"
                          size={12}
                          color={colors.textMuted}
                        />
                        <Text style={styles.metaText} numberOfLines={1}>
                          {formatDate(event?.start_at)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.totalLabel}>Total</Text>
                      <Text style={styles.totalAmount}>
                        {formatPrice(order.total_amount)}
                      </Text>
                    </View>

                    <View style={styles.actionPill}>
                      <Text style={styles.actionPillText}>
                        {paid
                          ? 'Lihat E-Ticket'
                          : pending
                            ? 'Lanjut Bayar'
                            : 'Lihat Detail'}
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={15}
                        color={colors.primary}
                      />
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
    marginBottom: 16,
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
  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 18,
  },
  filterChip: {
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '800',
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
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 16,
    ...shadow,
  },
  pressed: {
    opacity: 0.9,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  orderCode: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  cardMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  poster: {
    width: 68,
    height: 76,
    borderRadius: radius.md,
    backgroundColor: colors.softBackground,
  },
  posterPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },
  ticketInfo: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  metaText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11.5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    color: colors.textMuted,
    fontSize: 10.5,
  },
  totalAmount: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 1,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  actionPillText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
});
