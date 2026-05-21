import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen, Stack, Text, Button } from '../../components/ui';
import { colors, radius, spacing } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

const valueProps: { icon: keyof typeof Ionicons.glyphMap; text: string }[] = [
  { icon: 'wifi-outline', text: 'Works offline — orders never lost' },
  { icon: 'alert-circle-outline', text: 'Real-time variance alerts' },
  { icon: 'lock-closed-outline', text: 'Every loss tied to a staff member' },
];

export const SplashScreen: React.FC<Props> = ({ navigation }) => (
  <LinearGradient
    colors={[colors.primary, colors.primaryDark]}
    style={{ flex: 1 }}
  >
    <Screen background="transparent" maxWidth={520} scroll={false}>
      <Stack gap="xl" justify="space-between" style={{ flex: 1, paddingVertical: spacing.xxl }}>
        <Stack gap="lg" align="center" style={{ marginTop: spacing.xxl }}>
          <View style={styles.logo}>
            <Text variant="h1" color="#FFF">NID</Text>
          </View>
          <Stack gap="sm" align="center">
            <Text variant="display" color="#FFF" align="center">NativeID ROS</Text>
            <Text variant="body" color="#FFFFFFCC" align="center">
              Restaurant Operating System for Africa.{'\n'}Stop money disappearing.
            </Text>
          </Stack>
        </Stack>

        <Stack gap="md" style={styles.featureCard}>
          {valueProps.map((vp) => (
            <Stack key={vp.text} direction="row" align="center" gap="md">
              <View style={styles.featureIcon}>
                <Ionicons name={vp.icon} size={18} color="#FFF" />
              </View>
              <Text variant="body" color="#FFF" style={{ flex: 1 }}>
                {vp.text}
              </Text>
            </Stack>
          ))}
        </Stack>

        <Stack gap="md">
          <Button
            title="Create account"
            size="lg"
            fullWidth
            variant="secondary"
            onPress={() => navigation.navigate('SignUpAccount')}
            style={{ backgroundColor: '#FFF', borderColor: '#FFF' }}
          />
          <Pressable onPress={() => navigation.navigate('SignIn')} hitSlop={8} style={{ alignSelf: 'center' }}>
            <Text variant="bodyStrong" color="#FFF">
              I already have an account →
            </Text>
          </Pressable>
          <Text variant="small" color="#FFFFFFAA" align="center">
            By continuing you agree to our Terms and Privacy Policy.
          </Text>
        </Stack>
      </Stack>
    </Screen>
  </LinearGradient>
);

const styles = StyleSheet.create({
  logo: {
    width: 80,
    height: 80,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  featureCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
