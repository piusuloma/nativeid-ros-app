import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  Button,
  PageHeader,
  Input,
  Divider,
  SegmentedControl,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockLocations, mockIngredients } from '../../data/mock';
import { Transfer } from '../../data/types';
import { formatNaira, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Filter = 'active' | 'pending' | 'history';

const statusTone = (s: Transfer['status']) =>
  s === 'disputed'
    ? 'danger'
    : s === 'pending'
    ? 'warning'
    : s === 'in_transit'
    ? 'primary'
    : 'success';

export const TransfersScreen: React.FC = () => {
  const toast = useToast();
  const { transfers, updateTransfer, createTransfer, logActivity } = useApp();
  const [filter, setFilter] = useState<Filter>('active');
  const [destination, setDestination] = useState(mockLocations[0].name);
  const [item, setItem] = useState(mockIngredients[1].name);
  const [qty, setQty] = useState('');

  const filtered = transfers.filter((t) => {
    if (filter === 'active') return t.status === 'disputed' || t.status === 'in_transit';
    if (filter === 'pending') return t.status === 'pending';
    return t.status === 'received';
  });

  const approve = (t: Transfer) => {
    updateTransfer(t.id, { status: 'received', receivedQty: t.receivedQty ?? t.sentQty });
    logActivity({ actor: 'Kunle', tone: 'success', message: `Approved transfer · ${t.item} → ${t.to}` });
    toast.show(`Approved · ${t.item} → ${t.to}`, { tone: 'success' });
  };

  const receiveAsSent = (t: Transfer) => {
    updateTransfer(t.id, { status: 'received', receivedQty: t.sentQty });
    toast.show(`Marked as fully received · ${t.item} → ${t.to}`, { tone: 'success' });
  };

  const reject = (t: Transfer) => {
    updateTransfer(t.id, { status: 'disputed' });
    toast.show(`Rejected · ${t.item} → ${t.to} moved to disputes`, { tone: 'danger' });
  };

  const escalate = (t: Transfer) => {
    logActivity({ actor: 'Kunle', tone: 'danger', message: `Escalated dispute · ${t.item} → ${t.to}` });
    toast.show(`Dispute escalated to Strong Room manager`, { tone: 'warning' });
  };

  const reprint = (t: Transfer) => {
    toast.show(`Printing receipt for ${t.id}`, { tone: 'info' });
  };

  const sendNew = () => {
    if (!qty) return;
    createTransfer({
      from: 'Strong Room',
      to: destination,
      item,
      sentQty: parseFloat(qty),
      unit: mockIngredients.find((i) => i.name === item)?.unit ?? 'kg',
      status: 'pending',
    });
    toast.show(`Sent ${qty}${mockIngredients.find((i) => i.name === item)?.unit} to ${destination}`, {
      tone: 'success',
    });
    setQty('');
  };

  return (
    <Screen maxWidth={1200}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Transfers"
          title="Strong Room movements"
          subtitle="Track what was sent, what arrived, and what’s missing."
          right={<Badge label="Strong Room online" tone="primary" dot />}
        />

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'active', label: 'Needs action' },
            { value: 'pending', label: 'Pending approval' },
            { value: 'history', label: 'Received' },
          ]}
        />

        <Stack direction="row" gap="md" wrap>
          <Stack gap="md" style={{ flex: 1.4, minWidth: 360 }}>
            {filtered.length === 0 ? (
              <Card>
                <Stack gap="sm" align="center">
                  <Ionicons name="checkmark-circle-outline" size={32} color={colors.success} />
                  <Text variant="bodyStrong">Nothing in this view</Text>
                </Stack>
              </Card>
            ) : (
              filtered.map((t) => {
                const missing =
                  t.receivedQty != null ? t.sentQty - t.receivedQty : null;
                const isDisputed = t.status === 'disputed';
                return (
                  <Card
                    key={t.id}
                    tone={isDisputed ? 'danger' : t.status === 'pending' ? 'warning' : 'default'}
                  >
                    <Stack gap="md">
                      <Stack direction="row" justify="space-between" align="center" wrap>
                        <Stack gap="xs">
                          <Text variant="h3">
                            {t.from} → {t.to}
                          </Text>
                          <Text variant="small" color={colors.textSecondary}>
                            {t.item} · created {formatRelative(t.createdAt)}
                          </Text>
                        </Stack>
                        <Badge label={t.status} tone={statusTone(t.status)} dot />
                      </Stack>
                      <Stack direction="row" gap="lg" wrap>
                        <Stack gap="xs">
                          <Text variant="smallStrong" color={colors.textSecondary}>Sent</Text>
                          <Text variant="h2">{t.sentQty}{t.unit}</Text>
                        </Stack>
                        <Stack gap="xs">
                          <Text variant="smallStrong" color={colors.textSecondary}>Received</Text>
                          <Text
                            variant="h2"
                            color={
                              t.receivedQty == null
                                ? colors.textMuted
                                : missing && missing > 0
                                ? colors.danger
                                : colors.success
                            }
                          >
                            {t.receivedQty == null ? '—' : `${t.receivedQty}${t.unit}`}
                          </Text>
                        </Stack>
                        {missing && missing !== 0 ? (
                          <Stack gap="xs">
                            <Text variant="smallStrong" color={colors.danger}>Discrepancy</Text>
                            <Text variant="h2" color={colors.danger}>
                              -{missing}{t.unit}
                            </Text>
                          </Stack>
                        ) : null}
                      </Stack>
                      <Divider gap={spacing.xs} />
                      <Stack direction="row" gap="sm" wrap>
                        {t.status === 'pending' ? (
                          <>
                            <Button
                              title="Approve"
                              variant="success"
                              onPress={() => approve(t)}
                              leftIcon={<Ionicons name="checkmark" size={14} color="#FFF" />}
                            />
                            <Button title="Reject" variant="danger" onPress={() => reject(t)} />
                          </>
                        ) : t.status === 'disputed' ? (
                          <>
                            <Button
                              title="Approve as is"
                              variant="success"
                              onPress={() => approve(t)}
                            />
                            <Button
                              title="Accept full quantity"
                              variant="secondary"
                              onPress={() => receiveAsSent(t)}
                            />
                            <Button title="Escalate" variant="danger" onPress={() => escalate(t)} />
                          </>
                        ) : t.status === 'in_transit' ? (
                          <>
                            <Button
                              title="Mark received"
                              variant="success"
                              onPress={() => receiveAsSent(t)}
                            />
                            <Button title="Report issue" variant="danger" onPress={() => reject(t)} />
                          </>
                        ) : (
                          <Button title="Print receipt" variant="ghost" onPress={() => reprint(t)} />
                        )}
                      </Stack>
                    </Stack>
                  </Card>
                );
              })
            )}
          </Stack>

          <Card style={{ flex: 1, minWidth: 320 }} elevation="medium">
            <Stack gap="md">
              <Stack gap="xs">
                <Text variant="h3">Create new transfer</Text>
                <Text variant="small" color={colors.textSecondary}>
                  From Strong Room to any branch. Branch confirms on arrival.
                </Text>
              </Stack>
              <Input label="From" value="Strong Room" editable={false} />
              <View>
                <Text variant="smallStrong" color={colors.textSecondary}>To</Text>
                <Stack direction="row" gap="sm" wrap style={{ marginTop: spacing.xs }}>
                  {mockLocations.map((l) => {
                    const active = destination === l.name;
                    return (
                      <Pressable
                        key={l.id}
                        onPress={() => setDestination(l.name)}
                        style={[
                          styles.chip,
                          {
                            borderColor: active ? colors.primary : colors.border,
                            backgroundColor: active ? colors.primaryLight : colors.surface,
                          },
                        ]}
                      >
                        <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                          {l.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </Stack>
              </View>
              <View>
                <Text variant="smallStrong" color={colors.textSecondary}>Item</Text>
                <Stack direction="row" gap="sm" wrap style={{ marginTop: spacing.xs }}>
                  {mockIngredients.slice(0, 8).map((ing) => {
                    const active = item === ing.name;
                    return (
                      <Pressable
                        key={ing.id}
                        onPress={() => setItem(ing.name)}
                        style={[
                          styles.chip,
                          {
                            borderColor: active ? colors.primary : colors.border,
                            backgroundColor: active ? colors.primaryLight : colors.surface,
                          },
                        ]}
                      >
                        <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                          {ing.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </Stack>
              </View>
              <Input
                label="Quantity"
                keyboardType="numeric"
                placeholder="e.g. 50"
                value={qty}
                onChangeText={(t) => setQty(t.replace(/[^0-9.]/g, ''))}
                rightAdornment={
                  <Text variant="small" color={colors.textMuted}>
                    {mockIngredients.find((i) => i.name === item)?.unit ?? 'kg'}
                  </Text>
                }
              />
              <Button title="Send request" disabled={!qty} fullWidth onPress={sendNew} />
            </Stack>
          </Card>
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
