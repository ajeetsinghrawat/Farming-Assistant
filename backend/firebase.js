// firebase.js
import admin from "firebase-admin";
import fs from "fs";

// Read the service account key JSON file synchronously
const serviceAccount = JSON.parse(
  fs.readFileSync("./serviceAccountKey.json", "utf8")
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

export default db;
