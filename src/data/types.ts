export type Role = 'manager' | 'pos' | 'multi';

export interface Location {
  id: string;
  name: string;
  manager: string;
  status: 'ok' | 'warning' | 'danger';
  sales: number;
  cash: number;
  variances: number;
  varianceValue: number;
  staffOnDuty: number;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: 'g' | 'kg' | 'ml' | 'l' | 'bottle' | 'piece';
  costPerUnit: number;
}

export type MenuCategory = 'mains' | 'sides' | 'drinks' | 'desserts';

export interface VariationOption {
  id: string;
  name: string;        // "Regular", "Large", "Shareable"
  priceDelta: number;  // added to base price; 0 for default
  isDefault?: boolean;
}

export interface VariationGroup {
  id: string;
  name: string;        // "Size", "Platter Size"
  options: VariationOption[];
  required: boolean;   // must the cashier pick one?
}

export interface ModifierOption {
  id: string;
  name: string;
  priceDelta: number;  // can be negative for "remove" discounts in theory
}

export interface ModifierGroup {
  id: string;
  name: string;        // "Choose Protein", "Spice Level"
  options: ModifierOption[];
  min: number;         // 0 = optional
  max: number;         // 1 = single-select, N = multi-select
}

export interface Recipe {
  id: string;
  name: string;
  description?: string;
  price: number;                          // base price
  category: MenuCategory;
  ingredients: { ingredientId: string; amount: number }[];
  variationGroupId?: string;
  modifierGroupIds?: string[];
  image?: string;                         // emoji or asset key for prototype
}

export interface InventoryItem {
  ingredientId: string;
  expected: number;
  actual: number;
  unit: Ingredient['unit'];
  lastCountedAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'waiter' | 'bartender' | 'cashier' | 'cook' | 'manager';
  shift: 'morning' | 'lunch' | 'dinner' | 'night';
  onDuty: boolean;
  variancesThisWeek: number;
  varianceValue: number;
  avatar?: string;
}

export interface VarianceAlert {
  id: string;
  itemName: string;
  expected: number;
  actual: number;
  unit: string;
  loss: number;
  detectedAt: string;
  shift: 'morning' | 'lunch' | 'dinner' | 'night';
  staff: string;
  status: 'open' | 'investigating' | 'resolved';
  pattern?: string;
  likelyCause?: string;
}

export interface OrderLine {
  id: string;
  recipeId: string;
  name: string;
  basePrice: number;
  qty: number;
  variationOptionId?: string;
  variationLabel?: string;
  variationDelta: number;
  modifierOptionIds: string[];
  modifierLabels: string[];
  modifierDelta: number;
  unitPrice: number;            // basePrice + variationDelta + modifierDelta
  lineTotal: number;            // unitPrice * qty
  note?: string;
  state: 'draft' | 'fired' | 'served' | 'voided';
  firedAt?: string;
  voidReason?: string;
}

export interface Order {
  id: string;
  number: string;               // human-readable, e.g. "T5-0042"
  table?: number;
  channel: 'waiter' | 'qr' | 'cashier' | 'bar';
  state: 'open' | 'fired' | 'served' | 'paid' | 'voided';
  lines: OrderLine[];
  waiterId?: string;
  openedAt: string;
  firedAt?: string;
  paidAt?: string;
  closedAt?: string;
  paymentMethod?: 'cash' | 'card' | 'transfer' | 'mpesa';
  cashGiven?: number;
  subtotal: number;
  serviceCharge: number;
  total: number;
}

export interface Transfer {
  id: string;
  from: string;
  to: string;
  item: string;
  sentQty: number;
  receivedQty?: number;
  unit: string;
  status: 'pending' | 'in_transit' | 'received' | 'disputed';
  createdAt: string;
}

export interface CashSession {
  id: string;
  sales: number;
  refunds: number;
  expenses: number;
  expected: number;
  actual?: number;
  variance?: number;
  closedAt?: string;
}

export type RequisitionStatus =
  | 'draft'
  | 'submitted'
  | 'approved'
  | 'rejected'
  | 'collected';

export interface RequisitionLine {
  ingredientId: string;
  qty: number;
  unit: Ingredient['unit'];
  reason?: string;
}

export interface Requisition {
  id: string;
  number: string;            // e.g. REQ-0042
  department: 'kitchen' | 'bar' | 'lounge' | 'cleaning' | 'admin';
  requesterId: string;
  lines: RequisitionLine[];
  urgency: 'normal' | 'urgent';
  notes?: string;
  totalCost: number;         // sum of qty × cost
  status: RequisitionStatus;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  collectedAt?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  paymentTerms: 'COD' | 'NET_15' | 'NET_30';
  onTimePct: number;         // 0-100
  qualityScore: number;      // 1-5
  preferred: boolean;
  lastDelivery?: string;
  itemsSupplied: string[];   // ingredient names or ids
}

export interface PurchaseOrder {
  id: string;
  number: string;            // PO-2026-015
  supplierId: string;
  lines: { ingredientId: string; qty: number; costPerUnit: number }[];
  total: number;
  status: 'draft' | 'ordered' | 'in_transit' | 'received' | 'closed';
  expectedDelivery: string;
  actualDelivery?: string;
  createdAt: string;
}

export type EventStatus = 'inquiry' | 'confirmed' | 'completed' | 'cancelled';

export interface EventLine {
  recipeId: string;
  name: string;
  qty: number;
  unitPrice: number;
  unitCost: number;          // derived from recipe
}

export interface EventStaffAssignment {
  staffId: string;
  role: StaffMember['role'];
  hours: number;
  ratePerHour: number;
}

export interface EventExpense {
  id: string;
  label: string;
  amount: number;
}

export interface EventBooking {
  id: string;
  name: string;              // "Tunde's Wedding Reception"
  date: string;              // ISO
  startTime: string;
  endTime: string;
  guestCountEstimated: number;
  guestCountActual?: number;
  location: string;
  contactPerson: string;
  contactPhone: string;
  depositAmount: number;
  depositPaid: boolean;
  menu: EventLine[];
  staff: EventStaffAssignment[];
  expenses: EventExpense[];
  status: EventStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  birthday?: string;
  firstVisit: string;
  lastVisit: string;
  visits: number;
  totalSpent: number;
  loyaltyPoints: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  favouriteItems: string[];  // recipe ids
  notes?: string;
}

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  partySize: number;
  date: string;              // YYYY-MM-DD
  time: string;              // HH:MM
  tableId?: number;
  notes?: string;
  status: ReservationStatus;
  createdAt: string;
}

export type IncidentType =
  | 'late'
  | 'early_leave'
  | 'shortage'
  | 'over_pour'
  | 'customer_complaint'
  | 'breakage'
  | 'absent'
  | 'compliment'
  | 'other';

export type IncidentAction =
  | 'verbal_warning'
  | 'written_warning'
  | 'retraining'
  | 'salary_deduction'
  | 'suspension'
  | 'praise'
  | 'note_only';

export interface StaffIncident {
  id: string;
  staffId: string;
  type: IncidentType;
  description: string;
  action: IncidentAction;
  recordedBy: string;
  recordedAt: string;
  followUpDate?: string;
  resolved: boolean;
  amount?: number;       // for shortage / breakage / deduction
}

export interface StaffPayroll {
  staffId: string;
  baseSalary: number;
  bonuses: number;
  deductions: number;
  hoursWorked: number;
  daysLate: number;
}
