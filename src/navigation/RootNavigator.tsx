import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { navTheme } from './theme';
import { RootStackParamList } from './types';
import { AuthNavigator } from './AuthNavigator';
import { RoleSelectScreen } from '../screens/RoleSelectScreen';
import { SetupNavigator } from './SetupNavigator';
import { ManagerNavigator } from './ManagerNavigator';
import { POSNavigator } from './POSNavigator';
import { MultiNavigator } from './MultiNavigator';
import { POSClockInScreen } from '../screens/auth/POSClockInScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => (
  <NavigationContainer theme={navTheme}>
    <Stack.Navigator
      initialRouteName="Auth"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Auth" component={AuthNavigator} />
      <Stack.Screen name="Setup" component={SetupNavigator} />
      <Stack.Screen name="POSAuth" component={POSClockInScreen} />
      <Stack.Screen name="ManagerApp" component={ManagerNavigator} />
      <Stack.Screen name="POSApp" component={POSNavigator} />
      <Stack.Screen name="MultiApp" component={MultiNavigator} />
      <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
    </Stack.Navigator>
  </NavigationContainer>
);
