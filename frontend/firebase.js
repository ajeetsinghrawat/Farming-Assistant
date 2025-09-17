// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";                  // Authentication
import { getFirestore } from "firebase/firestore";        // Cloud Firestore
import { getStorage } from "firebase/storage";             // Cloud Storage
import { getMessaging } from "firebase/messaging";         // Cloud Messaging
import { getAnalytics } from "firebase/analytics";         // Analytics
import { getRemoteConfig } from "firebase/remote-config";  // Remote Config
import { getAppCheck } from "firebase/app-check";          // App Check

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBIsWhLLIEMSUeF-IR0pJhVL96Rr5H10d8",
  authDomain: "sih2-46ba6.firebaseapp.com",
  projectId: "sih2-46ba6",
  storageBucket: "sih2-46ba6.firebasestorage.app",
  messagingSenderId: "924812673367",
  appId: "1:924812673367:web:13e8e4627793b38bcfbe12"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const messaging = getMessaging(app);
export const analytics = getAnalytics(app);
export const remoteConfig = getRemoteConfig(app);
export const appCheck = getAppCheck(app);
