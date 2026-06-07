import { Auth } from "./modules/auth.js";
import { Orders } from "./modules/orders.js";
import {
  formatPrice,
  initHeader,
  injectFooter,
  initAuthButton,
} from "./modules/ui.js";
import { initLoader } from "./animations.js";

function renderOrders(orders) {
  const container = document.querySelector(".orders-list");
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding:4rem">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin:0 auto 1rem;opacity:0.4">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
        </svg>
        <p>No orders yet.</p>
        <a href="index.html" class="btn btn-primary" style="margin-top:1rem">Start Shopping</a>
      </div>
    `;
    return;
  }

  container.innerHTML = orders
    .map(
      (order) => `
    <div class="order-card">
      <div class="order-card__header">
        <div>
          <strong>${order.orderId}</strong>
          <p style="font-size:0.8rem;color:var(--color-text-muted)">${new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        <span class="order-status order-status--${order.status}">${order.status}</span>
      </div>
      <div class="order-card__items">
        ${order.items.map((i) => `<p>${i.name} × ${i.quantity}</p>`).join("")}
      </div>
      <p class="order-card__total">Total: ${formatPrice(order.total)}</p>
      <p style="font-size:0.8rem;color:var(--color-text-dim);margin-top:0.5rem">Ship to: ${order.shippingAddress}</p>
    </div>
  `
    )
    .join("");
}

async function init() {
  initHeader();
  injectFooter();
  initAuthButton(Auth);

  await Orders.init();
  initLoader();

  Auth.onAuthChange((user) => {
    if (!user) {
      window.location.href = "auth.html";
      return;
    }

    const unsub = Orders.subscribeByUser(user.uid, renderOrders);
    window.addEventListener("beforeunload", unsub);
  });
}

init();
