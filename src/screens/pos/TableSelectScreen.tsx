import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen, Stack, Text, Card, PageHeader, Badge, useToast } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { POSStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';
import { formatNaira } from '../../utils/format';

type Props = NativeStackScreenProps<POSStackParamList, 'TableSelect'>;

const TABLE_COUNT = 12;

const tone = (s: 'available' | 'open' | 'fired' | 'served' | 'reserved') => {
  switch (s) {
    case 'available':
      return { bg: colors.primaryLight, border: colors.primary, fg: colors.primary, label: 'Open' };
    case 'open':
      return { bg: colors.warningLight, border: colors.warning, fg: colors.warning, label: 'Ordering' };
    case 'fired':
      return { bg: colors.dangerLight, border: colors.danger, fg: colors.danger, label: 'In kitchen' };
    case 'served':
      return { bg: colors.successLight, border: colors.success, fg: colors.success, label: 'Served · awaiting payment' };
    case 'reserved':
      return { bg: colors.warningLight, border: colors.warning, fg: colors.warning, label: 'Reserved' };
  }
};

export const TableSelectScreen: React.FC<Props> = ({ navigation }) => {
  const { getTableState, getOpenOrderForTable, startOrder, voidOrder, activeOperatorId, orders } = useApp();
  const toast = useToast();

  const newOrderForTable = (tableId: number) => {
    // If an empty open order was created upstream by POSHome, recycle it; else open new.
    const recycled = orders.find(
      (o) => o.state === 'open' && o.lines.length === 0 && o.waiterId === activeOperatorId && !o.table
    );
    if (recycled) {
      // Patch table on the existing draft
      recycled.table = tableId;
      recycled.number = `T${tableId}-${recycled.number.split('-').slice(1).join('-')}`;
      navigation.navigate('OrderEntry', { orderId: recycled.id });
    } else {
      const o = startOrder({ channel: 'waiter', table: tableId, waiterId: activeOperatorId });
      navigation.navigate('OrderEntry', { orderId: o.id });
    }
  };

  const onTablePress = (tableId: number) => {
    const state = getTableState(tableId);
    if (state === 'reserved') {
      toast.show(`Table ${tableId} reserved — confirm with host`, { tone: 'warning' });
      return;
    }
    const existing = getOpenOrderForTable(tableId);
    if (existing) {
      navigation.navigate('OrderEntry', { orderId: existing.id });
    } else {
      newOrderForTable(tableId);
    }
  };

  const bar = () => {
    const o = startOrder({ channel: 'bar', waiterId: activeOperatorId });
    navigation.navigate('OrderEntry', { orderId: o.id });
  };

  const cancel = () => {
    // Drop any empty draft that was created upstream by POSHome
    const empty = orders.find(
      (o) => o.state === 'open' && o.lines.length === 0 && o.waiterId === activeOperatorId
    );
    if (empty) voidOrder(empty.id, 'Cancelled before items');
    navigation.goBack();
  };

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Waiter mode"
          title="Pick a table"
          subtitle="Tap an open table for a new order, or any occupied table to pick up the tab."
          onBack={cancel}
        />

        <Stack direction="row" gap="md" wrap>
          {(['available', 'open', 'fired', 'served', 'reserved'] as const).map((s) => {
            const p = tone(s);
            return (
              <Stack key={s} direction="row" align="center" gap="sm">
                <View style={[styles.legend, { backgroundColor: p.bg, borderColor: p.border }]} />
                <Text variant="small">{p.label}</Text>
              </Stack>
            );
          })}
        </Stack>

        <Card>
          <Stack gap="md">
            <Text variant="h3">Floor map</Text>
            <View style={styles.grid}>
              {Array.from({ length: TABLE_COUNT }).map((_, i) => {
                const tableId = i + 1;
                const state = getTableState(tableId);
                const palette = tone(state);
                const occupied = state !== 'available';
                const order = getOpenOrderForTable(tableId);
                return (
                  <Pressable
                    key={tableId}
                    onPress={() => onTablePress(tableId)}
                    style={[
                      styles.table,
                      {
                        backgroundColor: palette.bg,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text variant="h2" color={palette.fg}>T{tableId}</Text>
                    <Badge
                      label={palette.label}
                      tone={
                        state === 'available'
                          ? 'primary'
                          : state === 'open'
                          ? 'warning'
                          : state === 'fired'
                          ? 'danger'
                          : state === 'served'
                          ? 'success'
                          : 'warning'
                      }
                    />
                    {order ? (
                      <Text variant="small" color={colors.textSecondary}>
                        {formatNaira(order.total)} · {order.lines.length} items
                      </Text>
                    ) : (
                      <Text variant="small" color={colors.textMuted}>Tap to start</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </Stack>
        </Card>

        <Card>
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="cafe-outline" size={24} color={colors.primary} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">Bar / take-away</Text>
              <Text variant="small" color={colors.textSecondary}>
                No table? Start a bar / take-away ticket.
              </Text>
            </Stack>
            <Pressable onPress={bar} style={styles.bar}>
              <Text variant="bodyStrong" color={colors.primary}>Bar order →</Text>
            </Pressable>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  legend: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  table: {
    width: 140,
    height: 124,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  bar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
});
