// firebase.js
import admin from "firebase-admin";
import serviceAccount from "./serviceAccountKey.json"; // downloaded from Firebase Console

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

export default db;
