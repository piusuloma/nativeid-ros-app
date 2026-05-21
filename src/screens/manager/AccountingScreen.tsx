import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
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
  StatTile,
  MathPanel,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients, mockCashSession } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

// VAT rate for Nigeria (the PRD says 5%; current statutory rate is 7.5%)
const VAT_RATE = 0.075;
const PAYE_RATE = 0.075; // simple estimate

export const AccountingScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { orders, events, recipes, payroll } = useApp();

  // Money in: everything paid + completed events
  const paidOrders = orders.filter((o) => o.state === 'paid');
  const orderRevenue = paidOrders.reduce((s, o) => s + o.total, 0);
  const eventRevenue = events
    .filter((e) => e.status === 'completed')
    .reduce(
      (s, e) => s + e.menu.reduce((m, l) => m + l.unitPrice * l.qty, 0),
      0
    );
  const totalRevenue = orderRevenue + eventRevenue;

  // Money it cost (rough COGS — sum order lines × recipe ingredient costs)
  const recipeCost = (recipeId: string) => {
    const r = recipes.find((x) => x.id === recipeId);
    if (!r) return 0;
    return r.ingredients.reduce((s, ing) => {
      const meta = mockIngredients.find((m) => m.id === ing.ingredientId);
      return s + (meta ? meta.costPerUnit * ing.amount : 0);
    }, 0);
  };

  const orderCogs = paidOrders.reduce(
    (s, o) =>
      s +
      o.lines.reduce((sl, l) => sl + recipeCost(l.recipeId) * l.qty, 0),
    0
  );
  const eventCogs = events
    .filter((e) => e.status === 'completed')
    .reduce(
      (s, e) => s + e.menu.reduce((m, l) => m + l.unitCost * l.qty, 0),
      0
    );
  const totalCogs = orderCogs + eventCogs;

  // Staff cost from payroll
  const staffCost = Object.values(payroll).reduce(
    (s, p) => s + p.baseSalary + p.bonuses - p.deductions,
    0
  );

  // Rough operating expenses (rent/utilities placeholder)
  const operatingExpenses = 220000;

  const grossProfit = totalRevenue - totalCogs;
  const netProfit = grossProfit - staffCost - operatingExpenses;
  const margin = totalRevenue ? (netProfit / totalRevenue) * 100 : 0;
  const marginTone = margin >= 25 ? 'success' : margin >= 10 ? 'warning' : 'danger';

  // Tax estimates
  const vatOwed = Math.round(totalRevenue * VAT_RATE);
  const payeOwed = Math.round(staffCost * PAYE_RATE);

  // Today + projection
  const today = new Date().toISOString().slice(0, 10);
  const todayRevenue = paidOrders
    .filter((o) => (o.paidAt ?? '').slice(0, 10) === today)
    .reduce((s, o) => s + o.total, 0);

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Money & taxes"
          title="The money picture"
          subtitle="How much you made, what it cost, what you owe the tax man."
          onBack={() => nav.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="What you've made"
            value={formatNaira(totalRevenue)}
            caption={`${paidOrders.length} orders · ${events.filter((e) => e.status === 'completed').length} events done`}
            icon="trending-up"
          />
          <StatTile
            label="What you kept"
            value={formatNaira(netProfit)}
            caption={`${Math.round(margin)}% of every naira stayed`}
            tone={marginTone}
            icon="cash-outline"
          />
        </Stack>

        <Stack gap="md">
          <Pressable onPress={() => nav.navigate('TaxReporting' as never)}>
            <Card>
              <Stack direction="row" align="center" gap="md">
                <View style={styles.icon}>
                  <Ionicons name="receipt-outline" size={22} color={colors.primary} />
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="h3">Tax to send to government</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    VAT 7.5% on sales · PAYE on staff pay. We'll work it out for you.
                  </Text>
                </Stack>
                <Stack align="flex-end" gap="xs">
                  <Text variant="bodyStrong" color={colors.danger}>
                    {formatNaira(vatOwed + payeOwed)}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </Stack>
              </Stack>
            </Card>
          </Pressable>

          <Pressable onPress={() => nav.navigate('CashFlow' as never)}>
            <Card>
              <Stack direction="row" align="center" gap="md">
                <View style={styles.icon}>
                  <Ionicons name="wallet-outline" size={22} color={colors.primary} />
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="h3">Where the money is</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    Today's takings, this week's trend, next month's projection.
                  </Text>
                </Stack>
                <Stack align="flex-end" gap="xs">
                  <Text variant="bodyStrong">{formatNaira(todayRevenue || mockCashSession.expected)}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </Stack>
              </Stack>
            </Card>
          </Pressable>

          <Pressable onPress={() => nav.navigate('Reports' as never)}>
            <Card>
              <Stack direction="row" align="center" gap="md">
                <View style={styles.icon}>
                  <Ionicons name="bar-chart-outline" size={22} color={colors.primary} />
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="h3">Sales reports</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    Top items, by-staff performance, by-day trend.
                  </Text>
                </Stack>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Stack>
            </Card>
          </Pressable>
        </Stack>

        <MathPanel
          defaultOpen
          title="How profit is worked out"
          rows={[
            { label: 'Money in (orders + events)', value: formatNaira(totalRevenue), operator: '' },
            { label: 'Cost of food + drinks (COGS)', value: `-${formatNaira(totalCogs)}`, operator: '−', tone: 'muted', hint: 'Sum of recipe cost × quantity sold' },
            { label: 'Gross profit', value: formatNaira(grossProfit), operator: '=', isResult: true },
            { label: 'Staff pay (this month)', value: `-${formatNaira(staffCost)}`, operator: '−', tone: 'muted' },
            { label: 'Rent / power / other', value: `-${formatNaira(operatingExpenses)}`, operator: '−', tone: 'muted' },
            { label: netProfit >= 0 ? 'Net profit' : 'Net loss', value: formatNaira(netProfit), operator: '=', isResult: true, tone: marginTone },
            { label: 'Margin', value: `${Math.round(margin)}%`, operator: '', isResult: true, tone: marginTone },
          ]}
          footnote="Healthy restaurants keep 15–25% of every naira after everything. Below 10% — review prices."
        />
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
