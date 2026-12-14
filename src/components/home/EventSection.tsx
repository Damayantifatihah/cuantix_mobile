
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Event } from "@/types/event";
import EventCard from "./EventCard";

type Props = {
  title: string;
  subtitle: string;
  events: Event[];
  loading: boolean;
  error: string;
};

export default function EventSection({
  title,
  subtitle,
  events,
  loading,
  error,
}: Props) {
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color="#A855F7" />
          <Text style={styles.message}>Memuat event...</Text>
        </View>
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : events.length === 0 ? (
        <Text style={styles.message}>
          Belum ada event tersedia.
        </Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
        >
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 30,
  },
  heading: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    color: "#24192D",
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  subtitle: {
    color: "#81758D",
    fontSize: 12,
    marginTop: 5,
  },
  list: {
    paddingHorizontal: 20,
    gap: 14,
    paddingBottom: 8,
  },
  state: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  message: {
    color: "#81758D",
    fontSize: 12,
    paddingHorizontal: 20,
  },
  error: {
    color: "#D94355",
    fontSize: 12,
    paddingHorizontal: 20,
  },
});
