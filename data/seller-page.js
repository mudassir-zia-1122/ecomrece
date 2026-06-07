import { Auth } from "./modules/auth.js";
import { Products } from "./modules/products.js";
import { CATEGORIES_LIST, optimizeImageUrl } from "./data/seed-products.js";
import {
  formatPrice,
  initCommonUI,
  showToast,
} from "./modules/ui.js";
import { initLoader } from "./animations.js";

function renderSellerProducts(products) {
  const container = document.querySelector(".seller-products");
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>No products yet. Add your first product above.</p></div>`;
    return;
  }

  container.innerHTML = products
    .map(
      (p) => `
    <div class="seller-product-row" data-id="${p.id}">
      <img src="${optimizeImageUrl(p.image, 120)}" alt="${p.name}" loading="lazy" />
      <div class="seller-product-row__info">
        <strong>${p.name}</strong>
        <p style="color:var(--color-text-muted);font-size:0.85rem">${p.category} · ${formatPrice(p.price)} · Stock: ${p.stock}</p>
      </div>
      <div class="seller-product-row__actions">
        <button class="btn btn-ghost btn-sm btn-edit" data-id="${p.id}">Edit</button>
        <button class="btn btn-ghost btn-sm btn-delete" data-id="${p.id}" style="color:var(--color-danger)">Delete</button>
      </div>
    </div>
  `
    )
    .join("");

  container.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (confirm("Delete this product?")) {
        try {
          await Products.remove(btn.dataset.id);
          showToast("Product deleted", "error");
        } catch {
          showToast("Failed to delete product", "error");
        }
      }
    });
  });

  container.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = Products.getById(btn.dataset.id);
      if (!product) return;
      const form = document.querySelector("#product-form");
      form.querySelector('[name="name"]').value = product.name;
      form.querySelector('[name="category"]').value = product.category;
      form.querySelector('[name="price"]').value = product.price;
      form.querySelector('[name="stock"]').value = product.stock;
      form.querySelector('[name="image"]').value = product.image;
      form.querySelector('[name="description"]').value = product.description;
      form.dataset.editId = product.id;
      form.querySelector(".btn-submit").textContent = "Update Product";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function populateCategories() {
  const select = document.querySelector('#product-form [name="category"]');
  if (!select) return;

  select.innerHTML = CATEGORIES_LIST.filter((c) => c !== "All Product")
    .map((c) => `<option value="${c}">${c}</option>`)
    .join("");
}

function bindProductForm() {
  const form = document.querySelector("#product-form");
  if (!form || form.dataset.bound) return;
  form.dataset.bound = "true";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = Auth.getUser();
    if (!user) {
      showToast("Please sign in as a seller", "error");
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    if (!data.name?.trim() || !data.description?.trim()) {
      showToast("Name and description are required", "error");
      return;
    }

    const productData = {
      name: data.name.trim(),
      category: data.category,
      price: parseFloat(data.price),
      stock: parseInt(data.stock, 10),
      image: data.image?.trim() || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
      description: data.description.trim(),
    };

    if (Number.isNaN(productData.price) || productData.price < 0) {
      showToast("Enter a valid price", "error");
      return;
    }

    const btn = form.querySelector(".btn-submit");
    const isEdit = Boolean(form.dataset.editId);
    btn.textContent = "Saving...";
    btn.disabled = true;

    try {
      if (isEdit) {
        await Products.update(form.dataset.editId, productData);
        delete form.dataset.editId;
        showToast("Product updated!");
      } else {
        await Products.add(productData, user.uid);
        showToast("Product added successfully!");
      }
      form.reset();
      btn.textContent = "Add Product";
      renderSellerProducts(Products.getBySeller(user.uid));
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to save product", "error");
    } finally {
      btn.disabled = false;
      if (!form.dataset.editId) btn.textContent = "Add Product";
      else btn.textContent = "Update Product";
    }
  });
}

async function init() {
  initCommonUI(Auth);
  populateCategories();
  bindProductForm();

  await Promise.all([Auth.init(), Products.init()]);
  initLoader();

  const statusEl = document.querySelector(".firebase-status");
  if (statusEl) {
    statusEl.textContent = Products.isUsingFirebase()
      ? "Connected to Firebase Firestore — products sync in real time."
      : "Demo mode — products save locally until Firebase credentials are added.";
  }

  Auth.onAuthChange((user) => {
    if (!user) {
      window.location.href = "auth.html";
      return;
    }
    if (user.role !== "seller") {
      window.location.href = "index.html";
      return;
    }

    const refresh = () => renderSellerProducts(Products.getBySeller(user.uid));
    refresh();
    Products.subscribe(refresh);
  });
}

init();
