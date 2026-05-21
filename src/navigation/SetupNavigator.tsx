import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SetupStackParamList } from './types';
import { WelcomeScreen } from '../screens/setup/WelcomeScreen';
import { RestaurantInfoScreen } from '../screens/setup/RestaurantInfoScreen';
import { RecipesScreen } from '../screens/setup/RecipesScreen';
import { InventoryScreen } from '../screens/setup/InventoryScreen';
import { StaffScreen } from '../screens/setup/StaffScreen';
import { BulkImportScreen } from '../screens/setup/BulkImportScreen';

const Stack = createNativeStackNavigator<SetupStackParamList>();

export const SetupNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="RestaurantInfo" component={RestaurantInfoScreen} />
    <Stack.Screen name="Recipes" component={RecipesScreen} />
    <Stack.Screen name="Inventory" component={InventoryScreen} />
    <Stack.Screen name="Staff" component={StaffScreen} />
    <Stack.Screen
      name="BulkImport"
      component={BulkImportScreen}
      options={{ presentation: 'modal' }}
    />
  </Stack.Navigator>
);
