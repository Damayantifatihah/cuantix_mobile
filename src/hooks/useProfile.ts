
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import { apiRequest } from '@/services/api';
import type { ProfileForm, UserProfile } from '@/types/profile';
import { useAuth } from '@/contexts/AuthContext';

function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.alert(`${title}\n\n${message}`);
    }
  } else {
    Alert.alert(title, message);
  }
}

export function useProfile() {
  const { logout: clearAuth } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    name: '',
    email: '',
    phone: '',
    birthDate: '',
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const loadProfile = useCallback(async () => {
    try {
      const response = await apiRequest('/api/auth/me');
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || 'Gagal mengambil profil.');
      }

      const profile =
        result?.user ?? result?.data?.user ?? result?.data ?? result;

      setUser(profile);

      setForm({
        name: profile?.full_name || profile?.name || profile?.username || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        birthDate: profile?.birth_date || '',
      });
    } catch (error: any) {
      notify(
        'Profil gagal dimuat',
        error?.message || 'Periksa koneksi server.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  function updateForm<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function openEdit() {
    setForm({
      name: user?.full_name || user?.name || user?.username || '',
      email: user?.email || '',
      phone: user?.phone || '',
      birthDate: user?.birth_date || '',
    });

    setEditing((previous) => !previous);
  }

  async function saveProfile() {
    if (!form.name.trim() || !form.email.trim()) {
      notify('Data belum lengkap', 'Nama dan email wajib diisi.');
      return;
    }

    try {
      setSaving(true);

      const response = await apiRequest('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          birth_date: form.birthDate.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || 'Profil gagal diperbarui.');
      }

      setEditing(false);

      notify(
        'Berhasil',
        result?.message || 'Profil berhasil diperbarui.',
      );

      await loadProfile();
    } catch (error: any) {
      notify(
        'Gagal menyimpan',
        error?.message || 'Terjadi kesalahan.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function updatePassword() {
    if (!currentPassword || !newPassword) {
      notify('Data belum lengkap', 'Isi kedua kolom password.');
      return;
    }

    if (newPassword.length < 8) {
      notify('Password terlalu pendek', 'Minimal 8 karakter.');
      return;
    }

    try {
      setChangingPassword(true);

      const response = await apiRequest('/api/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || 'Password gagal diperbarui.');
      }

      setCurrentPassword('');
      setNewPassword('');

      notify(
        'Berhasil',
        result?.message || 'Password sudah diperbarui.',
      );
    } catch (error: any) {
      notify(
        'Gagal mengubah password',
        error?.message || 'Terjadi kesalahan.',
      );
    } finally {
      setChangingPassword(false);
    }
  }

 async function logout() {
  if (loggingOut) return;

  setLoggingOut(true);

  try {
    const response = await apiRequest('/api/auth/logout', {
      method: 'POST',
    });

    if (!response.ok) {
      notify(
        'Logout gagal',
        'Server belum berhasil mengakhiri sesi.',
      );
      return;
    }

    clearAuth();
    router.replace('/auth/login' as any);
  } catch {
    notify(
      'Koneksi bermasalah',
      'Tidak dapat menghubungi server.',
    );
  } finally {
    setLoggingOut(false);
  }
}

  function confirmLogout() {
    void logout();
  }

  return {
    user,
    loading,
    saving,
    changingPassword,
    loggingOut,
    editing,
    form,
    currentPassword,
    newPassword,
    setCurrentPassword,
    setNewPassword,
    updateForm,
    openEdit,
    saveProfile,
    updatePassword,
    confirmLogout,
  };
}
