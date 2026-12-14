
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { apiRequest } from "@/services/api";

type Ticket = {
  id: number | string;
  name: string;
  price: number | string;
  available?: number;
  quota?: number;
  description?: string;
};

type EventDetail = {
  id: number | string;
  slug: string;
  title: string;
  tickets?: Ticket[];
};

function formatPrice(value: number | string) {
  return `Rp${(Number(value) || 0).toLocaleString("id-ID")}`;
}

export default function CheckoutScreen() {
  const params = useLocalSearchParams<{
    event?: string;
    eventId?: string;
    ticketId?: string;
    ticket?: string;
  }>();

  const router = useRouter();

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCheckout() {
      try {
        setLoading(true);
        setError("");

        if (!params.event) {
          throw new Error("Slug event tidak ditemukan.");
        }

        const response = await apiRequest(
          `/api/events/${encodeURIComponent(params.event)}`
        );

        if (!response.ok) {
          throw new Error("Gagal mengambil informasi event.");
        }

        const result = await response.json();
        const detail: EventDetail = result.event ?? result;

        const selected = detail.tickets?.find(
          (item) => String(item.id) === String(params.ticketId)
        );

        if (!selected) {
          throw new Error("Tiket tidak ditemukan.");
        }

        if (!active) return;

        setEvent(detail);
        setTicket(selected);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat memuat checkout."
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
  }, [params.event, params.ticketId]);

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

    router.push({
      pathname: "/seat-selection",
      params: {
        event: event.slug,
        eventId: String(event.id),
        ticketId: String(ticket.id),
        ticket: ticket.name,
        quantity: String(quantity),
      },
    });
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Checkout" }} />
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.muted}>Memuat checkout...</Text>
      </View>
    );
  }

  if (error || !event || !ticket) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Checkout" }} />
        <Text style={styles.errorTitle}>Checkout belum tersedia</Text>
        <Text style={styles.muted}>{error}</Text>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Checkout",
          headerTintColor: "#24192D",
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTitleStyle: { color: "#24192D" },
        }}
      />

      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.eyebrow}>CUANTIX CHECKOUT</Text>
          <Text style={styles.title}>Ringkasan Pesanan</Text>

          <View style={styles.card}>
            <Text style={styles.label}>EVENT</Text>
            <Text style={styles.eventTitle}>{event.title}</Text>

            <View style={styles.divider} />

            <Text style={styles.label}>JENIS TIKET</Text>
            <Text style={styles.ticketName}>{ticket.name}</Text>
            <Text style={styles.price}>{formatPrice(ticket.price)} / tiket</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Jumlah Tiket</Text>

            <View style={styles.quantityRow}>
              <Pressable
                onPress={decreaseQuantity}
                disabled={quantity <= 1}
                style={[styles.quantityButton, quantity <= 1 && styles.disabled]}
              >
                <Text style={styles.quantityButtonText}>−</Text>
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
                <Text style={styles.quantityButtonText}>+</Text>
              </Pressable>
            </View>

            <Text style={styles.helper}>
              Maksimal pembelian 4 tiket per transaksi.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Detail Pembayaran</Text>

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

          <Text style={styles.notice}>
            Pilihan kursi akan dilakukan pada langkah berikutnya jika kategori
            tiket menggunakan kursi bernomor.
          </Text>
        </ScrollView>

        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>Total pembayaran</Text>
            <Text style={styles.bottomPrice}>{formatPrice(total)}</Text>
          </View>

          <Pressable style={styles.continueButton} onPress={continueCheckout}>
            <Text style={styles.buttonText}>Lanjutkan</Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  center: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  content: { padding: 20, paddingBottom: 35 },
  eyebrow: {
    color: "#9333EA",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    color: "#24192D",
    fontSize: 27,
    fontWeight: "900",
    marginTop: 8,
    marginBottom: 22,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EDE5F5",
    padding: 20,
    marginBottom: 16,
  },
  label: {
    color: "#9333EA",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  eventTitle: {
    color: "#24192D",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 8,
  },
  ticketName: {
    color: "#24192D",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 8,
  },
  price: { color: "#7C3AED", fontSize: 14, marginTop: 6 },
  divider: {
    height: 1,
    backgroundColor: "#EDE5F5",
    marginVertical: 17,
  },
  sectionTitle: { color: "#24192D", fontSize: 17, fontWeight: "800" },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  quantityButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#F1E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  quantityButtonText: { color: "#7C3AED", fontSize: 27, fontWeight: "700" },
  quantity: {
    color: "#24192D",
    fontSize: 24,
    fontWeight: "900",
    minWidth: 70,
    textAlign: "center",
  },
  disabled: { opacity: 0.35 },
  helper: {
    color: "#81758D",
    textAlign: "center",
    fontSize: 12,
    marginTop: 15,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: { color: "#81758D", flex: 1, marginRight: 10 },
  summaryValue: { color: "#24192D", fontWeight: "700" },
  totalLabel: { color: "#24192D", fontSize: 16, fontWeight: "800" },
  totalPrice: { color: "#7C3AED", fontSize: 21, fontWeight: "900" },
  notice: { color: "#81758D", fontSize: 12, lineHeight: 19, marginTop: 2 },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#EDE5F5",
  },
  bottomLabel: { color: "#81758D", fontSize: 12 },
  bottomPrice: {
    color: "#24192D",
    fontSize: 20,
    fontWeight: "900",
    marginTop: 4,
  },
  continueButton: {
    backgroundColor: "#7C3AED",
    borderRadius: 14,
    paddingHorizontal: 25,
    paddingVertical: 15,
  },
  buttonText: { color: "#FFFFFF", fontWeight: "800" },
  muted: { color: "#81758D", textAlign: "center", marginTop: 12 },
  errorTitle: { color: "#24192D", fontSize: 20, fontWeight: "800" },
  backButton: {
    marginTop: 20,
    backgroundColor: "#7C3AED",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 12,
  },
});
