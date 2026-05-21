import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from './types';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { SignInScreen } from '../screens/auth/SignInScreen';
import { SignUpAccountScreen } from '../screens/auth/SignUpAccountScreen';
import { SignUpCredentialsScreen } from '../screens/auth/SignUpCredentialsScreen';
import { SignUpOTPScreen } from '../screens/auth/SignUpOTPScreen';
import { SignUpAccountTypeScreen } from '../screens/auth/SignUpAccountTypeScreen';
import { SignUpLocationsScreen } from '../screens/auth/SignUpLocationsScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => (
  <Stack.Navigator
    initialRouteName="Splash"
    screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
  >
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="SignIn" component={SignInScreen} />
    <Stack.Screen name="SignUpAccount" component={SignUpAccountScreen} />
    <Stack.Screen name="SignUpCredentials" component={SignUpCredentialsScreen} />
    <Stack.Screen name="SignUpOTP" component={SignUpOTPScreen} />
    <Stack.Screen name="SignUpAccountType" component={SignUpAccountTypeScreen} />
    <Stack.Screen name="SignUpLocations" component={SignUpLocationsScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);
