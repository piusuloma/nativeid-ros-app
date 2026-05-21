import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  Button,
  PageHeader,
  Divider,
  SegmentedControl,
  MathPanel,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients, mockRecipes, mockStaff } from '../../data/mock';
import { computeVariance } from '../../data/engine';
import { formatNaira, formatTime, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const shifts = ['lunch', 'dinner', 'night'] as const;

const staffById = (id: string) => mockStaff.find((s) => s.id === id);

export const InvestigateScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const toast = useToast();
  const {
    alerts,
    inventory,
    orders,
    transfers,
    updateAlert,
    resolveAlert,
    notesByAlert,
    setNoteForAlert,
    logActivity,
  } = useApp();

  const alertId = (route.params?.alertId as string) ?? alerts[0]?.id;
  const alert = alerts.find((a) => a.id === alertId) ?? alerts[0];
  const staff = staffById(alert.staff);
  const ing = mockIngredients.find((i) => i.name === alert.itemName);
  const breakdown = useMemo(
    () =>
      ing
        ? computeVariance(ing.id, mockIngredients, inventory, orders, mockRecipes, transfers)
        : null,
    [ing, inventory, orders, transfers]
  );

  const [shiftFilter, setShiftFilter] = useState<typeof shifts[number]>(alert.shift as any);
  const [selectedStaff, setSelectedStaff] = useState<string>(alert.staff);
  const [note, setNote] = useState(notesByAlert[alertId] ?? '');

  const saveNote = (text: string) => {
    setNote(text);
    setNoteForAlert(alertId, text);
  };

  const retrain = () => {
    updateAlert(alertId, { status: 'investigating' });
    logActivity({ actor: 'Esther', tone: 'warning', message: `Sent retraining task to ${staff?.name}` });
    toast.show(`Retraining task sent to ${staff?.name}`, { tone: 'warning' });
  };

  const reviewFootage = () => {
    toast.show(`Opening CCTV for ${formatTime(alert.detectedAt)}…`, { tone: 'info' });
  };

  const resolve = () => {
    resolveAlert(alertId, note);
    toast.show(`Resolved · ${alert.itemName} variance`, { tone: 'success' });
    nav.goBack();
  };

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow={`Variance · ${alert.itemName}`}
          title={`${Math.abs(alert.expected - alert.actual)} ${alert.unit} ${alert.actual > alert.expected ? 'over' : 'short'}`}
          subtitle={`Detected ${formatRelative(alert.detectedAt)} · ${formatTime(alert.detectedAt)}`}
          onBack={() => nav.goBack()}
          right={
            <Badge
              label={alert.status}
              tone={
                alert.status === 'resolved'
                  ? 'success'
                  : alert.status === 'investigating'
                  ? 'warning'
                  : 'danger'
              }
              dot
            />
          }
        />

        <Stack direction="row" gap="md" wrap>
          <Card tone="danger" style={{ flex: 1, minWidth: 280 }}>
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.danger}>Estimated loss</Text>
              <Text variant="metric" color={colors.danger}>
                {formatNaira(alert.loss)}
              </Text>
              <Text variant="small" color={colors.textSecondary}>
                Expected {alert.expected} {alert.unit} · Actual {alert.actual} {alert.unit}
              </Text>
            </Stack>
          </Card>
          <Card style={{ flex: 1, minWidth: 280 }}>
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary}>Pattern</Text>
              <Text variant="h2">{alert.pattern ?? 'First occurrence'}</Text>
              <Text variant="small" color={colors.textSecondary}>
                Likely cause: {alert.likelyCause ?? 'Unknown'}
              </Text>
            </Stack>
          </Card>
          <Card style={{ flex: 1, minWidth: 280 }}>
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary}>Responsible</Text>
              <Stack direction="row" align="center" gap="sm">
                <View style={styles.avatar}>
                  <Text variant="smallStrong" color="#FFF">
                    {staff?.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                  </Text>
                </View>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{staff?.name}</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    {staff?.role} · {alert.shift} shift
                  </Text>
                </Stack>
              </Stack>
            </Stack>
          </Card>
        </Stack>

        {breakdown ? (
          <MathPanel
            defaultOpen
            title={`How we got ${formatNaira(alert.loss)} loss`}
            rows={[
              { label: 'Starting stock', value: `${breakdown.startingQty} ${breakdown.ingredient.unit}`, operator: '' },
              {
                label: 'Expected sales usage',
                value: `${breakdown.expectedSales.toFixed(2)} ${breakdown.ingredient.unit}`,
                operator: '−',
                tone: 'muted',
                hint: breakdown.contributingRecipes.length
                  ? breakdown.contributingRecipes.map((r) => `${r.qty}× ${r.recipeName}`).join(', ')
                  : undefined,
              },
              { label: 'Transfers in', value: `${breakdown.transferredIn} ${breakdown.ingredient.unit}`, operator: '+', tone: 'muted' },
              { label: 'Expected remaining', value: `${breakdown.expectedRemaining.toFixed(2)} ${breakdown.ingredient.unit}`, operator: '=', isResult: true },
              { label: 'Physical count', value: `${breakdown.countedQty} ${breakdown.ingredient.unit}`, operator: '', tone: 'muted' },
              {
                label: 'Variance',
                value: `${breakdown.varianceQty > 0 ? '+' : ''}${breakdown.varianceQty.toFixed(2)} ${breakdown.ingredient.unit}`,
                operator: '=',
                isResult: true,
                tone: breakdown.varianceQty < 0 ? 'danger' : breakdown.varianceQty > 0 ? 'warning' : 'success',
              },
              { label: `Cost per ${breakdown.ingredient.unit}`, value: formatNaira(breakdown.costPerUnit), operator: '×', tone: 'muted' },
              { label: 'Loss value', value: formatNaira(breakdown.lossValue), operator: '=', isResult: true, tone: 'danger' },
            ]}
            footnote="The system auto-deducts recipe ingredients with every paid order. Variance = counted − (starting − sold + transfers in − transfers out − wastage)."
          />
        ) : null}

        <Card>
          <Stack gap="md">
            <Text variant="h3">Filter the search</Text>
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary}>Shift</Text>
              <SegmentedControl
                value={shiftFilter}
                onChange={setShiftFilter}
                options={shifts.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))}
              />
            </Stack>
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary}>Staff on shift</Text>
              <Stack direction="row" gap="sm" wrap>
                {mockStaff
                  .filter((s) => s.shift === shiftFilter || s.id === selectedStaff)
                  .slice(0, 5)
                  .map((s) => {
                    const active = s.id === selectedStaff;
                    return (
                      <Pressable
                        key={s.id}
                        onPress={() => setSelectedStaff(s.id)}
                        style={[
                          styles.chip,
                          {
                            borderColor: active ? colors.primary : colors.border,
                            backgroundColor: active ? colors.primaryLight : colors.surface,
                          },
                        ]}
                      >
                        <Text variant="bodyStrong" color={active ? colors.primary : colors.textPrimary}>
                          {s.name.split(' ')[0]}
                        </Text>
                      </Pressable>
                    );
                  })}
              </Stack>
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Text variant="h3">Findings</Text>
            <Stack gap="sm">
              <Stack direction="row" align="flex-start" gap="md">
                <Ionicons name="time-outline" size={20} color={colors.primary} style={{ marginTop: 2 }} />
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{alert.shift[0].toUpperCase() + alert.shift.slice(1)} shift, {formatTime(alert.detectedAt)}</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    {Math.abs(alert.expected - alert.actual)} {alert.unit} of {alert.itemName} missing — usage exceeded recipe deduction.
                  </Text>
                </Stack>
              </Stack>
              <Stack direction="row" align="flex-start" gap="md">
                <Ionicons name="person-outline" size={20} color={colors.primary} style={{ marginTop: 2 }} />
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{staff?.name} on shift</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    {staff?.variancesThisWeek} variances this week · {formatNaira(staff?.varianceValue ?? 0)} cumulative loss
                  </Text>
                </Stack>
              </Stack>
              <Stack direction="row" align="flex-start" gap="md">
                <Ionicons name="bulb-outline" size={20} color={colors.warning} style={{ marginTop: 2 }} />
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Text variant="bodyStrong">Likely cause: {alert.likelyCause}</Text>
                  <Text variant="small" color={colors.textSecondary}>
                    Pattern matches over-pouring during the dinner rush. Suggest re-training and a pour-count check.
                  </Text>
                </Stack>
              </Stack>
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Investigation note</Text>
              <Text variant="small" color={colors.textMuted}>{note.length}/280</Text>
            </Stack>
            <TextInput
              multiline
              numberOfLines={4}
              value={note}
              onChangeText={(t) => saveNote(t.slice(0, 280))}
              placeholder="What did you find? What action did you take?"
              placeholderTextColor={colors.textMuted}
              style={styles.noteInput}
            />
            <Stack direction="row" gap="sm" wrap>
              <Button
                title="Retrain staff"
                variant="secondary"
                onPress={retrain}
                leftIcon={<Ionicons name="school-outline" size={14} color={colors.primary} />}
              />
              <Button
                title="Review footage"
                variant="secondary"
                onPress={reviewFootage}
                leftIcon={<Ionicons name="videocam-outline" size={14} color={colors.primary} />}
              />
              <Button
                title={alert.status === 'resolved' ? 'Already resolved' : 'Resolve'}
                variant="success"
                onPress={resolve}
                disabled={alert.status === 'resolved'}
              />
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  noteInput: {
    minHeight: 96,
    borderRadius: radius.md,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    textAlignVertical: 'top',
    fontSize: 14,
  },
});
