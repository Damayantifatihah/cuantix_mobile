
import { useEffect, useState } from "react";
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

type UserProfile = {
  id: number | string;
  name: string;
  email: string;
  phone?: string | null;
};

type SelectedSeat = {
  zoneId: string;
  section: string;
  seat: string;
};

export default function CustomerDataScreen() {
  const params = useLocalSearchParams<{
    event?: string;
    eventId?: string;
    ticketId?: string;
    ticket?: string;
    quantity?: string;
    selectedSeats?: string;
  }>();

  const router = useRouter();
  const quantity = Math.max(1, Number(params.quantity) || 1);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Membaca pilihan kursi dari halaman seat-selection.
  function getSelectedSeats(): SelectedSeat[] {
    if (!params.selectedSeats) return [];

    try {
      const parsed = JSON.parse(params.selectedSeats);

      if (!Array.isArray(parsed)) {
        throw new Error("Format pilihan kursi tidak valid.");
      }

      return parsed.map((seat) => {
        if (
          !seat.zoneId ||
          !seat.section ||
          !seat.seat
        ) {
          throw new Error("Data kursi tidak lengkap.");
        }

        return {
          zoneId: String(seat.zoneId),
          section: String(seat.section),
          seat: String(seat.seat),
        };
      });
    } catch {
      throw new Error(
        "Pilihan kursi tidak dapat dibaca. Silakan pilih kursi kembali."
      );
    }
  }

  const selectedSeats = (() => {
    try {
      return getSelectedSeats();
    } catch {
      return [];
    }
  })();

  // Mengambil data akun yang sedang login.
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setLoadingProfile(true);

        const response = await apiRequest("/api/auth/me");
        const result = await response.json();

        if (response.status === 401) {
          Alert.alert(
            "Login diperlukan",
            "Silakan login terlebih dahulu untuk melanjutkan checkout.",
            [
              {
                text: "Login",
                onPress: () => router.replace("/auth/login" as any),
              },
            ]
          );
          return;
        }

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil profil.");
        }

        const user: UserProfile = result.user;

        if (!user) {
          throw new Error("Data akun tidak ditemukan.");
        }

        if (active) {
          setName(user.name || "");
          setEmail(user.email || "");
          setPhone(user.phone || "");
        }
      } catch (error) {
        if (active) {
          Alert.alert(
            "Gagal memuat profil",
            error instanceof Error
              ? error.message
              : "Tidak dapat mengambil data akun."
          );
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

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
      Alert.alert(
        "Data tiket tidak tersedia",
        "Silakan kembali ke checkout."
      );
      return;
    }

    let seats: SelectedSeat[];

    try {
      seats = getSelectedSeats();
    } catch (error) {
      Alert.alert(
        "Pilihan kursi bermasalah",
        error instanceof Error ? error.message : "Pilih kursi kembali."
      );
      return;
    }

    // Jika memilih kursi bernomor, jumlahnya harus sesuai tiket.
    if (seats.length > 0 && seats.length !== quantity) {
      Alert.alert(
        "Jumlah kursi tidak sesuai",
        `Kamu membeli ${quantity} tiket, jadi harus memilih ${quantity} kursi.`
      );
      return;
    }

    try {
      setSubmitting(true);

      const expiresAt = new Date(
        Date.now() + 15 * 60 * 1000
      ).toISOString();

      const orderItem: {
        ticket_type_id: number;
        quantity: number;
        selected_seats?: {
          zone_id: string;
          section: string;
          seat_code: string;
        }[];
      } = {
        ticket_type_id: Number(params.ticketId),
        quantity,
      };

      // Kirim kursi hanya jika pengguna memilih kursi bernomor.
      if (seats.length > 0) {
        orderItem.selected_seats = seats.map((seat) => ({
          zone_id: seat.zoneId,
          section: seat.section,
          seat_code: seat.seat,
        }));
      }

      const response = await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          event_id: Number(params.eventId),
          items: [orderItem],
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
        if (result.code === "SEAT_CONFLICT") {
          throw new Error(
            "Maaf, salah satu kursi baru saja dipesan pengguna lain. Silakan kembali dan pilih kursi yang masih tersedia."
          );
        }

        if (result.code === "TICKET_QUOTA_EXCEEDED") {
          throw new Error(
            "Stok tiket tidak mencukupi. Silakan kurangi jumlah tiket."
          );
        }

        throw new Error(result.message || "Pesanan gagal dibuat.");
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
          headerTintColor: "#7C3AED",
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTitleStyle: { color: "#24192D" },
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

            {selectedSeats.length > 0 && (
              <>
                <View style={styles.divider} />
                <Text style={styles.label}>KURSI PILIHAN</Text>

                <View style={styles.seatList}>
                  {selectedSeats.map((seat) => (
                    <View
                      key={`${seat.zoneId}-${seat.seat}`}
                      style={styles.seatChip}
                    >
                      <Text style={styles.seatChipText}>
                        {seat.section} · {seat.seat}
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>

          <Text style={styles.sectionTitle}>
            Informasi Pemesan
          </Text>

          {loadingProfile ? (
            <View style={styles.loading}>
              <ActivityIndicator color="#7C3AED" />
              <Text style={styles.loadingText}>
                Mengambil data akun...
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.fieldLabel}>Nama lengkap</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#A49AAA"
                style={styles.input}
                autoCapitalize="words"
              />

              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="nama@email.com"
                placeholderTextColor="#A49AAA"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.fieldLabel}>Nomor telepon</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="08xxxxxxxxxx"
                placeholderTextColor="#A49AAA"
                style={styles.input}
                keyboardType="phone-pad"
              />

              <Text style={styles.editHint}>
                Data diambil dari profil akun kamu. Kamu tetap bisa
                mengubahnya sebelum membuat pesanan.
              </Text>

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
                  <Text style={styles.submitText}>Buat Pesanan</Text>
                )}
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 22,
    paddingBottom: 40,
  },
  eyebrow: {
    color: "#923ED0",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    color: "#24192D",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 8,
    marginBottom: 24,
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EEE5F3",
    borderRadius: 18,
    padding: 20,
  },
  label: {
    color: "#923ED0",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  eventName: {
    color: "#24192D",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 8,
  },
  ticketName: {
    color: "#24192D",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
  },
  quantity: {
    color: "#81758D",
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "#EEE5F3",
    marginVertical: 16,
  },
  seatList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  seatChip: {
    backgroundColor: "#F1E8FF",
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  seatChipText: {
    color: "#6D28D9",
    fontSize: 12,
    fontWeight: "700",
  },
  sectionTitle: {
    color: "#24192D",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 28,
    marginBottom: 18,
  },
  fieldLabel: {
    color: "#493B55",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 9,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7DDED",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 15,
    color: "#24192D",
    fontSize: 14,
  },
  editHint: {
    color: "#81758D",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 10,
  },
  loading: {
    alignItems: "center",
    padding: 30,
  },
  loadingText: {
    color: "#81758D",
    marginTop: 12,
    fontSize: 13,
  },
  notice: {
    backgroundColor: "#F8F3FC",
    borderWidth: 1,
    borderColor: "#EEE5F3",
    borderRadius: 14,
    padding: 15,
    marginTop: 24,
  },
  noticeText: {
    color: "#756985",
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
