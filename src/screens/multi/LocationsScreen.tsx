import React, { useState, useMemo } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Screen, Stack, Text, Card, Badge, PageHeader, SegmentedControl } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockLocations } from '../../data/mock';
import { formatNaira } from '../../utils/format';

type StatusFilter = 'all' | 'danger' | 'warning' | 'ok';

export const LocationsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const filtered = useMemo(() => {
    return mockLocations.filter((l) => {
      if (filter !== 'all' && l.status !== filter) return false;
      if (query && !l.name.toLowerCase().includes(query.toLowerCase()) && !l.manager.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [query, filter]);

  return (
    <Screen maxWidth={1200}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Locations"
          title="All locations"
          subtitle="Drill into any location to see the same workflow Esther uses, remotely."
        />
        <Card>
          <Stack gap="md">
            <Stack direction="row" gap="md" wrap>
              <View style={{ flex: 1, minWidth: 240 }}>
                <View style={styles.search}>
                  <Ionicons name="search" size={16} color={colors.textMuted} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search by location or manager"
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
                    { value: 'danger', label: 'Action' },
                    { value: 'warning', label: 'Watch' },
                    { value: 'ok', label: 'OK' },
                  ]}
                />
              </View>
            </Stack>
            <Stack gap="sm">
              <Stack direction="row" style={[styles.row, styles.head]}>
                <Text style={{ flex: 1.4 }} variant="smallStrong" color={colors.textSecondary}>Location</Text>
                <Text style={{ flex: 1 }} variant="smallStrong" color={colors.textSecondary}>Manager</Text>
                <Text style={{ flex: 1 }} variant="smallStrong" color={colors.textSecondary}>Sales</Text>
                <Text style={{ flex: 1 }} variant="smallStrong" color={colors.textSecondary}>Cash</Text>
                <Text style={{ flex: 1 }} variant="smallStrong" color={colors.textSecondary}>Variances</Text>
                <Text style={{ flex: 0.8 }} variant="smallStrong" color={colors.textSecondary}>Status</Text>
                <View style={{ width: 24 }} />
              </Stack>
              {filtered.length === 0 ? (
                <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                  <Ionicons name="filter-outline" size={28} color={colors.textMuted} />
                  <Text variant="bodyStrong">No locations match this filter</Text>
                </Stack>
              ) : (
                filtered.map((loc) => (
                  <Pressable
                    key={loc.id}
                    onPress={() => nav.navigate('LocationDetail', { locationId: loc.id })}
                    style={({ pressed }) => [
                      styles.row,
                      pressed && { backgroundColor: colors.surfaceMuted },
                    ]}
                  >
                    <Stack style={{ flex: 1.4 }} gap="xs">
                      <Text variant="bodyStrong">{loc.name}</Text>
                      <Text variant="small" color={colors.textMuted}>{loc.staffOnDuty} on duty</Text>
                    </Stack>
                    <Text variant="body" style={{ flex: 1 }}>{loc.manager}</Text>
                    <Text variant="bodyStrong" style={{ flex: 1 }}>{formatNaira(loc.sales)}</Text>
                    <Text variant="body" style={{ flex: 1 }}>{formatNaira(loc.cash)}</Text>
                    <Text
                      variant="bodyStrong"
                      style={{ flex: 1 }}
                      color={loc.variances > 0 ? colors.danger : colors.success}
                    >
                      {loc.variances === 0 ? 'None' : `${loc.variances}`}
                    </Text>
                    <View style={{ flex: 0.8 }}>
                      <Badge
                        label={loc.status === 'danger' ? 'Action' : loc.status === 'warning' ? 'Watch' : 'OK'}
                        tone={loc.status === 'danger' ? 'danger' : loc.status === 'warning' ? 'warning' : 'success'}
                        dot
                      />
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} style={{ width: 24 }} />
                  </Pressable>
                ))
              )}
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    gap: spacing.md,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  head: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    paddingVertical: spacing.sm,
  },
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
});
