import React from 'react';
import { View, Pressable, StyleSheet, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { Screen, Stack, Text, Card, Badge, useToast } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { useApp } from '../../data/AppContext';

interface MoreItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sub: string;
  route?: string;
  params?: Record<string, unknown>;
}

const baseItems: MoreItem[] = [
  // The daily-driving rows first
  {
    icon: 'calendar-outline',
    label: 'Bookings today',
    sub: 'Reservations · who\'s coming in',
    route: 'Reservations',
  },
  {
    icon: 'sparkles-outline',
    label: 'Events',
    sub: 'Weddings, parties, P&L for each one',
    route: 'Events',
  },
  {
    icon: 'documents-outline',
    label: 'Stock requests',
    sub: 'Kitchen / Bar asking for stock',
    route: 'Requisitions',
  },
  {
    icon: 'heart-outline',
    label: 'Your regulars',
    sub: 'Customers, favourite dishes, loyalty',
    route: 'Customers',
  },
  {
    icon: 'people-outline',
    label: "How's the team",
    sub: 'Performance, incidents, take-home pay',
    route: 'StaffPerformance',
  },
  {
    icon: 'wallet-outline',
    label: 'Money & taxes',
    sub: 'Profit, VAT, cash flow — all in plain English',
    route: 'Accounting',
  },
  {
    icon: 'time-outline',
    label: "What's been happening",
    sub: 'Every action logged · who did what when',
    route: 'AuditLog',
  },
  // Settings rows
  {
    icon: 'eye-outline',
    label: 'See what each role sees',
    sub: 'Preview the screens any team member uses',
    route: 'StaffRoles',
  },
  {
    icon: 'pricetag-outline',
    label: 'Menu pricing',
    sub: 'Prices, cost, profit per dish',
    route: 'MenuPricing',
  },
  {
    icon: 'cloud-upload-outline',
    label: 'Add menu from a list',
    sub: 'Paste from a spreadsheet or CSV',
    route: 'BulkImport',
    params: { mode: 'menu' },
  },
  {
    icon: 'cube-outline',
    label: 'Add ingredients from a list',
    sub: 'Bulk-import your stock',
    route: 'BulkImport',
    params: { mode: 'inventory' },
  },
  {
    icon: 'help-circle-outline',
    label: 'Help us help you',
    sub: 'WhatsApp · we reply in under 5 minutes',
    route: 'Support',
  },
  {
    icon: 'document-text-outline',
    label: 'Terms & privacy',
    sub: 'Plain English version',
    route: 'Terms',
  },
];

export const MoreScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const {
    restaurantName,
    isOnline,
    setIsOnline,
    signOut,
    profile,
    devModeEnabled,
    setDevModeEnabled,
  } = useApp();
  const firstName = profile.fullName.split(' ')[0] || 'Manager';

  const logout = () => {
    signOut();
    nav.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'Auth', state: { routes: [{ name: 'Splash' }] } }] })
    );
  };

  return (
    <Screen maxWidth={720}>
      <Stack gap="lg">
        <Stack direction="row" align="center" gap="md">
          <View style={styles.avatar}>
            <Text variant="bodyStrong" color="#FFF">{firstName[0]?.toUpperCase() ?? 'M'}</Text>
          </View>
          <Stack gap="xs" style={{ flex: 1 }}>
            <Text variant="h2">{profile.fullName || 'Manager'}</Text>
            <Text variant="small" color={colors.textSecondary}>
              Manager · {restaurantName || 'Restaurant'}
              {profile.phone ? ` · +234 ${profile.phone}` : ''}
            </Text>
          </Stack>
          <Badge label="Verified" tone="success" dot />
        </Stack>

        <Card>
          <Stack direction="row" justify="space-between" align="center">
            <Stack gap="xs">
              <Text variant="bodyStrong">Sync mode</Text>
              <Text variant="small" color={colors.textSecondary}>
                {isOnline ? 'Connected · real-time sync' : 'Offline · changes queued locally'}
              </Text>
            </Stack>
            <Switch
              value={isOnline}
              onValueChange={(v) => {
                setIsOnline(v);
                toast.show(v ? 'Back online · syncing' : 'Offline mode on · queueing locally', {
                  tone: v ? 'success' : 'warning',
                });
              }}
              trackColor={{ true: colors.primary, false: colors.borderStrong }}
              thumbColor={colors.surface}
            />
          </Stack>
        </Card>

        <Card>
          <Stack gap="sm">
            {baseItems.map((item, i) => (
              <Pressable
                key={item.label}
                onPress={() => {
                  if (item.route) {
                    nav.navigate(item.route as never, item.params as never);
                  } else {
                    toast.show(`${item.label} · opening`, { tone: 'info' });
                  }
                }}
                style={({ pressed }) => [
                  styles.row,
                  i !== baseItems.length - 1 && styles.rowBorder,
                  pressed && { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <View style={styles.icon}>
                  <Ionicons name={item.icon} size={20} color={colors.primary} />
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{item.label}</Text>
                  {item.sub ? (
                    <Text variant="small" color={colors.textSecondary}>
                      {item.sub}
                    </Text>
                  ) : null}
                </Stack>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
            ))}
          </Stack>
        </Card>

        <Card tone="muted">
          <Stack gap="sm">
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="bodyStrong">Developer mode</Text>
                <Text variant="small" color={colors.textSecondary}>
                  Reveals persona switching and demo shortcuts.
                </Text>
              </Stack>
              <Switch
                value={devModeEnabled}
                onValueChange={setDevModeEnabled}
                trackColor={{ true: colors.primary, false: colors.borderStrong }}
                thumbColor={colors.surface}
              />
            </Stack>
            {devModeEnabled ? (
              <Pressable
                onPress={() => nav.navigate('RoleSelect' as never)}
                style={({ pressed }) => [
                  styles.row,
                  pressed && { backgroundColor: colors.surface },
                ]}
              >
                <View style={styles.icon}>
                  <Ionicons name="flask-outline" size={20} color={colors.primary} />
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">Switch persona</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    Jump to Esther / Kunle / POS clock-in for demo
                  </Text>
                </Stack>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </Stack>
        </Card>

        <Pressable onPress={logout} style={styles.logout}>
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text variant="bodyStrong" color={colors.danger}>Sign out</Text>
        </Pressable>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
  },
  rowBorder: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.dangerLight,
    backgroundColor: colors.dangerLight,
  },
});
