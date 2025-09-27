import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from './AuthContext';
import PhoneSignInScreen from './screens/SignInScreen';
import RegistrationScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen'; // Add this import
import MainTabs from './components/BottomTabNavigator';
import { View, ActivityIndicator } from 'react-native';

const Stack = createNativeStackNavigator();

export default function AppNavigation() {
  const { user, profileExists, loading, phoneNumber } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* No user logged in */}
        {!user && (
          <Stack.Screen name="Login" component={PhoneSignInScreen} />
        )}

        {/* User logged in but profile not created */}
        {user && !profileExists && (
          <Stack.Screen
            name="Registration"
            component={RegistrationScreen}
            initialParams={{ phoneNumber }}
          />
        )}

        {/* User logged in and profile exists */}
        {user && profileExists && (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}