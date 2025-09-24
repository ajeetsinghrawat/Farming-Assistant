// App.jsx
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './AuthContext';
import SignInScreen from './screens/SignInScreen';
import RegisterScreen from './screens/RegisterScreen';
import MainTabs from './components/BottomTabNavigator';
import { ActivityIndicator, View, StyleSheet, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();
  const [hasAccount, setHasAccount] = useState(null);
  const [checkingAccount, setCheckingAccount] = useState(true);

  // Check if user has an account
 
useEffect(() => {
  const checkUserAccount = async () => {
    if (isAuthenticated) {
      try {
        const idToken = await AsyncStorage.getItem('userIdToken');
        
        // First, check local storage for farmer data
        const localFarmerData = await AsyncStorage.getItem('farmerData');
        if (localFarmerData) {
          setHasAccount(true);
          return;
        }

        // If not found in local storage, check backend API
        const response = await fetch('https://krishi-sakhi-umuz.onrender.com/api/profile/farmer', {
          method: 'GET',
          headers: {
            'Authorization': 'Bearer ' + idToken,
          },
        });

        if (response.ok) {
          const farmerData = await response.json();
          if (farmerData.id) {
            // User exists in backend - store data and redirect to MainTabs
            await AsyncStorage.setItem('farmerData', JSON.stringify(farmerData));
            setHasAccount(true);
            return;
          }
        }
        setHasAccount(false);
        
      } catch (error) {
        console.error('Error checking user account:', error);
        // On error, check local storage as fallback
        const localFarmerData = await AsyncStorage.getItem('farmerData');
        setHasAccount(!!localFarmerData);
      }
    } else {
      setHasAccount(null);
    }
    setCheckingAccount(false);
  };

  checkUserAccount();
}, [isAuthenticated]);
  // Show loading while checking authentication and account status
  if (loading || (isAuthenticated && checkingAccount)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16A34A" />
        <Text style={styles.loadingText}>
          {isAuthenticated ? 'Checking your account...' : 'Loading...'}
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Case 3: User not authenticated - show auth screens
          <>
            <Stack.Screen name="PhoneSignIn" component={SignInScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : hasAccount ? (
          // Case 1: User has account - redirect to MainTabs
          <Stack.Screen name="MainTabs" component={MainTabs} />
        ) : (
          // Case 2: User authenticated but no account - redirect to Register
          <Stack.Screen 
            name="Register" 
            component={RegisterScreen}
            options={{ gestureEnabled: false }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },
});