import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { POSStackParamList } from './types';
import { POSHomeScreen } from '../screens/pos/POSHomeScreen';
import { OrderModeScreen } from '../screens/pos/OrderModeScreen';
import { TableSelectScreen } from '../screens/pos/TableSelectScreen';
import { OrderEntryScreen } from '../screens/pos/OrderEntryScreen';
import { PaymentScreen } from '../screens/pos/PaymentScreen';
import { TabsScreen } from '../screens/pos/TabsScreen';
import { KitchenScreen } from '../screens/pos/KitchenScreen';
import { BarDisplayScreen } from '../screens/pos/BarDisplayScreen';
import { LogBatchPrepScreen } from '../screens/pos/LogBatchPrepScreen';
import { LogWasteScreen } from '../screens/pos/LogWasteScreen';

const Stack = createNativeStackNavigator<POSStackParamList>();

export const POSNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="POSHome" component={POSHomeScreen} />
    <Stack.Screen name="Tabs" component={TabsScreen} />
    <Stack.Screen name="Kitchen" component={KitchenScreen} />
    <Stack.Screen name="BarDisplay" component={BarDisplayScreen} />
    <Stack.Screen name="OrderMode" component={OrderModeScreen} />
    <Stack.Screen name="TableSelect" component={TableSelectScreen} />
    <Stack.Screen name="OrderEntry" component={OrderEntryScreen} />
    <Stack.Screen name="Payment" component={PaymentScreen} />
    <Stack.Screen
      name="LogBatchPrep"
      component={LogBatchPrepScreen}
      options={{ presentation: 'modal' }}
    />
    <Stack.Screen
      name="LogWaste"
      component={LogWasteScreen}
      options={{ presentation: 'modal' }}
    />
  </Stack.Navigator>
);
