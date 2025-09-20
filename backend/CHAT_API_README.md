# Krishi Sakhi Chat API

A Node.js + Express backend with a chatbot for farmers that integrates Google Cloud Vision API and Gemini AI.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env`:
```
GEMINI_API_KEY=your_gemini_api_key_here
FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket.appspot.com
PORT=5000
```

3. Ensure `serviceAccountKey.json` is in the backend directory with Vision API and Storage permissions.

4. Get API keys:
   - **Gemini AI**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - **Firebase Storage**: Configure in Firebase Console

## API Endpoints

### POST /api/chat
Send a message to the chatbot (text or image file).

**Content-Type:** `multipart/form-data`

**Request Body:**
- `message`: string (optional if image provided)
- `image`: file (optional - image file for analysis)

**Note:** Images are automatically uploaded to Firebase Storage and analyzed.

**Response:**
```json
{
  "success": true,
  "message": "Bot's response text",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "visionResults": "Image analysis results (if image provided)",
  "weatherData": {
    "temperature": 25.5,
    "feelsLike": 27.2,
    "humidity": 65,
    "pressure": 1013,
    "description": "clear sky",
    "windSpeed": 3.2,
    "windDirection": 180,
    "visibility": 10000,
    "cloudiness": 0,
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "activityCreated": true,
  "activityId": "activity_document_id",
  "advisory": "Water in morning"
}
```

### POST /api/chat/upload-image
Upload image only and get the URL.

**Content-Type:** `multipart/form-data`

**Request Body:**
- `image`: file (required - image file to upload)

**Response:**
```json
{
  "success": true,
  "imageUrl": "https://storage.googleapis.com/bucket/path/to/image.jpg",
  "message": "Image uploaded successfully"
}
```

### GET /api/chat/history
Get all chat history for the authenticated user.

**Headers:**
```
Authorization: Bearer <firebase_token>
```

**Response:**
```json
{
  "success": true,
  "messages": [
    {
      "role": "user|bot",
      "content": "message content",
      "timestamp": "2024-01-01T00:00:00.000Z",
      "imageUrl": "image URL (if applicable)"
    }
  ],
  "totalMessages": 10,
  "lastUpdated": "2024-01-01T00:00:00.000Z"
}
```

### DELETE /api/chat
Clear chat history for the authenticated user.

**Headers:**
```
Authorization: Bearer <firebase_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Chat history cleared successfully"
}
```

## Features

- **Text Chat**: Send text messages to get farming advice
- **Image Upload & Analysis**: Upload image files directly for crop, pest, disease analysis
- **Firebase Storage**: Images are stored securely in Firebase Storage
- **Weather Integration**: Get real-time weather data based on farm coordinates
- **Activity Detection**: Automatically detects farming activities and creates activity records
- **Context Awareness**: Uses last 5 messages as context for better responses
- **Firebase Storage**: All chat history, activities, and images are stored in Firebase
- **Google Cloud Vision**: Analyzes uploaded images for labels and text
- **Gemini AI**: Generates intelligent responses using gemini-2.0-flash
- **Authentication**: Secure endpoints with Firebase authentication

## Usage Examples

### Text Message with Weather Data
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Authorization: Bearer <firebase_token>" \
  -F "message=My tomato plants have yellow leaves, what should I do?"
```

### Image Upload with Analysis
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Authorization: Bearer <firebase_token>" \
  -F "message=I planted these seeds today, how do they look?" \
  -F "image=@/path/to/plant-image.jpg"
```

### Upload Image Only
```bash
curl -X POST http://localhost:3000/api/chat/upload-image \
  -H "Authorization: Bearer <firebase_token>" \
  -F "image=@/path/to/image.jpg"
```

### Get Chat History
```bash
curl -H "Authorization: Bearer <firebase_token>" \
  http://localhost:3000/api/chat/history
```

### Activity Detection Examples
The chatbot will automatically detect and create activity records for messages like:
- "I planted tomato seeds today"
- "I watered my crops this morning"
- "I applied fertilizer to the field"
- "I harvested the wheat crop"
- "I sprayed pesticide on the plants"
