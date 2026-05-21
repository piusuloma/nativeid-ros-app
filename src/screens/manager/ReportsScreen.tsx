import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  SegmentedControl,
  StatTile,
  Badge,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Range = 'today' | 'week' | 'month' | 'custom';

const itemBreakdown = [
  { name: 'Beer', loss: 6000, tone: 'danger' as const },
  { name: 'Chicken', loss: 3500, tone: 'warning' as const },
  { name: 'Palm Oil', loss: 3000, tone: 'warning' as const },
  { name: 'Rice', loss: 0, tone: 'success' as const },
];

const weekly = [320, 410, 295, 510, 480, 605, 485];
const maxWeekly = Math.max(...weekly);
const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ReportsScreen: React.FC = () => {
  const toast = useToast();
  const { restaurantName } = useApp();
  const [range, setRange] = useState<Range>('week');

  const onEmail = () => toast.show(`Report emailed to esther@${restaurantName.toLowerCase().replace(/[^a-z]+/g, '')}.ng`, { tone: 'success' });
  const onPrint = () => toast.show('Printing summary report…', { tone: 'info' });
  const onShare = () => toast.show('Share link copied to clipboard', { tone: 'success' });

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Reports"
          title="Performance overview"
          subtitle="Sales, variances, and staff in one view."
          right={
            <Stack direction="row" gap="sm">
              <Button title="Email" variant="ghost" onPress={onEmail} leftIcon={<Ionicons name="mail-outline" size={14} color={colors.textPrimary} />} />
              <Button title="Print" variant="ghost" onPress={onPrint} leftIcon={<Ionicons name="print-outline" size={14} color={colors.textPrimary} />} />
              <Button title="Share" variant="secondary" onPress={onShare} leftIcon={<Ionicons name="share-outline" size={14} color={colors.primary} />} />
            </Stack>
          }
        />

        <SegmentedControl
          value={range}
          onChange={setRange}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'custom', label: 'Range' },
          ]}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Sales"
            value={formatNaira(3125000)}
            trend="up"
            trendLabel="+12% vs prior week"
            icon="trending-up"
          />
          <StatTile
            label="Variances"
            value="14"
            caption={`${formatNaira(12500)} loss`}
            tone="danger"
            icon="alert-circle-outline"
          />
          <StatTile
            label="Variance trend"
            value="↓ Improving"
            tone="success"
            caption="Down 38% MoM"
            icon="trending-down"
          />
          <StatTile
            label="Cash accuracy"
            value="99.2%"
            caption="₦4,800 overage"
            icon="cash-outline"
          />
        </Stack>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Sales by day</Text>
              <Badge label="₦K" tone="neutral" />
            </Stack>
            <View style={styles.chart}>
              {weekly.map((v, i) => (
                <View key={i} style={styles.barCol}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: (v / maxWeekly) * 160,
                        backgroundColor: i === weekly.length - 1 ? colors.primaryDark : colors.primary,
                      },
                    ]}
                  />
                  <Text variant="small" color={colors.textSecondary}>{dayLabels[i]}</Text>
                  <Text variant="smallStrong" color={colors.textPrimary}>₦{v}</Text>
                </View>
              ))}
            </View>
          </Stack>
        </Card>

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">Loss by item</Text>
                <Text variant="small" color={colors.textMuted}>This week</Text>
              </Stack>
              <Stack gap="sm">
                {itemBreakdown.map((item) => {
                  const max = Math.max(...itemBreakdown.map((i) => i.loss), 1);
                  return (
                    <Stack key={item.name} gap="xs">
                      <Stack direction="row" justify="space-between">
                        <Text variant="bodyStrong">{item.name}</Text>
                        <Text variant="bodyStrong">{formatNaira(item.loss)}</Text>
                      </Stack>
                      <View style={styles.barBg}>
                        <View
                          style={[
                            styles.barFillSmall,
                            {
                              width: `${(item.loss / max) * 100}%`,
                              backgroundColor:
                                item.tone === 'danger'
                                  ? colors.danger
                                  : item.tone === 'warning'
                                  ? colors.warning
                                  : colors.success,
                            },
                          ]}
                        />
                      </View>
                    </Stack>
                  );
                })}
              </Stack>
            </Stack>
          </Card>

          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">By staff</Text>
                <Text variant="small" color={colors.textMuted}>This week</Text>
              </Stack>
              <Stack gap="sm">
                {mockStaff
                  .filter((s) => s.variancesThisWeek > 0)
                  .sort((a, b) => b.varianceValue - a.varianceValue)
                  .slice(0, 4)
                  .map((s) => {
                    const tone =
                      s.varianceValue >= 4000 ? 'danger' : s.varianceValue >= 2000 ? 'warning' : 'success';
                    return (
                      <Stack
                        key={s.id}
                        direction="row"
                        align="center"
                        gap="md"
                        style={styles.staffRow}
                      >
                        <View style={styles.avatar}>
                          <Text variant="smallStrong" color="#FFF">
                            {s.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                          </Text>
                        </View>
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Text variant="bodyStrong">{s.name}</Text>
                          <Text variant="small" color={colors.textSecondary}>
                            {s.role} · {s.variancesThisWeek} flags
                          </Text>
                        </Stack>
                        <Badge
                          label={formatNaira(s.varianceValue)}
                          tone={tone === 'danger' ? 'danger' : tone === 'warning' ? 'warning' : 'success'}
                          dot
                        />
                      </Stack>
                    );
                  })}
              </Stack>
            </Stack>
          </Card>
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  chart: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-end',
    height: 220,
    paddingVertical: spacing.md,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  bar: {
    width: '60%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barBg: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  barFillSmall: {
    height: '100%',
    borderRadius: radius.pill,
  },
  staffRow: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
