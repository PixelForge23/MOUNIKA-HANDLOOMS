import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { addToCart, updateCartCount } from "./cart.js";

export async function getAllProducts() {
  const snap = await getDocs(collection(db, "products"));
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export function renderProductCards(container, products) {
  if (!container) return;

  if (!products.length) {
    container.innerHTML = `<p class="empty">No sarees found.</p>`;
    return;
  }

  container.innerHTML = products.map(product => `
    <article class="product-card">
      <a href="product.html?id=${product.id}">
        <img src="${product.images?.[0] || 'https://via.placeholder.com/400x500?text=Saree'}" alt="${product.name}">
      </a>
      <div class="product-body">
        <h3><a href="product.html?id=${product.id}">${product.name}</a></h3>
        <p class="muted">${product.category || "Handloom Saree"}</p>
        <p class="price">Rs. ${product.price}</p>
        <div class="card-actions">
          <a class="btn" href="product.html?id=${product.id}">View</a>
          <button class="btn ghost add-cart" data-id="${product.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");

  container.querySelectorAll(".add-cart").forEach(btn => {
    btn.addEventListener("click", () => {
      const product = products.find(p => p.id === btn.dataset.id);
      if (!product) return;
      addToCart(product);
      updateCartCount();
      alert(`${product.name} added to cart.`);
    });
  });
}

async function initFeatured() {
  const container = document.getElementById("featured-grid");
  if (!container) return;

  try {
    const products = await getAllProducts();
    renderProductCards(container, products.slice(0, 8));
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="empty">Unable to load sarees. Check Firebase config.</p>`;
  }
}

async function initShop() {
  const container = document.getElementById("shop-grid");
  if (!container) return;

  const searchInput = document.getElementById("search");
  const categorySelect = document.getElementById("category");
  const priceInput = document.getElementById("max-price");

  try {
    const allProducts = await getAllProducts();

    const categories = [...new Set(allProducts.map(p => p.category).filter(Boolean))];
    if (categorySelect) {
      categorySelect.innerHTML = `<option value="">All categories</option>` +
        categories.map(c => `<option value="${c}">${c}</option>`).join("");
    }

    function applyFilters() {
      const search = (searchInput?.value || "").toLowerCase().trim();
      const category = categorySelect?.value || "";
      const maxPrice = Number(priceInput?.value || 0);

      const filtered = allProducts.filter(p => {
        const matchesSearch = !search || p.name.toLowerCase().includes(search);
        const matchesCategory = !category || p.category === category;
        const matchesPrice = !maxPrice || Number(p.price) <= maxPrice;
        return matchesSearch && matchesCategory && matchesPrice;
      });

      renderProductCards(container, filtered);
    }

    searchInput?.addEventListener("input", applyFilters);
    categorySelect?.addEventListener("change", applyFilters);
    priceInput?.addEventListener("input", applyFilters);

    applyFilters();
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="empty">Unable to load sarees. Check Firebase config.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  initFeatured();
  initShop();
});
