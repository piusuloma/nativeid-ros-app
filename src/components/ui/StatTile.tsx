import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { Text } from './Text';
import { Badge } from './Badge';
import { Stack } from './Stack';
import { colors, spacing } from '../../theme';

type Trend = 'up' | 'down' | 'flat';
type Tone = 'default' | 'danger' | 'warning' | 'success' | 'muted';

export interface StatTileProps {
  label: string;
  value: string;
  caption?: string;
  trend?: Trend;
  trendLabel?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: Tone;
  badge?: { label: string; tone: 'danger' | 'warning' | 'success' | 'primary' };
}

const trendColor = (trend?: Trend, positiveDirection: 'up' | 'down' = 'down') => {
  if (!trend || trend === 'flat') return colors.textSecondary;
  const isPositive = trend === positiveDirection;
  return isPositive ? colors.success : colors.danger;
};

export const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  caption,
  trend,
  trendLabel,
  icon,
  tone = 'default',
  badge,
}) => {
  return (
    <Card tone={tone} style={{ flex: 1, minWidth: 180 }}>
      <Stack gap="sm">
        <Stack direction="row" justify="space-between" align="center">
          <Text variant="smallStrong" color={colors.textSecondary}>
            {label}
          </Text>
          {icon ? (
            <Ionicons name={icon} size={18} color={colors.textSecondary} />
          ) : null}
        </Stack>
        <Text variant="metric">{value}</Text>
        <Stack direction="row" align="center" gap="sm">
          {badge ? <Badge label={badge.label} tone={badge.tone} dot /> : null}
          {trendLabel ? (
            <Stack direction="row" align="center" gap="xs">
              <Ionicons
                name={trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'remove'}
                size={14}
                color={trendColor(trend)}
              />
              <Text variant="small" color={trendColor(trend)}>
                {trendLabel}
              </Text>
            </Stack>
          ) : null}
          {caption ? (
            <Text variant="small" color={colors.textMuted}>
              {caption}
            </Text>
          ) : null}
        </Stack>
      </Stack>
    </Card>
  );
};
