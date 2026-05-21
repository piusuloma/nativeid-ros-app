import React from 'react';
import { View, StyleSheet, ViewStyle, ViewProps } from 'react-native';
import { colors, radius, spacing } from '../../theme';

export interface CardProps extends ViewProps {
  padding?: keyof typeof spacing;
  elevation?: 'none' | 'low' | 'medium';
  tone?: 'default' | 'danger' | 'warning' | 'success' | 'muted';
  style?: ViewStyle;
}

const toneStyles = {
  default: { bg: colors.surface, border: colors.border },
  muted: { bg: colors.surfaceMuted, border: colors.border },
  danger: { bg: colors.dangerLight, border: colors.danger },
  warning: { bg: colors.warningLight, border: colors.warning },
  success: { bg: colors.successLight, border: colors.success },
};

export const Card: React.FC<CardProps> = ({
  children,
  padding = 'md',
  elevation = 'low',
  tone = 'default',
  style,
  ...rest
}) => {
  const t = toneStyles[tone];
  return (
    <View
      {...rest}
      style={[
        styles.base,
        {
          backgroundColor: t.bg,
          borderColor: t.border,
          padding: spacing[padding],
        },
        elevation === 'low' && styles.shadowLow,
        elevation === 'medium' && styles.shadowMed,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  shadowLow: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
  },
  shadowMed: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
});
