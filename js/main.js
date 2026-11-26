// main.js
// Orquesta: render de productos, filtros, modal carrito, formulario.

let allProducts = [];

document.addEventListener("DOMContentLoaded", async () => {
  allProducts = await fetchProducts();

  renderFeatured(allProducts);
  renderFilters(allProducts);
  renderProducts(allProducts);
  updateCartCount();
  bindEvents();
});

/* ---------- RENDER ---------- */
function renderFeatured(products) {
  const grid = document.getElementById("featured-grid");
  if (!grid) return;
  // Los 3 primeros como "destacados"
  grid.innerHTML = products
    .slice(0, 3)
    .map((p) => productCardHTML(p))
    .join("");
  attachAddButtons(grid);
}

function renderProducts(products) {
  const container = document.getElementById("product-container");
  if (!container) return;
  if (!products.length) {
    container.innerHTML = '<p class="loading">No hay productos en esta categoría.</p>';
    return;
  }
  container.innerHTML = products.map((p) => productCardHTML(p)).join("");
  attachAddButtons(container);
}

function productCardHTML(p) {
  const img = p.image || "./assets/img/placeholder.png";
  const price = Number(p.price).toFixed(2);
  return `
    <article class="product-card">
      <img src="${img}" alt="${escapeHtml(p.title)}" class="product-img" loading="lazy">
      <div class="product-content">
        <span class="product-category">${escapeHtml(p.category || "general")}</span>
        <h4 class="product-title">${escapeHtml(p.title)}</h4>
        <p class="product-description">${escapeHtml(p.description || "")}</p>
        <p class="product-price"><span>$</span> <span>${price}</span></p>
        <button type="button" class="product-button" data-id="${p.id}">Agregar al carrito</button>
      </div>
    </article>
  `;
}

function attachAddButtons(root) {
  root.querySelectorAll(".product-button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const product = allProducts.find((p) => p.id === id);
      if (!product) return;
      addToCart(product);
      renderCartModal();
      btn.textContent = "¡Agregado!";
      setTimeout(() => (btn.textContent = "Agregar al carrito"), 900);
    });
  });
}

/* ---------- FILTROS ---------- */
function renderFilters(products) {
  const filtersEl = document.getElementById("filters");
  if (!filtersEl) return;
  const categories = ["todas", ...new Set(products.map((p) => p.category))];
  filtersEl.innerHTML = categories
    .map(
      (cat, i) =>
        `<button type="button" data-cat="${cat}" class="${i === 0 ? "active" : ""}">${cat}</button>`
    )
    .join("");

  filtersEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      filtersEl.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.cat;
      const filtered =
        cat === "todas" ? allProducts : allProducts.filter((p) => p.category === cat);
      renderProducts(filtered);
    });
  });
}

/* ---------- MODAL CARRITO ---------- */
function bindEvents() {
  document.getElementById("cart-toggle")?.addEventListener("click", () => {
    renderCartModal();
    document.getElementById("cart-modal").classList.add("open");
  });

  document.getElementById("cart-close")?.addEventListener("click", () => {
    document.getElementById("cart-modal").classList.remove("open");
  });

  document.getElementById("cart-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "cart-modal") {
      e.target.classList.remove("open");
    }
  });

  document.getElementById("clear-cart-btn")?.addEventListener("click", () => {
    if (confirm("¿Vaciar el carrito?")) {
      clearCart();
      renderCartModal();
    }
  });

  document.getElementById("checkout-btn")?.addEventListener("click", () => {
    const cart = getCart();
    if (!cart.length) return alert("Tu carrito está vacío.");
    alert(`¡Gracias por tu compra! Total: $${getCartTotal().toFixed(2)}`);
    clearCart();
    renderCartModal();
  });

  // Formulario
  document.getElementById("contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const status = document.getElementById("form-status");
    if (status) {
      status.textContent = "¡Mensaje enviado! Te responderemos a la brevedad.";
      e.target.reset();
      setTimeout(() => (status.textContent = ""), 4000);
    }
  });
}

function renderCartModal() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!container || !totalEl) return;

  const cart = getCart();
  if (!cart.length) {
    container.innerHTML = '<p class="cart-empty">Tu carrito está vacío.</p>';
    totalEl.textContent = "$0.00";
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${escapeHtml(item.title)}">
        <div class="cart-item-info">
          <h4>${escapeHtml(item.title)}</h4>
          <small>$${item.price.toFixed(2)} c/u</small>
        </div>
        <div class="cart-item-qty">
          <button data-id="${item.id}" data-delta="-1">−</button>
          <span>${item.qty}</span>
          <button data-id="${item.id}" data-delta="1">+</button>
        </div>
        <button class="cart-remove" data-id="${item.id}" aria-label="Eliminar">🗑️</button>
      </div>
    `
    )
    .join("");

  container.querySelectorAll(".cart-item-qty button").forEach((btn) => {
    btn.addEventListener("click", () => {
      updateQty(Number(btn.dataset.id), Number(btn.dataset.delta));
      renderCartModal();
    });
  });

  container.querySelectorAll(".cart-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeFromCart(Number(btn.dataset.id));
      renderCartModal();
    });
  });

  totalEl.textContent = `$${getCartTotal().toFixed(2)}`;
}

/* ---------- UTIL ---------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}