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
import { Customer } from '../../data/types';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Filter = 'all' | 'platinum' | 'gold' | 'silver' | 'bronze' | 'lapsed';

const tierTone = (t: Customer['tier']) =>
  t === 'platinum' ? 'primary' : t === 'gold' ? 'warning' : t === 'silver' ? 'neutral' : 'neutral';

const tierEmoji = (t: Customer['tier']) =>
  t === 'platinum' ? '💎' : t === 'gold' ? '🥇' : t === 'silver' ? '🥈' : '🥉';

const daysSinceVisit = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

export const CustomersScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { customers } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return customers
      .filter((c) => {
        if (filter === 'lapsed') return daysSinceVisit(c.lastVisit) >= 30;
        if (filter !== 'all') return c.tier === filter;
        return true;
      })
      .filter((c) => {
        if (!query) return true;
        const q = query.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.phone.includes(q);
      });
  }, [customers, filter, query]);

  const totalRegulars = customers.filter((c) => c.visits >= 10).length;
  const totalSpent = customers.reduce((s, c) => s + c.totalSpent, 0);

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Customers"
          title="Your regulars"
          subtitle="See who keeps coming back, what they like, who's gone quiet."
          onBack={() => nav.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Regulars"
            value={String(totalRegulars)}
            caption="Visited 10+ times"
            icon="people-outline"
          />
          <StatTile
            label="Total spent"
            value={formatNaira(totalSpent)}
            caption={`${customers.length} customers all time`}
            icon="wallet-outline"
          />
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <View style={{ flex: 1, minWidth: 240 }}>
            <View style={styles.search}>
              <Ionicons name="search" size={16} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by name or phone"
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
          <View style={{ minWidth: 420 }}>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'platinum', label: '💎 Top' },
                { value: 'gold', label: '🥇 Gold' },
                { value: 'silver', label: '🥈 Silver' },
                { value: 'lapsed', label: 'Gone quiet' },
              ]}
            />
          </View>
        </Stack>

        <Stack gap="md">
          {filtered.length === 0 ? (
            <Card>
              <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                <Ionicons name="search-outline" size={28} color={colors.textMuted} />
                <Text variant="bodyStrong">No customers match this</Text>
              </Stack>
            </Card>
          ) : (
            filtered.map((c) => {
              const days = daysSinceVisit(c.lastVisit);
              const lapsed = days >= 30;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => nav.navigate('CustomerDetail' as never, { id: c.id } as never)}
                >
                  <Card tone={lapsed ? 'warning' : 'default'}>
                    <Stack direction="row" align="center" gap="md">
                      <View style={styles.avatar}>
                        <Text variant="bodyStrong" color="#FFF">
                          {c.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                        </Text>
                      </View>
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Stack direction="row" align="center" gap="sm" wrap>
                          <Text variant="bodyStrong">{c.name}</Text>
                          <Badge label={`${tierEmoji(c.tier)} ${c.tier}`} tone={tierTone(c.tier)} />
                          {lapsed ? <Badge label={`Gone ${days}d`} tone="warning" dot /> : null}
                        </Stack>
                        <Text variant="small" color={colors.textSecondary}>
                          {c.visits} visits · {formatNaira(c.totalSpent)} all time · {formatNaira(c.loyaltyPoints)} points
                        </Text>
                        <Text variant="small" color={colors.textMuted}>
                          {c.phone} · Last in {formatRelative(c.lastVisit)}
                        </Text>
                      </Stack>
                      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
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
