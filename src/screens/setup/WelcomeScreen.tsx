import React from 'react';
import { View, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, Stack, Text, Button, Card, Badge } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { SetupStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<SetupStackParamList, 'Welcome'>;

const benefits: { icon: keyof typeof Ionicons.glyphMap; title: string; sub: string }[] = [
  {
    icon: 'restaurant-outline',
    title: 'Restaurant profile',
    sub: 'Name, location, and type',
  },
  {
    icon: 'reader-outline',
    title: 'Recipes & ingredients',
    sub: 'So inventory can deduct automatically',
  },
  {
    icon: 'cube-outline',
    title: 'Initial inventory count',
    sub: 'Today’s on-hand quantities',
  },
  {
    icon: 'people-outline',
    title: 'Your team',
    sub: 'Staff with photo / biometric clock-in',
  },
];

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { profile, accountType, onboardingLocations } = useApp();
  const firstName = profile.fullName.split(' ')[0] || 'there';

  return (
  <LinearGradient colors={[colors.primaryLight, colors.surfaceMuted]} style={{ flex: 1 }}>
    <Screen background="transparent" maxWidth={640}>
      <Stack gap="xl" style={{ marginTop: spacing.xl }}>
        <Stack gap="md" align="center">
          <View style={styles.badge}>
            <Text variant="bodyStrong" color="#FFF">NID</Text>
          </View>
          <Text variant="display" align="center">Welcome, {firstName}.</Text>
          <Text variant="body" color={colors.textSecondary} align="center">
            Four short steps. About 90 minutes for a small menu. You can edit anything later.
          </Text>
          {accountType === 'multi' && onboardingLocations.length > 0 ? (
            <Badge
              label={`${onboardingLocations.length} location${onboardingLocations.length === 1 ? '' : 's'}: ${onboardingLocations
                .map((l) => l.name || '—')
                .join(' · ')}`}
              tone="primary"
            />
          ) : null}
        </Stack>

        <Card>
          <Stack gap="md">
            {benefits.map((b, i) => (
              <Stack key={b.title} direction="row" align="center" gap="md">
                <View style={styles.iconWrap}>
                  <Ionicons name={b.icon} size={20} color={colors.primary} />
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{b.title}</Text>
                  <Text variant="small" color={colors.textSecondary}>{b.sub}</Text>
                </Stack>
                <Text variant="smallStrong" color={colors.textMuted}>
                  {String(i + 1).padStart(2, '0')}
                </Text>
              </Stack>
            ))}
          </Stack>
        </Card>

        <Stack direction="row" justify="space-between" align="center">
          <Text variant="small" color={colors.textMuted}>
            Tip: Have your last inventory sheet handy.
          </Text>
          <Button title="Get started" onPress={() => navigation.navigate('RestaurantInfo')} />
        </Stack>
      </Stack>
    </Screen>
  </LinearGradient>
);
};

const styles = StyleSheet.create({
  badge: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
