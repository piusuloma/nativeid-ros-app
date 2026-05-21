import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  Stack,
  Text,
  Card,
  PageHeader,
  StatTile,
  Button,
  SegmentedControl,
  Badge,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockLocations } from '../../data/mock';
import { formatNaira } from '../../utils/format';

type Range = 'today' | 'week' | 'month';

export const MultiReportsScreen: React.FC = () => {
  const toast = useToast();
  const [range, setRange] = useState<Range>('week');
  const totalSales = mockLocations.reduce((s, l) => s + l.sales, 0);
  const maxSales = Math.max(...mockLocations.map((l) => l.sales));

  return (
    <Screen maxWidth={1200}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Reports · Multi"
          title="Network performance"
          subtitle="Compare locations side by side."
          right={
            <Stack direction="row" gap="sm">
              <Button
                title="Export CSV"
                variant="ghost"
                onPress={() =>
                  toast.show('CSV ready · multi-location-report.csv', { tone: 'success' })
                }
                leftIcon={<Ionicons name="download-outline" size={14} color={colors.textPrimary} />}
              />
              <Button
                title="Share"
                variant="secondary"
                onPress={() => toast.show('Share link copied to clipboard', { tone: 'success' })}
                leftIcon={<Ionicons name="share-outline" size={14} color={colors.primary} />}
              />
            </Stack>
          }
        />

        <SegmentedControl
          value={range}
          onChange={setRange}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
          ]}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile label="Combined sales" value={formatNaira(totalSales)} trend="up" trendLabel="+11%" icon="trending-up" />
          <StatTile label="Combined variances" value={formatNaira(10700)} tone="danger" icon="alert-circle-outline" />
          <StatTile label="Best location" value="Agungi" caption="0 variances" tone="success" icon="ribbon-outline" />
          <StatTile label="Worst location" value="Lekki" caption="3 variances" tone="danger" icon="warning-outline" />
        </Stack>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Sales by location</Text>
              <Badge label={range} tone="primary" />
            </Stack>
            <Stack gap="sm">
              {mockLocations.map((l) => (
                <Stack key={l.id} gap="xs">
                  <Stack direction="row" justify="space-between">
                    <Text variant="bodyStrong">{l.name}</Text>
                    <Text variant="bodyStrong">{formatNaira(l.sales)}</Text>
                  </Stack>
                  <View style={styles.barBg}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${(l.sales / maxSales) * 100}%`,
                          backgroundColor:
                            l.status === 'danger'
                              ? colors.danger
                              : l.status === 'warning'
                              ? colors.warning
                              : colors.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text variant="small" color={colors.textSecondary}>
                    {l.variances} variances · {formatNaira(l.varianceValue)} loss
                  </Text>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  barBg: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
