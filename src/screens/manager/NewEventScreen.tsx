import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Input,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { useApp } from '../../data/AppContext';

export const NewEventScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();
  const { createEvent } = useApp();

  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('22:00');
  const [guests, setGuests] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Main hall');
  const [deposit, setDeposit] = useState('');
  const [notes, setNotes] = useState('');

  const canSubmit =
    name.trim().length > 1 &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    parseInt(guests, 10) > 0 &&
    contact.trim().length > 0;

  const submit = () => {
    if (!canSubmit) return;
    createEvent({
      name: name.trim(),
      date,
      startTime,
      endTime,
      guestCountEstimated: parseInt(guests, 10),
      location,
      contactPerson: contact.trim(),
      contactPhone: phone.trim(),
      depositAmount: parseFloat(deposit) || 0,
      depositPaid: false,
      menu: [],
      staff: [],
      expenses: notes.trim()
        ? [{ id: `ex-${Date.now()}`, label: notes.trim(), amount: 0 }]
        : [],
    });
    toast.show('Event created — add the menu next', { tone: 'success' });
    nav.goBack();
  };

  return (
    <Screen maxWidth={760}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Events · New"
          title="Book a new event"
          subtitle="The basics for now. You can add the menu and staff next."
          onBack={() => nav.goBack()}
        />

        <Card>
          <Stack gap="md">
            <Input
              label="What's the event called?"
              placeholder="e.g. Tunde's Wedding"
              value={name}
              onChangeText={setName}
            />
            <Stack direction="row" gap="md" wrap>
              <View style={{ flex: 1, minWidth: 200 }}>
                <Input
                  label="When? (YYYY-MM-DD)"
                  placeholder="2026-06-15"
                  value={date}
                  onChangeText={setDate}
                />
              </View>
              <View style={{ flex: 1, minWidth: 140 }}>
                <Input
                  label="How many people?"
                  placeholder="100"
                  keyboardType="numeric"
                  value={guests}
                  onChangeText={(t) => setGuests(t.replace(/[^0-9]/g, ''))}
                />
              </View>
            </Stack>
            <Stack direction="row" gap="md" wrap>
              <View style={{ flex: 1, minWidth: 140 }}>
                <Input label="Start time" value={startTime} onChangeText={setStartTime} />
              </View>
              <View style={{ flex: 1, minWidth: 140 }}>
                <Input label="End time" value={endTime} onChangeText={setEndTime} />
              </View>
            </Stack>
            <Input label="Where?" value={location} onChangeText={setLocation} />
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Text variant="h3">Who's the customer?</Text>
            <Input
              label="Their name"
              placeholder="e.g. Tunde Adeyemi"
              value={contact}
              onChangeText={setContact}
            />
            <Input
              label="Phone"
              placeholder="+234 803 ..."
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <Input
              label="Deposit (₦) — optional"
              keyboardType="numeric"
              placeholder="100000"
              leftAdornment={<Text variant="bodyStrong" color={colors.textSecondary}>₦</Text>}
              value={deposit}
              onChangeText={(t) => setDeposit(t.replace(/[^0-9.]/g, ''))}
            />
          </Stack>
        </Card>

        <Card>
          <Stack gap="sm">
            <Text variant="smallStrong" color={colors.textSecondary}>
              Any notes? (optional)
            </Text>
            <TextInput
              multiline
              value={notes}
              onChangeText={(t) => setNotes(t.slice(0, 280))}
              placeholder="e.g. VIP guest list, allergic to nuts, balloon arch"
              placeholderTextColor={colors.textMuted}
              style={styles.notes}
            />
          </Stack>
        </Card>

        <Stack direction="row" justify="space-between" gap="sm">
          <Button title="Cancel" variant="ghost" onPress={() => nav.goBack()} />
          <Button title="Create event" size="lg" disabled={!canSubmit} onPress={submit} />
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  notes: {
    minHeight: 96,
    borderRadius: radius.md,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    textAlignVertical: 'top',
    fontSize: 14,
    fontFamily: Platform.select({
      web: 'inherit',
      default: undefined,
    }),
  },
});
