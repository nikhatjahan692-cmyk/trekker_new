import { auth, db } from "./firebase-config.js";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { doc, getDoc, setDoc, onSnapshot, collection } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Save user to Firestore with Role
export async function saveUserToFirestore(user, nameStr) {
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const role = (user.email === "admin123@gmail.com") ? "admin" : "customer";
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      name: nameStr || user.displayName || "User",
      role: role,
      createdAt: new Date()
    });
    return role;
  }
  return userSnap.data().role;
}

// Get User Role
export async function getUserRole(uid) {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    return userSnap.data().role;
  }
  return null;
}

// Fetch Customers specific logic
export function fetchCustomersRealtime(callback) {
  return onSnapshot(collection(db, "users"), (snapshot) => {
    const customers = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.role === "customer") {
        customers.push(data);
      }
    });
    callback(customers);
  });
}
