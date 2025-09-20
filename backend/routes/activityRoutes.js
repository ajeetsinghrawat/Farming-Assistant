import express from "express";
import { Activity } from "../models/activityModel.js";
import verifyToken from "../middleware/auth.js";

const router = express.Router();

/**
 * Create a new activity
 * POST /activity
 * Requires authentication
 */
router.post("/", verifyToken, async (req, res) => {
  try {
    // Get firebaseUid from verifyToken middleware
    const firebaseUid = req.firebaseUid;
    const activity = new Activity({ ...req.body, firebaseUid });
    const id = await activity.create();
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get all activities for a farmer
 * GET /activity/farmer/:firebaseUid
 * Requires authentication, but allows fetching by any firebaseUid
 */
router.get("/farmer/:firebaseUid", verifyToken, async (req, res) => {
  try {
    const { firebaseUid } = req.params;
    const activities = await Activity.getByFarmer(firebaseUid);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get all activities for a farm
 * GET /activity/farm/:farmId
 * Requires authentication
 */
router.get("/farm/:farmId", verifyToken, async (req, res) => {
  try {
    const { farmId } = req.params;
    const activities = await Activity.getByFarmId(farmId);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get a single activity by ID
 * GET /activity/:activityId
 * Requires authentication
 */
router.get("/:activityId", verifyToken, async (req, res) => {
  try {
    const { activityId } = req.params;
    const activity = await Activity.getById(activityId);
    if (!activity) {
      return res.status(404).json({ error: "Activity not found" });
    }
    res.json(activity);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Update an activity by ID
 * PUT /activity/:activityId
 * Requires authentication
 */
router.put("/:activityId", verifyToken, async (req, res) => {
  try {
    const { activityId } = req.params;
    const updated = await Activity.update(activityId, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Activity not found" });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Delete an activity by ID
 * DELETE /activity/:activityId
 * Requires authentication
 */
router.delete("/:activityId", verifyToken, async (req, res) => {
  try {
    const { activityId } = req.params;
    const deleted = await Activity.delete(activityId);
    if (!deleted) {
      return res.status(404).json({ error: "Activity not found" });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
