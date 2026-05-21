import React, { useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Screen,
  Stack,
  Text,
  Card,
  PageHeader,
  Badge,
  SegmentedControl,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { POSStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';
import { mockStaff } from '../../data/mock';
import { formatNaira, formatTime } from '../../utils/format';

type Props = NativeStackScreenProps<POSStackParamList, 'Tabs'>;
type Filter = 'mine' | 'all' | 'fired' | 'served';

export const TabsScreen: React.FC<Props> = ({ navigation }) => {
  const { orders, activeOperatorId } = useApp();
  const [filter, setFilter] = useState<Filter>('mine');
  const [query, setQuery] = useState('');

  const list = orders
    .filter((o) => o.state === 'open' || o.state === 'fired' || o.state === 'served')
    .filter((o) => {
      if (filter === 'mine') return o.waiterId === activeOperatorId;
      if (filter === 'fired') return o.state === 'fired';
      if (filter === 'served') return o.state === 'served';
      return true;
    })
    .filter((o) => {
      if (!query) return true;
      const q = query.toLowerCase();
      return (
        o.number.toLowerCase().includes(q) ||
        (o.table != null && `t${o.table}`.includes(q)) ||
        o.lines.some((l) => l.name.toLowerCase().includes(q))
      );
    });

  const tone = (state: string) =>
    state === 'open' ? 'primary' : state === 'fired' ? 'warning' : 'success';
  const stateLabel = (state: string) =>
    state === 'open' ? 'Ordering' : state === 'fired' ? 'In kitchen' : 'Served · awaiting payment';

  const waiterName = (id?: string) => mockStaff.find((s) => s.id === id)?.name ?? '—';

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Tabs"
          title="Open orders across the floor"
          subtitle="Pick up a tab to add items or take payment. Any cashier can step in."
          onBack={() => navigation.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <View style={{ flex: 1, minWidth: 240 }}>
            <View style={styles.search}>
              <Ionicons name="search" size={16} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by table, ticket, or item"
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
                { value: 'mine', label: 'Mine' },
                { value: 'all', label: 'All' },
                { value: 'fired', label: 'In kitchen' },
                { value: 'served', label: 'Served' },
              ]}
            />
          </View>
        </Stack>

        {list.length === 0 ? (
          <Card>
            <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
              <Ionicons name="checkmark-circle-outline" size={32} color={colors.success} />
              <Text variant="bodyStrong">No tabs in this view</Text>
              <Text variant="small" color={colors.textMuted}>Start a new order from POS home.</Text>
            </Stack>
          </Card>
        ) : (
          <Stack gap="md">
            {list.map((o) => (
              <Pressable
                key={o.id}
                onPress={() =>
                  navigation.navigate(
                    o.state === 'served' ? 'Payment' : 'OrderEntry',
                    { orderId: o.id } as any
                  )
                }
              >
                <Card>
                  <Stack direction="row" align="center" gap="md">
                    <View style={styles.tableBadge}>
                      <Text variant="bodyStrong" color="#FFF">
                        {o.table ? `T${o.table}` : 'BAR'}
                      </Text>
                    </View>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Stack direction="row" align="center" gap="sm">
                        <Text variant="bodyStrong">{o.number}</Text>
                        <Badge label={stateLabel(o.state)} tone={tone(o.state)} dot />
                      </Stack>
                      <Text variant="small" color={colors.textSecondary}>
                        {o.lines.length} items · {waiterName(o.waiterId)} · opened {formatTime(o.openedAt)}
                      </Text>
                      <Text variant="small" color={colors.textMuted} numberOfLines={1}>
                        {o.lines.map((l) => `${l.qty}× ${l.name}`).join(' · ')}
                      </Text>
                    </Stack>
                    <Stack align="flex-end" gap="xs">
                      <Text variant="bodyStrong">{formatNaira(o.total)}</Text>
                      <Stack direction="row" align="center" gap="xs">
                        <Text variant="small" color={colors.primary}>
                          {o.state === 'served' ? 'Take payment' : 'Pick up'}
                        </Text>
                        <Ionicons name="chevron-forward" size={14} color={colors.primary} />
                      </Stack>
                    </Stack>
                  </Stack>
                </Card>
              </Pressable>
            ))}
          </Stack>
        )}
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
  tableBadge: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
