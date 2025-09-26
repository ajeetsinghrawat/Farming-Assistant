import express from "express";
import { Farmer } from "../models/farmerModel.js";
import { Farm } from "../models/farmModel.js";
import verifyToken from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /profile
 * Fetch all farmer details and all farm details for the authenticated user
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    const farmer = await Farmer.getByFirebaseUid(firebaseUid);
    if (!farmer) {
      return res.status(404).json({ error: "Farmer not found" });
    }
    const farms = await Farm.getByFarmer(firebaseUid);
    res.json({ farmer, farms });
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
});

/**
 * CRUD for Farmer
 */

// Get farmer for authenticated user
router.get("/farmer", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    const farmer = await Farmer.getByFirebaseUid(firebaseUid);
    if (!farmer) {
      return res.status(404).json({ error: "Farmer not found" });
    }
    res.json(farmer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update farmer for authenticated user
router.put("/farmer", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    const updated = await Farmer.update(firebaseUid, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Farmer not found" });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete farmer for authenticated user
router.delete("/farmer", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    const deleted = await Farmer.delete(firebaseUid);
    if (!deleted) {
      return res.status(404).json({ error: "Farmer not found" });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * CRUD for Farm
 */

// Get all farms for authenticated user
router.get("/farm", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    const farms = await Farm.getByFarmer(firebaseUid);
    res.json(farms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a specific farm for authenticated user by farmId in request body or query
router.get("/farm/single", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    // Get farmId from query or body
    const farmId = req.query.farmId || req.body.farmId;
    if (!farmId) {
      return res.status(400).json({ error: "farmId is required" });
    }
    // Get all farms for this user
    const farms = await Farm.getByFarmer(firebaseUid);
    // Find the farm with the given farmId
    const farm = farms.find(f => f.id === farmId);
    if (!farm) {
      return res.status(404).json({ error: "Farm not found" });
    }
    res.json(farm);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update all farms for authenticated user (by farmerFirebaseUid)
router.put("/farm", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    // Get all farms for this user
    const farms = await Farm.getByFarmer(firebaseUid);
    if (!farms || farms.length === 0) {
      return res.status(404).json({ error: "No farms found for this user" });
    }
    // Update each farm
    const updatePromises = farms.map(farm => Farm.update(farm.id, req.body));
    await Promise.all(updatePromises);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete all farms for authenticated user (by farmerFirebaseUid)
router.delete("/farm", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    // Get all farms for this user
    const farms = await Farm.getByFarmer(firebaseUid);
    if (!farms || farms.length === 0) {
      return res.status(404).json({ error: "No farms found for this user" });
    }
    // Delete each farm
    const deletePromises = farms.map(farm => Farm.delete(farm.id));
    await Promise.all(deletePromises);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
