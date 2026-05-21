import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, CommonActions } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  Button,
  StatTile,
  AlertBanner,
  Divider,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockLocations } from '../../data/mock';
import { Location } from '../../data/types';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const statusTone = (s: Location['status']) =>
  s === 'danger' ? 'danger' : s === 'warning' ? 'warning' : 'success';

const statusLabel = (s: Location['status']) =>
  s === 'danger' ? 'Action needed' : s === 'warning' ? 'Watch' : 'Healthy';

export const MultiDashboardScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { signOut, transfers, profile, onboardingLocations } = useApp();
  const firstName = profile.fullName.split(' ')[0] || 'there';
  const locationCount = onboardingLocations.length > 0 ? onboardingLocations.length : mockLocations.length;
  const totals = mockLocations.reduce(
    (acc, l) => ({
      sales: acc.sales + l.sales,
      cash: acc.cash + l.cash,
      variances: acc.variances + l.variances,
      varianceValue: acc.varianceValue + l.varianceValue,
    }),
    { sales: 0, cash: 0, variances: 0, varianceValue: 0 }
  );

  const pendingTransfer = transfers.find((t) => t.status === 'disputed');

  return (
    <Screen maxWidth={1280}>
      <Stack gap="lg">
        <Stack direction="row" justify="space-between" align="center" wrap>
          <Stack gap="xs">
            <Text variant="smallStrong" color={colors.primary}>
              Today · 15 May 2026
            </Text>
            <Text variant="h1">Multi-Location overview</Text>
            <Text variant="body" color={colors.textSecondary}>
              Welcome back, {firstName}. Across {locationCount} locations: {mockLocations.length} active, {pendingTransfer ? '1 transfer needs attention' : 'all transfers clear'}.
            </Text>
          </Stack>
          <Stack direction="row" gap="sm" align="center">
            <Badge label="Strong Room synced" tone="primary" />
            <Button
              title="Sign out"
              variant="ghost"
              onPress={() => {
                signOut();
                nav.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'Auth' as never, state: { routes: [{ name: 'Splash' }] } } as never],
                  })
                );
              }}
              leftIcon={<Ionicons name="log-out-outline" size={16} color={colors.textSecondary} />}
            />
          </Stack>
        </Stack>

        {pendingTransfer ? (
          <AlertBanner
            tone="warning"
            title={`${pendingTransfer.from} → ${pendingTransfer.to}: ${pendingTransfer.item} discrepancy`}
            message={`Sent ${pendingTransfer.sentQty}${pendingTransfer.unit}, received ${pendingTransfer.receivedQty}${pendingTransfer.unit}. ${pendingTransfer.sentQty - (pendingTransfer.receivedQty ?? 0)}${pendingTransfer.unit} missing.`}
            actionLabel="Open transfer"
            onAction={() => nav.navigate('Transfers')}
          />
        ) : null}

        <Stack direction="row" gap="md" wrap>
          <StatTile label="Combined sales" value={formatNaira(totals.sales)} icon="trending-up" trend="up" trendLabel="+9% vs yesterday" />
          <StatTile label="Cash on hand" value={formatNaira(totals.cash)} caption={`${formatNaira(totals.sales - totals.cash)} settled`} icon="cash-outline" />
          <StatTile
            label="Open variances"
            value={String(totals.variances)}
            caption={`${formatNaira(totals.varianceValue)} flagged`}
            tone={totals.variances > 0 ? 'danger' : 'success'}
            icon="alert-circle-outline"
          />
          <StatTile label="Locations live" value={`${mockLocations.length}/${mockLocations.length}`} caption="All online" tone="success" icon="cloud-done-outline" />
        </Stack>

        <Stack gap="md">
          <Stack direction="row" justify="space-between" align="center">
            <Text variant="h2">Locations</Text>
            <Pressable onPress={() => nav.navigate('Locations')}>
              <Text variant="bodyStrong" color={colors.primary}>All locations →</Text>
            </Pressable>
          </Stack>
          <View style={styles.locGrid}>
            {mockLocations.map((loc) => (
              <Pressable
                key={loc.id}
                onPress={() => nav.navigate('LocationDetail', { locationId: loc.id })}
                style={({ pressed }) => [{ flex: 1, minWidth: 280 }, pressed && { opacity: 0.95 }]}
              >
                <Card elevation="low" tone={loc.status === 'danger' ? 'danger' : loc.status === 'warning' ? 'warning' : 'default'}>
                  <Stack gap="md">
                    <Stack direction="row" justify="space-between" align="center">
                      <Stack gap="xs">
                        <Text variant="h2">{loc.name}</Text>
                        <Text variant="small" color={colors.textSecondary}>
                          Manager · {loc.manager}
                        </Text>
                      </Stack>
                      <Badge label={statusLabel(loc.status)} tone={statusTone(loc.status)} dot />
                    </Stack>
                    <Stack gap="xs">
                      <Stack direction="row" justify="space-between">
                        <Text variant="small" color={colors.textSecondary}>Sales</Text>
                        <Text variant="bodyStrong">{formatNaira(loc.sales)}</Text>
                      </Stack>
                      <Stack direction="row" justify="space-between">
                        <Text variant="small" color={colors.textSecondary}>Cash</Text>
                        <Text variant="bodyStrong">{formatNaira(loc.cash)}</Text>
                      </Stack>
                      <Stack direction="row" justify="space-between">
                        <Text variant="small" color={colors.textSecondary}>Variances</Text>
                        <Text variant="bodyStrong" color={loc.variances > 0 ? colors.danger : colors.success}>
                          {loc.variances === 0 ? 'None' : `${loc.variances} · ${formatNaira(loc.varianceValue)}`}
                        </Text>
                      </Stack>
                      <Stack direction="row" justify="space-between">
                        <Text variant="small" color={colors.textSecondary}>Staff on duty</Text>
                        <Text variant="bodyStrong">{loc.staffOnDuty}</Text>
                      </Stack>
                    </Stack>
                    <Divider gap={spacing.xs} />
                    <Stack direction="row" justify="space-between" align="center">
                      <Text variant="small" color={colors.textMuted}>Updated just now</Text>
                      <Text variant="bodyStrong" color={colors.primary}>View details →</Text>
                    </Stack>
                  </Stack>
                </Card>
              </Pressable>
            ))}
          </View>
        </Stack>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Transfer activity</Text>
              <Pressable onPress={() => nav.navigate('Transfers')}>
                <Text variant="bodyStrong" color={colors.primary}>Manage transfers →</Text>
              </Pressable>
            </Stack>
            <Stack gap="sm">
              {transfers.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => nav.navigate('Transfers')}
                  style={({ pressed }) => [
                    styles.transfer,
                    { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
                    pressed && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <View style={styles.transferIcon}>
                    <Ionicons
                      name="swap-horizontal"
                      size={20}
                      color={
                        t.status === 'disputed'
                          ? colors.danger
                          : t.status === 'pending'
                          ? colors.warning
                          : colors.success
                      }
                    />
                  </View>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text variant="bodyStrong">
                      {t.from} → {t.to} · {t.item}
                    </Text>
                    <Text variant="small" color={colors.textSecondary}>
                      Sent {t.sentQty}{t.unit}
                      {t.receivedQty != null
                        ? ` · Received ${t.receivedQty}${t.unit}`
                        : ' · Awaiting receipt'}{' · '}
                      {formatRelative(t.createdAt)}
                    </Text>
                  </Stack>
                  <Badge
                    label={t.status}
                    tone={
                      t.status === 'disputed'
                        ? 'danger'
                        : t.status === 'pending'
                        ? 'warning'
                        : 'success'
                    }
                    dot
                  />
                </Pressable>
              ))}
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  locGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  transfer: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  transferIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
