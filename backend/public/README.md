# Krishi Sakhi Chat Interface

A simple HTML interface for testing the Krishi Sakhi chat API.

## Features

- **Real-time Chat**: Send messages and receive AI responses
- **Image Upload**: Upload images for crop analysis
- **Weather Integration**: Get weather-based farming advice
- **Activity Tracking**: Automatically track farming activities
- **Responsive Design**: Works on desktop and mobile devices

## How to Use

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm start
   ```

2. **Open the Interface**:
   - Navigate to `http://localhost:3000` in your browser
   - The HTML interface will be served automatically

3. **Authentication**:
   - You'll need a valid Firebase token to use the chat
   - Enter your Firebase token in the authentication field

4. **Start Chatting**:
   - Type your farming questions in the text input
   - Upload images by clicking the "📷 Upload Image" button
   - Press Enter or click "Send" to send your message

## Getting a Firebase Token

To get a Firebase token for testing:

1. **Using Firebase Console**:
   - Go to Firebase Console
   - Navigate to Authentication
   - Create a test user or use existing user
   - Get the ID token from the user's details

2. **Using Firebase SDK** (for development):
   ```javascript
   import { getAuth, signInAnonymously } from 'firebase/auth';
   
   const auth = getAuth();
   signInAnonymously(auth).then((userCredential) => {
     const token = userCredential.user.getIdToken();
     console.log('Firebase Token:', token);
   });
   ```

## API Endpoints Used

- `POST /api/chat` - Send messages and images
- `GET /api/chat/history` - Get chat history
- `DELETE /api/chat/history` - Clear chat history

## Features Demonstrated

- **Text Chat**: Ask farming questions
- **Image Analysis**: Upload crop images for analysis
- **Weather Data**: Get location-based weather information
- **Activity Detection**: Automatic farming activity tracking
- **Real-time Responses**: Instant AI responses

## Troubleshooting

- **Authentication Error**: Make sure you have a valid Firebase token
- **Image Upload Error**: Check that the image is under 10MB and is a valid image format
- **Server Error**: Ensure the backend server is running on port 3000
- **CORS Error**: The server is configured to allow all origins for development

## Development Notes

This is a simple HTML interface for testing purposes. For production use, consider:
- Implementing proper error handling
- Adding user authentication flow
- Improving the UI/UX
- Adding more features like chat history management
