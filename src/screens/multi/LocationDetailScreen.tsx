import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  PageHeader,
  StatTile,
  Badge,
  AlertBanner,
  Button,
  Divider,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockLocations, mockAlerts, mockStaff, mockInventory, mockIngredients } from '../../data/mock';
import { formatNaira, formatRelative } from '../../utils/format';

export const LocationDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const toast = useToast();
  const id = (route.params?.locationId as string) ?? mockLocations[0].id;
  const loc = mockLocations.find((l) => l.id === id) ?? mockLocations[0];

  const ingredient = (iid: string) => mockIngredients.find((i) => i.id === iid)!;

  const message = () =>
    toast.show(`Opened WhatsApp to ${loc.manager}`, { tone: 'info' });
  const callToAction = () =>
    toast.show(`Sent “please action variances” to ${loc.manager}`, {
      tone: 'warning',
      actionLabel: 'Undo',
      onAction: () => toast.show('Action recalled', { tone: 'info' }),
    });
  const drill = () => nav.navigate('Transfers');

  return (
    <Screen maxWidth={1200}>
      <Stack gap="lg">
        <PageHeader
          eyebrow={`Location · ${loc.name}`}
          title={`${loc.name} branch`}
          subtitle={`Managed by ${loc.manager} · ${loc.staffOnDuty} staff on duty`}
          onBack={() => nav.navigate('Dashboard')}
          right={
            <Stack direction="row" gap="sm">
              <Button
                title="Message manager"
                variant="secondary"
                onPress={message}
                leftIcon={<Ionicons name="chatbubble-outline" size={14} color={colors.primary} />}
              />
              <Button
                title="Send action"
                onPress={callToAction}
                leftIcon={<Ionicons name="megaphone-outline" size={14} color="#FFF" />}
              />
            </Stack>
          }
        />

        {loc.variances > 0 ? (
          <AlertBanner
            tone="danger"
            title={`${loc.variances} open variance${loc.variances > 1 ? 's' : ''} at ${loc.name}`}
            message={`${formatNaira(loc.varianceValue)} potential loss — investigate before close.`}
            actionLabel="Drill into transfers"
            onAction={drill}
          />
        ) : null}

        <Stack direction="row" gap="md" wrap>
          <StatTile label="Sales today" value={formatNaira(loc.sales)} icon="trending-up" />
          <StatTile label="Cash on hand" value={formatNaira(loc.cash)} caption={`${formatNaira(loc.sales - loc.cash)} pending`} icon="cash-outline" />
          <StatTile label="Variance loss" value={formatNaira(loc.varianceValue)} tone={loc.variances > 0 ? 'danger' : 'success'} icon="alert-circle-outline" />
          <StatTile label="Staff" value={`${loc.staffOnDuty}`} caption="2 short for dinner" tone="warning" icon="people-outline" />
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1.2, minWidth: 360 }}>
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">Inventory snapshot</Text>
                <Badge label={`${mockInventory.length} ingredients`} tone="primary" />
              </Stack>
              <Stack gap="sm">
                {mockInventory.slice(0, 6).map((it) => {
                  const ing = ingredient(it.ingredientId);
                  const variance = it.actual - it.expected;
                  const off = Math.abs(variance) > 0.01;
                  return (
                    <Stack
                      key={it.ingredientId}
                      direction="row"
                      align="center"
                      gap="md"
                      style={styles.row}
                    >
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{ing.name}</Text>
                        <Text variant="small" color={colors.textSecondary}>
                          Counted {formatRelative(it.lastCountedAt)}
                        </Text>
                      </Stack>
                      <Text variant="bodyStrong">{it.actual} {ing.unit}</Text>
                      {off ? (
                        <Badge
                          label={`${variance > 0 ? '+' : ''}${variance.toFixed(1)}`}
                          tone={variance < 0 ? 'danger' : 'warning'}
                          dot
                        />
                      ) : (
                        <Badge label="OK" tone="success" />
                      )}
                    </Stack>
                  );
                })}
              </Stack>
            </Stack>
          </Card>

          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Text variant="h3">Live variances</Text>
              <Stack gap="sm">
                {mockAlerts.slice(0, 3).map((a) => (
                  <Stack
                    key={a.id}
                    direction="row"
                    align="center"
                    gap="md"
                    style={styles.row}
                  >
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            a.status === 'resolved'
                              ? colors.success
                              : a.status === 'investigating'
                              ? colors.warning
                              : colors.danger,
                        },
                      ]}
                    />
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text variant="bodyStrong">{a.itemName}</Text>
                      <Text variant="small" color={colors.textSecondary}>
                        {a.shift} · {formatRelative(a.detectedAt)}
                      </Text>
                    </Stack>
                    <Text variant="bodyStrong" color={colors.danger}>{formatNaira(a.loss)}</Text>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Card>
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Text variant="h3">Cash position</Text>
              <Stack gap="sm">
                <Stack direction="row" justify="space-between">
                  <Text variant="body" color={colors.textSecondary}>Expected</Text>
                  <Text variant="bodyStrong">{formatNaira(loc.sales)}</Text>
                </Stack>
                <Stack direction="row" justify="space-between">
                  <Text variant="body" color={colors.textSecondary}>Counted</Text>
                  <Text variant="bodyStrong">{formatNaira(loc.cash)}</Text>
                </Stack>
                <Divider gap={spacing.xs} />
                <Stack direction="row" justify="space-between" align="center">
                  <Text variant="h3">{loc.cash >= loc.sales ? 'Balanced' : 'Shortage'}</Text>
                  <Text
                    variant="metric"
                    color={loc.cash >= loc.sales ? colors.success : colors.danger}
                  >
                    {formatNaira(loc.cash - loc.sales)}
                  </Text>
                </Stack>
              </Stack>
            </Stack>
          </Card>

          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Text variant="h3">Staff on duty</Text>
              <Stack gap="sm">
                {mockStaff
                  .filter((s) => s.onDuty)
                  .slice(0, 5)
                  .map((s) => (
                    <Stack
                      key={s.id}
                      direction="row"
                      align="center"
                      gap="md"
                      style={styles.row}
                    >
                      <View style={styles.avatar}>
                        <Text variant="smallStrong" color="#FFF">
                          {s.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                        </Text>
                      </View>
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{s.name}</Text>
                        <Text variant="small" color={colors.textSecondary}>
                          {s.role} · {s.shift}
                        </Text>
                      </Stack>
                      {s.variancesThisWeek > 0 ? (
                        <Badge label={`${s.variancesThisWeek}`} tone={s.variancesThisWeek >= 3 ? 'danger' : 'warning'} dot />
                      ) : (
                        <Badge label="Clean" tone="success" />
                      )}
                    </Stack>
                  ))}
              </Stack>
            </Stack>
          </Card>
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
