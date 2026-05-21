import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { AuthShell } from '../../components/layout/AuthShell';
import { Stack, Text, Input, Button, Card, Divider, SegmentedControl, Badge } from '../../components/ui';
import { colors, spacing } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignIn'>;

export const SignInScreen: React.FC<Props> = ({ navigation }) => {
  const {
    signIn,
    setOnboardingComplete,
    setAccountType,
    setRole,
    updateProfile,
    setRestaurantName,
  } = useApp();
  const [mode, setMode] = useState<'phone' | 'email'>('phone');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  const submit = (persona: 'manager' | 'multi', demoProfile?: { fullName: string; restaurant: string; phone: string; email: string }) => {
    signIn();
    setOnboardingComplete(true);
    setAccountType(persona === 'multi' ? 'multi' : 'single');
    setRole(persona);
    if (demoProfile) {
      updateProfile({
        fullName: demoProfile.fullName,
        phone: demoProfile.phone,
        email: demoProfile.email,
      });
      setRestaurantName(demoProfile.restaurant);
    }
    navigation
      .getParent()
      ?.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            persona === 'multi'
              ? { name: 'MultiApp', state: { routes: [{ name: 'Dashboard' }] } }
              : { name: 'ManagerApp', state: { routes: [{ name: 'Home' }] } },
          ],
        })
      );
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Enter your phone or email to continue."
      onBack={() => navigation.goBack()}
    >
      <Stack gap="md">
        <Card>
          <Stack gap="md">
            <SegmentedControl
              value={mode}
              onChange={setMode}
              options={[
                { value: 'phone', label: 'Phone' },
                { value: 'email', label: 'Email' },
              ]}
            />
            {mode === 'phone' ? (
              <Input
                label="Phone number"
                placeholder="803 000 0000"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="phone-pad"
                leftAdornment={<Text variant="bodyStrong" color={colors.textSecondary}>+234</Text>}
              />
            ) : (
              <Input
                label="Email"
                placeholder="esther@kitchen.ng"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}
            <Input
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!show}
              rightAdornment={
                <Pressable onPress={() => setShow((s) => !s)} hitSlop={8}>
                  <Ionicons
                    name={show ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={colors.textSecondary}
                  />
                </Pressable>
              }
            />
            <Pressable
              onPress={() => navigation.navigate('ForgotPassword')}
              style={{ alignSelf: 'flex-end' }}
            >
              <Text variant="bodyStrong" color={colors.primary}>
                Forgot password?
              </Text>
            </Pressable>
            <Button
              title="Sign in"
              size="lg"
              fullWidth
              onPress={() =>
                submit('manager', {
                  fullName: identifier.includes('@')
                    ? identifier.split('@')[0]
                    : 'Manager',
                  restaurant: 'Your restaurant',
                  phone: mode === 'phone' ? identifier : '',
                  email: mode === 'email' ? identifier : '',
                })
              }
              disabled={!identifier || !password}
            />
          </Stack>
        </Card>

        <Card tone="muted">
          <Stack gap="sm">
            <Stack direction="row" align="center" justify="space-between">
              <Text variant="smallStrong" color={colors.textSecondary}>Demo accounts</Text>
              <Badge label="Skip onboarding" tone="warning" />
            </Stack>
            <Stack gap="sm">
              <Pressable
                onPress={() =>
                  submit('manager', {
                    fullName: 'Esther Okeke',
                    restaurant: "Esther's Kitchen",
                    phone: '8030000001',
                    email: 'esther@kitchen.ng',
                  })
                }
                style={styles.demoRow}
              >
                <Ionicons name="person-circle-outline" size={22} color={colors.primary} />
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">Esther — Single Location</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    Lands directly on Esther’s dashboard (no setup wizard)
                  </Text>
                </Stack>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
              <Divider gap={0} />
              <Pressable
                onPress={() =>
                  submit('multi', {
                    fullName: 'Kunle Adebayo',
                    restaurant: 'Kunle Hospitality',
                    phone: '8030000002',
                    email: 'kunle@hospitality.ng',
                  })
                }
                style={styles.demoRow}
              >
                <Ionicons name="business-outline" size={22} color={colors.primary} />
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">Kunle — Multi-Location</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    Lands directly on the 3-branch console
                  </Text>
                </Stack>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
            </Stack>
          </Stack>
        </Card>

        <Pressable
          onPress={() =>
            navigation
              .getParent()
              ?.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'POSAuth' as never }] }))
          }
          style={styles.posRow}
        >
          <Ionicons name="tablet-portrait-outline" size={20} color={colors.primary} />
          <Text variant="bodyStrong" color={colors.primary}>
            POS terminal? Tap to clock in →
          </Text>
        </Pressable>

        <Text variant="small" align="center" color={colors.textSecondary}>
          New here?{' '}
          <Text
            variant="bodyStrong"
            color={colors.primary}
            onPress={() => navigation.navigate('SignUpAccount')}
          >
            Create an account
          </Text>
        </Text>
      </Stack>
    </AuthShell>
  );
};

const styles = StyleSheet.create({
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  posRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
});
