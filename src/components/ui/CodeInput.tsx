import React, { useRef } from 'react';
import { View, TextInput, StyleSheet, Pressable } from 'react-native';
import { Text } from './Text';
import { colors, radius, spacing } from '../../theme';

export interface CodeInputProps {
  length?: number;
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
  secure?: boolean;
}

export const CodeInput: React.FC<CodeInputProps> = ({
  length = 6,
  value,
  onChange,
  autoFocus = true,
  secure = false,
}) => {
  const ref = useRef<TextInput>(null);

  return (
    <Pressable onPress={() => ref.current?.focus()} style={styles.wrap}>
      <TextInput
        ref={ref}
        autoFocus={autoFocus}
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^0-9]/g, '').slice(0, length))}
        keyboardType="number-pad"
        secureTextEntry={secure}
        style={styles.hidden}
        maxLength={length}
      />
      {Array.from({ length }).map((_, i) => {
        const ch = value[i];
        const focused = i === value.length;
        return (
          <View
            key={i}
            style={[
              styles.cell,
              { borderColor: focused ? colors.primary : colors.border },
              ch ? styles.cellFilled : null,
            ]}
          >
            <Text variant="h1" color={colors.textPrimary}>
              {secure && ch ? '•' : ch ?? ''}
            </Text>
          </View>
        );
      })}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  hidden: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  cell: {
    width: 48,
    height: 56,
    borderWidth: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFilled: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
});
