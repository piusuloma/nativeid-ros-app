import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  Button,
  PageHeader,
  StatTile,
  SegmentedControl,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { EventBooking } from '../../data/types';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const computeRevenue = (e: EventBooking) =>
  e.menu.reduce((s, l) => s + l.unitPrice * l.qty, 0);

const computeCost = (e: EventBooking) => {
  const cogs = e.menu.reduce((s, l) => s + l.unitCost * l.qty, 0);
  const staff = e.staff.reduce((s, a) => s + a.ratePerHour * a.hours, 0);
  const expenses = e.expenses.reduce((s, x) => s + x.amount, 0);
  return cogs + staff + expenses;
};

type Filter = 'upcoming' | 'completed' | 'all';

const formatEventDate = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

export const EventsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { events } = useApp();
  const [filter, setFilter] = useState<Filter>('upcoming');

  const today = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    if (filter === 'upcoming') return events.filter((e) => e.date >= today && e.status !== 'completed' && e.status !== 'cancelled');
    if (filter === 'completed') return events.filter((e) => e.status === 'completed');
    return events;
  }, [events, filter, today]);

  const upcomingCount = events.filter((e) => e.date >= today && e.status !== 'cancelled').length;
  const totalUpcomingRevenue = events
    .filter((e) => e.date >= today && e.status !== 'cancelled')
    .reduce((s, e) => s + computeRevenue(e), 0);

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Events"
          title="Events & bookings"
          subtitle="Big bookings that earn extra money. See if each one made you a profit."
          onBack={() => nav.goBack()}
          right={
            <Button
              title="New event"
              size="lg"
              onPress={() => nav.navigate('NewEvent' as never)}
              leftIcon={<Ionicons name="add" size={16} color="#FFF" />}
            />
          }
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Coming up"
            value={String(upcomingCount)}
            caption={`${formatNaira(totalUpcomingRevenue)} expected`}
            tone={upcomingCount ? 'default' : 'success'}
            icon="calendar-outline"
          />
          <StatTile
            label="Completed (lifetime)"
            value={String(events.filter((e) => e.status === 'completed').length)}
            icon="checkmark-circle-outline"
          />
        </Stack>

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'upcoming', label: 'Coming up' },
            { value: 'completed', label: 'Done' },
            { value: 'all', label: 'All' },
          ]}
        />

        <Stack gap="md">
          {filtered.length === 0 ? (
            <Card>
              <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                <Ionicons name="calendar-outline" size={28} color={colors.textMuted} />
                <Text variant="bodyStrong">No events in this list</Text>
              </Stack>
            </Card>
          ) : (
            filtered.map((e) => {
              const revenue = computeRevenue(e);
              const cost = computeCost(e);
              const profit = revenue - cost;
              const margin = revenue ? (profit / revenue) * 100 : 0;
              return (
                <Pressable
                  key={e.id}
                  onPress={() => nav.navigate('EventDetail' as never, { id: e.id } as never)}
                >
                  <Card>
                    <Stack gap="md">
                      <Stack direction="row" align="center" gap="md">
                        <View style={styles.dateBadge}>
                          <Text variant="smallStrong" color="#FFF">
                            {formatEventDate(e.date).split(' ')[1]}
                          </Text>
                          <Text variant="bodyStrong" color="#FFF">
                            {formatEventDate(e.date).split(' ')[2]}
                          </Text>
                        </View>
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Stack direction="row" align="center" gap="sm" wrap>
                            <Text variant="h3">{e.name}</Text>
                            <Badge
                              label={e.status}
                              tone={
                                e.status === 'confirmed'
                                  ? 'primary'
                                  : e.status === 'completed'
                                  ? 'success'
                                  : e.status === 'inquiry'
                                  ? 'warning'
                                  : 'neutral'
                              }
                              dot
                            />
                          </Stack>
                          <Text variant="small" color={colors.textSecondary}>
                            {formatEventDate(e.date)} · {e.startTime}–{e.endTime} · {e.location}
                          </Text>
                          <Text variant="small" color={colors.textMuted}>
                            {e.guestCountActual ?? e.guestCountEstimated} guests · {e.contactPerson}
                          </Text>
                        </Stack>
                        <Stack align="flex-end" gap="xs">
                          <Text variant="bodyStrong">{formatNaira(revenue)}</Text>
                          {e.status === 'completed' ? (
                            <Badge
                              label={profit >= 0 ? `+${formatNaira(profit)} profit` : `${formatNaira(profit)} loss`}
                              tone={profit >= 0 ? 'success' : 'danger'}
                              dot
                            />
                          ) : (
                            <Text variant="small" color={colors.textMuted}>
                              {margin > 0 ? `~${Math.round(margin)}% margin` : 'See P&L →'}
                            </Text>
                          )}
                        </Stack>
                      </Stack>
                    </Stack>
                  </Card>
                </Pressable>
              );
            })
          )}
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  dateBadge: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
