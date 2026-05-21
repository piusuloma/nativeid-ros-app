import React, { useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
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
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { mockIngredients, mockStaff } from '../../data/mock';
import { formatNaira, formatTime, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

const departmentLabel = (d: string) => d[0].toUpperCase() + d.slice(1);

const staffName = (id: string) => mockStaff.find((s) => s.id === id)?.name ?? '—';

export const RequisitionDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: { id: string } }, 'params'>>();
  const toast = useToast();
  const { requisitions, updateRequisition, profile } = useApp();
  const req = requisitions.find((r) => r.id === route.params.id);
  const [rejection, setRejection] = useState('');

  if (!req) {
    return (
      <Screen maxWidth={640} centered scroll={false}>
        <Card>
          <Stack gap="md" align="center">
            <Ionicons name="alert-circle-outline" size={28} color={colors.warning} />
            <Text variant="h3">Request not found</Text>
            <Button title="Back" onPress={() => nav.goBack()} />
          </Stack>
        </Card>
      </Screen>
    );
  }

  const approve = () => {
    updateRequisition(req.id, {
      status: 'approved',
      approvedBy: profile.fullName || 'Manager',
      approvedAt: new Date().toISOString(),
    });
    toast.show(`OK'd ${req.number} — ready for collection`, { tone: 'success' });
    nav.goBack();
  };

  const reject = () => {
    if (!rejection.trim()) {
      toast.show('Add a reason before saying no', { tone: 'warning' });
      return;
    }
    updateRequisition(req.id, {
      status: 'rejected',
      rejectionReason: rejection.trim(),
      approvedBy: profile.fullName || 'Manager',
      approvedAt: new Date().toISOString(),
    });
    toast.show(`Said no to ${req.number}`, { tone: 'info' });
    nav.goBack();
  };

  const markCollected = () => {
    updateRequisition(req.id, {
      status: 'collected',
      collectedAt: new Date().toISOString(),
    });
    toast.show(`${req.number} collected`, { tone: 'success' });
  };

  const ingredient = (id: string) => mockIngredients.find((i) => i.id === id);

  return (
    <Screen maxWidth={840}>
      <Stack gap="lg">
        <PageHeader
          eyebrow={`Request · ${req.number}`}
          title={`${departmentLabel(req.department)} needs stock`}
          subtitle={`Asked by ${staffName(req.requesterId)} · ${formatRelative(req.createdAt)}`}
          onBack={() => nav.goBack()}
          right={
            <Badge
              label={
                req.status === 'submitted'
                  ? 'Waiting for OK'
                  : req.status === 'approved'
                  ? 'OK to collect'
                  : req.status === 'rejected'
                  ? 'Said no'
                  : req.status === 'collected'
                  ? 'Picked up'
                  : 'Draft'
              }
              tone={
                req.status === 'submitted'
                  ? 'warning'
                  : req.status === 'approved'
                  ? 'primary'
                  : req.status === 'rejected'
                  ? 'danger'
                  : req.status === 'collected'
                  ? 'success'
                  : 'neutral'
              }
              dot
            />
          }
        />

        {req.urgency === 'urgent' ? (
          <Card tone="warning">
            <Stack direction="row" align="center" gap="md">
              <Ionicons name="flash" size={20} color={colors.warning} />
              <Text variant="bodyStrong">Urgent — needed soon</Text>
            </Stack>
          </Card>
        ) : null}

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">What they need</Text>
              <Badge label={`${req.lines.length} items`} tone="primary" />
            </Stack>
            <Stack gap="sm">
              {req.lines.map((line, idx) => {
                const ing = ingredient(line.ingredientId);
                const lineCost = ing ? ing.costPerUnit * line.qty : 0;
                return (
                  <Stack
                    key={`${line.ingredientId}-${idx}`}
                    direction="row"
                    align="center"
                    gap="md"
                    style={styles.lineRow}
                  >
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text variant="bodyStrong">{ing?.name ?? 'Unknown'}</Text>
                      {line.reason ? (
                        <Text variant="small" color={colors.textSecondary}>
                          Reason: {line.reason}
                        </Text>
                      ) : null}
                    </Stack>
                    <Text variant="bodyStrong">
                      {line.qty} {line.unit}
                    </Text>
                    <Text variant="bodyStrong" color={colors.textSecondary} style={{ minWidth: 80, textAlign: 'right' }}>
                      {formatNaira(lineCost)}
                    </Text>
                  </Stack>
                );
              })}
            </Stack>
            <Divider gap={spacing.xs} />
            <Stack direction="row" justify="space-between">
              <Text variant="bodyStrong">Total value</Text>
              <Text variant="metric">{formatNaira(req.totalCost)}</Text>
            </Stack>
            {req.notes ? (
              <Card tone="muted" padding="sm">
                <Stack direction="row" align="flex-start" gap="sm">
                  <Ionicons name="chatbox-outline" size={16} color={colors.textSecondary} />
                  <Text variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
                    {req.notes}
                  </Text>
                </Stack>
              </Card>
            ) : null}
          </Stack>
        </Card>

        {req.status === 'submitted' ? (
          <Card>
            <Stack gap="md">
              <Text variant="h3">Your decision</Text>
              <Text variant="small" color={colors.textSecondary}>
                Quick check: is the stock available? Does the department really need this now?
              </Text>
              <Stack direction="row" gap="sm" wrap>
                <Button
                  title="Say yes"
                  variant="success"
                  size="lg"
                  onPress={approve}
                  leftIcon={<Ionicons name="checkmark" size={16} color="#FFF" />}
                />
                <Button
                  title="Say no"
                  variant="danger"
                  size="lg"
                  onPress={reject}
                  leftIcon={<Ionicons name="close" size={16} color="#FFF" />}
                />
              </Stack>
              <Text variant="smallStrong" color={colors.textSecondary}>
                Reason (needed if saying no)
              </Text>
              <TextInput
                multiline
                value={rejection}
                onChangeText={(t) => setRejection(t.slice(0, 280))}
                placeholder="e.g. We don't have that much in the store. Ask again tomorrow."
                placeholderTextColor={colors.textMuted}
                style={styles.reasonInput}
              />
            </Stack>
          </Card>
        ) : null}

        {req.status === 'approved' ? (
          <Card tone="success" padding="md">
            <Stack direction="row" align="center" gap="md">
              <Ionicons name="cube-outline" size={22} color={colors.primary} />
              <Stack gap="xs" style={{ flex: 1 }}>
                <Text variant="bodyStrong">Ready for collection</Text>
                <Text variant="small" color={colors.textSecondary}>
                  Storekeeper picks the items, the department signs for them.
                </Text>
              </Stack>
              <Button title="Mark collected" onPress={markCollected} />
            </Stack>
          </Card>
        ) : null}

        {(req.approvedBy || req.collectedAt) ? (
          <Card tone="muted">
            <Stack gap="sm">
              <Text variant="smallStrong" color={colors.textSecondary}>History</Text>
              {req.approvedAt ? (
                <Stack direction="row" align="center" gap="sm">
                  <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                  <Text variant="small" color={colors.textSecondary}>
                    {req.status === 'rejected' ? 'Said no' : 'OK’d'} by {req.approvedBy} at {formatTime(req.approvedAt)} ({formatRelative(req.approvedAt)})
                  </Text>
                </Stack>
              ) : null}
              {req.rejectionReason ? (
                <Stack direction="row" align="center" gap="sm">
                  <Ionicons name="information-circle" size={14} color={colors.danger} />
                  <Text variant="small" color={colors.danger}>
                    Reason: {req.rejectionReason}
                  </Text>
                </Stack>
              ) : null}
              {req.collectedAt ? (
                <Stack direction="row" align="center" gap="sm">
                  <Ionicons name="cube" size={14} color={colors.primary} />
                  <Text variant="small" color={colors.textSecondary}>
                    Collected {formatRelative(req.collectedAt)}
                  </Text>
                </Stack>
              ) : null}
            </Stack>
          </Card>
        ) : null}
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  lineRow: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  reasonInput: {
    minHeight: 80,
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
