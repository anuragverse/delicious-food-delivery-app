import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "delicious-24daa.firebaseapp.com",
  projectId: "delicious-24daa",
  storageBucket: "delicious-24daa.firebasestorage.app",
  messagingSenderId: "481722292325",
  appId: "1:481722292325:web:b646ae338c07f0f9860e8c",
  measurementId: "G-42YLXPPTSR"
};

let app = null
let auth = null

if (firebaseConfig.apiKey) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app)
  } catch (error) {
    console.warn("Firebase init failed:", error.message)
  }
}

export const isGoogleAuthAvailable = () => Boolean(auth)

export {app,auth}