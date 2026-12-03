import { auth, db } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const loginBox = document.getElementById("login-box");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const productForm = document.getElementById("product-form");
const productMessage = document.getElementById("product-message");
const productList = document.getElementById("product-list");
const orderList = document.getElementById("order-list");
const logoutBtn = document.getElementById("logout-btn");
const cancelEditBtn = document.getElementById("cancel-edit");

let editingId = null;

function esc(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formValue(id) {
  return document.getElementById(id)?.value.trim() || "";
}

onAuthStateChanged(auth, user => {
  if (user) {
    loginBox.style.display = "none";
    dashboard.style.display = "block";
    loadProducts();
    loadOrders();
  } else {
    loginBox.style.display = "block";
    dashboard.style.display = "none";
  }
});

loginForm?.addEventListener("submit", async e => {
  e.preventDefault();
  loginMessage.textContent = "";
  try {
    await signInWithEmailAndPassword(
      auth,
      formValue("admin-email"),
      formValue("admin-password")
    );
  } catch (err) {
    loginMessage.textContent = "Login failed. Check email/password.";
    console.error(err);
  }
});

logoutBtn?.addEventListener("click", () => signOut(auth));

productForm?.addEventListener("submit", async e => {
  e.preventDefault();
  productMessage.textContent = "";

  const data = {
    name: formValue("p-name"),
    price: Number(formValue("p-price")),
    category: formValue("p-category"),
    stock: Number(formValue("p-stock")),
    description: formValue("p-description"),
    images: [formValue("p-image")].filter(Boolean),
    updatedAt: serverTimestamp()
  };

  if (!data.name || !data.price) {
    productMessage.textContent = "Name and price are required.";
    return;
  }

  try {
    if (editingId) {
      await updateDoc(doc(db, "products", editingId), data);
      productMessage.textContent = "Product updated.";
    } else {
      await addDoc(collection(db, "products"), {
        ...data,
        createdAt: serverTimestamp()
      });
      productMessage.textContent = "Product added.";
    }

    resetProductForm();
    loadProducts();
  } catch (err) {
    console.error(err);
    productMessage.textContent = "Could not save product.";
  }
});

cancelEditBtn?.addEventListener("click", resetProductForm);

function resetProductForm() {
  editingId = null;
  productForm.reset();
  document.getElementById("product-form-title").textContent = "Add Saree";
  cancelEditBtn.style.display = "none";
}

async function loadProducts() {
  productList.innerHTML = `<tr><td colspan="6">Loading...</td></tr>`;

  try {
    const snap = await getDocs(collection(db, "products"));
    const products = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    if (!products.length) {
      productList.innerHTML = `<tr><td colspan="6">No products yet.</td></tr>`;
      return;
    }

    productList.innerHTML = products.map(p => `
      <tr>
        <td>
          <img class="admin-thumb" src="${p.images?.[0] || 'https://via.placeholder.com/60x75?text=Saree'}" alt="">
        </td>
        <td>${esc(p.name)}</td>
        <td>Rs. ${esc(p.price)}</td>
        <td>${esc(p.category || "")}</td>
        <td>${esc(p.stock ?? "")}</td>
        <td>
          <button class="btn small edit" data-id="${p.id}">Edit</button>
          <button class="btn small danger delete" data-id="${p.id}">Delete</button>
        </td>
      </tr>
    `).join("");

    productList.querySelectorAll(".edit").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = products.find(x => x.id === btn.dataset.id);
        if (!p) return;

        editingId = p.id;
        document.getElementById("p-name").value = p.name || "";
        document.getElementById("p-price").value = p.price || "";
        document.getElementById("p-category").value = p.category || "";
        document.getElementById("p-stock").value = p.stock ?? "";
        document.getElementById("p-image").value = p.images?.[0] || "";
        document.getElementById("p-description").value = p.description || "";
        document.getElementById("product-form-title").textContent = "Edit Saree";
        cancelEditBtn.style.display = "inline-block";
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    productList.querySelectorAll(".delete").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!confirm("Delete this saree?")) return;
        await deleteDoc(doc(db, "products", btn.dataset.id));
        loadProducts();
      });
    });
  } catch (err) {
    console.error(err);
    productList.innerHTML = `<tr><td colspan="6">Could not load products.</td></tr>`;
  }
}

async function loadOrders() {
  orderList.innerHTML = `<tr><td colspan="5">Loading...</td></tr>`;

  try {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);

    if (snap.empty) {
      orderList.innerHTML = `<tr><td colspan="5">No orders yet.</td></tr>`;
      return;
    }

    orderList.innerHTML = snap.docs.map(docSnap => {
      const o = docSnap.data();
      const items = (o.items || []).map(i => `${esc(i.name)} × ${esc(i.quantity)}`).join("<br>");
      const c = o.customer || {};

      return `
        <tr>
          <td>
            <strong>${esc(c.name)}</strong><br>
            ${esc(c.mobile)}<br>
            <span class="muted small">${esc(c.address)}, ${esc(c.village)}, ${esc(c.district)}, ${esc(c.state)} - ${esc(c.pincode)}</span>
          </td>
          <td>${items}</td>
          <td>Rs. ${esc(o.total)}</td>
          <td>
            <select class="status-select" data-id="${docSnap.id}">
              ${["New Order","Confirmed","Packed","Shipped","Delivered"]
                .map(s => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td>${docSnap.id}</td>
        </tr>
      `;
    }).join("");

    orderList.querySelectorAll(".status-select").forEach(select => {
      select.addEventListener("change", async () => {
        await updateDoc(doc(db, "orders", select.dataset.id), {
          status: select.value,
          updatedAt: serverTimestamp()
        });
      });
    });
  } catch (err) {
    console.error(err);
    orderList.innerHTML = `<tr><td colspan="5">Could not load orders. Check Firestore index/rules.</td></tr>`;
  }
}
