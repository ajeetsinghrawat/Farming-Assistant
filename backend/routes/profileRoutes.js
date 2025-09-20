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
    res.status(500).json({ error: err.message });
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

// Get a single farm by farmId (still requires authentication)
router.get("/farm/id/:farmId", verifyToken, async (req, res) => {
  try {
    const { farmId } = req.params;
    const farm = await Farm.getById(farmId);
    if (!farm) {
      return res.status(404).json({ error: "Farm not found" });
    }
    res.json(farm);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a farm by farmId (still requires authentication)
router.put("/farm/:farmId", verifyToken, async (req, res) => {
  try {
    const { farmId } = req.params;
    const updated = await Farm.update(farmId, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Farm not found" });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a farm by farmId (still requires authentication)
router.delete("/farm/:farmId", verifyToken, async (req, res) => {
  try {
    const { farmId } = req.params;
    const deleted = await Farm.delete(farmId);
    if (!deleted) {
      return res.status(404).json({ error: "Farm not found" });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
