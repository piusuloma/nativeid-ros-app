import React from 'react';
import { View, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { colors, radius, spacing } from '../../theme';

type AlertTone = 'danger' | 'warning' | 'success' | 'info';

export interface AlertBannerProps {
  tone?: AlertTone;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  style?: ViewStyle;
}

const toneMap: Record<AlertTone, { bg: string; fg: string; icon: any }> = {
  danger: { bg: colors.dangerLight, fg: colors.danger, icon: 'alert-circle' },
  warning: { bg: colors.warningLight, fg: colors.warning, icon: 'warning' },
  success: { bg: colors.successLight, fg: colors.success, icon: 'checkmark-circle' },
  info: { bg: colors.primaryLight, fg: colors.primary, icon: 'information-circle' },
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone = 'info',
  title,
  message,
  actionLabel,
  onAction,
  onDismiss,
  style,
}) => {
  const t = toneMap[tone];
  return (
    <View style={[styles.banner, { backgroundColor: t.bg, borderColor: t.fg }, style]}>
      <Ionicons name={t.icon} size={22} color={t.fg} style={{ marginTop: 2 }} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" color={t.fg}>
          {title}
        </Text>
        {message ? (
          <Text variant="body" color={colors.textPrimary}>
            {message}
          </Text>
        ) : null}
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} style={{ marginTop: spacing.xs }}>
            <Text variant="bodyStrong" color={t.fg}>
              {actionLabel} →
            </Text>
          </Pressable>
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable onPress={onDismiss} hitSlop={8}>
          <Ionicons name="close" size={20} color={t.fg} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
});
