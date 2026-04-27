(function () {
  const CART_KEY = "rerecord-cart";

  function readCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function writeCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function getCatalog() {
    return Array.isArray(window.PRODUCT_CATALOG) ? window.PRODUCT_CATALOG : [];
  }

  function getProductBySlug(slug) {
    return getCatalog().find((item) => item.slug === slug) || null;
  }

  function getCartCount() {
    return readCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  }

  function getDetailedCart() {
    return readCart()
      .map((item) => {
        const product = getProductBySlug(item.slug);
        if (!product) return null;
        const quantity = Math.max(1, Number(item.quantity || 1));
        return {
          ...item,
          product,
          quantity,
          subtotal: product.price * quantity
        };
      })
      .filter(Boolean);
  }

  function formatPrice(value) {
    return value.toLocaleString("vi-VN") + " ₫";
  }

  function syncCartBadge() {
    const badge = document.querySelector(".nav-cart-count");
    if (!badge) return;
    const count = getCartCount();
    badge.textContent = count;
    badge.hidden = count <= 0;
  }

  function ensureCartLink() {
    const nav = document.querySelector("nav");
    if (!nav || nav.querySelector(".nav-cart-link")) return;

    const link = document.createElement("a");
    link.href = "cart.html";
    link.className = "nav-cart-link";
    link.setAttribute("aria-label", "Giỏ hàng");
    link.innerHTML = `
      <span class="nav-cart-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="9" cy="20" r="1.6"></circle>
          <circle cx="18" cy="20" r="1.6"></circle>
          <path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H7.2"></path>
        </svg>
      </span>
      <span class="nav-cart-count" hidden>0</span>
    `;

    nav.appendChild(link);
    syncCartBadge();
  }

  function announce(message) {
    if (typeof window.showToast === "function") {
      window.showToast(message);
      return;
    }

    const existing = document.querySelector(".toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("hide");
      setTimeout(() => toast.remove(), 300);
    }, 2200);
  }

  function addToCart(slug, quantity) {
    const product = getProductBySlug(slug);
    if (!product) return false;

    const nextQuantity = Math.max(1, Number(quantity || 1));
    const cart = readCart();
    const existing = cart.find((item) => item.slug === slug);

    if (existing) {
      existing.quantity += nextQuantity;
    } else {
      cart.push({ slug, quantity: nextQuantity });
    }

    writeCart(cart);
    syncCartBadge();
    return true;
  }

  function updateQuantity(slug, quantity) {
    const cart = readCart();
    const item = cart.find((entry) => entry.slug === slug);
    if (!item) return;

    if (quantity <= 0) {
      removeFromCart(slug);
      return;
    }

    item.quantity = quantity;
    writeCart(cart);
    syncCartBadge();
    renderCartPage();
  }

  function removeFromCart(slug) {
    const cart = readCart().filter((item) => item.slug !== slug);
    writeCart(cart);
    syncCartBadge();
    renderCartPage();
  }

  function bindAddToCart() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-add-to-cart]");
      if (!button) return;

      event.preventDefault();
      const slug = button.getAttribute("data-add-to-cart");
      const ok = addToCart(slug, 1);
      if (!ok) return;

      const product = getProductBySlug(slug);
      announce(`Đã thêm "${product.name}" vào giỏ hàng`);
    });
  }

  function bindCartPageEvents() {
    document.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-cart-action]");
      if (!actionButton) return;

      const slug = actionButton.getAttribute("data-slug");
      const action = actionButton.getAttribute("data-cart-action");
      const item = readCart().find((entry) => entry.slug === slug);
      const currentQuantity = Number(item?.quantity || 1);

      if (action === "increase") updateQuantity(slug, currentQuantity + 1);
      if (action === "decrease") updateQuantity(slug, currentQuantity - 1);
      if (action === "remove") removeFromCart(slug);
    });
  }

  function renderCartPage() {
    const root = document.getElementById("cart-page");
    if (!root) return;

    const items = getDetailedCart();
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    if (!items.length) {
      root.innerHTML = `
        <div class="cart-empty">
          <p>Giỏ hàng của bạn đang trống.</p>
          <a class="btn-primary" href="DiaThan.html">Tiếp tục mua sắm</a>
        </div>
      `;
      const totalEl = document.getElementById("cart-total");
      if (totalEl) totalEl.textContent = formatPrice(0);
      return;
    }

    root.innerHTML = items.map((item) => `
      <article class="cart-item">
        <a class="cart-item-image" href="product-detail.html?slug=${item.product.slug}">
          <img src="${item.product.image}" alt="${item.product.name}">
        </a>
        <div class="cart-item-copy">
          <p class="cart-item-format">${item.product.format}</p>
          <h2 class="cart-item-title">
            <a href="product-detail.html?slug=${item.product.slug}">${item.product.name}</a>
          </h2>
          <p class="cart-item-artist">${item.product.artist}</p>
          <p class="cart-item-price">${formatPrice(item.product.price)}</p>
        </div>
        <div class="cart-item-controls">
          <div class="cart-qty">
            <button type="button" data-cart-action="decrease" data-slug="${item.product.slug}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-slug="${item.product.slug}">+</button>
          </div>
          <p class="cart-item-subtotal">${formatPrice(item.subtotal)}</p>
          <button type="button" class="cart-remove" data-cart-action="remove" data-slug="${item.product.slug}">Xóa</button>
        </div>
      </article>
    `).join("");

    const totalEl = document.getElementById("cart-total");
    if (totalEl) totalEl.textContent = formatPrice(total);
  }

  window.ReRecordCart = {
    addToCart,
    readCart,
    getDetailedCart,
    renderCartPage,
    syncCartBadge
  };

  document.addEventListener("DOMContentLoaded", () => {
    ensureCartLink();
    syncCartBadge();
    bindAddToCart();
    bindCartPageEvents();
    renderCartPage();
  });

  window.addEventListener("storage", () => {
    syncCartBadge();
    renderCartPage();
  });
})();
