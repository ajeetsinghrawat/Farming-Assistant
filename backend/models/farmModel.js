// models/Farm.js
import db from "../firebase.js"; // Firestore initialization

const COLLECTION_NAME = "farms";

export class Farm {
  constructor({
    farmerFirebaseUid, // Link to Firebase user
    coordinates,
    landSize,
    landUnit = "acre",
    soilType,
    waterSource,
    irrigationType,
    organicPractices = false,
    fertilizers = [],
    pesticides = [],
    primaryCrops = [],
    secondaryCrops = [],
    seasonalPattern
  }) {
    this.farmerFirebaseUid = farmerFirebaseUid;
    this.coordinates = coordinates; // { lat, lng }
    this.landSize = landSize;
    this.landUnit = landUnit;
    this.soilType = soilType;
    this.waterSource = waterSource;
    this.irrigationType = irrigationType;
    this.organicPractices = organicPractices;
    this.fertilizers = fertilizers;
    this.pesticides = pesticides;
    this.primaryCrops = primaryCrops;
    this.secondaryCrops = secondaryCrops;
    this.seasonalPattern = seasonalPattern;
  }

  // Create a new farm
  async create() {
    const docRef = await db.collection(COLLECTION_NAME).add({
      farmerFirebaseUid: this.farmerFirebaseUid,
      coordinates: this.coordinates,
      landSize: this.landSize,
      landUnit: this.landUnit,
      soilType: this.soilType,
      waterSource: this.waterSource,
      irrigationType: this.irrigationType,
      organicPractices: this.organicPractices,
      fertilizers: this.fertilizers,
      pesticides: this.pesticides,
      primaryCrops: this.primaryCrops,
      secondaryCrops: this.secondaryCrops,
      seasonalPattern: this.seasonalPattern,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return docRef.id;
  }

  // Get all farms of a logged-in farmer
  static async getByFarmer(farmerFirebaseUid) {
    const snapshot = await db.collection(COLLECTION_NAME)
      .where("farmerFirebaseUid", "==", farmerFirebaseUid)
      .get();

    if (snapshot.empty) return [];
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // Update a farm by ID
  static async update(farmId, data) {
    const docRef = db.collection(COLLECTION_NAME).doc(farmId);
    await docRef.update({ ...data, updatedAt: new Date() });
    return true;
  }

  // Delete a farm by ID
  static async delete(farmId) {
    const docRef = db.collection(COLLECTION_NAME).doc(farmId);
    await docRef.delete();
    return true;
  }

  // Get a single farm by ID
  static async getById(farmId) {
    const doc = await db.collection(COLLECTION_NAME).doc(farmId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }
}
