// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDP2V376md7l-UuBIzjl0MXBaznf3oIAbE",
  authDomain: "crochet-translator.firebaseapp.com",
  projectId: "crochet-translator",
  storageBucket: "crochet-translator.firebasestorage.app",
  messagingSenderId: "374424927640",
  appId: "1:374424927640:web:3fe20ca55303988f3e3fed",
  measurementId: "G-XWQSHL7FBH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);