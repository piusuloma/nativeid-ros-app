import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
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
  SegmentedControl,
  StatTile,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { Requisition, RequisitionStatus } from '../../data/types';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Filter = 'all' | RequisitionStatus;

const statusTone = (s: RequisitionStatus) => {
  switch (s) {
    case 'submitted':
      return { tone: 'warning' as const, label: 'Waiting for OK' };
    case 'approved':
      return { tone: 'primary' as const, label: 'OK to collect' };
    case 'rejected':
      return { tone: 'danger' as const, label: 'Said no' };
    case 'collected':
      return { tone: 'success' as const, label: 'Picked up' };
    case 'draft':
    default:
      return { tone: 'neutral' as const, label: 'Draft' };
  }
};

const departmentEmoji = (d: Requisition['department']) =>
  d === 'kitchen' ? '🍳' : d === 'bar' ? '🍺' : d === 'lounge' ? '🛋️' : d === 'cleaning' ? '🧹' : '🗂️';

const staffName = (id: string) => mockStaff.find((s) => s.id === id)?.name ?? '—';

export const RequisitionsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { requisitions } = useApp();
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(
    () =>
      requisitions.filter((r) => filter === 'all' || r.status === filter),
    [requisitions, filter]
  );

  const submitted = requisitions.filter((r) => r.status === 'submitted');
  const totalPending = submitted.reduce((s, r) => s + r.totalCost, 0);

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Requisitions"
          title="Stock requests"
          subtitle="Departments ask for stock. You say yes or no. Then they collect."
          onBack={() => nav.goBack()}
          right={
            <Button
              title="Ask for stock"
              size="lg"
              onPress={() => nav.navigate('NewRequisition' as never)}
              leftIcon={<Ionicons name="add" size={16} color="#FFF" />}
            />
          }
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Waiting for you"
            value={String(submitted.length)}
            caption={submitted.length ? `${formatNaira(totalPending)} on hold` : 'All clear'}
            tone={submitted.length ? 'warning' : 'success'}
            icon="hourglass-outline"
          />
          <StatTile
            label="Approved today"
            value={String(
              requisitions.filter(
                (r) =>
                  r.approvedAt &&
                  r.approvedAt.slice(0, 10) === new Date().toISOString().slice(0, 10)
              ).length
            )}
            icon="checkmark-circle-outline"
          />
        </Stack>

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'submitted', label: 'Need OK' },
            { value: 'approved', label: 'OK to collect' },
            { value: 'collected', label: 'Done' },
          ]}
        />

        <Stack gap="md">
          {list.length === 0 ? (
            <Card>
              <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                <Ionicons name="documents-outline" size={28} color={colors.textMuted} />
                <Text variant="bodyStrong">Nothing here yet</Text>
                <Text variant="small" color={colors.textMuted}>
                  Tap “Ask for stock” to start a new request.
                </Text>
              </Stack>
            </Card>
          ) : (
            list.map((r) => {
              const tone = statusTone(r.status);
              return (
                <Pressable
                  key={r.id}
                  onPress={() => nav.navigate('RequisitionDetail' as never, { id: r.id } as never)}
                >
                  <Card tone={r.urgency === 'urgent' && r.status === 'submitted' ? 'warning' : 'default'}>
                    <Stack direction="row" align="center" gap="md">
                      <View style={styles.deptIcon}>
                        <Text variant="h2">{departmentEmoji(r.department)}</Text>
                      </View>
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Stack direction="row" align="center" gap="sm" wrap>
                          <Text variant="bodyStrong">{r.number}</Text>
                          <Badge label={tone.label} tone={tone.tone} dot />
                          {r.urgency === 'urgent' ? (
                            <Badge label="Urgent" tone="danger" dot />
                          ) : null}
                        </Stack>
                        <Text variant="small" color={colors.textSecondary}>
                          {r.department[0].toUpperCase() + r.department.slice(1)} · {staffName(r.requesterId)} · {r.lines.length} item{r.lines.length === 1 ? '' : 's'} · {formatRelative(r.createdAt)}
                        </Text>
                      </Stack>
                      <Stack align="flex-end" gap="xs">
                        <Text variant="bodyStrong">{formatNaira(r.totalCost)}</Text>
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
  deptIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
