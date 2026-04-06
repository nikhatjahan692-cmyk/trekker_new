import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBnLGcpCRwpEUr-HenUXwp3B1ycrrMJ8k0",
  authDomain: "trekker-auth1.firebaseapp.com",
  projectId: "trekker-auth1",
  storageBucket: "trekker-auth1.firebasestorage.app",
  messagingSenderId: "965794947462",
  appId: "1:965794947462:web:9a26a187cf96d197430c07"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testFirebase() {
  try {
    console.log("Testing Firestore connection...");
    const docRef = await addDoc(collection(db, "test_collection"), {
      message: "Test insert from nodejs",
      timestamp: new Date()
    });
    console.log("Document written with ID: ", docRef.id);
    
    const querySnapshot = await getDocs(collection(db, "test_collection"));
    console.log(`Found ${querySnapshot.size} documents in test_collection.`);
  } catch (e) {
    console.error("Error connecting to Firebase:", e.message);
  }
}

testFirebase();
