// AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check for stored authentication state
    checkAuthState();
    
    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        setIsAuthenticated(true);
        // Store auth state
        await AsyncStorage.setItem('isAuthenticated', 'true');
        await AsyncStorage.setItem('userPhone', user.phoneNumber || '');
      } else {
        setUser(null);
        setIsAuthenticated(false);
        await AsyncStorage.removeItem('isAuthenticated');
        await AsyncStorage.removeItem('userPhone');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const checkAuthState = async () => {
    try {
      const isAuth = await AsyncStorage.getItem('isAuthenticated');
      const userPhone = await AsyncStorage.getItem('userPhone');
      
      if (isAuth === 'true' && userPhone) {
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setIsAuthenticated(false);
      await AsyncStorage.removeItem('isAuthenticated');
      await AsyncStorage.removeItem('userPhone');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    logout,
    setUser,
    setIsAuthenticated
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};