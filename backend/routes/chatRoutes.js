import express from "express";
import verifyToken from "../middleware/auth.js";
import multer from "multer";
import { 
  chatController, 
  uploadImageController, 
  getChatHistoryController, 
  clearChatHistoryController 
} from "../controllers/chatController.js";

const router = express.Router();

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check if file is an image
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
});

// Multer error handling middleware
const handleMulterError = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
      }
      return res.status(400).json({ error: 'File upload error: ' + err.message });
    } else if (err) {
      return res.status(400).json({ error: 'File upload error: ' + err.message });
    }
    next();
  });
};

/**
 * POST /chat
 * Accepts message (text or image file) and processes it through the chatbot
 * Requires authentication (token in Authorization header)
 */
router.post("/", verifyToken, handleMulterError, chatController);

/**
 * POST /upload-image
 * Upload image only and return the URL
 * Requires authentication (token in Authorization header)
 */
router.post("/upload-image", verifyToken, handleMulterError, uploadImageController);

/**
 * GET /history
 * Returns all previous messages for the authenticated user
 * Requires authentication (token in Authorization header)
 */
router.get("/history", verifyToken, getChatHistoryController);

/**
 * DELETE /history
 * Clear chat history for the authenticated user
 * Requires authentication (token in Authorization header)
 */
router.delete("/history", verifyToken, clearChatHistoryController);

export default router;