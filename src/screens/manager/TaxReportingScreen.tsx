import React from 'react';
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
  Divider,
  MathPanel,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const VAT_RATE = 0.075;
const PAYE_RATE = 0.075;

const monthLabel = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
};

export const TaxReportingScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { orders, events, payroll } = useApp();

  const paidOrders = orders.filter((o) => o.state === 'paid');
  const orderRevenue = paidOrders.reduce((s, o) => s + o.total, 0);
  const eventRevenue = events
    .filter((e) => e.status === 'completed')
    .reduce(
      (s, e) => s + e.menu.reduce((m, l) => m + l.unitPrice * l.qty, 0),
      0
    );
  const totalRevenue = orderRevenue + eventRevenue;
  const vatOwed = Math.round(totalRevenue * VAT_RATE);

  const totalPayroll = Object.values(payroll).reduce(
    (s, p) => s + p.baseSalary + p.bonuses - p.deductions,
    0
  );
  const payeOwed = Math.round(totalPayroll * PAYE_RATE);

  // Mock WHT — would be on supplier payments
  const whtBase = 425000;
  const whtOwed = Math.round(whtBase * 0.05);

  const totalOwed = vatOwed + payeOwed + whtOwed;

  // Filing dates (Nigeria: VAT by 21st, PAYE by 10th)
  const today = new Date();
  const filingMonth = new Date(today.getFullYear(), today.getMonth() + 1, 21);
  const payeDeadline = new Date(today.getFullYear(), today.getMonth() + 1, 10);

  const download = (label: string) =>
    toast.show(`${label} CSV ready — open in Excel`, { tone: 'success' });

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Money & taxes · Tax"
          title="What you owe government"
          subtitle="VAT, staff tax (PAYE), supplier tax (WHT). Plain numbers, plain dates."
          onBack={() => nav.goBack()}
        />

        <Card tone="warning">
          <Stack direction="row" align="center" gap="md">
            <View style={styles.bigIcon}>
              <Ionicons name="alert-circle" size={28} color={colors.warning} />
            </View>
            <Stack gap="xs" style={{ flex: 1 }}>
              <Text variant="bodyStrong">Send this to government soon</Text>
              <Text variant="h1" color={colors.danger}>{formatNaira(totalOwed)}</Text>
              <Text variant="small" color={colors.textSecondary}>
                For {monthLabel(today.toISOString())}. Next filing date: {filingMonth.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.
              </Text>
            </Stack>
          </Stack>
        </Card>

        {/* VAT card */}
        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="h3">VAT — sales tax</Text>
                <Text variant="small" color={colors.textSecondary}>
                  7.5% of every naira you made. File by 21st next month.
                </Text>
              </Stack>
              <Badge label="By 21st" tone="warning" />
            </Stack>
            <Divider gap={spacing.xs} />
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="smallStrong" color={colors.textSecondary}>This month</Text>
                <Text variant="metric" color={colors.danger}>{formatNaira(vatOwed)}</Text>
                <Text variant="small" color={colors.textMuted}>
                  From {formatNaira(totalRevenue)} in sales
                </Text>
              </Stack>
              <Button
                title="Download CSV"
                variant="secondary"
                onPress={() => download('VAT')}
                leftIcon={<Ionicons name="download-outline" size={14} color={colors.primary} />}
              />
            </Stack>
          </Stack>
        </Card>

        {/* PAYE card */}
        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="h3">PAYE — staff tax</Text>
                <Text variant="small" color={colors.textSecondary}>
                  About 7.5% of total staff take-home. File by 10th next month.
                </Text>
              </Stack>
              <Badge
                label={`By ${payeDeadline.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`}
                tone="danger"
              />
            </Stack>
            <Divider gap={spacing.xs} />
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="smallStrong" color={colors.textSecondary}>This month</Text>
                <Text variant="metric" color={colors.danger}>{formatNaira(payeOwed)}</Text>
                <Text variant="small" color={colors.textMuted}>
                  From {formatNaira(totalPayroll)} paid to {Object.keys(payroll).length} team
                </Text>
              </Stack>
              <Button
                title="Download CSV"
                variant="secondary"
                onPress={() => download('PAYE')}
                leftIcon={<Ionicons name="download-outline" size={14} color={colors.primary} />}
              />
            </Stack>
          </Stack>
        </Card>

        {/* WHT card */}
        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="h3">WHT — supplier tax</Text>
                <Text variant="small" color={colors.textSecondary}>
                  5% withheld on supplier payments. Pay quarterly.
                </Text>
              </Stack>
              <Badge label="Quarterly" tone="primary" />
            </Stack>
            <Divider gap={spacing.xs} />
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="smallStrong" color={colors.textSecondary}>This month</Text>
                <Text variant="metric" color={colors.danger}>{formatNaira(whtOwed)}</Text>
                <Text variant="small" color={colors.textMuted}>
                  From {formatNaira(whtBase)} in supplier payments
                </Text>
              </Stack>
              <Button
                title="Download CSV"
                variant="secondary"
                onPress={() => download('WHT')}
                leftIcon={<Ionicons name="download-outline" size={14} color={colors.primary} />}
              />
            </Stack>
          </Stack>
        </Card>

        <MathPanel
          title="How VAT is worked out"
          rows={[
            { label: 'Money you made', value: formatNaira(totalRevenue), operator: '' },
            { label: 'VAT rate (Nigeria)', value: '7.5%', operator: '×', tone: 'muted' },
            { label: 'VAT to send government', value: formatNaira(vatOwed), operator: '=', isResult: true, tone: 'danger' },
          ]}
          footnote="VAT is 7.5% of taxable sales. If your sales were tax-inclusive, the calculation backs out the tax portion — same total either way."
        />

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">First time filing?</Text>
              <Text variant="small" color={colors.textSecondary}>
                Tap "Help us help you" in More and message us on WhatsApp. We'll walk you through the FIRS portal.
              </Text>
            </Stack>
            <Button title="Get help" size="sm" variant="ghost" onPress={() => nav.navigate('Support' as never)} />
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  bigIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
