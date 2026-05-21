import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  Button,
  PageHeader,
  StatTile,
  Divider,
  MathPanel,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { IncidentAction, IncidentType, StaffIncident } from '../../data/types';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const incidentLabel = (type: IncidentType) => {
  switch (type) {
    case 'late':
      return '⏰ Late';
    case 'early_leave':
      return '🚪 Left early';
    case 'shortage':
      return '💸 Cash short';
    case 'over_pour':
      return '🍺 Over-pour';
    case 'customer_complaint':
      return '😠 Complaint';
    case 'breakage':
      return '💔 Breakage';
    case 'absent':
      return '❌ Absent';
    case 'compliment':
      return '🌟 Praise';
    default:
      return '📝 Note';
  }
};

const actionLabel = (action: IncidentAction) => {
  switch (action) {
    case 'verbal_warning':
      return 'Verbal warning';
    case 'written_warning':
      return 'Written warning';
    case 'retraining':
      return 'Retraining';
    case 'salary_deduction':
      return 'Deduction';
    case 'suspension':
      return 'Suspension';
    case 'praise':
      return 'Praise';
    case 'note_only':
      return 'Just noted';
  }
};

const actionTone = (action: IncidentAction) =>
  action === 'praise'
    ? 'success'
    : action === 'note_only'
    ? 'neutral'
    : action === 'suspension' || action === 'salary_deduction'
    ? 'danger'
    : 'warning';

export const StaffMemberDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const route = useRoute<RouteProp<{ params: { id: string } }, 'params'>>();
  const { incidents, updateIncident, payroll } = useApp();

  const staff = mockStaff.find((s) => s.id === route.params.id);
  if (!staff) {
    return (
      <Screen maxWidth={640} centered scroll={false}>
        <Card>
          <Stack gap="md" align="center">
            <Ionicons name="alert-circle-outline" size={28} color={colors.warning} />
            <Text variant="h3">Staff member not found</Text>
            <Button title="Back" onPress={() => nav.goBack()} />
          </Stack>
        </Card>
      </Screen>
    );
  }

  const myIncidents = incidents
    .filter((i) => i.staffId === staff.id)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  const openIncidents = myIncidents.filter((i) => !i.resolved);
  const pay = payroll[staff.id];
  const takeHome = pay ? pay.baseSalary + pay.bonuses - pay.deductions : 0;

  const markResolved = (i: StaffIncident) => {
    updateIncident(i.id, { resolved: true });
    toast.show('Marked resolved', { tone: 'success' });
  };

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Team member"
          title={staff.name}
          subtitle={`${staff.role[0].toUpperCase() + staff.role.slice(1)} · ${staff.shift} shift`}
          onBack={() => nav.goBack()}
          right={
            <Button
              title="Log something"
              onPress={() => nav.navigate('NewIncident' as never, { staffId: staff.id } as never)}
              leftIcon={<Ionicons name="add" size={14} color="#FFF" />}
            />
          }
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Issues this week"
            value={String(staff.variancesThisWeek)}
            caption={staff.varianceValue ? `${formatNaira(staff.varianceValue)} lost` : 'Clean week'}
            tone={staff.variancesThisWeek > 0 ? 'danger' : 'success'}
            icon="alert-circle-outline"
          />
          <StatTile
            label="Open incidents"
            value={String(openIncidents.length)}
            caption={openIncidents.length ? 'Need follow-up' : 'All cleared'}
            tone={openIncidents.length ? 'warning' : 'success'}
            icon="document-text-outline"
          />
          {pay ? (
            <StatTile
              label="Take-home this month"
              value={formatNaira(takeHome)}
              caption={`${pay.hoursWorked} hours · ${pay.daysLate} days late`}
              icon="cash-outline"
            />
          ) : null}
        </Stack>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">What's been happening</Text>
              <Badge label={`${myIncidents.length} entries`} tone="primary" />
            </Stack>
            {myIncidents.length === 0 ? (
              <Stack align="center" gap="sm" style={{ paddingVertical: spacing.lg }}>
                <Ionicons name="checkmark-circle-outline" size={28} color={colors.success} />
                <Text variant="bodyStrong">Spotless record</Text>
                <Text variant="small" color={colors.textMuted}>
                  Nothing logged yet — that's a good thing.
                </Text>
              </Stack>
            ) : (
              <Stack gap="sm">
                {myIncidents.map((i) => (
                  <Card
                    key={i.id}
                    tone={
                      i.action === 'praise'
                        ? 'success'
                        : i.resolved
                        ? 'muted'
                        : actionTone(i.action) === 'danger'
                        ? 'danger'
                        : 'warning'
                    }
                    padding="md"
                  >
                    <Stack gap="sm">
                      <Stack direction="row" align="center" gap="sm" wrap>
                        <Text variant="bodyStrong">{incidentLabel(i.type)}</Text>
                        <Badge label={actionLabel(i.action)} tone={actionTone(i.action)} dot />
                        {i.resolved ? <Badge label="Sorted" tone="success" /> : null}
                        {i.amount ? <Badge label={`-${formatNaira(i.amount)}`} tone="danger" /> : null}
                      </Stack>
                      <Text variant="body" color={colors.textPrimary}>
                        {i.description}
                      </Text>
                      <Stack direction="row" align="center" justify="space-between" wrap>
                        <Text variant="small" color={colors.textMuted}>
                          By {i.recordedBy} · {formatRelative(i.recordedAt)}
                          {i.followUpDate ? ` · check back ${i.followUpDate}` : ''}
                        </Text>
                        {!i.resolved && i.action !== 'praise' && i.action !== 'note_only' ? (
                          <Button title="Mark sorted" size="sm" variant="ghost" onPress={() => markResolved(i)} />
                        ) : null}
                      </Stack>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            )}
          </Stack>
        </Card>

        {pay ? (
          <MathPanel
            title="How their pay is worked out"
            rows={[
              { label: 'Base pay', value: formatNaira(pay.baseSalary), operator: '' },
              { label: 'Bonuses', value: `+${formatNaira(pay.bonuses)}`, operator: '+', tone: 'success' },
              { label: 'Deductions', value: `-${formatNaira(pay.deductions)}`, operator: '−', tone: 'danger' },
              { label: 'Take-home', value: formatNaira(takeHome), operator: '=', isResult: true },
            ]}
            footnote={`Deductions cover ${pay.deductions ? 'breakages and cash shortages this period' : 'nothing this month'}.`}
          />
        ) : null}
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({});
