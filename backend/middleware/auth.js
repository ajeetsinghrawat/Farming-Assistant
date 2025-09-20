import admin from 'firebase-admin';

// Firebase Auth Middleware renamed to verifyToken
const verifyToken = async (req, res, next) => {
  try {
    // // Get the token from the Authorization header
    // const authHeader = req.headers.authorization;
    // if (!authHeader || !authHeader.startsWith('Bearer ')) {
    //   return res.status(401).json({ error: 'No token provided' });
    // }
    // const idToken = authHeader.split('Bearer ')[1];

    // // Verify the token with Firebase Admin SDK
    // const decodedToken = await admin.auth().verifyIdToken(idToken);
    // req.firebaseUid = decodedToken.uid;
    req.firebaseUid = "abcd";
    // req.firebaseUser = decodedToken;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export default verifyToken;
