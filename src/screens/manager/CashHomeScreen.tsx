import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Divider,
  Badge,
  StatTile,
  MathPanel,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockCashSession } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const keypad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'];

export const CashHomeScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const {
    cashSessionClosed,
    setCashSessionClosed,
    countedCash,
    setCountedCash,
    logActivity,
    orders,
  } = useApp();
  const [counted, setCounted] = useState(
    countedCash != null ? String(Math.round(countedCash)) : ''
  );

  // Derive sales from paid orders; fall back to mock baseline if we have none yet.
  const paidOrders = orders.filter((o) => o.state === 'paid');
  const derivedSales = paidOrders.reduce((s, o) => s + o.total, 0);
  const sales = derivedSales || mockCashSession.sales;
  const refunds = mockCashSession.refunds;
  const expenses = mockCashSession.expenses;
  const expected = sales - refunds - expenses;
  const numeric = parseFloat(counted) || 0;
  const variance = numeric - expected;
  const hasCount = counted.length > 0;
  const isShort = variance < 0;

  const press = (k: string) => {
    if (cashSessionClosed) return;
    if (k === '⌫') {
      setCounted((c) => c.slice(0, -1));
    } else {
      setCounted((c) => (c.length < 12 ? c + k : c));
    }
  };

  const recount = () => {
    setCounted('');
    setCountedCash(null);
    toast.show('Recount started · drawer cleared', { tone: 'info' });
  };

  const investigate = () => {
    toast.show('Investigate cash shortage — review last 3 cash orders', { tone: 'warning' });
    nav.navigate('Alerts');
  };

  const closeShift = () => {
    setCountedCash(numeric);
    setCashSessionClosed(true);
    logActivity({
      actor: 'Esther',
      tone: variance === 0 ? 'success' : isShort ? 'warning' : 'info',
      message: `Closed shift · ${variance === 0 ? 'balanced' : isShort ? 'short ' + formatNaira(Math.abs(variance)) : 'over ' + formatNaira(variance)}`,
    });
    toast.show(
      variance === 0
        ? 'Shift closed · balanced'
        : isShort
        ? `Shift closed with ${formatNaira(Math.abs(variance))} shortage`
        : `Shift closed with ${formatNaira(variance)} overage`,
      { tone: variance === 0 ? 'success' : isShort ? 'danger' : 'warning' }
    );
  };

  const reopen = () => {
    setCashSessionClosed(false);
    setCounted('');
    setCountedCash(null);
    toast.show('Shift reopened', { tone: 'info' });
  };

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Cash · End of shift"
          title="Reconciliation"
          subtitle="Enter what you counted in the drawer. We’ll do the math."
          right={
            <Badge
              label={cashSessionClosed ? 'Shift closed' : 'Dinner shift'}
              tone={cashSessionClosed ? 'success' : 'primary'}
              dot
            />
          }
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Sales"
            value={formatNaira(sales)}
            caption={`${paidOrders.length} paid orders`}
            icon="trending-up"
          />
          <StatTile
            label="Refunds"
            value={`-${formatNaira(refunds)}`}
            tone="warning"
            icon="return-up-back-outline"
          />
          <StatTile
            label="Expenses"
            value={`-${formatNaira(expenses)}`}
            icon="bag-handle-outline"
          />
          <StatTile
            label="Expected cash"
            value={formatNaira(expected)}
            tone="success"
            icon="cash-outline"
          />
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1.1, minWidth: 320 }}>
            <Stack gap="md">
              <Text variant="h3">Counted cash</Text>
              <View style={styles.countDisplay}>
                <Text variant="smallStrong" color={colors.textSecondary}>₦</Text>
                <Text
                  variant="display"
                  align="right"
                  style={{ flex: 1 }}
                  color={hasCount ? colors.textPrimary : colors.textMuted}
                >
                  {counted ? Number(counted).toLocaleString('en-NG') : '0'}
                </Text>
              </View>
              <View style={styles.keypad}>
                {keypad.map((k) => (
                  <Pressable
                    key={k}
                    onPress={() => press(k)}
                    disabled={cashSessionClosed}
                    style={({ pressed }) => [
                      styles.key,
                      pressed && !cashSessionClosed && { backgroundColor: colors.primaryLight },
                      cashSessionClosed && { opacity: 0.4 },
                    ]}
                  >
                    {k === '⌫' ? (
                      <Ionicons name="backspace-outline" size={20} color={colors.textPrimary} />
                    ) : (
                      <Text variant="h2">{k}</Text>
                    )}
                  </Pressable>
                ))}
              </View>
            </Stack>
          </Card>

          <Card
            style={{ flex: 1, minWidth: 320 }}
            tone={!hasCount ? 'muted' : variance === 0 ? 'success' : isShort ? 'danger' : 'warning'}
          >
            <Stack gap="md">
              <Text variant="h3">Settlement</Text>
              <Stack gap="sm">
                <Stack direction="row" justify="space-between">
                  <Text variant="body" color={colors.textSecondary}>Expected</Text>
                  <Text variant="bodyStrong">{formatNaira(expected)}</Text>
                </Stack>
                <Stack direction="row" justify="space-between">
                  <Text variant="body" color={colors.textSecondary}>Counted</Text>
                  <Text variant="bodyStrong">{hasCount ? formatNaira(numeric) : '—'}</Text>
                </Stack>
                <Divider gap={spacing.xs} />
                <Stack direction="row" justify="space-between">
                  <Text variant="h3">
                    {variance === 0 ? 'Balanced' : isShort ? 'Shortage' : 'Overage'}
                  </Text>
                  <Text
                    variant="metric"
                    color={
                      !hasCount
                        ? colors.textMuted
                        : variance === 0
                        ? colors.success
                        : isShort
                        ? colors.danger
                        : colors.warning
                    }
                  >
                    {hasCount
                      ? `${variance > 0 ? '+' : ''}${formatNaira(variance)}`
                      : '—'}
                  </Text>
                </Stack>
              </Stack>
              <Stack direction="row" gap="sm" justify="space-between">
                <Button title="Recount" variant="ghost" onPress={recount} disabled={cashSessionClosed} />
                <Stack direction="row" gap="sm">
                  {hasCount && variance !== 0 && !cashSessionClosed ? (
                    <Button title="Investigate" variant="danger" onPress={investigate} />
                  ) : null}
                  {cashSessionClosed ? (
                    <Button title="Reopen shift" variant="secondary" onPress={reopen} />
                  ) : (
                    <Button title="Close shift" disabled={!hasCount} onPress={closeShift} />
                  )}
                </Stack>
              </Stack>
            </Stack>
          </Card>
        </Stack>

        <MathPanel
          defaultOpen
          title="How expected cash is computed"
          rows={[
            { label: `Sales (${paidOrders.length} paid orders)`, value: formatNaira(sales), operator: '' },
            { label: 'Refunds', value: `-${formatNaira(refunds)}`, operator: '−', tone: 'muted' },
            { label: 'Expenses', value: `-${formatNaira(expenses)}`, operator: '−', tone: 'muted' },
            { label: 'Expected cash', value: formatNaira(expected), operator: '=', isResult: true },
            { label: 'Counted cash', value: hasCount ? formatNaira(numeric) : '—', operator: '', tone: 'muted' },
            {
              label: variance === 0 ? 'Balanced' : isShort ? 'Shortage' : 'Overage',
              value: hasCount ? `${variance > 0 ? '+' : ''}${formatNaira(variance)}` : '—',
              operator: '=',
              isResult: true,
              tone: !hasCount
                ? 'muted'
                : variance === 0
                ? 'success'
                : isShort
                ? 'danger'
                : 'warning',
            },
          ]}
          footnote="A shortage with no matching variance alert usually points to cash handling — review the last 3 cash orders."
        />
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  countDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 64,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  key: {
    flexBasis: '31%',
    flexGrow: 1,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
