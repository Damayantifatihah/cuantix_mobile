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
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/services/api';

const { colors, radius, shadow } = CUANTIX_UI;

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Email atau password salah.');
        return;
      }

      login();
      router.replace('/home' as any);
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
              <Text style={styles.eventTagText}>YOUR NEXT LIVE EXPERIENCE</Text>
            </View>

            <Text style={styles.title}>
              Mulai Petualangan{'\n'}
              <Text style={styles.titleAccent}>Konsermu.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Satu akun untuk menemukan pengalaman konser yang tidak terlupakan.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Selamat Datang</Text>
            <Text style={styles.description}>
              Masuk untuk melanjutkan pemesanan tiketmu.
            </Text>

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

            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan password"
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

            {!!error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <PrimaryGradientButton
              title="Masuk Sekarang"
              onPress={handleLogin}
              loading={loading}
              style={styles.submitBtn}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Belum punya akun?</Text>
              <Pressable onPress={() => router.push('/auth/register' as any)} hitSlop={6}>
                <Text style={styles.switchLink}> Daftar sekarang</Text>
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
    paddingBottom: 24,
  },
  top: {
    marginBottom: 24,
  },
  logo: {
    width: 118,
    height: 44,
    marginBottom: 18,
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
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 37,
    letterSpacing: -0.8,
  },
  titleAccent: {
    color: colors.primary,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 310,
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
    marginBottom: 20,
  },
  label: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
    marginBottom: 8,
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
    marginBottom: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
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
  submitBtn: {
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 18,
  },
  switchText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  switchLink: {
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
