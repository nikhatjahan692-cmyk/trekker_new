import { auth } from "./firebase-config.js";
import { signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getUserRole, fetchCustomersRealtime } from "./auth-service.js";
import { fetchProductsRealtime } from "./product-service.js";
import { addProduct, updateProduct, deleteProduct } from "./admin-service.js";
import { fetchOrdersRealtime, updateOrderStatus } from "./order-service.js";

// DOM Elements
const logoutBtn = document.getElementById("logoutBtn");
const userName = document.getElementById("userName");
const userAvatar = document.getElementById("userAvatar");

const productTableBody = document.getElementById("productTableBody");
const productModal = document.getElementById("productModal");
const openAddModalBtn = document.getElementById("openAddModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const productForm = document.getElementById("productForm");

const modalTitle = document.getElementById("modalTitle");
const productIdInput = document.getElementById("productId");

// Navigation Elements
const navDashboard = document.getElementById("navDashboard");
const navProducts = document.getElementById("navProducts");
const navOrders = document.getElementById("navOrders");
const navCustomers = document.getElementById("navCustomers");
const navSettings = document.getElementById("navSettings");

const dashboardPage = document.getElementById("dashboardPage");
const productsPage = document.getElementById("productsPage");
const ordersPage = document.getElementById("ordersPage");
const customersPage = document.getElementById("customersPage");
const settingsPage = document.getElementById("settingsPage");

const ordersTableBody = document.getElementById("ordersTableBody");
const customersTableBody = document.getElementById("customersTableBody");

const dashRevenue = document.getElementById("dashRevenue");
const dashOrdersCount = document.getElementById("dashOrdersCount");
const dashProductsCount = document.getElementById("dashProductsCount");

// State
let productsList = [];
let ordersList = [];
let customersList = [];
let editMode = false;

// ========================
// AUTHENTICATION GUARD
// ========================

// Listen to auth state
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const role = await getUserRole(user.uid);
    if (role === "admin") {
      // Allowed access
      userName.textContent = user.displayName || user.email.split("@")[0];
      if (user.photoURL) {
        userAvatar.src = user.photoURL;
      }
      initApp();
    } else {
      // Logged in but not admin
      window.location.href = "login.html";
    }
  } else {
    // Not signed in
    window.location.href = "login.html";
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});

// ========================
// NAVIGATION LOGIC
// ========================

function switchPage(activeNav, activePage) {
  // Hide all pages
  dashboardPage.style.display = "none";
  productsPage.style.display = "none";
  ordersPage.style.display = "none";
  customersPage.style.display = "none";
  settingsPage.style.display = "none";

  // Remove active from all navs
  [navDashboard, navProducts, navOrders, navCustomers, navSettings].forEach(nav => {
    if(nav) nav.classList.remove("active");
  });

  // Activate targets
  activePage.style.display = "block";
  activeNav.classList.add("active");
}

if(navDashboard) navDashboard.addEventListener("click", (e) => { e.preventDefault(); switchPage(navDashboard, dashboardPage); });
if(navProducts) navProducts.addEventListener("click", (e) => { e.preventDefault(); switchPage(navProducts, productsPage); });
if(navOrders) navOrders.addEventListener("click", (e) => { e.preventDefault(); switchPage(navOrders, ordersPage); });
if(navCustomers) navCustomers.addEventListener("click", (e) => { e.preventDefault(); switchPage(navCustomers, customersPage); });
if(navSettings) navSettings.addEventListener("click", (e) => { e.preventDefault(); switchPage(navSettings, settingsPage); });

// ========================
// DATA INITIALIZATION
// ========================

function initApp() {
  fetchProductsRealtime((products) => {
    productsList = products;
    renderProducts();
    updateDashboardStats();
  });
  
  fetchOrdersRealtime((orders) => {
    ordersList = orders.sort((a,b) => {
      let tA = a.createdAt ? a.createdAt.seconds : 0;
      let tB = b.createdAt ? b.createdAt.seconds : 0;
      return tB - tA;
    });
    renderOrders();
    updateDashboardStats();
  });

  fetchCustomersRealtime((customers) => {
    customersList = customers;
    renderCustomers();
  });
}

let chartInstance = null;

function updateDashboardStats() {
  if (dashProductsCount) dashProductsCount.textContent = productsList.length;
  if (dashOrdersCount) dashOrdersCount.textContent = ordersList.length;
  
  if (dashRevenue) {
    const totalRev = ordersList.reduce((acc, order) => {
      // Convert to number manually just in case
      return acc + (Number(order.totalAmount) || 0);
    }, 0);
    dashRevenue.textContent = "₹" + totalRev;
  }
  
  // Render Bar Chart Grouped By Date
  const ctx = document.getElementById("revenueChart");
  if (ctx && window.Chart) {
    // Group Revenue by Local Date String
    const revByDate = {};
    ordersList.forEach(order => {
      // Parse Firebase Timestamp
      const d = order.createdAt ? new Date(order.createdAt.seconds * 1000) : new Date();
      const dateKey = d.toLocaleDateString();
      if (!revByDate[dateKey]) revByDate[dateKey] = 0;
      revByDate[dateKey] += (Number(order.totalAmount) || 0);
    });
    
    // Sort Dates Ascending
    const sortedDates = Object.keys(revByDate).sort((a,b) => new Date(a) - new Date(b));
    const sortedRevenues = sortedDates.map(date => revByDate[date]);
    
    if (chartInstance) chartInstance.destroy();
    
    chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sortedDates,
        datasets: [{
          label: 'Revenue (₹)',
          data: sortedRevenues,
          backgroundColor: 'rgba(59, 130, 246, 0.7)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: 'Revenue History (By Date)',
            align: 'start',
            font: { size: 16 }
          }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }
}

// ========================
// CUSTOMERS MANAGEMENT
// ========================

function renderCustomers() {
  if (!customersTableBody) return;
  customersTableBody.innerHTML = "";

  if (customersList.length === 0) {
    customersTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 2rem; color: #94a3b8;">No customers found.</td></tr>`;
    return;
  }

  customersList.forEach(c => {
    const tr = document.createElement("tr");
    const dateStr = c.createdAt ? new Date(c.createdAt.seconds * 1000).toLocaleDateString() : "Unknown";
    
    tr.innerHTML = `
      <td style="font-weight:500;">${c.name}</td>
      <td>${c.email}</td>
      <td><span class="badge" style="background:#e2e8f0; color:#475569;">${c.role}</span></td>
      <td style="font-size:0.85rem; color:#64748b;">${dateStr}</td>
    `;
    customersTableBody.appendChild(tr);
  });
}

// ========================
// ORDERS MANAGEMENT
// ========================

function renderOrders() {
  if(!ordersTableBody) return;
  ordersTableBody.innerHTML = "";
  
  if (ordersList.length === 0) {
    ordersTableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding: 2rem; color: #94a3b8;">No orders found.</td>
      </tr>`;
    return;
  }
  
  ordersList.forEach((order) => {
    const tr = document.createElement("tr");
    
    let itemsStr = (order.items || []).map(i => `${i.qty}x ${i.name}`).join("<br>");
    
    let statusColor = "#94a3b8"; // Pending
    if (order.status === "Shipped") statusColor = "#3b82f6";
    if (order.status === "Delivered") statusColor = "#10b981";
    
    tr.innerHTML = `
      <td style="font-family: monospace; font-size:12px;">${order.id.slice(0, 8)}...</td>
      <td>
        <div style="font-weight: 500;">${order.customer?.name || 'N/A'}</div>
        <div style="font-size: 0.8rem; color: #64748b;">${order.customer?.email || 'N/A'}</div>
        <div style="font-size: 0.8rem;">${order.customer?.address || 'N/A'}</div>
      </td>
      <td style="font-size: 0.85rem;">${itemsStr}</td>
      <td style="font-weight: 500;">₹${order.totalAmount}</td>
      <td>
        <span class="badge" style="background-color: ${statusColor}22; color: ${statusColor};">
          ${order.status}
        </span>
      </td>
      <td class="actions">
        <select class="form-control status-select" data-id="${order.id}" style="width: 120px; padding: 5px; font-size:12px;">
          <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
          <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
        </select>
      </td>
    `;
    
    ordersTableBody.appendChild(tr);
  });
  
  document.querySelectorAll(".status-select").forEach(select => {
    select.addEventListener("change", async (e) => {
      const orderId = e.target.getAttribute("data-id");
      const newStatus = e.target.value;
      const originalBg = e.target.style.backgroundColor;
      e.target.style.backgroundColor = "#fffbeb"; // processing color
      e.target.disabled = true;

      try {
        await updateOrderStatus(orderId, newStatus);
        e.target.style.backgroundColor = "#ecfdf5"; // success color
        setTimeout(() => { if(e.target) e.target.style.backgroundColor = originalBg; }, 1000);
      } catch (err) {
        alert("Failed to update status in Database: " + err.message);
        e.target.value = "Pending"; // Revert assuming it didn't save
        e.target.style.backgroundColor = "#fef2f2"; // fail color
      } finally {
        e.target.disabled = false;
      }
    });
  });
}

// ========================
// PRODUCTS MANAGEMENT
// ========================

function renderProducts() {
  if(!productTableBody) return;
  productTableBody.innerHTML = "";
  
  if (productsList.length === 0) {
    productTableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; padding: 2rem; color: #94a3b8;">No products found. Click "Add Product" to create one.</td>
      </tr>`;
    return;
  }
  
  const displayList = [...productsList].reverse();
  
  displayList.forEach((product) => {
    const tr = document.createElement("tr");
    
    const colorHexMap = { black: "#000000", brown: "#8B4513", beige: "#F5F5DC", red: "#FF0000" };
    const colorCode = colorHexMap[product.color] || "#ccc";
    const imgUrl = product.image || "https://via.placeholder.com/150";
    
    tr.innerHTML = `
      <td class="product-cell">
        <img src="${imgUrl}" alt="${product.name}">
        <div>
          <div class="product-name">${product.name}</div>
        </div>
      </td>
      <td>
        <span class="badge">${product.category}</span>
      </td>
      <td style="font-weight: 500;">₹${product.price}</td>
      <td>
        <span class="color-dot" style="background-color: ${colorCode};"></span>
        <span style="text-transform: capitalize; font-size: 0.85rem;">${product.color}</span>
      </td>
      <td class="actions">
        <button class="btn-icon edit-btn" data-id="${product.id}" title="Edit">
          <i data-feather="edit-2"></i>
        </button>
        <button class="btn-icon delete delete-btn" data-id="${product.id}" title="Delete">
          <i data-feather="trash-2"></i>
        </button>
      </td>
    `;
    
    productTableBody.appendChild(tr);
  });
  
  if (window.feather) feather.replace();
  
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => openModal(btn.getAttribute("data-id")));
  });
  
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => handleDelete(btn.getAttribute("data-id")));
  });
}

// ========================
// MODAL LOGIC
// ========================

if(openAddModalBtn) openAddModalBtn.addEventListener("click", () => openModal());
if(closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if(cancelModalBtn) cancelModalBtn.addEventListener("click", closeModal);

function openModal(id = null) {
  productForm.reset();
  if (id) {
    editMode = true;
    modalTitle.textContent = "Edit Product";
    const product = productsList.find(p => p.id === id);
    
    productIdInput.value = product.id;
    document.getElementById("productName").value = product.name;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productCategory").value = product.category;
    document.getElementById("productColor").value = product.color;
    document.getElementById("productImage").value = product.image;
  } else {
    editMode = false;
    modalTitle.textContent = "Add New Product";
    productIdInput.value = "";
  }
  productModal.classList.add("active");
}

function closeModal() {
  productModal.classList.remove("active");
}

// Save (Add or Update)
if(productForm) productForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const submitBtn = document.getElementById("saveProductBtn");
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Saving...";
  submitBtn.disabled = true;
  
  const productData = {
    name: document.getElementById("productName").value,
    price: parseFloat(document.getElementById("productPrice").value),
    category: document.getElementById("productCategory").value,
    color: document.getElementById("productColor").value,
    image: document.getElementById("productImage").value
  };
  
  try {
    if (editMode) {
      await updateProduct(productIdInput.value, productData);
    } else {
      await addProduct(productData);
    }
    closeModal();
  } catch (error) {
    alert("Error saving product: " + error.message);
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
});

// Delete
async function handleDelete(id) {
  if (confirm("Are you sure you want to delete this product?")) {
    try {
      await deleteProduct(id);
    } catch (error) {
      alert("Error deleting product: " + error.message);
    }
  }
}
