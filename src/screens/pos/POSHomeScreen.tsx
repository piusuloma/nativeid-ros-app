import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { Screen, Stack, Text, Card, Badge, Button, StatTile } from '../../components/ui';
import { ActingAsBanner } from '../../components/layout/ActingAsBanner';
import { colors, spacing, radius } from '../../theme';
import { POSStackParamList } from '../../navigation/types';
import { formatNaira, formatTime } from '../../utils/format';
import { useApp } from '../../data/AppContext';
import { mockStaff } from '../../data/mock';

type Props = NativeStackScreenProps<POSStackParamList, 'POSHome'>;

export const POSHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { signOut, orders, restaurantName, activeOperatorId, startOrder, actingAs } = useApp();
  const operator = mockStaff.find((s) => s.id === activeOperatorId) ?? mockStaff[1];
  const role = actingAs?.role ?? operator.role;

  const isWaiter = role === 'waiter';
  const isBartender = role === 'bartender';
  const isCashier = role === 'cashier';

  const primaryAction = isWaiter
    ? { label: 'New order at table', icon: 'walk-outline' as const, onPress: () => navigation.navigate('TableSelect') }
    : isBartender
    ? {
        label: 'New bar order',
        icon: 'beer-outline' as const,
        onPress: () => {
          const o = startOrder({ channel: 'bar', waiterId: activeOperatorId });
          navigation.navigate('OrderEntry', { orderId: o.id });
        },
      }
    : { label: 'New order', icon: 'add' as const, onPress: () => {
        const o = startOrder({ channel: 'waiter', waiterId: activeOperatorId });
        navigation.navigate('OrderMode', { orderId: o.id });
      } };

  const roleHeader = isWaiter
    ? 'Waiter floor'
    : isBartender
    ? 'Bar speed-bar'
    : isCashier
    ? 'Cashier checkout'
    : 'POS';

  const roleSubcopy = isWaiter
    ? 'Open a table to take an order. Cashier picks up payment when the table is done.'
    : isBartender
    ? 'Drinks-first speed bar. No table needed — every order is a bar tab.'
    : isCashier
    ? 'Take orders or pick up a served tab to charge the bill.'
    : 'Take orders, hand off to kitchen, charge when ready.';

  const myOpen = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.waiterId === activeOperatorId &&
          (o.state === 'open' || o.state === 'fired' || o.state === 'served')
      ),
    [orders, activeOperatorId]
  );

  const allOpen = useMemo(
    () => orders.filter((o) => o.state === 'open' || o.state === 'fired' || o.state === 'served'),
    [orders]
  );

  const myPaidToday = useMemo(
    () => orders.filter((o) => o.waiterId === activeOperatorId && o.state === 'paid'),
    [orders, activeOperatorId]
  );

  const mySales = myPaidToday.reduce((s, o) => s + o.total, 0);
  const avgTicket = myPaidToday.length > 0 ? mySales / myPaidToday.length : 0;

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <ActingAsBanner />
        <Stack direction="row" justify="space-between" align="center" wrap>
          <Stack direction="row" align="center" gap="md">
            <View style={styles.avatar}>
              <Text variant="bodyStrong" color="#FFF">
                {operator.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </Text>
            </View>
            <Stack gap="xs">
              <Text variant="h1">{operator.name}</Text>
              <Text variant="small" color={colors.textSecondary}>
                {roleHeader} · {role[0].toUpperCase() + role.slice(1)} · {restaurantName || 'POS terminal'}
              </Text>
            </Stack>
          </Stack>
          <Stack direction="row" gap="sm">
            <Badge label="Online" tone="success" dot />
            <Badge label={`Synced ${formatTime(new Date().toISOString())}`} tone="primary" />
            <Pressable
              onPress={() => {
                signOut();
                navigation.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'Auth' as never, state: { routes: [{ name: 'Splash' }] } } as never],
                  })
                );
              }}
              style={styles.signOut}
            >
              <Ionicons name="log-out-outline" size={18} color={colors.textSecondary} />
              <Text variant="bodyStrong" color={colors.textSecondary}>Clock out</Text>
            </Pressable>
          </Stack>
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <StatTile label="My open tabs" value={String(myOpen.length)} caption="Tap a tab below to pick up" icon="receipt-outline" />
          <StatTile label="My sales today" value={formatNaira(mySales)} icon="trending-up" />
          <StatTile label="My paid orders" value={String(myPaidToday.length)} caption={`Avg ${formatNaira(Math.round(avgTicket))}`} icon="pricetag-outline" />
          <StatTile
            label="Floor tabs"
            value={String(allOpen.length)}
            caption="All servers, all tables"
            icon="people-outline"
          />
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1.2, minWidth: 360 }} elevation="medium">
            <Stack gap="md">
              <Stack gap="xs">
                <Text variant="h3">Start a new order</Text>
                <Text variant="small" color={colors.textSecondary}>{roleSubcopy}</Text>
              </Stack>
              <Button
                title={primaryAction.label}
                size="lg"
                fullWidth
                leftIcon={<Ionicons name={primaryAction.icon} size={18} color="#FFF" />}
                onPress={primaryAction.onPress}
              />
              <Stack direction="row" gap="sm">
                <Button
                  title="Open tabs"
                  variant="secondary"
                  fullWidth
                  onPress={() => navigation.navigate('Tabs')}
                  leftIcon={<Ionicons name="layers-outline" size={14} color={colors.primary} />}
                />
                {!isCashier ? null : (
                  <Button
                    title="Kitchen view"
                    variant="secondary"
                    fullWidth
                    onPress={() => navigation.navigate('Kitchen')}
                    leftIcon={<Ionicons name="flame-outline" size={14} color={colors.primary} />}
                  />
                )}
              </Stack>
            </Stack>
          </Card>

          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">My open tabs</Text>
                <Badge label={`${myOpen.length}`} tone={myOpen.length === 0 ? 'success' : 'warning'} />
              </Stack>
              {myOpen.length === 0 ? (
                <Stack align="center" gap="sm" style={{ paddingVertical: spacing.lg }}>
                  <Ionicons name="checkmark-done" size={24} color={colors.success} />
                  <Text variant="body" color={colors.textMuted}>
                    No open tabs. Start a new order to begin.
                  </Text>
                </Stack>
              ) : (
                <Stack gap="sm">
                  {myOpen.slice(0, 4).map((o) => (
                    <Pressable
                      key={o.id}
                      onPress={() => navigation.navigate('OrderEntry', { orderId: o.id })}
                      style={({ pressed }) => [
                        styles.orderRow,
                        pressed && { backgroundColor: colors.surfaceMuted },
                      ]}
                    >
                      <View style={styles.tableBadge}>
                        <Text variant="bodyStrong" color="#FFF">
                          {o.table ? `T${o.table}` : 'BAR'}
                        </Text>
                      </View>
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{o.number}</Text>
                        <Text variant="small" color={colors.textSecondary}>
                          {o.lines.length} items · {formatTime(o.openedAt)} · {o.state}
                        </Text>
                      </Stack>
                      <Stack align="flex-end" gap="xs">
                        <Text variant="bodyStrong">{formatNaira(o.total)}</Text>
                        <Badge
                          label={o.state}
                          tone={o.state === 'fired' ? 'warning' : o.state === 'served' ? 'success' : 'primary'}
                        />
                      </Stack>
                    </Pressable>
                  ))}
                  {myOpen.length > 4 ? (
                    <Pressable
                      onPress={() => navigation.navigate('Tabs')}
                      style={{ alignSelf: 'flex-end', padding: spacing.sm }}
                    >
                      <Text variant="bodyStrong" color={colors.primary}>
                        See all {myOpen.length} →
                      </Text>
                    </Pressable>
                  ) : null}
                </Stack>
              )}
            </Stack>
          </Card>
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  orderRow: {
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
