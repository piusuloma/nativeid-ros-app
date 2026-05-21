import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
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
  StatTile,
  SegmentedControl,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { StaffMember } from '../../data/types';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Filter = 'all' | 'watch' | 'clean' | 'on_duty';

const performanceTone = (
  variances: number,
  varianceValue: number
): 'success' | 'warning' | 'danger' => {
  if (varianceValue >= 4000 || variances >= 3) return 'danger';
  if (variances >= 1) return 'warning';
  return 'success';
};

const performanceLabel = (tone: 'success' | 'warning' | 'danger') =>
  tone === 'success' ? '✓ Doing great' : tone === 'warning' ? '⚠ Keep an eye' : '🔴 Needs help';

const roleEmoji = (role: StaffMember['role']) =>
  role === 'bartender'
    ? '🍺'
    : role === 'cook'
    ? '🍳'
    : role === 'waiter'
    ? '🍽️'
    : role === 'cashier'
    ? '💵'
    : '👤';

export const StaffPerformanceScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { incidents, payroll } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const enriched = useMemo(
    () =>
      mockStaff.map((s) => {
        const myIncidents = incidents.filter((i) => i.staffId === s.id);
        const openIncidents = myIncidents.filter((i) => !i.resolved).length;
        const tone = performanceTone(s.variancesThisWeek, s.varianceValue);
        const pay = payroll[s.id];
        return { staff: s, openIncidents, tone, pay };
      }),
    [incidents, payroll]
  );

  const filtered = useMemo(() => {
    return enriched
      .filter((e) => {
        if (filter === 'watch') return e.tone !== 'success';
        if (filter === 'clean') return e.tone === 'success';
        if (filter === 'on_duty') return e.staff.onDuty;
        return true;
      })
      .filter((e) => !query || e.staff.name.toLowerCase().includes(query.toLowerCase()));
  }, [enriched, filter, query]);

  const watchCount = enriched.filter((e) => e.tone !== 'success').length;
  const onDutyCount = enriched.filter((e) => e.staff.onDuty).length;

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · How's the team"
          title="Your team this week"
          subtitle="See who's doing great, who needs a chat, who's costing you money."
          onBack={() => nav.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="On shift right now"
            value={String(onDutyCount)}
            caption={`Out of ${mockStaff.length} on the team`}
            icon="people-outline"
          />
          <StatTile
            label="Need a chat"
            value={String(watchCount)}
            caption={watchCount ? 'Variance or incidents this week' : 'Everyone clean'}
            tone={watchCount ? 'warning' : 'success'}
            icon={watchCount ? 'alert-circle-outline' : 'checkmark-circle-outline'}
          />
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <View style={{ flex: 1, minWidth: 240 }}>
            <View style={styles.search}>
              <Ionicons name="search" size={16} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Find a team member"
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
              {query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          </View>
          <View style={{ minWidth: 360 }}>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'on_duty', label: 'Working now' },
                { value: 'watch', label: 'Watch' },
                { value: 'clean', label: 'Doing great' },
              ]}
            />
          </View>
        </Stack>

        <Stack gap="md">
          {filtered.length === 0 ? (
            <Card>
              <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                <Ionicons name="people-outline" size={28} color={colors.textMuted} />
                <Text variant="bodyStrong">No one matches that</Text>
              </Stack>
            </Card>
          ) : (
            filtered.map(({ staff, openIncidents, tone, pay }) => {
              const grossPay = pay ? pay.baseSalary + pay.bonuses - pay.deductions : 0;
              return (
                <Pressable
                  key={staff.id}
                  onPress={() => nav.navigate('StaffMemberDetail' as never, { id: staff.id } as never)}
                >
                  <Card tone={tone === 'danger' ? 'danger' : tone === 'warning' ? 'warning' : 'default'}>
                    <Stack direction="row" align="center" gap="md" wrap>
                      <View style={styles.avatar}>
                        <Text variant="bodyStrong" color="#FFF">
                          {staff.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                        </Text>
                      </View>
                      <Stack gap="xs" style={{ flex: 1, minWidth: 220 }}>
                        <Stack direction="row" align="center" gap="sm" wrap>
                          <Text variant="bodyStrong">{staff.name}</Text>
                          <Badge label={`${roleEmoji(staff.role)} ${staff.role}`} tone="neutral" />
                          {staff.onDuty ? <Badge label="Working" tone="success" /> : null}
                        </Stack>
                        <Text variant="small" color={colors.textSecondary}>
                          {staff.shift[0].toUpperCase() + staff.shift.slice(1)} shift
                          {staff.variancesThisWeek > 0
                            ? ` · ${staff.variancesThisWeek} variance${staff.variancesThisWeek === 1 ? '' : 's'} (${formatNaira(staff.varianceValue)})`
                            : ' · clean'}
                          {openIncidents > 0 ? ` · ${openIncidents} open incident${openIncidents === 1 ? '' : 's'}` : ''}
                        </Text>
                        <Text variant="small" color={colors.textMuted}>
                          {pay ? `Take-home this month: ${formatNaira(grossPay)}` : 'No payroll on file'}
                        </Text>
                      </Stack>
                      <Stack align="flex-end" gap="xs">
                        <Badge label={performanceLabel(tone)} tone={tone} dot />
                        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                      </Stack>
                    </Stack>
                  </Card>
                </Pressable>
              );
            })
          )}
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 14,
    padding: 0,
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
