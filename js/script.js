// =========================
// 🚀 RUN AFTER PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", function () {


// =========================
// 🔄 LOAD HEADER + FOOTER
// =========================

// HEADER
const headerEl = document.getElementById("header");

if (headerEl) {
  fetch("header.html")
    .then(res => res.text())
    .then(data => {
      headerEl.innerHTML = data;

      // Auto-open cart if URL param exists
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("open_cart") === "true") {
        setTimeout(() => { if(window.openCart) window.openCart(); }, 300);
      }

      const searchWrapper = document.getElementById("searchWrapper");
      const searchBar = document.getElementById("searchBar");

      // SEARCH ICON CLICK
      if (searchWrapper && searchBar) {
        searchWrapper.addEventListener("click", () => {
          searchBar.classList.toggle("active");
          searchBar.focus();
        });

        // SEARCH REDIRECT TO SHOP PAGE
        searchBar.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();

            let searchText = this.value.trim();

            if (searchText !== "") {
              window.location.href =
                "shop.html?search=" + encodeURIComponent(searchText);
            }
          }
        });
      }

      updateCart();
    })
    .catch(err => console.log("Header error:", err));
}
// FOOTER
const footerEl = document.getElementById("footer");

if (footerEl) {
  fetch("footer.html")
    .then(res => res.text())
    .then(data => {
      footerEl.innerHTML = data;
    })
    .catch(err => console.log("Footer error:", err));
}

// =========================
// 🔐 AUTH STATE MANAGEMENT
// =========================

// Only dynamically link the UI if `header.html` has successfully loaded
import('https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js').then(({ getAuth, onAuthStateChanged, signOut }) => {
  import('./firebase-config.js').then(({ app }) => {
    const auth = getAuth(app);
    
    // Create global logout for storefront header
    window.logoutStorefront = async function() {
      await signOut(auth);
      window.location.reload();
    };

    onAuthStateChanged(auth, async (user) => {
      const authLink = document.getElementById("authLink");
      const authLinkText = document.getElementById("authLinkText");
      const logoutLink = document.getElementById("logoutLink");
      
      window.currentUser = user; // Expose globally for checkout

      if (user && authLink && authLinkText && logoutLink) {
        // Query the actual name from our document to be robust if it's missing from provider
        const { getUserRole } = await import('./auth-service.js');
        import("https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js").then(async ({ doc, getDoc }) => {
          const { db } = await import('./firebase-config.js');
          const userSnap = await getDoc(doc(db, "users", user.uid));
          
          let displayName = user.displayName || user.email.split('@')[0];
          if (userSnap.exists()) displayName = userSnap.data().name;

          authLink.href = "account.html";
          authLinkText.textContent = "HI, " + displayName.toUpperCase();
          logoutLink.style.display = "inline-block";
        });
      }
    });
  });
});


// =========================
// 🛒 CART STORAGE
// =========================

let cart = JSON.parse(localStorage.getItem("cart")) || [];


// =========================
// 🎬 SCROLL ANIMATION
// =========================

window.addEventListener("scroll", function(){

let productsSection = document.querySelector(".products")

if(productsSection){
let position = productsSection.getBoundingClientRect().top
let screenPosition = window.innerHeight / 1.3

if(position < screenPosition){
productsSection.style.opacity = "1"
productsSection.style.transform = "translateY(0)"
}
}

})


// =========================
// ➕ ADD TO CART
// =========================

window.addToCart = function(id, name, price, image){

let existing = cart.find(item => item.id === id)

if(existing){
existing.qty += 1
}else{
cart.push({
id: id,
name:name,
price:price,
image:image,
qty:1
})
}

localStorage.setItem("cart", JSON.stringify(cart))

updateCart()
openCart()

alert("Item added to cart!")

}


// =========================
// ❌ REMOVE ITEM
// =========================

window.removeFromCart = function(index){

cart.splice(index,1)

localStorage.setItem("cart", JSON.stringify(cart))

updateCart()

}


// =========================
// 🔢 CHANGE QUANTITY
// =========================

window.changeQty = function(index, amount){

cart[index].qty += amount

if(cart[index].qty <= 0){
cart.splice(index,1)
}

localStorage.setItem("cart", JSON.stringify(cart))

updateCart()

}


// =========================
// 🛒 UPDATE CART
// =========================

function updateCart(){

let cartContent = document.querySelector(".cart-content")
let cartTitle = document.getElementById("cartTitle")
const cartCount = document.querySelector(".cart-count");

if(cartCount){
cartCount.innerText = cart.reduce((a,b)=>a+b.qty,0);
}

if(!cartContent || !cartTitle) return

cartTitle.innerText = `Your Cart (${cart.reduce((a,b)=>a+b.qty,0)} items)`

cartContent.innerHTML = ""

if(cart.length === 0){

cartContent.innerHTML = `
<div style="text-align:center;margin-top:120px;">
<p style="color:#777;margin-bottom:20px;">Nothing here</p>
<button class="cart-btn" onclick="closeCart()">Explore products</button>
</div>
`

return
}

let total = 0

cart.forEach((item,index)=>{

let div = document.createElement("div")
div.classList.add("cart-item")

div.innerHTML = `
<img src="${item.image}">

<div style="flex:1">
<p>${item.name}</p>
<span>Rs. ${item.price}</span>
</div>

<div class="qty-box">
<button onclick="changeQty(${index},-1)">-</button>
<span>${item.qty}</span>
<button onclick="changeQty(${index},1)">+</button>
</div>

<button class="remove-btn" onclick="removeFromCart(${index})">🗑</button>
`

cartContent.appendChild(div)

total += item.price * item.qty

})

let checkout = document.createElement("div")

checkout.classList.add("checkout-box")

checkout.innerHTML = `
<div class="cart-total">
<h4>Estimated Total</h4>
<h3>Rs. ${total}</h3>
</div>

<button class="checkout-btn" onclick="startCheckout()">
CHECKOUT
</button>
`

cartContent.appendChild(checkout)

}


// =========================
// 🛍 OPEN CART
// =========================

window.openCart = function(){
document.getElementById("cartDrawer")?.classList.add("active")
updateCart()
}


// =========================
// 💳 CHECKOUT LOGIC
// =========================

window.startCheckout = function() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  
  if (!window.currentUser) {
    alert("Please log in or register before checking out.");
    window.location.href = "login.html";
    return;
  }
  
  // Create Modal Dynamic HTML if it doesn't exist
  if (!document.getElementById("checkoutModal")) {
    const modalHTML = `
      <div id="checkoutModal" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; justify-content:center; align-items:center; z-index:99999; backdrop-filter:blur(5px);">
        <div style="background:#fff; padding:30px; border-radius:12px; width:400px; max-width:90%;">
          <h2 style="margin-bottom:20px; font-family:'Playfair Display'; font-weight:600;">Complete Order</h2>
          <form id="checkoutForm">
            <div style="margin-bottom:15px;">
              <label style="display:block; margin-bottom:5px; font-size:14px; font-weight:500;">Full Name</label>
              <input type="text" id="checkoutName" required style="width:100%; padding:10px; border:1px solid #ccc; border-radius:6px;" value="${window.currentUser.displayName || ''}">
            </div>
            <div style="margin-bottom:15px;">
              <label style="display:block; margin-bottom:5px; font-size:14px; font-weight:500;">Email Address</label>
              <input type="email" id="checkoutEmail" required style="width:100%; padding:10px; border:1px solid #ccc; border-radius:6px;">
            </div>
            <div style="margin-bottom:20px;">
              <label style="display:block; margin-bottom:5px; font-size:14px; font-weight:500;">Shipping Address</label>
              <textarea id="checkoutAddress" required rows="3" style="width:100%; padding:10px; border:1px solid #ccc; border-radius:6px; font-family:inherit;"></textarea>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:10px;">
              <button type="button" onclick="closeCheckout()" style="padding:10px 15px; border:1px solid #ccc; background:#fff; border-radius:6px; cursor:pointer;">Cancel</button>
              <button type="submit" id="confirmCheckoutBtn" style="padding:10px 15px; border:none; background:#000; color:#fff; border-radius:6px; cursor:pointer; font-weight:500;">Confirm Order</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    document.getElementById("checkoutForm").addEventListener("submit", processOrder);
  }
  
  document.getElementById("checkoutModal").style.display = "flex";
  closeCart();
}

window.closeCheckout = function() {
  document.getElementById("checkoutModal").style.display = "none";
}

async function processOrder(e) {
  e.preventDefault();
  
  const submitBtn = document.getElementById("confirmCheckoutBtn");
  submitBtn.textContent = "Processing...";
  submitBtn.disabled = true;
  
  const customerInfo = {
    uid: window.currentUser.uid,
    name: document.getElementById("checkoutName").value,
    email: document.getElementById("checkoutEmail").value,
    address: document.getElementById("checkoutAddress").value
  };
  
  const totalAmount = cart.reduce((total, item) => total + (item.price * item.qty), 0);
  
  try {
    // Dynamic import inside module avoids needing to make script.js a module 
    // across the entire site globally which might cause deferment issues
    const { createOrder } = await import('./order-service.js');
    await createOrder(cart, totalAmount, customerInfo);
    
    // Clear cart
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCart();
    
    alert("Order Placed Successfully!");
    closeCheckout();
    document.getElementById("checkoutForm").reset();
  } catch(error) {
    alert("Failed to process order: " + error.message);
  } finally {
    submitBtn.textContent = "Confirm Order";
    submitBtn.disabled = false;
  }
}

// =========================
// ❌ CLOSE CART
// =========================

window.closeCart = function(){
document.getElementById("cartDrawer")?.classList.remove("active")
}


// =========================
// 🚀 INITIAL LOAD
// =========================

updateCart();

});