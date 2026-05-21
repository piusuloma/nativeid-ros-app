import React, { useMemo, useState } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthShell } from '../../components/layout/AuthShell';
import { Stack, Text, Input, Button, Card } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUpCredentials'>;

const rules: { id: string; label: string; test: (s: string) => boolean }[] = [
  { id: 'len', label: 'At least 8 characters', test: (s) => s.length >= 8 },
  { id: 'num', label: 'Contains a number', test: (s) => /\d/.test(s) },
  { id: 'case', label: 'Has upper & lower case', test: (s) => /[a-z]/.test(s) && /[A-Z]/.test(s) },
];

export const SignUpCredentialsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { phone } = route.params;
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);

  const results = useMemo(() => rules.map((r) => ({ ...r, ok: r.test(password) })), [password]);
  const passwordValid = results.every((r) => r.ok);
  const matches = password === confirm && confirm.length > 0;

  return (
    <AuthShell
      eyebrow="Create account"
      title="Set a password"
      subtitle="Make it strong — your team will rely on it."
      onBack={() => navigation.goBack()}
      step={{ current: 2, total: 4 }}
    >
      <Card>
        <Stack gap="md">
          <Input
            label="Password"
            placeholder="••••••••"
            secureTextEntry={!show}
            value={password}
            onChangeText={setPassword}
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
          <Stack gap="xs">
            {results.map((r) => (
              <Stack key={r.id} direction="row" align="center" gap="sm">
                <View
                  style={[
                    styles.check,
                    {
                      backgroundColor: r.ok ? colors.success : colors.surfaceSunken,
                      borderColor: r.ok ? colors.success : colors.border,
                    },
                  ]}
                >
                  {r.ok ? <Ionicons name="checkmark" size={12} color="#FFF" /> : null}
                </View>
                <Text variant="small" color={r.ok ? colors.success : colors.textSecondary}>
                  {r.label}
                </Text>
              </Stack>
            ))}
          </Stack>
          <Input
            label="Confirm password"
            placeholder="••••••••"
            secureTextEntry={!show}
            value={confirm}
            onChangeText={setConfirm}
            error={confirm && !matches ? 'Passwords do not match' : undefined}
          />
          <Button
            title="Send verification code"
            size="lg"
            fullWidth
            disabled={!passwordValid || !matches}
            onPress={() => navigation.navigate('SignUpOTP', { phone })}
          />
        </Stack>
      </Card>
    </AuthShell>
  );
};

const styles = StyleSheet.create({
  check: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
