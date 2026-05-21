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
import { mockIngredients, mockRecipes } from '../../data/mock';
import { computeExpectedUsage, computeVariance } from '../../data/engine';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Filter = 'all' | 'flagged' | 'ok';

const ingredient = (id: string) => mockIngredients.find((i) => i.id === id)!;

export const InventoryHomeScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { inventory, orders, transfers } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const expectedUsage = useMemo(
    () => computeExpectedUsage(orders, mockRecipes),
    [orders]
  );

  const rows = useMemo(() => {
    return inventory.map((item) => {
      const breakdown = computeVariance(
        item.ingredientId,
        mockIngredients,
        inventory,
        orders,
        mockRecipes,
        transfers
      );
      return { item, breakdown };
    });
  }, [inventory, orders, transfers]);

  const filtered = rows.filter(({ item, breakdown }) => {
    const name = ingredient(item.ingredientId).name.toLowerCase();
    const matchesQuery = !query || name.includes(query.toLowerCase());
    if (!matchesQuery) return false;
    const flagged = breakdown && Math.abs(breakdown.varianceQty) > 0.01;
    if (filter === 'flagged') return flagged;
    if (filter === 'ok') return !flagged;
    return true;
  });

  const totalValue = rows.reduce((s, { item }) => {
    const cost = ingredient(item.ingredientId).costPerUnit;
    return s + item.actual * cost;
  }, 0);

  const flaggedCount = rows.filter(({ breakdown }) => breakdown && Math.abs(breakdown.varianceQty) > 0.01).length;
  const totalLoss = rows.reduce((s, { breakdown }) => s + (breakdown?.lossValue ?? 0), 0);

  return (
    <Screen maxWidth={1200}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Inventory"
          title="Stock on hand"
          subtitle="Live variance against system-expected. Tap any item to count or investigate."
          right={
            <Button
              title="Count inventory"
              onPress={() => nav.navigate('CountInventory', {})}
              leftIcon={<Ionicons name="add" size={16} color="#FFF" />}
            />
          }
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile label="Inventory value" value={formatNaira(totalValue)} icon="cube-outline" />
          <StatTile
            label="Items flagged"
            value={`${flaggedCount}/${rows.length}`}
            tone={flaggedCount ? 'danger' : 'success'}
            caption={flaggedCount ? 'Count to resolve' : 'All accurate'}
            icon="alert-circle-outline"
          />
          <StatTile
            label="Estimated loss"
            value={formatNaira(totalLoss)}
            tone={totalLoss ? 'danger' : 'success'}
            icon="trending-down"
          />
          <StatTile
            label="Auto-deductions"
            value={String(orders.filter((o) => o.state !== 'voided').length)}
            caption="From today’s orders"
            icon="git-network-outline"
          />
        </Stack>

        <Card>
          <Stack gap="md">
            <Stack direction="row" gap="md" wrap>
              <View style={{ flex: 1, minWidth: 240 }}>
                <View style={styles.search}>
                  <Ionicons name="search" size={16} color={colors.textMuted} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search ingredients"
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
              <View style={{ minWidth: 280 }}>
                <SegmentedControl
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: 'all', label: 'All' },
                    { value: 'flagged', label: 'Flagged' },
                    { value: 'ok', label: 'OK' },
                  ]}
                />
              </View>
            </Stack>
            <Stack gap="xs">
              {filtered.length === 0 ? (
                <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                  <Ionicons name="filter-outline" size={28} color={colors.textMuted} />
                  <Text variant="bodyStrong">No items match this filter</Text>
                </Stack>
              ) : null}
              {filtered.map(({ item, breakdown }) => {
                const ing = ingredient(item.ingredientId);
                const variance = breakdown?.varianceQty ?? 0;
                const off = breakdown && Math.abs(variance) > 0.01;
                const expectedSales = expectedUsage[item.ingredientId]?.qty ?? 0;
                return (
                  <Pressable
                    key={item.ingredientId}
                    onPress={() =>
                      nav.navigate('CountInventory', { ingredientId: item.ingredientId })
                    }
                    style={({ pressed }) => [
                      styles.row,
                      pressed && { backgroundColor: colors.surfaceMuted },
                    ]}
                  >
                    <Stack gap="xs" style={{ flex: 1.6 }}>
                      <Text variant="bodyStrong">{ing.name}</Text>
                      <Text variant="small" color={colors.textSecondary}>
                        {item.actual.toFixed(2)} {ing.unit} on hand · sold {expectedSales.toFixed(2)} {ing.unit} today
                      </Text>
                    </Stack>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text variant="small" color={colors.textMuted}>Expected</Text>
                      <Text variant="bodyStrong">
                        {(breakdown?.expectedRemaining ?? 0).toFixed(2)} {ing.unit}
                      </Text>
                    </Stack>
                    <Stack align="flex-end" gap="xs" style={{ flex: 1 }}>
                      {off ? (
                        <Badge
                          label={`${variance > 0 ? '+' : ''}${variance.toFixed(1)} ${ing.unit}`}
                          tone={variance < 0 ? 'danger' : 'warning'}
                          dot
                        />
                      ) : (
                        <Badge label="OK" tone="success" />
                      )}
                      <Text variant="small" color={colors.textMuted}>
                        Counted {formatRelative(item.lastCountedAt)}
                      </Text>
                    </Stack>
                    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                  </Pressable>
                );
              })}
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
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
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
