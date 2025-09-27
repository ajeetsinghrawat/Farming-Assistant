// AuthContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, getFirestore } from 'firebase/firestore';
import { auth } from './firebase';

const db = getFirestore();

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);               // Firebase user object
  const [profileExists, setProfileExists] = useState(false); // Whether farmer profile exists
  const [loading, setLoading] = useState(true);         // Loading state
  const [phoneNumber, setPhoneNumber] = useState('');   // Phone number entered on login
  const [language, setLanguage] = useState('');         // User language

  // Function to check if profile exists in Firestore
  const checkProfile = async (firebaseUid) => {
    try {
      const q = query(collection(db, 'farmers'), where('firebaseUid', '==', firebaseUid));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        return querySnapshot.docs[0].data(); // return user data
      }
      return null;
    } catch (err) {
      console.error('Firestore error:', err);
      return null;
    }
  };

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setPhoneNumber(firebaseUser.phoneNumber || '');
        const userData = await checkProfile(firebaseUser.uid);
        setProfileExists(!!userData);
        setLanguage(userData?.language || ''); // set language from Firestore
      } else {
        setUser(null);
        setProfileExists(false);
        setPhoneNumber('');
        setLanguage('');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Call after OTP verification / manual login
  const login = async (firebaseUser, phone = '') => {
    setLoading(true);
    setUser(firebaseUser);
    setPhoneNumber(phone || firebaseUser.phoneNumber || '');
    const userData = await checkProfile(firebaseUser.uid);
    setProfileExists(!!userData);
    setLanguage(userData?.language || '');
    setLoading(false);
  };

  const logout = async () => {
    await auth.signOut();
    setUser(null);
    setProfileExists(false);
    setPhoneNumber('');
    setLanguage('');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profileExists,
        setUser,
        setProfileExists,
        loading,
        phoneNumber,
        setPhoneNumber,
        language,
        setLanguage, // expose setter
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
