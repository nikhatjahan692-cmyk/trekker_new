import { db } from "./firebase-config.js";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Add product
export async function addProduct(productData) {
  await addDoc(collection(db, "product"), productData);
}

// Update product
export async function updateProduct(productId, updatedData) {
  const productRef = doc(db, "product", productId);
  await updateDoc(productRef, updatedData);
}

// Delete product
export async function deleteProduct(productId) {
  const productRef = doc(db, "product", productId);
  await deleteDoc(productRef);
}