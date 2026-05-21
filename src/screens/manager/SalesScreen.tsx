import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Stack, Text, Card, PageHeader, StatTile, Badge } from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockOrders, mockRecipes, summaryToday } from '../../data/mock';
import { formatNaira, formatTime } from '../../utils/format';

const topItems = [
  { name: 'Jollof Rice', count: 38, revenue: 133000 },
  { name: 'Pepper Soup', count: 22, revenue: 88000 },
  { name: 'Beer', count: 31, revenue: 31000 },
  { name: 'Coke', count: 24, revenue: 12000 },
  { name: 'Goat Meat', count: 11, revenue: 55000 },
];

const maxRevenue = Math.max(...topItems.map((i) => i.revenue));

export const SalesScreen: React.FC = () => {
  const nav = useNavigation<any>();
  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Sales"
          title="Today’s sales"
          subtitle="61 orders across waiter and QR channels"
          onBack={() => nav.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile label="Sales" value={formatNaira(summaryToday.salesToday)} icon="trending-up" />
          <StatTile label="Orders" value="61" caption="38 waiter · 23 QR" icon="receipt-outline" />
          <StatTile label="Avg ticket" value={formatNaira(7951)} icon="pricetag-outline" />
          <StatTile label="Refunds" value={formatNaira(15000)} tone="warning" icon="return-up-back-outline" />
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1, minWidth: 360 }}>
            <Stack gap="md">
              <Text variant="h3">Top items</Text>
              <Stack gap="sm">
                {topItems.map((item) => (
                  <Stack key={item.name} gap="xs">
                    <Stack direction="row" justify="space-between">
                      <Text variant="bodyStrong">{item.name}</Text>
                      <Text variant="bodyStrong">{formatNaira(item.revenue)}</Text>
                    </Stack>
                    <View style={styles.barBg}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${(item.revenue / maxRevenue) * 100}%` },
                        ]}
                      />
                    </View>
                    <Text variant="small" color={colors.textSecondary}>{item.count} sold</Text>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Card>

          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Text variant="h3">Recent orders</Text>
              <Stack gap="sm">
                {mockOrders.map((o) => (
                  <Stack key={o.id} direction="row" align="center" gap="md" style={styles.row}>
                    <View style={styles.tableBadge}>
                      <Text variant="bodyStrong" color="#FFF">T{o.table ?? '-'}</Text>
                    </View>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text variant="bodyStrong">{o.id}</Text>
                      <Text variant="small" color={colors.textSecondary}>
                        {o.channel === 'qr' ? 'QR order' : 'Waiter order'} · {formatTime(o.openedAt)}
                      </Text>
                    </Stack>
                    <Stack align="flex-end" gap="xs">
                      <Text variant="bodyStrong">{formatNaira(o.total)}</Text>
                      <Badge
                        label={o.state}
                        tone={o.state === 'paid' ? 'success' : o.state === 'open' ? 'warning' : 'neutral'}
                      />
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Card>
        </Stack>

        <Card>
          <Stack gap="md">
            <Stack direction="row" align="center" gap="sm">
              <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
              <Text variant="h3">Channel split</Text>
            </Stack>
            <View style={styles.split}>
              <View style={[styles.splitFill, { flex: 38, backgroundColor: colors.primary }]} />
              <View style={[styles.splitFill, { flex: 23, backgroundColor: colors.primaryLight }]} />
            </View>
            <Stack direction="row" gap="md">
              <Stack direction="row" align="center" gap="sm">
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                <Text variant="small">Waiter · 38 orders · {formatNaira(305000)}</Text>
              </Stack>
              <Stack direction="row" align="center" gap="sm">
                <View style={[styles.dot, { backgroundColor: colors.primaryLight, borderColor: colors.primary, borderWidth: 1 }]} />
                <Text variant="small">QR · 23 orders · {formatNaira(180000)}</Text>
              </Stack>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  barBg: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
  row: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  tableBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  split: {
    flexDirection: 'row',
    height: 16,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSunken,
  },
  splitFill: {
    height: '100%',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
