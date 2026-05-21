import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Badge,
  Divider,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { POSStackParamList } from '../../navigation/types';
import { formatNaira, formatTime } from '../../utils/format';
import { useApp } from '../../data/AppContext';
import { Order } from '../../data/types';

type Props = NativeStackScreenProps<POSStackParamList, 'Payment'>;
type Method = NonNullable<Order['paymentMethod']>;

const methods: { value: Method; label: string; icon: keyof typeof Ionicons.glyphMap; sub: string }[] = [
  { value: 'cash', label: 'Cash', icon: 'cash-outline', sub: 'Naira notes' },
  { value: 'card', label: 'Card', icon: 'card-outline', sub: 'Verve / Visa / Mastercard' },
  { value: 'mpesa', label: 'M-Pesa', icon: 'phone-portrait-outline', sub: 'Mobile money' },
  { value: 'transfer', label: 'Transfer', icon: 'swap-horizontal-outline', sub: 'Bank transfer' },
];

const quickAdds = [200, 500, 1000, 2000];

export const PaymentScreen: React.FC<Props> = ({ navigation, route }) => {
  const { orderId } = route.params;
  const { orders, payOrder } = useApp();
  const order = orders.find((o) => o.id === orderId);

  const [method, setMethod] = useState<Method>('cash');
  const [given, setGiven] = useState('');

  if (!order) {
    return (
      <Screen maxWidth={640} centered scroll={false}>
        <Card>
          <Stack gap="md" align="center">
            <Ionicons name="alert-circle-outline" size={32} color={colors.warning} />
            <Text variant="h3">Order not found</Text>
            <Button title="POS home" onPress={() => navigation.navigate('POSHome')} />
          </Stack>
        </Card>
      </Screen>
    );
  }

  const total = order.total;
  const givenNum = parseFloat(given) || 0;
  const change = givenNum - total;
  const canConfirm = method !== 'cash' || givenNum >= total;
  const isPaid = order.state === 'paid';

  const reset = () =>
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'POSHome' }] }));

  const confirm = () => {
    payOrder(orderId, {
      method,
      cashGiven: method === 'cash' ? givenNum : undefined,
    });
  };

  const keypad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'];

  if (isPaid) {
    return (
      <Screen maxWidth={640} centered scroll={false}>
        <Card elevation="medium" style={{ width: '100%' }}>
          <Stack gap="lg" align="center" style={{ padding: spacing.md }}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={36} color="#FFF" />
            </View>
            <Text variant="h1" align="center">Payment complete</Text>
            <Text variant="body" align="center" color={colors.textSecondary}>
              {order.table ? `Table ${order.table}` : 'Bar / take-away'} · {order.number} paid {formatNaira(total)} via {order.paymentMethod}.
            </Text>
            <Stack gap="sm" style={{ alignSelf: 'stretch' }}>
              <Stack direction="row" justify="space-between">
                <Text variant="body" color={colors.textSecondary}>Items</Text>
                <Text variant="bodyStrong">{order.lines.length}</Text>
              </Stack>
              <Stack direction="row" justify="space-between">
                <Text variant="body" color={colors.textSecondary}>Subtotal</Text>
                <Text variant="bodyStrong">{formatNaira(order.subtotal)}</Text>
              </Stack>
              <Stack direction="row" justify="space-between">
                <Text variant="body" color={colors.textSecondary}>Service</Text>
                <Text variant="bodyStrong">{formatNaira(order.serviceCharge)}</Text>
              </Stack>
              <Divider gap={spacing.xs} />
              <Stack direction="row" justify="space-between">
                <Text variant="bodyStrong">Total</Text>
                <Text variant="bodyStrong">{formatNaira(order.total)}</Text>
              </Stack>
              {order.paymentMethod === 'cash' && order.cashGiven ? (
                <>
                  <Stack direction="row" justify="space-between">
                    <Text variant="body" color={colors.textSecondary}>Given</Text>
                    <Text variant="bodyStrong">{formatNaira(order.cashGiven)}</Text>
                  </Stack>
                  <Stack direction="row" justify="space-between">
                    <Text variant="body" color={colors.textSecondary}>Change</Text>
                    <Text variant="bodyStrong" color={colors.success}>
                      {formatNaira(Math.max(0, order.cashGiven - order.total))}
                    </Text>
                  </Stack>
                </>
              ) : null}
              <Stack direction="row" justify="space-between">
                <Text variant="body" color={colors.textSecondary}>Inventory</Text>
                <Text variant="bodyStrong" color={colors.success}>Auto-deducted ✓</Text>
              </Stack>
            </Stack>
            <Stack direction="row" gap="sm" style={{ alignSelf: 'stretch' }}>
              <Button
                title="Print receipt"
                variant="secondary"
                fullWidth
                leftIcon={<Ionicons name="print-outline" size={14} color={colors.primary} />}
              />
              <Button title="New order" fullWidth onPress={reset} />
            </Stack>
          </Stack>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow={`Payment · ${order.number}`}
          title={`Charge ${formatNaira(total)}`}
          subtitle={`${order.lines.length} items · opened ${formatTime(order.openedAt)} · ${order.state}`}
          onBack={() => navigation.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <Stack gap="md" style={{ flex: 1.1, minWidth: 320 }}>
            {methods.map((m) => {
              const active = method === m.value;
              return (
                <Pressable
                  key={m.value}
                  onPress={() => setMethod(m.value)}
                  style={({ pressed }) => [
                    styles.method,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primaryLight : colors.surface,
                    },
                    pressed && !active && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <View style={[styles.methodIcon, { backgroundColor: active ? colors.primary : colors.primaryLight }]}>
                    <Ionicons name={m.icon} size={20} color={active ? '#FFF' : colors.primary} />
                  </View>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {m.label}
                    </Text>
                    <Text variant="small" color={colors.textSecondary}>{m.sub}</Text>
                  </Stack>
                  {active ? <Ionicons name="checkmark-circle" size={20} color={colors.primary} /> : null}
                </Pressable>
              );
            })}
          </Stack>

          <Card style={{ flex: 1.3, minWidth: 360 }} elevation="medium">
            <Stack gap="md">
              <Text variant="h3">
                {method === 'cash' ? 'Amount given' : `${methods.find((m) => m.value === method)?.label} ready`}
              </Text>

              {method === 'cash' ? (
                <>
                  <View style={styles.display}>
                    <Text variant="smallStrong" color={colors.textSecondary}>₦</Text>
                    <Text variant="display" align="right" style={{ flex: 1 }}>
                      {given ? Number(given).toLocaleString('en-NG') : '0'}
                    </Text>
                  </View>
                  <Stack direction="row" gap="sm" wrap>
                    {quickAdds.map((q) => (
                      <Pressable
                        key={q}
                        onPress={() => setGiven((g) => String((parseFloat(g) || 0) + q))}
                        style={styles.quick}
                      >
                        <Text variant="bodyStrong">+₦{q}</Text>
                      </Pressable>
                    ))}
                    <Pressable
                      onPress={() => setGiven(String(total))}
                      style={[styles.quick, { borderColor: colors.primary }]}
                    >
                      <Text variant="bodyStrong" color={colors.primary}>Exact</Text>
                    </Pressable>
                  </Stack>
                  <View style={styles.keypad}>
                    {keypad.map((k) => (
                      <Pressable
                        key={k}
                        onPress={() => {
                          if (k === '⌫') setGiven((g) => g.slice(0, -1));
                          else setGiven((g) => g + k);
                        }}
                        style={({ pressed }) => [
                          styles.key,
                          pressed && { backgroundColor: colors.primaryLight },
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
                </>
              ) : (
                <Card tone="muted">
                  <Stack gap="sm" align="center">
                    <Ionicons name="qr-code-outline" size={64} color={colors.primary} />
                    <Text variant="bodyStrong">
                      Customer scans to pay {formatNaira(total)}
                    </Text>
                    <Text variant="small" color={colors.textSecondary} align="center">
                      Waiting for confirmation. Receipt prints automatically once funds clear.
                    </Text>
                  </Stack>
                </Card>
              )}

              <Divider gap={spacing.xs} />
              <Stack direction="row" justify="space-between">
                <Text variant="body" color={colors.textSecondary}>Total due</Text>
                <Text variant="bodyStrong">{formatNaira(total)}</Text>
              </Stack>
              {method === 'cash' ? (
                <Stack direction="row" justify="space-between" align="center">
                  <Text variant="h3">Change</Text>
                  <Text variant="metric" color={change < 0 ? colors.textMuted : colors.success}>
                    {givenNum > 0 && change >= 0 ? formatNaira(change) : '—'}
                  </Text>
                </Stack>
              ) : null}
              <Button
                title="Confirm payment"
                size="lg"
                fullWidth
                disabled={!canConfirm}
                onPress={confirm}
              />
            </Stack>
          </Card>
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  methodIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  display: {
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
  quick: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  key: {
    flexBasis: '31%',
    flexGrow: 1,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
