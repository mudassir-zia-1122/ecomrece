import { cart } from "./modules/cart-actions.js";
import { Orders } from "./modules/orders.js";
import { Email } from "./modules/email.js";
import { Auth } from "./modules/auth.js";
import {
  formatPrice,
  initHeader,
  injectFooter,
  initAuthButton,
  showToast,
} from "./modules/ui.js";
import { initLoader } from "./animations.js";

function renderSummary() {
  const items = cart.getItems();
  const listEl = document.querySelector(".checkout-items");
  const totalEl = document.querySelector(".checkout-total");

  if (!listEl) return;

  if (items.length === 0) {
    listEl.innerHTML = `<p class="empty-state">Your cart is empty. <a href="index.html">Continue shopping</a></p>`;
    document.querySelector(".btn-place-order")?.setAttribute("disabled", "true");
    return;
  }

  listEl.innerHTML = items
    .map(
      (item) => `
    <div class="checkout-summary__item">
      <span>${item.name} × ${item.quantity}</span>
      <span>${formatPrice(item.price * item.quantity)}</span>
    </div>
  `
    )
    .join("");

  if (totalEl) totalEl.textContent = formatPrice(cart.getTotal());
}

async function init() {
  initHeader();
  injectFooter();
  initAuthButton(Auth);

  await Promise.all([Orders.init(), Email.init()]);

  renderSummary();
  initLoader();

  const form = document.querySelector("#checkout-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const items = cart.getItems();
    if (items.length === 0) {
      showToast("Your cart is empty", "error");
      return;
    }

    const btn = form.querySelector("button[type=submit]");
    btn.textContent = "Processing...";
    btn.disabled = true;

    const formData = Object.fromEntries(new FormData(form));
    const user = Auth.getUser();

    const order = {
      userId: user?.uid || "guest",
      customerName: formData.name,
      customerEmail: formData.email,
      customerPhone: formData.phone,
      shippingAddress: `${formData.address}, ${formData.city}, ${formData.zip}`,
      items: items.map((i) => ({ ...i })),
      total: cart.getTotal(),
      paymentMethod: formData.payment || "cod",
    };

    try {
      const saved = await Orders.create(order);
      await Email.sendOrderNotification({ ...order, orderId: saved.orderId });

      if (formData.payment === "whatsapp") {
        const phone = "03705140238";
        const text = encodeURIComponent(
          `New Order ${saved.orderId}\n${order.customerName}\nTotal: $${order.total.toFixed(2)}\nItems: ${items.map((i) => `${i.name} x${i.quantity}`).join(", ")}`
        );
        window.open(`https://wa.me/${phone.replace(/^0/, "92")}?text=${text}`, "_blank");
      }

      cart.clear();
      showToast("Order placed successfully!");

      document.querySelector(".checkout-success")?.classList.add("active");
      form.style.display = "none";

      const successEl = document.querySelector(".checkout-success");
      if (successEl) {
        successEl.innerHTML = `
          <div class="checkout-card" style="text-align:center;padding:3rem">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="2" style="margin:0 auto 1rem">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <h2 style="margin-bottom:0.5rem">Order Confirmed!</h2>
            <p style="color:var(--color-text-muted);margin-bottom:1.5rem">
              Order ID: <strong>${saved.orderId}</strong><br/>
              A confirmation email has been sent.
            </p>
            <a href="orders.html" class="btn btn-primary">View Orders</a>
            <a href="index.html" class="btn btn-secondary" style="margin-left:0.5rem">Continue Shopping</a>
          </div>
        `;
      }
    } catch (err) {
      showToast("Failed to place order. Please try again.", "error");
      btn.textContent = "Place Order";
      btn.disabled = false;
    }
  });
}

init();
