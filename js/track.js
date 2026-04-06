import { db } from "./firebase-config.js";
import { doc, onSnapshot } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const trackOrderId = document.getElementById("trackOrderId");
  const trackEmail = document.getElementById("trackEmail");
  const trackBtn = document.getElementById("trackBtn");
  const statusBox = document.getElementById("statusBox");
  const trackResultTitle = document.getElementById("trackResultTitle");

  // Steps
  const stepPlaced = document.getElementById("stepPlaced");
  const stepPacked = document.getElementById("stepPacked");
  const stepShipped = document.getElementById("stepShipped");
  const stepOut = document.getElementById("stepOut");
  const stepDelivered = document.getElementById("stepDelivered");

  let unsubscribe = null;

  // Pre-fill from hash if navigating from Account dashboard
  if (window.location.hash) {
    const hashId = window.location.hash.substring(1);
    if (hashId) {
      trackOrderId.value = hashId;
      trackEmail.placeholder = "(Optional when tracking from account)";
      trackOrder(hashId, null);
    }
  }

  trackBtn.addEventListener("click", () => {
    const oId = trackOrderId.value.trim();
    const email = trackEmail.value.trim();
    if (!oId) return alert("Please enter an Order ID.");
    trackOrder(oId, email);
  });

  function trackOrder(orderId, email) {
    if (unsubscribe) unsubscribe(); // Cancel previous listeners

    statusBox.style.display = "none";
    trackBtn.textContent = "Searching...";

    const docRef = doc(db, "orders", orderId);
    unsubscribe = onSnapshot(docRef, (docSnap) => {
      trackBtn.textContent = "Track Order";
      if (!docSnap.exists()) {
        alert("Order not found. Please check your Order ID.");
        return;
      }

      const data = docSnap.data();

      // Basic email validation if an email was typed
      if (email && data.customer.email !== email) {
        alert("Order found, but the email address doesn't match our records.");
        return;
      }

      // Show result
      statusBox.style.display = "block";
      trackResultTitle.textContent = `Tracking Order #${orderId.slice(0,8).toUpperCase()}`;

      // Reset UI
      [stepPlaced, stepPacked, stepShipped, stepOut, stepDelivered].forEach(s => s.classList.remove("active"));

      // Set active based on enum (Pending, Shipped, Delivered)
      stepPlaced.classList.add("active");
      
      const status = data.status || "Pending";
      document.getElementById("trackResultStatus").textContent = "Current Status: " + status;
      
      const timelineContainer = document.getElementById("timelineContainer");

      if (status === "Pending") {
        timelineContainer.setAttribute("data-progress", "0");
      } else if (status === "Shipped" || status === "shipped") {
        stepPacked.classList.add("active");
        stepShipped.classList.add("active");
        timelineContainer.setAttribute("data-progress", "50");
      } else if (status === "Delivered" || status === "delivered") {
        stepPacked.classList.add("active");
        stepShipped.classList.add("active");
        stepOut.classList.add("active");
        stepDelivered.classList.add("active");
        timelineContainer.setAttribute("data-progress", "100");
      }
    }, (error) => {
      alert("Error tracking order: " + error.message);
      trackBtn.textContent = "Track Order";
    });
  }
});
