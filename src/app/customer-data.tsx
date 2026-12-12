
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { apiRequest } from "@/services/api";

function formatPrice(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function CustomerDataScreen() {
  const params = useLocalSearchParams<{
    event?: string;
    eventId?: string;
    ticketId?: string;
    ticket?: string;
    quantity?: string;
  }>();

  const router = useRouter();

  const quantity = Math.max(1, Number(params.quantity) || 1);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);

  async function createOrder() {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert(
        "Data belum lengkap",
        "Nama, email, dan nomor telepon wajib diisi."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert("Email tidak valid", "Periksa kembali alamat email.");
      return;
    }

    if (!params.eventId || !params.ticketId) {
      Alert.alert("Data tiket tidak tersedia", "Silakan kembali ke checkout.");
      return;
    }

    try {
      setSubmitting(true);

      const expiresAt = new Date(
        Date.now() + 15 * 60 * 1000
      ).toISOString();

      const response = await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          event_id: Number(params.eventId),
          items: [
            {
              ticket_type_id: Number(params.ticketId),
              quantity,
            },
          ],
          customer_details: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
          },
          expires_at: expiresAt,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Pesanan gagal dibuat."
        );
      }

      const orderCode = result.order?.order_code;
      const redirectUrl = result.redirect_url;
      const snapToken = result.snap_token;

      if (!orderCode) {
        throw new Error("Kode pesanan tidak diterima dari server.");
      }

      if (!result.midtrans_configured || (!redirectUrl && !snapToken)) {
        Alert.alert(
          "Pesanan berhasil dibuat",
          `Kode pesanan: ${orderCode}\n\nMidtrans belum tersedia. Hubungi admin untuk pengecekan pesanan.`
        );
        return;
      }

      router.push({
        pathname: "/payment" as any,
        params: {
          orderCode,
          redirectUrl: redirectUrl || "",
          snapToken: snapToken || "",
          expiresAt: result.order?.expires_at || expiresAt,
        },
      });
    } catch (error) {
      Alert.alert(
        "Checkout gagal",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat membuat pesanan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Data Pemesan",
          headerTintColor: "#FFFFFF",
          headerStyle: { backgroundColor: "#160D24" },
          headerTitleStyle: { color: "#FFFFFF" },
        }}
      />

      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.eyebrow}>CUANTIX CHECKOUT</Text>
          <Text style={styles.title}>Data Pemesan</Text>

          <View style={styles.orderCard}>
            <Text style={styles.label}>EVENT</Text>
            <Text style={styles.eventName}>
              {params.event || "Event"}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.label}>TIKET</Text>
            <Text style={styles.ticketName}>
              {params.ticket || "Tiket"}
            </Text>

            <Text style={styles.quantity}>
              Jumlah {quantity} tiket
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            Informasi Pemesan
          </Text>

          <Text style={styles.fieldLabel}>Nama lengkap</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Masukkan nama lengkap"
            placeholderTextColor="#89799F"
            style={styles.input}
            autoCapitalize="words"
          />

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="nama@email.com"
            placeholderTextColor="#89799F"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.fieldLabel}>Nomor telepon</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="08xxxxxxxxxx"
            placeholderTextColor="#89799F"
            style={styles.input}
            keyboardType="phone-pad"
          />

          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Pastikan data yang kamu masukkan benar agar informasi
              pesanan dan pembayaran dapat diterima.
            </Text>
          </View>

          <Pressable
            style={[
              styles.submitButton,
              submitting && styles.disabled,
            ]}
            onPress={createOrder}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>
                Buat Pesanan
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#10091B",
  },
  content: {
    padding: 22,
    paddingBottom: 40,
  },
  eyebrow: {
    color: "#C084FC",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 8,
    marginBottom: 24,
  },
  orderCard: {
    backgroundColor: "#21142F",
    borderWidth: 1,
    borderColor: "#39254F",
    borderRadius: 18,
    padding: 20,
  },
  label: {
    color: "#A78BFA",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  eventName: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 8,
  },
  ticketName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
  },
  quantity: {
    color: "#B9A8D2",
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "#39254F",
    marginVertical: 16,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 28,
    marginBottom: 18,
  },
  fieldLabel: {
    color: "#D8CBEA",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 9,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#21142F",
    borderWidth: 1,
    borderColor: "#39254F",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 15,
    color: "#FFFFFF",
    fontSize: 14,
  },
  notice: {
    backgroundColor: "#21142F",
    borderRadius: 14,
    padding: 15,
    marginTop: 24,
  },
  noticeText: {
    color: "#B9A8D2",
    fontSize: 12,
    lineHeight: 19,
  },
  submitButton: {
    backgroundColor: "#7C3AED",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 17,
    marginTop: 25,
  },
  submitText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 15,
  },
  disabled: {
    opacity: 0.6,
  },
});
