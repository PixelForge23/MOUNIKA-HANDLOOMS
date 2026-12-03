import { db, STORE_WHATSAPP, STORE_NAME } from "./firebase-config.js";
import { doc, getDoc, addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getCart, clearCart } from "./cart.js";

const summary = document.getElementById("order-summary");
const form = document.getElementById("checkout-form");
const messageEl = document.getElementById("checkout-message");
const submitBtn = document.getElementById("place-order");

function val(id) {
  return document.getElementById(id)?.value.trim() || "";
}

function renderSummary() {
  const cart = getCart();

  if (!cart.length) {
    summary.innerHTML = `<p class="empty">Your cart is empty. <a href="shop.html">Browse sarees</a></p>`;
    submitBtn.disabled = true;
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  summary.innerHTML = `
    <h2>Order Summary</h2>
    ${cart.map(item => `
      <div class="summary-row">
        <span>${item.name} × ${item.quantity}</span>
        <strong>Rs. ${item.price * item.quantity}</strong>
      </div>
    `).join("")}
    <hr>
    <div class="summary-row total">
      <span>Total</span>
      <strong>Rs. ${total}</strong>
    </div>
    <p class="muted small">Payment not required. You will confirm the order on WhatsApp.</p>
  `;
}

function validate(customer) {
  if (customer.name.length < 2) return "Enter a valid customer name.";
  if (!/^[6-9]\d{9}$/.test(customer.mobile)) return "Enter a valid 10-digit Indian mobile number.";
  if (customer.address.length < 5) return "Enter a complete address.";
  if (!customer.village) return "Enter village/town.";
  if (!customer.district) return "Enter district.";
  if (!customer.state) return "Enter state.";
  if (!/^\d{6}$/.test(customer.pincode)) return "Enter a valid 6-digit pincode.";
  return "";
}

form?.addEventListener("submit", async e => {
  e.preventDefault();
  messageEl.textContent = "";

  const cart = getCart();
  if (!cart.length) {
    messageEl.textContent = "Your cart is empty.";
    return;
  }

  const customer = {
    name: val("name"),
    mobile: val("mobile"),
    address: val("address"),
    village: val("village"),
    district: val("district"),
    state: val("state"),
    pincode: val("pincode")
  };

  const error = validate(customer);
  if (error) {
    messageEl.textContent = error;
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving order...";

  try {
    const items = [];

    for (const cartItem of cart) {
      const snap = await getDoc(doc(db, "products", cartItem.id));
      if (!snap.exists()) {
        throw new Error(`${cartItem.name} is no longer available.`);
      }

      const product = snap.data();
      const qty = Number(cartItem.quantity);

      if (product.stock !== undefined && Number(product.stock) < qty) {
        throw new Error(`Not enough stock for ${product.name}.`);
      }

      items.push({
        productId: snap.id,
        name: product.name,
        price: Number(product.price),
        quantity: qty
      });
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const orderRef = await addDoc(collection(db, "orders"), {
      items,
      total,
      customer,
      status: "New Order",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    const itemLines = items.map(item =>
      `- ${item.name} (ID: ${item.productId}) x ${item.quantity} @ Rs. ${item.price} = Rs. ${item.price * item.quantity}`
    ).join("\n");

    const message = `${STORE_NAME} - NEW ORDER

Order ID: ${orderRef.id}

ITEMS
${itemLines}

TOTAL: Rs. ${total}

CUSTOMER DETAILS
Name: ${customer.name}
Mobile: ${customer.mobile}
Address: ${customer.address}
Village: ${customer.village}
District: ${customer.district}
State: ${customer.state}
Pincode: ${customer.pincode}

Please confirm my order and delivery details.

Thank you!`;

    const whatsappURL = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;

    clearCart();
    messageEl.textContent = "Order saved. Opening WhatsApp...";
    window.location.href = whatsappURL;
  } catch (err) {
    console.error(err);
    messageEl.textContent = err.message || "Unable to place order. Please try again.";
    submitBtn.disabled = false;
    submitBtn.textContent = "Place Order on WhatsApp";
  }
});

document.addEventListener("DOMContentLoaded", renderSummary);
