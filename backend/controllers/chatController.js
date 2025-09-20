import db from "../firebase.js";
import { ImageAnnotatorClient } from "@google-cloud/vision";
import { GoogleGenerativeAI } from "@google/generative-ai";
import admin from "firebase-admin";
import axios from "axios";
import { Activity } from "../models/activityModel.js";
import fs from "fs";
import path from "path";

// Initialize Google Cloud Vision client
const visionClient = new ImageAnnotatorClient({
  keyFilename: "./serviceAccountKey.json",
});

// Initialize Gemini AI
const apikey = "AIzaSyD89yi2pWucxZC42mjEA2AhJJWuJTLeAsU";
console.log(apikey);
const genAI = new GoogleGenerativeAI(apikey);

const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Open-Meteo API configuration (no API key required)
const OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast";

/**
 * Map Open-Meteo weather codes to human-readable descriptions
 */
function weatherCodeToDescription(code) {
  const map = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };
  return map[code] || "Unknown";
}

/**
 * Fetch weather data for given coordinates using Open-Meteo
 */
async function fetchWeatherData(latitude, longitude) {
  try {
    const response = await axios.get(OPEN_METEO_BASE_URL, {
      params: {
        latitude: latitude,
        longitude: longitude,
        current_weather: true,
      },
    });

    const data = response.data;
    const current = data.current_weather || {};
    const nowIndex =
      data.hourly && data.hourly.time
        ? data.hourly.time.findIndex((t) => t === current.time)
        : -1;

    const getHourly = (field) =>
      nowIndex !== -1 && data.hourly && data.hourly[field]
        ? data.hourly[field][nowIndex]
        : null;

    return {
      temperature: current.temperature ?? getHourly("temperature_2m"),
      feelsLike: getHourly("apparent_temperature"),
      humidity: getHourly("relative_humidity_2m"),
      pressure: getHourly("pressure_msl"),
      description:
        current.weathercode !== undefined
          ? weatherCodeToDescription(current.weathercode)
          : "N/A",
      windSpeed: current.windspeed,
      windDirection: current.winddirection,
      visibility: getHourly("visibility"),
      cloudiness: getHourly("cloudcover"),
      timestamp: current.time || new Date().toISOString(),
    };
  } catch (error) {
    console.error(
      "Error fetching weather data from Open-Meteo:",
      error.message
    );
    return null;
  }
}

/**
 * Save image to local upload folder and return local file path
 */
async function saveImageToLocal(file, firebaseUid) {
  try {
    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), "uploads", firebaseUid);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadDir, fileName);

    // Save the file buffer to disk
    await fs.promises.writeFile(filePath, file.buffer);

    // Return the local file path (absolute)
    return filePath;
  } catch (error) {
    console.error('Error saving image to local upload folder:', error);
    throw error;
  }
}

/**
 * Analyze image using Google Cloud Vision API
 */
async function analyzeImage(imagePathOrUrl) {
  try {
    // If the path is local, use the file path, else use the URL
    let input;
    if (fs.existsSync(imagePathOrUrl)) {
      input = { image: { content: fs.readFileSync(imagePathOrUrl) } };
    } else {
      input = imagePathOrUrl;
    }
    const [labelResult] = await visionClient.labelDetection(input);
    const [textResult] = await visionClient.textDetection(input);
    const labels = labelResult.labelAnnotations || [];
    const texts = textResult.textAnnotations || [];
    const labelDescriptions = labels
      .map((label) => label.description)
      .join(", ");
    const detectedText = texts.map((text) => text.description).join(" ");

    return `Image Analysis:
- Detected objects/labels: ${labelDescriptions}
- Detected text: ${detectedText}`;
  } catch (visionError) {
    console.error("Vision API error:", visionError);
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
    console.error("Error fetching farm coordinates:", farmErr);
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
 * Generate AI response using Gemini
 */
async function generateAIResponse(userMessage, contextMessages, visionResults, weatherInfo, farmInfo) {
  const systemPrompt = `You are Krishi Sakhi, a helpful AI assistant for farmers. You provide expert advice on:
- Crop cultivation and farming techniques
- Pest and disease identification and treatment
- Soil health and fertilizer recommendations
- Weather-related farming advice
- Market prices and agricultural economics
- Sustainable farming practices
- Equipment and technology recommendations

Be helpful, accurate, and speak in simple language that farmers can understand. If you see images of crops, plants, or farming equipment, analyze them carefully and provide specific advice.

IMPORTANT:
- If the user message is open-ended about an activity (for example, "I bought seeds today", "I am thinking to water my field", "I am planning to spray pesticide"), DO NOT update the activity log. Instead, ask a short, clear follow-up question to get a definite answer about the activity (e.g., "Which crop did you buy seeds for?" or "Did you actually water your field today?").
- Only when the user gives a definite answer about performing a farming activity (like "I sowed paddy seeds today", "I watered my wheat field", "I sprayed pesticide on my tomato plants"), then set updateActivity to true and update the activity log.
- When giving an advisory, make it very short and quick (just a few words, e.g., "Water in morning", "Use NPK 10-26-26", "Spray neem oil", "Harvest at sunrise"). This short advisory should be sent to the user and also saved in the activity log if updateActivity is true.

At the end of your response, you MUST include a JSON object with the following structure:
{
  "updateActivity": boolean,
  "activityData": {
    "description": "string (if updateActivity is true)",
    "advisory": "string (if updateActivity is true, must be a short phrase of a few words only)"
  }
}

Set updateActivity to true ONLY if the user has performed a definite farming activity with just minimal information having just one subject in enough and if you are unsure to update activity or not just ask a question should i update activity log with given info.   (not just planning or thinking or buying inputs).

${farmInfo}

Previous conversation context:
${contextMessages}

Current user message: ${userMessage}
${visionResults ? `\n${visionResults}` : ""}
${weatherInfo}`;

  const result = await model.generateContent(systemPrompt);
  const response = result.response;
  const fullResponse = response.text();

  // Extract JSON data from the response
  let botReply = fullResponse;
  let activityUpdate = null;

  try {
    // Look for JSON object at the end of the response
    const jsonMatch = fullResponse.match(
      /\{[\s\S]*"updateActivity"[\s\S]*\}/
    );
    if (jsonMatch) {
      const jsonStr = jsonMatch[0];
      activityUpdate = JSON.parse(jsonStr);
      botReply = fullResponse.replace(jsonStr, "").trim();
    }
  } catch (error) {
    console.error("Error parsing activity JSON from response:", error);
  }

  return { botReply, activityUpdate };
}

/**
 * Save chat messages to Firebase
 */
async function saveChatMessages(chatRef, chatDoc, firebaseUid, userMessage, botReply, imageUrl, timestamp) {
  const newMessages = [
    {
      role: "user",
      content: userMessage,
      timestamp: timestamp,
      imageUrl: imageUrl || null,
    },
    {
      role: "bot",
      content: botReply,
      timestamp: timestamp,
    },
  ];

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
      console.error("Error creating activity:", activityError);
    }
  } else if (
    activityUpdate &&
    activityUpdate.activityData &&
    typeof activityUpdate.activityData.advisory === "string" &&
    activityUpdate.activityData.advisory.length > 0 &&
    activityUpdate.activityData.advisory.length <= 50
  ) {
    // If advisory is present but updateActivity is not true, still return advisory to frontend
    advisory = activityUpdate.activityData.advisory;
  }

  return { activityId, advisory };
}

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
        console.log('Saving image to local upload folder...');
        imagePath = await saveImageToLocal(req.file, firebaseUid);
        console.log('Image saved locally:', imagePath);
      } catch (uploadError) {
        console.error('Error saving image locally:', uploadError);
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

    // Fetch weather data if coordinates are available
    if (latitude && longitude) {
      weatherData = await fetchWeatherData(latitude, longitude);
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

    // Format weather data for the prompt
    const weatherInfo = weatherData
      ? `
Current Weather Data:
- Temperature: ${weatherData.temperature}°C${
          weatherData.feelsLike
            ? ` (feels like ${weatherData.feelsLike}°C)`
            : ""
        }
- Humidity: ${
          weatherData.humidity !== undefined && weatherData.humidity !== null
            ? weatherData.humidity + "%"
            : "N/A"
        }
- Pressure: ${
          weatherData.pressure !== undefined && weatherData.pressure !== null
            ? weatherData.pressure + " hPa"
            : "N/A"
        }
- Weather: ${weatherData.description}
- Wind: ${
          weatherData.windSpeed !== undefined && weatherData.windSpeed !== null
            ? weatherData.windSpeed + " m/s"
            : "N/A"
        }${
          weatherData.windDirection !== undefined &&
          weatherData.windDirection !== null
            ? ` (${weatherData.windDirection}°)`
            : ""
        }
- Visibility: ${
          weatherData.visibility !== undefined &&
          weatherData.visibility !== null
            ? weatherData.visibility + " meters"
            : "N/A"
        }
- Cloudiness: ${
          weatherData.cloudiness !== undefined &&
          weatherData.cloudiness !== null
            ? weatherData.cloudiness + "%"
            : "N/A"
        }
- Timestamp: ${weatherData.timestamp}
`
      : "";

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
      weatherInfo,
      farmInfo
    );

    // Save chat messages
    const timestamp = new Date().toISOString();
    await saveChatMessages(chatRef, chatDoc, firebaseUid, userMessage, botReply, imagePath, timestamp);

    // Create activity if needed
    const { activityId, advisory } = await createActivityIfNeeded(activityUpdate, firebaseUid, weatherData);

    // Return response
    res.json({
      success: true,
      message: botReply,
      timestamp: timestamp,
      visionResults: visionResults || null,
      weatherData: weatherData || null,
      activityCreated: activityId ? true : false,
      activityId: activityId || null,
      advisory: advisory || null,
      imagePath: imagePath || null,
    });
  } catch (error) {
    console.error("Error in chat controller:", error);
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
      console.log('Saving image to local upload folder...');
      const imagePath = await saveImageToLocal(req.file, firebaseUid);
      console.log('Image saved locally:', imagePath);

      res.json({
        success: true,
        imagePath: imagePath,
        message: "Image saved locally"
      });
    } catch (uploadError) {
      console.error('Error saving image locally:', uploadError);
      res.status(500).json({ 
        error: "Failed to save image locally", 
        details: uploadError.message 
      });
    }
  } catch (error) {
    console.error("Error in upload-image controller:", error);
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
    console.error("Error fetching chat history:", error);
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
    console.error("Error clearing chat history:", error);
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};
