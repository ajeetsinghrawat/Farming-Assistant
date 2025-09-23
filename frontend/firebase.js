import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBIsWhLLIEMSUeF-IR0pJhVL96Rr5H10d8",
  authDomain: "sih2-46ba6.firebaseapp.com",
  databaseURL: "https://sih2-46ba6-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sih2-46ba6",
  storageBucket: "sih2-46ba6.firebasestorage.app",
  messagingSenderId: "924812673367",
  appId: "1:924812673367:web:13e8e4627793b38bcfbe12"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with AsyncStorage for persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export { auth };
export default app;