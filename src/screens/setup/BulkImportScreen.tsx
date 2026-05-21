import React, { useMemo, useState } from 'react';
import { View, Pressable, StyleSheet, TextInput, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Badge,
  Divider,
  SegmentedControl,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';
import { parseCsv, buildCsv, ParsedCsvRow } from '../../utils/csv';
import { useApp } from '../../data/AppContext';
import { Ingredient, Recipe } from '../../data/types';
import { formatNaira } from '../../utils/format';

type BulkMode = 'menu' | 'inventory';

const MENU_HEADERS = ['name', 'price', 'category', 'description', 'emoji'];
const INVENTORY_HEADERS = ['name', 'unit', 'cost_per_unit', 'starting_qty'];

const MENU_EXAMPLE = `name,price,category,description,emoji
Jollof Rice,3500,mains,Classic party-style jollof,🍚
Pepper Soup,4000,mains,Goat meat & pepper broth,🍲
Suya Platter,4500,sides,Smoky beef skewers,🥩
Coke,500,drinks,330ml bottle,🥤
Ice Cream Scoop,1800,desserts,Vanilla or chocolate,🍨`;

const INVENTORY_EXAMPLE = `name,unit,cost_per_unit,starting_qty
Chicken,kg,3200,18
Rice,kg,1800,40
Palm Oil,l,4500,14
Beer,bottle,500,60
Tomato,kg,1400,9`;

const VALID_CATEGORIES = ['mains', 'sides', 'drinks', 'desserts'] as const;
const VALID_UNITS = ['g', 'kg', 'ml', 'l', 'bottle', 'piece'] as const;

const slugify = (raw: string) =>
  raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

interface ValidatedRow {
  parsed: ParsedCsvRow;
  // Normalized
  name: string;
  // menu
  price?: number;
  category?: string;
  description?: string;
  emoji?: string;
  // inventory
  unit?: Ingredient['unit'];
  costPerUnit?: number;
  startingQty?: number;
}

const validateMenuRow = (row: ParsedCsvRow): ValidatedRow => {
  const out: ValidatedRow = { parsed: row, name: '' };
  const name = (row.cells.name || row.raw[0] || '').trim();
  const priceRaw = (row.cells.price || row.raw[1] || '').replace(/[,₦\s]/g, '');
  const category = (row.cells.category || row.raw[2] || 'mains').toLowerCase().trim();
  const description = (row.cells.description || row.raw[3] || '').trim();
  const emoji = (row.cells.emoji || row.raw[4] || '').trim();

  if (!name) row.errors.push('Missing name');
  out.name = name;

  const price = Number(priceRaw);
  if (!priceRaw || Number.isNaN(price) || price <= 0) {
    row.errors.push(`Price must be a positive number (got "${priceRaw}")`);
  }
  out.price = price;

  if (!VALID_CATEGORIES.includes(category as any)) {
    row.warnings.push(`Unknown category "${category}", defaulting to "mains"`);
    out.category = 'mains';
  } else {
    out.category = category;
  }

  out.description = description || undefined;
  out.emoji = emoji || undefined;

  row.valid = row.errors.length === 0;
  return out;
};

const validateInventoryRow = (row: ParsedCsvRow): ValidatedRow => {
  const out: ValidatedRow = { parsed: row, name: '' };
  const name = (row.cells.name || row.raw[0] || '').trim();
  const unit = (row.cells.unit || row.raw[1] || '').toLowerCase().trim() as Ingredient['unit'];
  const costRaw = (row.cells.cost_per_unit || row.raw[2] || '').replace(/[,₦\s]/g, '');
  const qtyRaw = (row.cells.starting_qty || row.raw[3] || '').replace(/[,\s]/g, '');

  if (!name) row.errors.push('Missing name');
  out.name = name;

  if (!VALID_UNITS.includes(unit as any)) {
    row.errors.push(`Unit must be one of: ${VALID_UNITS.join(', ')} (got "${unit}")`);
  }
  out.unit = unit;

  const cost = Number(costRaw);
  if (!costRaw || Number.isNaN(cost) || cost <= 0) {
    row.errors.push(`Cost per unit must be a positive number (got "${costRaw}")`);
  }
  out.costPerUnit = cost;

  if (qtyRaw) {
    const qty = Number(qtyRaw);
    if (Number.isNaN(qty) || qty < 0) {
      row.warnings.push(`Starting qty must be a non-negative number (got "${qtyRaw}")`);
    } else {
      out.startingQty = qty;
    }
  }

  row.valid = row.errors.length === 0;
  return out;
};

export const BulkImportScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: { mode?: BulkMode } }, 'params'>>();
  const initialMode = route.params?.mode ?? 'menu';
  const toast = useToast();
  const {
    draftRecipes,
    setDraftRecipes,
    setBaselineCount,
    addCustomIngredient,
    onboardingComplete,
    createRecipe,
  } = useApp();

  const [mode, setMode] = useState<BulkMode>(initialMode);
  const [text, setText] = useState('');

  const headers = mode === 'menu' ? MENU_HEADERS : INVENTORY_HEADERS;
  const example = mode === 'menu' ? MENU_EXAMPLE : INVENTORY_EXAMPLE;

  const validated: ValidatedRow[] = useMemo(() => {
    if (!text.trim()) return [];
    const result = parseCsv(text, headers);
    return result.rows.map((r) =>
      mode === 'menu' ? validateMenuRow(r) : validateInventoryRow(r)
    );
  }, [text, mode, headers]);

  const validCount = validated.filter((v) => v.parsed.valid).length;
  const errorCount = validated.length - validCount;
  const warnCount = validated.filter((v) => v.parsed.warnings.length > 0).length;

  const fillExample = () => setText(example);

  const onPickFile = () => {
    if (Platform.OS !== 'web') {
      toast.show('File upload is web-only — paste your rows instead', { tone: 'info' });
      return;
    }
    // Web-only: use a hidden <input> element via the DOM.
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.tsv,text/csv,text/tab-separated-values,text/plain';
    input.onchange = (ev: any) => {
      const file: File | undefined = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        setText(result);
        toast.show(`Loaded ${file.name}`, { tone: 'success' });
      };
      reader.onerror = () => toast.show('Could not read file', { tone: 'danger' });
      reader.readAsText(file);
    };
    input.click();
  };

  const onDownloadTemplate = () => {
    if (Platform.OS !== 'web') {
      toast.show('Download is web-only — copy the example instead', { tone: 'info' });
      return;
    }
    const csv = buildCsv(headers, mode === 'menu'
      ? [
          ['Jollof Rice', '3500', 'mains', 'Classic party-style jollof', '🍚'],
          ['Pepper Soup', '4000', 'mains', 'Goat meat & pepper broth', '🍲'],
        ]
      : [
          ['Chicken', 'kg', '3200', '18'],
          ['Rice', 'kg', '1800', '40'],
        ]
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'menu' ? 'menu-template.csv' : 'inventory-template.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const onImport = () => {
    if (validCount === 0) return;
    if (mode === 'menu') {
      const validRows = validated.filter((v) => v.parsed.valid);
      if (onboardingComplete) {
        // Post-setup: write directly into the live menu
        validRows.forEach((v) => {
          createRecipe({
            id: `rec-${slugify(v.name)}-${Date.now()}-${v.parsed.rowNumber}`,
            name: v.name,
            price: v.price ?? 0,
            category: (v.category ?? 'mains') as Recipe['category'],
            description: v.description,
            image: v.emoji,
            ingredients: [{ ingredientId: 'ing-rice', amount: 0.1 }],
          });
        });
      } else {
        // During setup wizard: park in draft buffer (existing flow)
        const newDrafts = validRows.map((v) => ({
          id: `r-${slugify(v.name)}-${Date.now()}-${v.parsed.rowNumber}`,
          name: v.name,
          price: String(v.price ?? 0),
          ingredients: [{ ingredientId: 'ing-rice', amount: '0.1' }],
        }));
        setDraftRecipes([...draftRecipes, ...newDrafts]);
      }
      toast.show(`Imported ${validRows.length} menu items`, { tone: 'success' });
    } else {
      validated
        .filter((v) => v.parsed.valid)
        .forEach((v) => {
          const id = `ing-${slugify(v.name)}`;
          addCustomIngredient({
            id,
            name: v.name,
            unit: v.unit!,
            costPerUnit: v.costPerUnit!,
          });
          if (v.startingQty != null) setBaselineCount(id, v.startingQty);
        });
      toast.show(`Imported ${validCount} ingredient${validCount === 1 ? '' : 's'}`, {
        tone: 'success',
      });
    }
    nav.goBack();
  };

  return (
    <Screen maxWidth={1080}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="Bulk import"
          title={mode === 'menu' ? 'Upload menu items' : 'Upload inventory items'}
          subtitle={
            mode === 'menu'
              ? 'Paste from a spreadsheet or upload a CSV. We’ll preview before adding to your menu.'
              : 'Paste from a spreadsheet or upload a CSV. Items appear in your inventory with starting counts.'
          }
          onBack={() => nav.goBack()}
        />

        <SegmentedControl<BulkMode>
          value={mode}
          onChange={(v) => {
            setMode(v);
            setText('');
          }}
          options={[
            { value: 'menu', label: 'Menu items' },
            { value: 'inventory', label: 'Inventory items' },
          ]}
        />

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Step 1 · Get the columns right</Text>
              <Badge label={`${headers.length} columns`} tone="primary" />
            </Stack>
            <Text variant="body" color={colors.textSecondary}>
              Header row is optional — we’ll detect it. Columns expected in this order:
            </Text>
            <View style={styles.columnList}>
              {headers.map((h, i) => (
                <View key={h} style={styles.columnPill}>
                  <Text variant="smallStrong" color={colors.primary}>{i + 1}</Text>
                  <Text variant="bodyStrong">{h}</Text>
                </View>
              ))}
            </View>
            <Stack direction="row" gap="sm" wrap>
              <Button
                title="Download CSV template"
                variant="secondary"
                onPress={onDownloadTemplate}
                leftIcon={<Ionicons name="download-outline" size={14} color={colors.primary} />}
              />
              <Button
                title="Paste example"
                variant="ghost"
                onPress={fillExample}
                leftIcon={<Ionicons name="copy-outline" size={14} color={colors.textPrimary} />}
              />
            </Stack>
          </Stack>
        </Card>

        <Card>
          <Stack gap="md">
            <Stack direction="row" justify="space-between" align="center">
              <Text variant="h3">Step 2 · Add your rows</Text>
              <Stack direction="row" gap="sm">
                {Platform.OS === 'web' ? (
                  <Button
                    title="Choose file"
                    variant="secondary"
                    onPress={onPickFile}
                    leftIcon={<Ionicons name="document-attach-outline" size={14} color={colors.primary} />}
                  />
                ) : null}
                {text.length > 0 ? (
                  <Button title="Clear" variant="ghost" onPress={() => setText('')} />
                ) : null}
              </Stack>
            </Stack>
            <TextInput
              multiline
              value={text}
              onChangeText={setText}
              placeholder={`Paste rows here (comma or tab separated).\nE.g.:\n${example.split('\n').slice(0, 2).join('\n')}`}
              placeholderTextColor={colors.textMuted}
              style={styles.textarea}
            />
            <Text variant="small" color={colors.textMuted}>
              Tip: in Excel / Google Sheets, select your rows and Cmd/Ctrl+C — then paste here.
            </Text>
          </Stack>
        </Card>

        {validated.length > 0 ? (
          <Card>
            <Stack gap="md">
              <Stack direction="row" justify="space-between" align="center" wrap>
                <Text variant="h3">Step 3 · Preview</Text>
                <Stack direction="row" gap="sm">
                  <Badge label={`${validCount} ready`} tone="success" dot />
                  {warnCount > 0 ? <Badge label={`${warnCount} warning`} tone="warning" dot /> : null}
                  {errorCount > 0 ? <Badge label={`${errorCount} error`} tone="danger" dot /> : null}
                </Stack>
              </Stack>
              <Divider gap={0} />
              <Stack direction="row" style={[styles.row, styles.head]}>
                <Text variant="smallStrong" style={{ width: 32 }} color={colors.textSecondary}>#</Text>
                <Text variant="smallStrong" style={{ flex: 1.4 }} color={colors.textSecondary}>Name</Text>
                {mode === 'menu' ? (
                  <>
                    <Text variant="smallStrong" style={{ flex: 1 }} color={colors.textSecondary}>Price</Text>
                    <Text variant="smallStrong" style={{ flex: 1 }} color={colors.textSecondary}>Category</Text>
                  </>
                ) : (
                  <>
                    <Text variant="smallStrong" style={{ flex: 1 }} color={colors.textSecondary}>Unit</Text>
                    <Text variant="smallStrong" style={{ flex: 1 }} color={colors.textSecondary}>Cost</Text>
                    <Text variant="smallStrong" style={{ flex: 1 }} color={colors.textSecondary}>Qty</Text>
                  </>
                )}
                <Text variant="smallStrong" style={{ width: 96 }} color={colors.textSecondary}>Status</Text>
              </Stack>
              {validated.map((v) => {
                const status = v.parsed.valid
                  ? v.parsed.warnings.length > 0
                    ? 'warning'
                    : 'ok'
                  : 'error';
                return (
                  <View key={v.parsed.rowNumber}>
                    <Stack direction="row" align="center" style={styles.row}>
                      <Text variant="smallStrong" style={{ width: 32 }} color={colors.textMuted}>
                        {v.parsed.rowNumber}
                      </Text>
                      <Text
                        variant="bodyStrong"
                        style={{ flex: 1.4 }}
                        color={status === 'error' ? colors.danger : colors.textPrimary}
                      >
                        {v.name || '—'}
                      </Text>
                      {mode === 'menu' ? (
                        <>
                          <Text variant="body" style={{ flex: 1 }}>
                            {v.price ? formatNaira(v.price) : '—'}
                          </Text>
                          <Text variant="body" style={{ flex: 1 }} color={colors.textSecondary}>
                            {v.category ?? '—'}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text variant="body" style={{ flex: 1 }}>{v.unit ?? '—'}</Text>
                          <Text variant="body" style={{ flex: 1 }}>
                            {v.costPerUnit ? formatNaira(v.costPerUnit) : '—'}
                          </Text>
                          <Text variant="body" style={{ flex: 1 }} color={colors.textSecondary}>
                            {v.startingQty != null ? `${v.startingQty} ${v.unit ?? ''}` : '—'}
                          </Text>
                        </>
                      )}
                      <View style={{ width: 96 }}>
                        <Badge
                          label={status === 'ok' ? 'Ready' : status === 'warning' ? 'Check' : 'Error'}
                          tone={status === 'ok' ? 'success' : status === 'warning' ? 'warning' : 'danger'}
                        />
                      </View>
                    </Stack>
                    {v.parsed.errors.length > 0 || v.parsed.warnings.length > 0 ? (
                      <Stack
                        gap="xs"
                        style={{ paddingLeft: 32 + spacing.md, paddingBottom: spacing.sm }}
                      >
                        {v.parsed.errors.map((e) => (
                          <Stack key={e} direction="row" align="center" gap="xs">
                            <Ionicons name="alert-circle" size={12} color={colors.danger} />
                            <Text variant="small" color={colors.danger}>{e}</Text>
                          </Stack>
                        ))}
                        {v.parsed.warnings.map((w) => (
                          <Stack key={w} direction="row" align="center" gap="xs">
                            <Ionicons name="warning" size={12} color={colors.warning} />
                            <Text variant="small" color={colors.warning}>{w}</Text>
                          </Stack>
                        ))}
                      </Stack>
                    ) : null}
                  </View>
                );
              })}
            </Stack>
          </Card>
        ) : null}

        <Stack direction="row" gap="sm" justify="space-between">
          <Button title="Cancel" variant="ghost" onPress={() => nav.goBack()} />
          <Button
            title={
              validCount === 0
                ? mode === 'menu'
                  ? 'Add rows to import'
                  : 'Add rows to import'
                : `Import ${validCount} ${mode === 'menu' ? 'item' : 'ingredient'}${validCount === 1 ? '' : 's'}`
            }
            disabled={validCount === 0}
            onPress={onImport}
            leftIcon={<Ionicons name="cloud-upload-outline" size={16} color="#FFF" />}
          />
        </Stack>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  columnList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  columnPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  textarea: {
    minHeight: 180,
    borderRadius: radius.md,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    fontSize: 13,
    fontFamily: Platform.select({
      web: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      ios: 'Menlo',
      android: 'monospace',
    }),
    textAlignVertical: 'top',
  },
  row: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    gap: spacing.md,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  head: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
  },
});
