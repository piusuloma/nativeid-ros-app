import React, { useEffect, useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WizardShell } from '../../components/layout/WizardShell';
import { Stack, Card, Text, Input, Button, Badge, Divider } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { SetupStackParamList } from '../../navigation/types';
import { mockIngredients, mockRecipes } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { useApp, DraftRecipeInput } from '../../data/AppContext';

type Props = NativeStackScreenProps<SetupStackParamList, 'Recipes'>;

const ingredientName = (id: string) => mockIngredients.find((i) => i.id === id)?.name ?? '—';
const ingredientUnit = (id: string) => mockIngredients.find((i) => i.id === id)?.unit ?? '';

export const RecipesScreen: React.FC<Props> = ({ navigation }) => {
  const { draftRecipes, setDraftRecipes } = useApp();
  const seeded = useMemo<DraftRecipeInput[]>(
    () =>
      mockRecipes.slice(0, 3).map((r) => ({
        id: r.id,
        name: r.name,
        price: String(r.price),
        ingredients: r.ingredients.map((ing) => ({
          ingredientId: ing.ingredientId,
          amount: String(ing.amount),
        })),
      })),
    []
  );

  const recipes = draftRecipes.length > 0 ? draftRecipes : seeded;

  useEffect(() => {
    if (draftRecipes.length === 0) {
      setDraftRecipes(seeded);
    }
  }, []);

  const [draft, setDraft] = useState<DraftRecipeInput>({
    id: `draft-${Date.now()}`,
    name: '',
    price: '',
    ingredients: [{ ingredientId: mockIngredients[0].id, amount: '' }],
  });

  const draftCost = useMemo(() => {
    return draft.ingredients.reduce((total, ing) => {
      const amt = parseFloat(ing.amount) || 0;
      const cost = mockIngredients.find((m) => m.id === ing.ingredientId)?.costPerUnit ?? 0;
      return total + amt * cost;
    }, 0);
  }, [draft]);

  const saveRecipe = () => {
    if (!draft.name.trim() || !draft.price) return;
    setDraftRecipes([...recipes, { ...draft, id: `r-${Date.now()}` }]);
    setDraft({
      id: `draft-${Date.now()}`,
      name: '',
      price: '',
      ingredients: [{ ingredientId: mockIngredients[0].id, amount: '' }],
    });
  };

  const remove = (id: string) =>
    setDraftRecipes(recipes.filter((r) => r.id !== id));

  const updateIng = (idx: number, patch: Partial<DraftRecipeInput['ingredients'][number]>) => {
    setDraft((d) => ({
      ...d,
      ingredients: d.ingredients.map((ing, i) => (i === idx ? { ...ing, ...patch } : ing)),
    }));
  };

  return (
    <WizardShell
      step={2}
      total={4}
      eyebrow="Setup wizard"
      title="Add your recipes"
      subtitle="Each recipe maps ingredients used. Sales auto-deduct from inventory."
      secondaryLabel="Back"
      onSecondary={() => navigation.goBack()}
      onPrimary={() => navigation.navigate('Inventory')}
      primaryDisabled={recipes.length === 0}
      primaryLabel={`Continue · ${recipes.length} recipe${recipes.length === 1 ? '' : 's'}`}
    >
      <Stack gap="lg">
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
              <Text variant="bodyStrong">Have a list of dishes already?</Text>
              <Text variant="small" color={colors.textSecondary}>
                Paste from a spreadsheet or upload a CSV — we’ll create them in one go.
              </Text>
            </Stack>
            <Button
              title="Bulk import"
              variant="secondary"
              size="sm"
              onPress={() => navigation.navigate('BulkImport', { mode: 'menu' })}
              leftIcon={<Ionicons name="cloud-upload-outline" size={14} color={colors.primary} />}
            />
          </Stack>
        </Card>
        <Card>
          <Stack gap="md">
            <Stack direction="row" align="center" justify="space-between">
              <Text variant="h3">New recipe</Text>
              {draftCost > 0 ? (
                <Badge label={`Cost ${formatNaira(draftCost)}`} tone="primary" />
              ) : null}
            </Stack>
            <Input
              label="Recipe name"
              placeholder="e.g. Jollof Rice"
              value={draft.name}
              onChangeText={(t) => setDraft((d) => ({ ...d, name: t }))}
            />
            <Input
              label="Sell price"
              placeholder="3500"
              keyboardType="numeric"
              leftAdornment={<Text variant="bodyStrong" color={colors.textSecondary}>₦</Text>}
              value={draft.price}
              onChangeText={(t) => setDraft((d) => ({ ...d, price: t.replace(/[^0-9]/g, '') }))}
            />
            <Divider gap={spacing.xs} />
            <Text variant="smallStrong" color={colors.textSecondary}>Ingredients</Text>
            <Stack gap="sm">
              {draft.ingredients.map((ing, idx) => (
                <Card tone="muted" padding="sm" key={`${idx}-${ing.ingredientId}`}>
                  <Stack gap="sm">
                    <Stack direction="row" gap="sm">
                      <View style={{ flex: 1.4 }}>
                        <Text variant="small" color={colors.textSecondary}>Ingredient</Text>
                        <Pressable
                          onPress={() => {
                            const i = mockIngredients.findIndex((m) => m.id === ing.ingredientId);
                            const next = mockIngredients[(i + 1) % mockIngredients.length];
                            updateIng(idx, { ingredientId: next.id });
                          }}
                          style={styles.pickRow}
                        >
                          <Text variant="bodyStrong">{ingredientName(ing.ingredientId)}</Text>
                          <Ionicons name="swap-vertical" size={16} color={colors.textMuted} />
                        </Pressable>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Input
                          label="Amount"
                          placeholder="0"
                          keyboardType="numeric"
                          rightAdornment={
                            <Text variant="small" color={colors.textMuted}>
                              {ingredientUnit(ing.ingredientId)}
                            </Text>
                          }
                          value={ing.amount}
                          onChangeText={(t) => updateIng(idx, { amount: t })}
                        />
                      </View>
                    </Stack>
                    {draft.ingredients.length > 1 ? (
                      <Pressable
                        onPress={() =>
                          setDraft((d) => ({
                            ...d,
                            ingredients: d.ingredients.filter((_, i) => i !== idx),
                          }))
                        }
                        style={{ alignSelf: 'flex-start' }}
                      >
                        <Text variant="small" color={colors.danger}>Remove</Text>
                      </Pressable>
                    ) : null}
                  </Stack>
                </Card>
              ))}
            </Stack>
            <Button
              title="+ Add ingredient"
              variant="ghost"
              onPress={() =>
                setDraft((d) => ({
                  ...d,
                  ingredients: [...d.ingredients, { ingredientId: mockIngredients[0].id, amount: '' }],
                }))
              }
            />
            <Stack direction="row" justify="space-between">
              <Button
                title="Save recipe"
                variant="primary"
                onPress={saveRecipe}
                disabled={!draft.name || !draft.price}
              />
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Your menu</Text>
              <Badge label={`${recipes.length} recipes`} tone="primary" />
            </Stack>
            {recipes.length === 0 ? (
              <Text variant="body" color={colors.textMuted}>
                Saved recipes will appear here.
              </Text>
            ) : (
              <Stack gap="sm">
                {recipes.map((r) => (
                  <View key={r.id} style={styles.recipeRow}>
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyStrong">{r.name}</Text>
                      <Text variant="small" color={colors.textSecondary}>
                        {r.ingredients
                          .map(
                            (ing) =>
                              `${ing.amount}${ingredientUnit(ing.ingredientId)} ${ingredientName(ing.ingredientId)}`
                          )
                          .join(' · ')}
                      </Text>
                    </View>
                    <Text variant="bodyStrong">{formatNaira(Number(r.price) || 0)}</Text>
                    <Pressable onPress={() => remove(r.id)} hitSlop={8} style={{ marginLeft: spacing.md }}>
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </Pressable>
                  </View>
                ))}
              </Stack>
            )}
          </Stack>
        </Card>
      </Stack>
    </WizardShell>
  );
};

const styles = StyleSheet.create({
  pickRow: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    marginTop: 4,
  },
  recipeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
});
