
import { Image, StyleSheet, Text, View } from "react-native";
import type { Event } from "@/types/event";

type Props = {
  event: Event;
};

export default function UpcomingEventCard({ event }: Props) {
  const date = new Date(event.date);
  const validDate = !Number.isNaN(date.getTime());

  return (
    <View style={styles.card}>
      {event.poster || event.image ? (
        <Image
          source={{ uri: event.poster || event.image }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>CUANTIX</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.dateBadge}>
          <Text style={styles.date}>
            {validDate
              ? date.toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "short",
                }).toUpperCase()
              : "TANGGAL TBA"}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>

        <Text style={styles.location} numberOfLines={1}>
          📍 {event.location || event.venue || "Lokasi belum tersedia"}
        </Text>

        {!!event.organizer && (
          <Text style={styles.organizer} numberOfLines={1}>
            {event.organizer}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    marginHorizontal: 20,
    padding: 11,
    borderRadius: 17,
    backgroundColor: "#21142F",
    borderWidth: 1,
    borderColor: "#382746",
    gap: 13,
    alignItems: "center",
  },
  image: {
    width: 104,
    height: 112,
    borderRadius: 12,
    backgroundColor: "#30203F",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#D8B4FE",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 2,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
  },
  dateBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#39234F",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 8,
  },
  date: {
    color: "#E9B8FF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 18,
  },
  location: {
    color: "#B8A9C5",
    fontSize: 10,
    marginTop: 8,
  },
  organizer: {
    color: "#8E7E9C",
    fontSize: 10,
    marginTop: 5,
  },
});
