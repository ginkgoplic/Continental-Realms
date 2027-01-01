import { getApp, getApps, initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAhj1L0GvC8OleF5GgkCNM-fk8rEJ8EjmM",
  authDomain: "first-countries.firebaseapp.com",
  projectId: "first-countries",
  storageBucket: "first-countries.firebasestorage.app",
  messagingSenderId: "385377439328",
  appId: "1:385377439328:web:fd2ca2c56433c131387d05"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const OWNER_EMAIL = 'david.danos@gmail.com';

