import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { CUANTIX_UI } from '@/constants/theme';
import { useDeadlineTimer } from '@/hooks/useDeadlineTimer';

const { colors, gradients, radius, shadow } = CUANTIX_UI;

export function PrimaryGradientButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.primaryWrap,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      <LinearGradient
        colors={gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.primaryGradient}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <View style={styles.btnContent}>
            <Text style={styles.primaryText}>{title}</Text>
            {icon ? <Ionicons name={icon} size={18} color="#FFFFFF" /> : null}
          </View>
        )}
      </LinearGradient>
    </Pressable>
  );
}

export function SecondaryOutlineButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.secondaryBtn,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <View style={styles.btnContent}>
          {icon ? <Ionicons name={icon} size={18} color={colors.primary} /> : null}
          <Text style={styles.secondaryText}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  rightSlot,
  style,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionRow, style]}>
      <View style={styles.sectionTextWrap}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {rightSlot}
    </View>
  );
}

export function StatusPill({
  label,
  tone = 'purple',
}: {
  label: string;
  tone?: 'purple' | 'pink' | 'success' | 'warning' | 'danger' | 'neutral';
}) {
  const palette = {
    purple: { bg: colors.primarySoft, text: colors.primary, border: '#E4D7FD' },
    pink: { bg: colors.pinkSoft, text: colors.pink, border: colors.pinkBorder },
    success: { bg: colors.successSoft, text: colors.success, border: '#A7F3D0' },
    warning: { bg: colors.warningSoft, text: colors.warning, border: '#FDE68A' },
    danger: { bg: colors.dangerSoft, text: colors.danger, border: '#FECACA' },
    neutral: { bg: colors.softBackground, text: colors.textMuted, border: colors.border },
  }[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

export function StateFeedbackCard({
  mode,
  title,
  message,
  actionLabel,
  onAction,
}: {
  mode: 'loading' | 'empty' | 'error';
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const iconName: keyof typeof Ionicons.glyphMap =
    mode === 'error' ? 'alert-circle-outline' : 'musical-notes-outline';

  return (
    <View style={styles.stateBox}>
      {mode === 'loading' ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <View
          style={[
            styles.stateIcon,
            mode === 'error' && { backgroundColor: colors.dangerSoft },
          ]}
        >
          <Ionicons
            name={iconName}
            size={24}
            color={mode === 'error' ? colors.danger : colors.primary}
          />
        </View>
      )}
      {title ? <Text style={styles.stateTitle}>{title}</Text> : null}
      <Text style={styles.stateMessage}>{message}</Text>
      {actionLabel && onAction ? (
        <PrimaryGradientButton
          title={actionLabel}
          onPress={onAction}
          style={styles.stateAction}
        />
      ) : null}
    </View>
  );
}

export function PaymentTimerBanner({
  expiresAt,
  label = 'Sisa waktu pemesanan',
}: {
  expiresAt?: string | null;
  label?: string;
}) {
  const { formatted, expired } = useDeadlineTimer(expiresAt);

  if (!expiresAt) return null;

  return (
    <View
      style={[
        styles.timerBanner,
        expired && styles.timerBannerExpired,
      ]}
    >
      <View style={styles.timerLeft}>
        <Ionicons
          name={expired ? 'alert-circle-outline' : 'time-outline'}
          size={17}
          color={expired ? colors.danger : colors.primary}
        />
        <Text
          style={[
            styles.timerLabel,
            expired && { color: colors.danger },
          ]}
        >
          {expired ? 'Waktu pemesanan habis' : label}
        </Text>
      </View>
      <Text
        style={[
          styles.timerValue,
          expired && { color: colors.danger },
        ]}
      >
        {expired ? '00:00' : formatted}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryWrap: {
    borderRadius: radius.md,
    overflow: 'hidden',
    ...shadow,
  },
  primaryGradient: {
    minHeight: 50,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  secondaryBtn: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.background,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.48,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTextWrap: {
    flex: 1,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  stateBox: {
    backgroundColor: colors.softBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stateIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  stateMessage: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  stateAction: {
    marginTop: 8,
    minWidth: 150,
  },
  timerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: '#E4D7FD',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  timerBannerExpired: {
    backgroundColor: colors.dangerSoft,
    borderColor: '#FECACA',
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  timerLabel: {
    color: colors.primaryDeep,
    fontSize: 12,
    fontWeight: '700',
  },
  timerValue: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
});
