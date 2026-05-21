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
  SegmentedControl,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { Recipe } from '../../data/types';
import { useApp } from '../../data/AppContext';

type Filter = 'all' | Recipe['category'];

export const MenuPricingScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { recipes } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const ingredient = (id: string) => mockIngredients.find((i) => i.id === id)!;

  const list = useMemo(
    () =>
      recipes
        .filter((r) => filter === 'all' || r.category === filter)
        .filter((r) => !query || r.name.toLowerCase().includes(query.toLowerCase())),
    [recipes, filter, query]
  );

  const itemCost = (r: Recipe) =>
    r.ingredients.reduce((s, ing) => s + ing.amount * ingredient(ing.ingredientId).costPerUnit, 0);

  const totalSellValue = list.reduce((s, r) => s + r.price, 0);
  const totalCost = list.reduce((s, r) => s + itemCost(r), 0);

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Menu pricing"
          title={`${recipes.length} menu items`}
          subtitle="Prices, ingredient cost, and live margin per dish. Tap any item to edit."
          onBack={() => nav.goBack()}
          right={
            <Stack direction="row" gap="sm">
              <Button
                title="Bulk import"
                variant="ghost"
                onPress={() => nav.navigate('BulkImport' as never, { mode: 'menu' } as never)}
                leftIcon={<Ionicons name="cloud-upload-outline" size={14} color={colors.textPrimary} />}
              />
              <Button
                title="New item"
                onPress={() => nav.navigate('MenuItemEditor' as never, {} as never)}
                leftIcon={<Ionicons name="add" size={14} color="#FFF" />}
              />
            </Stack>
          }
        />

        <Card tone="muted">
          <Stack direction="row" gap="md" wrap>
            <Stack gap="xs" style={{ flex: 1, minWidth: 140 }}>
              <Text variant="smallStrong" color={colors.textSecondary}>Listed sell value</Text>
              <Text variant="h2">{formatNaira(totalSellValue)}</Text>
            </Stack>
            <Stack gap="xs" style={{ flex: 1, minWidth: 140 }}>
              <Text variant="smallStrong" color={colors.textSecondary}>Theoretical cost</Text>
              <Text variant="h2">{formatNaira(totalCost)}</Text>
            </Stack>
            <Stack gap="xs" style={{ flex: 1, minWidth: 140 }}>
              <Text variant="smallStrong" color={colors.textSecondary}>Avg margin</Text>
              <Text variant="h2" color={colors.success}>
                {totalSellValue ? Math.round(((totalSellValue - totalCost) / totalSellValue) * 100) : 0}%
              </Text>
            </Stack>
          </Stack>
        </Card>

        <Stack direction="row" gap="md" wrap>
          <View style={{ flex: 1, minWidth: 240 }}>
            <View style={styles.search}>
              <Ionicons name="search" size={16} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search menu items"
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
                { value: 'mains', label: 'Mains' },
                { value: 'sides', label: 'Sides' },
                { value: 'drinks', label: 'Drinks' },
                { value: 'desserts', label: 'Desserts' },
              ]}
            />
          </View>
        </Stack>

        <Card>
          <Stack gap="sm">
            <Stack direction="row" style={[styles.row, styles.head]}>
              <Text style={{ flex: 1.6 }} variant="smallStrong" color={colors.textSecondary}>Item</Text>
              <Text style={{ flex: 0.8 }} variant="smallStrong" color={colors.textSecondary}>Category</Text>
              <Text style={{ flex: 1 }} variant="smallStrong" color={colors.textSecondary}>Price</Text>
              <Text style={{ flex: 1 }} variant="smallStrong" color={colors.textSecondary}>Cost</Text>
              <Text style={{ flex: 0.8 }} variant="smallStrong" color={colors.textSecondary}>Margin</Text>
              <View style={{ width: 24 }} />
            </Stack>
            {list.map((r) => {
              const cost = itemCost(r);
              const margin = r.price > 0 ? ((r.price - cost) / r.price) * 100 : 0;
              const marginTone = margin >= 60 ? 'success' : margin >= 40 ? 'warning' : 'danger';
              return (
                <Pressable
                  key={r.id}
                  onPress={() =>
                    nav.navigate('MenuItemEditor' as never, { itemId: r.id } as never)
                  }
                  style={({ pressed }) => [
                    styles.row,
                    pressed && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <Stack direction="row" align="center" gap="sm" style={{ flex: 1.6 }}>
                    {r.image ? <Text variant="h3">{r.image}</Text> : null}
                    <Stack gap="xs">
                      <Text variant="bodyStrong">{r.name}</Text>
                      <Text variant="small" color={colors.textMuted}>
                        {r.ingredients.length} ingredient{r.ingredients.length === 1 ? '' : 's'}
                        {r.variationGroupId ? ' · variations' : ''}
                        {r.modifierGroupIds?.length ? ` · ${r.modifierGroupIds.length} modifier groups` : ''}
                      </Text>
                    </Stack>
                  </Stack>
                  <Text variant="small" color={colors.textSecondary} style={{ flex: 0.8 }}>
                    {r.category}
                  </Text>
                  <Text variant="bodyStrong" style={{ flex: 1 }}>{formatNaira(r.price)}</Text>
                  <Text variant="body" color={colors.textSecondary} style={{ flex: 1 }}>
                    {formatNaira(cost)}
                  </Text>
                  <View style={{ flex: 0.8 }}>
                    <Badge label={`${Math.round(margin)}%`} tone={marginTone} dot />
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} style={{ width: 24 }} />
                </Pressable>
              );
            })}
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
