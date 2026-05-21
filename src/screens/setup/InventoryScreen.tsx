import React, { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WizardShell } from '../../components/layout/WizardShell';
import { Stack, Card, Text, Input, Badge, Button } from '../../components/ui';
import { colors, spacing } from '../../theme';
import { SetupStackParamList } from '../../navigation/types';
import { mockIngredients } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<SetupStackParamList, 'Inventory'>;

export const InventoryScreen: React.FC<Props> = ({ navigation }) => {
  const { draftRecipes, baselineCounts, setBaselineCount } = useApp();

  const usedIngredientIds = useMemo(() => {
    const ids = new Set<string>();
    draftRecipes.forEach((r) => r.ingredients.forEach((i) => ids.add(i.ingredientId)));
    return Array.from(ids);
  }, [draftRecipes]);

  const fallback = mockIngredients.map((i) => i.id);
  const ingredientIds = usedIngredientIds.length > 0 ? usedIngredientIds : fallback;
  const inferredFromRecipes = usedIngredientIds.length > 0;

  const ingredients = ingredientIds
    .map((id) => mockIngredients.find((i) => i.id === id)!)
    .filter(Boolean);

  const [counts, setCounts] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const [id, qty] of Object.entries(baselineCounts)) {
      init[id] = String(qty);
    }
    return init;
  });

  const totalValue = useMemo(() => {
    return ingredients.reduce((sum, ing) => {
      const qty = parseFloat(counts[ing.id]) || 0;
      return sum + qty * ing.costPerUnit;
    }, 0);
  }, [counts, ingredients]);

  const filledCount = ingredients.filter((ing) => counts[ing.id]).length;
  const allFilled = filledCount === ingredients.length && ingredients.length > 0;

  const recipeUsing = (ingredientId: string) => {
    const usingRecipes = draftRecipes.filter((r) =>
      r.ingredients.some((i) => i.ingredientId === ingredientId)
    );
    if (usingRecipes.length === 0) return null;
    return usingRecipes
      .slice(0, 2)
      .map((r) => r.name)
      .join(', ') + (usingRecipes.length > 2 ? '…' : '');
  };

  return (
    <WizardShell
      step={3}
      total={4}
      eyebrow="Setup wizard"
      title="Count your inventory"
      subtitle={
        inferredFromRecipes
          ? `Just the ingredients used by your ${draftRecipes.length} recipe${draftRecipes.length === 1 ? '' : 's'}. Enter today’s on-hand amount.`
          : 'Enter what’s physically on hand right now. This is your starting baseline.'
      }
      secondaryLabel="Back"
      onSecondary={() => navigation.goBack()}
      onPrimary={() => navigation.navigate('Staff')}
      primaryDisabled={!allFilled}
      primaryLabel={
        allFilled ? 'Continue' : `Continue · ${filledCount}/${ingredients.length} counted`
      }
    >
      <Stack gap="md">
        <Card tone="muted" padding="md">
          <Stack direction="row" align="center" gap="md">
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: colors.primaryLight,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
            </View>
            <Stack gap="xs" style={{ flex: 1 }}>
              <Text variant="bodyStrong">Already have a stock list?</Text>
              <Text variant="small" color={colors.textSecondary}>
                Bulk-import ingredients with their unit, cost, and opening qty.
              </Text>
            </Stack>
            <Button
              title="Bulk import"
              variant="secondary"
              size="sm"
              onPress={() => navigation.navigate('BulkImport', { mode: 'inventory' })}
              leftIcon={<Ionicons name="cloud-upload-outline" size={14} color={colors.primary} />}
            />
          </Stack>
        </Card>

        <Card tone={inferredFromRecipes ? 'muted' : 'warning'}>
          <Stack direction="row" align="center" gap="md">
            <View style={styles.icon}>
              <Ionicons
                name={inferredFromRecipes ? 'link-outline' : 'bulb-outline'}
                size={20}
                color={colors.primary}
              />
            </View>
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">
                {inferredFromRecipes
                  ? `Pulled from your recipes · ${ingredients.length} ingredient${ingredients.length === 1 ? '' : 's'}`
                  : 'Add recipes first for the best experience'}
              </Text>
              <Text variant="small" color={colors.textSecondary}>
                {inferredFromRecipes
                  ? 'Variance detection will compare these baselines against expected usage. Be honest — guesses cause false alarms.'
                  : 'We loaded a default list. Go back to add recipes so we can show only what you need to count.'}
              </Text>
            </Stack>
            {!inferredFromRecipes ? (
              <Button
                title="Add recipes"
                size="sm"
                variant="secondary"
                onPress={() => navigation.navigate('Recipes')}
              />
            ) : null}
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">
                {inferredFromRecipes ? 'Ingredients from your recipes' : 'Ingredients'}
              </Text>
              <Badge
                label={`Stock value ${formatNaira(totalValue)}`}
                tone={totalValue > 0 ? 'primary' : 'neutral'}
              />
            </Stack>
            <Stack gap="sm">
              {ingredients.map((ing) => {
                const using = recipeUsing(ing.id);
                return (
                  <Stack
                    key={ing.id}
                    direction="row"
                    align="center"
                    gap="md"
                    style={styles.row}
                  >
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyStrong">{ing.name}</Text>
                      <Text variant="small" color={colors.textSecondary}>
                        {formatNaira(ing.costPerUnit)} / {ing.unit}
                        {using ? ` · used in ${using}` : ''}
                      </Text>
                    </View>
                    <View style={{ width: 140 }}>
                      <Input
                        placeholder="0"
                        keyboardType="numeric"
                        value={counts[ing.id] || ''}
                        onChangeText={(t) => {
                          const clean = t.replace(/[^0-9.]/g, '');
                          setCounts((c) => ({ ...c, [ing.id]: clean }));
                          const numeric = parseFloat(clean);
                          if (!Number.isNaN(numeric)) {
                            setBaselineCount(ing.id, numeric);
                          }
                        }}
                        rightAdornment={
                          <Text variant="small" color={colors.textMuted}>
                            {ing.unit}
                          </Text>
                        }
                      />
                    </View>
                  </Stack>
                );
              })}
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </WizardShell>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
