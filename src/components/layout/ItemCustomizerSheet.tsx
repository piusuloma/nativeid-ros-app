import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Modal,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, Button, Badge, Stack, Divider } from '../ui';
import { colors, spacing, radius } from '../../theme';
import { Recipe, VariationGroup, ModifierGroup, ModifierOption } from '../../data/types';
import { mockVariationGroups, mockModifierGroups } from '../../data/mock';
import { formatNaira } from '../../utils/format';

export interface ItemCustomizerResult {
  recipeId: string;
  variationOptionId?: string;
  modifierOptionIds: string[];
  qty: number;
  note?: string;
}

export interface ItemCustomizerSheetProps {
  recipe: Recipe | null;
  onClose: () => void;
  onConfirm: (result: ItemCustomizerResult) => void;
}

export const ItemCustomizerSheet: React.FC<ItemCustomizerSheetProps> = ({
  recipe,
  onClose,
  onConfirm,
}) => {
  const visible = recipe != null;
  const slide = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    Animated.timing(slide, {
      toValue: visible ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, slide]);

  const variationGroup: VariationGroup | undefined =
    recipe?.variationGroupId
      ? mockVariationGroups.find((g) => g.id === recipe.variationGroupId)
      : undefined;

  const modifierGroups: ModifierGroup[] = useMemo(() => {
    if (!recipe) return [];
    return (recipe.modifierGroupIds ?? [])
      .map((gid) => mockModifierGroups.find((g) => g.id === gid))
      .filter((g): g is ModifierGroup => !!g);
  }, [recipe]);

  const [variationId, setVariationId] = useState<string | undefined>();
  const [selectedMods, setSelectedMods] = useState<string[]>([]);
  const [qty, setQty] = useState(1);

  // Reset selections when recipe changes
  useEffect(() => {
    if (!recipe) return;
    setQty(1);
    setSelectedMods([]);
    if (variationGroup) {
      const def = variationGroup.options.find((o) => o.isDefault) ?? variationGroup.options[0];
      setVariationId(def?.id);
    } else {
      setVariationId(undefined);
    }
  }, [recipe?.id]);

  const validations = useMemo(() => {
    const issues: string[] = [];
    if (variationGroup?.required && !variationId) {
      issues.push(`Pick a ${variationGroup.name.toLowerCase()}.`);
    }
    for (const g of modifierGroups) {
      const picksInGroup = selectedMods.filter((id) => g.options.some((o) => o.id === id)).length;
      if (picksInGroup < g.min) {
        issues.push(`Pick at least ${g.min} from "${g.name}".`);
      }
      if (picksInGroup > g.max) {
        issues.push(`Pick at most ${g.max} from "${g.name}".`);
      }
    }
    return issues;
  }, [variationGroup, variationId, modifierGroups, selectedMods]);

  const variationDelta = useMemo(() => {
    if (!variationGroup || !variationId) return 0;
    return variationGroup.options.find((o) => o.id === variationId)?.priceDelta ?? 0;
  }, [variationGroup, variationId]);

  const modifierDelta = useMemo(() => {
    let total = 0;
    for (const g of modifierGroups) {
      for (const opt of g.options) {
        if (selectedMods.includes(opt.id)) total += opt.priceDelta;
      }
    }
    return total;
  }, [modifierGroups, selectedMods]);

  if (!recipe) return null;

  const basePrice = recipe.price;
  const unit = basePrice + variationDelta + modifierDelta;
  const total = unit * qty;
  const canConfirm = validations.length === 0;

  const toggleMod = (g: ModifierGroup, opt: ModifierOption) => {
    setSelectedMods((prev) => {
      const inOther = prev.filter((id) => !g.options.some((o) => o.id === id));
      const inThisGroup = prev.filter((id) => g.options.some((o) => o.id === id));

      const alreadySelected = inThisGroup.includes(opt.id);

      if (g.max === 1) {
        return [...inOther, alreadySelected ? null : opt.id].filter(Boolean) as string[];
      }
      if (alreadySelected) {
        return prev.filter((id) => id !== opt.id);
      }
      if (inThisGroup.length >= g.max) {
        // replace oldest in this group
        return [...inOther, ...inThisGroup.slice(1), opt.id];
      }
      return [...prev, opt.id];
    });
  };

  const submit = () => {
    if (!canConfirm) return;
    onConfirm({
      recipeId: recipe.id,
      variationOptionId: variationId,
      modifierOptionIds: selectedMods,
      qty,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Animated.View
          style={[
            styles.sheet,
            {
              opacity: slide,
              transform: [
                {
                  translateY: slide.interpolate({
                    inputRange: [0, 1],
                    outputRange: [40, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Pressable onPress={(e) => e.stopPropagation()} style={{ flex: 1 }}>
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            <Stack gap="md" style={{ padding: spacing.lg, paddingBottom: spacing.md }}>
              <Stack direction="row" justify="space-between" align="flex-start">
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Stack direction="row" align="center" gap="sm">
                    {recipe.image ? <Text variant="h2">{recipe.image}</Text> : null}
                    <Text variant="h1">{recipe.name}</Text>
                  </Stack>
                  {recipe.description ? (
                    <Text variant="body" color={colors.textSecondary}>
                      {recipe.description}
                    </Text>
                  ) : null}
                </Stack>
                <Pressable onPress={onClose} hitSlop={8}>
                  <Ionicons name="close" size={22} color={colors.textSecondary} />
                </Pressable>
              </Stack>
              <Stack direction="row" align="center" gap="sm">
                <Badge label={`Base ${formatNaira(basePrice)}`} tone="primary" />
                {variationGroup ? <Badge label={variationGroup.name} tone="neutral" /> : null}
                {modifierGroups.length > 0 ? (
                  <Badge label={`${modifierGroups.length} option${modifierGroups.length > 1 ? 's' : ''}`} tone="neutral" />
                ) : null}
              </Stack>
            </Stack>
            <Divider gap={0} />

            <View style={styles.body}>
              {variationGroup ? (
                <Stack gap="sm">
                  <Stack direction="row" justify="space-between" align="center">
                    <Text variant="h3">{variationGroup.name}</Text>
                    {variationGroup.required ? (
                      <Badge label="Required" tone="warning" />
                    ) : (
                      <Badge label="Optional" tone="neutral" />
                    )}
                  </Stack>
                  <Stack gap="sm">
                    {variationGroup.options.map((opt) => {
                      const active = variationId === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setVariationId(opt.id)}
                          style={[
                            styles.row,
                            {
                              borderColor: active ? colors.primary : colors.border,
                              backgroundColor: active ? colors.primaryLight : colors.surface,
                            },
                          ]}
                        >
                          <View style={[styles.radio, active && styles.radioActive]}>
                            {active ? <View style={styles.radioDot} /> : null}
                          </View>
                          <Text
                            variant="bodyStrong"
                            color={active ? colors.primary : colors.textPrimary}
                            style={{ flex: 1 }}
                          >
                            {opt.name}
                          </Text>
                          <Text
                            variant="bodyStrong"
                            color={opt.priceDelta === 0 ? colors.textMuted : colors.textPrimary}
                          >
                            {opt.priceDelta === 0 ? 'Included' : `+${formatNaira(opt.priceDelta)}`}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </Stack>
                </Stack>
              ) : null}

              {modifierGroups.map((g) => {
                const picksInGroup = selectedMods.filter((id) =>
                  g.options.some((o) => o.id === id)
                ).length;
                const requirementLabel =
                  g.min === g.max
                    ? `Pick ${g.min}`
                    : g.min === 0
                    ? `Pick up to ${g.max}`
                    : `Pick ${g.min}–${g.max}`;
                return (
                  <Stack key={g.id} gap="sm" style={{ marginTop: spacing.lg }}>
                    <Stack direction="row" justify="space-between" align="center">
                      <Text variant="h3">{g.name}</Text>
                      <Badge
                        label={`${requirementLabel} · ${picksInGroup} selected`}
                        tone={
                          picksInGroup < g.min
                            ? 'warning'
                            : picksInGroup > g.max
                            ? 'danger'
                            : 'success'
                        }
                      />
                    </Stack>
                    <Stack gap="sm">
                      {g.options.map((opt) => {
                        const active = selectedMods.includes(opt.id);
                        const multi = g.max > 1;
                        return (
                          <Pressable
                            key={opt.id}
                            onPress={() => toggleMod(g, opt)}
                            style={[
                              styles.row,
                              {
                                borderColor: active ? colors.primary : colors.border,
                                backgroundColor: active ? colors.primaryLight : colors.surface,
                              },
                            ]}
                          >
                            {multi ? (
                              <View style={[styles.check, active && styles.checkActive]}>
                                {active ? <Ionicons name="checkmark" size={12} color="#FFF" /> : null}
                              </View>
                            ) : (
                              <View style={[styles.radio, active && styles.radioActive]}>
                                {active ? <View style={styles.radioDot} /> : null}
                              </View>
                            )}
                            <Text
                              variant="bodyStrong"
                              color={active ? colors.primary : colors.textPrimary}
                              style={{ flex: 1 }}
                            >
                              {opt.name}
                            </Text>
                            <Text
                              variant="bodyStrong"
                              color={opt.priceDelta === 0 ? colors.textMuted : colors.textPrimary}
                            >
                              {opt.priceDelta === 0 ? 'Free' : `+${formatNaira(opt.priceDelta)}`}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </Stack>
                  </Stack>
                );
              })}
            </View>

            <Divider gap={0} />
            <Stack gap="md" style={styles.footer}>
              <Stack direction="row" align="center" justify="space-between">
                <Stack direction="row" align="center" gap="sm">
                  <Pressable
                    onPress={() => setQty((q) => Math.max(1, q - 1))}
                    style={styles.step}
                  >
                    <Ionicons name="remove" size={18} color={colors.textPrimary} />
                  </Pressable>
                  <Text variant="h2" style={{ width: 32, textAlign: 'center' }}>
                    {qty}
                  </Text>
                  <Pressable onPress={() => setQty((q) => q + 1)} style={styles.step}>
                    <Ionicons name="add" size={18} color={colors.textPrimary} />
                  </Pressable>
                </Stack>
                <Stack align="flex-end" gap="xs">
                  <Text variant="small" color={colors.textSecondary}>
                    {qty} × {formatNaira(unit)}
                  </Text>
                  <Text variant="metric">{formatNaira(total)}</Text>
                </Stack>
              </Stack>
              {validations.length > 0 ? (
                <Stack gap="xs">
                  {validations.map((msg) => (
                    <Stack key={msg} direction="row" align="center" gap="sm">
                      <Ionicons name="alert-circle" size={14} color={colors.warning} />
                      <Text variant="small" color={colors.warning}>
                        {msg}
                      </Text>
                    </Stack>
                  ))}
                </Stack>
              ) : null}
              <Stack direction="row" gap="sm">
                <Button title="Cancel" variant="ghost" onPress={onClose} />
                <Button
                  title={canConfirm ? `Add ${formatNaira(total)}` : 'Complete options'}
                  size="lg"
                  fullWidth
                  disabled={!canConfirm}
                  onPress={submit}
                />
              </Stack>
            </Stack>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,20,18,0.45)',
    justifyContent: 'flex-end',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    maxHeight: 480,
    overflow: 'scroll',
  },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  check: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  step: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
