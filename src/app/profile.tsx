
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProfileIdentityCard from '@/components/profile/ProfileIdentityCard';
import ProfileFormField from '@/components/profile/ProfileFormField';
import {
  ProfileMenuItem,
  ProfileSection,
} from '@/components/profile/ProfileMenu';
import { CUANTIX_UI } from '@/constants/theme';
import { useProfile } from '@/hooks/useProfile';

const C = {
  bg: CUANTIX_UI.colors.background,
  purple: CUANTIX_UI.colors.primary,
  pink: CUANTIX_UI.colors.pink,
  deep: CUANTIX_UI.colors.primaryDeep,
  text: CUANTIX_UI.colors.text,
  muted: CUANTIX_UI.colors.textMuted,
  border: CUANTIX_UI.colors.border,
  soft: CUANTIX_UI.colors.softBackground,
};

export default function ProfileScreen() {
  const profile = useProfile();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
            <Text style={styles.heading}>Profile</Text>
            <Text style={styles.subtitle}>
              Kelola akun dan aktivitas event kamu.
            </Text>
          </View>

          <LinearGradient colors={[C.purple, C.pink]} style={styles.headerIcon}>
            <Ionicons name="person" size={23} color="#FFFFFF" />
          </LinearGradient>
        </View>

        <ProfileIdentityCard
          user={profile.user}
          loading={profile.loading}
          editing={profile.editing}
          onEdit={profile.openEdit}
        />

        {profile.editing && (
          <View style={styles.editPanel}>
            <PanelHeading
              icon="person-outline"
              title="Informasi Akun"
              subtitle="Perbarui informasi profil kamu."
            />

            <ProfileFormField
              label="NAMA LENGKAP"
              icon="person-outline"
              value={profile.form.name}
              onChangeText={(v) => profile.updateForm('name', v)}
              placeholder="Nama lengkap"
            />

            <ProfileFormField
              label="EMAIL"
              icon="mail-outline"
              value={profile.form.email}
              onChangeText={(v) => profile.updateForm('email', v)}
              placeholder="Alamat email"
              keyboardType="email-address"
            />

            <ProfileFormField
              label="NOMOR TELEPON"
              icon="call-outline"
              value={profile.form.phone}
              onChangeText={(v) => profile.updateForm('phone', v)}
              placeholder="Nomor telepon"
              keyboardType="phone-pad"
            />

            <ProfileFormField
              label="TANGGAL LAHIR"
              icon="calendar-outline"
              value={profile.form.birthDate}
              onChangeText={(v) => profile.updateForm('birthDate', v)}
              placeholder="YYYY-MM-DD"
            />

            <GradientButton
              title="Simpan Profil"
              loading={profile.saving}
              icon="checkmark-circle-outline"
              onPress={profile.saveProfile}
            />

            <View style={styles.divider} />

            <PanelHeading
              icon="lock-closed-outline"
              title="Ubah Password"
              subtitle="Gunakan password baru yang aman."
            />

            <ProfileFormField
              label="PASSWORD SEKARANG"
              icon="lock-closed-outline"
              value={profile.currentPassword}
              onChangeText={profile.setCurrentPassword}
              placeholder="Password sekarang"
              secureTextEntry={!showPassword}
            />

            <ProfileFormField
              label="PASSWORD BARU"
              icon="key-outline"
              value={profile.newPassword}
              onChangeText={profile.setNewPassword}
              placeholder="Minimal 8 karakter"
              secureTextEntry={!showPassword}
            />

            <Pressable
              onPress={() => setShowPassword((v) => !v)}
              style={styles.passwordToggle}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={17}
                color={C.purple}
              />
              <Text style={styles.passwordToggleText}>
                {showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              </Text>
            </Pressable>

            <GradientButton
              title="Perbarui Password"
              loading={profile.changingPassword}
              icon="shield-checkmark-outline"
              onPress={profile.updatePassword}
            />
          </View>
        )}

        <ProfileSection title="MENU UTAMA">
          <ProfileMenuItem
            icon="heart-outline"
            title="Wishlist"
            subtitle="Event favorit yang disimpan"
            onPress={() => router.push('/wishlist' as any)}
          />
          <ProfileMenuItem
            icon="ticket-outline"
            title="Tiket Saya / Riwayat Pemesanan"
            subtitle="Lihat e-ticket dan riwayat pesanan"
            onPress={() => router.push('/tickets' as any)}
          />
          <ProfileMenuItem
            icon="notifications-outline"
            title="Notifikasi"
            subtitle="Pembaruan pembayaran dan e-ticket"
            onPress={() => router.push('/notifications' as any)}
          />
          <ProfileMenuItem
            icon="settings-outline"
            title="Pengaturan Akun"
            subtitle="Ubah informasi profil dan password"
            onPress={profile.openEdit}
          />
        </ProfileSection>

        <ProfileSection title="AKUN">
          <ProfileMenuItem
            icon="log-out-outline"
            title={profile.loggingOut ? 'Sedang logout...' : 'Logout'}
            subtitle="Keluar dari akun CuanTix"
            danger
            onPress={profile.confirmLogout}
          />
        </ProfileSection>

        <View style={styles.footer}>
          <LinearGradient colors={[C.pink, C.purple]} style={styles.footerLine} />
          <Text style={styles.footerBrand}>CUANTIX</Text>
          <Text style={styles.footerTagline}>Your Ticket, Your Moment.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PanelHeading({
  icon,
  title,
  subtitle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.panelHeading}>
      <View style={styles.panelIcon}>
        <Ionicons name={icon} size={20} color={C.purple} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.panelTitle}>{title}</Text>
        <Text style={styles.panelSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

function GradientButton({
  title,
  loading,
  icon,
  onPress,
}: {
  title: string;
  loading: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
    >
      <LinearGradient colors={[C.pink, C.purple]} style={styles.buttonGradient}>
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Text style={styles.buttonText}>{title}</Text>
            <Ionicons name={icon} size={19} color="#FFFFFF" />
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 125,
    backgroundColor: C.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  eyebrow: {
    color: C.purple,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.5,
    marginBottom: 6,
  },
  heading: {
    color: C.text,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
  subtitle: { color: C.muted, fontSize: 12, marginTop: 5 },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editPanel: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 22,
    padding: 18,
    marginTop: -12,
    marginBottom: 28,
  },
  panelHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  panelIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: C.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelTitle: { color: C.text, fontSize: 15, fontWeight: '900' },
  panelSubtitle: { color: C.muted, fontSize: 11, marginTop: 4 },
  button: { overflow: 'hidden', borderRadius: 14, marginTop: 5 },
  buttonGradient: {
    minHeight: 49,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 24,
  },
  passwordToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  passwordToggleText: {
    color: C.purple,
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 12,
  },
  footerLine: {
    width: 48,
    height: 3,
    borderRadius: 3,
    marginBottom: 15,
  },
  footerBrand: {
    color: C.deep,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 5,
  },
  footerTagline: { color: C.muted, fontSize: 11, marginTop: 7 },
});
