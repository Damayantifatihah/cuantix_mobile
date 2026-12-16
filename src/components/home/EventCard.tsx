import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CUANTIX_UI } from '@/constants/theme';
import type { Event } from '@/types/event';

const { colors, radius, shadow } = CUANTIX_UI;

type Props = {
  event: Event;
};

export default function EventCard({ event }: Props) {
  const router = useRouter();
  const imageUrl = event.poster || event.image;

  const openEvent = () => {
    if (!event.slug) return;

    router.push({
      pathname: '/event/[slug]' as any,
      params: { slug: event.slug },
    });
  };

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={openEvent}
    >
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
          <Text style={styles.category}>{event.category || 'EVENT'}</Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={13} color={colors.textMuted} />
          <Text style={styles.location} numberOfLines={1}>
            {event.location || event.venue || 'Lokasi belum tersedia'}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.price} numberOfLines={1}>
          {event.price || 'Harga belum tersedia'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 238,
    backgroundColor: colors.background,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 14,
    ...shadow,
  },
  pressed: {
    opacity: 0.9,
  },
  image: {
    width: '100%',
    height: 142,
    backgroundColor: colors.softBackground,
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 3,
  },
  content: {
    padding: 15,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginBottom: 9,
  },
  category: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
    minHeight: 42,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 9,
  },
  location: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 11,
  },
  price: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
});
