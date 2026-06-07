import { COLLECTIONS } from "../config/firebase-config.js";
import { SEED_PRODUCTS, CATEGORIES_LIST } from "../data/seed-products.js";
import { initFirebase, isFirebaseConfigured, getDb } from "./firebase-core.js";

const LOCAL_PRODUCTS_KEY = "mz_custom_products";

let unsubscribe = null;
const productListeners = [];
let cachedProducts = [];

function getLocalCustomProducts() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_PRODUCTS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLocalCustomProducts(products) {
  localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
}

function mergeLocalCatalog() {
  const custom = getLocalCustomProducts();
  const map = new Map();
  SEED_PRODUCTS.forEach((p) => map.set(p.id, p));
  custom.forEach((p) => map.set(p.id, p));
  return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function notifyListeners(products) {
  cachedProducts = products;
  productListeners.forEach((fn) => fn(products));
}

function normalizeProduct(data, id) {
  return {
    id,
    name: data.name || "Untitled Product",
    category: data.category || "For Home",
    price: Number(data.price) || 0,
    rating: Number(data.rating) || 4,
    reviews: Number(data.reviews) || 0,
    image: data.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
    description: data.description || "",
    stock: Number(data.stock) || 0,
    featured: Boolean(data.featured),
    sellerId: data.sellerId || "demo_seller",
    createdAt: data.createdAt || Date.now(),
  };
}

async function listenFirestore() {
  const db = getDb();
  if (!db) return mergeLocalCatalog();

  const { collection, onSnapshot } = await import(
    "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
  );

  if (unsubscribe) unsubscribe();

  return new Promise((resolve) => {
    unsubscribe = onSnapshot(
      collection(db, COLLECTIONS.products),
      (snapshot) => {
        const products = snapshot.docs
          .map((docSnap) => normalizeProduct(docSnap.data(), docSnap.id))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        notifyListeners(products);
        resolve(products);
      },
      (error) => {
        console.warn("Firestore products listener error:", error);
        const fallback = mergeLocalCatalog();
        notifyListeners(fallback);
        resolve(fallback);
      }
    );
  });
}

export const Products = {
  async init() {
    if (isFirebaseConfigured()) {
      const { ready } = await initFirebase();
      if (ready) {
        return listenFirestore();
      }
    }

    const local = mergeLocalCatalog();
    notifyListeners(local);
    return local;
  },

  isUsingFirebase() {
    return isFirebaseConfigured() && Boolean(getDb());
  },

  subscribe(fn) {
    productListeners.push(fn);
    fn(cachedProducts);
    return () => {
      const idx = productListeners.indexOf(fn);
      if (idx >= 0) productListeners.splice(idx, 1);
    };
  },

  getAll() {
    return [...cachedProducts];
  },

  getById(id) {
    if (!id) return null;
    return cachedProducts.find((p) => p.id === id) || null;
  },

  getCategories() {
    const counts = {};
    cachedProducts.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    return CATEGORIES_LIST.map((cat) => ({
      name: cat,
      count: cat === "All Product" ? cachedProducts.length : counts[cat] || 0,
    })).filter((c) => c.name === "All Product" || c.count > 0);
  },

  filter({ category = "All Product", search = "", sort = "default", page = 1, perPage = 12 } = {}) {
    let filtered = [...cachedProducts];

    if (category && category !== "All Product") {
      filtered = filtered.filter((p) => p.category === category);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    switch (sort) {
      case "price-asc":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        filtered.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const start = (page - 1) * perPage;

    return {
      items: filtered.slice(start, start + perPage),
      total: filtered.length,
      totalPages,
      page,
    };
  },

  getFeatured() {
    return cachedProducts.filter((p) => p.featured).slice(0, 8);
  },

  async add(product, sellerId) {
    const payload = normalizeProduct({ ...product, sellerId }, `prod_${Date.now()}`);

    if (getDb()) {
      const { collection, addDoc } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
      );
      const { id: _id, ...data } = payload;
      const ref = await addDoc(collection(getDb(), COLLECTIONS.products), data);
      return { ...payload, id: ref.id };
    }

    const custom = getLocalCustomProducts();
    custom.unshift(payload);
    saveLocalCustomProducts(custom);

    const merged = mergeLocalCatalog();
    notifyListeners(merged);
    return payload;
  },

  async update(id, data) {
    if (getDb()) {
      const { doc, updateDoc } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
      );
      await updateDoc(doc(getDb(), COLLECTIONS.products, id), data);
      return;
    }

    const custom = getLocalCustomProducts();
    const seedIds = new Set(SEED_PRODUCTS.map((p) => p.id));
    const idx = custom.findIndex((p) => p.id === id);

    if (idx >= 0) {
      custom[idx] = { ...custom[idx], ...data };
      saveLocalCustomProducts(custom);
    } else if (seedIds.has(id)) {
      const seedProduct = SEED_PRODUCTS.find((p) => p.id === id);
      custom.unshift({ ...seedProduct, ...data, id });
      saveLocalCustomProducts(custom);
    }

    notifyListeners(mergeLocalCatalog());
  },

  async remove(id) {
    if (getDb()) {
      const { doc, deleteDoc } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
      );
      await deleteDoc(doc(getDb(), COLLECTIONS.products, id));
      return;
    }

    const custom = getLocalCustomProducts().filter((p) => p.id !== id);
    saveLocalCustomProducts(custom);
    notifyListeners(mergeLocalCatalog());
  },

  getBySeller(sellerId) {
    return cachedProducts.filter((p) => p.sellerId === sellerId);
  },
};
