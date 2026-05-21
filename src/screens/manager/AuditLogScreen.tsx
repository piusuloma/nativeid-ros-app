import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Badge,
  PageHeader,
  StatTile,
  SegmentedControl,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { ActivityEntry } from '../../data/AppContext';
import { formatTime, formatRelative } from '../../utils/format';
import { useApp } from '../../data/AppContext';

type Filter = 'all' | 'today' | 'warnings' | 'money';

const toneIcon = (tone: ActivityEntry['tone']): keyof typeof Ionicons.glyphMap => {
  switch (tone) {
    case 'success':
      return 'checkmark-circle';
    case 'warning':
      return 'warning';
    case 'danger':
      return 'alert-circle';
    default:
      return 'information-circle';
  }
};

const toneColor = (tone: ActivityEntry['tone']) =>
  tone === 'success'
    ? colors.success
    : tone === 'warning'
    ? colors.warning
    : tone === 'danger'
    ? colors.danger
    : colors.primary;

const moneyKeywords = ['payment', 'cash', '₦', 'sale', 'reconciled', 'voided', 'refund'];

export const AuditLogScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { activity } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    return activity
      .filter((e) => {
        if (filter === 'today') return e.at.slice(0, 10) === today;
        if (filter === 'warnings') return e.tone === 'warning' || e.tone === 'danger';
        if (filter === 'money') return moneyKeywords.some((k) => e.message.toLowerCase().includes(k));
        return true;
      })
      .filter((e) => {
        if (!query) return true;
        const q = query.toLowerCase();
        return e.message.toLowerCase().includes(q) || e.actor.toLowerCase().includes(q);
      });
  }, [activity, filter, query, today]);

  // Group by date for readability
  const grouped = useMemo(() => {
    const groups: Record<string, ActivityEntry[]> = {};
    for (const entry of filtered) {
      const key = entry.at.slice(0, 10);
      if (!groups[key]) groups[key] = [];
      groups[key].push(entry);
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  const todayCount = activity.filter((e) => e.at.slice(0, 10) === today).length;
  const warningCount = activity.filter((e) => e.tone === 'warning' || e.tone === 'danger').length;

  const friendlyDate = (iso: string) => {
    if (iso === today) return 'Today';
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (iso === yesterday) return 'Yesterday';
    return new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
  };

  return (
    <Screen maxWidth={960}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · What's been happening"
          title="Activity log"
          subtitle="Who did what, when. Every action saved so nothing gets blamed wrongly."
          onBack={() => nav.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <StatTile
            label="Today"
            value={String(todayCount)}
            caption="Things that happened today"
            icon="time-outline"
          />
          <StatTile
            label="Worth a look"
            value={String(warningCount)}
            caption={warningCount ? 'Warnings + alerts' : 'No flags'}
            tone={warningCount ? 'warning' : 'success'}
            icon="warning-outline"
          />
        </Stack>

        <Stack direction="row" gap="md" wrap>
          <View style={{ flex: 1, minWidth: 240 }}>
            <View style={styles.search}>
              <Ionicons name="search" size={16} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by person or action"
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
              {query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          </View>
          <View style={{ minWidth: 360 }}>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'Everything' },
                { value: 'today', label: 'Today' },
                { value: 'warnings', label: 'Flags' },
                { value: 'money', label: 'Money' },
              ]}
            />
          </View>
        </Stack>

        {grouped.length === 0 ? (
          <Card>
            <Stack align="center" gap="sm" style={{ paddingVertical: spacing.xl }}>
              <Ionicons name="document-text-outline" size={28} color={colors.textMuted} />
              <Text variant="bodyStrong">Nothing here</Text>
              <Text variant="small" color={colors.textMuted}>
                Activity will show up as people use the system.
              </Text>
            </Stack>
          </Card>
        ) : (
          <Stack gap="md">
            {grouped.map(([dateKey, entries]) => (
              <Card key={dateKey}>
                <Stack gap="md">
                  <Stack direction="row" justify="space-between" align="center">
                    <Text variant="h3">{friendlyDate(dateKey)}</Text>
                    <Badge label={`${entries.length}`} tone="primary" />
                  </Stack>
                  <Stack gap="sm">
                    {entries.map((e) => (
                      <Stack
                        key={e.id}
                        direction="row"
                        align="flex-start"
                        gap="md"
                        style={styles.row}
                      >
                        <View
                          style={[
                            styles.dot,
                            { backgroundColor: toneColor(e.tone) + '22', borderColor: toneColor(e.tone) },
                          ]}
                        >
                          <Ionicons name={toneIcon(e.tone)} size={14} color={toneColor(e.tone)} />
                        </View>
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Text variant="body" color={colors.textPrimary}>
                            <Text variant="bodyStrong">{e.actor}</Text>
                            <Text variant="body" color={colors.textSecondary}> · {e.message}</Text>
                          </Text>
                          <Text variant="small" color={colors.textMuted}>
                            {formatTime(e.at)} · {formatRelative(e.at)}
                          </Text>
                        </Stack>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Card>
            ))}
          </Stack>
        )}

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">Why this matters</Text>
              <Text variant="small" color={colors.textSecondary}>
                When something goes wrong — money missing, wrong order, complaint — this log
                tells you exactly who was doing what at the time. Nobody gets blamed unfairly.
              </Text>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 14,
    padding: 0,
  },
  row: {
    paddingVertical: spacing.sm,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginTop: 2,
  },
});
