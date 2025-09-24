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
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // Check if we have stored authentication state
        const storedAuth = await AsyncStorage.getItem('isAuthenticated');
        if (storedAuth === 'true') {
          setIsAuthenticated(true);
        }
        
        // Refresh token on auth state change
        try {
          await firebaseUser.getIdToken(true);
        } catch (error) {
          console.error('Error refreshing token:', error);
        }
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (userData) => {
    try {
      setUser(userData);
      setIsAuthenticated(true);
      await AsyncStorage.setItem('isAuthenticated', 'true');
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setIsAuthenticated(false);
      await AsyncStorage.multiRemove([
        'isAuthenticated', 
        'userData', 
        'farmerData', 
        'userIdToken',
        'userPhone'
      ]);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const getFreshToken = async () => {
    if (!user) {
      throw new Error('No authenticated user');
    }
    try {
      return await user.getIdToken(true);
    } catch (error) {
      console.error('Error getting fresh token:', error);
      throw new Error('Failed to get authentication token');
    }
  };

  const completeRegistration = async (farmerData) => {
    try {
      // Store farmer data to mark that user now has an account
      await AsyncStorage.setItem('farmerData', JSON.stringify(farmerData));
      
      // Update user data with farmer information
      if (user) {
        const updatedUser = { 
          ...user, 
          farmerProfile: farmerData 
        };
        setUser(updatedUser);
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Error completing registration:', error);
      throw error;
    }
  };

  const value = {
    user,
    isAuthenticated,
    setIsAuthenticated,
    loading,
    login,
    logout,
    getFreshToken,
    completeRegistration
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};