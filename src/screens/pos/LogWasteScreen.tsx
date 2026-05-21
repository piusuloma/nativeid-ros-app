import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Badge,
  Divider,
  Input,
  useToast,
} from '../../components/ui';
import { ActingAsBanner } from '../../components/layout/ActingAsBanner';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients, mockStaff } from '../../data/mock';
import { useApp } from '../../data/AppContext';

type Reason =
  | 'spoilage'
  | 'overcook'
  | 'drop'
  | 'return'
  | 'tasting'
  | 'expiry'
  | 'other';

const reasons: { id: Reason; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'spoilage', label: 'Spoilage', icon: 'leaf-outline' },
  { id: 'overcook', label: 'Overcooked', icon: 'flame-outline' },
  { id: 'drop', label: 'Dropped / accident', icon: 'sad-outline' },
  { id: 'return', label: 'Customer return', icon: 'return-up-back-outline' },
  { id: 'tasting', label: 'Tasting / sample', icon: 'restaurant-outline' },
  { id: 'expiry', label: 'Expired', icon: 'time-outline' },
  { id: 'other', label: 'Other', icon: 'help-outline' },
];

export const LogWasteScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { activeOperatorId, logActivity } = useApp();
  const cook = mockStaff.find((s) => s.id === activeOperatorId) ?? mockStaff[3];

  const [ingredientId, setIngredientId] = useState(mockIngredients[0].id);
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState<Reason>('spoilage');
  const [note, setNote] = useState('');

  const ingredient = useMemo(
    () => mockIngredients.find((i) => i.id === ingredientId)!,
    [ingredientId]
  );

  const numericQty = parseFloat(qty);
  const canSave = !Number.isNaN(numericQty) && numericQty > 0;

  const save = () => {
    if (!canSave) return;
    logActivity({
      actor: cook.name,
      tone: 'warning',
      message: `Logged waste · ${numericQty}${ingredient.unit} ${ingredient.name} (${reason})`,
    });
    toast.show(`Logged ${numericQty}${ingredient.unit} of ${ingredient.name} as waste`, {
      tone: 'warning',
    });
    nav.goBack();
  };

  return (
    <Screen maxWidth={760}>
      <Stack gap="lg">
        <ActingAsBanner />
        <PageHeader
          eyebrow="Kitchen · Food waste"
          title="Log food waste"
          subtitle="Honest waste logs keep variance accurate. No financial impact shown to you — just record what happened."
          onBack={() => nav.goBack()}
        />

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>Item</Text>
            <Stack direction="row" gap="sm" wrap>
              {mockIngredients.slice(0, 12).map((ing) => {
                const active = ing.id === ingredientId;
                return (
                  <Pressable
                    key={ing.id}
                    onPress={() => setIngredientId(ing.id)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {ing.name}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Input
              label="Quantity"
              keyboardType="numeric"
              size="lg"
              placeholder="0"
              value={qty}
              onChangeText={(t) => setQty(t.replace(/[^0-9.]/g, ''))}
              rightAdornment={
                <Text variant="bodyStrong" color={colors.textSecondary}>
                  {ingredient.unit}
                </Text>
              }
            />
            <Divider gap={spacing.xs} />
            <Text variant="smallStrong" color={colors.textSecondary}>Reason</Text>
            <Stack direction="row" gap="sm" wrap>
              {reasons.map((r) => {
                const active = r.id === reason;
                return (
                  <Pressable
                    key={r.id}
                    onPress={() => setReason(r.id)}
                    style={[
                      styles.reason,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Ionicons
                      name={r.icon}
                      size={16}
                      color={active ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      variant="bodyStrong"
                      color={active ? colors.primary : colors.textPrimary}
                    >
                      {r.label}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
            <Input
              label="What happened? (optional)"
              placeholder="e.g. tray slipped on the way to plating"
              value={note}
              onChangeText={setNote}
            />
          </Stack>
        </Card>

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
            <Text variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
              Honest waste logs help everyone. Variance without a logged reason flags as “unexplained” and triggers a manager investigation. Logged waste is treated as accounted-for.
            </Text>
          </Stack>
        </Card>

        <Stack direction="row" justify="space-between" gap="sm">
          <Button title="Cancel" variant="ghost" onPress={() => nav.goBack()} />
          <Button
            title="Log waste"
            disabled={!canSave}
            onPress={save}
            leftIcon={<Ionicons name="save-outline" size={16} color="#FFF" />}
          />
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
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
