import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WizardShell } from '../../components/layout/WizardShell';
import { Input, Select, Stack, Card, Text } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { SetupStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<SetupStackParamList, 'RestaurantInfo'>;

const types = ['Fine Dining', 'Casual Dining', 'Quick Service', 'Bar / Lounge', 'Café'];
const locations = ['Lagos, Nigeria', 'Abuja, Nigeria', 'Port Harcourt, Nigeria', 'Nairobi, Kenya'];

export const RestaurantInfoScreen: React.FC<Props> = ({ navigation }) => {
  const { accountType, setRestaurantName: persistName } = useApp();
  const [name, setName] = useState(accountType === 'multi' ? 'Kunle Hospitality' : "Esther's Kitchen");
  const [location, setLocation] = useState('Lagos, Nigeria');
  const [type, setType] = useState('Fine Dining');
  const [locationsCount, setLocationsCount] = useState<'single' | 'small' | 'large'>(
    accountType === 'multi' ? 'small' : 'single'
  );
  const [showLocations, setShowLocations] = useState(false);
  const [showType, setShowType] = useState(false);

  return (
    <WizardShell
      step={1}
      total={4}
      eyebrow="Setup wizard"
      title="Restaurant details"
      subtitle="The basics so we can label your dashboard correctly."
      secondaryLabel="Back"
      onSecondary={() => navigation.goBack()}
      onPrimary={() => {
        persistName(name.trim());
        navigation.navigate('Recipes');
      }}
      primaryDisabled={!name.trim()}
    >
      <Stack gap="md">
        <Card>
          <Stack gap="md">
            <Input
              label="Restaurant name"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Esther's Kitchen"
            />
            <Select
              label="Location"
              value={location}
              onPress={() => setShowLocations((v) => !v)}
            />
            {showLocations ? (
              <Card tone="muted" padding="sm">
                <Stack gap="xs">
                  {locations.map((l) => (
                    <Pressable
                      key={l}
                      onPress={() => {
                        setLocation(l);
                        setShowLocations(false);
                      }}
                      style={styles.opt}
                    >
                      <Text
                        variant={location === l ? 'bodyStrong' : 'body'}
                        color={location === l ? colors.primary : colors.textPrimary}
                      >
                        {l}
                      </Text>
                    </Pressable>
                  ))}
                </Stack>
              </Card>
            ) : null}
            <Select label="Type" value={type} onPress={() => setShowType((v) => !v)} />
            {showType ? (
              <Card tone="muted" padding="sm">
                <Stack gap="xs">
                  {types.map((t) => (
                    <Pressable
                      key={t}
                      onPress={() => {
                        setType(t);
                        setShowType(false);
                      }}
                      style={styles.opt}
                    >
                      <Text
                        variant={type === t ? 'bodyStrong' : 'body'}
                        color={type === t ? colors.primary : colors.textPrimary}
                      >
                        {t}
                      </Text>
                    </Pressable>
                  ))}
                </Stack>
              </Card>
            ) : null}
          </Stack>
        </Card>

        <Card>
          <Stack gap="sm">
            <Text variant="smallStrong" color={colors.textSecondary}>How many locations?</Text>
            <Stack direction="row" gap="sm">
              {(
                [
                  { id: 'single', label: 'Single' },
                  { id: 'small', label: '2 – 3' },
                  { id: 'large', label: '4+' },
                ] as const
              ).map((o) => {
                const active = locationsCount === o.id;
                return (
                  <Pressable
                    key={o.id}
                    onPress={() => setLocationsCount(o.id)}
                    style={[
                      styles.chip,
                      { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primaryLight : colors.surface },
                    ]}
                  >
                    <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                      {o.label}
                    </Text>
                  </Pressable>
                );
              })}
            </Stack>
            <Text variant="small" color={colors.textMuted}>
              You can add more locations later under Settings.
            </Text>
          </Stack>
        </Card>
      </Stack>
    </WizardShell>
  );
};

const styles = StyleSheet.create({
  opt: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  chip: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
});
