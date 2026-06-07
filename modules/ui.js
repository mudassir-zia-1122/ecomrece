import { storeInfo } from "../config/emailjs-config.js";
import { optimizeImageUrl } from "../data/seed-products.js";
import { initTheme } from "./theme.js";

export function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

export function formatReviews(count) {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return count.toString();
}

export function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let stars = "";
  for (let i = 0; i < full; i++) stars += "★";
  if (half) stars += "½";
  return stars || "★";
}

export function showToast(message, type = "success") {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

export function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

function escapeHtml(text = "") {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function createProductCard(product, options = {}) {
  const { showActions = true } = options;
  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.id = product.id;
  const imageSrc = optimizeImageUrl(product.image);
  const categoryLabel = escapeHtml(product.category?.replace("For ", "") || "Shop");
  const shortDesc = escapeHtml((product.description || "").slice(0, 72) + ((product.description || "").length > 72 ? "…" : ""));

  card.innerHTML = `
    <a href="product.html?id=${encodeURIComponent(product.id)}" class="product-card__image">
      <img src="${imageSrc}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" width="640" height="640" />
      <span class="product-card__badge">${categoryLabel}</span>
    </a>
    <div class="product-card__body">
      <a href="product.html?id=${encodeURIComponent(product.id)}" class="product-card__title-link">
        <h3 class="product-card__title">${escapeHtml(product.name)}</h3>
      </a>
      <p class="product-card__price">${formatPrice(product.price)}</p>
      <div class="product-card__rating">
        <span class="stars" aria-hidden="true">${renderStars(product.rating)}</span>
        <span>${product.rating} (${formatReviews(product.reviews)} Reviews)</span>
      </div>
      ${shortDesc ? `<p class="product-card__desc">${shortDesc}</p>` : ""}
      ${
        showActions
          ? `<div class="product-card__actions">
        <button type="button" class="btn btn-card-add btn-add-cart" data-id="${escapeHtml(product.id)}">Add</button>
        <button type="button" class="btn btn-card-buy btn-buy-now" data-id="${escapeHtml(product.id)}">Buy</button>
      </div>`
          : ""
      }
    </div>
  `;

  return card;
}

export function initHeader() {
  initTheme();
  const header = document.querySelector(".header");
  if (!header) return;

  const path = window.location.pathname.split("/").pop() || "index.html";
  header.querySelectorAll(".header__nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  const menuBtn = header.querySelector(".mobile-menu-btn");
  const mobileNav = document.querySelector(".mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      mobileNav.classList.toggle("active");
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mobileNav.classList.remove("active"));
    });
  }

  const cartBtn = header.querySelector(".header__cart-btn");
  if (cartBtn) {
    cartBtn.addEventListener("click", () => {
      document.dispatchEvent(new CustomEvent("cart:open"));
    });
  }
}

export function initCartDrawer() {
  const overlay = document.querySelector(".cart-overlay");
  const drawer = document.querySelector(".cart-drawer");
  if (!overlay || !drawer) return;

  const open = () => {
    overlay.classList.add("active");
    drawer.classList.add("active");
    document.body.classList.add("no-scroll");
  };

  const close = () => {
    overlay.classList.remove("active");
    drawer.classList.remove("active");
    document.body.classList.remove("no-scroll");
  };

  overlay.addEventListener("click", close);
  drawer.querySelector(".cart-drawer__close")?.addEventListener("click", close);
  document.addEventListener("cart:open", open);
  document.addEventListener("cart:close", close);

  return { open, close };
}

export function updateCartBadge(count) {
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
    el.style.display = count > 0 ? "flex" : "none";
  });
}

export function initAuthButton(auth) {
  const btn = document.querySelector(".auth-btn");
  const userMenu = document.querySelector(".user-menu");
  if (!btn) return;

  auth.onAuthChange((user) => {
    if (user) {
      btn.textContent = user.displayName || user.email?.split("@")[0] || "Account";
      btn.href = user.role === "seller" ? "seller.html" : "orders.html";
      if (userMenu) {
        userMenu.innerHTML = `
          <a href="${user.role === "seller" ? "seller.html" : "orders.html"}">My ${user.role === "seller" ? "Dashboard" : "Orders"}</a>
          <button class="btn-logout btn btn-ghost btn-sm">Sign Out</button>
        `;
        userMenu.querySelector(".btn-logout")?.addEventListener("click", () => auth.signOut());
      }
    } else {
      btn.textContent = "Sign In";
      btn.href = "auth.html";
      if (userMenu) userMenu.innerHTML = "";
    }
  });
}

export function getFooterHTML() {
  const year = new Date().getFullYear();
  return `
    <footer class="footer">
      <div class="container">
        <div class="footer__grid">
          <div class="footer__brand">
            <div class="header__logo">${storeInfo.brand}</div>
            <p>Premium eCommerce experience with curated products, seamless shopping, and exceptional customer service.</p>
            <div class="footer__social">
              <a href="https://www.facebook.com/share/1AMfjAP9Pm/" target="_blank" rel="noopener" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              <a href="https://www.instagram.com/mudassirzia38?igsh=MXIyNXh0b3Vhbmc3bA==" target="_blank" rel="noopener" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.225-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
              </a>" target="_blank" rel="noopener" aria-label="Twitter">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="mailto:ziamudassir17@gmail.com" aria-label="Email">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </a>
            </div>
          </div>
          <div class="footer__col">
            <h4>About</h4>
            <a href="index.html#about">Our Story</a>
            <a href="index.html#about">Meet The Team</a>
            <a href="index.html#contact">Contact Us</a>
          </div>
          <div class="footer__col">
            <h4>Support</h4>
            <a href="index.html#contact">Contact Us</a>
            <a href="#">Shipping Information</a>
            <a href="#">Returns & Exchanges</a>
            <a href="#">FAQ</a>
          </div>
          <div class="footer__col">
            <h4>Connect</h4>
            <a href="mailto:${storeInfo.email}">${storeInfo.email}</a>
            <a href="tel:${storeInfo.phone}">${storeInfo.phone}</a>
            <a href="auth.html">Seller Portal</a>
            <a href="orders.html">My Orders</a>
          </div>
        </div>
        <div class="footer__bottom">
          <span>© ${year} ${storeInfo.name}. All Rights Reserved.</span>
          <div class="footer__legal">
            <a href="#">Terms of Service</a>
            <a href="#">Privacy Policy</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}

export function injectFooter() {
  const placeholder = document.querySelector("#footer");
  if (placeholder) placeholder.innerHTML = getFooterHTML();
}

export function initCommonUI(auth) {
  initHeader();
  injectFooter();
  if (auth) initAuthButton(auth);
}
