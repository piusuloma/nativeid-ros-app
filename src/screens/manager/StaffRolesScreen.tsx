import React, { useState } from 'react';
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
  PageHeader,
  SegmentedControl,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { StaffMember } from '../../data/types';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type RoleFilter = 'all' | StaffMember['role'];

interface RoleSummary {
  role: StaffMember['role'];
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  describes: string;
  sees: string[];
  hidden: string[];
}

const roleSummaries: RoleSummary[] = [
  {
    role: 'waiter',
    label: 'Waiter',
    icon: 'walk-outline',
    describes:
      'Floor staff. Takes orders at the table, sends to kitchen, hands off to cashier for payment.',
    sees: [
      'Floor plan with table status',
      'New order → Table → Order Entry',
      'My open tabs',
      'Send to kitchen (no payment screen)',
    ],
    hidden: ['Cash drawer', 'Reports & margins', 'Inventory variance values', 'Manager dashboard'],
  },
  {
    role: 'cashier',
    label: 'Cashier',
    icon: 'card-outline',
    describes:
      'Front counter. Takes orders + payments. Often picks up tabs from waiters at the end of meal.',
    sees: [
      'POS home with new order + tabs',
      'Full order entry with category sidebar',
      'Charge button (cash / card / M-Pesa / transfer)',
      'Cash drawer and change calculator',
    ],
    hidden: ['Reports & margins', 'Variance dashboard', 'Recipe edits'],
  },
  {
    role: 'bartender',
    label: 'Bartender',
    icon: 'beer-outline',
    describes:
      'Drinks station. Speed bar — top sellers as one-tap tiles, drinks category preselected.',
    sees: [
      'POS home with Drinks preselected',
      'Bar order tickets (no table)',
      'Quick payment',
      'Open bar tabs',
    ],
    hidden: ['Mains and sides menus by default', 'Floor plan', 'Manager dashboard'],
  },
  {
    role: 'cook',
    label: 'Kitchen',
    icon: 'flame-outline',
    describes:
      'Heat. Sees what to plate, in what order. Logs batch prep and food waste. Never sees prices.',
    sees: [
      'Active kitchen tickets (kanban: in-kitchen / plated)',
      '[Log Batch Prep] — record sub-recipe production',
      '[Log Food Waste] — record loss with reason',
      'Items, modifiers, table — no prices',
    ],
    hidden: ['Prices & totals', 'Cash', 'Reports', 'Floor plan'],
  },
  {
    role: 'manager',
    label: 'Manager',
    icon: 'briefcase-outline',
    describes:
      'Operations. Sees everything: dashboard, variance, cash, reports, staff, and can preview any role.',
    sees: [
      'Manager dashboard with live alerts',
      'Inventory + variance investigation',
      'Cash reconciliation + close shift',
      'Reports and team performance',
      'Preview any operator role',
    ],
    hidden: [],
  },
];

const roleTone = (role: StaffMember['role']) => {
  switch (role) {
    case 'manager':
      return 'primary' as const;
    case 'cashier':
      return 'success' as const;
    case 'bartender':
      return 'warning' as const;
    case 'cook':
      return 'danger' as const;
    case 'waiter':
    default:
      return 'neutral' as const;
  }
};

export const StaffRolesScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { startPreviewAs } = useApp();
  const [filter, setFilter] = useState<RoleFilter>('all');

  const list = mockStaff.filter((s) => filter === 'all' || s.role === filter);

  const previewAs = (staff: StaffMember) => {
    if (staff.role === 'manager') {
      toast.show('Manager view is what you already see', { tone: 'info' });
      return;
    }
    startPreviewAs(staff.id, staff.role);
    if (staff.role === 'cook') {
      nav.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'POSApp', state: { routes: [{ name: 'Kitchen' }] } }],
        })
      );
    } else {
      nav.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'POSApp', state: { routes: [{ name: 'POSHome' }] } }],
        })
      );
    }
  };

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Staff & roles"
          title="Your team and what they see"
          subtitle="Tap “Preview as them” to step into any role’s view — useful for training and audits."
          onBack={() => nav.goBack()}
        />

        <Card>
          <Stack gap="md">
            <Text variant="h3">Role overviews</Text>
            <Stack gap="md">
              {roleSummaries.map((rs) => (
                <View key={rs.role} style={styles.roleCard}>
                  <Stack direction="row" align="flex-start" gap="md">
                    <View style={styles.roleIcon}>
                      <Ionicons name={rs.icon} size={22} color={colors.primary} />
                    </View>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Stack direction="row" align="center" gap="sm">
                        <Text variant="h3">{rs.label}</Text>
                        <Badge label={rs.role} tone={roleTone(rs.role)} dot />
                        <Badge
                          label={`${mockStaff.filter((s) => s.role === rs.role).length} on team`}
                          tone="neutral"
                        />
                      </Stack>
                      <Text variant="body" color={colors.textSecondary}>
                        {rs.describes}
                      </Text>
                    </Stack>
                  </Stack>
                  <Stack direction="row" gap="md" wrap style={{ marginTop: spacing.md }}>
                    <Stack gap="xs" style={{ flex: 1, minWidth: 220 }}>
                      <Text variant="smallStrong" color={colors.success}>What they see</Text>
                      {rs.sees.map((s) => (
                        <Stack key={s} direction="row" align="center" gap="sm">
                          <Ionicons name="checkmark" size={14} color={colors.success} />
                          <Text variant="small" style={{ flex: 1 }}>{s}</Text>
                        </Stack>
                      ))}
                    </Stack>
                    {rs.hidden.length > 0 ? (
                      <Stack gap="xs" style={{ flex: 1, minWidth: 220 }}>
                        <Text variant="smallStrong" color={colors.danger}>Hidden from them</Text>
                        {rs.hidden.map((h) => (
                          <Stack key={h} direction="row" align="center" gap="sm">
                            <Ionicons name="eye-off-outline" size={14} color={colors.danger} />
                            <Text variant="small" style={{ flex: 1 }}>{h}</Text>
                          </Stack>
                        ))}
                      </Stack>
                    ) : null}
                  </Stack>
                </View>
              ))}
            </Stack>
          </Stack>
        </Card>

        <PageHeader
          eyebrow="Staff list"
          title="Your team"
          subtitle="Filter by role, then preview to step into anyone’s screens."
        />

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'waiter', label: 'Waiters' },
            { value: 'cashier', label: 'Cashiers' },
            { value: 'bartender', label: 'Bartenders' },
            { value: 'cook', label: 'Kitchen' },
            { value: 'manager', label: 'Managers' },
          ]}
        />

        <Stack gap="md">
          {list.length === 0 ? (
            <Card>
              <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                <Ionicons name="people-outline" size={28} color={colors.textMuted} />
                <Text variant="bodyStrong">No one in this role yet</Text>
              </Stack>
            </Card>
          ) : (
            list.map((s) => (
              <Card key={s.id}>
                <Stack direction="row" align="center" gap="md" wrap>
                  <View style={styles.avatar}>
                    <Text variant="bodyStrong" color="#FFF">
                      {s.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </Text>
                  </View>
                  <Stack gap="xs" style={{ flex: 1, minWidth: 220 }}>
                    <Stack direction="row" align="center" gap="sm" wrap>
                      <Text variant="h3">{s.name}</Text>
                      <Badge label={s.role} tone={roleTone(s.role)} dot />
                      {s.onDuty ? (
                        <Badge label="On duty" tone="success" />
                      ) : (
                        <Badge label="Off" tone="neutral" />
                      )}
                    </Stack>
                    <Text variant="small" color={colors.textSecondary}>
                      {s.shift[0].toUpperCase() + s.shift.slice(1)} shift
                      {s.variancesThisWeek > 0
                        ? ` · ${s.variancesThisWeek} variance${s.variancesThisWeek === 1 ? '' : 's'} (${formatNaira(s.varianceValue)})`
                        : ' · clean record'}
                    </Text>
                  </Stack>
                  <Stack direction="row" gap="sm">
                    <Button
                      title="Preview as them"
                      variant={s.role === 'manager' ? 'ghost' : 'primary'}
                      onPress={() => previewAs(s)}
                      leftIcon={<Ionicons name="eye-outline" size={14} color={s.role === 'manager' ? colors.textPrimary : '#FFF'} />}
                    />
                  </Stack>
                </Stack>
              </Card>
            ))
          )}
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  roleCard: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
