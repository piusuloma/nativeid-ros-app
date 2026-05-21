import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { typography, colors, TypographyVariant } from '../../theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export const Text: React.FC<AppTextProps> = ({
  variant = 'body',
  color,
  align,
  style,
  children,
  ...rest
}) => {
  const baseStyle = typography[variant];
  return (
    <RNText
      {...rest}
      style={[
        baseStyle as any,
        color && { color },
        align && { textAlign: align },
        style,
      ]}
    >
      {children}
    </RNText>
  );
};

export const styles = StyleSheet.create({});
