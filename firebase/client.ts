import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from 'firebase/auth' ;
import { getFirestore  } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: "AIzaSyC5qTlw-wF7yq6zlyHZLDYNBGGhdYbtBiU",
  authDomain: "ai-mock-interview-app-21744.firebaseapp.com",
  projectId: "ai-mock-interview-app-21744",
  storageBucket: "ai-mock-interview-app-21744.firebasestorage.app",
  messagingSenderId: "1065704715667",
  appId: "1:1065704715667:web:f4c93b81b1bd956e57a466",
  measurementId: "G-CNN52XC06X"
};

// Initialize Firebase
const app = !getApps.length ? initializeApp(firebaseConfig) : getApp() ;
export const auth = getAuth(app) ;
export const db = getFirestore(app) 