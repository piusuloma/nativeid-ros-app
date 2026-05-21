import React, { useEffect, useState } from 'react';
import { View, Pressable, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { Screen, Stack, Text, Card, Button, Badge } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { useApp } from '../../data/AppContext';

const PIN_LENGTH = 4;
const CORRECT_PIN = '2026';

type Step = 'pin' | 'photo' | 'success';

export const POSClockInScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { setPosClockedIn, setRole, setActiveOperatorId } = useApp();
  const [staffId, setStaffId] = useState(mockStaff[1].id);
  const [step, setStep] = useState<Step>('pin');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [photoCaptured, setPhotoCaptured] = useState(false);

  const staff = mockStaff.find((s) => s.id === staffId)!;

  useEffect(() => {
    if (pin.length === PIN_LENGTH) {
      if (pin === CORRECT_PIN) {
        setError(null);
        setStep('photo');
      } else {
        setError('Wrong PIN. Try again.');
        setTimeout(() => setPin(''), 400);
      }
    }
  }, [pin]);

  const finish = () => {
    setPosClockedIn(true);
    setRole('pos');
    setActiveOperatorId(staffId);
    const initial = staff.role === 'cook' ? 'Kitchen' : 'POSHome';
    nav.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'POSApp', state: { routes: [{ name: initial }] } }],
      })
    );
  };

  const onKey = (k: string) => {
    setError(null);
    if (k === '⌫') setPin((p) => p.slice(0, -1));
    else if (pin.length < PIN_LENGTH) setPin((p) => p + k);
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', '⌫'];

  return (
    <LinearGradient colors={[colors.primaryLight, colors.surfaceMuted]} style={{ flex: 1 }}>
      <Screen background="transparent" maxWidth={520} scroll={false}>
        <Stack gap="lg" style={{ flex: 1, paddingVertical: spacing.lg }}>
          <Stack direction="row" justify="space-between" align="center">
            <Pressable
              onPress={() =>
                nav.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Auth' as never }] }))
              }
              style={styles.back}
            >
              <Ionicons name="chevron-back" size={18} color={colors.textSecondary} />
              <Text variant="smallStrong" color={colors.textSecondary}>Manager sign-in</Text>
            </Pressable>
            <Badge label="POS-02 · Lekki" tone="primary" dot />
          </Stack>

          <Stack gap="md" align="center">
            <Text variant="display" align="center">Clock in</Text>
            <Text variant="body" align="center" color={colors.textSecondary}>
              Every order is tied to your shift. Pick your name and verify.
            </Text>
          </Stack>

          <Card>
            <Stack gap="md">
              <Text variant="smallStrong" color={colors.textSecondary}>Who are you?</Text>
              <Stack direction="row" gap="sm" wrap>
                {mockStaff
                  .filter((s) => s.onDuty)
                  .slice(0, 4)
                  .map((s) => {
                    const active = s.id === staffId;
                    return (
                      <Pressable
                        key={s.id}
                        onPress={() => {
                          setStaffId(s.id);
                          setPin('');
                          setStep('pin');
                          setPhotoCaptured(false);
                        }}
                        style={[
                          styles.staffChip,
                          {
                            borderColor: active ? colors.primary : colors.border,
                            backgroundColor: active ? colors.primaryLight : colors.surface,
                          },
                        ]}
                      >
                        <View style={styles.avatar}>
                          <Text variant="smallStrong" color="#FFF">
                            {s.name
                              .split(' ')
                              .map((p) => p[0])
                              .slice(0, 2)
                              .join('')}
                          </Text>
                        </View>
                        <Stack gap="xs">
                          <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                            {s.name.split(' ')[0]}
                          </Text>
                          <Text variant="small" color={colors.textSecondary}>
                            {s.role}
                          </Text>
                        </Stack>
                      </Pressable>
                    );
                  })}
              </Stack>
            </Stack>
          </Card>

          {step === 'pin' ? (
            <Card>
              <Stack gap="md" align="center">
                <Stack gap="xs" align="center">
                  <Text variant="h3">{staff.name}</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    Enter your 4-digit PIN (demo: 2026)
                  </Text>
                </Stack>
                <View style={styles.pinRow}>
                  {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.pinDot,
                        pin.length > i && styles.pinDotFilled,
                        error && styles.pinDotError,
                      ]}
                    />
                  ))}
                </View>
                {error ? (
                  <Text variant="small" color={colors.danger}>
                    {error}
                  </Text>
                ) : null}
                <View style={styles.keypad}>
                  {keys.map((k) => {
                    if (k === 'bio') {
                      return (
                        <Pressable
                          key="bio"
                          onPress={() => setStep('photo')}
                          style={styles.key}
                        >
                          <Ionicons name="finger-print" size={22} color={colors.primary} />
                        </Pressable>
                      );
                    }
                    return (
                      <Pressable
                        key={k}
                        onPress={() => onKey(k)}
                        style={({ pressed }) => [
                          styles.key,
                          pressed && { backgroundColor: colors.primaryLight },
                        ]}
                      >
                        {k === '⌫' ? (
                          <Ionicons name="backspace-outline" size={20} color={colors.textPrimary} />
                        ) : (
                          <Text variant="h2">{k}</Text>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </Stack>
            </Card>
          ) : null}

          {step === 'photo' ? (
            <Card>
              <Stack gap="md" align="center">
                <Stack gap="xs" align="center">
                  <Text variant="h3">Photo clock-in</Text>
                  <Text variant="small" color={colors.textSecondary} align="center">
                    Take a quick selfie to prevent buddy-punching.
                  </Text>
                </Stack>
                <View style={[styles.cam, photoCaptured && styles.camCaptured]}>
                  {photoCaptured ? (
                    <Ionicons name="checkmark-circle" size={48} color={colors.success} />
                  ) : (
                    <Ionicons name="camera-outline" size={48} color={colors.textMuted} />
                  )}
                </View>
                {photoCaptured ? (
                  <Button title="Clock in" size="lg" fullWidth onPress={finish} />
                ) : (
                  <Stack direction="row" gap="sm" style={{ alignSelf: 'stretch' }}>
                    <Button
                      title="Skip"
                      variant="ghost"
                      fullWidth
                      onPress={finish}
                    />
                    <Button
                      title="Capture photo"
                      fullWidth
                      onPress={() => setPhotoCaptured(true)}
                      leftIcon={<Ionicons name="camera" size={16} color="#FFF" />}
                    />
                  </Stack>
                )}
              </Stack>
            </Card>
          ) : null}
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
  },
  staffChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    paddingRight: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pinDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pinDotFilled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pinDotError: {
    borderColor: colors.danger,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  key: {
    flexBasis: '30%',
    flexGrow: 1,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cam: {
    width: 168,
    height: 168,
    borderRadius: 84,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camCaptured: {
    borderColor: colors.success,
    backgroundColor: colors.successLight,
    borderStyle: 'solid',
  },
});
