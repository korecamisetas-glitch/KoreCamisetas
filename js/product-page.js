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
          <button type="button" id="pdWhatsapp" class="pd-wa">
            <span class="pd-wa-icon">${WA_ICON}</span>
            <span class="pd-wa-text">
              <span class="pd-wa-title">${soldOut ? "Consultar por WhatsApp" : "Pedir por WhatsApp"}</span>
              <span class="pd-wa-sub" id="pdWaSub">${waSubtitle()}</span>
            </span>
            <span class="pd-wa-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" id="pdAdd" class="btn btn-add pd-add" ${soldOut ? "disabled" : ""}>
            ${soldOut ? "Sin stock" : "Elegí tu talle"}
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

// Logo oficial de WhatsApp (Simple Icons), el mismo del header y el footer.
const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

// Segunda línea del botón de WhatsApp: muestra lo que se va a pedir.
function waSubtitle() {
  if (pd.product.sizes.length === 0) return "Preguntá cuándo vuelve";
  if (!pd.size) return "Primero elegí tu talle";
  return `Talle ${pd.size} · ${pd.qty} ${pd.qty === 1 ? "unidad" : "unidades"}`;
}

function updateWaSubtitle() {
  const sub = document.getElementById("pdWaSub");
  if (sub) sub.textContent = waSubtitle();
}

function selectSize(size) {
  pd.size = size;
  document.querySelectorAll(".pd-size").forEach((b) => {
    b.classList.toggle("active", b.dataset.size === size);
  });
  document.getElementById("pdSizeChosen").textContent = `· ${size}`;
  const add = document.getElementById("pdAdd");
  add.textContent = "Agregar al carrito";
  updateWaSubtitle();
}

function setQty(qty) {
  pd.qty = Math.min(MAX_QTY, Math.max(1, qty));
  document.getElementById("pdQty").textContent = pd.qty;
  updateWaSubtitle();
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
