import express from "express";
import { Farmer } from "../models/farmerModel.js";
import { Farm } from "../models/farmModel.js";
// import verifyToken from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/farmer",  async (req, res) => {
  try {
    // Get firebaseUid from verifyToken middleware (assumed to be set on req.user.uid)
    // const firebaseUid = req.user.uid;
    const firebaseUid = "abcd";
    const farmer = new Farmer({ ...req.body, firebaseUid });
    const id = await farmer.create();
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/farm",  async (req, res) => {
  try {
    // Get farmerFirebaseUid from verifyToken middleware (assumed to be set on req.user.uid)
    // const farmerFirebaseUid = req.user.uid;
    const farmerFirebaseUid = "abcd";
    const farm = new Farm({ ...req.body, farmerFirebaseUid });
    const id = await farm.create();
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
