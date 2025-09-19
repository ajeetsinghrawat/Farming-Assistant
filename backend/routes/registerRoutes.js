import express from "express";
import { Farmer } from "../models/farmer.js";

// Dummy requireAuth middleware for demonstration; replace with your actual implementation
function requireAuth(req, res, next) {
  // Assume req.user is set by authentication middleware
  // and contains the Firebase UID as req.user.id
  if (!req.user || !req.user.id) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

const router = express.Router();

router.post("/farmers", requireAuth, async (req, res) => {
  try {
    const firebaseUid = req.user.id;
    const farmer = new Farmer({ ...req.body, firebaseUid });
    const id = await farmer.create();
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
