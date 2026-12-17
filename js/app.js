// Número de WhatsApp. Para celulares de Argentina el formato de wa.me es:
// 54 + 9 + código de área + número (sin 0 ni 15). Si algún pedido no te llega,
// ese "9" es lo primero para revisar.
const WHATSAPP_NUMBER = "5492616633340";

// Versión del número para MOSTRAR en la página (no afecta el link de WhatsApp).
// Actualizala a mano si cambiás WHATSAPP_NUMBER.
const WHATSAPP_DISPLAY = "+54 9 261 663-3340";

// El catálogo (PRODUCTS) ahora vive en js/products.js — index.html lo carga
// antes que este archivo. Para agregar un producto nuevo usá admin.html.

// El "-v2" descarta los carritos guardados con el catálogo viejo (se vació y
// los ids p1, p2... se vuelven a usar para camisetas distintas). Si algún día
// volvés a vaciar el catálogo, subile el número (v3, v4...).
const CART_STORAGE_KEY = "kore-camisetas-cart-v2";

const money = (n) => "$" + n.toLocaleString("es-AR");

// Escapa texto antes de meterlo en HTML: un nombre como Boca "Xeneize"
// rompería un alt="..." y un < podría inyectar código en la página.
function esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function jerseySvg(primary, secondary) {
  return `
    <svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 10 L8 24 L18 44 L30 37 L30 112 L70 112 L70 37 L82 44 L92 24 L70 10
               C68 18 60 22 50 22 C40 22 32 18 30 10 Z"
            fill="${primary}" stroke="${secondary}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M38 12 C41 19 45 23 50 23 C55 23 59 19 62 12"
            fill="none" stroke="${secondary}" stroke-width="2.5" />
      <rect x="29" y="40" width="4" height="70" fill="${secondary}" opacity="0.55" />
      <rect x="67" y="40" width="4" height="70" fill="${secondary}" opacity="0.55" />
      <circle cx="50" cy="62" r="11" fill="${secondary}" opacity="0.9" />
      <text x="50" y="67" font-size="13" font-weight="700" text-anchor="middle" fill="${primary}">10</text>
    </svg>`;
}

function productImages(p) {
  if (p.images && p.images.length) return p.images;
  if (p.image) return [p.image];
  return null;
}

// Link a la página de detalle de cada camiseta (producto.html?id=p1).
const productUrl = (p) => `producto.html?id=${encodeURIComponent(p.id)}`;

function productMedia(p) {
  const images = productImages(p);
  if (!images) return `<a class="product-media-link" href="${productUrl(p)}" aria-label="Ver ${esc(p.name)}">${jerseySvg(p.primary, p.secondary)}</a>`;

  const dots = images.length > 1
    ? `<div class="gallery-dots">
        ${images.map((_, i) => `<button type="button" class="gallery-dot${i === 0 ? " active" : ""}" data-id="${p.id}" data-index="${i}" aria-label="Foto ${i + 1}"></button>`).join("")}
      </div>`
    : "";

  return `<a class="product-media-link" href="${productUrl(p)}" aria-label="Ver ${esc(p.name)}">
      <img class="gallery-img" id="media-${p.id}" src="${images[0]}" alt="${esc(p.name)}" loading="lazy" />
    </a>${dots}`;
}

function productControls(p) {
  if (p.sizes.length === 0) {
    return `<button class="btn btn-add" disabled>Sin stock</button>`;
  }
  return `
    <select class="size-select" id="size-${p.id}">
      ${p.sizes.map((s) => `<option value="${s}">${s}</option>`).join("")}
    </select>
    <button class="btn btn-add" data-id="${p.id}">Agregar</button>`;
}

// --- Pestañas del catálogo: Todas / Retro / Temporada ---
// "retro": true en products.js (casilla "Camiseta retro" del admin).
const CATALOG_FILTERS = {
  todas: () => true,
  retro: (p) => p.retro === true,
  temporada: (p) => p.retro !== true,
};
let catalogFilter = "todas";

// El link #retro (menú de arriba, o compartido por Instagram/WhatsApp)
// abre el catálogo ya filtrado.
function filterFromHash() {
  const name = location.hash.slice(1);
  return CATALOG_FILTERS[name] && name !== "todas" ? name : null;
}

function setCatalogFilter(name) {
  catalogFilter = CATALOG_FILTERS[name] ? name : "todas";
  document.querySelectorAll(".catalog-tab").forEach((tab) => {
    const active = tab.dataset.filter === catalogFilter;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  renderProducts();
}

function initCatalogTabs() {
  const tabs = document.getElementById("catalogTabs");
  if (!tabs) return;
  tabs.hidden = PRODUCTS.length === 0;

  tabs.querySelectorAll(".catalog-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const name = tab.dataset.filter;
      // Actualiza la dirección sin saltar, así se puede copiar y compartir.
      history.replaceState(null, "", name === "todas" ? location.pathname + location.search : `#${name}`);
      setCatalogFilter(name);
    });
  });

  const showFiltered = (name) => {
    setCatalogFilter(name);
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Link "Retro" del menú: filtra y baja al catálogo (aunque ya esté en #retro).
  document.querySelectorAll('a[href="#retro"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      history.replaceState(null, "", "#retro");
      showFiltered("retro");
    });
  });
  // "Catálogo" y "Ver catálogo" muestran todas otra vez.
  document.querySelectorAll('a[href="#catalogo"]').forEach((link) => {
    link.addEventListener("click", () => setCatalogFilter("todas"));
  });
  window.addEventListener("hashchange", () => {
    const name = filterFromHash();
    if (name) showFiltered(name);
  });

  const initial = filterFromHash();
  if (initial) showFiltered(initial);
  else setCatalogFilter("todas");
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return; // en producto.html no hay grilla de catálogo

  if (PRODUCTS.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty">
        <p class="catalog-empty-title">Estamos cargando camisetas nuevas ⚽</p>
        <p>Muy pronto vas a ver acá todo el catálogo. Mientras tanto, escribinos por WhatsApp y te contamos qué hay disponible.</p>
        <a class="btn btn-whatsapp" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">💬 Consultar por WhatsApp</a>
      </div>`;
    return;
  }

  const visible = PRODUCTS.filter(CATALOG_FILTERS[catalogFilter]);
  if (visible.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty">
        <p class="catalog-empty-title">Estamos sumando camisetas a esta sección</p>
        <p>Escribinos por WhatsApp y te contamos cuáles tenemos disponibles.</p>
      </div>`;
    return;
  }

  grid.innerHTML = visible.map((p) => {
    const soldOut = p.sizes.length === 0;
    const badge = soldOut ? "Agotado" : p.badge;
    return `
    <div class="product-card${soldOut ? " product-card--sold-out" : ""}">
      ${badge ? `<span class="product-badge${soldOut ? " product-badge--sold-out" : ""}">${esc(badge)}</span>` : ""}
      <div class="product-media">${productMedia(p)}</div>
      <div class="product-body">
        <a class="product-name" href="${productUrl(p)}">${esc(p.name)}</a>
        <div class="product-price">${money(p.price)}</div>
        <div class="product-controls">
          ${productControls(p)}
        </div>
      </div>
    </div>
  `;
  }).join("");

  grid.querySelectorAll(".btn-add[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const size = document.getElementById(`size-${id}`).value;
      addToCart(id, size);
    });
  });

  grid.querySelectorAll(".gallery-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const id = dot.dataset.id;
      const index = Number(dot.dataset.index);
      const product = PRODUCTS.find((p) => p.id === id);
      const images = productImages(product);

      document.getElementById(`media-${id}`).src = images[index];
      dot.parentElement.querySelectorAll(".gallery-dot").forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
    });
  });
}

// --- Carrito ---
let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    // Si se borró un producto del catálogo, lo sacamos del carrito guardado:
    // si no, cartTotal() y renderCart() fallan al buscarle el precio.
    return saved.filter((item) => PRODUCTS.some((p) => p.id === item.productId));
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Si el navegador bloquea localStorage (modo privado, etc.) seguimos sin persistir.
  }
}

function addToCart(productId, size, qty = 1) {
  const existing = cart.find((i) => i.productId === productId && i.size === size);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ productId, size, qty });
  }
  saveCart();
  renderCart();
  bumpCartCount();
  showToast("Agregado al carrito ✓");
  openCart();
}

function changeQty(index, delta) {
  const item = cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
  renderCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function cartTotal() {
  return cart.reduce((sum, item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    return sum + product.price * item.qty;
  }, 0);
}

function renderCart() {
  const itemsEl = document.getElementById("cartItems");
  const countEl = document.getElementById("cartCount");
  const totalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  countEl.textContent = cart.reduce((n, i) => n + i.qty, 0);

  if (cart.length === 0) {
    itemsEl.innerHTML = `<p class="cart-empty">Todavía no agregaste camisetas.</p>`;
    checkoutBtn.disabled = true;
  } else {
    itemsEl.innerHTML = cart.map((item, index) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <span>${esc(product.name)}</span>
            <span class="cart-item-sub">Talle ${item.size} · ${money(product.price)} c/u</span>
          </div>
          <div class="cart-item-side">
            <div class="qty-stepper">
              <button class="qty-btn" data-action="dec" data-index="${index}" aria-label="Restar">−</button>
              <span>${item.qty}</span>
              <button class="qty-btn" data-action="inc" data-index="${index}" aria-label="Sumar">+</button>
            </div>
            <button class="cart-item-remove" data-index="${index}">Quitar</button>
          </div>
        </div>`;
    }).join("");
    checkoutBtn.disabled = false;

    itemsEl.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const index = Number(btn.dataset.index);
        changeQty(index, btn.dataset.action === "inc" ? 1 : -1);
      });
    });

    itemsEl.querySelectorAll(".cart-item-remove").forEach((btn) => {
      btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.index)));
    });
  }

  totalEl.textContent = money(cartTotal());
}

function bumpCartCount() {
  const countEl = document.getElementById("cartCount");
  countEl.classList.remove("bump");
  // Forzar reflow para poder re-disparar la animación en clicks consecutivos.
  void countEl.offsetWidth;
  countEl.classList.add("bump");
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => { toast.hidden = true; }, 200);
  }, 1800);
}

function openPanel(overlayEl, panelEl) {
  overlayEl.hidden = false;
  panelEl.hidden = false;
  requestAnimationFrame(() => {
    overlayEl.classList.add("show");
    panelEl.classList.add("show");
  });
}

function closePanel(overlayEl, panelEl) {
  overlayEl.classList.remove("show");
  panelEl.classList.remove("show");
  setTimeout(() => {
    overlayEl.hidden = true;
    panelEl.hidden = true;
  }, 220);
}

function openCart() {
  openPanel(document.getElementById("cartOverlay"), document.getElementById("cartPanel"));
}

function closeCart() {
  closePanel(document.getElementById("cartOverlay"), document.getElementById("cartPanel"));
}

function openSizeGuide() {
  openPanel(document.getElementById("sizeGuideOverlay"), document.getElementById("sizeGuideModal"));
}

function closeSizeGuide() {
  closePanel(document.getElementById("sizeGuideOverlay"), document.getElementById("sizeGuideModal"));
}

function buildWhatsappMessage() {
  const name = document.getElementById("customerName").value.trim();
  const lines = ["Hola! Quiero hacer este pedido:", ""];

  cart.forEach((item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    lines.push(`• ${item.qty}x ${product.name} - Talle ${item.size} - ${money(product.price * item.qty)}`);
  });

  lines.push("", `Total: ${money(cartTotal())}`);
  if (name) lines.push("", `Nombre: ${name}`);

  return lines.join("\n");
}

function sendOrderToWhatsapp() {
  if (cart.length === 0) return;
  const text = encodeURIComponent(buildWhatsappMessage());
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank");
}

// --- Init ---
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();  // producto.html: no hace nada; index.html: lo redibuja initCatalogTabs
  initCatalogTabs();
  renderCart();

  document.getElementById("cartBtn").addEventListener("click", openCart);
  document.getElementById("closeCartBtn").addEventListener("click", closeCart);
  document.getElementById("cartOverlay").addEventListener("click", closeCart);
  document.getElementById("checkoutBtn").addEventListener("click", sendOrderToWhatsapp);

  document.getElementById("sizeGuideBtn").addEventListener("click", openSizeGuide);
  document.getElementById("closeSizeGuideBtn").addEventListener("click", closeSizeGuide);
  document.getElementById("sizeGuideOverlay").addEventListener("click", closeSizeGuide);

  // Todos los links de WhatsApp (header y footer) salen del mismo número.
  document.querySelectorAll(".js-whatsapp-link").forEach((link) => {
    link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
  });

  document.getElementById("footerPhoneNumber").textContent = WHATSAPP_DISPLAY;
});
