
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

export default function LoginScreen() {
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

      router.replace('/home' as any);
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
              <Text style={styles.eventTagText}>YOUR NEXT LIVE EXPERIENCE</Text>
            </View>

            <Text style={styles.title}>
              Mulai Petualangan{'\n'}
              <Text style={styles.titleAccent}>Konsermu.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Satu akun untuk menemukan pengalaman konser yang tidak terlupakan.
            </Text>

            <View style={styles.decorativeLine}>
              <View style={styles.linePink} />
              <View style={styles.linePurple} />
              <View style={styles.lineWhite} />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Selamat Datang!</Text>
            <Text style={styles.description}>
              Login untuk melanjutkan keseruanmu.
            </Text>

            <Text style={styles.label}>EMAIL</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>✉</Text>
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
            </View>

            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>●</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan password"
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

            {!!error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              onPress={handleLogin}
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
                  <Text style={styles.buttonText}>Masuk Sekarang</Text>
                )}
              </LinearGradient>
            </Pressable>

            <View style={styles.registerRow}>
              <Text style={styles.registerText}>Belum punya akun?</Text>
              <Pressable onPress={() => router.push('/auth/register' as any)}>
                <Text style={styles.registerLink}> Daftar sekarang</Text>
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
    paddingTop: 35,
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
    marginBottom: 30,
  },
  logoText: {
    color: '#F0ABFC',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 30,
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
    marginBottom: 17,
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
    fontSize: 35,
    fontWeight: '900',
    lineHeight: 42,
    letterSpacing: -1,
  },
  titleAccent: {
    color: '#F472B6',
  },
  subtitle: {
    color: '#B8ADC7',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 12,
    maxWidth: 310,
  },
  decorativeLine: {
    flexDirection: 'row',
    marginTop: 22,
    gap: 5,
  },
  linePink: {
    width: 45,
    height: 4,
    borderRadius: 5,
    backgroundColor: '#EC4899',
  },
  linePurple: {
    width: 25,
    height: 4,
    borderRadius: 5,
    backgroundColor: '#A855F7',
  },
  lineWhite: {
    width: 10,
    height: 4,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    opacity: 0.7,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.075)',
    borderColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderRadius: 23,
    padding: 23,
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
    marginBottom: 25,
  },
  label: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 9,
  },
  inputWrap: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.17)',
    backgroundColor: 'rgba(10,5,20,0.38)',
    marginBottom: 20,
  },
  inputIcon: {
    color: '#D8A4FF',
    fontSize: 15,
    marginRight: 11,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
  },
  error: {
    color: '#FDA4AF',
    fontSize: 12,
    marginBottom: 15,
  },
  button: {
    borderRadius: 13,
    overflow: 'hidden',
    marginTop: 2,
  },
  buttonGradient: {
    height: 53,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 23,
  },
  registerText: {
    color: '#B8ADC7',
    fontSize: 12,
  },
  registerLink: {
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
    marginTop: 25,
  },
});
