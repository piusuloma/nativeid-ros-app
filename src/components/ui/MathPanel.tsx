import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { Stack } from './Stack';
import { Text } from './Text';
import { Divider } from './Divider';
import { colors, spacing, radius } from '../../theme';

export interface MathRow {
  label: string;
  value: string;
  operator?: '+' | '−' | '×' | '=' | '';
  tone?: 'default' | 'success' | 'danger' | 'warning' | 'muted';
  hint?: string;
  isResult?: boolean;
}

export interface MathPanelProps {
  title?: string;
  rows: MathRow[];
  footnote?: string;
  defaultOpen?: boolean;
}

const toneColor = (t: MathRow['tone']) => {
  switch (t) {
    case 'success':
      return colors.success;
    case 'danger':
      return colors.danger;
    case 'warning':
      return colors.warning;
    case 'muted':
      return colors.textMuted;
    default:
      return colors.textPrimary;
  }
};

export const MathPanel: React.FC<MathPanelProps> = ({
  title = 'How this was calculated',
  rows,
  footnote,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card tone="muted">
      <Pressable onPress={() => setOpen((o) => !o)} hitSlop={8} style={styles.header}>
        <Stack direction="row" align="center" gap="sm" style={{ flex: 1 }}>
          <View style={styles.icon}>
            <Ionicons name="calculator-outline" size={16} color={colors.primary} />
          </View>
          <Text variant="bodyStrong">{title}</Text>
        </Stack>
        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={colors.textSecondary}
        />
      </Pressable>
      {open ? (
        <Stack gap="xs" style={{ marginTop: spacing.md }}>
          {rows.map((row, i) => {
            const isResult = row.isResult;
            return (
              <View key={`${row.label}-${i}`}>
                {isResult ? <Divider gap={spacing.xs} /> : null}
                <Stack direction="row" align="center" gap="sm">
                  <Text
                    variant={isResult ? 'bodyStrong' : 'small'}
                    color={isResult ? colors.textPrimary : colors.textSecondary}
                    style={{ width: 18 }}
                  >
                    {row.operator ?? ''}
                  </Text>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text
                      variant={isResult ? 'bodyStrong' : 'small'}
                      color={isResult ? colors.textPrimary : colors.textSecondary}
                    >
                      {row.label}
                    </Text>
                    {row.hint ? (
                      <Text variant="small" color={colors.textMuted}>
                        {row.hint}
                      </Text>
                    ) : null}
                  </Stack>
                  <Text
                    variant={isResult ? 'h3' : 'bodyStrong'}
                    color={toneColor(row.tone)}
                  >
                    {row.value}
                  </Text>
                </Stack>
              </View>
            );
          })}
          {footnote ? (
            <Text variant="small" color={colors.textMuted} style={{ marginTop: spacing.xs }}>
              {footnote}
            </Text>
          ) : null}
        </Stack>
      ) : null}
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
