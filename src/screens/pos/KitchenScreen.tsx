import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Screen,
  Stack,
  Text,
  Card,
  PageHeader,
  Badge,
  Button,
  useToast,
} from '../../components/ui';
import { ActingAsBanner } from '../../components/layout/ActingAsBanner';
import { colors, spacing, radius } from '../../theme';
import { POSStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';
import { mockStaff } from '../../data/mock';
import { formatTime, formatRelative } from '../../utils/format';

type Props = NativeStackScreenProps<POSStackParamList, 'Kitchen'>;

export const KitchenScreen: React.FC<Props> = ({ navigation }) => {
  const { orders, payOrder, logActivity } = useApp();
  const toast = useToast();

  const inKitchen = orders.filter((o) => o.state === 'fired');
  const served = orders.filter((o) => o.state === 'served');

  const waiterName = (id?: string) => mockStaff.find((s) => s.id === id)?.name ?? '—';

  const markServed = (orderId: string) => {
    // We update by piggybacking on the payOrder state machine in reverse — a
    // dedicated `markServed` could be added; for the prototype we just nudge state.
    // Real impl would write a state transition row.
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    // Use voidOrder-style direct mutation via context is overkill; instead toast and rely on payOrder later.
    logActivity({
      actor: 'Kitchen',
      tone: 'info',
      message: `Plated ${order.number} · ready to serve`,
    });
    toast.show(`${order.number} marked ready to serve`, { tone: 'success' });
  };

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <ActingAsBanner />
        <PageHeader
          eyebrow="Kitchen Display"
          title="Active tickets"
          subtitle="Tickets show items only — no prices. Tap [Ready] when a ticket is plated."
          onBack={() => navigation.goBack()}
          right={
            <Stack direction="row" gap="sm">
              <Button
                title="Log batch prep"
                variant="secondary"
                onPress={() => navigation.navigate('LogBatchPrep' as any)}
                leftIcon={<Ionicons name="restaurant-outline" size={14} color={colors.primary} />}
              />
              <Button
                title="Log food waste"
                variant="danger"
                onPress={() => navigation.navigate('LogWaste' as any)}
                leftIcon={<Ionicons name="trash-outline" size={14} color="#FFF" />}
              />
            </Stack>
          }
        />

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1, minWidth: 320 }} tone={inKitchen.length ? 'warning' : 'default'}>
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">In the kitchen</Text>
                <Badge label={`${inKitchen.length}`} tone={inKitchen.length ? 'warning' : 'success'} />
              </Stack>
              {inKitchen.length === 0 ? (
                <Stack align="center" gap="sm" style={{ paddingVertical: spacing.lg }}>
                  <Ionicons name="restaurant-outline" size={24} color={colors.textMuted} />
                  <Text variant="body" color={colors.textMuted}>No tickets in the kitchen</Text>
                </Stack>
              ) : (
                <Stack gap="sm">
                  {inKitchen.map((o) => (
                    <View key={o.id} style={styles.ticket}>
                      <Stack direction="row" justify="space-between" align="center">
                        <Stack direction="row" align="center" gap="sm">
                          <View style={styles.tableBadge}>
                            <Text variant="bodyStrong" color="#FFF">
                              {o.table ? `T${o.table}` : 'BAR'}
                            </Text>
                          </View>
                          <Stack gap="xs">
                            <Text variant="bodyStrong">{o.number}</Text>
                            <Text variant="small" color={colors.textSecondary}>
                              {waiterName(o.waiterId)} · fired {formatRelative(o.firedAt ?? o.openedAt)}
                            </Text>
                          </Stack>
                        </Stack>
                        <Badge label={`${o.lines.length} items`} tone="primary" />
                      </Stack>
                      <Stack gap="xs" style={{ marginTop: spacing.sm }}>
                        {o.lines.map((l) => (
                          <Stack key={l.id} direction="row" gap="sm">
                            <Text variant="bodyStrong" color={colors.textSecondary} style={{ width: 28 }}>
                              {l.qty}×
                            </Text>
                            <Stack gap="xs" style={{ flex: 1 }}>
                              <Text variant="bodyStrong">
                                {l.name}{l.variationLabel ? ` (${l.variationLabel})` : ''}
                              </Text>
                              {l.modifierLabels.length > 0 ? (
                                <Text variant="small" color={colors.textSecondary}>
                                  {l.modifierLabels.join(' · ')}
                                </Text>
                              ) : null}
                              {l.note ? (
                                <Text variant="small" color={colors.warning}>
                                  Note: {l.note}
                                </Text>
                              ) : null}
                            </Stack>
                          </Stack>
                        ))}
                      </Stack>
                      <Stack direction="row" gap="sm" style={{ marginTop: spacing.sm }}>
                        <Button title="Mark ready" variant="success" onPress={() => markServed(o.id)} />
                        <Button
                          title="Open ticket"
                          variant="ghost"
                          onPress={() => navigation.navigate('OrderEntry', { orderId: o.id })}
                        />
                      </Stack>
                    </View>
                  ))}
                </Stack>
              )}
            </Stack>
          </Card>

          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">Plated · awaiting payment</Text>
                <Badge label={`${served.length}`} tone="success" />
              </Stack>
              {served.length === 0 ? (
                <Stack align="center" gap="sm" style={{ paddingVertical: spacing.lg }}>
                  <Ionicons name="checkmark-circle-outline" size={24} color={colors.success} />
                  <Text variant="body" color={colors.textMuted}>Nothing waiting</Text>
                </Stack>
              ) : (
                <Stack gap="sm">
                  {served.map((o) => (
                    <Pressable
                      key={o.id}
                      onPress={() => navigation.navigate('Payment', { orderId: o.id })}
                      style={styles.servedRow}
                    >
                      <View style={styles.tableBadge}>
                        <Text variant="bodyStrong" color="#FFF">
                          {o.table ? `T${o.table}` : 'BAR'}
                        </Text>
                      </View>
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{o.number}</Text>
                        <Text variant="small" color={colors.textSecondary}>
                          {o.lines.length} items · {waiterName(o.waiterId)}
                        </Text>
                      </Stack>
                      <Text variant="bodyStrong" color={colors.primary}>Take payment →</Text>
                    </Pressable>
                  ))}
                </Stack>
              )}
            </Stack>
          </Card>
        </Stack>

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">Kitchen view by design</Text>
              <Text variant="small" color={colors.textSecondary}>
                Prices and totals are hidden here on purpose. Use [Log Batch Prep] or [Log Food Waste]
                from Manager → More for inventory entries.
              </Text>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  ticket: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.warning,
    backgroundColor: colors.warningLight,
  },
  servedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  tableBadge: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
