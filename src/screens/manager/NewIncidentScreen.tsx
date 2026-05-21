import React, { useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Input,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { IncidentAction, IncidentType } from '../../data/types';
import { useApp } from '../../data/AppContext';

const incidentTypes: { id: IncidentType; label: string; defaultAction: IncidentAction }[] = [
  { id: 'late', label: '⏰ Late to shift', defaultAction: 'verbal_warning' },
  { id: 'early_leave', label: '🚪 Left early', defaultAction: 'verbal_warning' },
  { id: 'shortage', label: '💸 Cash short', defaultAction: 'salary_deduction' },
  { id: 'over_pour', label: '🍺 Over-pouring', defaultAction: 'retraining' },
  { id: 'customer_complaint', label: '😠 Customer complaint', defaultAction: 'verbal_warning' },
  { id: 'breakage', label: '💔 Breakage', defaultAction: 'note_only' },
  { id: 'absent', label: '❌ Absent', defaultAction: 'written_warning' },
  { id: 'compliment', label: '🌟 Praise', defaultAction: 'praise' },
  { id: 'other', label: '📝 Other', defaultAction: 'note_only' },
];

const actions: { id: IncidentAction; label: string }[] = [
  { id: 'note_only', label: 'Just noting it' },
  { id: 'verbal_warning', label: 'Verbal warning' },
  { id: 'written_warning', label: 'Written warning' },
  { id: 'retraining', label: 'Retrain them' },
  { id: 'salary_deduction', label: 'Deduct from pay' },
  { id: 'suspension', label: 'Suspended' },
  { id: 'praise', label: 'Thank them' },
];

export const NewIncidentScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const route = useRoute<RouteProp<{ params: { staffId?: string } }, 'params'>>();
  const { createIncident, profile } = useApp();

  const [staffId, setStaffId] = useState(route.params?.staffId ?? mockStaff[0].id);
  const [type, setType] = useState<IncidentType>('late');
  const [action, setAction] = useState<IncidentAction>('verbal_warning');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const canSubmit = description.trim().length > 5;

  const onTypeChange = (t: IncidentType) => {
    setType(t);
    const def = incidentTypes.find((x) => x.id === t)?.defaultAction;
    if (def) setAction(def);
  };

  const submit = () => {
    if (!canSubmit) return;
    createIncident({
      staffId,
      type,
      action,
      description: description.trim(),
      recordedBy: profile.fullName || 'Manager',
      amount: amount ? parseFloat(amount) || undefined : undefined,
    });
    toast.show('Saved', { tone: action === 'praise' ? 'success' : 'warning' });
    nav.goBack();
  };

  return (
    <Screen maxWidth={760}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Team · Log something"
          title="What happened?"
          subtitle="Honest notes today help fair decisions tomorrow."
          onBack={() => nav.goBack()}
        />

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>Who?</Text>
            <Stack direction="row" gap="sm" wrap>
              {mockStaff.map((s) => {
                const active = s.id === staffId;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => setStaffId(s.id)}
                    style={[
                      styles.staffChip,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {s.name.split(' ')[0]}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>What kind of thing?</Text>
            <Stack direction="row" gap="sm" wrap>
              {incidentTypes.map((t) => {
                const active = type === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => onTypeChange(t.id)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {t.label}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>Tell the story</Text>
            <TextInput
              multiline
              value={description}
              onChangeText={(t) => setDescription(t.slice(0, 280))}
              placeholder="e.g. Arrived 22 minutes late for lunch shift. Said the traffic was bad."
              placeholderTextColor={colors.textMuted}
              style={styles.notes}
            />
            <Text variant="small" color={colors.textMuted}>
              {description.length}/280
            </Text>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Text variant="smallStrong" color={colors.textSecondary}>What are you doing about it?</Text>
            <Stack direction="row" gap="sm" wrap>
              {actions.map((a) => {
                const active = action === a.id;
                return (
                  <Pressable
                    key={a.id}
                    onPress={() => setAction(a.id)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primaryLight : colors.surface,
                      },
                    ]}
                  >
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {a.label}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
            {action === 'salary_deduction' || type === 'shortage' || type === 'breakage' ? (
              <Input
                label="How much? (₦)"
                placeholder="0"
                keyboardType="numeric"
                value={amount}
                onChangeText={(t) => setAmount(t.replace(/[^0-9.]/g, ''))}
                leftAdornment={<Text variant="bodyStrong" color={colors.textSecondary}>₦</Text>}
                hint="Deducted from next pay run"
              />
            ) : null}
          </Stack>
        </Card>

        <Stack direction="row" justify="space-between">
          <Button title="Cancel" variant="ghost" onPress={() => nav.goBack()} />
          <Button title="Save it" disabled={!canSubmit} onPress={submit} />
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
  staffChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  notes: {
    minHeight: 96,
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
