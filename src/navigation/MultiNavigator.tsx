import React from 'react';
import { Platform } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors, layout } from '../theme';
import { MultiDrawerParamList } from './types';
import { MultiDashboardScreen } from '../screens/multi/MultiDashboardScreen';
import { LocationsScreen } from '../screens/multi/LocationsScreen';
import { LocationDetailScreen } from '../screens/multi/LocationDetailScreen';
import { TransfersScreen } from '../screens/multi/TransfersScreen';
import { MultiReportsScreen } from '../screens/multi/MultiReportsScreen';
import { MultiSettingsScreen } from '../screens/multi/MultiSettingsScreen';

const Drawer = createDrawerNavigator<MultiDrawerParamList>();
const Stack = createNativeStackNavigator<MultiDrawerParamList>();

const icon = (name: keyof typeof Ionicons.glyphMap) =>
  ({ color }: { color: string }) =>
    <Ionicons name={name} size={20} color={color} />;

export const MultiNavigator = () => {
  const isWeb = Platform.OS === 'web';
  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        drawerType: isWeb ? 'permanent' : 'front',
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
        name="Dashboard"
        component={MultiDashboardScreen}
        options={{ drawerIcon: icon('grid-outline') }}
      />
      <Drawer.Screen
        name="Locations"
        component={LocationsScreen}
        options={{ drawerIcon: icon('storefront-outline') }}
      />
      <Drawer.Screen
        name="LocationDetail"
        component={LocationDetailScreen}
        options={{
          drawerItemStyle: { display: 'none' },
        }}
        initialParams={{ locationId: 'loc-lekki' }}
      />
      <Drawer.Screen
        name="Transfers"
        component={TransfersScreen}
        options={{ drawerIcon: icon('swap-horizontal-outline') }}
      />
      <Drawer.Screen
        name="Reports"
        component={MultiReportsScreen}
        options={{ drawerIcon: icon('bar-chart-outline') }}
      />
      <Drawer.Screen
        name="Settings"
        component={MultiSettingsScreen}
        options={{ drawerIcon: icon('settings-outline') }}
      />
    </Drawer.Navigator>
  );
};
