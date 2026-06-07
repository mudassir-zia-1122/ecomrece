import { Products } from "./modules/products.js";
import { cart, initCartActions } from "./modules/cart-actions.js";
import { Auth } from "./modules/auth.js";
import {
  formatPrice,
  getQueryParam,
  initHeader,
  initCartDrawer,
  injectFooter,
  initAuthButton,
  showToast,
  createProductCard,
  renderStars,
} from "./modules/ui.js";
import { initLoader } from "./animations.js";
import { optimizeImageUrl, RECOMMENDATIONS } from "./data/seed-products.js";

function renderCartItems() {
  const container = document.querySelector(".cart-drawer__body");
  const totalEl = document.querySelector(".cart-total-amount");
  if (!container) return;

  const items = cart.getItems();
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>Your cart is empty.</p></div>`;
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

function renderProduct(product) {
  const container = document.querySelector(".product-detail");
  if (!container || !product) return;

  container.innerHTML = `
    <div class="container">
      <div class="product-detail__grid">
        <div class="product-detail__gallery">
          <img src="${optimizeImageUrl(product.image, 800)}" alt="${product.name}" loading="eager" decoding="async" width="800" height="800" />
        </div>
        <div class="product-detail__info">
          <p class="product-detail__category">${product.category}</p>
          <h1>${product.name}</h1>
          <div class="product-detail__rating">
            <span class="stars" style="color:var(--color-star)">${renderStars(product.rating)}</span>
            <span>${product.rating} (${product.reviews} Reviews)</span>
          </div>
          <p class="product-detail__price">${formatPrice(product.price)}</p>
          <p class="product-detail__desc">${product.description}</p>
          <p style="color:var(--color-text-muted);font-size:0.9rem;margin-bottom:1.5rem">
            ${product.stock > 0 ? `In Stock (${product.stock} available)` : "Out of Stock"}
          </p>
          <div class="product-detail__actions">
            <button type="button" class="btn btn-secondary btn-add-cart" data-id="${product.id}">Add to Cart</button>
            <button type="button" class="btn btn-primary btn-buy-now" data-id="${product.id}">Buy Now</button>
          </div>
        </div>
      </div>
      <section class="recommendations" style="padding-top:3rem">
        <div class="recommendations__header">
          <h2 class="section-title">Related Products</h2>
        </div>
        <div class="related-grid products-grid"></div>
      </section>
    </div>
  `;

  document.title = `${product.name} | Mudassir Zia Premium Shop`;

  const related = Products.getAll()
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const relatedGrid = container.querySelector(".related-grid");
  related.forEach((p) => relatedGrid.appendChild(createProductCard(p)));
}

async function init() {
  initHeader();
  initCartDrawer();
  injectFooter();
  initAuthButton(Auth);

  await Promise.all([Products.init(), Auth.init()]);

  const id = getQueryParam("id");
  const product = Products.getById(id) || RECOMMENDATIONS.find((p) => p.id === id);

  if (!product) {
    document.querySelector(".product-detail").innerHTML = `
      <div class="container empty-state" style="padding:6rem 0">
        <h2>Product not found</h2>
        <p style="margin:1rem 0"><a href="index.html" class="btn btn-primary">Back to Shop</a></p>
      </div>`;
    initLoader();
    return;
  }

  renderProduct(product);
  renderCartItems();
  initCartActions(renderCartItems);
  initLoader();

  Products.subscribe(() => {
    const updated = Products.getById(id);
    if (updated) renderProduct(updated);
  });
}

init();
