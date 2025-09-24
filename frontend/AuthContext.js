import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase'; // Adjust path to your firebase config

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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        // Refresh token on auth state change to ensure it's fresh
        try {
          await user.getIdToken(true);
        } catch (error) {
          console.error('Error refreshing token on auth state change:', error);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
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

  const value = {
    user,
    loading,
    logout,
    getFreshToken,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};