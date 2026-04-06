import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBnLGcpCRwpEUr-HenUXwp3B1ycrrMJ8k0",
  authDomain: "trekker-auth1.firebaseapp.com",
  projectId: "trekker-auth1",
  storageBucket: "trekker-auth1.firebasestorage.app",
  messagingSenderId: "965794947462",
  appId: "1:965794947462:web:9a26a187cf96d197430c07"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);