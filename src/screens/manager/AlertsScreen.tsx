import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Screen, Stack, Text, Card, Badge, PageHeader, SegmentedControl } from '../../components/ui';
import { colors, spacing } from '../../theme';
import { mockStaff } from '../../data/mock';
import { useApp } from '../../data/AppContext';
import { formatNaira, formatRelative } from '../../utils/format';

type Filter = 'all' | 'open' | 'investigating' | 'resolved';

const staffName = (id: string) =>
  mockStaff.find((s) => s.id === id)?.name ?? 'Unassigned';

export const AlertsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { alerts } = useApp();
  const [filter, setFilter] = useState<Filter>('all');

  const list = alerts.filter((a) => filter === 'all' || a.status === filter);
  const totalLoss = list.reduce((s, a) => s + a.loss, 0);

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Variances"
          title="All alerts"
          subtitle={`${list.length} alert${list.length === 1 ? '' : 's'} · ${formatNaira(totalLoss)} flagged`}
          onBack={() => nav.goBack()}
        />

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'open', label: 'Open' },
            { value: 'investigating', label: 'Investigating' },
            { value: 'resolved', label: 'Resolved' },
          ]}
        />

        <Stack gap="md">
          {list.length === 0 ? (
            <Card>
              <Stack align="center" gap="sm">
                <Ionicons name="checkmark-circle-outline" size={32} color={colors.success} />
                <Text variant="bodyStrong">All clear</Text>
                <Text variant="small" color={colors.textSecondary}>No alerts in this filter.</Text>
              </Stack>
            </Card>
          ) : (
            list.map((a) => (
              <Pressable
                key={a.id}
                onPress={() => nav.navigate('Investigate', { alertId: a.id })}
                style={({ pressed }) => [pressed && { opacity: 0.92 }]}
              >
                <Card
                  tone={
                    a.status === 'resolved'
                      ? 'success'
                      : a.status === 'investigating'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  <Stack direction="row" align="flex-start" gap="md">
                    <View style={styles.icon}>
                      <Ionicons
                        name={
                          a.status === 'resolved'
                            ? 'checkmark-circle'
                            : a.status === 'investigating'
                            ? 'search'
                            : 'alert-circle'
                        }
                        size={20}
                        color={
                          a.status === 'resolved'
                            ? colors.success
                            : a.status === 'investigating'
                            ? colors.warning
                            : colors.danger
                        }
                      />
                    </View>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text variant="h3">
                        {a.itemName} · {Math.abs(a.expected - a.actual)} {a.unit} {a.actual > a.expected ? 'over' : 'short'}
                      </Text>
                      <Text variant="small" color={colors.textSecondary}>
                        Expected {a.expected} {a.unit} · Actual {a.actual} {a.unit} · {staffName(a.staff)} · {a.shift} shift
                      </Text>
                      <Stack direction="row" gap="sm" align="center" style={{ marginTop: spacing.xs }}>
                        <Badge
                          label={a.status}
                          tone={
                            a.status === 'resolved'
                              ? 'success'
                              : a.status === 'investigating'
                              ? 'warning'
                              : 'danger'
                          }
                        />
                        <Text variant="small" color={colors.textMuted}>{formatRelative(a.detectedAt)}</Text>
                      </Stack>
                    </Stack>
                    <Stack align="flex-end" gap="xs">
                      <Text variant="bodyStrong" color={colors.danger}>
                        {formatNaira(a.loss)}
                      </Text>
                      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                    </Stack>
                  </Stack>
                </Card>
              </Pressable>
            ))
          )}
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
});
