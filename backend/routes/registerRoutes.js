import express from "express";
import { Farmer } from "../models/farmerModel.js";
import { Farm } from "../models/farmModel.js";
import verifyToken from "../middleware/auth.js";

const router = express.Router();

router.post("/farmer",verifyToken,  async (req, res) => {
  try {
    // Get firebaseUid from verifyToken middleware (assumed to be set on req.user.uid)
    const firebaseUid = req.firebaseUid;
    // const firebaseUid = "abcd";
    const farmer = new Farmer({ ...req.body, firebaseUid });
    const id = await farmer.create();
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/farm",verifyToken,  async (req, res) => {
  try {
    // Get farmerFirebaseUid from verifyToken middleware (assumed to be set on req.user.uid)
    const farmerFirebaseUid = req.firebaseUid;
    const farm = new Farm({ ...req.body, farmerFirebaseUid });
    const id = await farm.create();
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
