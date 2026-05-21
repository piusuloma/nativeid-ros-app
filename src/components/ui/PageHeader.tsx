import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { Stack } from './Stack';
import { colors, spacing } from '../../theme';

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  onBack,
  right,
}) => (
  <Stack direction="row" align="flex-start" justify="space-between" gap="md">
    <Stack gap="xs" style={{ flex: 1 }}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={8} style={styles.back}>
          <Ionicons name="chevron-back" size={18} color={colors.textSecondary} />
          <Text variant="smallStrong" color={colors.textSecondary}>
            Back
          </Text>
        </Pressable>
      ) : null}
      {eyebrow ? (
        <Text variant="smallStrong" color={colors.primary}>
          {eyebrow}
        </Text>
      ) : null}
      <Text variant="h1">{title}</Text>
      {subtitle ? (
        <Text variant="body" color={colors.textSecondary}>
          {subtitle}
        </Text>
      ) : null}
    </Stack>
    {right ? <View>{right}</View> : null}
  </Stack>
);

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: spacing.xs,
  },
});
