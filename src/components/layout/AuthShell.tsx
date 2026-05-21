import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, Stack, Text } from '../ui';
import { colors, spacing, radius } from '../../theme';

export interface AuthShellProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  step?: { current: number; total: number };
}

export const AuthShell: React.FC<AuthShellProps> = ({
  eyebrow,
  title,
  subtitle,
  onBack,
  children,
  footer,
  step,
}) => (
  <LinearGradient
    colors={[colors.primaryLight, colors.surfaceMuted]}
    style={{ flex: 1 }}
  >
    <Screen background="transparent" maxWidth={520}>
      <Stack gap="xl" style={{ marginTop: spacing.lg }}>
        <Stack gap="md">
          <Stack direction="row" justify="space-between" align="center">
            {onBack ? (
              <Pressable onPress={onBack} hitSlop={8} style={styles.back}>
                <Ionicons name="chevron-back" size={18} color={colors.textSecondary} />
                <Text variant="smallStrong" color={colors.textSecondary}>Back</Text>
              </Pressable>
            ) : (
              <View style={styles.logo}>
                <Text variant="bodyStrong" color="#FFF">NID</Text>
              </View>
            )}
            {step ? (
              <Text variant="smallStrong" color={colors.textSecondary}>
                Step {step.current} of {step.total}
              </Text>
            ) : null}
          </Stack>
          <Stack gap="xs">
            {eyebrow ? (
              <Text variant="smallStrong" color={colors.primary}>
                {eyebrow}
              </Text>
            ) : null}
            <Text variant="display">{title}</Text>
            {subtitle ? (
              <Text variant="body" color={colors.textSecondary}>
                {subtitle}
              </Text>
            ) : null}
          </Stack>
        </Stack>
        {children}
        {footer ? <View>{footer}</View> : null}
      </Stack>
    </Screen>
  </LinearGradient>
);

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
