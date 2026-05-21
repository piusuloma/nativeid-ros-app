import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  Pressable,
} from 'react-native';
import { Text } from './Text';
import { colors, radius, spacing } from '../../theme';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  hint?: string;
  error?: string;
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  size?: 'md' | 'lg';
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  leftAdornment,
  rightAdornment,
  size = 'md',
  containerStyle,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const borderColor = error
    ? colors.danger
    : focused
    ? colors.primary
    : colors.border;
  const height = size === 'lg' ? 56 : 44;

  return (
    <View style={[{ gap: spacing.xs }, containerStyle]}>
      {label ? (
        <Text variant="smallStrong" color={colors.textSecondary}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            borderColor,
            height,
            backgroundColor: rest.editable === false ? colors.surfaceMuted : colors.surface,
          },
        ]}
      >
        {leftAdornment ? <View style={styles.adornment}>{leftAdornment}</View> : null}
        <TextInput
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { fontSize: size === 'lg' ? 18 : 14 }]}
        />
        {rightAdornment ? <View style={styles.adornment}>{rightAdornment}</View> : null}
      </View>
      {error ? (
        <Text variant="small" color={colors.danger}>
          {error}
        </Text>
      ) : hint ? (
        <Text variant="small" color={colors.textMuted}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
};

export interface SelectProps {
  label?: string;
  value: string;
  placeholder?: string;
  onPress: () => void;
  hint?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  value,
  placeholder,
  onPress,
  hint,
}) => (
  <View style={{ gap: spacing.xs }}>
    {label ? (
      <Text variant="smallStrong" color={colors.textSecondary}>
        {label}
      </Text>
    ) : null}
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.field,
        {
          height: 44,
          backgroundColor: pressed ? colors.surfaceMuted : colors.surface,
          borderColor: colors.border,
          paddingHorizontal: spacing.md,
          alignItems: 'center',
        },
      ]}
    >
      <Text
        variant="body"
        color={value ? colors.textPrimary : colors.textMuted}
        style={{ flex: 1 }}
      >
        {value || placeholder}
      </Text>
      <Text variant="small" color={colors.textMuted}>▾</Text>
    </Pressable>
    {hint ? (
      <Text variant="small" color={colors.textMuted}>
        {hint}
      </Text>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  adornment: {
    paddingRight: spacing.sm,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
});
