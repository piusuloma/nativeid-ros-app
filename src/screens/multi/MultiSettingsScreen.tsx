import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { Screen, Stack, Text, Card, PageHeader, Badge, useToast } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { useApp } from '../../data/AppContext';

const items: { icon: keyof typeof Ionicons.glyphMap; title: string; sub: string; badge?: string }[] = [
  { icon: 'storefront-outline', title: 'Locations', sub: '3 active · add new location' },
  { icon: 'people-outline', title: 'Operators & roles', sub: '12 users · 4 managers' },
  { icon: 'pricetag-outline', title: 'Menu sync', sub: 'Linked to NativeID menu API', badge: 'Live' },
  { icon: 'shield-checkmark-outline', title: 'Approvals', sub: 'Transfers >50kg need owner approval' },
  { icon: 'cloud-upload-outline', title: 'Sync & backups', sub: 'Last backup 14:00 GMT+1' },
  { icon: 'help-circle-outline', title: 'Support (WhatsApp)', sub: '<5 min average response' },
];

export const MultiSettingsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { signOut, profile } = useApp();
  const firstName = profile.fullName.split(' ')[0] || 'Operator';
  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Settings"
          title="Network configuration"
          subtitle="Operator-level controls for all locations."
        />

        <Card>
          <Stack direction="row" align="center" gap="md">
            <View style={styles.avatar}>
              <Text variant="bodyStrong" color="#FFF">{firstName[0]?.toUpperCase() ?? 'O'}</Text>
            </View>
            <Stack gap="xs" style={{ flex: 1 }}>
              <Text variant="h2">{profile.fullName || 'Operator'}</Text>
              <Text variant="small" color={colors.textSecondary}>
                Operations Director{profile.phone ? ` · +234 ${profile.phone}` : ''}
              </Text>
            </Stack>
            <Badge label="Owner" tone="primary" />
          </Stack>
        </Card>

        <Card>
          <Stack gap="sm">
            {items.map((item, i) => (
              <Pressable
                key={item.title}
                onPress={() => toast.show(`${item.title} · opening details`, { tone: 'info' })}
                style={({ pressed }) => [
                  styles.row,
                  i !== items.length - 1 && styles.rowBorder,
                  pressed && { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <View style={styles.icon}>
                  <Ionicons name={item.icon} size={20} color={colors.primary} />
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Stack direction="row" align="center" gap="sm">
                    <Text variant="bodyStrong">{item.title}</Text>
                    {item.badge ? <Badge label={item.badge} tone="primary" /> : null}
                  </Stack>
                  <Text variant="small" color={colors.textSecondary}>{item.sub}</Text>
                </Stack>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
            ))}
          </Stack>
        </Card>

        <Pressable
          onPress={() => {
            signOut();
            nav.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Auth', state: { routes: [{ name: 'Splash' }] } }],
              })
            );
          }}
          style={styles.logout}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text variant="bodyStrong" color={colors.danger}>Sign out</Text>
        </Pressable>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
  },
  rowBorder: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.dangerLight,
    backgroundColor: colors.dangerLight,
  },
});
