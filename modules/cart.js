const CART_KEY = "mz_shop_cart";

export class Cart {
  constructor() {
    this.items = this.load();
    this.listeners = [];
  }

  load() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  save() {
    localStorage.setItem(CART_KEY, JSON.stringify(this.items));
    this.notify();
  }

  subscribe(fn) {
    this.listeners.push(fn);
    fn(this.items);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.items));
    document.dispatchEvent(new CustomEvent("cart:updated", { detail: this.items }));
  }

  getCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  findIndex(id) {
    return this.items.findIndex((item) => item.id === id);
  }

  add(product, quantity = 1) {
    const idx = this.findIndex(product.id);
    if (idx >= 0) {
      this.items[idx].quantity += quantity;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        quantity,
      });
    }
    this.save();
  }

  remove(id) {
    this.items = this.items.filter((item) => item.id !== id);
    this.save();
  }

  updateQuantity(id, quantity) {
    const idx = this.findIndex(id);
    if (idx < 0) return;
    if (quantity <= 0) {
      this.remove(id);
    } else {
      this.items[idx].quantity = quantity;
      this.save();
    }
  }

  clear() {
    this.items = [];
    this.save();
  }

  getItems() {
    return [...this.items];
  }
}
