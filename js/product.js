import { db } from "./firebase-config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { addToCart, updateCartCount } from "./cart.js";

const params = new URLSearchParams(location.search);
const id = params.get("id");
const container = document.getElementById("product-detail");

async function loadProduct() {
  if (!id) {
    container.innerHTML = `<p class="empty">Product not found.</p>`;
    return;
  }

  try {
    const snap = await getDoc(doc(db, "products", id));
    if (!snap.exists()) {
      container.innerHTML = `<p class="empty">Product not found.</p>`;
      return;
    }

    const product = { id: snap.id, ...snap.data() };
    const image = product.images?.[0] || "https://via.placeholder.com/500x650?text=Saree";

    container.innerHTML = `
      <div class="product-detail-grid">
        <img class="detail-img" src="${image}" alt="${product.name}">
        <div>
          <p class="muted">${product.category || "Handloom Saree"}</p>
          <h1>${product.name}</h1>
          <p class="price big">Rs. ${product.price}</p>
          <p>${product.description || "Handmade saree from MOUNIKA HANDLOOMS."}</p>
          <p class="muted">Stock: ${product.stock ?? "Available"}</p>
          <div class="detail-actions">
            <button class="btn" id="add-cart">Add to Cart</button>
            <button class="btn gold" id="buy-now">Buy Now</button>
          </div>
          <p class="muted small">No online payment. Order is confirmed on WhatsApp.</p>
        </div>
      </div>
    `;

    document.getElementById("add-cart").addEventListener("click", () => {
      addToCart(product);
      updateCartCount();
      alert("Added to cart.");
    });

    document.getElementById("buy-now").addEventListener("click", () => {
      addToCart(product);
      updateCartCount();
      location.href = "checkout.html";
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="empty">Unable to load product.</p>`;
  }
}

loadProduct();
