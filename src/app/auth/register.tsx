
import { useState } from 'react';
import {
  ActivityIndicator,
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
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { apiRequest } from '@/services/api';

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
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <LinearGradient
        colors={['#10091D', '#21102F', '#120D20']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.glowPink} />
      <View style={styles.glowPurple} />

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
            <Text style={styles.logoText}>CUANTIX</Text>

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
            <TextInput
              style={styles.input}
              placeholder="Masukkan nama lengkap"
              placeholderTextColor="#92899E"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>EMAIL</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan email kamu"
              placeholderTextColor="#92899E"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>NOMOR TELEPON (OPSIONAL)</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan nomor telepon"
              placeholderTextColor="#92899E"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(value) => setPhone(value.replace(/\D/g, ''))}
            />

            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Minimal 6 karakter"
                placeholderTextColor="#92899E"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={21}
                  color="#F0ABFC"
                />
              </Pressable>
            </View>

            <Text style={styles.label}>KONFIRMASI PASSWORD</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Ulangi password"
                placeholderTextColor="#92899E"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={21}
                  color="#F0ABFC"
                />
              </Pressable>
            </View>

            <Pressable
              style={styles.agreement}
              onPress={() => setAgreed(!agreed)}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
                {agreed && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.agreementText}>
                Saya menyetujui syarat dan ketentuan serta kebijakan privasi.
              </Text>
            </Pressable>

            {!!error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              onPress={handleRegister}
              disabled={loading}
              style={({ pressed }) => [
                styles.button,
                pressed && { opacity: 0.85 },
              ]}
            >
              <LinearGradient
                colors={['#7C3AED', '#C026D3', '#E91E8C']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Daftar Sekarang</Text>
                )}
              </LinearGradient>
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Sudah punya akun?</Text>
              <Pressable onPress={() => router.replace('/auth/login' as any)}>
                <Text style={styles.loginLink}> Login</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.footer}>
            MADE FOR MUSIC LOVERS  ✦  CUANTIX
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: '#10091D',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 25,
    paddingBottom: 25,
  },
  glowPink: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 150,
    backgroundColor: '#9D174D',
    opacity: 0.16,
    top: 50,
    right: -120,
  },
  glowPurple: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 150,
    backgroundColor: '#7C3AED',
    opacity: 0.15,
    bottom: 70,
    left: -120,
  },
  top: {
    marginBottom: 25,
  },
  logoText: {
    color: '#F0ABFC',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 25,
  },
  eventTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(236,72,153,0.12)',
    borderColor: 'rgba(236,72,153,0.35)',
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 30,
    marginBottom: 15,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#F472B6',
    marginRight: 8,
  },
  eventTagText: {
    color: '#F9A8D4',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 38,
    letterSpacing: -0.7,
  },
  titleAccent: {
    color: '#F472B6',
  },
  subtitle: {
    color: '#B8ADC7',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 10,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.075)',
    borderColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderRadius: 23,
    padding: 22,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },
  description: {
    color: '#B8ADC7',
    fontSize: 12,
    marginTop: 6,
    marginBottom: 20,
  },
  label: {
    color: '#E9D5FF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.17)',
    borderRadius: 11,
    paddingHorizontal: 14,
    color: '#FFFFFF',
    backgroundColor: 'rgba(10,5,20,0.38)',
    marginBottom: 15,
    fontSize: 12,
  },
  passwordContainer: {
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.17)',
    borderRadius: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10,5,20,0.38)',
    marginBottom: 15,
  },
  passwordInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12,
  },
  agreement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderWidth: 1.5,
    borderColor: '#D8A4FF',
    borderRadius: 5,
    marginRight: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: '#C026D3',
    borderColor: '#C026D3',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  agreementText: {
    flex: 1,
    color: '#B8ADC7',
    fontSize: 11,
    lineHeight: 17,
  },
  error: {
    color: '#FDA4AF',
    fontSize: 12,
    marginBottom: 14,
  },
  button: {
    borderRadius: 13,
    overflow: 'hidden',
  },
  buttonGradient: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
  loginText: {
    color: '#B8ADC7',
    fontSize: 12,
  },
  loginLink: {
    color: '#F472B6',
    fontSize: 12,
    fontWeight: '800',
  },
  footer: {
    color: '#756981',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginTop: 23,
  },
});
