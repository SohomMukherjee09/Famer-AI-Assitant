import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Screens
import ProductVerificationScreen from '../screens/ProductVerificationScreen';
import ProductCertificationScreen from '../screens/ProductCertificationScreen';

// Define the stack param list
export type VerifyStackParamList = {
  ProductVerification: undefined;
  ProductCertification: undefined;
};

const Stack = createNativeStackNavigator<VerifyStackParamList>();

const VerifyStackNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="ProductVerification"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="ProductVerification" component={ProductVerificationScreen} />
      <Stack.Screen name="ProductCertification" component={ProductCertificationScreen} />
    </Stack.Navigator>
  );
};

export default VerifyStackNavigator;
