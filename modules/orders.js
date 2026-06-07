import { COLLECTIONS } from "../config/firebase-config.js";
import { initFirebase, isFirebaseConfigured, getDb } from "./firebase-core.js";

const LOCAL_ORDERS_KEY = "mz_shop_orders";

function getLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLocalOrders(orders) {
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
}

export const Orders = {
  async init() {
    if (isFirebaseConfigured()) {
      await initFirebase();
    }
    return Boolean(getDb());
  },

  async create(orderData) {
    const order = {
      ...orderData,
      status: "pending",
      createdAt: Date.now(),
      orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
    };

    const db = getDb();
    if (!db) {
      const orders = getLocalOrders();
      orders.unshift(order);
      saveLocalOrders(orders);
      return order;
    }

    const { collection, addDoc } = await import(
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
    );
    const ref = await addDoc(collection(db, COLLECTIONS.orders), order);
    return { id: ref.id, ...order };
  },

  subscribeByUser(userId, callback) {
    const db = getDb();
    if (!db) {
      callback(getLocalOrders().filter((o) => o.userId === userId));
      return () => {};
    }

    let unsubscribe = () => {};

    (async () => {
      const { collection, query, where, onSnapshot } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
      );

      const q = query(collection(db, COLLECTIONS.orders), where("userId", "==", userId));

      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const orders = snapshot.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          callback(orders);
        },
        () => callback(getLocalOrders().filter((o) => o.userId === userId))
      );
    })();

    return () => unsubscribe();
  },

  getLocalByUser(userId) {
    return getLocalOrders().filter((o) => o.userId === userId);
  },
};
