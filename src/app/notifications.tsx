import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  StateFeedbackCard,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

type NotificationItem = {
  id: number;
  type: string;
  title: string;
  message: string;
  href?: string | null;
  is_read: boolean;
  created_at: string;
};

function formatDate(value?: string) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotificationsScreen() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const res = await apiRequest('/api/notifications');
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || 'Gagal memuat notifikasi.');
      }

      setItems(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal mengambil notifikasi.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications]),
  );

  async function markAsRead(id: number) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, is_read: true } : item)),
    );

    await apiRequest(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    }).catch(() => {});
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'Notifikasi',
          headerShown: true,
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
        }}
      />

      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.header}>
            <Text style={styles.heading}>Aktivitas Terbaru</Text>
            <Text style={styles.subtitle}>
              Pembaruan pesanan, pembayaran, dan penerbitan e-ticketmu.
            </Text>
          </View>

          {loading ? (
            <StateFeedbackCard mode="loading" message="Memuat notifikasi..." />
          ) : error ? (
            <StateFeedbackCard
              mode="error"
              title="Notifikasi Gagal Dimuat"
              message={error}
              actionLabel="Coba Lagi"
              onAction={loadNotifications}
            />
          ) : items.length === 0 ? (
            <StateFeedbackCard
              mode="empty"
              title="Belum Ada Notifikasi"
              message="Informasi terkait pesanan dan tiketmu akan muncul di sini."
            />
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (!item.is_read) markAsRead(item.id);
                  }}
                  style={[
                    styles.card,
                    !item.is_read && styles.cardUnread,
                  ]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.iconBox}>
                      <Ionicons
                        name={
                          item.type === 'tiket'
                            ? 'ticket-outline'
                            : 'notifications-outline'
                        }
                        size={19}
                        color={colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.titleRow}>
                        <Text style={styles.title} numberOfLines={1}>
                          {item.title}
                        </Text>
                        {!item.is_read ? (
                          <StatusPill label="BARU" tone="pink" />
                        ) : null}
                      </View>
                      <Text style={styles.message}>{item.message}</Text>
                      <Text style={styles.time}>
                        {formatDate(item.created_at)}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 18,
  },
  heading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 15,
    ...shadow,
  },
  cardUnread: {
    backgroundColor: colors.softBackground,
    borderColor: '#DCCDF6',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  message: {
    color: colors.textMuted,
    fontSize: 12.5,
    lineHeight: 18,
  },
  time: {
    color: colors.textSubtle,
    fontSize: 11,
    marginTop: 6,
  },
});
