import { Cart } from "./cart.js";
import { Products } from "./products.js";
import { RECOMMENDATIONS } from "../data/seed-products.js";
import { showToast, updateCartBadge } from "./ui.js";

/** Single cart instance shared across all pages */
export const cart = new Cart();

export function resolveProduct(id) {
  if (!id) return null;
  return Products.getById(id) || RECOMMENDATIONS.find((p) => p.id === id) || null;
}

function handleAdd(product) {
  cart.add(product);
  showToast(`${product.name} added to cart`);
  updateCartBadge(cart.getCount());
  document.dispatchEvent(new CustomEvent("cart:open-hint"));
}

export function initCartActions(renderCartItems) {
  if (document.body.dataset.cartActionsBound) return;
  document.body.dataset.cartActionsBound = "true";

  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest(".btn-add-cart");
    const buyBtn = e.target.closest(".btn-buy-now");
    const removeBtn = e.target.closest(".btn-remove");
    const minusBtn = e.target.closest(".qty-minus");
    const plusBtn = e.target.closest(".qty-plus");

    if (addBtn) {
      e.preventDefault();
      e.stopPropagation();
      const product = resolveProduct(addBtn.dataset.id);
      if (!product) {
        showToast("Could not add this product. Please try again.", "error");
        return;
      }
      handleAdd(product);
      renderCartItems?.();
      return;
    }

    if (buyBtn) {
      e.preventDefault();
      e.stopPropagation();
      const product = resolveProduct(buyBtn.dataset.id);
      if (!product) {
        showToast("Could not purchase this product. Please try again.", "error");
        return;
      }
      cart.add(product);
      updateCartBadge(cart.getCount());
      window.location.href = "checkout.html";
      return;
    }

    if (removeBtn) {
      e.preventDefault();
      cart.remove(removeBtn.dataset.id);
      showToast("Item removed from cart", "error");
      renderCartItems?.();
      return;
    }

    if (minusBtn) {
      e.preventDefault();
      const item = cart.getItems().find((i) => i.id === minusBtn.dataset.id);
      if (item) cart.updateQuantity(item.id, item.quantity - 1);
      renderCartItems?.();
      return;
    }

    if (plusBtn) {
      e.preventDefault();
      const item = cart.getItems().find((i) => i.id === plusBtn.dataset.id);
      if (item) cart.updateQuantity(item.id, item.quantity + 1);
      renderCartItems?.();
      return;
    }
  });

  document.querySelector(".btn-checkout")?.addEventListener("click", (e) => {
    e.preventDefault();
    if (cart.getCount() === 0) {
      showToast("Your cart is empty", "error");
      return;
    }
    window.location.href = "checkout.html";
  });

  cart.subscribe(() => {
    renderCartItems?.();
    updateCartBadge(cart.getCount());
  });

  updateCartBadge(cart.getCount());
}
