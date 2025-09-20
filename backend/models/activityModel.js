import db from "../firebase.js";

const COLLECTION_NAME = "activities";

export class Activity {
  constructor({
    firebaseUid,        // Firebase UID of the farmer
    farmId = null,      // Optional farm ID
    description = "",
    weatherSnapshot = {},
    advisory = ""
  }) {
    this.firebaseUid = firebaseUid;
    this.farmId = farmId;
    this.description = description;
    this.weatherSnapshot = weatherSnapshot;
    this.advisory = advisory;
  }

  // Create a new activity
  async create() {
    const docRef = await db.collection(COLLECTION_NAME).add({
      firebaseUid: this.firebaseUid,
      farmId: this.farmId,
      description: this.description,
      weatherSnapshot: this.weatherSnapshot,
      advisory: this.advisory,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return docRef.id;
  }

  // Get all activities for a specific farmer
  static async getByFarmer(firebaseUid) {
    const snapshot = await db.collection(COLLECTION_NAME)
      .where("firebaseUid", "==", firebaseUid)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // Get all activities for a specific farm
  static async getByFarmId(farmId) {
    const snapshot = await db.collection(COLLECTION_NAME)
      .where("farmId", "==", farmId)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // Get a single activity by its ID
  static async getById(activityId) {
    const doc = await db.collection(COLLECTION_NAME).doc(activityId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }

  // Update an activity by its ID
  static async update(activityId, data) {
    const docRef = db.collection(COLLECTION_NAME).doc(activityId);
    data.updatedAt = new Date();
    await docRef.update(data);
    return true;
  }

  // Delete an activity by its ID
  static async delete(activityId) {
    const docRef = db.collection(COLLECTION_NAME).doc(activityId);
    await docRef.delete();
    return true;
  }
}
