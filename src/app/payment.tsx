import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
import { apiRequest, isNetworkConnectionError } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'settlement'
  | 'capture'
  | 'expire'
  | 'expired'
  | 'cancel'
  | 'cancelled'
  | 'deny'
  | 'failure'
  | 'failed'
  | string;

function getParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function isPaid(status?: string) {
  return ['paid', 'settlement', 'capture'].includes(
    String(status || '').toLowerCase(),
  );
}

function isFailed(status?: string) {
  return [
    'expire',
    'expired',
    'cancel',
    'cancelled',
    'deny',
    'failure',
    'failed',
  ].includes(String(status || '').toLowerCase());
}

function formatPrice(value?: number) {
  return `Rp${(Number(value) || 0).toLocaleString('id-ID')}`;
}

export default function PaymentScreen() {
  const params = useLocalSearchParams<{
    orderCode?: string | string[];
    redirectUrl?: string | string[];
    snapToken?: string | string[];
    expiresAt?: string | string[];
  }>();

  const router = useRouter();
  const orderCode = getParam(params.orderCode) || '';
  const initialRedirectUrl = getParam(params.redirectUrl) || '';
  const initialExpiresAt = getParam(params.expiresAt) || '';

  const [loadingOrder, setLoadingOrder] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [loadIsNetworkError, setLoadIsNetworkError] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState(initialRedirectUrl);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt);
  const [totalAmount, setTotalAmount] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [opening, setOpening] = useState(false);
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [message, setMessage] = useState(
    'Silakan lanjutkan pembayaran melalui halaman resmi Midtrans.',
  );

  const checkingRef = useRef(false);
  const navigatedResultRef = useRef(false);
  const { expired } = useDeadlineTimer(expiresAt);

  const goToResult = useCallback(
    (code: string) => {
      if (navigatedResultRef.current || !code) return;
      navigatedResultRef.current = true;
      router.replace({
        pathname: '/payment-result' as any,
        params: { orderCode: code },
      });
    },
    [router],
  );

  const loadOrderState = useCallback(async () => {
    if (!orderCode) {
      setLoadError('Kode pesanan tidak ditemukan.');
      setLoadIsNetworkError(false);
      setLoadingOrder(false);
      return;
    }

    try {
      setLoadingOrder(true);
      setLoadError('');
      setLoadIsNetworkError(false);

      const res = await apiRequest(
        `/api/orders/${encodeURIComponent(orderCode)}`,
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'Pesanan tidak ditemukan.');
      }

      if (data.expires_at) setExpiresAt(data.expires_at);
      if (data.total_amount !== undefined) {
        setTotalAmount(Number(data.total_amount) || 0);
      }

      const currentStatus = String(data.status || 'pending').toLowerCase();
      setStatus(currentStatus);

      if (isPaid(currentStatus) || isFailed(currentStatus)) {
        goToResult(orderCode);
        return;
      }
    } catch (err) {
      setLoadIsNetworkError(isNetworkConnectionError(err));
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat informasi pesanan.',
      );
    } finally {
      setLoadingOrder(false);
    }
  }, [orderCode, goToResult]);

  // Fetch initial authoritative order state from backend
  useEffect(() => {
    loadOrderState();
  }, [loadOrderState]);

  const checkPaymentStatus = useCallback(async () => {
    if (!orderCode || checkingRef.current || navigatedResultRef.current) return;

    checkingRef.current = true;
    setChecking(true);

    try {
      const response = await apiRequest(
        `/api/orders/${encodeURIComponent(orderCode)}/status`,
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.message || 'Tidak dapat memeriksa status pembayaran.',
        );
      }

      const currentStatus = String(data?.status || 'pending').toLowerCase();
      setStatus(currentStatus);

      if (data?.expires_at) setExpiresAt(data.expires_at);
      if (data?.total_amount !== undefined) {
        setTotalAmount(Number(data.total_amount) || 0);
      }

      if (isPaid(currentStatus)) {
        setMessage('Pembayaran terkonfirmasi berhasil. Menyiapkan e-ticket...');
        if (data?.tickets_ready === false) {
          await apiRequest(
            `/api/orders/${encodeURIComponent(orderCode)}/confirm`,
            { method: 'POST' },
          ).catch(() => {});
        }
        goToResult(orderCode);
      } else if (isFailed(currentStatus)) {
        setMessage('Pembayaran belum berhasil atau sudah kedaluwarsa.');
        goToResult(orderCode);
      } else if (data?.verification_warning) {
        setMessage(String(data.verification_warning));
      } else {
        setMessage(
          'Pembayaran masih menunggu konfirmasi. Jika kamu sudah membayar, tekan Cek Status Pembayaran.',
        );
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat memeriksa pembayaran.',
      );
    } finally {
      checkingRef.current = false;
      setChecking(false);
    }
  }, [orderCode, goToResult]);

  const openPaymentPage = async () => {
    if (!orderCode || opening) return;

    setOpening(true);

    try {
      let targetUrl = redirectUrl;

      if (!targetUrl) {
        const tokenRes = await apiRequest(
          `/api/orders/${encodeURIComponent(orderCode)}/snap-token`,
          { method: 'POST' },
        );
        const tokenData = await tokenRes.json().catch(() => ({}));

        if (!tokenRes.ok) {
          if (
            tokenData?.status === 'paid' ||
            tokenData?.status === 'cancelled' ||
            tokenData?.status === 'expired'
          ) {
            goToResult(orderCode);
            return;
          }
          throw new Error(
            tokenData?.message || 'Tautan pembayaran Midtrans belum tersedia.',
          );
        }

        targetUrl = tokenData?.redirect_url || '';
        if (targetUrl) setRedirectUrl(targetUrl);
      }

      if (!targetUrl) {
        throw new Error('URL pembayaran tidak tersedia dari backend.');
      }

      try {
        await WebBrowser.openBrowserAsync(targetUrl);
      } catch {
        await Linking.openURL(targetUrl);
      }

      // Immediately verify actual transaction status via backend after returning
      await checkPaymentStatus();
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Halaman pembayaran tidak dapat dibuka.',
      );
    } finally {
      setOpening(false);
    }
  };

  // Re-verify when app returns to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        checkPaymentStatus();
      }
    });

    return () => subscription.remove();
  }, [checkPaymentStatus]);

  // Periodic background verification every 6s while pending
  useEffect(() => {
    if (loadingOrder || loadError || !orderCode || isPaid(status) || isFailed(status)) {
      return;
    }

    const interval = setInterval(() => {
      checkPaymentStatus();
    }, 6000);

    return () => clearInterval(interval);
  }, [loadingOrder, loadError, orderCode, status, checkPaymentStatus]);

  if (loadingOrder) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Pembayaran',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="loading"
          message="Menyiapkan halaman pembayaran..."
        />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <Stack.Screen
          options={{
            title: 'Pembayaran',
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
          }}
        />
        <StateFeedbackCard
          mode="error"
          title={
            loadIsNetworkError
              ? 'Koneksi ke Server Gagal'
              : 'Pesanan Tidak Ditemukan'
          }
          message={loadError}
          actionLabel={
            loadIsNetworkError ? 'Coba Lagi' : 'Kembali ke Tiket Saya'
          }
          onAction={() => {
            if (loadIsNetworkError) {
              loadOrderState();
            } else {
              router.replace('/tickets' as any);
            }
          }}
        />
        {loadIsNetworkError ? (
          <SecondaryOutlineButton
            title="Kembali ke Tiket Saya"
            onPress={() => router.replace('/tickets' as any)}
            style={styles.retryBackBtn}
          />
        ) : null}
      </View>
    );
  }

  const paid = isPaid(status);
  const failed = isFailed(status) || expired;

  const iconName: keyof typeof Ionicons.glyphMap = paid
    ? 'checkmark-circle'
    : failed
      ? 'alert-circle'
      : 'card-outline';

  const iconColor = paid
    ? colors.success
    : failed
      ? colors.danger
      : colors.primary;

  const iconBg = paid
    ? colors.successSoft
    : failed
      ? colors.dangerSoft
      : colors.primarySoft;

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'Pembayaran',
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
          <PaymentTimerBanner
            expiresAt={expiresAt}
            label="Batas waktu pembayaran"
          />

          <View style={styles.card}>
            <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
              <Ionicons name={iconName} size={36} color={iconColor} />
            </View>

            <StatusPill
              label={
                paid
                  ? 'PEMBAYARAN BERHASIL'
                  : failed
                    ? 'PEMBAYARAN GAGAL / KEDALUWARSA'
                    : 'MENUNGGU PEMBAYARAN'
              }
              tone={paid ? 'success' : failed ? 'danger' : 'purple'}
            />

            <Text style={styles.title}>
              {paid
                ? 'Pembayaran Berhasil'
                : failed
                  ? 'Pembayaran Belum Berhasil'
                  : 'Selesaikan Pembayaran'}
            </Text>

            <Text style={styles.description}>{message}</Text>

            <View style={styles.orderBox}>
              <Text style={styles.label}>KODE PESANAN</Text>
              <Text style={styles.orderCode}>{orderCode || '-'}</Text>

              {totalAmount !== null ? (
                <>
                  <View style={styles.divider} />
                  <Text style={styles.label}>TOTAL PEMBAYARAN</Text>
                  <Text style={styles.totalAmount}>
                    {formatPrice(totalAmount)}
                  </Text>
                </>
              ) : null}

              {expiresAt ? (
                <>
                  <View style={styles.divider} />
                  <Text style={styles.label}>BATAS PEMBAYARAN</Text>
                  <Text style={styles.expiryValue}>
                    {new Date(expiresAt).toLocaleString('id-ID')}
                  </Text>
                </>
              ) : null}
            </View>

            {!paid && !expired && (
              <PrimaryGradientButton
                title="Buka Halaman Pembayaran"
                onPress={openPaymentPage}
                loading={opening}
                style={styles.fullWidthBtn}
              />
            )}

            <SecondaryOutlineButton
              title="Cek Status Pembayaran"
              onPress={checkPaymentStatus}
              loading={checking}
              style={styles.fullWidthBtn}
            />

            <Text style={styles.footer}>
              Status pembayaran selalu diverifikasi langsung melalui server
              CuanTix.
            </Text>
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
    backgroundColor: colors.background,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    alignItems: 'center',
    ...shadow,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.text,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 22,
  },
  orderBox: {
    width: '100%',
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 20,
  },
  label: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  orderCode: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
  totalAmount: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  expiryValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  fullWidthBtn: {
    width: '100%',
    marginBottom: 12,
  },
  retryBackBtn: {
    marginTop: 12,
  },
  footer: {
    color: colors.textSubtle,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 8,
  },
});
