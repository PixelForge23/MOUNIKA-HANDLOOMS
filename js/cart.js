const CART_KEY = "mh_cart";

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

export function addToCart(product, qty = 1) {
  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.images?.[0] || product.image || "",
      quantity: qty
    });
  }

  saveCart(cart);
}

export function removeFromCart(id) {
  saveCart(getCart().filter(item => item.id !== id));
}

export function updateQuantity(id, qty) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity = Math.max(1, Number(qty) || 1);
  saveCart(cart);
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartCount();
}

export function cartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function cartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = cartCount();
}

export function initCartPage() {
  const container = document.getElementById("cart-items");
  if (!container) return;

  function render() {
    const cart = getCart();
    const totalEl = document.getElementById("cart-total");

    if (!cart.length) {
      container.innerHTML = `<p class="empty">Your cart is empty. <a href="shop.html">Browse sarees</a></p>`;
      if (totalEl) totalEl.textContent = "Rs. 0";
      return;
    }

    container.innerHTML = cart.map(item => `
      <div class="cart-row">
        <img src="${item.image || 'https://via.placeholder.com/120x150?text=Saree'}" alt="${item.name}">
        <div class="cart-info">
          <h3>${item.name}</h3>
          <p>Rs. ${item.price}</p>
        </div>
        <input class="qty" type="number" min="1" value="${item.quantity}" data-id="${item.id}">
        <button class="btn small danger remove" data-id="${item.id}">Remove</button>
      </div>
    `).join("");

    if (totalEl) totalEl.textContent = `Rs. ${cartTotal()}`;

    container.querySelectorAll(".qty").forEach(input => {
      input.addEventListener("change", () => {
        updateQuantity(input.dataset.id, input.value);
        render();
      });
    });

    container.querySelectorAll(".remove").forEach(btn => {
      btn.addEventListener("click", () => {
        removeFromCart(btn.dataset.id);
        render();
      });
    });
  }

  render();
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  initCartPage();
});
