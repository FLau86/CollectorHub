import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCWv85iWS5X133carAo71ijmsMSrp0fKGI",
  authDomain: "collectorhub-91551.firebaseapp.com",
  projectId: "collectorhub-91551",
  storageBucket: "collectorhub-91551.firebasestorage.app",
  messagingSenderId: "483423300257",
  appId: "1:483423300257:web:5f812fb72b2ce5fcb4dee0"
};

// Initialize Firebase safely
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
