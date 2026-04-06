import { db } from "./firebase-config.js";
import { doc, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = window.location.hash.substring(1) || urlParams.get("id");

  if (!productId) {
    document.getElementById("productTitle").textContent = "Product Not Found";
    return;
  }

  const colorHexMap = { black: "#000000", brown: "#8B4513", beige: "#F5F5DC", red: "#FF0000" };

  const productImage = document.getElementById("productImage");
  const productCategory = document.getElementById("productCategory");
  const productTitle = document.getElementById("productTitle");
  const productPrice = document.getElementById("productPrice");
  const productColorDot = document.getElementById("productColorDot");
  const productColorText = document.getElementById("productColorText");
  const addToCartBtn = document.getElementById("addToCartBtn");

  const productRef = doc(db, "product", productId);

  // Real-time listener for the product data
  onSnapshot(productRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      const imgUrl = data.image || "https://via.placeholder.com/500";
      
      productImage.src = imgUrl;
      productCategory.textContent = data.category || "General";
      productTitle.textContent = data.name;
      productPrice.textContent = "Rs. " + data.price;
      
      const colorCode = colorHexMap[data.color] || "#ccc";
      productColorDot.style.backgroundColor = colorCode;
      productColorText.textContent = data.color || "Unknown";

      addToCartBtn.textContent = "Add to Bag";
      addToCartBtn.disabled = false;

      // Unbind previous listeners if any to prevent multiple additions
      addToCartBtn.onclick = () => {
        if (window.addToCart) {
          window.addToCart(productId, data.name, data.price, imgUrl);
        } else {
          alert("Cart system not loaded yet.");
        }
      };

    } else {
      productTitle.textContent = "Product Not Found";
      addToCartBtn.textContent = "Unavailable";
      addToCartBtn.disabled = true;
    }
  });
});
