import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  Customer,
  EventBooking,
  Ingredient,
  InventoryItem,
  Order,
  OrderLine,
  PurchaseOrder,
  Recipe,
  Requisition,
  Reservation,
  Role,
  StaffIncident,
  StaffPayroll,
  Supplier,
  Transfer,
  VarianceAlert,
} from './types';
import {
  mockAlerts,
  mockCustomers,
  mockEvents,
  mockIncidents,
  mockInventory,
  mockOrders,
  mockPayroll,
  mockPurchaseOrders,
  mockRecipes,
  mockReservations,
  mockRequisitions,
  mockSuppliers,
  mockTransfers,
  mockVariationGroups,
  mockModifierGroups,
} from './mock';

export type AccountType = 'single' | 'multi';

export interface OnboardingProfile {
  fullName: string;
  phone: string;
  email: string;
}

export interface OnboardingLocation {
  id: string;
  name: string;
  manager: string;
}

export interface DraftRecipeInput {
  id: string;
  name: string;
  price: string;
  ingredients: { ingredientId: string; amount: string }[];
}

export interface ActivityEntry {
  id: string;
  at: string;
  actor: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

export type TableState = 'available' | 'open' | 'fired' | 'served' | 'reserved';

export interface CartItemInput {
  recipeId: string;
  variationOptionId?: string;
  modifierOptionIds: string[];
  qty: number;
  note?: string;
}

interface AppContextValue {
  // Auth
  signedIn: boolean;
  signIn: () => void;
  signOut: () => void;

  // POS clock-in
  posClockedIn: boolean;
  setPosClockedIn: (v: boolean) => void;
  activeOperatorId: string;
  setActiveOperatorId: (id: string) => void;

  // Manager previewing a role
  actingAs: { staffId: string; role: 'waiter' | 'cashier' | 'bartender' | 'cook' | 'manager' } | null;
  startPreviewAs: (staffId: string, role: 'waiter' | 'cashier' | 'bartender' | 'cook' | 'manager') => void;
  exitPreview: () => void;

  // Onboarding profile (carried through from signup)
  profile: OnboardingProfile;
  updateProfile: (patch: Partial<OnboardingProfile>) => void;

  // Onboarding
  onboardingComplete: boolean;
  setOnboardingComplete: (v: boolean) => void;
  accountType: AccountType;
  setAccountType: (t: AccountType) => void;
  onboardingLocations: OnboardingLocation[];
  setOnboardingLocations: (locs: OnboardingLocation[]) => void;
  draftRecipes: DraftRecipeInput[];
  setDraftRecipes: (r: DraftRecipeInput[]) => void;
  baselineCounts: Record<string, number>;
  setBaselineCount: (ingredientId: string, qty: number) => void;
  applyBaselineCounts: () => void;
  customIngredients: Ingredient[];
  addCustomIngredient: (ing: Ingredient) => void;

  // Role
  role: Role;
  setRole: (role: Role) => void;
  restaurantName: string;
  setRestaurantName: (name: string) => void;

  // Connectivity
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;

  // Dev tools
  devModeEnabled: boolean;
  setDevModeEnabled: (v: boolean) => void;

  // Live domain state
  alerts: VarianceAlert[];
  updateAlert: (id: string, patch: Partial<VarianceAlert>) => void;
  resolveAlert: (id: string, note?: string) => void;
  inventory: InventoryItem[];
  updateInventory: (ingredientId: string, patch: Partial<InventoryItem>) => void;
  saveCount: (ingredientId: string, countedQty: number) => void;
  transfers: Transfer[];
  updateTransfer: (id: string, patch: Partial<Transfer>) => void;
  createTransfer: (t: Omit<Transfer, 'id' | 'createdAt'>) => void;

  // Menu items (recipes) — live, editable
  recipes: Recipe[];
  createRecipe: (recipe: Recipe) => Recipe;
  updateRecipe: (id: string, patch: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;

  // Requisitions + procurement
  requisitions: Requisition[];
  createRequisition: (r: Omit<Requisition, 'id' | 'number' | 'createdAt' | 'status'>) => Requisition;
  updateRequisition: (id: string, patch: Partial<Requisition>) => void;
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];

  // Events
  events: EventBooking[];
  createEvent: (e: Omit<EventBooking, 'id' | 'createdAt' | 'status'>) => EventBooking;
  updateEvent: (id: string, patch: Partial<EventBooking>) => void;

  // Customers
  customers: Customer[];
  createCustomer: (c: Omit<Customer, 'id' | 'firstVisit' | 'lastVisit' | 'visits' | 'totalSpent' | 'loyaltyPoints' | 'tier'>) => Customer;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;

  // Reservations
  reservations: Reservation[];
  createReservation: (r: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => Reservation;
  updateReservation: (id: string, patch: Partial<Reservation>) => void;

  // Staff incidents + payroll
  incidents: StaffIncident[];
  createIncident: (i: Omit<StaffIncident, 'id' | 'recordedAt' | 'resolved'>) => StaffIncident;
  updateIncident: (id: string, patch: Partial<StaffIncident>) => void;
  payroll: Record<string, StaffPayroll>;

  // Orders + tabs
  orders: Order[];
  startOrder: (input: { table?: number; channel: Order['channel']; waiterId?: string }) => Order;
  addToOrder: (orderId: string, items: CartItemInput[]) => void;
  removeLine: (orderId: string, lineId: string) => void;
  updateLineQty: (orderId: string, lineId: string, qty: number) => void;
  fireOrder: (orderId: string) => void;
  payOrder: (
    orderId: string,
    payment: { method: Order['paymentMethod']; cashGiven?: number }
  ) => void;
  voidOrder: (orderId: string, reason: string) => void;
  getTableState: (tableId: number) => TableState;
  getOpenOrderForTable: (tableId: number) => Order | undefined;

  // Cash session (derived from paid orders + adjustments)
  cashSessionClosed: boolean;
  setCashSessionClosed: (v: boolean) => void;
  countedCash: number | null;
  setCountedCash: (n: number | null) => void;

  // Investigation notes
  notesByAlert: Record<string, string>;
  setNoteForAlert: (alertId: string, text: string) => void;

  // Activity log
  activity: ActivityEntry[];
  logActivity: (entry: Omit<ActivityEntry, 'id' | 'at'>) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const computeUnitPrice = (
  basePrice: number,
  variationDelta: number,
  modifierDelta: number
) => basePrice + variationDelta + modifierDelta;

const buildLine = (
  input: CartItemInput,
  lineSeq: number,
  recipeList: Recipe[]
): OrderLine => {
  const recipe = recipeList.find((r) => r.id === input.recipeId);
  if (!recipe) throw new Error(`Unknown recipe ${input.recipeId}`);

  const variationGroup =
    recipe.variationGroupId && input.variationOptionId
      ? mockVariationGroups.find((g) => g.id === recipe.variationGroupId)
      : undefined;
  const variationOption = variationGroup?.options.find(
    (o) => o.id === input.variationOptionId
  );
  const variationDelta = variationOption?.priceDelta ?? 0;
  const variationLabel = variationOption?.name;

  const modOptions = (recipe.modifierGroupIds ?? [])
    .flatMap((gid) => mockModifierGroups.find((g) => g.id === gid)?.options ?? [])
    .filter((opt) => input.modifierOptionIds.includes(opt.id));

  const modifierDelta = modOptions.reduce((s, o) => s + o.priceDelta, 0);
  const modifierLabels = modOptions.map((o) => o.name);

  const unitPrice = computeUnitPrice(recipe.price, variationDelta, modifierDelta);

  return {
    id: `ln-${Date.now()}-${lineSeq}-${Math.random().toString(36).slice(2, 5)}`,
    recipeId: input.recipeId,
    name: recipe.name,
    basePrice: recipe.price,
    qty: input.qty,
    variationOptionId: input.variationOptionId,
    variationLabel,
    variationDelta,
    modifierOptionIds: input.modifierOptionIds,
    modifierLabels,
    modifierDelta,
    unitPrice,
    lineTotal: unitPrice * input.qty,
    note: input.note,
    state: 'draft',
  };
};

const recomputeOrderTotals = (order: Order): Order => {
  const liveLines = order.lines.filter((l) => l.state !== 'voided');
  const subtotal = liveLines.reduce((s, l) => s + l.lineTotal, 0);
  const serviceCharge = Math.round(subtotal * 0.1);
  return { ...order, subtotal, serviceCharge, total: subtotal + serviceCharge };
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [signedIn, setSignedIn] = useState(false);
  const [posClockedIn, setPosClockedIn] = useState(false);
  const [activeOperatorId, setActiveOperatorId] = useState('staff-ahmed');
  const [actingAs, setActingAs] = useState<AppContextValue['actingAs']>(null);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>('single');

  const [profile, setProfile] = useState<OnboardingProfile>({
    fullName: '',
    phone: '',
    email: '',
  });

  const [onboardingLocations, setOnboardingLocations] = useState<OnboardingLocation[]>([]);
  const [draftRecipes, setDraftRecipes] = useState<DraftRecipeInput[]>([]);
  const [baselineCounts, setBaselineCounts] = useState<Record<string, number>>({});
  const [customIngredients, setCustomIngredients] = useState<Ingredient[]>([]);
  const [role, setRole] = useState<Role>('manager');
  const [restaurantName, setRestaurantName] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [devModeEnabled, setDevModeEnabled] = useState(false);

  const [alerts, setAlerts] = useState<VarianceAlert[]>(mockAlerts);
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventory);
  const [transfers, setTransfers] = useState<Transfer[]>(mockTransfers);
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [recipes, setRecipes] = useState<Recipe[]>(mockRecipes);
  const [requisitions, setRequisitions] = useState<Requisition[]>(mockRequisitions);
  const [suppliers] = useState<Supplier[]>(mockSuppliers);
  const [purchaseOrders] = useState<PurchaseOrder[]>(mockPurchaseOrders);
  const [events, setEvents] = useState<EventBooking[]>(mockEvents);
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [reservations, setReservations] = useState<Reservation[]>(mockReservations);
  const [incidents, setIncidents] = useState<StaffIncident[]>(mockIncidents);
  const [payroll] = useState<Record<string, StaffPayroll>>(mockPayroll);

  const nextRequisitionNumber = () => {
    const max = requisitions.reduce((m, r) => {
      const num = parseInt(r.number.replace(/\D/g, ''), 10);
      return Number.isFinite(num) ? Math.max(m, num) : m;
    }, 0);
    return `REQ-${String(max + 1).padStart(4, '0')}`;
  };
  const [cashSessionClosed, setCashSessionClosed] = useState(false);
  const [countedCash, setCountedCash] = useState<number | null>(null);
  const [notesByAlert, setNotesByAlert] = useState<Record<string, string>>({});
  const [activity, setActivity] = useState<ActivityEntry[]>([
    { id: 'seed-1', at: '2026-05-19T08:15:00', actor: 'Esther', tone: 'info', message: 'Opened the till — ₦15,000 starting cash' },
    { id: 'seed-2', at: '2026-05-19T09:42:00', actor: 'Mary', tone: 'info', message: 'Took payment · ₦4,400 cash' },
    { id: 'seed-3', at: '2026-05-19T11:30:00', actor: 'Segun', tone: 'success', message: 'Approved REQ-0041 · Bar (Beer + Stout)' },
    { id: 'seed-4', at: '2026-05-19T13:02:00', actor: 'Ahmed', tone: 'info', message: 'Fired order T5-107 to kitchen' },
    { id: 'seed-5', at: '2026-05-19T14:32:00', actor: 'System', tone: 'warning', message: 'Variance spotted · Beer (-3 bottles)' },
    { id: 'seed-6', at: '2026-05-19T15:05:00', actor: 'Esther', tone: 'success', message: 'Resolved variance · Beer' },
    { id: 'seed-7', at: '2026-05-19T16:45:00', actor: 'Tunde', tone: 'info', message: 'Logged batch prep · 2 batches Tomato Base' },
    { id: 'seed-8', at: '2026-05-19T17:20:00', actor: 'Bola', tone: 'warning', message: 'Logged food waste · 0.5 kg Chicken (spoilage)' },
  ]);

  const logActivity: AppContextValue['logActivity'] = (entry) => {
    setActivity((prev) =>
      [
        {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          at: new Date().toISOString(),
          ...entry,
        },
        ...prev,
      ].slice(0, 30)
    );
  };

  const value = useMemo<AppContextValue>(
    () => ({
      signedIn,
      signIn: () => setSignedIn(true),
      signOut: () => {
        setSignedIn(false);
        setPosClockedIn(false);
      },
      posClockedIn,
      setPosClockedIn,
      activeOperatorId,
      setActiveOperatorId,
      actingAs,
      startPreviewAs: (staffId, role) => {
        setActingAs({ staffId, role });
        setActiveOperatorId(staffId);
        setPosClockedIn(true);
      },
      exitPreview: () => {
        setActingAs(null);
        setPosClockedIn(false);
      },
      profile,
      updateProfile: (patch) => setProfile((p) => ({ ...p, ...patch })),
      onboardingComplete,
      setOnboardingComplete,
      accountType,
      setAccountType,
      onboardingLocations,
      setOnboardingLocations,
      draftRecipes,
      setDraftRecipes,
      baselineCounts,
      setBaselineCount: (ingredientId, qty) =>
        setBaselineCounts((c) => ({ ...c, [ingredientId]: qty })),
      customIngredients,
      addCustomIngredient: (ing) =>
        setCustomIngredients((arr) => {
          if (arr.some((x) => x.id === ing.id)) return arr;
          return [...arr, ing];
        }),
      applyBaselineCounts: () => {
        // Push baseline counts from setup into the live inventory as "expected" & "actual".
        // Also append any custom ingredients added via bulk import as fresh inventory rows.
        setInventory((arr) => {
          const updated = arr.map((item) => {
            const baseline = baselineCounts[item.ingredientId];
            if (baseline == null) return item;
            return {
              ...item,
              expected: baseline,
              actual: baseline,
              lastCountedAt: new Date().toISOString(),
            };
          });
          const existingIds = new Set(updated.map((i) => i.ingredientId));
          const newRows = customIngredients
            .filter((c) => !existingIds.has(c.id))
            .map((c): InventoryItem => ({
              ingredientId: c.id,
              expected: baselineCounts[c.id] ?? 0,
              actual: baselineCounts[c.id] ?? 0,
              unit: c.unit,
              lastCountedAt: new Date().toISOString(),
            }));
          return [...updated, ...newRows];
        });
      },
      role,
      setRole,
      restaurantName,
      setRestaurantName,
      isOnline,
      setIsOnline,
      devModeEnabled,
      setDevModeEnabled,

      alerts,
      updateAlert: (id, patch) =>
        setAlerts((arr) => arr.map((a) => (a.id === id ? { ...a, ...patch } : a))),
      resolveAlert: (id, note) => {
        setAlerts((arr) => arr.map((a) => (a.id === id ? { ...a, status: 'resolved' } : a)));
        if (note) setNotesByAlert((n) => ({ ...n, [id]: note }));
        const a = alerts.find((x) => x.id === id);
        if (a) {
          logActivity({
            actor: profile.fullName || 'Manager',
            tone: 'success',
            message: `Resolved variance · ${a.itemName} (${a.unit})`,
          });
        }
      },
      inventory,
      updateInventory: (ingredientId, patch) =>
        setInventory((arr) =>
          arr.map((i) => (i.ingredientId === ingredientId ? { ...i, ...patch } : i))
        ),
      saveCount: (ingredientId, countedQty) => {
        setInventory((arr) =>
          arr.map((i) =>
            i.ingredientId === ingredientId
              ? { ...i, actual: countedQty, lastCountedAt: new Date().toISOString() }
              : i
          )
        );
        logActivity({
          actor: profile.fullName || 'Manager',
          tone: 'info',
          message: `Counted inventory · ${countedQty}`,
        });
      },
      transfers,
      updateTransfer: (id, patch) =>
        setTransfers((arr) => arr.map((t) => (t.id === id ? { ...t, ...patch } : t))),
      createTransfer: (t) =>
        setTransfers((arr) => [
          { ...t, id: `trn-${Date.now()}`, createdAt: new Date().toISOString() },
          ...arr,
        ]),

      requisitions,
      createRequisition: (r) => {
        const next: Requisition = {
          ...r,
          id: `req-${Date.now()}`,
          number: nextRequisitionNumber(),
          createdAt: new Date().toISOString(),
          status: 'submitted',
        };
        setRequisitions((arr) => [next, ...arr]);
        return next;
      },
      updateRequisition: (id, patch) =>
        setRequisitions((arr) => arr.map((r) => (r.id === id ? { ...r, ...patch } : r))),
      suppliers,
      purchaseOrders,

      events,
      createEvent: (e) => {
        const next: EventBooking = {
          ...e,
          id: `evt-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: 'inquiry',
        };
        setEvents((arr) => [next, ...arr]);
        return next;
      },
      updateEvent: (id, patch) =>
        setEvents((arr) => arr.map((e) => (e.id === id ? { ...e, ...patch } : e))),

      customers,
      createCustomer: (c) => {
        const today = new Date().toISOString().slice(0, 10);
        const next: Customer = {
          ...c,
          id: `cus-${Date.now()}`,
          firstVisit: today,
          lastVisit: today,
          visits: 1,
          totalSpent: 0,
          loyaltyPoints: 0,
          tier: 'bronze',
        };
        setCustomers((arr) => [next, ...arr]);
        return next;
      },
      updateCustomer: (id, patch) =>
        setCustomers((arr) => arr.map((c) => (c.id === id ? { ...c, ...patch } : c))),

      reservations,
      createReservation: (r) => {
        const next: Reservation = {
          ...r,
          id: `res-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: 'pending',
        };
        setReservations((arr) => [next, ...arr]);
        return next;
      },
      updateReservation: (id, patch) =>
        setReservations((arr) => arr.map((r) => (r.id === id ? { ...r, ...patch } : r))),

      incidents,
      createIncident: (i) => {
        const next: StaffIncident = {
          ...i,
          id: `inc-${Date.now()}`,
          recordedAt: new Date().toISOString(),
          resolved: false,
        };
        setIncidents((arr) => [next, ...arr]);
        logActivity({
          actor: i.recordedBy,
          tone: i.action === 'praise' ? 'success' : 'warning',
          message: `Logged ${i.type.replace('_', ' ')} for staff`,
        });
        return next;
      },
      updateIncident: (id, patch) =>
        setIncidents((arr) => arr.map((i) => (i.id === id ? { ...i, ...patch } : i))),
      payroll,

      recipes,
      createRecipe: (recipe) => {
        const id = recipe.id || `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const next: Recipe = { ...recipe, id };
        setRecipes((arr) => [next, ...arr]);
        return next;
      },
      updateRecipe: (id, patch) =>
        setRecipes((arr) => arr.map((r) => (r.id === id ? { ...r, ...patch } : r))),
      deleteRecipe: (id) => setRecipes((arr) => arr.filter((r) => r.id !== id)),

      orders,
      startOrder: ({ table, channel, waiterId }) => {
        const id = `ord-${Date.now()}`;
        const tag = table ? `T${table}` : channel === 'bar' ? 'BAR' : 'NEW';
        const number = `${tag}-${String(Math.floor(Math.random() * 900) + 100)}`;
        const order: Order = {
          id,
          number,
          table,
          channel,
          state: 'open',
          lines: [],
          waiterId: waiterId ?? activeOperatorId,
          openedAt: new Date().toISOString(),
          subtotal: 0,
          serviceCharge: 0,
          total: 0,
        };
        setOrders((arr) => [order, ...arr]);
        return order;
      },
      addToOrder: (orderId, items) => {
        setOrders((arr) =>
          arr.map((o) => {
            if (o.id !== orderId) return o;
            const next = items.map((it, idx) => buildLine(it, o.lines.length + idx, recipes));
            return recomputeOrderTotals({ ...o, lines: [...o.lines, ...next] });
          })
        );
      },
      removeLine: (orderId, lineId) => {
        setOrders((arr) =>
          arr.map((o) => {
            if (o.id !== orderId) return o;
            return recomputeOrderTotals({
              ...o,
              lines: o.lines.filter((l) => l.id !== lineId || l.state !== 'draft'),
            });
          })
        );
      },
      updateLineQty: (orderId, lineId, qty) => {
        setOrders((arr) =>
          arr.map((o) => {
            if (o.id !== orderId) return o;
            return recomputeOrderTotals({
              ...o,
              lines: o.lines.map((l) =>
                l.id === lineId && l.state === 'draft'
                  ? { ...l, qty, lineTotal: l.unitPrice * qty }
                  : l
              ),
            });
          })
        );
      },
      fireOrder: (orderId) => {
        const now = new Date().toISOString();
        setOrders((arr) =>
          arr.map((o) => {
            if (o.id !== orderId) return o;
            return {
              ...o,
              state: 'fired',
              firedAt: o.firedAt ?? now,
              lines: o.lines.map((l) =>
                l.state === 'draft' ? { ...l, state: 'fired', firedAt: now } : l
              ),
            };
          })
        );
        logActivity({
          actor: profile.fullName || 'Cashier',
          tone: 'info',
          message: `Fired order ${orderId.slice(-6)} to kitchen`,
        });
      },
      payOrder: (orderId, payment) => {
        const now = new Date().toISOString();
        setOrders((arr) =>
          arr.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  state: 'paid',
                  paidAt: now,
                  closedAt: now,
                  paymentMethod: payment.method,
                  cashGiven: payment.cashGiven,
                  lines: o.lines.map((l) => ({ ...l, state: l.state === 'voided' ? 'voided' : 'served' })),
                }
              : o
          )
        );
        logActivity({
          actor: profile.fullName || 'Cashier',
          tone: 'success',
          message: `Payment received · ${payment.method}`,
        });
      },
      voidOrder: (orderId, reason) => {
        setOrders((arr) =>
          arr.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  state: 'voided',
                  closedAt: new Date().toISOString(),
                  lines: o.lines.map((l) => ({ ...l, state: 'voided', voidReason: reason })),
                }
              : o
          )
        );
        logActivity({
          actor: profile.fullName || 'Manager',
          tone: 'danger',
          message: `Voided order · ${reason}`,
        });
      },
      getTableState: (tableId) => {
        const open = orders.find(
          (o) => o.table === tableId && (o.state === 'open' || o.state === 'fired' || o.state === 'served')
        );
        if (!open) return [9].includes(tableId) ? 'reserved' : 'available';
        if (open.state === 'open') return 'open';
        if (open.state === 'fired') return 'fired';
        if (open.state === 'served') return 'served';
        return 'available';
      },
      getOpenOrderForTable: (tableId) =>
        orders.find(
          (o) => o.table === tableId && (o.state === 'open' || o.state === 'fired' || o.state === 'served')
        ),

      cashSessionClosed,
      setCashSessionClosed,
      countedCash,
      setCountedCash,

      notesByAlert,
      setNoteForAlert: (alertId, text) =>
        setNotesByAlert((n) => ({ ...n, [alertId]: text })),

      activity,
      logActivity,
    }),
    [
      signedIn,
      posClockedIn,
      activeOperatorId,
      actingAs,
      profile,
      onboardingComplete,
      accountType,
      onboardingLocations,
      draftRecipes,
      baselineCounts,
      customIngredients,
      role,
      restaurantName,
      isOnline,
      devModeEnabled,
      alerts,
      inventory,
      transfers,
      orders,
      recipes,
      requisitions,
      events,
      customers,
      reservations,
      incidents,
      cashSessionClosed,
      countedCash,
      notesByAlert,
      activity,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
