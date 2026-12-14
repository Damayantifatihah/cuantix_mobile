
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import type { Event } from "@/types/event";

type Props = {
  event: Event;
};

export default function EventCard({ event }: Props) {
  const router = useRouter();
  const imageUrl = event.poster || event.image;

  const openEvent = () => {
    if (!event.slug) return;

    router.push({
      pathname: "/event/[slug]" as any,
      params: { slug: event.slug },
    });
  };

  return (
    <Pressable style={styles.card} onPress={openEvent}>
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 240,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#EEE5F3",
    marginRight: 14,
    elevation: 2,
    shadowColor: "#5B247E",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  image: {
    width: "100%",
    height: 145,
    backgroundColor: "#F6F0FA",
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#923ED0",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 3,
  },
  content: {
    padding: 15,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#F7EEFC",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  category: {
    color: "#923ED0",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: {
    color: "#24192D",
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 22,
    minHeight: 44,
  },
  location: {
    color: "#81758D",
    fontSize: 12,
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: "#F0E8F4",
    marginVertical: 12,
  },
  price: {
    color: "#913BD0",
    fontSize: 14,
    fontWeight: "800",
  },
});
