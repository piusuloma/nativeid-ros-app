import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthShell } from '../../components/layout/AuthShell';
import { Stack, Text, Input, Button, Card } from '../../components/ui';
import { colors } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUpAccount'>;

export const SignUpAccountScreen: React.FC<Props> = ({ navigation }) => {
  const { profile, updateProfile } = useApp();
  const [name, setName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);

  const valid = name.trim().length > 1 && phone.replace(/\D/g, '').length >= 10;

  return (
    <AuthShell
      eyebrow="Create account"
      title="Tell us who you are"
      subtitle="We’ll send a one-time code to verify your phone."
      onBack={() => navigation.goBack()}
      step={{ current: 1, total: 4 }}
    >
      <Card>
        <Stack gap="md">
          <Input
            label="Full name"
            placeholder="Esther Okeke"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          <Input
            label="Phone number"
            placeholder="803 000 0000"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            leftAdornment={<Text variant="bodyStrong" color={colors.textSecondary}>+234</Text>}
            hint="We’ll text a verification code to this number."
          />
          <Input
            label="Email (optional)"
            placeholder="you@kitchen.ng"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Button
            title="Continue"
            size="lg"
            fullWidth
            disabled={!valid}
            onPress={() => {
              const trimmedName = name.trim();
              const cleanPhone = phone.replace(/\D/g, '');
              const trimmedEmail = email.trim();
              updateProfile({ fullName: trimmedName, phone: cleanPhone, email: trimmedEmail });
              navigation.navigate('SignUpCredentials', {
                name: trimmedName,
                phone: cleanPhone,
                email: trimmedEmail,
              });
            }}
          />
        </Stack>
      </Card>

      <Text variant="small" align="center" color={colors.textSecondary}>
        Already have an account?{' '}
        <Text
          variant="bodyStrong"
          color={colors.primary}
          onPress={() => navigation.navigate('SignIn')}
        >
          Sign in
        </Text>
      </Text>
    </AuthShell>
  );
};

const styles = StyleSheet.create({});
