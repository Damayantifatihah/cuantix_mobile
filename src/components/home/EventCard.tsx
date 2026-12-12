
import { Image, StyleSheet, Text, View } from "react-native";
import type { Event } from "@/types/event";

type Props = {
  event: Event;
};

export default function EventCard({ event }: Props) {
  const imageUrl = event.poster || event.image;

  return (
    <View style={styles.card}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={styles.placeholderText}>CUANTIX</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.categoryBadge}>
          <Text style={styles.category}>
            {event.category || "EVENT"}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>

        <Text style={styles.location} numberOfLines={1}>
          📍 {event.location || event.venue || "Lokasi belum tersedia"}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.price} numberOfLines={1}>
          {event.price || "Harga belum tersedia"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 205,
    backgroundColor: "#21142F",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#382746",
  },
  image: {
    width: "100%",
    height: 132,
    backgroundColor: "#30203F",
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#D8B4FE",
    fontWeight: "900",
    fontSize: 15,
    letterSpacing: 3,
  },
  content: {
    padding: 13,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#39234F",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 9,
  },
  category: {
    color: "#D8B4FE",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 19,
    minHeight: 38,
  },
  location: {
    color: "#B8A9C5",
    fontSize: 10,
    marginTop: 9,
  },
  divider: {
    height: 1,
    backgroundColor: "#382746",
    marginTop: 12,
    marginBottom: 10,
  },
  price: {
    color: "#E9B8FF",
    fontSize: 12,
    fontWeight: "800",
  },
});
