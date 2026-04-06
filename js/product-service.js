import { db } from "./firebase-config.js";
import {
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

export function fetchProductsRealtime(callback) {
  return onSnapshot(collection(db, "product"), (snapshot) => {
    const products = [];

    snapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });

    callback(products);
  });
}