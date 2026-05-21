import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { AuthShell } from '../../components/layout/AuthShell';
import { Stack, Text, Input, Button, Card, Badge } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';
import { useApp, OnboardingLocation } from '../../data/AppContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUpLocations'>;

export const SignUpLocationsScreen: React.FC<Props> = ({ navigation }) => {
  const { setOnboardingLocations, signIn } = useApp();
  const [locations, setLocations] = useState<OnboardingLocation[]>([
    { id: 'loc-1', name: '', manager: '' },
    { id: 'loc-2', name: '', manager: '' },
  ]);

  const updateLocation = (id: string, patch: Partial<OnboardingLocation>) => {
    setLocations((arr) => arr.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const remove = (id: string) =>
    setLocations((arr) => (arr.length > 1 ? arr.filter((l) => l.id !== id) : arr));

  const add = () =>
    setLocations((arr) => [
      ...arr,
      { id: `loc-${Date.now()}`, name: '', manager: '' },
    ]);

  const valid = locations.every((l) => l.name.trim().length > 1);

  const proceed = () => {
    if (!valid) return;
    setOnboardingLocations(locations);
    signIn();
    navigation
      .getParent()
      ?.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Setup', state: { routes: [{ name: 'Welcome' }] } }],
        })
      );
  };

  return (
    <AuthShell
      eyebrow="Multi-location setup"
      title="Add your locations"
      subtitle="You can add or remove locations later from Settings. We’ll start the inventory wizard for the first location."
      onBack={() => navigation.goBack()}
    >
      <Stack gap="md">
        <Card>
          <Stack gap="md">
            {locations.map((loc, i) => (
              <View key={loc.id} style={styles.locCard}>
                <Stack direction="row" justify="space-between" align="center">
                  <Badge label={`Location ${i + 1}`} tone="primary" />
                  {locations.length > 1 ? (
                    <Pressable onPress={() => remove(loc.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </Pressable>
                  ) : null}
                </Stack>
                <Input
                  label="Location name"
                  placeholder="e.g. Lekki Phase 1"
                  value={loc.name}
                  onChangeText={(t) => updateLocation(loc.id, { name: t })}
                />
                <Input
                  label="Manager / contact (optional)"
                  placeholder="e.g. Ahmed Bello"
                  value={loc.manager}
                  onChangeText={(t) => updateLocation(loc.id, { manager: t })}
                />
              </View>
            ))}
            <Button
              title="+ Add another location"
              variant="ghost"
              onPress={add}
              fullWidth
            />
          </Stack>
        </Card>

        <Button
          title={`Continue with ${locations.length} location${locations.length === 1 ? '' : 's'}`}
          size="lg"
          fullWidth
          disabled={!valid}
          onPress={proceed}
        />
      </Stack>
    </AuthShell>
  );
};

const styles = StyleSheet.create({
  locCard: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
