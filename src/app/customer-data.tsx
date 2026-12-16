import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  PaymentTimerBanner,
  PrimaryGradientButton,
  StatusPill,
} from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';
import type { SelectedSeatItem } from '@/types/seating';

const { colors, radius, shadow } = CUANTIX_UI;

function getParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function parseSelectedSeats(raw?: string): SelectedSeatItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CustomerDataScreen() {
  const params = useLocalSearchParams<{
    event?: string | string[];
    eventId?: string | string[];
    ticketId?: string | string[];
    ticket?: string | string[];
    quantity?: string | string[];
    selectedSeats?: string | string[];
    expiresAt?: string | string[];
  }>();

  const router = useRouter();

  const eventSlug = getParam(params.event) || '';
  const eventId = getParam(params.eventId) || '';
  const ticketId = getParam(params.ticketId) || '';
  const ticketName = getParam(params.ticket) || 'Tiket';
  const quantity = Math.max(1, Number(getParam(params.quantity)) || 1);
  const selectedSeatsRaw = getParam(params.selectedSeats) || '';
  const selectedSeats = useMemo(
    () => parseSelectedSeats(selectedSeatsRaw),
    [selectedSeatsRaw],
  );
  const [deadline] = useState<string>(
    () =>
      getParam(params.expiresAt) ||
      new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [accountLoading, setAccountLoading] = useState(true);
  const [accountError, setAccountError] = useState('');
  const [missingPhoneHint, setMissingPhoneHint] = useState(false);

  // Track which fields the user manually edited so async autofill never overwrites them
  const editedRef = useRef<{ name: boolean; email: boolean; phone: boolean }>({
    name: false,
    email: false,
    phone: false,
  });

  useEffect(() => {
    let mounted = true;

    async function loadAccountData() {
      try {
        setAccountLoading(true);
        setAccountError('');

        const response = await apiRequest('/api/auth/me');
        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            result?.message ||
              'Data akun belum dapat dimuat otomatis. Silakan isi manual.',
          );
        }

        const user =
          result?.user ?? result?.data?.user ?? result?.data ?? result;

        if (!mounted || !user) return;

        const fetchedName = String(
          user.name || user.full_name || user.username || '',
        ).trim();
        const fetchedEmail = String(user.email || '').trim();
        const fetchedPhone = String(user.phone || '').trim();

        if (!editedRef.current.name && fetchedName) {
          setName(fetchedName);
        }
        if (!editedRef.current.email && fetchedEmail) {
          setEmail(fetchedEmail);
        }
        if (!editedRef.current.phone) {
          if (fetchedPhone) {
            setPhone(fetchedPhone);
            setMissingPhoneHint(false);
          } else {
            setMissingPhoneHint(true);
          }
        }
      } catch (err) {
        if (mounted) {
          setAccountError(
            err instanceof Error
              ? err.message
              : 'Gagal memuat data akun. Kamu tetap dapat mengisi form secara manual.',
          );
        }
      } finally {
        if (mounted) setAccountLoading(false);
      }
    }

    loadAccountData();

    return () => {
      mounted = false;
    };
  }, []);

  function handleNameChange(value: string) {
    editedRef.current.name = true;
    setName(value);
  }

  function handleEmailChange(value: string) {
    editedRef.current.email = true;
    setEmail(value);
  }

  function handlePhoneChange(value: string) {
    editedRef.current.phone = true;
    setPhone(value);
    if (value.trim()) setMissingPhoneHint(false);
  }

  function continueToSummary() {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert(
        'Data belum lengkap',
        'Nama lengkap, email, dan nomor telepon wajib diisi.',
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Email tidak valid', 'Periksa kembali alamat email.');
      return;
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 8) {
      Alert.alert(
        'Nomor telepon tidak valid',
        'Masukkan nomor telepon aktif minimal 8 digit.',
      );
      return;
    }

    if (!eventId || !ticketId) {
      Alert.alert('Data tiket tidak tersedia', 'Silakan kembali ke checkout.');
      return;
    }

    router.push({
      pathname: '/order-summary' as any,
      params: {
        event: eventSlug,
        eventId,
        ticketId,
        ticket: ticketName,
        quantity: String(quantity),
        selectedSeats: selectedSeatsRaw,
        expiresAt: deadline,
        buyerName: name.trim(),
        buyerEmail: email.trim(),
        buyerPhone: phone.trim(),
      },
    });
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: 'Data Pemesan',
          headerShown: true,
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
        }}
      />

      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <KeyboardAvoidingView
          style={styles.screen}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <PaymentTimerBanner expiresAt={deadline} />

            <View style={styles.stepWrap}>
              <Text style={styles.stepLabel}>
                {selectedSeats.length > 0
                  ? 'LANGKAH 3 DARI 4 · DATA PEMESAN'
                  : 'LANGKAH 2 DARI 3 · DATA PEMESAN'}
              </Text>
              <View style={styles.stepTrack}>
                <View style={styles.stepProgress} />
              </View>
            </View>

            <Text style={styles.title}>Data Pemesan</Text>
            <Text style={styles.subtitle}>
              E-ticket dan konfirmasi pesanan akan dikirim ke detail berikut.
            </Text>

            {accountLoading ? (
              <View style={styles.accountBanner}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.accountBannerText}>
                  Mengisi otomatis dari akun yang login...
                </Text>
              </View>
            ) : accountError ? (
              <View style={styles.warningBanner}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={colors.warning}
                />
                <Text style={styles.warningBannerText}>{accountError}</Text>
              </View>
            ) : null}

            <View style={styles.orderCard}>
              <View style={styles.orderTopRow}>
                <Text style={styles.label}>EVENT</Text>
                <StatusPill label={`${quantity} TIKET`} tone="purple" />
              </View>
              <Text style={styles.eventName}>{eventSlug || 'Event'}</Text>

              <View style={styles.divider} />

              <Text style={styles.label}>KATEGORI TIKET</Text>
              <Text style={styles.ticketName}>{ticketName}</Text>

              {selectedSeats.length > 0 ? (
                <View style={styles.seatsWrap}>
                  {selectedSeats.map((s) => (
                    <View
                      key={`${s.zoneId}-${s.seat}`}
                      style={styles.seatChip}
                    >
                      <Text style={styles.seatChipText}>
                        {s.section} · {s.seat}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>Informasi Pemesan</Text>

              <Text style={styles.fieldLabel}>Nama lengkap</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="person-outline"
                  size={18}
                  color={colors.primary}
                />
                <TextInput
                  value={name}
                  onChangeText={handleNameChange}
                  placeholder="Masukkan nama lengkap"
                  placeholderTextColor={colors.textSubtle}
                  style={styles.input}
                  autoCapitalize="words"
                />
              </View>

              <Text style={styles.fieldLabel}>Email</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={colors.primary}
                />
                <TextInput
                  value={email}
                  onChangeText={handleEmailChange}
                  placeholder="nama@email.com"
                  placeholderTextColor={colors.textSubtle}
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <Text style={styles.fieldLabel}>Nomor telepon</Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="call-outline"
                  size={18}
                  color={colors.primary}
                />
                <TextInput
                  value={phone}
                  onChangeText={handlePhoneChange}
                  placeholder="08xxxxxxxxxx"
                  placeholderTextColor={colors.textSubtle}
                  style={styles.input}
                  keyboardType="phone-pad"
                />
              </View>

              {missingPhoneHint ? (
                <Text style={styles.fieldHint}>
                  Nomor HP belum tersimpan pada akunmu. Mohon lengkapi nomor HP
                  aktif.
                </Text>
              ) : null}
            </View>

            <View style={styles.notice}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.noticeText}>
                Pastikan data pemesan sudah benar sebelum meninjau ringkasan
                pesanan.
              </Text>
            </View>

            <PrimaryGradientButton
              title="Lanjut ke Ringkasan"
              onPress={continueToSummary}
              style={styles.submitButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  stepWrap: {
    marginBottom: 16,
  },
  stepLabel: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  stepTrack: {
    height: 4,
    borderRadius: 4,
    backgroundColor: colors.softBackground,
    marginTop: 8,
    overflow: 'hidden',
  },
  stepProgress: {
    width: '66%',
    height: '100%',
    backgroundColor: colors.pink,
    borderRadius: 4,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 16,
  },
  accountBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#E4D7FD',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
  },
  accountBannerText: {
    flex: 1,
    color: colors.primaryDeep,
    fontSize: 12,
    fontWeight: '600',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
  },
  warningBannerText: {
    flex: 1,
    color: colors.warning,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  orderCard: {
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 16,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  eventName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 7,
  },
  ticketName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
  seatsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  seatChip: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#E2D4FC',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  seatChipText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  formCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
    ...shadow,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 10,
  },
  inputWrap: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
  },
  fieldHint: {
    color: colors.warning,
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 7,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 16,
  },
  noticeText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  submitButton: {
    marginTop: 20,
  },
});
