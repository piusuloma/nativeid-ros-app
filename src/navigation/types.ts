import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Setup: NavigatorScreenParams<SetupStackParamList>;
  RoleSelect: undefined;
  ManagerApp: NavigatorScreenParams<ManagerTabParamList>;
  POSAuth: undefined;
  POSApp: NavigatorScreenParams<POSStackParamList>;
  MultiApp: NavigatorScreenParams<MultiDrawerParamList>;
};

export type AuthStackParamList = {
  Splash: undefined;
  SignIn: undefined;
  SignUpAccount: undefined;
  SignUpCredentials: { name: string; phone: string; email: string };
  SignUpOTP: { phone: string };
  SignUpAccountType: undefined;
  SignUpLocations: undefined;
  ForgotPassword: undefined;
};

export type SetupStackParamList = {
  Welcome: undefined;
  RestaurantInfo: undefined;
  Recipes: undefined;
  Inventory: undefined;
  Staff: undefined;
  BulkImport: { mode?: 'menu' | 'inventory' };
};

export type ManagerTabParamList = {
  Home: undefined;
  Inventory: undefined;
  Cash: undefined;
  Reports: undefined;
  More: undefined;
};

export type ManagerStackParamList = {
  Tabs: NavigatorScreenParams<ManagerTabParamList>;
  CountInventory: { ingredientId?: string };
  Investigate: { alertId: string };
  Alerts: undefined;
  SalesDetail: undefined;
  BulkImport: { mode?: 'menu' | 'inventory' };
  StaffRoles: undefined;
  MenuPricing: undefined;
  MenuItemEditor: { itemId?: string };
  Support: undefined;
  Terms: undefined;
  Requisitions: undefined;
  RequisitionDetail: { id: string };
  NewRequisition: undefined;
  Events: undefined;
  EventDetail: { id: string };
  NewEvent: undefined;
  Customers: undefined;
  CustomerDetail: { id: string };
  Reservations: undefined;
  StaffPerformance: undefined;
  StaffMemberDetail: { id: string };
  NewIncident: { staffId?: string };
  Accounting: undefined;
  TaxReporting: undefined;
  CashFlow: undefined;
  AuditLog: undefined;
};

export type POSStackParamList = {
  POSHome: undefined;
  Tabs: undefined;
  Kitchen: undefined;
  BarDisplay: undefined;
  OrderMode: { orderId?: string };
  TableSelect: undefined;
  OrderEntry: { orderId: string };
  Payment: { orderId: string };
  LogBatchPrep: undefined;
  LogWaste: undefined;
};

export type MultiDrawerParamList = {
  Dashboard: undefined;
  Locations: undefined;
  LocationDetail: { locationId: string };
  Transfers: undefined;
  Reports: undefined;
  Settings: undefined;
};
