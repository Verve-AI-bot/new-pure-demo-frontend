// firebaseConfig.ts
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDrxdO50sMf1n8PkfT_7AmfjnQCVcbXJJE",
  authDomain: "alpha-b9b34.firebaseapp.com",
  projectId: "alpha-b9b34",
  storageBucket: "alpha-b9b34.firebasestorage.app",
  messagingSenderId: "577599451683",
  appId: "1:577599451683:web:73ef98102b6b36cde57796",
  measurementId: "G-T0C9YWB7EC"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// firestore.rules
