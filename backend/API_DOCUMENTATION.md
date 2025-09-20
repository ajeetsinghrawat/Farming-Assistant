# Krishi Sakhi Backend API Documentation

## Overview
This document provides comprehensive API documentation for the Krishi Sakhi backend system. The API is built with Node.js, Express, and Firebase, providing endpoints for farmer registration, profile management, activity tracking, chat functionality, and various services.

## Base URL
```
http://localhost:3000
```

## Authentication
Most endpoints require Firebase authentication. Include the Firebase ID token in the Authorization header:
```
Authorization: Bearer <firebase_token>
```

## Content Types
- **JSON**: `application/json`
- **Multipart**: `multipart/form-data` (for file uploads)
- **Text**: `text/plain` (for weather service)

---

## Table of Contents
1. [Registration APIs](#registration-apis)
2. [Profile Management APIs](#profile-management-apis)
3. [Activity Management APIs](#activity-management-apis)
4. [Chat APIs](#chat-apis)
5. [Service APIs](#service-apis)
6. [Error Responses](#error-responses)

---

## Registration APIs

### POST /api/register/farmer
Register a new farmer.

**Authentication**: Not required (for testing)

**Request Body**:
```json
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "address": "string",
  "state": "string",
  "district": "string",
  "pincode": "string"
}
```

**Response**:
```json
{
  "id": "farmer_document_id"
}
```

**Error Response**:
```json
{
  "error": "Error message"
}
```

### POST /api/register/farm
Register a new farm for a farmer.

**Authentication**: Not required (for testing)

**Request Body**:
```json
{
  "name": "string",
  "coordinates": {
    "lat": "number",
    "lng": "number"
  },
  "area": "number",
  "cropType": "string",
  "soilType": "string",
  "irrigationType": "string"
}
```

**Response**:
```json
{
  "id": "farm_document_id"
}
```

---

## Profile Management APIs

### GET /api/profile
Get complete profile information (farmer + farms).

**Authentication**: Required

**Response**:
```json
{
  "farmer": {
    "id": "string",
    "firebaseUid": "string",
    "name": "string",
    "email": "string",
    "phone": "string",
    "address": "string",
    "state": "string",
    "district": "string",
    "pincode": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  },
  "farms": [
    {
      "id": "string",
      "farmerFirebaseUid": "string",
      "name": "string",
      "coordinates": {
        "lat": "number",
        "lng": "number"
      },
      "area": "number",
      "cropType": "string",
      "soilType": "string",
      "irrigationType": "string",
      "createdAt": "timestamp",
      "updatedAt": "timestamp"
    }
  ]
}
```

### GET /api/profile/farmer
Get farmer details only.

**Authentication**: Required

**Response**:
```json
{
  "id": "string",
  "firebaseUid": "string",
  "name": "string",
  "email": "string",
  "phone": "string",
  "address": "string",
  "state": "string",
  "district": "string",
  "pincode": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### PUT /api/profile/farmer
Update farmer details.

**Authentication**: Required

**Request Body**:
```json
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "address": "string",
  "state": "string",
  "district": "string",
  "pincode": "string"
}
```

**Response**:
```json
{
  "success": true
}
```

### DELETE /api/profile/farmer
Delete farmer account.

**Authentication**: Required

**Response**:
```json
{
  "success": true
}
```

### GET /api/profile/farm
Get all farms for the authenticated user.

**Authentication**: Required

**Response**:
```json
[
  {
    "id": "string",
    "farmerFirebaseUid": "string",
    "name": "string",
    "coordinates": {
      "lat": "number",
      "lng": "number"
    },
    "area": "number",
    "cropType": "string",
    "soilType": "string",
    "irrigationType": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
]
```

### GET /api/profile/farm/id/:farmId
Get a specific farm by ID.

**Authentication**: Required

**Parameters**:
- `farmId` (string): Farm document ID

**Response**:
```json
{
  "id": "string",
  "farmerFirebaseUid": "string",
  "name": "string",
  "coordinates": {
    "lat": "number",
    "lng": "number"
  },
  "area": "number",
  "cropType": "string",
  "soilType": "string",
  "irrigationType": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### PUT /api/profile/farm/:farmId
Update a specific farm.

**Authentication**: Required

**Parameters**:
- `farmId` (string): Farm document ID

**Request Body**:
```json
{
  "name": "string",
  "coordinates": {
    "lat": "number",
    "lng": "number"
  },
  "area": "number",
  "cropType": "string",
  "soilType": "string",
  "irrigationType": "string"
}
```

**Response**:
```json
{
  "success": true
}
```

### DELETE /api/profile/farm/:farmId
Delete a specific farm.

**Authentication**: Required

**Parameters**:
- `farmId` (string): Farm document ID

**Response**:
```json
{
  "success": true
}
```

---

## Activity Management APIs

### POST /api/activity
Create a new activity.

**Authentication**: Required

**Request Body**:
```json
{
  "farmId": "string",
  "description": "string",
  "weatherSnapshot": {},
  "advisory": "string"
}
```

**Response**:
```json
{
  "id": "activity_document_id"
}
```

### GET /api/activity/farmer/:firebaseUid
Get all activities for a specific farmer.

**Authentication**: Required

**Parameters**:
- `firebaseUid` (string): Firebase UID of the farmer

**Response**:
```json
[
  {
    "id": "string",
    "firebaseUid": "string",
    "farmId": "string",
    "description": "string",
    "weatherSnapshot": {},
    "advisory": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
]
```

### GET /api/activity/farm/:farmId
Get all activities for a specific farm.

**Authentication**: Required

**Parameters**:
- `farmId` (string): Farm document ID

**Response**:
```json
[
  {
    "id": "string",
    "firebaseUid": "string",
    "farmId": "string",
    "description": "string",
    "weatherSnapshot": {},
    "advisory": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
]
```

### GET /api/activity/:activityId
Get a specific activity by ID.

**Authentication**: Required

**Parameters**:
- `activityId` (string): Activity document ID

**Response**:
```json
{
  "id": "string",
  "firebaseUid": "string",
  "farmId": "string",
  "description": "string",
  "weatherSnapshot": {},
  "advisory": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### PUT /api/activity/:activityId
Update a specific activity.

**Authentication**: Required

**Parameters**:
- `activityId` (string): Activity document ID

**Request Body**:
```json
{
  "description": "string",
  "weatherSnapshot": {},
  "advisory": "string"
}
```

**Response**:
```json
{
  "success": true
}
```

### DELETE /api/activity/:activityId
Delete a specific activity.

**Authentication**: Required

**Parameters**:
- `activityId` (string): Activity document ID

**Response**:
```json
{
  "success": true
}
```

---

## Chat APIs

### POST /api/chat
Send a message to the AI chatbot with optional image upload.

**Authentication**: Required

**Content-Type**: `multipart/form-data`

**Request Body**:
- `message` (string, optional): Text message
- `image` (file, optional): Image file (max 10MB)

**Response**:
```json
{
  "success": true,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "visionResults": "Image analysis results (if image provided)",
  "weatherData": "Weather information (if available)",
  "activityCreated": true,
  "activityId": "activity_document_id",
  "advisory": "Short advisory message",
  "imagePath": "/path/to/uploaded/image.jpg",
  "reply": "AI response message",
  "updateActivity": true,
  "activityData": {
    "description": "Activity description with date",
    "advisory": "Short advisory phrase"
  }
}
```

### POST /api/chat/upload-image
Upload an image only and get the file path.

**Authentication**: Required

**Content-Type**: `multipart/form-data`

**Request Body**:
- `image` (file, required): Image file (max 10MB)

**Response**:
```json
{
  "success": true,
  "imagePath": "/path/to/uploaded/image.jpg",
  "message": "Image saved locally"
}
```

### GET /api/chat/history
Get chat history for the authenticated user.

**Authentication**: Required

**Response**:
```json
{
  "success": true,
  "messages": [
    {
      "role": "user|bot|vision",
      "content": "message content",
      "timestamp": "2024-01-01T00:00:00.000Z",
      "imageUrl": "image URL (if applicable)"
    }
  ],
  "totalMessages": 10,
  "lastUpdated": "2024-01-01T00:00:00.000Z"
}
```

### DELETE /api/chat/history
Clear chat history for the authenticated user.

**Authentication**: Required

**Response**:
```json
{
  "success": true,
  "message": "Chat history cleared successfully"
}
```

---

## Service APIs

### GET /api/services/weather
Get weather information for the user's farm location.

**Authentication**: Required

**Response** (Content-Type: `text/plain`):
```
Weather for City Name (lat, lon):
- Condition: Clear (clear sky)
- Temperature: 25°C (feels like 27°C)
- Min/Max: 20°C / 30°C
- Humidity: 65%
- Pressure: 1013 hPa
- Wind: 3.2 m/s at 180°
- Cloudiness: 10%
- Visibility: 10000 meters
- Country: IN
```

### GET /api/services/news
Get agricultural news from NewsAPI.

**Authentication**: Not required

**Response**:
```json
{
  "status": "ok",
  "totalResults": 100,
  "articles": [
    {
      "source": {
        "id": "string",
        "name": "string"
      },
      "author": "string",
      "title": "string",
      "description": "string",
      "url": "string",
      "urlToImage": "string",
      "publishedAt": "2024-01-01T00:00:00Z",
      "content": "string"
    }
  ]
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Error message describing the issue"
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "details": "Detailed error message"
}
```

---

## File Upload Specifications

### Supported Image Formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

### File Size Limits
- Maximum file size: 10MB
- Images are saved locally in the `uploads/{firebaseUid}/` directory

### Image Processing
- Images are analyzed using Google Cloud Vision API
- Analysis includes label detection and text recognition
- Results are stored in chat history

---

## Rate Limiting
Currently no rate limiting is implemented. Consider implementing rate limiting for production use.

---

## Environment Variables Required

```env
GEMINI_API_KEY=your_gemini_api_key_here
OPENWEATHER_API_KEY=your_openweather_api_key_here
FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket.appspot.com
PORT=3000
```

---

## Testing the API

### Using cURL

**Test Chat with Image**:
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Authorization: Bearer <firebase_token>" \
  -F "message=My tomato plants look sick" \
  -F "image=@/path/to/image.jpg"
```

**Test Weather Service**:
```bash
curl -H "Authorization: Bearer <firebase_token>" \
  http://localhost:3000/api/services/weather
```

**Test Profile Creation**:
```bash
curl -X POST http://localhost:3000/api/register/farmer \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "address": "123 Farm Street",
    "state": "California",
    "district": "Fresno",
    "pincode": "93701"
  }'
```

---

## Notes

1. **Firebase Authentication**: Most endpoints require a valid Firebase ID token in the Authorization header.

2. **Image Storage**: Images are stored locally in the `uploads/` directory, organized by user ID.

3. **Weather Service**: The weather service uses OpenWeatherMap API and requires valid coordinates in the user's farm profile.

4. **AI Integration**: The chat system uses Google's Gemini AI for generating responses and Google Cloud Vision for image analysis.

5. **Activity Tracking**: The system automatically detects farming activities from chat messages and creates activity records.

6. **Error Handling**: All endpoints include proper error handling with descriptive error messages.

7. **Data Validation**: Input validation is performed on all endpoints to ensure data integrity.

---

## Support

For API support or questions, please refer to the project documentation or contact the development team.
