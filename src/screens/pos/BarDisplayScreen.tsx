import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  PageHeader,
  Badge,
  Button,
  useToast,
} from '../../components/ui';
import { ActingAsBanner } from '../../components/layout/ActingAsBanner';
import { colors, spacing, radius } from '../../theme';
import { useApp } from '../../data/AppContext';
import { mockStaff } from '../../data/mock';
import { formatRelative } from '../../utils/format';

export const BarDisplayScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { orders, recipes, logActivity } = useApp();

  const drinkRecipeIds = useMemo(
    () => new Set(recipes.filter((r) => r.category === 'drinks').map((r) => r.id)),
    [recipes]
  );

  const isBarOrder = (orderId: string) => {
    const o = orders.find((x) => x.id === orderId);
    if (!o) return false;
    return o.lines.some((l) => drinkRecipeIds.has(l.recipeId));
  };

  const fired = orders
    .filter((o) => o.state === 'fired' || o.state === 'open')
    .filter((o) => isBarOrder(o.id));

  const waiterName = (id?: string) => mockStaff.find((s) => s.id === id)?.name ?? '—';

  const ready = (orderId: string) => {
    const o = orders.find((x) => x.id === orderId);
    logActivity({
      actor: 'Bartender',
      tone: 'success',
      message: `Bar order ${o?.number ?? orderId} poured`,
    });
    toast.show(`Marked ready ${o?.number ?? ''}`, { tone: 'success' });
  };

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <ActingAsBanner />
        <PageHeader
          eyebrow="Bar Display"
          title="Drinks to pour"
          subtitle="Only drinks orders show here. Tap “Pour ready” when the glass is on the tray."
          onBack={() => nav.goBack()}
        />

        {fired.length === 0 ? (
          <Card>
            <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
              <Ionicons name="beer-outline" size={32} color={colors.success} />
              <Text variant="h3">No drinks waiting</Text>
              <Text variant="small" color={colors.textMuted}>
                You're caught up. New bar orders will appear here.
              </Text>
            </Stack>
          </Card>
        ) : (
          <Stack gap="md">
            {fired.map((o) => {
              const drinkLines = o.lines.filter((l) => drinkRecipeIds.has(l.recipeId));
              return (
                <Card key={o.id} tone="warning">
                  <Stack direction="row" justify="space-between" align="center" wrap>
                    <Stack direction="row" align="center" gap="sm">
                      <View style={styles.tableBadge}>
                        <Text variant="bodyStrong" color="#FFF">
                          {o.table ? `T${o.table}` : 'BAR'}
                        </Text>
                      </View>
                      <Stack gap="xs">
                        <Text variant="bodyStrong">{o.number}</Text>
                        <Text variant="small" color={colors.textSecondary}>
                          {waiterName(o.waiterId)} · fired {formatRelative(o.firedAt ?? o.openedAt)}
                        </Text>
                      </Stack>
                    </Stack>
                    <Badge label={`${drinkLines.length} drinks`} tone="primary" />
                  </Stack>
                  <View style={{ marginTop: spacing.md }}>
                    <Stack gap="xs">
                      {drinkLines.map((line) => {
                        const recipe = recipes.find((r) => r.id === line.recipeId);
                        return (
                          <Stack key={line.id} direction="row" align="center" gap="sm">
                            <Text variant="bodyStrong" color={colors.textSecondary} style={{ width: 28 }}>
                              {line.qty}×
                            </Text>
                            <Stack gap="xs" style={{ flex: 1 }}>
                              <Text variant="bodyStrong">
                                {recipe?.image ? `${recipe.image} ` : ''}{line.name}
                                {line.variationLabel ? ` (${line.variationLabel})` : ''}
                              </Text>
                              {recipe?.ingredients ? (
                                <Text variant="small" color={colors.textSecondary}>
                                  Pour: {recipe.ingredients.map((ing) => {
                                    // We can show recipe quantities to help with pour accuracy
                                    return `${ing.amount}× ${ing.ingredientId.replace('ing-', '')}`;
                                  }).join(', ')}
                                </Text>
                              ) : null}
                              {line.modifierLabels.length > 0 ? (
                                <Text variant="small" color={colors.warning}>
                                  Mods: {line.modifierLabels.join(' · ')}
                                </Text>
                              ) : null}
                            </Stack>
                          </Stack>
                        );
                      })}
                    </Stack>
                  </View>
                  <View style={{ marginTop: spacing.md }}>
                    <Button
                      title="Pour ready"
                      variant="success"
                      onPress={() => ready(o.id)}
                      leftIcon={<Ionicons name="checkmark" size={16} color="#FFF" />}
                    />
                  </View>
                </Card>
              );
            })}
          </Stack>
        )}

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">Pour to the recipe</Text>
              <Text variant="small" color={colors.textSecondary}>
                A 50ml pour every time keeps variance low. The system tracks pours against recipe — over-pouring shows up at end of shift.
              </Text>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  tableBadge: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
