import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  Button,
  PageHeader,
  StatTile,
  Divider,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockRecipes } from '../../data/mock';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const recipeName = (id: string) => mockRecipes.find((r) => r.id === id)?.name ?? id;

const formatFullDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const tierEmoji = (t: 'bronze' | 'silver' | 'gold' | 'platinum') =>
  t === 'platinum' ? '💎' : t === 'gold' ? '🥇' : t === 'silver' ? '🥈' : '🥉';

export const CustomerDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const route = useRoute<RouteProp<{ params: { id: string } }, 'params'>>();
  const { customers } = useApp();
  const customer = customers.find((c) => c.id === route.params.id);

  if (!customer) {
    return (
      <Screen maxWidth={640} centered scroll={false}>
        <Card>
          <Stack gap="md" align="center">
            <Ionicons name="alert-circle-outline" size={28} color={colors.warning} />
            <Text variant="h3">Customer not found</Text>
            <Button title="Back" onPress={() => nav.goBack()} />
          </Stack>
        </Card>
      </Screen>
    );
  }

  const daysSince = Math.floor(
    (Date.now() - new Date(customer.lastVisit).getTime()) / (1000 * 60 * 60 * 24)
  );
  const lapsed = daysSince >= 30;
  const avgSpend = customer.visits ? customer.totalSpent / customer.visits : 0;

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Customer"
          title={customer.name}
          subtitle={`${tierEmoji(customer.tier)} ${customer.tier} tier · since ${formatFullDate(customer.firstVisit)}`}
          onBack={() => nav.goBack()}
          right={
            <Stack direction="row" gap="sm">
              <Button
                title="WhatsApp"
                variant="secondary"
                leftIcon={<Ionicons name="logo-whatsapp" size={14} color={colors.primary} />}
                onPress={() => toast.show(`Opening WhatsApp to ${customer.name}`, { tone: 'info' })}
              />
              {lapsed ? (
                <Button
                  title="Send win-back"
                  onPress={() =>
                    toast.show(`Win-back coupon sent to ${customer.name}`, {
                      tone: 'success',
                      actionLabel: 'Undo',
                      onAction: () => toast.show('Recalled', { tone: 'info' }),
                    })
                  }
                  leftIcon={<Ionicons name="paper-plane" size={14} color="#FFF" />}
                />
              ) : null}
            </Stack>
          }
        />

        {lapsed ? (
          <Card tone="warning">
            <Stack direction="row" align="center" gap="md">
              <Ionicons name="time-outline" size={20} color={colors.warning} />
              <Stack gap="xs" style={{ flex: 1 }}>
                <Text variant="bodyStrong">Hasn't visited in {daysSince} days</Text>
                <Text variant="small" color={colors.textSecondary}>
                  Try a win-back offer: "We miss you — ₦1,000 off your next visit"
                </Text>
              </Stack>
            </Stack>
          </Card>
        ) : null}

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Visits"
            value={String(customer.visits)}
            caption={`Last in ${formatRelative(customer.lastVisit)}`}
            icon="walk-outline"
          />
          <StatTile
            label="All-time spend"
            value={formatNaira(customer.totalSpent)}
            caption={`Avg ${formatNaira(Math.round(avgSpend))} per visit`}
            icon="wallet-outline"
          />
          <StatTile
            label="Loyalty points"
            value={String(customer.loyaltyPoints)}
            caption={`Worth ${formatNaira(customer.loyaltyPoints * 10)} off`}
            tone="success"
            icon="star-outline"
          />
        </Stack>

        <Card>
          <Stack gap="md">
            <Text variant="h3">Contact</Text>
            <Stack gap="sm">
              <Stack direction="row" align="center" gap="sm">
                <Ionicons name="call-outline" size={16} color={colors.textSecondary} />
                <Text variant="body">{customer.phone}</Text>
              </Stack>
              {customer.email ? (
                <Stack direction="row" align="center" gap="sm">
                  <Ionicons name="mail-outline" size={16} color={colors.textSecondary} />
                  <Text variant="body">{customer.email}</Text>
                </Stack>
              ) : null}
              {customer.birthday ? (
                <Stack direction="row" align="center" gap="sm">
                  <Ionicons name="gift-outline" size={16} color={colors.textSecondary} />
                  <Text variant="body">Birthday: {formatFullDate(customer.birthday)}</Text>
                </Stack>
              ) : null}
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Text variant="h3">Favourite dishes</Text>
            {customer.favouriteItems.length === 0 ? (
              <Text variant="small" color={colors.textMuted}>None recorded yet</Text>
            ) : (
              <Stack direction="row" gap="sm" wrap>
                {customer.favouriteItems.map((rid) => (
                  <View key={rid} style={styles.favChip}>
                    <Text variant="bodyStrong" color={colors.primary}>
                      {recipeName(rid)}
                    </Text>
                  </View>
                ))}
              </Stack>
            )}
          </Stack>
        </Card>

        {customer.notes ? (
          <Card tone="muted">
            <Stack direction="row" align="flex-start" gap="md">
              <Ionicons name="bookmark-outline" size={18} color={colors.primary} style={{ marginTop: 2 }} />
              <Stack gap="xs" style={{ flex: 1 }}>
                <Text variant="smallStrong" color={colors.textSecondary}>Notes</Text>
                <Text variant="body" color={colors.textPrimary}>{customer.notes}</Text>
              </Stack>
            </Stack>
          </Card>
        ) : null}
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  favChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
  },
});
