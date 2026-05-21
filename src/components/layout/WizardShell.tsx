import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Screen, Stack, Text, Button } from '../ui';
import { colors, spacing, radius } from '../../theme';

export interface WizardShellProps {
  step: number;
  total: number;
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  primaryLabel?: string;
  onPrimary?: () => void;
  primaryDisabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const WizardShell: React.FC<WizardShellProps> = ({
  step,
  total,
  eyebrow,
  title,
  subtitle,
  children,
  primaryLabel = 'Continue',
  onPrimary,
  primaryDisabled,
  secondaryLabel,
  onSecondary,
}) => (
  <Screen maxWidth={720}>
    <Stack gap="lg">
      <Stack gap="sm">
        <Stack direction="row" justify="space-between" align="center">
          <Text variant="smallStrong" color={colors.primary}>
            {eyebrow}
          </Text>
          <Text variant="smallStrong" color={colors.textSecondary}>
            Step {step} of {total}
          </Text>
        </Stack>
        <View style={styles.bar}>
          <View
            style={[
              styles.fill,
              { width: `${(step / total) * 100}%` },
            ]}
          />
        </View>
        <Stack gap="xs" style={{ marginTop: spacing.md }}>
          <Text variant="h1">{title}</Text>
          {subtitle ? (
            <Text variant="body" color={colors.textSecondary}>
              {subtitle}
            </Text>
          ) : null}
        </Stack>
      </Stack>

      <View>{children}</View>

      <Stack direction="row" justify="space-between" gap="md" style={{ marginTop: spacing.md }}>
        {secondaryLabel ? (
          <Button title={secondaryLabel} variant="ghost" onPress={onSecondary} />
        ) : (
          <View />
        )}
        {primaryLabel ? (
          <Button
            title={primaryLabel}
            onPress={onPrimary}
            disabled={primaryDisabled}
          />
        ) : null}
      </Stack>
    </Stack>
  </Screen>
);

const styles = StyleSheet.create({
  bar: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
});
