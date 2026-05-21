import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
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
  Input,
  Divider,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import {
  mockIngredients,
  mockVariationGroups,
  mockModifierGroups,
} from '../../data/mock';
import { MenuCategory, Recipe } from '../../data/types';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const CATEGORIES: { value: MenuCategory; label: string }[] = [
  { value: 'mains', label: 'Mains' },
  { value: 'sides', label: 'Sides' },
  { value: 'drinks', label: 'Drinks' },
  { value: 'desserts', label: 'Desserts' },
];

const EMOJI_OPTIONS = ['🍚', '🍛', '🍲', '🥩', '🍖', '🐟', '🍌', '🥤', '🍺', '🍷', '🍨', '💧', '🍔', '🍕', '🌮', '🥗'];

const blankIngredient = () => ({
  ingredientId: mockIngredients[0].id,
  amount: 0.1,
});

export const MenuItemEditorScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: { itemId?: string } }, 'params'>>();
  const toast = useToast();
  const { recipes, updateRecipe, createRecipe, deleteRecipe } = useApp();

  const existing = route.params?.itemId
    ? recipes.find((r) => r.id === route.params!.itemId)
    : undefined;
  const isCreate = !existing;

  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [priceStr, setPriceStr] = useState(String(existing?.price ?? ''));
  const [category, setCategory] = useState<MenuCategory>(existing?.category ?? 'mains');
  const [image, setImage] = useState(existing?.image ?? EMOJI_OPTIONS[0]);
  const [variationGroupId, setVariationGroupId] = useState<string | undefined>(
    existing?.variationGroupId
  );
  const [modifierGroupIds, setModifierGroupIds] = useState<string[]>(
    existing?.modifierGroupIds ?? []
  );
  const [ingredients, setIngredients] = useState<{ ingredientId: string; amount: number }[]>(
    existing?.ingredients?.length ? existing.ingredients : [blankIngredient()]
  );

  const ingredient = (id: string) => mockIngredients.find((i) => i.id === id)!;

  const price = parseFloat(priceStr) || 0;

  const totalCost = useMemo(
    () => ingredients.reduce((s, ing) => s + ing.amount * ingredient(ing.ingredientId).costPerUnit, 0),
    [ingredients]
  );

  const margin = price > 0 ? ((price - totalCost) / price) * 100 : 0;
  const marginTone = margin >= 60 ? 'success' : margin >= 40 ? 'warning' : 'danger';

  const canSave = name.trim().length > 0 && price > 0;

  const onSave = () => {
    if (!canSave) {
      toast.show('Add a name and a price before saving', { tone: 'warning' });
      return;
    }
    const payload: Partial<Recipe> = {
      name: name.trim(),
      description: description.trim() || undefined,
      price,
      category,
      image,
      variationGroupId: variationGroupId || undefined,
      modifierGroupIds: modifierGroupIds.length ? modifierGroupIds : undefined,
      ingredients,
    };
    if (isCreate) {
      createRecipe({
        id: `rec-${Date.now()}`,
        name: payload.name!,
        price: payload.price!,
        category: payload.category!,
        ingredients: payload.ingredients!,
        description: payload.description,
        image: payload.image,
        variationGroupId: payload.variationGroupId,
        modifierGroupIds: payload.modifierGroupIds,
      });
      toast.show(`Created ${payload.name}`, { tone: 'success' });
    } else {
      updateRecipe(existing!.id, payload);
      toast.show(`Saved ${payload.name}`, { tone: 'success' });
    }
    nav.goBack();
  };

  const onDelete = () => {
    if (!existing) return;
    deleteRecipe(existing.id);
    toast.show(`Removed ${existing.name}`, {
      tone: 'warning',
      actionLabel: 'Undo',
      onAction: () => createRecipe(existing),
    });
    nav.goBack();
  };

  const toggleModifierGroup = (gid: string) => {
    setModifierGroupIds((prev) =>
      prev.includes(gid) ? prev.filter((id) => id !== gid) : [...prev, gid]
    );
  };

  const updateIngredient = (
    idx: number,
    patch: Partial<{ ingredientId: string; amount: number }>
  ) => {
    setIngredients((arr) => arr.map((ing, i) => (i === idx ? { ...ing, ...patch } : ing)));
  };

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow={isCreate ? 'More · Menu pricing · Create' : 'More · Menu pricing · Edit'}
          title={isCreate ? 'New menu item' : `Edit · ${existing!.name}`}
          subtitle={
            isCreate
              ? 'Add a new dish or drink to your menu. Set the price, recipe, and options.'
              : 'Change anything here. Edits flow into the POS immediately.'
          }
          onBack={() => nav.goBack()}
          right={
            <Stack direction="row" gap="sm">
              {!isCreate ? (
                <Button title="Delete" variant="danger" onPress={onDelete} />
              ) : null}
              <Button
                title={isCreate ? 'Create item' : 'Save changes'}
                onPress={onSave}
                disabled={!canSave}
                leftIcon={<Ionicons name="save-outline" size={14} color="#FFF" />}
              />
            </Stack>
          }
        />

        {/* Basics */}
        <Card>
          <Stack gap="md">
            <Text variant="h3">Basics</Text>
            <Stack direction="row" gap="md" wrap>
              <View style={{ flex: 1, minWidth: 240 }}>
                <Input
                  label="Name"
                  placeholder="e.g. Jollof Rice"
                  value={name}
                  onChangeText={setName}
                />
              </View>
              <View style={{ flex: 1, minWidth: 200 }}>
                <Input
                  label="Sell price"
                  placeholder="3500"
                  keyboardType="numeric"
                  leftAdornment={<Text variant="bodyStrong" color={colors.textSecondary}>₦</Text>}
                  value={priceStr}
                  onChangeText={(t) => setPriceStr(t.replace(/[^0-9.]/g, ''))}
                />
              </View>
            </Stack>
            <Input
              label="Description (optional)"
              placeholder="One short line that appears on the QR menu and receipts"
              value={description}
              onChangeText={setDescription}
            />
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary}>Category</Text>
              <Stack direction="row" gap="sm" wrap>
                {CATEGORIES.map((c) => {
                  const active = category === c.value;
                  return (
                    <Pressable
                      key={c.value}
                      onPress={() => setCategory(c.value)}
                      style={[
                        styles.chip,
                        {
                          borderColor: active ? colors.primary : colors.border,
                          backgroundColor: active ? colors.primaryLight : colors.surface,
                        },
                      ]}
                    >
                      <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                        {c.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </Stack>
            </Stack>
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary}>Icon</Text>
              <Stack direction="row" gap="sm" wrap>
                {EMOJI_OPTIONS.map((e) => {
                  const active = image === e;
                  return (
                    <Pressable
                      key={e}
                      onPress={() => setImage(e)}
                      style={[
                        styles.emojiChip,
                        {
                          borderColor: active ? colors.primary : colors.border,
                          backgroundColor: active ? colors.primaryLight : colors.surface,
                        },
                      ]}
                    >
                      <Text variant="h3">{e}</Text>
                    </Pressable>
                  );
                })}
              </Stack>
            </Stack>
          </Stack>
        </Card>

        {/* Variations */}
        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs" style={{ flex: 1 }}>
                <Text variant="h3">Variations</Text>
                <Text variant="small" color={colors.textSecondary}>
                  A SKU dimension that affects price. Cashier picks one at order time.
                </Text>
              </Stack>
              {variationGroupId ? (
                <Pressable onPress={() => setVariationGroupId(undefined)}>
                  <Text variant="bodyStrong" color={colors.danger}>Remove</Text>
                </Pressable>
              ) : null}
            </Stack>
            <Stack direction="row" gap="sm" wrap>
              <Pressable
                onPress={() => setVariationGroupId(undefined)}
                style={[
                  styles.chip,
                  {
                    borderColor: !variationGroupId ? colors.primary : colors.border,
                    backgroundColor: !variationGroupId ? colors.primaryLight : colors.surface,
                  },
                ]}
              >
                <Text
                  variant="bodyStrong"
                  color={!variationGroupId ? colors.primary : colors.textPrimary}
                >
                  None
                </Text>
              </Pressable>
              {mockVariationGroups.map((g) => {
                const active = variationGroupId === g.id;
                return (
                  <Pressable
                    key={g.id}
                    onPress={() => setVariationGroupId(g.id)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {g.name}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
            {variationGroupId ? (
              <Card tone="muted" padding="sm">
                <Stack gap="xs">
                  <Text variant="smallStrong" color={colors.textSecondary}>Options</Text>
                  {mockVariationGroups
                    .find((g) => g.id === variationGroupId)
                    ?.options.map((opt) => (
                      <Stack key={opt.id} direction="row" justify="space-between">
                        <Text variant="body">{opt.name}</Text>
                        <Text variant="bodyStrong">
                          {opt.priceDelta === 0 ? 'Base price' : `+${formatNaira(opt.priceDelta)}`}
                        </Text>
                      </Stack>
                    ))}
                </Stack>
              </Card>
            ) : null}
          </Stack>
        </Card>

        {/* Modifier groups */}
        <Card>
          <Stack gap="md">
            <Stack gap="xs">
              <Text variant="h3">Modifier groups</Text>
              <Text variant="small" color={colors.textSecondary}>
                Customisations on top of the base item. Tap to attach.
              </Text>
            </Stack>
            <Stack direction="row" gap="sm" wrap>
              {mockModifierGroups.map((g) => {
                const active = modifierGroupIds.includes(g.id);
                return (
                  <Pressable
                    key={g.id}
                    onPress={() => toggleModifierGroup(g.id)}
                    style={[
                      styles.modChip,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Stack gap="xs">
                      <Stack direction="row" align="center" gap="sm">
                        <Ionicons
                          name={active ? 'checkmark-circle' : 'add-circle-outline'}
                          size={16}
                          color={active ? colors.primary : colors.textSecondary}
                        />
                        <Text
                          variant="bodyStrong"
                          color={active ? colors.primary : colors.textPrimary}
                        >
                          {g.name}
                        </Text>
                      </Stack>
                      <Text variant="small" color={colors.textMuted}>
                        {g.min === g.max
                          ? `Pick ${g.min}`
                          : g.min === 0
                          ? `Pick up to ${g.max}`
                          : `Pick ${g.min}–${g.max}`}{' '}
                        · {g.options.length} options
                      </Text>
                    </Stack>
                  </Pressable>
                );
              })}
            </Stack>
          </Stack>
        </Card>

        {/* Recipe */}
        <Card>
          <Stack gap="md">
            <Stack gap="xs">
              <Text variant="h3">Recipe</Text>
              <Text variant="small" color={colors.textSecondary}>
                What gets deducted from inventory when this sells. Tap an ingredient name to swap.
              </Text>
            </Stack>
            <Stack gap="sm">
              {ingredients.map((ing, idx) => {
                const meta = ingredient(ing.ingredientId);
                return (
                  <Stack
                    key={idx}
                    direction="row"
                    align="center"
                    gap="sm"
                    style={styles.recipeRow}
                  >
                    <Pressable
                      onPress={() => {
                        const i = mockIngredients.findIndex((m) => m.id === ing.ingredientId);
                        const next = mockIngredients[(i + 1) % mockIngredients.length];
                        updateIngredient(idx, { ingredientId: next.id });
                      }}
                      style={styles.ingPick}
                    >
                      <Text variant="bodyStrong">{meta.name}</Text>
                      <Ionicons name="swap-vertical" size={14} color={colors.textMuted} />
                    </Pressable>
                    <TextInput
                      value={String(ing.amount)}
                      onChangeText={(t) => {
                        const cleaned = t.replace(/[^0-9.]/g, '');
                        updateIngredient(idx, { amount: parseFloat(cleaned) || 0 });
                      }}
                      keyboardType="numeric"
                      style={styles.amountInput}
                    />
                    <Text variant="bodyStrong" color={colors.textSecondary} style={{ width: 32 }}>
                      {meta.unit}
                    </Text>
                    <Text
                      variant="bodyStrong"
                      style={{ minWidth: 80, textAlign: 'right' }}
                    >
                      {formatNaira(ing.amount * meta.costPerUnit)}
                    </Text>
                    <Pressable
                      onPress={() => setIngredients((arr) => arr.filter((_, i) => i !== idx))}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </Pressable>
                  </Stack>
                );
              })}
            </Stack>
            <Button
              title="+ Add ingredient"
              variant="ghost"
              onPress={() => setIngredients((arr) => [...arr, blankIngredient()])}
            />
          </Stack>
        </Card>

        {/* Summary */}
        <Card tone={marginTone === 'success' ? 'success' : marginTone === 'warning' ? 'warning' : 'danger'}>
          <Stack direction="row" justify="space-between" align="center" wrap>
            <Stack gap="xs">
              <Text variant="smallStrong" color={colors.textSecondary}>Theoretical cost</Text>
              <Text variant="h2">{formatNaira(totalCost)}</Text>
            </Stack>
            <Stack gap="xs">
              <Text variant="smallStrong" color={colors.textSecondary}>Sell price</Text>
              <Text variant="h2">{formatNaira(price)}</Text>
            </Stack>
            <Stack gap="xs">
              <Text variant="smallStrong" color={colors.textSecondary}>Margin</Text>
              <Text
                variant="h2"
                color={
                  marginTone === 'success'
                    ? colors.success
                    : marginTone === 'warning'
                    ? colors.warning
                    : colors.danger
                }
              >
                {Math.round(margin)}%
              </Text>
            </Stack>
            <Badge
              label={marginTone === 'success' ? 'Healthy margin' : marginTone === 'warning' ? 'Tight margin' : 'Below cost?'}
              tone={marginTone}
              dot
            />
          </Stack>
        </Card>

        <Stack direction="row" gap="sm" justify="space-between">
          <Button title="Cancel" variant="ghost" onPress={() => nav.goBack()} />
          <Stack direction="row" gap="sm">
            {!isCreate ? (
              <Button title="Delete item" variant="danger" onPress={onDelete} />
            ) : null}
            <Button
              title={isCreate ? 'Create item' : 'Save changes'}
              size="lg"
              onPress={onSave}
              disabled={!canSave}
              leftIcon={<Ionicons name="save-outline" size={16} color="#FFF" />}
            />
          </Stack>
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  emojiChip: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    minWidth: 180,
  },
  recipeRow: {
    paddingVertical: spacing.xs,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  ingPick: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  amountInput: {
    width: 72,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    textAlign: 'right',
    color: colors.textPrimary,
    fontSize: 14,
    backgroundColor: colors.surface,
  },
});
