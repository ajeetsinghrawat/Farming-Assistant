// models/Farmer.js
import db from "../firebase.js"; // Firestore init
const COLLECTION_NAME = "farmers";

export class Farmer {
  constructor({
    firebaseUid,
    name,
    email,
    phone,
    age = null,
    language = "ml",
    experience = "",
    district = "",
    state = "",
    village = "",
    pincode = ""
  }) {
    this.firebaseUid = firebaseUid; // Link to Firebase user
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.age = age;
    this.language = language;
    this.experience = experience;
    this.district = district;
    this.state = state;
    this.village = village;
    this.pincode = pincode;
  }

  // Create a new farmer
  async create() {
    const docRef = await db.collection(COLLECTION_NAME).add({
      firebaseUid: this.firebaseUid,
      name: this.name,
      email: this.email,
      phone: this.phone,
      age: this.age,
      language: this.language,
      experience: this.experience,
      district: this.district,
      state: this.state,
      village: this.village,
      pincode: this.pincode,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return docRef.id;
  }

  // Fetch farmer data by Firebase UID (authenticated user)
  static async getByFirebaseUid(firebaseUid) {
    const snapshot = await db
      .collection(COLLECTION_NAME)
      .where("firebaseUid", "==", firebaseUid)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  // Update farmer data
  static async update(firebaseUid, data) {
    const snapshot = await db
      .collection(COLLECTION_NAME)
      .where("firebaseUid", "==", firebaseUid)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    const docRef = snapshot.docs[0].ref;
    data.updatedAt = new Date();
    await docRef.update(data);
    return true;
  }

  // Delete farmer data
  static async delete(firebaseUid) {
    const snapshot = await db
      .collection(COLLECTION_NAME)
      .where("firebaseUid", "==", firebaseUid)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    const docRef = snapshot.docs[0].ref;
    await docRef.delete();
    return true;
  }
}
