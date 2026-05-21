import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Screen, Stack, Text, Card, AlertBanner, Badge, StatTile, Button, useToast } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff, summaryToday } from '../../data/mock';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

interface QuickAction {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  target: string;
  hint: string;
}

const primaryActions: QuickAction[] = [
  { id: 'count', label: 'Count my stock', icon: 'cube-outline', target: 'Inventory', hint: 'Open inventory' },
  { id: 'cash', label: 'Close my shift', icon: 'cash-outline', target: 'Cash', hint: 'Count the drawer' },
];

const moreActions: QuickAction[] = [
  { id: 'reports', label: 'See reports', icon: 'bar-chart-outline', target: 'Reports', hint: 'How the week is going' },
  { id: 'menu', label: 'Change a price', icon: 'pricetag-outline', target: 'MenuPricing', hint: 'Edit menu items' },
  { id: 'reservations', label: 'Today\'s bookings', icon: 'calendar-outline', target: 'Reservations', hint: 'Who\'s coming in' },
  { id: 'requisitions', label: 'Stock requests', icon: 'documents-outline', target: 'Requisitions', hint: 'Approve / decline' },
];

export const HomeScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { restaurantName, isOnline, setIsOnline, alerts, profile, orders } = useApp();
  const [showMore, setShowMore] = useState(false);

  const open = alerts.find((a) => a.status === 'open');
  const openCount = alerts.filter((a) => a.status !== 'resolved').length;
  const openLoss = alerts.filter((a) => a.status !== 'resolved').reduce((s, a) => s + a.loss, 0);
  const firstName = profile.fullName.split(' ')[0] || 'there';
  const displayName = restaurantName || 'your restaurant';
  const todaySales = orders.filter((o) => o.state === 'paid').reduce((s, o) => s + o.total, 0);
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        {/* Greeting */}
        <Stack direction="row" justify="space-between" align="center" wrap>
          <Stack gap="xs">
            <Text variant="smallStrong" color={colors.primary}>Today · {today}</Text>
            <Text variant="h1">Hi {firstName} 👋</Text>
            <Text variant="body" color={colors.textSecondary}>
              Here’s how {displayName} is doing.
            </Text>
          </Stack>
          <Stack direction="row" gap="sm" align="center">
            <Pressable
              onPress={() => {
                setIsOnline(!isOnline);
                toast.show(isOnline ? 'Working offline — will sync when back' : 'Online again', {
                  tone: isOnline ? 'warning' : 'success',
                });
              }}
              hitSlop={8}
            >
              <Badge
                label={isOnline ? 'Connected' : 'No internet'}
                tone={isOnline ? 'success' : 'warning'}
                dot
              />
            </Pressable>
            <Pressable onPress={() => nav.navigate('More')} style={styles.avatar} hitSlop={8}>
              <Text variant="bodyStrong" color="#FFF">
                {(firstName[0] ?? 'M').toUpperCase()}
              </Text>
            </Pressable>
          </Stack>
        </Stack>

        {/* Single most-important alert */}
        {open ? (
          <AlertBanner
            tone="danger"
            title={`${Math.abs(open.expected - open.actual)} ${open.unit}s of ${open.itemName} missing`}
            message={`That's ${formatNaira(open.loss)} unaccounted for. Spotted ${formatRelative(open.detectedAt)}.`}
            actionLabel="Look into it"
            onAction={() => nav.navigate('Investigate', { alertId: open.id })}
          />
        ) : null}

        {/* Two big numbers — that's it. */}
        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Money you made today"
            value={formatNaira(todaySales || summaryToday.salesToday)}
            trend="up"
            trendLabel="Up vs yesterday"
            icon="trending-up"
          />
          <StatTile
            label={openCount > 0 ? 'Things to check' : 'All clear'}
            value={openCount > 0 ? String(openCount) : '✓'}
            caption={
              openCount > 0
                ? `${formatNaira(openLoss)} unaccounted for`
                : 'Nothing missing right now'
            }
            tone={openCount > 0 ? 'danger' : 'success'}
            badge={openCount > 0 ? { label: 'Look at this', tone: 'danger' } : undefined}
            icon={openCount > 0 ? 'alert-circle-outline' : 'checkmark-circle-outline'}
          />
        </Stack>

        {/* The two things you do most */}
        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">What do you want to do?</Text>
              <Pressable onPress={() => setShowMore((v) => !v)} hitSlop={8}>
                <Text variant="bodyStrong" color={colors.primary}>
                  {showMore ? 'Less' : 'More'} {showMore ? '▴' : '▾'}
                </Text>
              </Pressable>
            </Stack>
            <View style={styles.actionsGrid}>
              {primaryActions.map((qa) => (
                <Pressable
                  key={qa.id}
                  onPress={() => nav.navigate(qa.target as never)}
                  style={({ pressed }) => [
                    styles.action,
                    pressed && { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <View style={styles.actionIcon}>
                    <Ionicons name={qa.icon} size={22} color={colors.primary} />
                  </View>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{qa.label}</Text>
                    <Text variant="small" color={colors.textSecondary}>{qa.hint}</Text>
                  </Stack>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>
              ))}
              {showMore
                ? moreActions.map((qa) => (
                    <Pressable
                      key={qa.id}
                      onPress={() => nav.navigate(qa.target as never)}
                      style={({ pressed }) => [
                        styles.action,
                        pressed && { backgroundColor: colors.primaryLight },
                      ]}
                    >
                      <View style={styles.actionIcon}>
                        <Ionicons name={qa.icon} size={22} color={colors.primary} />
                      </View>
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{qa.label}</Text>
                        <Text variant="small" color={colors.textSecondary}>{qa.hint}</Text>
                      </Stack>
                      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                    </Pressable>
                  ))
                : null}
            </View>
          </Stack>
        </Card>

        {/* Recent activity, but tucked away */}
        {showMore ? (
          <Stack direction="row" gap="md" wrap>
            <Card style={{ flex: 1, minWidth: 320 }}>
              <Stack gap="md">
                <Stack direction="row" justify="space-between" align="center">
                  <Text variant="h3">Latest issues</Text>
                  <Pressable onPress={() => nav.navigate('Alerts')}>
                    <Text variant="bodyStrong" color={colors.primary}>All →</Text>
                  </Pressable>
                </Stack>
                <Stack gap="sm">
                  {alerts.slice(0, 3).map((a) => (
                    <Pressable
                      key={a.id}
                      onPress={() => nav.navigate('Investigate', { alertId: a.id })}
                      style={styles.alertRow}
                    >
                      <View
                        style={[
                          styles.alertDot,
                          {
                            backgroundColor:
                              a.status === 'resolved'
                                ? colors.success
                                : a.status === 'investigating'
                                ? colors.warning
                                : colors.danger,
                          },
                        ]}
                      />
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">
                          {a.itemName} · {Math.abs(a.expected - a.actual)} {a.unit} {a.actual > a.expected ? 'extra' : 'missing'}
                        </Text>
                        <Text variant="small" color={colors.textSecondary}>
                          {a.shift} shift · {formatRelative(a.detectedAt)} · {formatNaira(a.loss)}
                        </Text>
                      </Stack>
                    </Pressable>
                  ))}
                </Stack>
              </Stack>
            </Card>

            <Card style={{ flex: 1, minWidth: 320 }}>
              <Stack gap="md">
                <Stack direction="row" justify="space-between" align="center">
                  <Text variant="h3">Who's working now</Text>
                  <Badge label={`${mockStaff.filter((s) => s.onDuty).length} in`} tone="primary" />
                </Stack>
                <Stack gap="sm">
                  {mockStaff
                    .filter((s) => s.onDuty)
                    .slice(0, 4)
                    .map((s) => (
                      <Stack
                        key={s.id}
                        direction="row"
                        align="center"
                        gap="md"
                        style={styles.staffRow}
                      >
                        <View style={styles.staffAvatar}>
                          <Text variant="smallStrong" color="#FFF">
                            {s.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                          </Text>
                        </View>
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Text variant="bodyStrong">{s.name}</Text>
                          <Text variant="small" color={colors.textSecondary}>
                            {s.role[0].toUpperCase() + s.role.slice(1)}
                          </Text>
                        </Stack>
                        {s.variancesThisWeek > 0 ? (
                          <Badge
                            label="Watch"
                            tone={s.variancesThisWeek >= 3 ? 'danger' : 'warning'}
                          />
                        ) : (
                          <Badge label="OK" tone="success" />
                        )}
                      </Stack>
                    ))}
                </Stack>
              </Stack>
            </Card>
          </Stack>
        ) : null}
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsGrid: {
    gap: spacing.sm,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  alertDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  staffRow: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  staffAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
