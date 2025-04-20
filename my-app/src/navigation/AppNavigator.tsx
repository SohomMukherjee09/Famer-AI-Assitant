import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Screens
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import SoilTestScreen from '../screens/CropRecommendationScreen';
import CropRecommendationScreen from '../screens/CropRecommendationScreen';
import PlantDetectorScreen from '../screens/PlantDetectorScreen';
import CropPredictionScreen from '../screens/PlantDetectorScreen';
import ChatbotScreen from '../screens/ChatbotScreen';
import MarketplaceScreen from '../screens/MarketPlace';
import GovernmentInitiativesScreen from '../screens/GovernmentInitiativesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import TraderScreen from '../screens/TraderScreen';
import FarmerScreen from '../screens/FarmerScreen';
import ProductVerificationScreen from '../screens/ProductVerificationScreen';
import ProductCertificationScreen from '../screens/ProductCertificationScreen';
import MarketPriceAnalysisScreen from '../screens/MarketPriceAnalysisScreen';

// Navigation
import BottomTabNavigator from './BottomTabNavigator';

// No additional components needed

export type RootStackParamList = {
  MainTabs: undefined;
  Settings: undefined;
  Login: undefined;
  SignUp: undefined;
  SoilTest: undefined;
  CropRecommendation: undefined;
  PlantDetector: undefined;
  CropPrediction: undefined;
  Chatbot: undefined;
  Marketplace: undefined;
  TraderScreen: undefined;
  FarmerScreen: undefined;
  GovernmentInitiatives: undefined;
  ProductVerification: undefined;
  ProductCertification: undefined;
  MarketPriceAnalysis: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const Navigation: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        {/* Auth screens without headers */}
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="SignUp" component={SignUpScreen} options={{ headerShown: false }} />

        {/* Main app with bottom tabs */}
        <Stack.Screen
          name="MainTabs"
          component={BottomTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Chatbot"
          component={ChatbotScreen}
          options={{ headerShown: true, title: 'Chatbot' }}
        />
        <Stack.Screen
          name="TraderScreen"
          component={TraderScreen}
          options={{ headerShown: true, title: 'Trader Dashboard' }}
        />
        <Stack.Screen
          name="FarmerScreen"
          component={FarmerScreen}
          options={{ headerShown: true, title: 'Farmer Dashboard' }}
        />
        {/* Other screens with standard headers */}
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ headerShown: true, title: 'Settings' }}
        />
        <Stack.Screen
          name="SoilTest"
          component={SoilTestScreen}
          options={{ headerShown: true, title: 'Soil Test' }}
        />
        <Stack.Screen
          name="CropRecommendation"
          component={CropRecommendationScreen}
          options={{ headerShown: true, title: 'Crop Recommendation' }}
        />
        <Stack.Screen
          name="PlantDetector"
          component={PlantDetectorScreen}
          options={{ headerShown: true, title: 'Plant Detector' }}
        />
        <Stack.Screen
          name="CropPrediction"
          component={CropPredictionScreen}
          options={{ headerShown: true, title: 'Crop Prediction' }}
        />
        <Stack.Screen
          name="Marketplace"
          component={MarketplaceScreen}
          options={{ headerShown: true, title: 'Marketplace' }}
        />
        <Stack.Screen
          name="GovernmentInitiatives"
          component={GovernmentInitiativesScreen}
          options={{ headerShown: true, title: 'Government Initiatives' }}
        />
        <Stack.Screen
          name="ProductVerification"
          component={ProductVerificationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ProductCertification"
          component={ProductCertificationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="MarketPriceAnalysis"
          component={MarketPriceAnalysisScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Navigation;
