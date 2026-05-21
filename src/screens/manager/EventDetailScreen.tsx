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
  Divider,
  MathPanel,
  StatTile,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockStaff } from '../../data/mock';
import { formatNaira } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const staffName = (id: string) => mockStaff.find((s) => s.id === id)?.name ?? '—';

const formatEventDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const EventDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const route = useRoute<RouteProp<{ params: { id: string } }, 'params'>>();
  const { events, updateEvent } = useApp();
  const event = events.find((e) => e.id === route.params.id);

  if (!event) {
    return (
      <Screen maxWidth={640} centered scroll={false}>
        <Card>
          <Stack gap="md" align="center">
            <Ionicons name="alert-circle-outline" size={28} color={colors.warning} />
            <Text variant="h3">Event not found</Text>
            <Button title="Back" onPress={() => nav.goBack()} />
          </Stack>
        </Card>
      </Screen>
    );
  }

  const revenue = event.menu.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const cogs = event.menu.reduce((s, l) => s + l.unitCost * l.qty, 0);
  const staffCost = event.staff.reduce((s, a) => s + a.ratePerHour * a.hours, 0);
  const expenseTotal = event.expenses.reduce((s, x) => s + x.amount, 0);
  const totalCost = cogs + staffCost + expenseTotal;
  const profit = revenue - totalCost;
  const margin = revenue ? (profit / revenue) * 100 : 0;
  const balanceDue = revenue - event.depositAmount;

  const confirm = () => {
    updateEvent(event.id, { status: 'confirmed' });
    toast.show('Event confirmed', { tone: 'success' });
  };

  const markCompleted = () => {
    updateEvent(event.id, { status: 'completed' });
    toast.show('Event marked complete · P&L locked in', { tone: 'success' });
  };

  const cancel = () => {
    updateEvent(event.id, { status: 'cancelled' });
    toast.show('Event cancelled', { tone: 'warning' });
  };

  const profitTone = profit > 0 ? 'success' : profit === 0 ? 'warning' : 'danger';

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Events"
          title={event.name}
          subtitle={`${formatEventDate(event.date)} · ${event.startTime}–${event.endTime} · ${event.location}`}
          onBack={() => nav.goBack()}
          right={
            <Stack direction="row" gap="sm">
              {event.status === 'inquiry' ? (
                <Button title="Confirm booking" onPress={confirm} />
              ) : null}
              {event.status === 'confirmed' ? (
                <Button title="Mark complete" variant="success" onPress={markCompleted} />
              ) : null}
              {event.status !== 'completed' && event.status !== 'cancelled' ? (
                <Button title="Cancel" variant="ghost" onPress={cancel} />
              ) : null}
            </Stack>
          }
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Money in"
            value={formatNaira(revenue)}
            caption={`${event.guestCountActual ?? event.guestCountEstimated} guests`}
            icon="trending-up"
          />
          <StatTile
            label="Money out"
            value={formatNaira(totalCost)}
            caption="Food + staff + extras"
            tone="warning"
            icon="trending-down"
          />
          <StatTile
            label={profit >= 0 ? 'Profit' : 'Loss'}
            value={formatNaira(profit)}
            caption={`${Math.round(margin)}% margin`}
            tone={profitTone}
            icon="cash-outline"
          />
          <StatTile
            label="Deposit"
            value={event.depositPaid ? formatNaira(event.depositAmount) : 'Not paid'}
            caption={
              event.depositPaid
                ? `Balance: ${formatNaira(balanceDue)}`
                : 'Awaiting deposit'
            }
            tone={event.depositPaid ? 'success' : 'warning'}
            icon="wallet-outline"
          />
        </Stack>

        <Card>
          <Stack gap="md">
            <Text variant="h3">Menu</Text>
            <Stack gap="sm">
              {event.menu.map((line) => (
                <Stack
                  key={line.recipeId}
                  direction="row"
                  align="center"
                  gap="md"
                  style={styles.row}
                >
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{line.name}</Text>
                    <Text variant="small" color={colors.textSecondary}>
                      {line.qty} × {formatNaira(line.unitPrice)}
                    </Text>
                  </Stack>
                  <Text variant="bodyStrong">{formatNaira(line.qty * line.unitPrice)}</Text>
                  <Text variant="small" color={colors.textMuted} style={{ minWidth: 90, textAlign: 'right' }}>
                    Cost {formatNaira(line.qty * line.unitCost)}
                  </Text>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Card>

        <Stack direction="row" gap="md" wrap>
          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Text variant="h3">Staff</Text>
              {event.staff.map((a) => (
                <Stack
                  key={a.staffId}
                  direction="row"
                  align="center"
                  gap="md"
                  style={styles.row}
                >
                  <View style={styles.avatar}>
                    <Text variant="smallStrong" color="#FFF">
                      {staffName(a.staffId).split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </Text>
                  </View>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{staffName(a.staffId)}</Text>
                    <Text variant="small" color={colors.textSecondary}>
                      {a.role} · {a.hours} hours
                    </Text>
                  </Stack>
                  <Text variant="bodyStrong">{formatNaira(a.hours * a.ratePerHour)}</Text>
                </Stack>
              ))}
            </Stack>
          </Card>

          <Card style={{ flex: 1, minWidth: 320 }}>
            <Stack gap="md">
              <Text variant="h3">Extra costs</Text>
              {event.expenses.length === 0 ? (
                <Text variant="small" color={colors.textMuted}>None recorded</Text>
              ) : (
                event.expenses.map((ex) => (
                  <Stack
                    key={ex.id}
                    direction="row"
                    align="center"
                    gap="md"
                    style={styles.row}
                  >
                    <Ionicons name="receipt-outline" size={18} color={colors.textSecondary} />
                    <Text variant="body" style={{ flex: 1 }}>{ex.label}</Text>
                    <Text variant="bodyStrong">{formatNaira(ex.amount)}</Text>
                  </Stack>
                ))
              )}
            </Stack>
          </Card>
        </Stack>

        <MathPanel
          defaultOpen
          title="How profit is worked out"
          rows={[
            { label: 'Money in from menu', value: formatNaira(revenue), operator: '' },
            { label: 'Food cost', value: `-${formatNaira(cogs)}`, operator: '−', tone: 'muted' },
            { label: 'Staff cost', value: `-${formatNaira(staffCost)}`, operator: '−', tone: 'muted' },
            { label: 'Extras (decor, DJ etc)', value: `-${formatNaira(expenseTotal)}`, operator: '−', tone: 'muted' },
            {
              label: profit >= 0 ? 'Profit' : 'Loss',
              value: formatNaira(profit),
              operator: '=',
              isResult: true,
              tone: profitTone,
            },
            {
              label: 'Margin',
              value: `${Math.round(margin)}%`,
              operator: '',
              isResult: true,
              tone: profitTone,
            },
          ]}
          footnote="Healthy is 30%+ margin. Below 15% — rethink the price or the menu."
        />

        <Card>
          <Stack gap="md">
            <Text variant="h3">Customer</Text>
            <Stack direction="row" align="center" gap="md">
              <View style={styles.avatar}>
                <Text variant="smallStrong" color="#FFF">
                  {event.contactPerson.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                </Text>
              </View>
              <Stack gap="xs" style={{ flex: 1 }}>
                <Text variant="bodyStrong">{event.contactPerson}</Text>
                <Text variant="small" color={colors.textSecondary}>{event.contactPhone}</Text>
              </Stack>
              <Button
                title="WhatsApp"
                variant="secondary"
                size="sm"
                leftIcon={<Ionicons name="logo-whatsapp" size={14} color={colors.primary} />}
                onPress={() => toast.show('Opening WhatsApp…', { tone: 'info' })}
              />
            </Stack>
          </Stack>
        </Card>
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
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
