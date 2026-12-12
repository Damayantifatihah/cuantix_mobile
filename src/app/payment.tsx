
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { apiRequest } from "@/services/api";

type PaymentStatus =
  | "pending"
  | "paid"
  | "settlement"
  | "capture"
  | "expire"
  | "expired"
  | "cancel"
  | "cancelled"
  | "deny"
  | "failure"
  | "failed"
  | string;

function getParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function isPaid(status?: string) {
  return ["paid", "settlement", "capture"].includes(
    String(status || "").toLowerCase()
  );
}

function isFailed(status?: string) {
  return ["expire", "expired", "cancel", "cancelled", "deny", "failure", "failed"]
    .includes(String(status || "").toLowerCase());
}

export default function PaymentScreen() {
  const params = useLocalSearchParams<{
    orderCode?: string;
    redirectUrl?: string;
    snapToken?: string;
    expiresAt?: string;
  }>();

  const orderCode = getParam(params.orderCode);
  const redirectUrl = getParam(params.redirectUrl);
  const expiresAt = getParam(params.expiresAt);

  const [checking, setChecking] = useState(false);
  const [opening, setOpening] = useState(false);
  const [status, setStatus] = useState<PaymentStatus>("pending");
  const [message, setMessage] = useState(
    "Silakan lanjutkan pembayaran melalui halaman resmi Midtrans."
  );

  const checkPaymentStatus = useCallback(async () => {
    if (!orderCode || checking) return;

    setChecking(true);

    try {
      const response = await apiRequest(
        `/api/orders/${encodeURIComponent(orderCode)}/status`
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data?.message || "Tidak dapat memeriksa status pembayaran."
        );
      }

      const currentStatus = String(data?.status || "pending").toLowerCase();
      setStatus(currentStatus);

      if (isPaid(currentStatus)) {
        setMessage("Pembayaran berhasil terdeteksi. Pesanan kamu sudah dibayar.");

        // Sinkronisasi/konfirmasi order dengan backend.
        const confirmResponse = await apiRequest(
          `/api/orders/${encodeURIComponent(orderCode)}/confirm`,
          { method: "POST" }
        );

        if (!confirmResponse.ok) {
          const confirmData = await confirmResponse.json().catch(() => ({}));
          setMessage(
            confirmData?.message ||
              "Pembayaran terdeteksi berhasil. Konfirmasi tiket sedang disinkronkan."
          );
        }
      } else if (isFailed(currentStatus)) {
        setMessage("Pembayaran belum berhasil. Silakan periksa status pesanan.");
      } else {
        setMessage(
          "Pembayaran masih menunggu. Jika kamu sudah membayar, tekan Cek Status."
        );
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memeriksa pembayaran."
      );
    } finally {
      setChecking(false);
    }
  }, [orderCode, checking]);

  const openPaymentPage = async () => {
    if (!redirectUrl) {
      setMessage("URL pembayaran tidak tersedia dari backend.");
      return;
    }

    setOpening(true);

    try {
      await Linking.openURL(redirectUrl);
    } catch {
      setMessage("Halaman pembayaran tidak dapat dibuka.");
    } finally {
      setOpening(false);
    }
  };

  // Periksa status saat pengguna kembali ke aplikasi.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        checkPaymentStatus();
      }
    });

    return () => subscription.remove();
  }, [checkPaymentStatus]);

  return (
    <>
      <Stack.Screen
        options={{
          title: "Pembayaran",
          headerShown: true,
          headerTintColor: "#7C3AED",
        }}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>
              {isPaid(status) ? "✓" : isFailed(status) ? "!" : "₿"}
            </Text>
          </View>

          <Text style={styles.title}>
            {isPaid(status)
              ? "Pembayaran Berhasil"
              : isFailed(status)
              ? "Pembayaran Belum Berhasil"
              : "Selesaikan Pembayaran"}
          </Text>

          <Text style={styles.description}>{message}</Text>

          <View style={styles.orderBox}>
            <Text style={styles.label}>Kode Pesanan</Text>
            <Text style={styles.orderCode}>{orderCode || "-"}</Text>
          </View>

          {expiresAt ? (
            <View style={styles.expiryBox}>
              <Text style={styles.expiryLabel}>Batas pembayaran</Text>
              <Text style={styles.expiryValue}>
                {new Date(expiresAt).toLocaleString("id-ID")}
              </Text>
            </View>
          ) : null}

          {!isPaid(status) && (
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
                opening && styles.disabled,
              ]}
              onPress={openPaymentPage}
              disabled={opening || !redirectUrl}
            >
              {opening ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  Buka Halaman Pembayaran
                </Text>
              )}
            </Pressable>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
              checking && styles.disabled,
            ]}
            onPress={checkPaymentStatus}
            disabled={checking}
          >
            {checking ? (
              <ActivityIndicator color="#7C3AED" />
            ) : (
              <Text style={styles.secondaryButtonText}>Cek Status Pembayaran</Text>
            )}
          </Pressable>

          <Text style={styles.footer}>
            Jangan tutup pesanan sebelum status pembayaran berhasil dikonfirmasi.
          </Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F7F4FC",
    padding: 20,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    shadowColor: "#251044",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#F0E7FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  icon: {
    fontSize: 36,
    fontWeight: "800",
    color: "#7C3AED",
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#24123D",
    textAlign: "center",
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: "#756985",
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
  },
  orderBox: {
    width: "100%",
    backgroundColor: "#F8F5FC",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  label: {
    color: "#8A7D9D",
    fontSize: 12,
    marginBottom: 6,
  },
  orderCode: {
    color: "#32165B",
    fontSize: 16,
    fontWeight: "800",
  },
  expiryBox: {
    width: "100%",
    marginBottom: 20,
  },
  expiryLabel: {
    color: "#8A7D9D",
    fontSize: 12,
    marginBottom: 4,
  },
  expiryValue: {
    color: "#5B4775",
    fontSize: 13,
  },
  primaryButton: {
    width: "100%",
    minHeight: 52,
    backgroundColor: "#7C3AED",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
  secondaryButton: {
    width: "100%",
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: "#7C3AED",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  secondaryButtonText: {
    color: "#7C3AED",
    fontWeight: "800",
    fontSize: 14,
  },
  footer: {
    color: "#9A8EAA",
    fontSize: 11,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 20,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.55,
  },
});
