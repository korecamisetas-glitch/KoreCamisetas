// Página de detalle de una camiseta: producto.html?id=p11
//
// Usa funciones y constantes de app.js (money, productImages, jerseySvg,
// productUrl, addToCart, WHATSAPP_NUMBER). Este archivo se carga ANTES que
// app.js, pero todo lo que usa de app.js se llama recién en DOMContentLoaded,
// cuando los dos archivos ya se cargaron. Y como este listener se registra
// primero, el botón de la guía de talles ya existe cuando app.js lo busca.

// Talles que se muestran siempre. Los que no estén en "sizes" del producto
// aparecen tachados (sin stock).
const ALL_SIZES = ["S", "M", "L", "XL"];

// Si un producto no tiene "description" en products.js, se muestra este texto.
const DEFAULT_DESCRIPTION =
  "Camiseta de fútbol con muy buena terminación. Elegí tu talle y confirmá tu pedido por WhatsApp. Si tenés dudas con la medida, mirá la guía de talles o escribinos.";

const MAX_QTY = 10;

const pd = {
  product: null,
  images: [],
  index: 0,
  size: null,
  qty: 1,
};

function getProductFromUrl() {
  const id = new URLSearchParams(window.location.search).get("id");
  return PRODUCTS.find((p) => p.id === id) || null;
}

// --- Render ---

function renderNotFound() {
  document.title = "Camiseta no encontrada · KORE Camisetas";
  document.getElementById("breadcrumbName").textContent = "No encontrada";
  document.getElementById("productDetail").innerHTML = `
    <div class="pd-not-found">
      <h1>No encontramos esa camiseta</h1>
      <p>Puede que el link esté mal o que ya no esté en el catálogo.</p>
      <a href="index.html#catalogo" class="btn btn-primary">Ver catálogo</a>
    </div>`;
}

function galleryHtml(p) {
  if (pd.images.length === 0) {
    return `<div class="pd-main pd-main--svg">${jerseySvg(p.primary, p.secondary)}</div>`;
  }

  const multi = pd.images.length > 1;
  return `
    <div class="pd-main" id="pdMain">
      <img id="pdMainImg" src="${pd.images[0]}" alt="${esc(p.name)} - foto 1" />
      <button type="button" class="pd-zoom" id="pdZoom" aria-label="Ver en pantalla completa">⤢</button>
      ${multi ? `
        <button type="button" class="pd-arrow pd-arrow--prev" id="pdPrev" aria-label="Foto anterior">‹</button>
        <button type="button" class="pd-arrow pd-arrow--next" id="pdNext" aria-label="Foto siguiente">›</button>
        <span class="pd-counter" id="pdCounter">1 / ${pd.images.length}</span>` : ""}
    </div>
    ${multi ? `
      <div class="pd-thumbs" id="pdThumbs">
        ${pd.images.map((src, i) => `
          <button type="button" class="pd-thumb${i === 0 ? " active" : ""}" data-index="${i}" aria-label="Ver foto ${i + 1}">
            <img src="${src}" alt="" loading="lazy" />
          </button>`).join("")}
      </div>` : ""}`;
}

function sizesHtml(p) {
  // Talles fijos + cualquier talle extra que tenga el producto (ej: XXL).
  const sizes = [...ALL_SIZES, ...p.sizes.filter((s) => !ALL_SIZES.includes(s))];
  return sizes.map((s) => {
    const available = p.sizes.includes(s);
    return `<button type="button" class="pd-size${available ? "" : " pd-size--out"}" data-size="${s}"
              ${available ? "" : 'disabled aria-label="Talle ' + s + ' sin stock"'}>${s}</button>`;
  }).join("");
}

function renderDetail(p) {
  const soldOut = p.sizes.length === 0;
  const badge = soldOut ? "Agotado" : p.badge;
  const description = p.description || DEFAULT_DESCRIPTION;

  document.title = `${p.name} · KORE Camisetas`;
  document.getElementById("breadcrumbName").textContent = p.name;

  document.getElementById("productDetail").innerHTML = `
    <article class="pd${soldOut ? " pd--sold-out" : ""}">
      <div class="pd-gallery">
        ${badge ? `<span class="product-badge${soldOut ? " product-badge--sold-out" : ""}">${esc(badge)}</span>` : ""}
        ${galleryHtml(p)}
      </div>

      <div class="pd-info">
        <h1 class="pd-title">${esc(p.name)}</h1>
        <div class="pd-price">${money(p.price)}</div>

        <p class="pd-description">${esc(description)}</p>

        <div class="pd-block">
          <div class="pd-block-head">
            <span class="pd-label">Talle <span id="pdSizeChosen" class="pd-size-chosen"></span></span>
            <button id="sizeGuideBtn" class="link-btn" type="button">📏 Guía de talles</button>
          </div>
          <div class="pd-sizes" id="pdSizes">${sizesHtml(p)}</div>
          ${soldOut ? `<p class="pd-hint">Esta camiseta está agotada. Escribinos y te avisamos cuando vuelva.</p>` : ""}
        </div>

        ${soldOut ? "" : `
        <div class="pd-block">
          <span class="pd-label">Cantidad</span>
          <div class="qty-stepper pd-qty">
            <button type="button" class="qty-btn" id="pdQtyDec" aria-label="Restar">−</button>
            <span id="pdQty">1</span>
            <button type="button" class="qty-btn" id="pdQtyInc" aria-label="Sumar">+</button>
          </div>
        </div>`}

        <div class="pd-actions">
          <button type="button" id="pdAdd" class="btn btn-add pd-add" ${soldOut ? "disabled" : ""}>
            ${soldOut ? "Sin stock" : "Elegí tu talle"}
          </button>
          <button type="button" id="pdWhatsapp" class="btn btn-whatsapp">
            💬 ${soldOut ? "Consultar por WhatsApp" : "Pedir por WhatsApp"}
          </button>
        </div>

        <ul class="pd-perks">
          <li>Envíos a todo el país</li>
          <li>Pedís y consultás por WhatsApp</li>
          <li>Las fotos son de esta camiseta, no de catálogo</li>
        </ul>
      </div>
    </article>`;
}

function renderRelated(current) {
  const others = PRODUCTS.filter((p) => p.id !== current.id && p.sizes.length > 0).slice(0, 4);
  if (others.length === 0) return;

  document.getElementById("relatedGrid").innerHTML = others.map((p) => {
    const images = productImages(p);
    const media = images
      ? `<img src="${images[0]}" alt="${esc(p.name)}" loading="lazy" />`
      : jerseySvg(p.primary, p.secondary);
    return `
      <a class="related-card" href="${productUrl(p)}">
        <div class="product-media">${media}</div>
        <div class="related-body">
          <span class="product-name">${esc(p.name)}</span>
          <span class="product-price">${money(p.price)}</span>
        </div>
      </a>`;
  }).join("");

  document.getElementById("relatedSection").hidden = false;
}

// --- Galería ---

function showImage(index) {
  const total = pd.images.length;
  if (total === 0) return;
  pd.index = (index + total) % total; // da la vuelta en los extremos

  const main = document.getElementById("pdMainImg");
  main.src = pd.images[pd.index];
  main.alt = `${pd.product.name} - foto ${pd.index + 1}`;

  const counter = document.getElementById("pdCounter");
  if (counter) counter.textContent = `${pd.index + 1} / ${total}`;

  document.querySelectorAll(".pd-thumb").forEach((t, i) => {
    t.classList.toggle("active", i === pd.index);
    if (i === pd.index) t.scrollIntoView({ block: "nearest", inline: "nearest" });
  });

  if (!document.getElementById("lightbox").hidden) updateLightbox();
}

// Deslizar con el dedo en el celular.
function enableSwipe(el, onPrev, onNext) {
  let startX = null;
  el.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  el.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) (dx > 0 ? onPrev : onNext)();
    startX = null;
  });
}

// --- Visor en pantalla completa ---

function updateLightbox() {
  document.getElementById("lightboxImg").src = pd.images[pd.index];
  document.getElementById("lightboxImg").alt = `${pd.product.name} - foto ${pd.index + 1}`;
  document.getElementById("lightboxCounter").textContent = `${pd.index + 1} / ${pd.images.length}`;
}

function openLightbox() {
  const lb = document.getElementById("lightbox");
  updateLightbox();
  const multi = pd.images.length > 1;
  document.getElementById("lightboxPrev").hidden = !multi;
  document.getElementById("lightboxNext").hidden = !multi;
  document.getElementById("lightboxCounter").hidden = !multi;
  lb.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("lightboxClose").focus();
}

function closeLightbox() {
  document.getElementById("lightbox").hidden = true;
  document.body.style.overflow = "";
}

// --- Compra ---

function selectSize(size) {
  pd.size = size;
  document.querySelectorAll(".pd-size").forEach((b) => {
    b.classList.toggle("active", b.dataset.size === size);
  });
  document.getElementById("pdSizeChosen").textContent = `· ${size}`;
  const add = document.getElementById("pdAdd");
  add.textContent = "Agregar al carrito";
}

function setQty(qty) {
  pd.qty = Math.min(MAX_QTY, Math.max(1, qty));
  document.getElementById("pdQty").textContent = pd.qty;
}

// Si toca comprar sin elegir talle, marcamos los talles en vez de fallar en silencio.
function requireSize() {
  if (pd.size) return true;
  const sizes = document.getElementById("pdSizes");
  sizes.classList.remove("pd-sizes--shake");
  void sizes.offsetWidth; // reinicia la animación
  sizes.classList.add("pd-sizes--shake");
  showToast("Elegí un talle primero 👆");
  return false;
}

function whatsappForProduct() {
  const p = pd.product;
  const soldOut = p.sizes.length === 0;
  const url = new URL(productUrl(p), window.location.href).href;
  const text = soldOut
    ? `Hola! Quería consultar por la ${p.name}. ¿Va a volver a entrar? ${url}`
    : `Hola! Quiero pedir:\n\n• ${pd.qty}x ${p.name} - Talle ${pd.size} - ${money(p.price * pd.qty)}\n\n${url}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
}

// --- Eventos ---

function bindDetailEvents() {
  const p = pd.product;
  const soldOut = p.sizes.length === 0;

  if (pd.images.length > 0) {
    const prev = () => showImage(pd.index - 1);
    const next = () => showImage(pd.index + 1);

    document.getElementById("pdPrev")?.addEventListener("click", prev);
    document.getElementById("pdNext")?.addEventListener("click", next);
    document.getElementById("pdZoom").addEventListener("click", openLightbox);
    document.getElementById("pdMainImg").addEventListener("click", openLightbox);
    document.querySelectorAll(".pd-thumb").forEach((t) => {
      t.addEventListener("click", () => showImage(Number(t.dataset.index)));
    });

    if (pd.images.length > 1) {
      enableSwipe(document.getElementById("pdMain"), prev, next);
      enableSwipe(document.getElementById("lightbox"), prev, next);
    }

    document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
    document.getElementById("lightboxPrev").addEventListener("click", prev);
    document.getElementById("lightboxNext").addEventListener("click", next);
    document.getElementById("lightbox").addEventListener("click", (e) => {
      if (e.target.id === "lightbox") closeLightbox(); // click en el fondo
    });

    document.addEventListener("keydown", (e) => {
      const lbOpen = !document.getElementById("lightbox").hidden;
      if (lbOpen && e.key === "Escape") return closeLightbox();
      // Flechas del teclado: solo si no estás escribiendo en un input.
      if (e.target.matches("input, textarea, select")) return;
      if (pd.images.length > 1 && e.key === "ArrowLeft") prev();
      if (pd.images.length > 1 && e.key === "ArrowRight") next();
    });
  }

  document.querySelectorAll(".pd-size:not([disabled])").forEach((b) => {
    b.addEventListener("click", () => selectSize(b.dataset.size));
  });

  // Si hay un solo talle disponible, lo dejamos elegido de entrada.
  if (p.sizes.length === 1) selectSize(p.sizes[0]);

  if (!soldOut) {
    document.getElementById("pdQtyDec").addEventListener("click", () => setQty(pd.qty - 1));
    document.getElementById("pdQtyInc").addEventListener("click", () => setQty(pd.qty + 1));

    document.getElementById("pdAdd").addEventListener("click", () => {
      if (!requireSize()) return;
      addToCart(p.id, pd.size, pd.qty);
    });
  }

  document.getElementById("pdWhatsapp").addEventListener("click", () => {
    if (!soldOut && !requireSize()) return;
    whatsappForProduct();
  });
}

// --- Init ---
// Se registra antes que el de app.js (este archivo carga primero), así que
// cuando app.js busca #sizeGuideBtn, el botón ya está en la página.
document.addEventListener("DOMContentLoaded", () => {
  const product = getProductFromUrl();
  if (!product) {
    renderNotFound();
    // app.js engancha #sizeGuideBtn: dejamos uno oculto para que no se rompa.
    document.getElementById("productDetail").insertAdjacentHTML(
      "beforeend", `<button id="sizeGuideBtn" hidden></button>`);
    return;
  }

  pd.product = product;
  pd.images = productImages(product) || [];

  renderDetail(product);
  renderRelated(product);
  bindDetailEvents();
});
