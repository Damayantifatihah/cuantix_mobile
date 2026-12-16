import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CUANTIX_UI } from '@/constants/theme';
import type { Event } from '@/types/event';

const { colors, radius, shadow } = CUANTIX_UI;

type Props = {
  event: Event;
};

export default function UpcomingEventCard({ event }: Props) {
  const router = useRouter();
  const date = new Date(event.date);
  const validDate = !Number.isNaN(date.getTime());

  const openEvent = () => {
    if (!event.slug) return;
    router.push({
      pathname: '/event/[slug]' as any,
      params: { slug: event.slug },
    });
  };

  return (
    <Pressable
      onPress={openEvent}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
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
              ? date
                  .toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                  .toUpperCase()
              : 'TANGGAL TBA'}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={13} color={colors.textMuted} />
          <Text style={styles.location} numberOfLines={1}>
            {event.location || event.venue || 'Lokasi belum tersedia'}
          </Text>
        </View>

        {!!event.organizer && (
          <Text style={styles.organizer} numberOfLines={1}>
            {event.organizer}
          </Text>
        )}
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    marginHorizontal: 20,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 13,
    alignItems: 'center',
    ...shadow,
  },
  pressed: {
    opacity: 0.85,
  },
  image: {
    width: 96,
    height: 104,
    borderRadius: radius.md,
    backgroundColor: colors.softBackground,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  dateBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
    marginBottom: 7,
  },
  date: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  title: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 7,
  },
  location: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
  },
  organizer: {
    color: colors.textSubtle,
    fontSize: 11,
    marginTop: 4,
  },
});
