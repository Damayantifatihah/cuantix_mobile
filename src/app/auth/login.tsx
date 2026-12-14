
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
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/services/api';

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
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.backgroundDecoration}>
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
            <Text style={styles.logoText}>CUANTIX</Text>

            <View style={styles.eventTag}>
              <View style={styles.liveDot} />
              <Text style={styles.eventTagText}>YOUR NEXT LIVE EXPERIENCE</Text>
            </View>

            <Text style={styles.title}>
              Mulai Petualangan{' \n'}
              <Text style={styles.titleAccent}>Konsermu.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Satu akun untuk menemukan pengalaman konser yang tidak terlupakan.
            </Text>

            <View style={styles.decorativeLine}>
              <View style={styles.linePink} />
              <View style={styles.linePurple} />
              <View style={styles.lineGray} />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Selamat Datang!</Text>
            <Text style={styles.description}>
              Login untuk melanjutkan keseruanmu.
            </Text>

            <Text style={styles.label}>EMAIL</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={19} color="#8B5CF6" />
              <TextInput
                style={styles.input}
                placeholder="Masukkan email kamu"
                placeholderTextColor="#A39AAF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={19} color="#8B5CF6" />
              <TextInput
                style={styles.input}
                placeholder="Masukkan password"
                placeholderTextColor="#A39AAF"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={21}
                  color="#8B5CF6"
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
            MADE FOR MUSIC LOVERS ✦ CUANTIX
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
    backgroundColor: '#FFFFFF',
  },
 backgroundDecoration: {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  overflow: 'hidden',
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
    backgroundColor: '#FBCFE8',
    opacity: 0.55,
    top: 30,
    right: -130,
  },
  glowPurple: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 150,
    backgroundColor: '#DDD6FE',
    opacity: 0.55,
    bottom: 60,
    left: -130,
  },
  top: {
    marginBottom: 30,
  },
  logoText: {
    color: '#7C3AED',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 30,
  },
  eventTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FDF2F8',
    borderColor: '#FBCFE8',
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
    backgroundColor: '#EC4899',
    marginRight: 8,
  },
  eventTagText: {
    color: '#BE185D',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  title: {
    color: '#21152E',
    fontSize: 35,
    fontWeight: '900',
    lineHeight: 42,
    letterSpacing: -1,
  },
  titleAccent: {
    color: '#C026D3',
  },
  subtitle: {
    color: '#756B82',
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
  lineGray: {
    width: 10,
    height: 4,
    borderRadius: 5,
    backgroundColor: '#D8D0E2',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#F0EAF5',
    borderWidth: 1,
    borderRadius: 23,
    padding: 23,
    shadowColor: '#6B21A8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.07,
    shadowRadius: 20,
    elevation: 4,
  },
  heading: {
    color: '#24152F',
    fontSize: 23,
    fontWeight: '800',
  },
  description: {
    color: '#82768F',
    fontSize: 12,
    marginTop: 6,
    marginBottom: 25,
  },
  label: {
    color: '#51415F',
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
    borderColor: '#E9DFF2',
    backgroundColor: '#FCFAFE',
    marginBottom: 20,
    gap: 11,
  },
  input: {
    flex: 1,
    color: '#24152F',
    fontSize: 13,
  },
  error: {
    color: '#DC2626',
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
    color: '#82768F',
    fontSize: 12,
  },
  registerLink: {
    color: '#A21CAF',
    fontSize: 12,
    fontWeight: '800',
  },
  footer: {
    color: '#A49AAE',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginTop: 25,
  },
});
