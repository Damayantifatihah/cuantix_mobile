import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  PaymentTimerBanner,
  PrimaryGradientButton,
  SecondaryOutlineButton,
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

type OrderDetail = {
  id: number | string;
  order_code: string;
  total_amount: number;
  status: 'pending' | 'paid' | 'cancelled' | 'expired' | string;
  expires_at: string;
  customer_name?: string;
  events?: {
    title?: string;
    slug?: string;
    city?: string;
    venue?: string;
    start_at?: string;
  };
  tickets?: { id: number | string; ticket_code: string }[];
  order_items?: { id: number | string; quantity: number }[];
};

function getParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function formatPrice(value: number) {
  return `Rp${(Number(value) || 0).toLocaleString('id-ID')}`;
}

function formatDate(value?: string) {
  if (!value) return '-';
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

export default function PaymentResultScreen() {
  const params = useLocalSearchParams<{
    orderCode?: string | string[];
  }>();
  const router = useRouter();
  const orderCode = getParam(params.orderCode) || '';

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const syncAndFetchOrder = useCallback(async (isRefresh = false) => {
    if (!orderCode) {
      setError('Nomor pesanan tidak ditemukan.');
      setLoading(false);
      return;
    }

    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      setError('');

      await apiRequest(
        `/api/orders/${encodeURIComponent(orderCode)}/status`,
      ).catch(() => {});

      const res = await apiRequest(
        `/api/orders/${encodeURIComponent(orderCode)}`,
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'Gagal memuat status pesanan.');
      }

      if (data.status === 'paid' && (!data.tickets || data.tickets.length === 0)) {
        await apiRequest(
          `/api/orders/${encodeURIComponent(orderCode)}/confirm`,
          { method: 'POST' },
        ).catch(() => {});
        const refetch = await apiRequest(
          `/api/orders/${encodeURIComponent(orderCode)}`,
        );
        const refetchedData = await refetch.json().catch(() => null);
        if (refetch.ok && refetchedData) {
          setOrder(refetchedData);
          return;
        }
      }

      setOrder(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memverifikasi hasil pembayaran.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderCode]);

  useEffect(() => {
    syncAndFetchOrder(false);
  }, [syncAndFetchOrder]);

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Hasil Pembayaran',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="loading"
          message="Memverifikasi status pembayaran dari server..."
        />
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Hasil Pembayaran',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="error"
          title="Status Tidak Ditemukan"
          message={error || 'Pesanan tidak valid.'}
          actionLabel="Kembali ke Beranda"
          onAction={() => router.replace('/home' as any)}
        />
      </View>
    );
  }

  const paid = order.status === 'paid';
  const pending = order.status === 'pending';
  const expiredOrCancelled =
    order.status === 'expired' || order.status === 'cancelled';

  const ticketCount =
    order.tickets?.length ||
    order.order_items?.reduce((acc, item) => acc + Number(item.quantity || 0), 0) ||
    1;

  const locationText = [order.events?.venue, order.events?.city]
    .filter(Boolean)
    .join(', ');

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'Hasil Pembayaran',
          headerShown: true,
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
        }}
      />

      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {pending && order.expires_at ? (
            <PaymentTimerBanner
              expiresAt={order.expires_at}
              label="Sisa waktu pembayaran"
            />
          ) : null}

          <View style={styles.card}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: paid
                    ? colors.successSoft
                    : pending
                      ? colors.warningSoft
                      : colors.dangerSoft,
                },
              ]}
            >
              <Ionicons
                name={
                  paid
                    ? 'checkmark-circle'
                    : pending
                      ? 'time'
                      : 'close-circle'
                }
                size={38}
                color={
                  paid
                    ? colors.success
                    : pending
                      ? colors.warning
                      : colors.danger
                }
              />
            </View>

            <StatusPill
              label={
                paid
                  ? 'PEMBAYARAN BERHASIL'
                  : pending
                    ? 'MENUNGGU PEMBAYARAN'
                    : order.status === 'expired'
                      ? 'KEDALUWARSA'
                      : 'DIBATALKAN'
              }
              tone={paid ? 'success' : pending ? 'warning' : 'danger'}
            />

            <Text style={styles.title}>
              {paid
                ? 'Pembayaran Berhasil'
                : pending
                  ? 'Menunggu Pembayaran'
                  : order.status === 'expired'
                    ? 'Waktu Pembayaran Habis'
                    : 'Pembayaran Dibatalkan'}
            </Text>

            <Text style={styles.subtitle}>
              {paid
                ? `Tiket resmi (${ticketCount} tiket) telah diterbitkan dan siap digunakan saat acara.`
                : pending
                  ? 'Pesanan belum lunas. Segera selesaikan pembayaran sebelum batas waktu berakhir.'
                  : 'Pesanan ini tidak dapat dilanjutkan karena dibatalkan atau melebihi batas waktu.'}
            </Text>

            <View style={styles.infoBox}>
              <Text style={styles.label}>NOMOR PESANAN</Text>
              <Text style={styles.orderCode}>{order.order_code}</Text>

              <View style={styles.divider} />

              <Text style={styles.label}>TOTAL PEMBAYARAN</Text>
              <Text style={styles.totalAmount}>
                {formatPrice(order.total_amount)}
              </Text>

              {order.events?.title ? (
                <>
                  <View style={styles.divider} />
                  <Text style={styles.label}>EVENT</Text>
                  <Text style={styles.eventTitle}>{order.events.title}</Text>
                  <Text style={styles.eventMeta}>
                    {formatDate(order.events.start_at)}
                  </Text>
                  {locationText ? (
                    <Text style={styles.eventMeta}>{locationText}</Text>
                  ) : null}
                </>
              ) : null}
            </View>

            {paid ? (
              <>
                <PrimaryGradientButton
                  title="Lihat E-Ticket"
                  icon="qr-code-outline"
                  onPress={() =>
                    router.push({
                      pathname: '/e-ticket' as any,
                      params: { orderCode: order.order_code },
                    })
                  }
                  style={styles.fullBtn}
                />
                <SecondaryOutlineButton
                  title="Kembali ke Beranda"
                  onPress={() => router.replace('/home' as any)}
                  style={styles.fullBtn}
                />
              </>
            ) : pending ? (
              <>
                <PrimaryGradientButton
                  title="Lanjutkan Pembayaran"
                  onPress={() =>
                    router.replace({
                      pathname: '/payment' as any,
                      params: {
                        orderCode: order.order_code,
                        expiresAt: order.expires_at,
                      },
                    })
                  }
                  style={styles.fullBtn}
                />
                <SecondaryOutlineButton
                  title="Periksa Ulang Status"
                  onPress={() => syncAndFetchOrder(true)}
                  loading={refreshing}
                  style={styles.fullBtn}
                />
              </>
            ) : (
              <>
                {expiredOrCancelled && order.events?.slug ? (
                  <PrimaryGradientButton
                    title="Pesan Ulang Tiket"
                    onPress={() =>
                      router.replace({
                        pathname: '/event/[slug]' as any,
                        params: { slug: order.events!.slug! },
                      })
                    }
                    style={styles.fullBtn}
                  />
                ) : null}
                <SecondaryOutlineButton
                  title="Kembali ke Beranda"
                  onPress={() => router.replace('/home' as any)}
                  style={styles.fullBtn}
                />
              </>
            )}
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
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 22,
    alignItems: 'center',
    ...shadow,
  },
  iconCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 12,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  infoBox: {
    width: '100%',
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 20,
  },
  label: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  orderCode: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
  totalAmount: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  eventTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  eventMeta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  fullBtn: {
    width: '100%',
    marginBottom: 10,
  },
});
