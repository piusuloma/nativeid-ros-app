import { Ingredient, InventoryItem, Order, Recipe, StaffMember, Transfer, VarianceAlert } from './types';

export interface VarianceBreakdown {
  ingredient: Ingredient;
  startingQty: number;
  expectedSales: number;
  transferredIn: number;
  transferredOut: number;
  wastage: number;
  expectedRemaining: number;
  countedQty: number;
  varianceQty: number;
  isShort: boolean;
  costPerUnit: number;
  lossValue: number;
  contributingRecipes: { recipeId: string; recipeName: string; qty: number; usage: number }[];
}

export interface VarianceAggregate {
  totalLoss: number;
  byItem: { ingredientId: string; name: string; loss: number }[];
  byStaff: { staffId: string; name: string; loss: number; count: number }[];
  byShift: { shift: VarianceAlert['shift']; loss: number; count: number }[];
  topOpen: VarianceAlert[];
}

// Sum, per ingredientId, of how much was *expected* to be consumed
// given all paid orders and the recipe definitions.
export const computeExpectedUsage = (
  orders: Order[],
  recipes: Recipe[]
): Record<string, { qty: number; recipes: { recipeId: string; recipeName: string; qty: number; usage: number }[] }> => {
  const out: Record<
    string,
    { qty: number; recipes: { recipeId: string; recipeName: string; qty: number; usage: number }[] }
  > = {};

  for (const order of orders) {
    if (order.state === 'voided') continue;
    for (const line of order.lines) {
      const recipe = recipes.find((r) => r.id === line.recipeId);
      if (!recipe) continue;
      for (const ing of recipe.ingredients) {
        const usage = ing.amount * line.qty;
        if (!out[ing.ingredientId]) out[ing.ingredientId] = { qty: 0, recipes: [] };
        out[ing.ingredientId].qty += usage;
        const existing = out[ing.ingredientId].recipes.find((r) => r.recipeId === recipe.id);
        if (existing) {
          existing.qty += line.qty;
          existing.usage += usage;
        } else {
          out[ing.ingredientId].recipes.push({
            recipeId: recipe.id,
            recipeName: recipe.name,
            qty: line.qty,
            usage,
          });
        }
      }
    }
  }
  return out;
};

// Compute the full variance breakdown for a single inventory item.
// Formula: expected_remaining = starting + transferred_in − transferred_out − expected_sales − wastage
// variance = counted − expected_remaining (negative ⇒ shortage)
// loss_value = |variance| × cost_per_unit  (only when shortage)
export const computeVariance = (
  ingredientId: string,
  ingredients: Ingredient[],
  inventory: InventoryItem[],
  orders: Order[],
  recipes: Recipe[],
  transfers: Transfer[],
  wastageQty = 0
): VarianceBreakdown | null => {
  const ingredient = ingredients.find((i) => i.id === ingredientId);
  if (!ingredient) return null;
  const inv = inventory.find((i) => i.ingredientId === ingredientId);
  if (!inv) return null;

  const usage = computeExpectedUsage(orders, recipes)[ingredientId];
  const expectedSales = usage?.qty ?? 0;
  const transferredIn = transfers
    .filter((t) => t.item.toLowerCase() === ingredient.name.toLowerCase() && t.status === 'received')
    .reduce((s, t) => s + (t.receivedQty ?? 0), 0);
  const transferredOut = 0; // out from this branch — not modelled in single-loc mock

  const expectedRemaining = inv.expected - expectedSales + transferredIn - transferredOut - wastageQty;
  const countedQty = inv.actual;
  const varianceQty = countedQty - expectedRemaining;
  const isShort = varianceQty < 0;
  const lossValue = isShort ? Math.abs(varianceQty) * ingredient.costPerUnit : 0;

  return {
    ingredient,
    startingQty: inv.expected,
    expectedSales,
    transferredIn,
    transferredOut,
    wastage: wastageQty,
    expectedRemaining,
    countedQty,
    varianceQty,
    isShort,
    costPerUnit: ingredient.costPerUnit,
    lossValue,
    contributingRecipes: usage?.recipes ?? [],
  };
};

export const computeAggregates = (
  alerts: VarianceAlert[],
  staff: StaffMember[],
  ingredients: Ingredient[]
): VarianceAggregate => {
  const totalLoss = alerts
    .filter((a) => a.status !== 'resolved')
    .reduce((s, a) => s + a.loss, 0);

  const byItem: Record<string, { ingredientId: string; name: string; loss: number }> = {};
  const byStaff: Record<string, { staffId: string; name: string; loss: number; count: number }> = {};
  const byShift: Record<string, { shift: VarianceAlert['shift']; loss: number; count: number }> = {
    morning: { shift: 'morning', loss: 0, count: 0 },
    lunch: { shift: 'lunch', loss: 0, count: 0 },
    dinner: { shift: 'dinner', loss: 0, count: 0 },
    night: { shift: 'night', loss: 0, count: 0 },
  };

  for (const a of alerts) {
    if (a.status === 'resolved') continue;
    const ing = ingredients.find((i) => i.name === a.itemName);
    const key = ing?.id ?? a.itemName;
    if (!byItem[key]) byItem[key] = { ingredientId: key, name: a.itemName, loss: 0 };
    byItem[key].loss += a.loss;

    const sm = staff.find((s) => s.id === a.staff);
    if (sm) {
      if (!byStaff[sm.id]) byStaff[sm.id] = { staffId: sm.id, name: sm.name, loss: 0, count: 0 };
      byStaff[sm.id].loss += a.loss;
      byStaff[sm.id].count += 1;
    }

    byShift[a.shift].loss += a.loss;
    byShift[a.shift].count += 1;
  }

  const topOpen = alerts.filter((a) => a.status === 'open').sort((x, y) => y.loss - x.loss);
  return {
    totalLoss,
    byItem: Object.values(byItem).sort((a, b) => b.loss - a.loss),
    byStaff: Object.values(byStaff).sort((a, b) => b.loss - a.loss),
    byShift: Object.values(byShift),
    topOpen,
  };
};

export const formatVarianceQty = (qty: number, unit: string) =>
  `${qty > 0 ? '+' : ''}${qty.toFixed(2).replace(/\.00$/, '')} ${unit}`;
