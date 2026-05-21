import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CommonActions } from '@react-navigation/native';
import { Screen, Stack, Text, Card, Badge, Button } from '../components/ui';
import { colors, spacing, radius } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../data/AppContext';

type Props = NativeStackScreenProps<RootStackParamList, 'RoleSelect'>;

interface RoleCardProps {
  emoji: string;
  title: string;
  subtitle: string;
  badge: string;
  onPress: () => void;
}

const RoleCard: React.FC<RoleCardProps> = ({ emoji, title, subtitle, badge, onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.roleWrap, pressed && { transform: [{ scale: 0.99 }] }]}>
    <Card style={styles.role} elevation="medium">
      <Stack direction="row" align="center" gap="md">
        <View style={styles.emoji}>
          <Text variant="h1">{emoji}</Text>
        </View>
        <Stack gap="xs" style={{ flex: 1 }}>
          <Stack direction="row" align="center" gap="sm">
            <Text variant="h2">{title}</Text>
            <Badge label={badge} tone="primary" />
          </Stack>
          <Text variant="body" color={colors.textSecondary}>
            {subtitle}
          </Text>
        </Stack>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Stack>
    </Card>
  </Pressable>
);

export const RoleSelectScreen: React.FC<Props> = ({ navigation }) => {
  const { setRole, signIn, setOnboardingComplete, setAccountType } = useApp();

  const goTo = (target: 'manager' | 'multi' | 'pos') => {
    signIn();
    setOnboardingComplete(true);
    if (target === 'manager') {
      setRole('manager');
      setAccountType('single');
      navigation.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'ManagerApp', state: { routes: [{ name: 'Home' }] } }] })
      );
    } else if (target === 'multi') {
      setRole('multi');
      setAccountType('multi');
      navigation.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'MultiApp', state: { routes: [{ name: 'Dashboard' }] } }] })
      );
    } else {
      setRole('pos');
      navigation.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'POSAuth' }] })
      );
    }
  };

  return (
    <LinearGradient colors={[colors.primaryLight, colors.surfaceMuted]} style={{ flex: 1 }}>
      <Screen background="transparent" maxWidth={720}>
        <Stack gap="xl" style={{ marginTop: spacing.lg }}>
          <Stack direction="row" justify="space-between" align="center">
            <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={8}>
              <Ionicons name="chevron-back" size={18} color={colors.textSecondary} />
              <Text variant="smallStrong" color={colors.textSecondary}>Back</Text>
            </Pressable>
            <Badge label="Developer mode" tone="warning" dot />
          </Stack>

          <Stack gap="sm">
            <Text variant="display">Switch persona</Text>
            <Text variant="body" color={colors.textSecondary}>
              Demo utility for jumping between the three role-based experiences without re-running signup.
            </Text>
          </Stack>

          <Stack gap="md">
            <RoleCard
              emoji="👩🏾‍🍳"
              title="Esther — Restaurant Manager"
              subtitle="Single-location dashboard, inventory, variance, cash reconciliation"
              badge="Mobile-first"
              onPress={() => goTo('manager')}
            />
            <RoleCard
              emoji="🧑🏾‍💼"
              title="Kunle — Multi-Location Operator"
              subtitle="3-branch console with transfer reconciliation and drill-down"
              badge="Web-first"
              onPress={() => goTo('multi')}
            />
            <RoleCard
              emoji="🧾"
              title="POS Operator clock-in"
              subtitle="Land on the PIN / biometric / photo screen for waiters and cashiers"
              badge="Tablet"
              onPress={() => goTo('pos')}
            />
          </Stack>

          <Card tone="muted" padding="md">
            <Stack direction="row" align="center" gap="md">
              <Ionicons name="rocket-outline" size={20} color={colors.primary} />
              <Stack style={{ flex: 1 }} gap="xs">
                <Text variant="bodyStrong">Want the real onboarding?</Text>
                <Text variant="small" color={colors.textSecondary}>
                  Sign out and run through Splash → Sign up → Setup wizard.
                </Text>
              </Stack>
              <Button
                title="Go to splash"
                variant="secondary"
                size="sm"
                onPress={() =>
                  navigation.dispatch(
                    CommonActions.reset({ index: 0, routes: [{ name: 'Auth', state: { routes: [{ name: 'Splash' }] } }] })
                  )
                }
              />
            </Stack>
          </Card>
        </Stack>
      </Screen>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  roleWrap: {
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  role: {
    paddingVertical: spacing.lg,
  },
  emoji: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
