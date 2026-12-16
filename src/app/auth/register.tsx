import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryGradientButton } from '@/components/ui/CuanTixPrimitives';
import { CUANTIX_UI } from '@/constants/theme';
import { apiRequest } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Nama, email, dan password wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak sesuai.');
      return;
    }

    if (!agreed) {
      setError('Kamu harus menyetujui syarat dan ketentuan.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone || null,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Gagal mendaftar.');
        return;
      }

      router.replace('/auth/login' as any);
    } catch {
      setError('Tidak dapat terhubung ke server. Periksa koneksi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={[StyleSheet.absoluteFill, styles.backgroundDecoration]} pointerEvents="none">
        <View style={styles.glowPink} />
        <View style={styles.glowPurple} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.top}>
            <Image
              source={require('../../../assets/images/logo-cuantix.png')}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Logo CuanTix"
            />

            <View style={styles.eventTag}>
              <View style={styles.liveDot} />
              <Text style={styles.eventTagText}>JOIN THE EXPERIENCE</Text>
            </View>

            <Text style={styles.title}>
              Satu Langkah{'\n'}
              <Text style={styles.titleAccent}>Menuju Konsermu.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Buat akun CuanTix dan bersiap untuk pengalaman musik berikutnya.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Buat Akun</Text>
            <Text style={styles.description}>
              Isi data berikut untuk bergabung.
            </Text>

            <Text style={styles.label}>NAMA LENGKAP</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={18} color={colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor={colors.textSubtle}
                value={name}
                onChangeText={setName}
              />
            </View>

            <Text style={styles.label}>EMAIL</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan email kamu"
                placeholderTextColor={colors.textSubtle}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <Text style={styles.label}>NOMOR TELEPON (OPSIONAL)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="call-outline" size={18} color={colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan nomor telepon"
                placeholderTextColor={colors.textSubtle}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(value) => setPhone(value.replace(/\D/g, ''))}
              />
            </View>

            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Minimal 6 karakter"
                placeholderTextColor={colors.textSubtle}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.primary}
                />
              </Pressable>
            </View>

            <Text style={styles.label}>KONFIRMASI PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Ulangi password"
                placeholderTextColor={colors.textSubtle}
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                hitSlop={8}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.primary}
                />
              </Pressable>
            </View>

            <Pressable
              style={styles.agreement}
              onPress={() => setAgreed(!agreed)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
                {agreed ? (
                  <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                ) : null}
              </View>
              <Text style={styles.agreementText}>
                Saya menyetujui syarat dan ketentuan serta kebijakan privasi.
              </Text>
            </Pressable>

            {!!error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <PrimaryGradientButton
              title="Daftar Sekarang"
              onPress={handleRegister}
              loading={loading}
            />

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Sudah punya akun?</Text>
              <Pressable onPress={() => router.replace('/auth/login' as any)} hitSlop={6}>
                <Text style={styles.loginLink}> Masuk di sini</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.footer}>MADE FOR MUSIC LOVERS · CUANTIX</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundDecoration: {
    overflow: 'hidden',
  },
  glowPink: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.pinkSoft,
    top: -40,
    right: -85,
  },
  glowPurple: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: colors.primarySoft,
    bottom: -60,
    left: -95,
    opacity: 0.7,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 28,
  },
  top: {
    marginBottom: 22,
  },
  logo: {
    width: 118,
    height: 44,
    marginBottom: 16,
  },
  eventTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.pinkSoft,
    borderColor: colors.pinkBorder,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 14,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.pink,
    marginRight: 7,
  },
  eventTagText: {
    color: colors.pink,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 35,
    letterSpacing: -0.7,
  },
  titleAccent: {
    color: colors.primary,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  card: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: 20,
    ...shadow,
  },
  heading: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '800',
  },
  description: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 18,
  },
  label: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
    marginBottom: 7,
  },
  inputWrap: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.softBackground,
    marginBottom: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
  },
  agreement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 6,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  checkboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  agreementText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  loginText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  loginLink: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  footer: {
    color: colors.textSubtle,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.6,
    textAlign: 'center',
    marginTop: 24,
  },
});
