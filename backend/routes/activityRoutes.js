import express from "express";
import { Activity } from "../models/activityModel.js";
import { Farm } from "../models/farmModel.js";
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
 * Requires authentication, but allows fetching by any firebaseUid
 */
router.get("/farmer", verifyToken, async (req, res) => {
  try {
    // Ensure firebaseUid is present and not undefined
    const firebaseUid = req.firebaseUid;
    if (!firebaseUid) {
      return res.status(400).json({ error: "Missing or invalid firebaseUid" });
    }
    const activities = await Activity.getByFarmer(firebaseUid);
    res.json(activities);
  } catch (err) {
    // If Firestore error about undefined, return a more helpful message
    if (
      err.message &&
      err.message.includes("Cannot use \"undefined\" as a Firestore value")
    ) {
      return res.status(400).json({
        error:
          "Invalid query: firebaseUid is undefined. Please ensure you are authenticated and firebaseUid is set.",
      });
    }
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get all activities for a farm
 * GET /activity/farm/:farmId
 * Requires authentication
 */
router.get("/farm", verifyToken, async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    // Get all farms for this user
    const farms = await Farm.getByFarmer(firebaseUid);
    if (!farms || farms.length === 0) {
      return res.status(404).json({ error: "No farms found for this user" });
    }
    // Collect all activities for all farms
    const allActivities = [];
    for (const farm of farms) {
      const activities = await Activity.getByFarmId(farm.id);
      if (activities && activities.length > 0) {
        allActivities.push(...activities);
      }
    }
    if (allActivities.length === 0) {
      return res.status(404).json({ error: "No activities found for any farm" });
    }
    res.json(allActivities);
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
