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
  Input,
  SegmentedControl,
  StatTile,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { Reservation, ReservationStatus } from '../../data/types';
import { formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Filter = 'today' | 'tomorrow' | 'all';

const statusTone = (s: ReservationStatus): 'primary' | 'warning' | 'success' | 'danger' | 'neutral' => {
  switch (s) {
    case 'confirmed':
      return 'primary';
    case 'pending':
      return 'warning';
    case 'seated':
    case 'completed':
      return 'success';
    case 'cancelled':
    case 'no_show':
      return 'danger';
    default:
      return 'neutral';
  }
};

const statusLabel = (s: ReservationStatus) => {
  switch (s) {
    case 'pending':
      return 'Waiting to confirm';
    case 'confirmed':
      return 'All set';
    case 'seated':
      return 'At the table';
    case 'completed':
      return 'Done';
    case 'cancelled':
      return 'Cancelled';
    case 'no_show':
      return 'No-show';
    default:
      return s;
  }
};

const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const ReservationsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { reservations, createReservation, updateReservation } = useApp();
  const [filter, setFilter] = useState<Filter>('today');
  const [creating, setCreating] = useState(false);

  // New reservation form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('19:00');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    return reservations
      .filter((r) => {
        if (filter === 'today') return r.date === today;
        if (filter === 'tomorrow') return r.date === tomorrow;
        return true;
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [reservations, filter]);

  const todayCount = reservations.filter((r) => r.date === today && r.status !== 'cancelled' && r.status !== 'no_show').length;
  const totalSeats = reservations
    .filter((r) => r.date === today && (r.status === 'confirmed' || r.status === 'pending'))
    .reduce((s, r) => s + r.partySize, 0);

  const canCreate =
    name.trim().length > 1 &&
    phone.trim().length > 5 &&
    parseInt(partySize, 10) > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    /^\d{2}:\d{2}$/.test(time);

  const submit = () => {
    if (!canCreate) return;
    createReservation({
      customerName: name.trim(),
      customerPhone: phone.trim(),
      partySize: parseInt(partySize, 10),
      date,
      time,
      notes: notes.trim() || undefined,
    });
    toast.show(`Reservation booked for ${name} · ${date} ${time}`, { tone: 'success' });
    setName('');
    setPhone('');
    setPartySize('2');
    setNotes('');
    setCreating(false);
  };

  const confirm = (r: Reservation) => {
    updateReservation(r.id, { status: 'confirmed' });
    toast.show(`Confirmed ${r.customerName}'s booking`, { tone: 'success' });
  };

  const noShow = (r: Reservation) => {
    updateReservation(r.id, { status: 'no_show' });
    toast.show(`${r.customerName} marked as no-show`, { tone: 'warning' });
  };

  const seat = (r: Reservation) => {
    updateReservation(r.id, { status: 'seated' });
    toast.show(`${r.customerName} seated`, { tone: 'success' });
  };

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Reservations"
          title="Tables booked ahead"
          subtitle="Confirm bookings, see who's coming, prepare the table."
          onBack={() => nav.goBack()}
          right={
            <Button
              title="New booking"
              size="lg"
              onPress={() => setCreating(true)}
              leftIcon={<Ionicons name="add" size={16} color="#FFF" />}
            />
          }
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile label="Today's bookings" value={String(todayCount)} caption={`${totalSeats} seats reserved`} tone={todayCount ? 'default' : 'success'} icon="calendar-outline" />
        </Stack>

        {creating ? (
          <Card elevation="medium">
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center">
                <Text variant="h3">New booking</Text>
                <Pressable onPress={() => setCreating(false)} hitSlop={8}>
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </Pressable>
              </Stack>
              <Input label="Customer name" placeholder="e.g. Adesuwa" value={name} onChangeText={setName} />
              <Input label="Phone" placeholder="+234 ..." keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
              <Stack direction="row" gap="md" wrap>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Input label="People" keyboardType="numeric" value={partySize} onChangeText={(t) => setPartySize(t.replace(/[^0-9]/g, ''))} />
                </View>
                <View style={{ flex: 1, minWidth: 160 }}>
                  <Input label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
                </View>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Input label="Time (HH:MM)" value={time} onChangeText={setTime} />
                </View>
              </Stack>
              <Input label="Notes (optional)" placeholder="e.g. anniversary, window seat" value={notes} onChangeText={setNotes} />
              <Stack direction="row" justify="space-between">
                <Button title="Cancel" variant="ghost" onPress={() => setCreating(false)} />
                <Button title="Book it" disabled={!canCreate} onPress={submit} />
              </Stack>
            </Stack>
          </Card>
        ) : null}

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'tomorrow', label: 'Tomorrow' },
            { value: 'all', label: 'All' },
          ]}
        />

        <Stack gap="md">
          {filtered.length === 0 ? (
            <Card>
              <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
                <Ionicons name="calendar-clear-outline" size={28} color={colors.textMuted} />
                <Text variant="bodyStrong">No bookings here</Text>
                <Text variant="small" color={colors.textMuted}>Tap “New booking” to add one.</Text>
              </Stack>
            </Card>
          ) : (
            filtered.map((r) => (
              <Card key={r.id}>
                <Stack direction="row" align="center" gap="md" wrap>
                  <View style={styles.timeBadge}>
                    <Text variant="bodyStrong" color="#FFF">{r.time}</Text>
                  </View>
                  <Stack gap="xs" style={{ flex: 1, minWidth: 200 }}>
                    <Stack direction="row" align="center" gap="sm" wrap>
                      <Text variant="bodyStrong">{r.customerName}</Text>
                      <Badge label={statusLabel(r.status)} tone={statusTone(r.status)} dot />
                    </Stack>
                    <Text variant="small" color={colors.textSecondary}>
                      {r.partySize} {r.partySize === 1 ? 'person' : 'people'} · {r.date} · {r.customerPhone}
                    </Text>
                    {r.notes ? (
                      <Text variant="small" color={colors.warning}>
                        Note: {r.notes}
                      </Text>
                    ) : null}
                  </Stack>
                  <Stack direction="row" gap="sm">
                    {r.status === 'pending' ? (
                      <Button title="Confirm" size="sm" onPress={() => confirm(r)} />
                    ) : null}
                    {r.status === 'confirmed' ? (
                      <Button title="Seat now" size="sm" variant="success" onPress={() => seat(r)} />
                    ) : null}
                    {(r.status === 'pending' || r.status === 'confirmed') ? (
                      <Button title="No-show" size="sm" variant="ghost" onPress={() => noShow(r)} />
                    ) : null}
                  </Stack>
                </Stack>
              </Card>
            ))
          )}
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  timeBadge: {
    width: 64,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
