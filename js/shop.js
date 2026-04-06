import { fetchProductsRealtime } from "./product-service.js";

// ================= PRODUCTS =================
let products = [];
let filteredProducts = [];
let itemsPerPage = 16;
let currentPage = 1;

const grid = document.getElementById("productGrid");
const pagination = document.getElementById("pagination");
const sortSelect = document.getElementById("sortSelect");

// Fetch from Firebase
fetchProductsRealtime((data) => {
  products = data;
  
  // Initialize filter state
  applyFilters();
});

// ================= DISPLAY =================
function displayProducts() {
  if (!grid) return;
  grid.innerHTML = "";

  if (filteredProducts.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #777;">No products found matching your criteria.</div>`;
    if (pagination) pagination.innerHTML = "";
    return;
  }

  let start = (currentPage - 1) * itemsPerPage;
  let end = start + itemsPerPage;

  filteredProducts.slice(start, end).forEach((product) => {
    // Default image fallback
    const imgUrl = product.image || "https://via.placeholder.com/300";
    
    grid.innerHTML += `
      <div class="shop-product">
        <a href="product.html#${product.id}"><img src="${imgUrl}" alt="${product.name}"></a>
        <div class="shop-info">
          <p>${product.name}</p>
          <span>Rs. ${product.price}</span>
        </div>
        <button onclick="addToCart('${product.id}', '${product.name}', ${product.price}, '${imgUrl}')">
          Add To Bag
        </button>
      </div>`;
  });

  setupPagination();
}

// ================= PAGINATION =================
function setupPagination() {
  if (!pagination) return;
  pagination.innerHTML = "";

  let pageCount = Math.ceil(filteredProducts.length / itemsPerPage);
  
  for (let i = 1; i <= pageCount; i++) {
    let btn = document.createElement("button");
    btn.innerText = i;
    btn.style.margin = "5px";
    btn.style.border = "none";
    btn.style.cursor = "pointer";
    btn.style.background = "transparent";
    btn.style.fontSize = "16px";

    if (i === currentPage) {
      btn.style.borderBottom = "2px solid black";
      btn.style.fontWeight = "bold";
    }

    btn.onclick = () => {
      currentPage = i;
      displayProducts();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    pagination.appendChild(btn);
  }
}

// ================= SORT =================
if (sortSelect) {
  sortSelect.addEventListener("change", function () {
    let val = this.value;

    if (val === "low") filteredProducts.sort((a, b) => a.price - b.price);
    else if (val === "high") filteredProducts.sort((a, b) => b.price - a.price);
    else if (val === "newest") filteredProducts.reverse(); // Simplified for basic functionality
    else if (val === "bestseller") filteredProducts.sort(() => Math.random() - 0.5);

    currentPage = 1;
    displayProducts();
  });
}

// ================= FILTER =================
document.querySelectorAll(".filter-group input").forEach((cb) => {
  cb.addEventListener("change", applyFilters);
});

function applyFilters() {
  let selectedCategories = [...document.querySelectorAll('input[value="shoulder"]:checked, input[value="mini"]:checked, input[value="sling"]:checked, input[value="party"]:checked')].map((cb) => cb.value);
  let selectedPrices = [...document.querySelectorAll('input[value="under2000"]:checked, input[value="2000-4000"]:checked, input[value="4000-6000"]:checked, input[value="6000plus"]:checked')].map((cb) => cb.value);
  let selectedColors = [...document.querySelectorAll('input[value="black"]:checked, input[value="brown"]:checked, input[value="beige"]:checked, input[value="red"]:checked')].map((cb) => cb.value);

  // Consider Search Query
  const params = new URLSearchParams(window.location.search);
  const searchQuery = params.get("search");

  let baseProducts = [...products];
  if (searchQuery) {
    baseProducts = baseProducts.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }

  filteredProducts = baseProducts.filter((p) => {
    let catMatch = selectedCategories.length === 0 || selectedCategories.includes(p.category);

    let priceMatch = selectedPrices.length === 0 || selectedPrices.some((r) => {
      if (r === "under2000") return p.price < 2000;
      if (r === "2000-4000") return p.price >= 2000 && p.price <= 4000;
      if (r === "4000-6000") return p.price >= 4000 && p.price <= 6000;
      if (r === "6000plus") return p.price > 6000;
    });

    let colorMatch = selectedColors.length === 0 || selectedColors.includes(p.color);

    return catMatch && priceMatch && colorMatch;
  });

  currentPage = 1;
  displayProducts();
}
