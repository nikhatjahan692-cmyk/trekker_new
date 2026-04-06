import { db } from "./firebase-config.js";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Create Order
export async function createOrder(cartItems, totalAmount, customerInfo) {
  try {
    const docRef = await addDoc(collection(db, "orders"), {
      items: cartItems,
      totalAmount: totalAmount,
      customer: customerInfo,
      status: "Pending", // Default status
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (e) {
    console.error("Error creating order: ", e);
    throw e;
  }
}

// Fetch Real-Time Orders
export function fetchOrdersRealtime(callback) {
  return onSnapshot(collection(db, "orders"), (snapshot) => {
    const orders = [];
    snapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      });
    });
    callback(orders);
  });
}

// Fetch Real-Time Orders for Specific Customer
export function fetchCustomerOrdersRealtime(uid, callback) {
  return onSnapshot(collection(db, "orders"), (snapshot) => {
    const orders = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      // Filter by customer.uid if matches
      if (data.customer && data.customer.uid === uid) {
        orders.push({
          id: doc.id,
          ...data
        });
      }
    });
    callback(orders);
  });
}

// Update Order Status
export async function updateOrderStatus(orderId, newStatus) {
  try {
    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, {
      status: newStatus
    });
  } catch (e) {
    console.error("Error updating order status: ", e);
    throw e;
  }
}
