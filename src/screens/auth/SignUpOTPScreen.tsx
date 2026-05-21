import React, { useEffect, useState } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthShell } from '../../components/layout/AuthShell';
import { Stack, Text, Button, Card, CodeInput } from '../../components/ui';
import { colors, spacing } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUpOTP'>;

const maskPhone = (raw: string) => {
  const last = raw.slice(-3);
  return `+234 ••• ••• ${last}`;
};

export const SignUpOTPScreen: React.FC<Props> = ({ navigation, route }) => {
  const { phone } = route.params;
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(45);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const verified = code.length === 6;

  return (
    <AuthShell
      eyebrow="Create account"
      title="Verify your phone"
      subtitle={`We sent a 6-digit code to ${maskPhone(phone)}. Enter it below.`}
      onBack={() => navigation.goBack()}
      step={{ current: 3, total: 4 }}
    >
      <Card>
        <Stack gap="lg" align="center">
          <CodeInput value={code} onChange={setCode} />
          <Stack direction="row" gap="sm" align="center">
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text variant="small" color={colors.textSecondary}>
              {seconds > 0
                ? `Resend in 0:${String(seconds).padStart(2, '0')}`
                : 'Didn’t get the code?'}
            </Text>
            {seconds <= 0 ? (
              <Pressable onPress={() => setSeconds(45)}>
                <Text variant="bodyStrong" color={colors.primary}>
                  Resend code
                </Text>
              </Pressable>
            ) : null}
          </Stack>
          <Button
            title="Verify & continue"
            size="lg"
            fullWidth
            disabled={!verified}
            onPress={() => navigation.navigate('SignUpAccountType')}
          />
        </Stack>
      </Card>

      <Pressable onPress={() => navigation.navigate('SignUpAccountType')} style={styles.skip}>
        <Text variant="small" color={colors.textMuted}>
          Skip for now (demo mode)
        </Text>
      </Pressable>
    </AuthShell>
  );
};

const styles = StyleSheet.create({
  skip: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
  },
});
