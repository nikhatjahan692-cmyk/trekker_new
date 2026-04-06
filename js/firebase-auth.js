import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBnLGcpCRwpEUr-HenUXwp3B1ycrrMJ8k0",
  authDomain: "trekker-auth1.firebaseapp.com",
  projectId: "trekker-auth1",
  storageBucket: "trekker-auth1.firebasestorage.app",
  messagingSenderId: "965794947462",
  appId: "1:965794947462:web:9a26a187cf96d197430c07"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth setup
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Global function for HTML button
window.googleLogin = async function () {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    alert("Welcome " + user.displayName);
    console.log(user);
  } catch (error) {
    console.error("Google login error:", error);
  }
};