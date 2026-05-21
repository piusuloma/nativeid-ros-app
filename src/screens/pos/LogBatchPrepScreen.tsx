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
  Badge,
  Divider,
  Input,
  useToast,
} from '../../components/ui';
import { ActingAsBanner } from '../../components/layout/ActingAsBanner';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients, mockStaff } from '../../data/mock';
import { useApp } from '../../data/AppContext';

// Sample sub-recipe-style batches a kitchen would log
const batches = [
  { id: 'batch-tomato', name: 'Tomato base', yieldUnit: 'l', yieldPerBatch: 5, consumes: ['Tomato 4kg', 'Onion 1kg', 'Palm Oil 0.5l'] },
  { id: 'batch-suya', name: 'Suya spice mix', yieldUnit: 'g', yieldPerBatch: 800, consumes: ['Pepper 600g', 'Garlic 100g'] },
  { id: 'batch-stock', name: 'Goat stock', yieldUnit: 'l', yieldPerBatch: 8, consumes: ['Goat 1.5kg', 'Onion 0.5kg'] },
];

export const LogBatchPrepScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { activeOperatorId, logActivity } = useApp();
  const cook = mockStaff.find((s) => s.id === activeOperatorId) ?? mockStaff[3];

  const [batchId, setBatchId] = useState(batches[0].id);
  const [batchesMade, setBatchesMade] = useState('1');
  const [note, setNote] = useState('');

  const selected = batches.find((b) => b.id === batchId)!;
  const qty = parseFloat(batchesMade) || 0;
  const yieldQty = qty * selected.yieldPerBatch;
  const canSave = qty > 0;

  const save = () => {
    if (!canSave) return;
    logActivity({
      actor: cook.name,
      tone: 'success',
      message: `Prepped ${qty} batch${qty === 1 ? '' : 'es'} of ${selected.name} (${yieldQty}${selected.yieldUnit})`,
    });
    toast.show(`Logged ${qty} batch · ${yieldQty}${selected.yieldUnit} of ${selected.name}`, {
      tone: 'success',
    });
    nav.goBack();
  };

  return (
    <Screen maxWidth={760}>
      <Stack gap="lg">
        <ActingAsBanner />
        <PageHeader
          eyebrow="Kitchen · Batch prep"
          title="Log batch preparation"
          subtitle="Record what you prepped so inventory matches reality. No prices shown."
          onBack={() => nav.goBack()}
        />

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>What did you prep?</Text>
            <Stack gap="sm">
              {batches.map((b) => {
                const active = b.id === batchId;
                return (
                  <Pressable
                    key={b.id}
                    onPress={() => setBatchId(b.id)}
                    style={[
                      styles.option,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active ? <View style={styles.radioDot} /> : null}
                    </View>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                        {b.name}
                      </Text>
                      <Text variant="small" color={colors.textSecondary}>
                        Standard batch yields {b.yieldPerBatch}{b.yieldUnit}
                      </Text>
                    </Stack>
                    <Ionicons name="restaurant-outline" size={20} color={colors.textMuted} />
                  </Pressable>
                );
              })}
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Input
              label="Number of batches made"
              keyboardType="numeric"
              size="lg"
              placeholder="1"
              value={batchesMade}
              onChangeText={(t) => setBatchesMade(t.replace(/[^0-9.]/g, ''))}
            />
            <Divider gap={spacing.xs} />
            <Stack direction="row" justify="space-between" align="center">
              <Stack gap="xs">
                <Text variant="smallStrong" color={colors.textSecondary}>Yield</Text>
                <Text variant="h2">{yieldQty}{selected.yieldUnit}</Text>
              </Stack>
              <Stack gap="xs" align="flex-end">
                <Text variant="smallStrong" color={colors.textSecondary}>Consumes (per batch)</Text>
                <Stack gap="xs" align="flex-end">
                  {selected.consumes.map((c) => (
                    <Badge key={c} label={c} tone="neutral" />
                  ))}
                </Stack>
              </Stack>
            </Stack>
            <Input
              label="Note (optional)"
              placeholder="e.g. used last of the soft tomatoes"
              value={note}
              onChangeText={setNote}
            />
          </Stack>
        </Card>

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
              Logging batch prep keeps raw-good variance accurate. The system will deduct the raw ingredients and add the yield to the sub-recipe inventory pool.
            </Text>
          </Stack>
        </Card>

        <Stack direction="row" justify="space-between" gap="sm">
          <Button title="Cancel" variant="ghost" onPress={() => nav.goBack()} />
          <Button
            title="Save batch"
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
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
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
});
