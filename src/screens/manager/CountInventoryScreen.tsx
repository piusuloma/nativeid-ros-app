import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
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
  MathPanel,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients, mockRecipes, mockTransfers } from '../../data/mock';
import { computeVariance } from '../../data/engine';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

export const CountInventoryScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const initialId = (route.params?.ingredientId as string) ?? mockIngredients[11].id;
  const { inventory, orders, transfers, saveCount, alerts } = useApp();
  const toast = useToast();

  const [selectedId, setSelectedId] = useState(initialId);
  const [count, setCount] = useState('');

  const ingredient = useMemo(
    () => mockIngredients.find((i) => i.id === selectedId)!,
    [selectedId]
  );

  const breakdown = useMemo(() => {
    const inv = inventory.map((i) =>
      i.ingredientId === selectedId
        ? {
            ...i,
            actual: parseFloat(count) || i.actual,
          }
        : i
    );
    return computeVariance(selectedId, mockIngredients, inv, orders, mockRecipes, transfers);
  }, [selectedId, count, inventory, orders, transfers]);

  if (!breakdown) {
    return (
      <Screen maxWidth={720}>
        <Text>Loading…</Text>
      </Screen>
    );
  }

  const numericCount = parseFloat(count);
  const hasCount = !Number.isNaN(numericCount);
  const liveVarianceQty = hasCount ? numericCount - breakdown.expectedRemaining : 0;
  const isShort = liveVarianceQty < 0;
  const liveLoss = hasCount && isShort ? Math.abs(liveVarianceQty) * breakdown.costPerUnit : 0;

  const save = () => {
    if (!hasCount) return;
    saveCount(selectedId, numericCount);
    toast.show(
      isShort
        ? `Saved · ${Math.abs(liveVarianceQty).toFixed(2)} ${ingredient.unit} short`
        : 'Saved · count looks healthy',
      { tone: isShort ? 'warning' : 'success' }
    );
    nav.goBack();
  };

  return (
    <Screen maxWidth={760}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Inventory · Count"
          title="Count inventory"
          subtitle="Pick the item, enter what you have. The system computes variance live."
          onBack={() => nav.goBack()}
        />

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>Item</Text>
            <Stack direction="row" gap="sm" wrap>
              {mockIngredients.map((ing) => {
                const active = ing.id === selectedId;
                return (
                  <Pressable
                    key={ing.id}
                    onPress={() => {
                      setSelectedId(ing.id);
                      setCount('');
                    }}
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
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="smallStrong" color={colors.textSecondary}>Expected remaining (system)</Text>
                <Text variant="metric">
                  {breakdown.expectedRemaining.toFixed(2)} {ingredient.unit}
                </Text>
              </Stack>
              <Badge label={ingredient.name} tone="primary" />
            </Stack>
            <Divider gap={spacing.xs} />
            <Input
              label="Your physical count"
              size="lg"
              keyboardType="numeric"
              placeholder="0"
              value={count}
              onChangeText={(t) => setCount(t.replace(/[^0-9.]/g, ''))}
              rightAdornment={
                <Text variant="bodyStrong" color={colors.textSecondary}>
                  {ingredient.unit}
                </Text>
              }
            />
          </Stack>
        </Card>

        <Card
          tone={!hasCount ? 'muted' : liveVarianceQty === 0 ? 'success' : isShort ? 'danger' : 'warning'}
        >
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Variance</Text>
              <Stack align="flex-end" gap="xs">
                <Text
                  variant="metric"
                  color={
                    !hasCount
                      ? colors.textMuted
                      : liveVarianceQty === 0
                      ? colors.success
                      : isShort
                      ? colors.danger
                      : colors.warning
                  }
                >
                  {hasCount
                    ? `${liveVarianceQty > 0 ? '+' : ''}${liveVarianceQty.toFixed(2)} ${ingredient.unit}`
                    : '—'}
                </Text>
                {hasCount && liveVarianceQty !== 0 ? (
                  <Text
                    variant="bodyStrong"
                    color={isShort ? colors.danger : colors.warning}
                  >
                    {isShort ? 'Loss' : 'Surplus'} · {formatNaira(liveLoss)}
                  </Text>
                ) : null}
              </Stack>
            </Stack>
            {hasCount && liveVarianceQty < 0 ? (
              <Stack direction="row" align="center" gap="sm">
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text variant="small" color={colors.danger}>
                  {Math.abs(liveVarianceQty).toFixed(2)} {ingredient.unit} missing — investigate the responsible shift.
                </Text>
              </Stack>
            ) : null}
          </Stack>
        </Card>

        <MathPanel
          defaultOpen
          rows={[
            {
              label: 'Starting stock',
              value: `${breakdown.startingQty} ${ingredient.unit}`,
              operator: '',
              hint: 'Last full count baseline',
            },
            {
              label: 'Expected sales usage',
              value: `${breakdown.expectedSales.toFixed(2)} ${ingredient.unit}`,
              operator: '−',
              tone: 'muted',
              hint:
                breakdown.contributingRecipes.length > 0
                  ? breakdown.contributingRecipes
                      .map((r) => `${r.qty}× ${r.recipeName}`)
                      .join(', ')
                  : 'No paid orders use this ingredient yet',
            },
            {
              label: 'Transfers in',
              value: `${breakdown.transferredIn} ${ingredient.unit}`,
              operator: '+',
              tone: breakdown.transferredIn > 0 ? 'success' : 'muted',
            },
            {
              label: 'Transfers out / wastage',
              value: `${breakdown.transferredOut + breakdown.wastage} ${ingredient.unit}`,
              operator: '−',
              tone: 'muted',
            },
            {
              label: 'Expected remaining',
              value: `${breakdown.expectedRemaining.toFixed(2)} ${ingredient.unit}`,
              operator: '=',
              isResult: true,
            },
            {
              label: 'Your physical count',
              value: hasCount ? `${numericCount} ${ingredient.unit}` : '—',
              operator: '',
              tone: 'muted',
            },
            {
              label: 'Variance',
              value: hasCount
                ? `${liveVarianceQty > 0 ? '+' : ''}${liveVarianceQty.toFixed(2)} ${ingredient.unit}`
                : '—',
              operator: '=',
              isResult: true,
              tone: !hasCount
                ? 'muted'
                : liveVarianceQty === 0
                ? 'success'
                : isShort
                ? 'danger'
                : 'warning',
            },
            {
              label: `Cost per ${ingredient.unit}`,
              value: formatNaira(breakdown.costPerUnit),
              operator: '×',
              tone: 'muted',
            },
            {
              label: 'Estimated loss',
              value: formatNaira(liveLoss),
              operator: '=',
              isResult: true,
              tone: liveLoss > 0 ? 'danger' : 'success',
            },
          ]}
          footnote="Formula · counted − (starting − expected_sales + transfers_in − transfers_out − wastage) = variance. Loss = |variance| × cost when short."
        />

        <Stack direction="row" gap="sm" justify="space-between">
          <Button title="Recount" variant="ghost" onPress={() => setCount('')} />
          <Stack direction="row" gap="sm">
            {hasCount && liveVarianceQty < 0 ? (
              <Button
                title="Investigate"
                variant="danger"
                onPress={() => {
                  const relatedAlert = alerts.find(
                    (a) => a.itemName === ingredient.name && a.status !== 'resolved'
                  ) ?? alerts.find((a) => a.status === 'open') ?? alerts[0];
                  if (relatedAlert) nav.navigate('Investigate', { alertId: relatedAlert.id });
                }}
              />
            ) : null}
            <Button
              title={hasCount && liveVarianceQty === 0 ? 'Save count' : 'Save & continue'}
              onPress={save}
              disabled={!hasCount}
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
});
