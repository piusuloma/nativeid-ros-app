import React, { useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthShell } from '../../components/layout/AuthShell';
import { Stack, Text, Input, Button, Card, AlertBanner } from '../../components/ui';
import { colors } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <AuthShell
      eyebrow="Recovery"
      title="Reset your password"
      subtitle="We’ll text a reset link to your phone. Codes expire in 10 minutes."
      onBack={() => navigation.goBack()}
    >
      <Card>
        <Stack gap="md">
          {sent ? (
            <AlertBanner
              tone="success"
              title="Reset code sent"
              message="Check your SMS. The next step is on the way."
            />
          ) : null}
          <Input
            label="Phone number"
            placeholder="803 000 0000"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            leftAdornment={<Text variant="bodyStrong" color={colors.textSecondary}>+234</Text>}
          />
          <Button
            title={sent ? 'Resend code' : 'Send reset code'}
            size="lg"
            fullWidth
            onPress={() => setSent(true)}
            disabled={phone.replace(/\D/g, '').length < 10}
          />
          <Button
            title="Back to sign in"
            variant="ghost"
            fullWidth
            onPress={() => navigation.goBack()}
          />
        </Stack>
      </Card>
    </AuthShell>
  );
};
