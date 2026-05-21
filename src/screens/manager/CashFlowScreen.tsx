import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  Button,
  PageHeader,
  Divider,
  StatTile,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockCashSession } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CashFlowScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { orders, payroll } = useApp();

  const today = new Date().toISOString().slice(0, 10);
  const paidOrders = orders.filter((o) => o.state === 'paid');

  const todayRevenue =
    paidOrders
      .filter((o) => (o.paidAt ?? '').slice(0, 10) === today)
      .reduce((s, o) => s + o.total, 0) || mockCashSession.sales;

  // Synthesize a 7-day trend (use deterministic seeding from base value)
  const base = todayRevenue || 450000;
  const weekly = [0.65, 0.72, 0.68, 0.91, 1.18, 1.45, 1.0].map((m) => Math.round(base * m));
  const weekTotal = weekly.reduce((s, n) => s + n, 0);
  const weekAvg = Math.round(weekTotal / 7);
  const maxWeekly = Math.max(...weekly);

  // Projection: next month at current weekly avg × 30/7
  const projectedMonthRevenue = Math.round(weekAvg * 30);
  const monthlyPayroll = Object.values(payroll).reduce(
    (s, p) => s + p.baseSalary + p.bonuses - p.deductions,
    0
  );
  const monthlyOperating = 220000;
  const projectedMonthOut = monthlyPayroll + monthlyOperating;
  const projectedMonthLeft = projectedMonthRevenue - projectedMonthOut;
  const cushion = Math.round((projectedMonthLeft / Math.max(monthlyOperating, 1)) * 30);
  const cushionTone = cushion >= 30 ? 'success' : cushion >= 14 ? 'warning' : 'danger';

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Money & taxes · Cash flow"
          title="Where the money is"
          subtitle="What you took today, how the week looks, what's coming."
          onBack={() => nav.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Today's take"
            value={formatNaira(todayRevenue)}
            caption="Cash + card + transfer"
            icon="cash-outline"
          />
          <StatTile
            label="Cushion days"
            value={`${Math.max(0, cushion)}`}
            caption={
              cushion >= 30
                ? 'Comfortable — over a month covered'
                : cushion >= 14
                ? 'OK — two weeks covered'
                : 'Tight — boost sales or cut costs'
            }
            tone={cushionTone}
            icon="shield-checkmark-outline"
          />
        </Stack>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">This week</Text>
              <Badge label={formatNaira(weekTotal)} tone="primary" />
            </Stack>
            <View style={styles.chart}>
              {weekly.map((v, i) => (
                <View key={i} style={styles.barCol}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: (v / maxWeekly) * 160,
                        backgroundColor:
                          i === weekly.length - 1 ? colors.primaryDark : colors.primary,
                      },
                    ]}
                  />
                  <Text variant="small" color={colors.textSecondary}>{dayLabels[i]}</Text>
                  <Text variant="smallStrong" color={colors.textPrimary}>
                    {Math.round(v / 1000)}k
                  </Text>
                </View>
              ))}
            </View>
            <Text variant="small" color={colors.textMuted}>
              Daily average this week: {formatNaira(weekAvg)}
            </Text>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Next month at this pace</Text>
              <Badge label="Estimate" tone="neutral" />
            </Stack>
            <Stack direction="row" justify="space-between">
              <Text variant="body" color={colors.textSecondary}>Money coming in</Text>
              <Text variant="bodyStrong">{formatNaira(projectedMonthRevenue)}</Text>
            </Stack>
            <Stack direction="row" justify="space-between">
              <Text variant="body" color={colors.textSecondary}>Staff pay</Text>
              <Text variant="bodyStrong">-{formatNaira(monthlyPayroll)}</Text>
            </Stack>
            <Stack direction="row" justify="space-between">
              <Text variant="body" color={colors.textSecondary}>Rent / power / other</Text>
              <Text variant="bodyStrong">-{formatNaira(monthlyOperating)}</Text>
            </Stack>
            <Divider gap={spacing.xs} />
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">{projectedMonthLeft >= 0 ? 'Left over' : 'Short by'}</Text>
              <Text
                variant="metric"
                color={projectedMonthLeft >= 0 ? colors.success : colors.danger}
              >
                {formatNaira(projectedMonthLeft)}
              </Text>
            </Stack>
            <Text variant="small" color={colors.textMuted}>
              If next month looks like this week, you'll {projectedMonthLeft >= 0 ? 'have this much spare' : 'be short by this much'}.
            </Text>
          </Stack>
        </Card>

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="bulb-outline" size={20} color={colors.warning} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">If money's tight…</Text>
              <Text variant="small" color={colors.textSecondary}>
                Try a Friday happy hour, push the events page, or chase the lapsed customers from Your Regulars. Small bumps add up.
              </Text>
            </Stack>
            <Button title="See regulars" size="sm" variant="ghost" onPress={() => nav.navigate('Customers' as never)} />
          </Stack>
        </Card>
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
});
