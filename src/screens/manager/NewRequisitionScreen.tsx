import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Input,
  Badge,
  Divider,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients, mockStaff } from '../../data/mock';
import { RequisitionLine } from '../../data/types';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Department = 'kitchen' | 'bar' | 'lounge' | 'cleaning' | 'admin';
const departments: { id: Department; label: string; emoji: string }[] = [
  { id: 'kitchen', label: 'Kitchen', emoji: '🍳' },
  { id: 'bar', label: 'Bar', emoji: '🍺' },
  { id: 'lounge', label: 'Lounge', emoji: '🛋️' },
  { id: 'cleaning', label: 'Cleaning', emoji: '🧹' },
  { id: 'admin', label: 'Admin', emoji: '🗂️' },
];

export const NewRequisitionScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { createRequisition, activeOperatorId } = useApp();

  const [department, setDepartment] = useState<Department>('kitchen');
  const [urgency, setUrgency] = useState<'normal' | 'urgent'>('normal');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<RequisitionLine[]>([
    { ingredientId: mockIngredients[0].id, qty: 1, unit: mockIngredients[0].unit },
  ]);

  const ingredient = (id: string) => mockIngredients.find((i) => i.id === id);

  const totalCost = useMemo(
    () =>
      lines.reduce((s, line) => {
        const ing = ingredient(line.ingredientId);
        return s + (ing ? ing.costPerUnit * line.qty : 0);
      }, 0),
    [lines]
  );

  const updateLine = (idx: number, patch: Partial<RequisitionLine>) => {
    setLines((arr) =>
      arr.map((l, i) => {
        if (i !== idx) return l;
        const merged = { ...l, ...patch };
        if (patch.ingredientId) {
          const ing = ingredient(patch.ingredientId);
          if (ing) merged.unit = ing.unit;
        }
        return merged;
      })
    );
  };

  const addLine = () =>
    setLines((arr) => [
      ...arr,
      { ingredientId: mockIngredients[0].id, qty: 1, unit: mockIngredients[0].unit },
    ]);

  const removeLine = (idx: number) =>
    setLines((arr) => (arr.length > 1 ? arr.filter((_, i) => i !== idx) : arr));

  const canSubmit = lines.length > 0 && lines.every((l) => l.qty > 0);

  const submit = () => {
    if (!canSubmit) return;
    createRequisition({
      department,
      requesterId: activeOperatorId,
      lines,
      urgency,
      notes: notes.trim() || undefined,
      totalCost,
    });
    toast.show('Request sent for approval', { tone: 'success' });
    nav.goBack();
  };

  return (
    <Screen maxWidth={760}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Requisitions · New"
          title="Ask for stock"
          subtitle="Tell the manager what you need. They’ll say yes or no."
          onBack={() => nav.goBack()}
        />

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>For which area?</Text>
            <Stack direction="row" gap="sm" wrap>
              {departments.map((d) => {
                const active = department === d.id;
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => setDepartment(d.id)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {d.emoji} {d.label}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>

            <Stack direction="row" align="center" gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary} style={{ flex: 1 }}>
                Need it soon?
              </Text>
              <Pressable
                onPress={() => setUrgency('normal')}
                style={[
                  styles.chip,
                  {
                    borderColor: urgency === 'normal' ? colors.primary : colors.border,
                    backgroundColor: urgency === 'normal' ? colors.primaryLight : colors.surface,
                  },
                ]}
              >
                <Text variant="bodyStrong" color={urgency === 'normal' ? colors.primary : colors.textPrimary}>
                  Normal
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setUrgency('urgent')}
                style={[
                  styles.chip,
                  {
                    borderColor: urgency === 'urgent' ? colors.warning : colors.border,
                    backgroundColor: urgency === 'urgent' ? colors.warningLight : colors.surface,
                  },
                ]}
              >
                <Text variant="bodyStrong" color={urgency === 'urgent' ? colors.warning : colors.textPrimary}>
                  ⚡ Urgent
                </Text>
              </Pressable>
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">What do you need?</Text>
              <Badge label={`${lines.length} items`} tone="primary" />
            </Stack>
            <Stack gap="sm">
              {lines.map((line, idx) => {
                const ing = ingredient(line.ingredientId);
                const cost = ing ? ing.costPerUnit * line.qty : 0;
                return (
                  <View key={idx} style={styles.lineCard}>
                    <Stack direction="row" align="center" gap="md">
                      <Pressable
                        onPress={() => {
                          const i = mockIngredients.findIndex((m) => m.id === line.ingredientId);
                          const next = mockIngredients[(i + 1) % mockIngredients.length];
                          updateLine(idx, { ingredientId: next.id, unit: next.unit });
                        }}
                        style={styles.pickRow}
                      >
                        <Text variant="bodyStrong">{ing?.name ?? '—'}</Text>
                        <Ionicons name="swap-vertical" size={14} color={colors.textMuted} />
                      </Pressable>
                      <View style={{ width: 90 }}>
                        <Input
                          placeholder="0"
                          keyboardType="numeric"
                          value={String(line.qty)}
                          onChangeText={(t) => {
                            const q = parseFloat(t.replace(/[^0-9.]/g, '')) || 0;
                            updateLine(idx, { qty: q });
                          }}
                          rightAdornment={
                            <Text variant="small" color={colors.textMuted}>{line.unit}</Text>
                          }
                        />
                      </View>
                      <Pressable onPress={() => removeLine(idx)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={18} color={colors.danger} />
                      </Pressable>
                    </Stack>
                    <Stack direction="row" justify="space-between" align="center" style={{ marginTop: spacing.sm }}>
                      <Text variant="small" color={colors.textMuted}>
                        Value: {formatNaira(cost)}
                      </Text>
                      <TextInput
                        value={line.reason ?? ''}
                        onChangeText={(t) => updateLine(idx, { reason: t.slice(0, 60) })}
                        placeholder="Reason (optional)"
                        placeholderTextColor={colors.textMuted}
                        style={styles.reasonInline}
                      />
                    </Stack>
                  </View>
                );
              })}
              <Button title="+ Add another item" variant="ghost" onPress={addLine} fullWidth />
            </Stack>
            <Divider gap={spacing.xs} />
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="bodyStrong">Total value</Text>
              <Text variant="metric">{formatNaira(totalCost)}</Text>
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="sm">
            <Text variant="smallStrong" color={colors.textSecondary}>Anything else? (optional)</Text>
            <TextInput
              multiline
              value={notes}
              onChangeText={(t) => setNotes(t.slice(0, 280))}
              placeholder="e.g. Need this before 6pm for the wedding"
              placeholderTextColor={colors.textMuted}
              style={styles.notes}
            />
          </Stack>
        </Card>

        <Stack direction="row" justify="space-between" gap="sm">
          <Button title="Cancel" variant="ghost" onPress={() => nav.goBack()} />
          <Button
            title="Send for approval"
            size="lg"
            disabled={!canSubmit}
            onPress={submit}
            leftIcon={<Ionicons name="send" size={14} color="#FFF" />}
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
  lineCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickRow: {
    flex: 1,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reasonInline: {
    flex: 1,
    marginLeft: spacing.md,
    height: 32,
    paddingHorizontal: spacing.sm,
    color: colors.textPrimary,
    fontSize: 12,
  },
  notes: {
    minHeight: 72,
    borderRadius: radius.md,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    textAlignVertical: 'top',
    fontSize: 14,
  },
});
