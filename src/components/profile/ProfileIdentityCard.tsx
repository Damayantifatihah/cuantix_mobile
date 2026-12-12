
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { UserProfile } from '@/types/profile';

const C = {
  purple: '#7C3AED',
  deep: '#351568',
};

function initials(name?: string) {
  if (!name) return 'CT';

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function ProfileIdentityCard({
  user,
  loading,
  editing,
  onEdit,
}: {
  user: UserProfile | null;
  loading: boolean;
  editing: boolean;
  onEdit: () => void;
}) {
  const displayName =
    user?.full_name || user?.name || user?.username || 'Pengguna CuanTix';

  const accountType =
    user?.role === 'organizer'
      ? 'Event Organizer'
      : user?.role === 'admin'
        ? 'Administrator'
        : 'Personal';

  return (
    <LinearGradient
      colors={['#6428B8', '#7C3AED', '#9329B8']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.top}>
        <View style={styles.avatarOuter}>
          <View style={styles.avatar}>
            {loading ? (
              <ActivityIndicator color={C.purple} />
            ) : (
              <Text style={styles.avatarText}>{initials(displayName)}</Text>
            )}
          </View>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={2}>
            {loading ? 'Memuat profil...' : displayName}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {user?.email || 'Email belum tersedia'}
          </Text>

          <View style={styles.pill}>
            <Ionicons name="person-circle-outline" size={13} color="#FFFFFF" />
            <Text style={styles.pillText}>{accountType}</Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <Pressable onPress={onEdit} style={styles.editButton}>
        <Ionicons
          name={editing ? 'close-outline' : 'create-outline'}
          size={18}
          color={C.deep}
        />
        <Text style={styles.editText}>
          {editing ? 'Tutup Edit Profil' : 'Edit Profil'}
        </Text>
        <Ionicons
          name={editing ? 'chevron-up' : 'arrow-forward'}
          size={17}
          color={C.deep}
        />
      </Pressable>

      <Ionicons name="ticket" size={100} color="rgba(255,255,255,0.09)" style={styles.decor} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 25,
    padding: 20,
    marginBottom: 29,
    overflow: 'hidden',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    zIndex: 1,
  },
  avatarOuter: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.25)',
    padding: 4,
  },
  avatar: {
    flex: 1,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: C.purple,
    fontSize: 26,
    fontWeight: '900',
  },
  name: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 5,
  },
  email: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginBottom: 9,
  },
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  pillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 18,
  },
  editButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    zIndex: 1,
  },
  editText: {
    color: C.deep,
    fontSize: 13,
    fontWeight: '800',
  },
  decor: {
    position: 'absolute',
    right: -12,
    top: 70,
  },
});
