// Firebase Integration Configuration
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAs_MTzdeAAcWrjYxMcD2pdZ9hrXRH6rEc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "roboverse-ai.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "roboverse-ai",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "roboverse-ai.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "226223027073",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:226223027073:web:084324eda9fd4c7c4fae80",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-N036QEXNP6"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export Authentication & Firestore instances
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
