// ============================================================================
// Panel admin de KORE Camisetas (navegador)
//
// Cómo publica:
//   1. Sube las fotos a Cloudinary (subida "unsigned", no necesita clave).
//   2. Le manda la camiseta a la función de Vercel /api/admin (api/admin.js).
//   3. Esa función, que corre en el SERVIDOR y tiene los secretos, la guarda
//      en GitHub. Vercel ve el cambio y publica la tienda en 1-2 minutos.
//
// Acá NO hay contraseñas ni tokens: el mail y la contraseña se revisan en el
// servidor, y el navegador solo guarda una "sesión" firmada que vence a los 7 días.
// ============================================================================

const CLOUDINARY_CLOUD_NAME = "pjk7xabw";
const CLOUDINARY_UPLOAD_PRESET = "kore_camisetas";

const API_URL = "/api/admin";
const ALL_SIZES = ["S", "M", "L", "XL"];
const SESSION_STORAGE_KEY = "kore-admin-session";
const EMAIL_STORAGE_KEY = "kore-admin-email";

// --- Estado ---
const state = {
  session: null,
  catalog: [],        // última versión que devolvió el servidor
  // Fotos del formulario, en orden. Dos tipos:
  //   { file, url }      foto nueva de la compu (url = vista previa local)
  //   { file: null, url } foto ya publicada en Cloudinary (al editar)
  photos: [],
  formSizes: new Set(ALL_SIZES),
  editingId: null,    // id de la camiseta que se está editando (null = nueva)
  busy: false,
};

// ============================================================================
// Utilidades
// ============================================================================

const $ = (id) => document.getElementById(id);
const money = (n) => "$" + Number(n || 0).toLocaleString("es-AR");

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function productImages(p) {
  if (p.images && p.images.length) return p.images;
  if (p.image) return [p.image];
  return [];
}

// Versión más liviana de la foto de Cloudinary para miniaturas.
function thumbUrl(url) {
  return url.includes("/image/upload/")
    ? url.replace("/image/upload/", "/image/upload/w_200,h_250,c_fill,q_auto,f_auto/")
    : url;
}

function storage(action, key, value) {
  try {
    if (action === "get") return localStorage.getItem(key);
    if (action === "set") localStorage.setItem(key, value);
    if (action === "remove") localStorage.removeItem(key);
  } catch {
    // Navegador sin localStorage: la sesión dura solo mientras la pestaña esté abierta.
  }
  return null;
}

let toastTimer = null;
function toast(message) {
  const el = $("admToast");
  el.textContent = message;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => { el.hidden = true; }, 200);
  }, 3200);
}

function showError(id, message) {
  const el = $(id);
  el.textContent = message;
  el.hidden = !message;
}

// ============================================================================
// Servidor (/api/admin)
// ============================================================================

const OPENED_FROM_FILE_MESSAGE =
  "Estás abriendo el admin desde el archivo de tu compu. Entrá desde la página publicada: https://korecamisetas.vercel.app/admin.html";

async function api(action, data = {}) {
  // Abierto como archivo (file:///...): no hay servidor, el fetch nunca va a andar.
  if (window.location.protocol === "file:") throw new Error(OPENED_FROM_FILE_MESSAGE);

  let res;
  try {
    res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(state.session ? { Authorization: `Bearer ${state.session}` } : {}),
      },
      body: JSON.stringify({ action, ...data }),
    });
  } catch {
    throw new Error("No se pudo llegar al servidor. Revisá tu internet y que estés en https://korecamisetas.vercel.app/admin.html");
  }

  const json = await res.json().catch(() => null);

  if (!json) {
    // Respuesta que no es JSON: casi siempre es que la función no existe
    // (página abierta desde la compu o sin subir a Vercel).
    throw new Error("No se encontró el servidor del admin. Abrí el admin desde tu página publicada en Vercel.");
  }

  if (res.status === 401 && action !== "login") {
    logout();
    throw new Error(json.error || "Tu sesión venció. Volvé a entrar.");
  }

  if (!res.ok) throw new Error(json.error || `Error ${res.status}`);
  return json;
}

// ============================================================================
// Cloudinary
// ============================================================================

async function uploadToCloudinary(file) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => null);
    throw new Error(detail?.error?.message || `Cloudinary respondió ${res.status}`);
  }
  return (await res.json()).secure_url;
}

// ============================================================================
// Login / sesión
// ============================================================================

function setStatus(stateName, text) {
  $("connStatus").dataset.state = stateName;
  $("connStatusText").textContent = text;
}

function showView(name) {
  $("connectView").hidden = name !== "connect";
  $("dashboardView").hidden = name !== "dashboard";
}

// Con la sesión ya guardada: trae el catálogo y muestra el panel.
async function enterDashboard() {
  setStatus("loading", "Cargando…");
  const { products } = await api("list");
  state.catalog = products;
  $("userLabel").textContent = storage("get", EMAIL_STORAGE_KEY) || "admin";
  setStatus("on", "Sesión iniciada");
  showView("dashboard");
  renderCatalog();
}

function logout() {
  storage("remove", SESSION_STORAGE_KEY);
  state.session = null;
  state.catalog = [];
  setStatus("off", "Sin sesión");
  showView("connect");
}

// ============================================================================
// Formulario: fotos
// ============================================================================

// Windows/Mac NO entregan las fotos en el orden en que hiciste clic: cada
// sistema las ordena a su manera. Por eso las de una misma tanda se ordenan
// por nombre de archivo ("natural": 2.jpg antes que 10.jpg). Las fotos del
// celular se llaman con fecha y hora (IMG_20261209_143015), así quedan en el
// orden en que se sacaron. Cada tanda nueva se agrega AL FINAL.
const byFileName = (a, b) =>
  a.name.localeCompare(b.name, "es", { numeric: true, sensitivity: "base" });

function addPhotos(files) {
  const images = Array.from(files)
    .filter((f) => f.type.startsWith("image/"))
    .sort(byFileName);
  images.forEach((file) => state.photos.push({ file, url: URL.createObjectURL(file) }));
  renderPhotos();
  renderPreview();
}

// Mueve una foto de la posición "from" a la posición "to" (arrastrar y soltar).
function placePhoto(from, to) {
  if (from === to || from < 0 || to < 0) return;
  const [photo] = state.photos.splice(from, 1);
  state.photos.splice(to, 0, photo);
  renderPhotos();
  renderPreview();
}

function movePhoto(index, delta) {
  const target = index + delta;
  if (target < 0 || target >= state.photos.length) return;
  [state.photos[index], state.photos[target]] = [state.photos[target], state.photos[index]];
  renderPhotos();
  renderPreview();
}

function removePhoto(index) {
  if (state.photos[index].file) URL.revokeObjectURL(state.photos[index].url);
  state.photos.splice(index, 1);
  renderPhotos();
  renderPreview();
}

function renderPhotos() {
  $("photoList").innerHTML = state.photos.map((p, i) => `
    <div class="adm-photo" draggable="true" data-i="${i}" title="${escapeHtml(p.file ? p.file.name : "Foto ya publicada")}">
      <img src="${p.file ? p.url : thumbUrl(p.url)}" alt="Foto ${i + 1}" draggable="false" />
      <span class="adm-photo-num">${i + 1}</span>
      ${i === 0 ? `<span class="adm-photo-main">Principal</span>` : ""}
      <div class="adm-photo-actions">
        <button type="button" data-act="left" data-i="${i}" aria-label="Mover a la izquierda" ${i === 0 ? "disabled" : ""}>‹</button>
        <button type="button" data-act="remove" data-i="${i}" aria-label="Quitar foto">✕</button>
        <button type="button" data-act="right" data-i="${i}" aria-label="Mover a la derecha" ${i === state.photos.length - 1 ? "disabled" : ""}>›</button>
      </div>
    </div>`).join("");
}

// ============================================================================
// Formulario: talles, vista previa y publicar
// ============================================================================

function sizeChipsHtml(selected) {
  return ALL_SIZES.map((s) => `
    <button type="button" class="adm-size${selected.has(s) ? " on" : ""}" data-size="${s}">${s}</button>`).join("");
}

function renderFormSizes() {
  $("formSizes").innerHTML = sizeChipsHtml(state.formSizes);
}

// Igual que en api/admin.js: "BOCA titular 2026" → "Boca Titular 2026".
function titleCase(text) {
  return text.replace(/\p{L}+/gu, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

function readForm() {
  return {
    name: titleCase($("fieldName").value.trim().replace(/\s+/g, " ")),
    price: Number($("fieldPrice").value),
    badge: $("fieldBadge").value,
    description: $("fieldDescription").value.trim(),
    retro: $("fieldRetro").checked,
    sizes: ALL_SIZES.filter((s) => state.formSizes.has(s)),
  };
}

function renderPreview() {
  const f = readForm();
  const photo = state.photos[0]?.url;
  $("previewCard").innerHTML = `
    ${f.badge ? `<span class="product-badge">${escapeHtml(f.badge)}</span>` : ""}
    <div class="product-media">
      ${photo
        ? `<img src="${photo}" alt="" />`
        : `<span class="adm-preview-empty">📷<br />Agregá fotos</span>`}    </div>
    <div class="product-body">
      <span class="product-name">${escapeHtml(f.name) || "Nombre de la camiseta"}</span>
      <span class="product-price">${f.price ? money(f.price) : "$ —"}</span>
      <span class="adm-preview-sizes">${f.sizes.length ? `Talles: ${f.sizes.join(" · ")}` : "Sin talles → Agotado"}</span>
    </div>`;
}

function validateForm(f) {
  if (state.photos.length === 0) return "Agregá al menos una foto.";
  if (!f.name) return "Poné el nombre de la camiseta.";
  if (!f.price || f.price <= 0) return "Poné un precio válido.";
  if (f.sizes.length === 0) return "Elegí al menos un talle con stock.";
  return "";
}

function setProgress(text) {
  $("publishStatus").textContent = text;
  $("publishStatus").hidden = !text;
}

function resetForm() {
  $("productForm").reset();
  $("fieldBadge").value = "Nuevo";
  state.photos.forEach((p) => { if (p.file) URL.revokeObjectURL(p.url); });
  state.photos = [];
  state.formSizes = new Set(ALL_SIZES);
  state.editingId = null;
  showError("formError", "");
  setFormMode();
  renderPhotos();
  renderFormSizes();
  renderPreview();
}

// Cambia títulos y botones según si estás creando o editando.
function setFormMode() {
  const editing = state.editingId !== null;
  const product = state.catalog.find((p) => p.id === state.editingId);
  $("formTitle").textContent = editing ? `✏️ Editando: ${product?.name || ""}` : "➕ Nueva camiseta";
  $("publishBtn").textContent = editing ? "💾 Guardar cambios" : "🚀 Publicar en la tienda";
  $("cancelEditBtn").hidden = !editing;
  $("productForm").classList.toggle("adm-form--editing", editing);
  document.querySelectorAll(".adm-item").forEach((el) => {
    el.classList.toggle("adm-item--editing", el.dataset.id === state.editingId);
  });
}

// Carga una camiseta publicada en el formulario para editarla.
function startEdit(id) {
  const p = state.catalog.find((x) => x.id === id);
  if (!p) return;
  if (state.photos.some((ph) => ph.file) && state.editingId !== id &&
      !confirm("Tenés fotos nuevas cargadas en el formulario. ¿Descartarlas y editar esta camiseta?")) return;

  resetForm();
  state.editingId = id;
  $("fieldName").value = p.name;
  $("fieldPrice").value = p.price;
  $("fieldBadge").value = p.badge || "";
  $("fieldDescription").value = p.description || "";
  $("fieldRetro").checked = p.retro === true;
  state.photos = productImages(p).map((url) => ({ file: null, url }));
  state.formSizes = new Set(p.sizes);

  setFormMode();
  renderPhotos();
  renderFormSizes();
  renderPreview();
  $("productForm").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function publish(e) {
  e.preventDefault();
  if (state.busy) return;

  const f = readForm();
  const problem = validateForm(f);
  showError("formError", problem);
  if (problem) return;

  state.busy = true;
  $("publishBtn").disabled = true;

  const editingId = state.editingId;

  try {
    // Solo se suben las fotos nuevas; las ya publicadas mantienen su URL.
    // El orden final es el de las miniaturas.
    const toUpload = state.photos.filter((p) => p.file).length;
    let uploaded = 0;
    const images = [];
    for (const photo of state.photos) {
      if (photo.file) {
        uploaded++;
        setProgress(`📤 Subiendo foto ${uploaded} de ${toUpload}…`);
        images.push(await uploadToCloudinary(photo.file));
      } else {
        images.push(photo.url);
      }
    }

    setProgress(editingId ? "💾 Guardando cambios…" : "💾 Publicando en la tienda…");
    const { products } = editingId
      ? await api("update", { id: editingId, product: { ...f, images } })
      : await api("add", { product: { ...f, images } });
    state.catalog = products;

    resetForm();
    renderCatalog();
    setProgress("");
    toast(editingId
      ? `✅ ¡Cambios guardados! "${f.name}" se actualiza en la tienda en 1-2 minutos.`
      : `✅ ¡Publicada! "${f.name}" aparece en la tienda en 1-2 minutos.`);
  } catch (err) {
    setProgress("");
    showError("formError", err.message || "Algo falló. Probá de nuevo.");
  } finally {
    state.busy = false;
    $("publishBtn").disabled = false;
  }
}

// ============================================================================
// Catálogo publicado: stock y borrar
// ============================================================================

function renderStats() {
  const total = state.catalog.length;
  const soldOut = state.catalog.filter((p) => p.sizes.length === 0).length;
  $("statTotal").textContent = total;
  $("statStock").textContent = total - soldOut;
  $("statSoldOut").textContent = soldOut;
}

function renderCatalog() {
  renderStats();
  const list = $("catalogList");

  if (state.catalog.length === 0) {
    list.innerHTML = `<div class="adm-empty">Todavía no publicaste camisetas. Cargá la primera arriba 👆</div>`;
    return;
  }

  const last = state.catalog.length - 1;
  list.innerHTML = state.catalog.map((p, i) => {
    const imgs = productImages(p);
    const soldOut = p.sizes.length === 0;
    return `
      <div class="adm-item" data-id="${escapeHtml(p.id)}">
        <div class="adm-order">
          <button type="button" class="adm-move" data-dir="-1" aria-label="Subir" title="Subir un lugar" ${i === 0 ? "disabled" : ""}>▲</button>
          <span class="adm-order-num">${i + 1}</span>
          <button type="button" class="adm-move" data-dir="1" aria-label="Bajar" title="Bajar un lugar" ${i === last ? "disabled" : ""}>▼</button>
        </div>
        <a class="adm-item-thumb" href="producto.html?id=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">
          ${imgs[0] ? `<img src="${thumbUrl(imgs[0])}" alt="" loading="lazy" />` : "👕"}
        </a>
        <div class="adm-item-info">
          <span class="adm-item-name">${escapeHtml(p.name)}</span>
          <span class="adm-item-meta">
            <span class="adm-item-price">${money(p.price)}</span>
            · ${imgs.length} foto${imgs.length === 1 ? "" : "s"}
            ${soldOut ? `· <span class="adm-tag-out">Agotada</span>` : ""}
            ${p.badge ? `· <span class="adm-tag">${escapeHtml(p.badge)}</span>` : ""}
            ${p.retro ? `· <span class="adm-tag adm-tag--retro">Retro</span>` : ""}
          </span>
          <div class="adm-sizes adm-sizes--sm">${sizeChipsHtml(new Set(p.sizes))}</div>
        </div>
        <div class="adm-item-actions">
          <button type="button" class="btn btn-add adm-save" hidden>Guardar stock</button>
          <button type="button" class="adm-edit" title="Editar" aria-label="Editar ${escapeHtml(p.name)}">✏️</button>
          <button type="button" class="adm-delete" aria-label="Borrar ${escapeHtml(p.name)}">🗑</button>
        </div>
      </div>`;
  }).join("");

  // Si se estaba editando una camiseta que ya no existe, volvemos a "Nueva".
  if (state.editingId && !state.catalog.some((p) => p.id === state.editingId)) resetForm();
  setFormMode(); // remarca la camiseta en edición después de redibujar la lista
}

function itemSelectedSizes(item) {
  return Array.from(item.querySelectorAll(".adm-size.on")).map((b) => b.dataset.size);
}

async function saveStock(item) {
  const btn = item.querySelector(".adm-save");
  btn.disabled = true;
  btn.textContent = "Guardando…";
  try {
    const { products } = await api("stock", { id: item.dataset.id, sizes: itemSelectedSizes(item) });
    state.catalog = products;
    renderCatalog();
    toast("✅ Stock guardado. Se actualiza en la tienda en 1-2 minutos.");
  } catch (err) {
    btn.disabled = false;
    btn.textContent = "Guardar stock";
    toast(`⚠️ ${err.message}`);
  }
}

async function deleteProduct(item) {
  const product = state.catalog.find((p) => p.id === item.dataset.id);
  if (!confirm(`¿Borrar "${product?.name}" de la tienda?\n\nEsto no se puede deshacer desde el admin.`)) return;

  item.classList.add("adm-item--busy");
  try {
    const { products } = await api("delete", { id: item.dataset.id });
    state.catalog = products;
    renderCatalog();
    toast("🗑 Camiseta borrada. Desaparece de la tienda en 1-2 minutos.");
  } catch (err) {
    item.classList.remove("adm-item--busy");
    toast(`⚠️ ${err.message}`);
  }
}

// Mueve una camiseta un lugar. Se bloquea toda la lista mientras guarda,
// así dos toques seguidos no se pisan.
async function moveProduct(item, direction) {
  const list = $("catalogList");
  list.classList.add("adm-list--busy");
  item.classList.add("adm-item--moving");
  try {
    const { products } = await api("move", { id: item.dataset.id, direction });
    state.catalog = products;
    renderCatalog();
    // Dejamos marcada la camiseta movida para que se vea dónde quedó.
    const moved = list.querySelector(`.adm-item[data-id="${CSS.escape(item.dataset.id)}"]`);
    moved?.classList.add("adm-item--moved");
    moved?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    setTimeout(() => moved?.classList.remove("adm-item--moved"), 1500);
  } catch (err) {
    item.classList.remove("adm-item--moving");
    toast(`⚠️ ${err.message}`);
  } finally {
    list.classList.remove("adm-list--busy");
  }
}

async function refreshCatalog() {
  const btn = $("refreshBtn");
  btn.disabled = true;
  try {
    state.catalog = (await api("list")).products;
    renderCatalog();
  } catch (err) {
    toast(`⚠️ ${err.message}`);
  } finally {
    btn.disabled = false;
  }
}

// ============================================================================
// Init
// ============================================================================

document.addEventListener("DOMContentLoaded", async () => {
  // --- Login ---
  const savedEmail = storage("get", EMAIL_STORAGE_KEY);
  if (savedEmail) $("emailInput").value = savedEmail;

  $("connectForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("emailInput").value.trim();
    const password = $("passwordInput").value;
    if (!email || !password) return;

    showError("connectError", "");
    $("connectBtn").disabled = true;
    $("connectBtn").textContent = "Entrando…";
    setStatus("loading", "Entrando…");

    try {
      const { session } = await api("login", { email, password });
      state.session = session;
      storage("set", SESSION_STORAGE_KEY, session);
      storage("set", EMAIL_STORAGE_KEY, email);
      $("passwordInput").value = "";
      await enterDashboard();
      toast("👋 ¡Bienvenido! Ya podés publicar camisetas.");
    } catch (err) {
      if (!state.session) setStatus("off", "Sin sesión");
      showError("connectError", err.message);
    } finally {
      $("connectBtn").disabled = false;
      $("connectBtn").textContent = "Entrar";
    }
  });

  $("disconnectBtn").addEventListener("click", () => {
    if (confirm("¿Cerrar sesión en este navegador?")) logout();
  });

  // --- Fotos ---
  $("fieldImages").addEventListener("change", (e) => {
    addPhotos(e.target.files);
    e.target.value = ""; // permite volver a elegir la misma foto
  });

  const dropzone = $("dropzone");
  ["dragenter", "dragover"].forEach((ev) => dropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropzone.classList.add("drag");
  }));
  ["dragleave", "drop"].forEach((ev) => dropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropzone.classList.remove("drag");
  }));
  dropzone.addEventListener("drop", (e) => addPhotos(e.dataTransfer.files));

  $("photoList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const i = Number(btn.dataset.i);
    if (btn.dataset.act === "left") movePhoto(i, -1);
    if (btn.dataset.act === "right") movePhoto(i, 1);
    if (btn.dataset.act === "remove") removePhoto(i);
  });

  // Arrastrar una miniatura y soltarla sobre otra para cambiar el orden.
  let dragFrom = null;
  const photoList = $("photoList");
  photoList.addEventListener("dragstart", (e) => {
    const tile = e.target.closest(".adm-photo");
    if (!tile) return;
    dragFrom = Number(tile.dataset.i);
    tile.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(dragFrom)); // Firefox lo necesita
  });
  photoList.addEventListener("dragover", (e) => {
    if (dragFrom === null) return;
    e.preventDefault();
    photoList.querySelectorAll(".adm-photo").forEach((t) => t.classList.remove("drop-target"));
    e.target.closest(".adm-photo")?.classList.add("drop-target");
  });
  photoList.addEventListener("drop", (e) => {
    if (dragFrom === null) return;
    e.preventDefault();
    e.stopPropagation(); // que no lo tome la zona de "arrastrá fotos acá"
    const tile = e.target.closest(".adm-photo");
    if (tile) placePhoto(dragFrom, Number(tile.dataset.i));
  });
  photoList.addEventListener("dragend", () => {
    dragFrom = null;
    photoList.querySelectorAll(".adm-photo").forEach((t) => t.classList.remove("dragging", "drop-target"));
  });

  // --- Talles del formulario ---
  $("formSizes").addEventListener("click", (e) => {
    const chip = e.target.closest(".adm-size");
    if (!chip) return;
    const s = chip.dataset.size;
    state.formSizes.has(s) ? state.formSizes.delete(s) : state.formSizes.add(s);
    renderFormSizes();
    renderPreview();
  });

  // --- Vista previa en vivo ---
  ["fieldName", "fieldPrice", "fieldBadge", "fieldDescription"].forEach((id) => {
    $(id).addEventListener("input", renderPreview);
  });

  $("productForm").addEventListener("submit", publish);

  // --- Catálogo publicado ---
  $("catalogList").addEventListener("click", (e) => {
    const item = e.target.closest(".adm-item");
    if (!item || item.classList.contains("adm-item--busy")) return;

    const chip = e.target.closest(".adm-size");
    if (chip) {
      chip.classList.toggle("on");
      const original = state.catalog.find((p) => p.id === item.dataset.id)?.sizes || [];
      const now = itemSelectedSizes(item);
      const changed = now.length !== original.length || now.some((s) => !original.includes(s));
      item.querySelector(".adm-save").hidden = !changed;
      return;
    }
    const move = e.target.closest(".adm-move");
    if (move) {
      if ($("catalogList").classList.contains("adm-list--busy")) return;
      return moveProduct(item, Number(move.dataset.dir));
    }
    if (e.target.closest(".adm-save")) return saveStock(item);
    if (e.target.closest(".adm-edit")) return startEdit(item.dataset.id);
    if (e.target.closest(".adm-delete")) return deleteProduct(item);
  });

  $("cancelEditBtn").addEventListener("click", resetForm);

  $("refreshBtn").addEventListener("click", refreshCatalog);

  // --- Arranque ---
  renderFormSizes();
  renderPreview();

  if (window.location.protocol === "file:") {
    showView("connect");
    showError("connectError", OPENED_FROM_FILE_MESSAGE);
    return;
  }

  state.session = storage("get", SESSION_STORAGE_KEY);
  if (!state.session) {
    setStatus("off", "Sin sesión");
    showView("connect");
    return;
  }

  try {
    await enterDashboard();
  } catch (err) {
    if (state.session) logout(); // un 401 ya hizo logout adentro de api()
    showError("connectError", err.message);
  }
});
