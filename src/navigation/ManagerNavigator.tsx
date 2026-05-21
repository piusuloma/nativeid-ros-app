import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors, layout } from '../theme';
import { ManagerStackParamList, ManagerTabParamList } from './types';
import { HomeScreen } from '../screens/manager/HomeScreen';
import { AlertsScreen } from '../screens/manager/AlertsScreen';
import { SalesScreen } from '../screens/manager/SalesScreen';
import { InventoryHomeScreen } from '../screens/manager/InventoryHomeScreen';
import { CashHomeScreen } from '../screens/manager/CashHomeScreen';
import { ReportsScreen } from '../screens/manager/ReportsScreen';
import { MoreScreen } from '../screens/manager/MoreScreen';
import { CountInventoryScreen } from '../screens/manager/CountInventoryScreen';
import { InvestigateScreen } from '../screens/manager/InvestigateScreen';
import { BulkImportScreen } from '../screens/setup/BulkImportScreen';
import { StaffRolesScreen } from '../screens/manager/StaffRolesScreen';
import { MenuPricingScreen } from '../screens/manager/MenuPricingScreen';
import { MenuItemEditorScreen } from '../screens/manager/MenuItemEditorScreen';
import { SupportScreen } from '../screens/manager/SupportScreen';
import { TermsScreen } from '../screens/manager/TermsScreen';
import { RequisitionsScreen } from '../screens/manager/RequisitionsScreen';
import { RequisitionDetailScreen } from '../screens/manager/RequisitionDetailScreen';
import { NewRequisitionScreen } from '../screens/manager/NewRequisitionScreen';
import { EventsScreen } from '../screens/manager/EventsScreen';
import { EventDetailScreen } from '../screens/manager/EventDetailScreen';
import { NewEventScreen } from '../screens/manager/NewEventScreen';
import { CustomersScreen } from '../screens/manager/CustomersScreen';
import { CustomerDetailScreen } from '../screens/manager/CustomerDetailScreen';
import { ReservationsScreen } from '../screens/manager/ReservationsScreen';
import { StaffPerformanceScreen } from '../screens/manager/StaffPerformanceScreen';
import { StaffMemberDetailScreen } from '../screens/manager/StaffMemberDetailScreen';
import { NewIncidentScreen } from '../screens/manager/NewIncidentScreen';
import { AccountingScreen } from '../screens/manager/AccountingScreen';
import { TaxReportingScreen } from '../screens/manager/TaxReportingScreen';
import { CashFlowScreen } from '../screens/manager/CashFlowScreen';
import { AuditLogScreen } from '../screens/manager/AuditLogScreen';

const Tabs = createBottomTabNavigator<ManagerTabParamList>();
const Drawer = createDrawerNavigator<ManagerTabParamList>();
const Stack = createNativeStackNavigator<ManagerStackParamList>();

const iconFor = (name: keyof ManagerTabParamList): keyof typeof Ionicons.glyphMap => {
  switch (name) {
    case 'Home':
      return 'home-outline';
    case 'Inventory':
      return 'cube-outline';
    case 'Cash':
      return 'cash-outline';
    case 'Reports':
      return 'bar-chart-outline';
    case 'More':
      return 'ellipsis-horizontal';
  }
};

const ManagerTabs = () => {
  if (Platform.OS === 'web') {
    return (
      <Drawer.Navigator
        screenOptions={{
          headerShown: false,
          drawerType: 'permanent',
          drawerStyle: {
            width: layout.sidebarWidth,
            backgroundColor: colors.surface,
            borderRightColor: colors.border,
          },
          drawerActiveBackgroundColor: colors.primaryLight,
          drawerActiveTintColor: colors.primary,
          drawerInactiveTintColor: colors.textSecondary,
          drawerLabelStyle: { fontSize: 14, fontWeight: '600', marginLeft: -8 },
        }}
      >
        <Drawer.Screen
          name="Home"
          component={HomeScreen}
          options={{
            drawerIcon: ({ color }) => (
              <Ionicons name={iconFor('Home')} size={20} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="Inventory"
          component={InventoryHomeScreen}
          options={{
            drawerIcon: ({ color }) => (
              <Ionicons name={iconFor('Inventory')} size={20} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="Cash"
          component={CashHomeScreen}
          options={{
            drawerIcon: ({ color }) => (
              <Ionicons name={iconFor('Cash')} size={20} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="Reports"
          component={ReportsScreen}
          options={{
            drawerIcon: ({ color }) => (
              <Ionicons name={iconFor('Reports')} size={20} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="More"
          component={MoreScreen}
          options={{
            drawerIcon: ({ color }) => (
              <Ionicons name={iconFor('More')} size={20} color={color} />
            ),
          }}
        />
      </Drawer.Navigator>
    );
  }
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          height: layout.tabBarHeight + 12,
          paddingTop: 6,
          paddingBottom: 10,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={iconFor(route.name)} size={size} color={color} />
        ),
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Inventory" component={InventoryHomeScreen} />
      <Tabs.Screen name="Cash" component={CashHomeScreen} />
      <Tabs.Screen name="Reports" component={ReportsScreen} />
      <Tabs.Screen name="More" component={MoreScreen} />
    </Tabs.Navigator>
  );
};

export const ManagerNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={ManagerTabs} />
    <Stack.Screen
      name="CountInventory"
      component={CountInventoryScreen}
      options={{ presentation: 'modal' }}
    />
    <Stack.Screen name="Investigate" component={InvestigateScreen} />
    <Stack.Screen name="Alerts" component={AlertsScreen} />
    <Stack.Screen name="SalesDetail" component={SalesScreen} />
    <Stack.Screen
      name="BulkImport"
      component={BulkImportScreen}
      options={{ presentation: 'modal' }}
    />
    <Stack.Screen name="StaffRoles" component={StaffRolesScreen} />
    <Stack.Screen name="MenuPricing" component={MenuPricingScreen} />
    <Stack.Screen
      name="MenuItemEditor"
      component={MenuItemEditorScreen}
      options={{ presentation: 'modal' }}
    />
    <Stack.Screen name="Support" component={SupportScreen} />
    <Stack.Screen name="Terms" component={TermsScreen} />
    <Stack.Screen name="Requisitions" component={RequisitionsScreen} />
    <Stack.Screen name="RequisitionDetail" component={RequisitionDetailScreen} />
    <Stack.Screen
      name="NewRequisition"
      component={NewRequisitionScreen}
      options={{ presentation: 'modal' }}
    />
    <Stack.Screen name="Events" component={EventsScreen} />
    <Stack.Screen name="EventDetail" component={EventDetailScreen} />
    <Stack.Screen
      name="NewEvent"
      component={NewEventScreen}
      options={{ presentation: 'modal' }}
    />
    <Stack.Screen name="Customers" component={CustomersScreen} />
    <Stack.Screen name="CustomerDetail" component={CustomerDetailScreen} />
    <Stack.Screen name="Reservations" component={ReservationsScreen} />
    <Stack.Screen name="StaffPerformance" component={StaffPerformanceScreen} />
    <Stack.Screen name="StaffMemberDetail" component={StaffMemberDetailScreen} />
    <Stack.Screen
      name="NewIncident"
      component={NewIncidentScreen}
      options={{ presentation: 'modal' }}
    />
    <Stack.Screen name="Accounting" component={AccountingScreen} />
    <Stack.Screen name="TaxReporting" component={TaxReportingScreen} />
    <Stack.Screen name="CashFlow" component={CashFlowScreen} />
    <Stack.Screen name="AuditLog" component={AuditLogScreen} />
  </Stack.Navigator>
);
