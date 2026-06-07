import { Products } from "./modules/products.js";
import { Auth } from "./modules/auth.js";
import { Email } from "./modules/email.js";
import { cart, initCartActions } from "./modules/cart-actions.js";
import { RECOMMENDATIONS, optimizeImageUrl } from "./data/seed-products.js";
import {
  createProductCard,
  formatPrice,
  initHeader,
  initCartDrawer,
  injectFooter,
  initAuthButton,
  showToast,
} from "./modules/ui.js";
import { initLoader, animateHero, animateProductCards, animateSections, initScrollHeader } from "./animations.js";

let currentCategory = "All Product";
let currentSearch = "";
let currentSort = "default";
let currentPage = 1;
const PER_PAGE = 12;

function renderCartItems() {
  const container = document.querySelector(".cart-drawer__body");
  const totalEl = document.querySelector(".cart-total-amount");
  if (!container) return;

  const items = cart.getItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
        </svg>
        <p>Your cart is empty.</p>
      </div>`;
  } else {
    container.innerHTML = items
      .map(
        (item) => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item__image"><img src="${optimizeImageUrl(item.image, 128)}" alt="${item.name}" loading="lazy" decoding="async" /></div>
        <div class="cart-item__info">
          <p class="cart-item__name">${item.name}</p>
          <p class="cart-item__price">${formatPrice(item.price)}</p>
          <div class="cart-item__qty">
            <button type="button" class="qty-minus" data-id="${item.id}">−</button>
            <span>${item.quantity}</span>
            <button type="button" class="qty-plus" data-id="${item.id}">+</button>
          </div>
          <button type="button" class="cart-item__remove btn-remove" data-id="${item.id}">Remove</button>
        </div>
      </div>`
      )
      .join("");
  }

  if (totalEl) totalEl.textContent = formatPrice(cart.getTotal());
}

function renderCategories() {
  const lists = document.querySelectorAll(".category-list");
  const categories = Products.getCategories();

  lists.forEach((list) => {
    list.innerHTML = categories
      .map(
        (cat) => `
      <li class="category-item ${cat.name === currentCategory ? "active" : ""}" data-category="${cat.name}">
        <span>${cat.name}</span>
        <span class="category-item__count">${cat.count}</span>
      </li>`
      )
      .join("");
  });

  document.querySelectorAll(".category-item").forEach((item) => {
    item.addEventListener("click", () => {
      currentCategory = item.dataset.category;
      currentPage = 1;
      renderCategories();
      renderProducts();
    });
  });
}

function renderProducts() {
  const grid = document.querySelector(".products-grid");
  const countEl = document.querySelector(".products-count");
  const pagination = document.querySelector(".pagination");
  if (!grid) return;

  const { items, total, totalPages, page } = Products.filter({
    category: currentCategory,
    search: currentSearch,
    sort: currentSort,
    page: currentPage,
    perPage: PER_PAGE,
  });

  grid.innerHTML = "";

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="products-empty">
        <p>No products found${currentSearch.trim() ? ` for "<strong>${currentSearch}</strong>"` : ""}.</p>
        <p style="margin-top:0.5rem;font-size:0.9rem">Try a different search term or category.</p>
      </div>`;
  } else {
    items.forEach((product) => grid.appendChild(createProductCard(product)));
    animateProductCards(grid);
  }

  if (countEl) {
    if (currentSearch.trim()) {
      countEl.innerHTML = `Found <span class="search-highlight">${total}</span> product${total === 1 ? "" : "s"} matching "<strong>${currentSearch}</strong>"`;
    } else {
      countEl.textContent = `Showing ${items.length} of ${total} products`;
    }
  }

  if (pagination) {
    pagination.innerHTML = `
      <button type="button" class="page-prev" ${page <= 1 ? "disabled" : ""}>Prev</button>
      ${Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
        const p = i + 1;
        return `<button type="button" class="page-num ${p === page ? "active" : ""}" data-page="${p}">${p}</button>`;
      }).join("")}
      <button type="button" class="page-next" ${page >= totalPages ? "disabled" : ""}>Next</button>`;

    pagination.querySelector(".page-prev")?.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage--;
        renderProducts();
        document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    pagination.querySelector(".page-next")?.addEventListener("click", () => {
      if (currentPage < totalPages) {
        currentPage++;
        renderProducts();
        document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    pagination.querySelectorAll(".page-num").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentPage = parseInt(btn.dataset.page, 10);
        renderProducts();
      });
    });
  }
}

function applySearch(value, scrollToShop = false) {
  currentSearch = value;
  currentPage = 1;
  document.querySelectorAll(".search-input").forEach((input) => {
    input.value = value;
  });
  renderProducts();
  if (scrollToShop) {
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderRecommendations() {
  const grid = document.querySelector(".recommendations__grid");
  if (!grid) return;
  grid.innerHTML = "";
  RECOMMENDATIONS.forEach((product) => {
    grid.appendChild(createProductCard({ ...product, id: product.id }));
  });
}

function initSearch() {
  document.querySelectorAll(".search-input").forEach((input) => {
    input.addEventListener("input", (e) => {
      const fromHero = e.target.closest(".hero") !== null;
      applySearch(e.target.value, fromHero && e.target.value.trim().length > 0);
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applySearch(e.target.value, true);
      }
    });
  });
}

function initSort() {
  document.querySelector(".sort-select")?.addEventListener("change", (e) => {
    currentSort = e.target.value;
    currentPage = 1;
    renderProducts();
  });
}

function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    const originalText = btn.textContent;
    btn.textContent = "Sending...";
    btn.disabled = true;

    try {
      const data = Object.fromEntries(new FormData(form));
      await Email.sendContact(data);
      showToast("Message sent successfully!");
      form.reset();
    } catch {
      showToast("Failed to send message. Please try again.", "error");
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  });
}

function initMobileFilter() {
  const btn = document.querySelector(".mobile-filter-btn");
  const drawer = document.querySelector(".filter-drawer");
  const overlay = document.querySelector(".filter-overlay");
  if (!btn || !drawer) return;

  const open = () => {
    drawer.classList.add("active");
    overlay?.classList.add("active");
    document.body.classList.add("no-scroll");
  };

  const close = () => {
    drawer.classList.remove("active");
    overlay?.classList.remove("active");
    document.body.classList.remove("no-scroll");
  };

  btn.addEventListener("click", open);
  overlay?.addEventListener("click", close);
  drawer.querySelector(".filter-close")?.addEventListener("click", close);
}

async function init() {
  initHeader();
  initCartDrawer();
  injectFooter();
  initAuthButton(Auth);

  await Promise.all([Products.init(), Email.init(), Auth.init()]);

  renderCategories();
  renderProducts();
  renderRecommendations();
  renderCartItems();
  initCartActions(renderCartItems);

  initSearch();
  initSort();
  initContactForm();
  initMobileFilter();
  initScrollHeader();

  initLoader(() => {
    animateHero();
    animateSections();
  });

  Products.subscribe(() => {
    renderCategories();
    renderProducts();
  });
}

init();
