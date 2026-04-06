import { fetchProductsRealtime } from "./product-service.js";

document.addEventListener("DOMContentLoaded", () => {
  const bestGrid = document.getElementById("bestGrid");

  fetchProductsRealtime((products) => {
    bestGrid.innerHTML = "";

    if (products.length === 0) {
      bestGrid.innerHTML = `<p style="grid-column:span 4; text-align:center;">No best sellers available yet.</p>`;
      return;
    }

    // Limit to 4 products for best seller page
    const showcaseProducts = products.slice(0, 4);

    showcaseProducts.forEach(product => {
      const imgUrl = product.image || "https://via.placeholder.com/500";
      const div = document.createElement("div");
      div.className = "best-product";

      div.innerHTML = `
        <div class="badge">BEST SELLER</div>
        <a href="product.html#${product.id}"><img src="${imgUrl}" alt="${product.name}"></a>
        <p>${product.name}</p>
        <span>Rs. ${product.price}</span>
        <button onclick="window.addToCart('${product.id}', '${product.name.replace(/'/g, "\\'")}', ${product.price}, '${imgUrl}')">Add To Bag</button>
      `;

      bestGrid.appendChild(div);
    });
  });
});
