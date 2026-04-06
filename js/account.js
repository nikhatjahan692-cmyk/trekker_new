import { auth } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { fetchCustomerOrdersRealtime } from "./order-service.js";

document.addEventListener("DOMContentLoaded", () => {
  const profileEmail = document.getElementById("profileEmail");
  const ordersTableBody = document.getElementById("ordersTableBody");

  // Wait for Auth State
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    profileEmail.textContent = user.email;

    // Fetch Orders Real-time
    fetchCustomerOrdersRealtime(user.uid, (orders) => {
      ordersTableBody.innerHTML = "";

      if (orders.length === 0) {
        ordersTableBody.innerHTML = `
          <tr>
            <td colspan="5" style="text-align:center; padding:30px; color:#94a3b8;">
              You have no past orders.
            </td>
          </tr>
        `;
        return;
      }

      // Sort by newest first
      const sortedOrders = orders.sort((a,b) => {
        let tA = a.createdAt ? a.createdAt.seconds : 0;
        let tB = b.createdAt ? b.createdAt.seconds : 0;
        return tB - tA;
      });

      sortedOrders.forEach(order => {
        const tr = document.createElement("tr");

        // Format Date
        const dateStr = order.createdAt 
          ? new Date(order.createdAt.seconds * 1000).toLocaleDateString()
          : "Processing...";

        // Format Items list
        const itemsList = (order.items || []).map(item => `<div>${item.qty}x ${item.name}</div>`).join("");

        // Format Status Badge
        let badgeClass = "pending";
        if (order.status === "Shipped") badgeClass = "shipped";
        else if (order.status === "Delivered") badgeClass = "delivered";

        tr.innerHTML = `
          <td style="font-family:monospace; font-size:12px;">#${order.id.slice(0, 8).toUpperCase()}</td>
          <td style="font-size:14px; color:#475569;">${dateStr}</td>
          <td style="font-size:14px;">${itemsList}</td>
          <td style="font-weight:500;">Rs. ${order.totalAmount}</td>
          <td>
            <span class="badge ${badgeClass}" style="margin-bottom: 5px; display:inline-block;">${order.status}</span><br>
            <a href="track.html#${order.id}" style="font-size:12px; color:black; text-decoration:underline;">Track Order</a>
          </td>
        `;

        ordersTableBody.appendChild(tr);
      });
    });
  });
});
