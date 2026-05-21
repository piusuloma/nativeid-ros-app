import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { Text, Stack } from '../ui';
import { colors, spacing, radius } from '../../theme';
import { useApp } from '../../data/AppContext';
import { mockStaff } from '../../data/mock';

const roleLabel = (role: string) =>
  role === 'waiter'
    ? 'Waiter view'
    : role === 'cashier'
    ? 'Cashier view'
    : role === 'bartender'
    ? 'Bartender view'
    : role === 'cook'
    ? 'Kitchen view'
    : 'Manager view';

export const ActingAsBanner: React.FC = () => {
  const { actingAs, exitPreview } = useApp();
  const nav = useNavigation<any>();
  if (!actingAs) return null;

  const staff = mockStaff.find((s) => s.id === actingAs.staffId);

  const exit = () => {
    exitPreview();
    nav.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'ManagerApp', state: { routes: [{ name: 'More' }] } }],
      })
    );
  };

  return (
    <View style={styles.wrap}>
      <Ionicons name="eye-outline" size={16} color="#FFF" />
      <Stack gap="xs" style={{ flex: 1 }}>
        <Text variant="bodyStrong" color="#FFF">
          Preview · {roleLabel(actingAs.role)}
        </Text>
        <Text variant="small" color="#FFFFFFCC">
          You’re seeing exactly what {staff?.name ?? 'this team member'} sees on their POS.
        </Text>
      </Stack>
      <Pressable onPress={exit} style={styles.exit}>
        <Ionicons name="close" size={14} color="#FFF" />
        <Text variant="bodyStrong" color="#FFF">Exit preview</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primaryDark,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  exit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
});
