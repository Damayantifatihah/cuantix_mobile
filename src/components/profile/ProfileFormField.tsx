
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, View } from 'react-native';

const C = {
  purple: '#7C3AED',
  text: '#241637',
};

type IconName = keyof typeof Ionicons.glyphMap;

export default function ProfileFormField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
}: {
  label: string;
  icon: IconName;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  secureTextEntry?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.wrapper}>
        <Ionicons name={icon} size={18} color={C.purple} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#B1A7BD"
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
          style={styles.input}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 17,
  },
  label: {
    color: C.text,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 8,
  },
  wrapper: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#DCC9F5',
    borderRadius: 12,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    color: C.text,
    fontSize: 13,
    paddingVertical: 12,
    outlineStyle: 'none',
  } as any,
});
