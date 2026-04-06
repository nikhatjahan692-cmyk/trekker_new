import { fetchProductsRealtime } from "./product-service.js";

document.addEventListener("DOMContentLoaded", () => {
  const productsContainer = document.querySelector(".products");
  
  if (!productsContainer) return;

  fetchProductsRealtime((products) => {
    // Randomize the product array
    const shuffled = products.sort(() => 0.5 - Math.random());
    
    // Pick first 4 products
    const selectedProducts = shuffled.slice(0, 4);
    
    productsContainer.innerHTML = "";
    
    if (selectedProducts.length === 0) {
      productsContainer.innerHTML = `<div style="text-align: center; width: 100%; color: #94a3b8; padding: 2rem;">No products available at the moment.</div>`;
      return;
    }

    selectedProducts.forEach(product => {
      // Fallback image
      const imgUrl = product.image || "https://via.placeholder.com/300";
      
      const productCard = document.createElement("div");
      productCard.className = "product-card";
      
      productCard.innerHTML = `
        <a href="product.html#${product.id}"><img src="${imgUrl}" alt="${product.name}"></a>
        <div class="hover-card">
          <p>${product.name}</p>
          <span>Rs. ${product.price}</span>
          <button onclick="addToCart('${product.id}', '${product.name}', ${product.price}, '${imgUrl}')">
            Add To Bag
          </button>
        </div>
      `;
      
      productsContainer.appendChild(productCard);
    });
  });
});
