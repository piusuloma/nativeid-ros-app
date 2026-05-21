import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Badge,
  Divider,
  useToast,
} from '../../components/ui';
import { ItemCustomizerSheet } from '../../components/layout/ItemCustomizerSheet';
import { colors, spacing, radius } from '../../theme';
import { POSStackParamList } from '../../navigation/types';
import { Recipe } from '../../data/types';
import { formatNaira, formatTime } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<POSStackParamList, 'OrderEntry'>;

type Category = 'all' | Recipe['category'];

const categories: { value: Category; label: string; icon: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap }[] = [
  { value: 'all', label: 'All', icon: 'apps-outline' },
  { value: 'mains', label: 'Mains', icon: 'restaurant-outline' },
  { value: 'sides', label: 'Sides', icon: 'leaf-outline' },
  { value: 'drinks', label: 'Drinks', icon: 'beer-outline' },
  { value: 'desserts', label: 'Desserts', icon: 'ice-cream-outline' },
];

export const OrderEntryScreen: React.FC<Props> = ({ navigation, route }) => {
  const { orderId } = route.params;
  const {
    orders,
    addToOrder,
    removeLine,
    updateLineQty,
    fireOrder,
    voidOrder,
    activeOperatorId,
    recipes,
  } = useApp();
  const toast = useToast();

  const order = orders.find((o) => o.id === orderId);
  const [cat, setCat] = useState<Category>('all');
  const [customizing, setCustomizing] = useState<Recipe | null>(null);

  const visible = useMemo(
    () => (cat === 'all' ? recipes : recipes.filter((r) => r.category === cat)),
    [cat, recipes]
  );

  if (!order) {
    return (
      <Screen maxWidth={720} centered scroll={false}>
        <Card>
          <Stack gap="md" align="center">
            <Ionicons name="alert-circle-outline" size={32} color={colors.warning} />
            <Text variant="h3">Order not found</Text>
            <Button title="Back to POS home" onPress={() => navigation.navigate('POSHome')} />
          </Stack>
        </Card>
      </Screen>
    );
  }

  const hasOptions = (r: Recipe) =>
    !!r.variationGroupId || (r.modifierGroupIds && r.modifierGroupIds.length > 0);

  const quickAdd = (recipe: Recipe) => {
    if (hasOptions(recipe)) {
      setCustomizing(recipe);
      return;
    }
    addToOrder(orderId, [
      { recipeId: recipe.id, modifierOptionIds: [], qty: 1 },
    ]);
  };

  const draftLines = order.lines.filter((l) => l.state === 'draft');
  const firedLines = order.lines.filter((l) => l.state === 'fired' || l.state === 'served');
  const hasDraft = draftLines.length > 0;
  const canFire = hasDraft;
  const canPay = order.state === 'fired' || order.state === 'served' || firedLines.length > 0;

  const onFire = () => {
    if (!canFire) return;
    fireOrder(orderId);
    toast.show(`Order ${order.number} sent to kitchen`, { tone: 'success' });
  };

  const onPay = () => {
    if (!canPay) {
      toast.show('Send the order to the kitchen first', { tone: 'warning' });
      return;
    }
    navigation.navigate('Payment', { orderId });
  };

  const onCancel = () => {
    if (firedLines.length > 0) {
      toast.show('Already fired — payment is the next step. Use Void from Manager.', { tone: 'warning' });
      return;
    }
    voidOrder(orderId, 'Cancelled before fire');
    toast.show('Order cancelled', { tone: 'info' });
    navigation.navigate('POSHome');
  };

  return (
    <Screen maxWidth={1300} background={colors.surfaceMuted}>
      <Stack gap="lg">
        <PageHeader
          eyebrow={`Order · ${order.number}`}
          title={order.table ? `Table ${order.table}` : order.channel === 'bar' ? 'Bar' : 'Take-away'}
          subtitle={`Opened ${formatTime(order.openedAt)} · ${order.state}`}
          onBack={() => navigation.navigate('POSHome')}
          right={
            <Stack direction="row" gap="sm">
              <Badge label={order.state} tone={
                order.state === 'open' ? 'primary' : order.state === 'fired' ? 'warning' : 'success'
              } dot />
              <Badge label="Ahmed · 13:02" tone="neutral" />
            </Stack>
          }
        />

        <Stack direction="row" gap="md" wrap>
          {/* Categories sidebar (collapses to a row on narrow screens) */}
          <Card style={{ minWidth: 200, flex: 0.3, padding: spacing.sm }}>
            <Stack gap="xs">
              {categories.map((c) => {
                const active = cat === c.value;
                return (
                  <Pressable
                    key={c.value}
                    onPress={() => setCat(c.value)}
                    style={[
                      styles.catRow,
                      {
                        borderColor: active ? colors.primary : 'transparent',
                        backgroundColor: active ? colors.primaryLight : 'transparent',
                      },
                    ]}
                  >
                    <Ionicons
                      name={c.icon}
                      size={18}
                      color={active ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      variant="bodyStrong"
                      color={active ? colors.primary : colors.textPrimary}
                      style={{ flex: 1 }}
                    >
                      {c.label}
                    </Text>
                    <Text variant="small" color={colors.textMuted}>
                      {c.value === 'all'
                        ? recipes.length
                        : recipes.filter((r) => r.category === c.value).length}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
          </Card>

          {/* Item grid */}
          <View style={{ flex: 1.2, minWidth: 360 }}>
            <View style={styles.menuGrid}>
              {visible.map((r) => (
                <Pressable
                  key={r.id}
                  onPress={() => quickAdd(r)}
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <Stack gap="sm" style={{ flex: 1 }}>
                    <Stack direction="row" align="center" gap="sm">
                      {r.image ? <Text variant="h3">{r.image}</Text> : null}
                      <Text variant="bodyStrong" style={{ flex: 1 }}>{r.name}</Text>
                    </Stack>
                    <Stack direction="row" align="center" gap="sm" wrap>
                      <Text variant="bodyStrong" color={colors.primary}>
                        {formatNaira(r.price)}
                      </Text>
                      {hasOptions(r) ? (
                        <Badge label="Options" tone="neutral" />
                      ) : null}
                    </Stack>
                  </Stack>
                  <View style={styles.addBtn}>
                    <Ionicons name={hasOptions(r) ? 'options' : 'add'} size={18} color="#FFF" />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Cart */}
          <Card style={{ flex: 1, minWidth: 340 }} elevation="medium">
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">Ticket</Text>
                <Badge
                  label={`${order.lines.length} item${order.lines.length === 1 ? '' : 's'}`}
                  tone="primary"
                />
              </Stack>

              {firedLines.length > 0 ? (
                <Stack gap="sm">
                  <Text variant="smallStrong" color={colors.textSecondary}>
                    Sent to kitchen
                  </Text>
                  {firedLines.map((l) => (
                    <Stack
                      key={l.id}
                      direction="row"
                      align="center"
                      gap="md"
                      style={styles.lineRow}
                    >
                      <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">
                          {l.qty} × {l.name}
                          {l.variationLabel ? ` (${l.variationLabel})` : ''}
                        </Text>
                        {l.modifierLabels.length > 0 ? (
                          <Text variant="small" color={colors.textSecondary}>
                            {l.modifierLabels.join(', ')}
                          </Text>
                        ) : null}
                      </Stack>
                      <Text variant="bodyStrong">{formatNaira(l.lineTotal)}</Text>
                    </Stack>
                  ))}
                  <Divider gap={spacing.xs} />
                </Stack>
              ) : null}

              {hasDraft ? (
                <Stack gap="sm">
                  {firedLines.length > 0 ? (
                    <Text variant="smallStrong" color={colors.warning}>
                      Round 2 · not yet fired
                    </Text>
                  ) : null}
                  {draftLines.map((l) => (
                    <Stack
                      key={l.id}
                      direction="row"
                      align="center"
                      gap="md"
                      style={styles.lineRow}
                    >
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">
                          {l.name}
                          {l.variationLabel ? ` · ${l.variationLabel}` : ''}
                        </Text>
                        {l.modifierLabels.length > 0 ? (
                          <Text variant="small" color={colors.textSecondary}>
                            {l.modifierLabels.join(', ')}
                          </Text>
                        ) : null}
                        <Text variant="small" color={colors.textMuted}>
                          {formatNaira(l.unitPrice)} each
                        </Text>
                      </Stack>
                      <Stack direction="row" align="center" gap="sm">
                        <Pressable
                          onPress={() =>
                            l.qty <= 1
                              ? removeLine(orderId, l.id)
                              : updateLineQty(orderId, l.id, l.qty - 1)
                          }
                          style={styles.step}
                        >
                          <Ionicons name="remove" size={14} color={colors.textPrimary} />
                        </Pressable>
                        <Text variant="bodyStrong" style={{ width: 22, textAlign: 'center' }}>
                          {l.qty}
                        </Text>
                        <Pressable
                          onPress={() => updateLineQty(orderId, l.id, l.qty + 1)}
                          style={styles.step}
                        >
                          <Ionicons name="add" size={14} color={colors.textPrimary} />
                        </Pressable>
                      </Stack>
                      <Text variant="bodyStrong" style={{ minWidth: 70, textAlign: 'right' }}>
                        {formatNaira(l.lineTotal)}
                      </Text>
                    </Stack>
                  ))}
                </Stack>
              ) : null}

              {order.lines.length === 0 ? (
                <Stack align="center" gap="sm" style={{ paddingVertical: spacing.lg }}>
                  <Ionicons name="receipt-outline" size={28} color={colors.textMuted} />
                  <Text variant="body" color={colors.textMuted}>Tap items to add</Text>
                </Stack>
              ) : null}

              <Divider gap={spacing.xs} />
              <Stack gap="xs">
                <Stack direction="row" justify="space-between">
                  <Text variant="body" color={colors.textSecondary}>Subtotal</Text>
                  <Text variant="bodyStrong">{formatNaira(order.subtotal)}</Text>
                </Stack>
                <Stack direction="row" justify="space-between">
                  <Text variant="body" color={colors.textSecondary}>Service (10%)</Text>
                  <Text variant="bodyStrong">{formatNaira(order.serviceCharge)}</Text>
                </Stack>
                <Stack direction="row" justify="space-between" align="center">
                  <Text variant="h3">Total</Text>
                  <Text variant="metric">{formatNaira(order.total)}</Text>
                </Stack>
              </Stack>

              <Stack gap="sm">
                {canFire ? (
                  <Button
                    title={`Send ${draftLines.length} to kitchen`}
                    size="lg"
                    fullWidth
                    onPress={onFire}
                    leftIcon={<Ionicons name="flame" size={16} color="#FFF" />}
                  />
                ) : null}
                {canPay ? (
                  <Button
                    title="Charge"
                    variant={canFire ? 'secondary' : 'primary'}
                    size="lg"
                    fullWidth
                    onPress={onPay}
                    rightIcon={<Ionicons name="arrow-forward" size={16} color={canFire ? colors.primary : '#FFF'} />}
                  />
                ) : null}
                <Stack direction="row" gap="sm" justify="space-between">
                  <Button title="Cancel order" variant="ghost" onPress={onCancel} />
                  {hasDraft ? (
                    <Button
                      title="Clear draft"
                      variant="ghost"
                      onPress={() => draftLines.forEach((l) => removeLine(orderId, l.id))}
                    />
                  ) : null}
                </Stack>
              </Stack>
            </Stack>
          </Card>
        </Stack>
      </Stack>

      <ItemCustomizerSheet
        recipe={customizing}
        onClose={() => setCustomizing(null)}
        onConfirm={(result) => {
          addToOrder(orderId, [result]);
          setCustomizing(null);
          toast.show(`Added ${result.qty}× ${customizing?.name}`, { tone: 'success' });
        }}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  menuItem: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineRow: {
    paddingVertical: spacing.xs,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  step: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
