import { emailjsConfig, storeInfo } from "../config/emailjs-config.js";

let emailjsReady = false;

async function initEmailJS() {
  if (emailjsReady) return true;

  const isConfigured =
    emailjsConfig.publicKey && emailjsConfig.publicKey !== "YOUR_EMAILJS_PUBLIC_KEY";

  if (!isConfigured) return false;

  try {
    const emailjs = await import("https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.mjs");
    emailjs.init({ publicKey: emailjsConfig.publicKey });
    window._emailjs = emailjs;
    emailjsReady = true;
    return true;
  } catch (err) {
    console.warn("EmailJS init failed:", err);
    return false;
  }
}

export const Email = {
  async init() {
    return initEmailJS();
  },

  async sendContact({ name, email, message }) {
    await initEmailJS();

    const params = {
      from_name: name,
      from_email: email,
      message,
      to_email: storeInfo.email,
      store_name: storeInfo.brand,
    };

    if (!emailjsReady) {
      console.log("Contact form (demo mode):", params);
      return { success: true, demo: true };
    }

    return window._emailjs.send(emailjsConfig.serviceId, emailjsConfig.templates.contact, params);
  },

  async sendOrderNotification(order) {
    await initEmailJS();

    const itemsList = order.items
      .map((i) => `${i.name} x${i.quantity} - $${(i.price * i.quantity).toFixed(2)}`)
      .join("\n");

    const params = {
      order_id: order.orderId,
      customer_name: order.customerName,
      customer_email: order.customerEmail,
      customer_phone: order.customerPhone,
      shipping_address: order.shippingAddress,
      items: itemsList,
      total: `$${order.total.toFixed(2)}`,
      to_email: storeInfo.email,
      store_name: storeInfo.brand,
    };

    if (!emailjsReady) {
      console.log("Order notification (demo mode):", params);
      return { success: true, demo: true };
    }

    return window._emailjs.send(emailjsConfig.serviceId, emailjsConfig.templates.order, params);
  },
};
