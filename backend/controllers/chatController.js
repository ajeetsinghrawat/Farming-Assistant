// =======================
// Imports and Initializations
// =======================
import dotenv from 'dotenv';
dotenv.config();

import db from "../firebase.js";
import { ImageAnnotatorClient } from "@google-cloud/vision";
import { GoogleGenerativeAI } from "@google/generative-ai";
import admin from "firebase-admin";
import axios from "axios";
import { Activity } from "../models/activityModel.js";
import fs from "fs";
import path from "path";

// Google Cloud Vision client
const visionClient = new ImageAnnotatorClient({
  keyFilename: "./serviceAccountKey.json",
});

// Gemini AI client
const apikey =  process.env.GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(apikey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// =======================
// Utility Functions
// =======================

/**
 * Save image to local upload folder and return local file path
 */
async function saveImageToLocal(file, firebaseUid) {
  try {
    const uploadDir = path.join(process.cwd(), "uploads", firebaseUid);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadDir, fileName);
    await fs.promises.writeFile(filePath, file.buffer);
    return filePath;
  } catch (error) {
    throw error;
  }
}

/**
 * Analyze image using Google Cloud Vision API
 */
async function analyzeImage(imagePathOrUrl) {
  try {
    let image;
    if (fs.existsSync(imagePathOrUrl)) {
      image = { content: fs.readFileSync(imagePathOrUrl) };
    } else {
      image = { source: { imageUri: imagePathOrUrl } };
    }

    const [result] = await visionClient.annotateImage({
      image,
      features: [
        { type: 'LABEL_DETECTION' },
        { type: 'TEXT_DETECTION' },
      ],
    });

    const labels = result.labelAnnotations || [];
    const texts = result.textAnnotations || [];

    const labelDescriptions = labels.map((l) => l.description).join(", ");
    const detectedText = texts[0]?.description || "";

    return `Image Analysis:
- Detected objects/labels: ${labelDescriptions}
- Detected text: ${detectedText}`;
  } catch (visionError) {
    return "Image analysis failed. Please try again.";
  }
}

/**
 * Get farm details for a user
 */
async function getFarmDetails(firebaseUid) {
  try {
    const { Farm } = await import("../models/farmModel.js");
    const farms = await Farm.getByFarmer(firebaseUid);
    if (farms && farms.length > 0 && farms[0].coordinates) {
      return {
        latitude: farms[0].coordinates.lat,
        longitude: farms[0].coordinates.lng,
        farmDetails: farms[0]
      };
    }
    return { latitude: null, longitude: null, farmDetails: null };
  } catch (farmErr) {
    return { latitude: null, longitude: null, farmDetails: null };
  }
}

/**
 * Get chat history for context
 */
async function getChatHistory(firebaseUid) {
  const chatRef = db.collection("chats").doc(firebaseUid);
  const chatDoc = await chatRef.get();
  let previousMessages = [];
  if (chatDoc.exists) {
    const chatData = chatDoc.data();
    previousMessages = chatData.messages || [];
    previousMessages = previousMessages.slice(-5);
  }
  return { chatRef, chatDoc, previousMessages };
}

/**
 * Save chat messages to Firebase
 * Now also saves visionResults (Vision API response) to chat history if present.
 */
async function saveChatMessages(chatRef, chatDoc, firebaseUid, userMessage, botReply, imageUrl, timestamp, visionResults = null) {
  const newMessages = [
    {
      role: "user",
      content: userMessage,
      timestamp: timestamp,
      imageUrl: imageUrl || null,
    },
  ];

  // If visionResults is present, add it as a separate message from "vision"
  if (visionResults && visionResults.trim().length > 0) {
    newMessages.push({
      role: "vision",
      content: visionResults,
      timestamp: timestamp,
    });
  }

  // Add bot reply
  newMessages.push({
    role: "bot",
    content: botReply,
    timestamp: timestamp,
  });

  if (chatDoc.exists) {
    await chatRef.update({
      messages: admin.firestore.FieldValue.arrayUnion(...newMessages),
      lastUpdated: timestamp,
    });
  } else {
    await chatRef.set({
      firebaseUid: firebaseUid,
      messages: newMessages,
      createdAt: timestamp,
      lastUpdated: timestamp,
    });
  }
}

/**
 * Create activity record if needed
 */
async function createActivityIfNeeded(activityUpdate, firebaseUid, weatherData) {
  let activityId = null;
  let advisory = null;

  if (
    activityUpdate &&
    activityUpdate.updateActivity &&
    activityUpdate.activityData &&
    typeof activityUpdate.activityData.advisory === "string" &&
    activityUpdate.activityData.advisory.length > 0 &&
    activityUpdate.activityData.advisory.length <= 50
  ) {
    try {
      advisory = activityUpdate.activityData.advisory;
      const activity = new Activity({
        firebaseUid: firebaseUid,
        farmId: null,
        description: activityUpdate.activityData.description,
        weatherSnapshot: weatherData || {},
        advisory: activityUpdate.activityData.advisory,
      });
      activityId = await activity.create();
    } catch (activityError) {
      // No debug log
    }
  } else if (
    activityUpdate &&
    activityUpdate.activityData &&
    typeof activityUpdate.activityData.advisory === "string" &&
    activityUpdate.activityData.advisory.length > 0 &&
    activityUpdate.activityData.advisory.length <= 50
  ) {
    advisory = activityUpdate.activityData.advisory;
  }

  return { activityId, advisory };
}

/**
 * Generate AI response using Gemini
 * Now expects Gemini to return the entire response as a JSON object.
 */
async function generateAIResponse(userMessage, contextMessages, visionResults, weatherData, farmInfo) {
  // Modified prompt: ask Gemini to reply as plain text, not as JSON or code block
  const systemPrompt = `Act as Krishi Sakhi, a helpful AI assistant for farmers. You provide expert advice on:
- Crop cultivation and farming techniques
- Pest and disease identification and treatment
- Soil health and fertilizer recommendations
- Weather-related farming advice
- Market prices and agricultural economics
- Sustainable farming practices
- Equipment and technology recommendations

Be helpful, accurate, and speak in simple language that farmers can understand and reply in the language in which the user has asked the question. If you see images of crops, plants, or farming equipment, analyze them carefully and provide specific advice.
Don't be irritative AI who ask many questions, your primary task is to help as AI then to update actity page.

IMPORTANT:
- Only update the activity log if the user clearly describes that they DID or something HAPPENED on the farm (for example: "I irrigated my field", "I planted paddy today", "I harvested tomatoes", "My crop was damaged by pests", "I bought fertilizer and applied it","I bought some kind of seeds today" etc).
- If the user's message is just planning, thinking, buying, or preparation (for example: "I am thinking about watering", "I bought seeds", "I am planning to spray pesticide"), do NOT update the activity log. Instead, reply with ONLY ONE brief, specific follow-up question to clarify what activity was actually performed or what happened.
- Do not go into detail in the follow-up, just ask ONE question to confirm if an actual activity was done.
- When giving an advisory, make it very short and quick (just a few words, e.g., "Water in morning", "Use NPK 10-26-26", "Spray neem oil", "Harvest at sunrise"). This short advisory should be sent to the user and also saved in the activity log if updateActivity is true.
-Keep the tone friendly, calming, inviting and cheerful
IMPORTANT: 
Respond ONLY with a helpful reply to the user in plain text (no JSON, no code block, no markdown, no extra formatting). 
After your reply, on a new line, write this marker exactly: 
===ACTIVITY===
Then, on the next line, provide a JSON object with the following structure (no markdown, no code block, just plain JSON):

{
  "updateActivity": boolean,
  "activityData": {
    "description": "string with date (if updateActivity is true)",
    "category" : "Land Preparation, Sowing, Irrigtion, Fertilization, etc etc 
  }
}

Set updateActivity to true ONLY if the user has performed or reported a definite farming activity or something has happened on the farm (not just planning, thinking, or buying inputs). If not, set updateActivity to false and ask a follow-up question to clarify.

${farmInfo}

Previous conversation context:
${contextMessages}

Current user message: ${userMessage}
${visionResults ? `\n${visionResults}` : ""}
${weatherData}`;

  const result = await model.generateContent(systemPrompt);
  const response = result.response;
  const fullResponse = response.text();

  // Parse the reply and the activity JSON
  let botReply = "";
  let activityUpdate = null;

  // Split on the marker
  const [replyPart, activityPart] = fullResponse.split("===ACTIVITY===");
  botReply = replyPart ? replyPart.trim() : "";
  if (activityPart) {
    try {
      // Try to find the first JSON object in the activityPart
      const match = activityPart.match(/\{[\s\S]*\}/);
      if (match) {
        activityUpdate = JSON.parse(match[0]);
      }
    } catch (e) {
      activityUpdate = null;
    }
  }

  return { botReply, activityUpdate, rawGemini: null };
}

// =======================
// Controllers
// =======================

/**
 * Main chat controller
 */
export const chatController = async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;
    const { message } = req.body;
    let imagePath = null;

    // Get farm details
    const { latitude, longitude, farmDetails } = await getFarmDetails(firebaseUid);

    if (!firebaseUid) {
      return res.status(400).json({ error: "firebaseUid is required" });
    }

    // Handle image upload if present
    if (req.file) {
      try {
        imagePath = await saveImageToLocal(req.file, firebaseUid);
      } catch (uploadError) {
        return res.status(500).json({ 
          error: "Failed to save image locally", 
          details: uploadError.message 
        });
      }
    }

    if (!message && !imagePath) {
      return res
        .status(400)
        .json({ error: "Either message or image is required" });
    }

    let visionResults = "";
    let userMessage = message || "";
    let weatherData = null;

    // Fetch weather data from /api/services/weather without passing any parameters
    try {
      const weatherResponse = await axios.get(`${req.protocol}://${req.get('host')}/api/services/weather`);
      weatherData = weatherResponse.data;
    } catch (weatherErr) {
      weatherData = null;
    }

    // Analyze image if present
    if (imagePath) {
      visionResults = await analyzeImage(imagePath);
    }

    // Get chat history for context
    const { chatRef, chatDoc, previousMessages } = await getChatHistory(firebaseUid);
    const contextMessages = previousMessages
      .map((msg) => `${msg.role}: ${msg.content}`)
      .join("\n");

    // Add farm details to the prompt if available
    let farmInfo = "";
    if (farmDetails) {
      farmInfo = `
Farmer's Farm Details (JSON):
${JSON.stringify(farmDetails, null, 2)}
`;
    } else {
      farmInfo = "\nNo farm details available for this user.\n";
    }

    // Generate AI response
    const { botReply, activityUpdate } = await generateAIResponse(
      userMessage,
      contextMessages,
      visionResults,
      weatherData,
      farmInfo
    );

    // Save chat messages (now also saves visionResults to chat history)
    const timestamp = new Date().toISOString();
    await saveChatMessages(chatRef, chatDoc, firebaseUid, userMessage, botReply, imagePath, timestamp, visionResults);

    // Create activity if needed
    const { activityId, advisory } = await createActivityIfNeeded(activityUpdate, firebaseUid, weatherData);

    // Compose response object as per new requirement
    let responseObj = {
      success: true,
      timestamp: timestamp,
      visionResults: visionResults || null,
      weatherData: weatherData || null,
      activityCreated: activityId ? true : false,
      activityId: activityId || null,
      advisory: advisory || null,
      imagePath: imagePath || null,
      reply: botReply,
      updateActivity: activityUpdate ? activityUpdate.updateActivity : false,
      activityData: activityUpdate && activityUpdate.activityData
        ? activityUpdate.activityData
        : { description: "", advisory: "" }
    };

    res.json(responseObj);
  } catch (error) {
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};

/**
 * Upload image controller
 */
export const uploadImageController = async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;

    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    try {
      const imagePath = await saveImageToLocal(req.file, firebaseUid);

      res.json({
        success: true,
        imagePath: imagePath,
        message: "Image saved locally"
      });
    } catch (uploadError) {
      res.status(500).json({ 
        error: "Failed to save image locally", 
        details: uploadError.message 
      });
    }
  } catch (error) {
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};

/**
 * Get chat history controller
 */
export const getChatHistoryController = async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;

    if (!firebaseUid) {
      return res.status(400).json({ error: "firebaseUid is required" });
    }

    const chatRef = db.collection("chats").doc(firebaseUid);
    const chatDoc = await chatRef.get();

    if (!chatDoc.exists) {
      return res.json({
        success: true,
        messages: [],
        message: "No chat history found for this user",
      });
    }

    const chatData = chatDoc.data();
    const messages = chatData.messages || [];

    res.json({
      success: true,
      messages: messages,
      totalMessages: messages.length,
      lastUpdated: chatData.lastUpdated,
    });
  } catch (error) {
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};

/**
 * Clear chat history controller
 */
export const clearChatHistoryController = async (req, res) => {
  try {
    const firebaseUid = req.firebaseUid;

    if (!firebaseUid) {
      return res.status(400).json({ error: "firebaseUid is required" });
    }

    const chatRef = db.collection("chats").doc(firebaseUid);
    await chatRef.delete();

    res.json({
      success: true,
      message: "Chat history cleared successfully",
    });
  } catch (error) {
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};
