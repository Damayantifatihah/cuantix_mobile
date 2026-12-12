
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
    backgroundColor: "#190736",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#38205C",
    marginRight: 14,
  },
  image: {
    width: "100%",
    height: 145,
    backgroundColor: "#2E1065",
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#C4B5FD",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 3,
  },
  content: {
    padding: 15,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#3B2069",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  category: {
    color: "#C4B5FD",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 22,
    minHeight: 44,
  },
  location: {
    color: "#B8A9D3",
    fontSize: 12,
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: "#38205C",
    marginVertical: 12,
  },
  price: {
    color: "#E9D5FF",
    fontSize: 14,
    fontWeight: "800",
  },
});
