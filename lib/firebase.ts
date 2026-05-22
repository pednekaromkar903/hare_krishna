import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit
} from "firebase/firestore";
import { getAuth, signInAnonymously, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

import { Firestore } from "firebase/firestore";
import { Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if all essential keys are provided
const isFirebaseConfigValid = 
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY && 
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

let app;
let db: Firestore | null = null;
let auth: Auth | null = null;
let isRealFirebase = false;

if (isFirebaseConfigValid) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    auth = getAuth(app);
    isRealFirebase = true;
    console.log("🔥 Real Firebase successfully initialized.");
  } catch (error) {
    console.error("❌ Failed to initialize Real Firebase, using local simulation mode:", error);
  }
} else {
  console.log("ℹ️ No Firebase keys provided in .env.local. Running in Simulation/Local Mode.");
}

export { 
  app, 
  db, 
  auth, 
  isRealFirebase,
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  signInAnonymously,
  GoogleAuthProvider,
  signInWithPopup
};
