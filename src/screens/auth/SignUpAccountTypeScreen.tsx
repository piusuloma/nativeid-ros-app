import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { AuthShell } from '../../components/layout/AuthShell';
import { Stack, Text, Button, Card, Badge } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';
import { useApp, AccountType } from '../../data/AppContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUpAccountType'>;

interface Option {
  value: AccountType;
  title: string;
  subtitle: string;
  bullets: string[];
  icon: keyof typeof Ionicons.glyphMap;
  badge: string;
  price: string;
}

const options: Option[] = [
  {
    value: 'single',
    title: 'Single location',
    subtitle: 'One restaurant. Manager + POS terminals.',
    bullets: [
      'Real-time variance alerts',
      'Cash reconciliation in <10 min',
      'Recipe-based inventory deduction',
      'Staff accountability with biometric clock-in',
    ],
    icon: 'storefront-outline',
    badge: 'Most popular',
    price: '₦150,000 / month',
  },
  {
    value: 'multi',
    title: 'Multi-location',
    subtitle: '2–10 restaurants with a central Strong Room.',
    bullets: [
      'Everything in Single, plus:',
      'Multi-location dashboard',
      'Strong Room → Branch transfers',
      'Per-location drill-down and reports',
    ],
    icon: 'business-outline',
    badge: 'For operators',
    price: '₦300,000 / month',
  },
];

export const SignUpAccountTypeScreen: React.FC<Props> = ({ navigation }) => {
  const [selected, setSelected] = useState<AccountType>('single');
  const { signIn, setAccountType, setRole } = useApp();

  const continueToSetup = () => {
    setAccountType(selected);
    setRole(selected === 'multi' ? 'multi' : 'manager');
    if (selected === 'multi') {
      navigation.navigate('SignUpLocations');
      return;
    }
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
      eyebrow="Create account"
      title="Choose your account type"
      subtitle="You can upgrade or add locations later — no rebuild needed."
      onBack={() => navigation.goBack()}
      step={{ current: 4, total: 4 }}
    >
      <Stack gap="md">
        {options.map((opt) => {
          const active = selected === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => setSelected(opt.value)}
              style={({ pressed }) => [pressed && { opacity: 0.95 }]}
            >
              <Card
                style={{
                  borderColor: active ? colors.primary : colors.border,
                  borderWidth: active ? 2 : 1,
                }}
                elevation={active ? 'medium' : 'low'}
              >
                <Stack gap="md">
                  <Stack direction="row" justify="space-between" align="flex-start">
                    <View
                      style={[
                        styles.icon,
                        { backgroundColor: active ? colors.primary : colors.primaryLight },
                      ]}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={22}
                        color={active ? '#FFF' : colors.primary}
                      />
                    </View>
                    <Stack direction="row" gap="sm" align="center">
                      <Badge label={opt.badge} tone="primary" />
                      <View style={[styles.radio, active && styles.radioActive]}>
                        {active ? <View style={styles.radioDot} /> : null}
                      </View>
                    </Stack>
                  </Stack>
                  <Stack gap="xs">
                    <Text variant="h2">{opt.title}</Text>
                    <Text variant="body" color={colors.textSecondary}>
                      {opt.subtitle}
                    </Text>
                  </Stack>
                  <Stack gap="sm">
                    {opt.bullets.map((b) => (
                      <Stack key={b} direction="row" align="center" gap="sm">
                        <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                        <Text variant="body">{b}</Text>
                      </Stack>
                    ))}
                  </Stack>
                  <Stack direction="row" justify="space-between" align="center">
                    <Text variant="bodyStrong" color={colors.primary}>
                      {opt.price}
                    </Text>
                    <Text variant="small" color={colors.textMuted}>
                      14-day free trial
                    </Text>
                  </Stack>
                </Stack>
              </Card>
            </Pressable>
          );
        })}
        <Button
          title={`Continue with ${selected === 'multi' ? 'Multi-location' : 'Single location'}`}
          size="lg"
          fullWidth
          onPress={continueToSetup}
        />
      </Stack>
    </AuthShell>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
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
