import React from 'react';
import {
  Pressable,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
  PressableProps,
} from 'react-native';
import { Text } from './Text';
import { colors, spacing, radius, layout } from '../../theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const palette: Record<
  Variant,
  { bg: string; fg: string; border: string; pressed: string }
> = {
  primary: {
    bg: colors.primary,
    fg: '#FFFFFF',
    border: colors.primary,
    pressed: colors.primaryDark,
  },
  secondary: {
    bg: colors.surface,
    fg: colors.primary,
    border: colors.primary,
    pressed: colors.primaryLight,
  },
  ghost: {
    bg: 'transparent',
    fg: colors.textPrimary,
    border: 'transparent',
    pressed: colors.surfaceMuted,
  },
  danger: {
    bg: colors.danger,
    fg: '#FFFFFF',
    border: colors.danger,
    pressed: '#8B2424',
  },
  success: {
    bg: colors.success,
    fg: '#FFFFFF',
    border: colors.success,
    pressed: '#2F5709',
  },
};

const sizes: Record<Size, { h: number; px: number; fs: number }> = {
  sm: { h: 36, px: 16, fs: 12 },
  md: { h: layout.touchTarget, px: 20, fs: 14 },
  lg: { h: 56, px: 24, fs: 16 },
};

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  leftIcon,
  rightIcon,
  fullWidth,
  style,
  ...rest
}) => {
  const p = palette[variant];
  const s = sizes[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed && !isDisabled ? p.pressed : p.bg,
          borderColor: p.border,
          height: s.h,
          paddingHorizontal: s.px,
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
      {...rest}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={p.fg} />
        ) : (
          <>
            {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
            <Text
              variant="button"
              color={p.fg}
              style={{ fontSize: s.fs }}
            >
              {title}
            </Text>
            {rightIcon ? <View style={styles.icon}>{rightIcon}</View> : null}
          </>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    marginHorizontal: 2,
  },
});
