import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { WizardShell } from '../../components/layout/WizardShell';
import { Stack, Card, Text, Input, Badge, Button } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { SetupStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<SetupStackParamList, 'Staff'>;

const roles = ['Waiter', 'Bartender', 'Cashier', 'Cook', 'Manager'] as const;

type Role = (typeof roles)[number];

interface DraftStaff {
  id: string;
  name: string;
  role: Role;
  hasPhoto: boolean;
  hasBiometric: boolean;
}

export const StaffScreen: React.FC<Props> = ({ navigation }) => {
  const { accountType, setOnboardingComplete, applyBaselineCounts } = useApp();
  const [staff, setStaff] = useState<DraftStaff[]>([
    { id: '1', name: 'Ahmed Bello', role: 'Waiter', hasPhoto: true, hasBiometric: true },
    { id: '2', name: 'Mary Ade', role: 'Cashier', hasPhoto: true, hasBiometric: false },
  ]);
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('Waiter');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [hasBiometric, setHasBiometric] = useState(false);

  const save = () => {
    if (!name.trim()) return;
    setStaff((s) => [
      ...s,
      { id: `s-${Date.now()}`, name, role, hasPhoto, hasBiometric },
    ]);
    setName('');
    setHasPhoto(false);
    setHasBiometric(false);
  };

  const finish = () => {
    setOnboardingComplete(true);
    applyBaselineCounts();
    const target =
      accountType === 'multi'
        ? { name: 'MultiApp', state: { routes: [{ name: 'Dashboard' }] } }
        : { name: 'ManagerApp', state: { routes: [{ name: 'Home' }] } };
    navigation.getParent()?.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [target],
      })
    );
  };

  return (
    <WizardShell
      step={4}
      total={4}
      eyebrow="Setup wizard"
      title="Add your team"
      subtitle="Each variance is traced to a staff member. Photo or biometric prevents buddy-punching."
      secondaryLabel="Back"
      onSecondary={() => navigation.goBack()}
      primaryLabel="Finish setup"
      onPrimary={finish}
      primaryDisabled={staff.length === 0}
    >
      <Stack gap="lg">
        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">New staff member</Text>
            </Stack>
            <Input
              label="Full name"
              placeholder="e.g. James Okafor"
              value={name}
              onChangeText={setName}
            />
            <View>
              <Text variant="smallStrong" color={colors.textSecondary}>Role</Text>
              <Stack direction="row" gap="sm" wrap style={{ marginTop: spacing.xs }}>
                {roles.map((r) => {
                  const active = role === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => setRole(r)}
                      style={[
                        styles.chip,
                        {
                          borderColor: active ? colors.primary : colors.border,
                          backgroundColor: active ? colors.primaryLight : colors.surface,
                        },
                      ]}
                    >
                      <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                        {r}
                      </Text>
                    </Pressable>
                  );
                })}
              </Stack>
            </View>
            <Stack direction="row" gap="md">
              <Pressable
                onPress={() => setHasPhoto((v) => !v)}
                style={[styles.captureRow, hasPhoto && styles.captureRowActive]}
              >
                <Ionicons name="camera-outline" size={18} color={hasPhoto ? colors.primary : colors.textSecondary} />
                <Text variant="bodyStrong" color={hasPhoto ? colors.primary : colors.textPrimary}>
                  {hasPhoto ? 'Photo captured' : 'Take photo'}
                </Text>
                {hasPhoto ? <Ionicons name="checkmark-circle" size={16} color={colors.success} /> : null}
              </Pressable>
              <Pressable
                onPress={() => setHasBiometric((v) => !v)}
                style={[styles.captureRow, hasBiometric && styles.captureRowActive]}
              >
                <Ionicons name="finger-print-outline" size={18} color={hasBiometric ? colors.primary : colors.textSecondary} />
                <Text variant="bodyStrong" color={hasBiometric ? colors.primary : colors.textPrimary}>
                  {hasBiometric ? 'Biometric set' : 'Biometric (optional)'}
                </Text>
                {hasBiometric ? <Ionicons name="checkmark-circle" size={16} color={colors.success} /> : null}
              </Pressable>
            </Stack>
            <Stack direction="row" justify="space-between">
              <Button title="Save staff" onPress={save} disabled={!name.trim()} />
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Your team</Text>
              <Badge label={`${staff.length} added`} tone="primary" />
            </Stack>
            {staff.length === 0 ? (
              <Text variant="body" color={colors.textMuted}>Add at least one staff member.</Text>
            ) : (
              <Stack gap="sm">
                {staff.map((s) => (
                  <Stack key={s.id} direction="row" align="center" gap="md" style={styles.staffRow}>
                    <View style={styles.avatar}>
                      <Text variant="bodyStrong" color="#FFF">{s.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</Text>
                    </View>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text variant="bodyStrong">{s.name}</Text>
                      <Text variant="small" color={colors.textSecondary}>{s.role}</Text>
                    </Stack>
                    <Stack direction="row" gap="xs">
                      {s.hasPhoto ? <Badge tone="success" label="Photo" /> : null}
                      {s.hasBiometric ? <Badge tone="primary" label="Bio" /> : null}
                    </Stack>
                  </Stack>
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
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  captureRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  captureRowActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  staffRow: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
});
