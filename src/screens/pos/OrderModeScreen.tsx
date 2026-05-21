import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen, Stack, Text, Card, Badge, PageHeader } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { POSStackParamList } from '../../navigation/types';
import { useApp } from '../../data/AppContext';

type Props = NativeStackScreenProps<POSStackParamList, 'OrderMode'>;

interface Mode {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  bullets: string[];
  badge: string;
  onPress: () => void;
}

export const OrderModeScreen: React.FC<Props> = ({ navigation, route }) => {
  const orderId = route.params?.orderId;
  const { orders, voidOrder } = useApp();
  const order = orders.find((o) => o.id === orderId);

  const modes: Mode[] = [
    {
      icon: 'qr-code-outline',
      title: 'Customer scans QR',
      subtitle: 'Customer self-orders on their phone',
      bullets: ['Faster', 'Reduces labour', 'Same inventory deduction'],
      badge: 'Self-service',
      onPress: () => {
        // QR orders skip table selection — we treat them as bar-channel for the demo
        if (orderId) {
          navigation.navigate('OrderEntry', { orderId });
        }
      },
    },
    {
      icon: 'tablet-portrait-outline',
      title: 'Waiter takes order',
      subtitle: 'Use this tablet',
      bullets: ['Personal service', 'Upsell suggestions', 'Recommended for VIPs'],
      badge: 'Premium',
      onPress: () => navigation.navigate('TableSelect'),
    },
  ];

  const cancel = () => {
    if (orderId && order && order.lines.length === 0) {
      voidOrder(orderId, 'Abandoned before items');
    }
    navigation.goBack();
  };

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow={`New order · ${order?.number ?? ''}`}
          title="How would you like to order?"
          subtitle="You can switch any time. Both modes deduct inventory the same way."
          onBack={cancel}
        />

        <Stack direction="row" gap="md" wrap>
          {modes.map((m) => (
            <Pressable
              key={m.title}
              onPress={m.onPress}
              style={({ pressed }) => [{ flex: 1, minWidth: 320 }, pressed && { opacity: 0.95 }]}
            >
              <Card elevation="medium">
                <Stack gap="md">
                  <Stack direction="row" justify="space-between" align="flex-start">
                    <View style={styles.icon}>
                      <Ionicons name={m.icon} size={28} color={colors.primary} />
                    </View>
                    <Badge label={m.badge} tone="primary" />
                  </Stack>
                  <Stack gap="xs">
                    <Text variant="h2">{m.title}</Text>
                    <Text variant="body" color={colors.textSecondary}>{m.subtitle}</Text>
                  </Stack>
                  <Stack gap="sm">
                    {m.bullets.map((b) => (
                      <Stack key={b} direction="row" align="center" gap="sm">
                        <Ionicons name="checkmark" size={16} color={colors.success} />
                        <Text variant="body">{b}</Text>
                      </Stack>
                    ))}
                  </Stack>
                  <Stack direction="row" align="center" justify="space-between" style={{ marginTop: spacing.sm }}>
                    <Text variant="bodyStrong" color={colors.primary}>Continue</Text>
                    <Ionicons name="arrow-forward" size={18} color={colors.primary} />
                  </Stack>
                </Stack>
              </Card>
            </Pressable>
          ))}
        </Stack>

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">Both modes are enabled here</Text>
              <Text variant="small" color={colors.textSecondary}>
                QR is configured via the NativeID menu integration — orders sync automatically once placed.
              </Text>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
