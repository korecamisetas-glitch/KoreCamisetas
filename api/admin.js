// ============================================================================
// Función de Vercel (corre en el SERVIDOR, nunca en el navegador).
// URL: /api/admin
//
// Guarda los secretos que el navegador NO debe ver:
//   ADMIN_EMAIL      mail para entrar al admin
//   ADMIN_PASSWORD   contraseña para entrar al admin
//   GITHUB_TOKEN     token de GitHub con permiso "Contents: Read and write"
//   SESSION_SECRET   texto largo al azar para firmar las sesiones
// Se cargan en Vercel → tu proyecto → Settings → Environment Variables.
//
// Acciones (POST con JSON):
//   { action: "login", email, password }      → { session }
//   { action: "list" }                         → { products }
//   { action: "add", product }                 → { products }
//   { action: "update", id, product }          → { products }
//   { action: "move", id, direction: -1 | 1 }  → { products }
//   { action: "stock", id, sizes }             → { products }
//   { action: "delete", id }                   → { products }
// Todas menos "login" necesitan el header  Authorization: Bearer <session>
// ============================================================================

const crypto = require("crypto");

const GITHUB_OWNER = "korecamisetas-glitch";
const GITHUB_REPO = "KoreCamisetas";
const GITHUB_BRANCH = "main";
const CATALOG_PATH = "js/products.js";

const ALL_SIZES = ["S", "M", "L", "XL"];
const BADGES = ["", "Nuevo", "Más vendida", "Oferta"];
const SESSION_DAYS = 7;

const CATALOG_HEADER = `// Catálogo de KORE Camisetas.
//
// ESTE ARCHIVO LO ESCRIBE EL PANEL ADMIN (admin.html) AUTOMÁTICAMENTE:
// cada vez que publicás, borrás o cambiás el stock de una camiseta, el admin
// guarda este archivo en GitHub y Vercel actualiza la tienda en 1-2 minutos.
//
// Si lo editás a mano, respetá el formato JSON (claves entre comillas dobles,
// sin comas al final, sin comentarios dentro del array), si no el admin no
// lo va a poder leer.
//
// Campos de cada camiseta:
//   "id"          identificador único (p1, p2...). Lo pone el admin.
//   "name"        nombre que ve el cliente.
//   "price"       precio en pesos, sin puntos.
//   "images"      URLs de las fotos (Cloudinary). La primera es la principal.
//   "description" texto de la página de detalle (opcional).
//   "sizes"       talles CON STOCK. Vacío [] = se muestra "Agotado".
//   "badge"       etiqueta opcional: "Nuevo", "Más vendida", "Oferta".
//   "retro"       true = aparece en la pestaña "Retro" del catálogo (opcional).
`;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// ---------------------------------------------------------------------------
// Login y sesión
// ---------------------------------------------------------------------------

// Compara sin filtrar por tiempo de respuesta cuántos caracteres acertaste.
function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function sign(payload) {
  return crypto.createHmac("sha256", process.env.SESSION_SECRET).update(payload).digest("base64url");
}

function createSession(email) {
  const payload = Buffer.from(JSON.stringify({
    email,
    exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function checkSession(req) {
  const header = req.headers.authorization || "";
  const session = header.startsWith("Bearer ") ? header.slice(7) : "";
  const [payload, signature] = session.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload))) {
    throw new HttpError(401, "Tu sesión no es válida. Volvé a entrar.");
  }
  const data = JSON.parse(Buffer.from(payload, "base64url").toString());
  if (data.exp < Date.now()) throw new HttpError(401, "Tu sesión venció. Volvé a entrar.");
  // Si cambiaste el mail en Vercel, las sesiones viejas dejan de servir.
  if (data.email !== process.env.ADMIN_EMAIL.trim().toLowerCase()) {
    throw new HttpError(401, "Tu sesión no es válida. Volvé a entrar.");
  }
}

async function login(body) {
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const okEmail = safeEqual(email, process.env.ADMIN_EMAIL.trim().toLowerCase());
  const okPassword = safeEqual(password, process.env.ADMIN_PASSWORD);
  if (!okEmail || !okPassword) {
    // Frena a quien prueba contraseñas al azar.
    await new Promise((r) => setTimeout(r, 1200));
    throw new HttpError(401, "Mail o contraseña incorrectos.");
  }
  return { session: createSession(email) };
}

// ---------------------------------------------------------------------------
// GitHub
// ---------------------------------------------------------------------------

async function github(path, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "kore-admin",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    const err = new HttpError(res.status, detail.message || `GitHub respondió ${res.status}`);
    err.fromGithub = true;
    throw err;
  }
  return res.json();
}

// ¿De qué cuenta de GitHub es el token? Sirve para detectar el error más
// común: haber creado el token con una cuenta que no es la dueña del repo.
async function tokenOwner() {
  try {
    const res = await fetch("https://api.github.com/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        "User-Agent": "kore-admin",
      },
    });
    if (!res.ok) return null;
    return (await res.json()).login || null;
  } catch {
    return null;
  }
}

async function githubErrorMessage(err) {
  if (err.status === 409 || err.status === 422) return "Hubo otro cambio al mismo tiempo. Probá de nuevo.";
  if (err.status === 401) {
    return "GitHub dice que el GITHUB_TOKEN no es válido (mal copiado, borrado o vencido). Generá uno nuevo y reemplazalo en Vercel.";
  }

  const owner = await tokenOwner();
  const githubSays = `GitHub respondió: "${err.message}".`;

  if (owner && owner.toLowerCase() !== GITHUB_OWNER.toLowerCase()) {
    return `El GITHUB_TOKEN es de la cuenta "${owner}", pero la tienda está en la cuenta "${GITHUB_OWNER}". ` +
      `Creá el token entrando a GitHub con "${GITHUB_OWNER}" y reemplazalo en Vercel. ${githubSays}`;
  }

  return `El GITHUB_TOKEN (cuenta "${owner || "desconocida"}") no tiene permiso para guardar en ${GITHUB_OWNER}/${GITHUB_REPO}. ` +
    `Si es "Fine-grained": Only select repositories → ${GITHUB_REPO} y Contents → Read and write. ` +
    `Si es "Classic": tiene que tener tildado "repo". ${githubSays}`;
}

function parseCatalog(fileText) {
  const start = fileText.indexOf("const PRODUCTS =");
  const end = fileText.lastIndexOf("]");
  if (start === -1 || end === -1) throw new HttpError(500, "No encontré 'const PRODUCTS' en products.js.");
  try {
    return JSON.parse(fileText.slice(fileText.indexOf("[", start), end + 1));
  } catch {
    throw new HttpError(500, "products.js en GitHub no está en formato JSON. ¿Se subieron los últimos cambios del código?");
  }
}

const serializeCatalog = (products) =>
  `${CATALOG_HEADER}const PRODUCTS = ${JSON.stringify(products, null, 2)};\n`;

async function fetchCatalog() {
  const file = await github(`/contents/${CATALOG_PATH}?ref=${GITHUB_BRANCH}`);
  const text = Buffer.from(file.content, "base64").toString("utf8");
  return { products: parseCatalog(text), sha: file.sha };
}

// Lee la última versión, aplica el cambio y guarda. Si alguien guardó en el
// medio (sha viejo), vuelve a leer y reintenta una vez.
async function updateCatalog(change, message) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const { products, sha } = await fetchCatalog();
    const next = change(products);
    try {
      await github(`/contents/${CATALOG_PATH}`, {
        method: "PUT",
        body: JSON.stringify({
          message,
          content: Buffer.from(serializeCatalog(next), "utf8").toString("base64"),
          sha,
          branch: GITHUB_BRANCH,
        }),
      });
      return next;
    } catch (err) {
      const shaConflict = err.status === 409 || err.status === 422;
      if (!shaConflict || attempt === 2) throw err;
    }
  }
}

function nextProductId(products) {
  const numbers = products
    .map((p) => Number(String(p.id).replace(/^p/, "")))
    .filter((n) => !Number.isNaN(n));
  return `p${(numbers.length ? Math.max(...numbers) : 0) + 1}`;
}

// ---------------------------------------------------------------------------
// Validación (nunca confiar en lo que manda el navegador)
// ---------------------------------------------------------------------------

// "BOCA titular 2026" → "Boca Titular 2026". Números y signos quedan igual.
function titleCase(text) {
  return text.replace(/\p{L}+/gu, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

function cleanSizes(sizes) {
  if (!Array.isArray(sizes)) throw new HttpError(400, "Talles inválidos.");
  return ALL_SIZES.filter((s) => sizes.includes(s));
}

function cleanProduct(input) {
  const name = titleCase(String(input?.name || "").trim().replace(/\s+/g, " ")).slice(0, 90);
  const price = Math.round(Number(input?.price));
  const description = String(input?.description || "").trim().slice(0, 2000);
  const badge = String(input?.badge || "");
  const retro = input?.retro === true;
  const images = Array.isArray(input?.images) ? input.images : [];

  if (!name) throw new HttpError(400, "Falta el nombre.");
  if (!Number.isFinite(price) || price <= 0) throw new HttpError(400, "Precio inválido.");
  if (!BADGES.includes(badge)) throw new HttpError(400, "Etiqueta inválida.");
  if (images.length === 0 || images.length > 20) throw new HttpError(400, "Tiene que tener entre 1 y 20 fotos.");
  // Solo fotos de Cloudinary, para que nadie meta links raros en la tienda.
  if (!images.every((u) => typeof u === "string" && u.startsWith("https://res.cloudinary.com/"))) {
    throw new HttpError(400, "Las fotos tienen que estar subidas a Cloudinary.");
  }

  const sizes = cleanSizes(input?.sizes);
  if (sizes.length === 0) throw new HttpError(400, "Elegí al menos un talle.");

  const product = { name, price, images };
  if (description) product.description = description;
  product.sizes = sizes;
  if (badge) product.badge = badge;
  if (retro) product.retro = true;
  return product;
}

// ---------------------------------------------------------------------------
// Acciones
// ---------------------------------------------------------------------------

async function runAction(body) {
  switch (body.action) {
    case "list":
      return { products: (await fetchCatalog()).products };

    case "add": {
      const product = cleanProduct(body.product);
      const products = await updateCatalog(
        // La nueva va AL FINAL: el catálogo respeta el orden en que se cargan.
        (list) => [...list, { id: nextProductId(list), ...product }],
        `feat(catalog): agregar ${product.name}`,
      );
      return { products };
    }

    case "update": {
      // Reemplaza los datos de una camiseta, manteniendo su id y su lugar en el catálogo.
      const product = cleanProduct(body.product);
      const products = await updateCatalog((list) => {
        const index = list.findIndex((x) => x.id === body.id);
        if (index === -1) throw new HttpError(404, "Esa camiseta ya no existe.");
        list[index] = { id: body.id, ...product };
        return list;
      }, `chore(catalog): editar ${product.name}`);
      return { products };
    }

    case "move": {
      // Sube (-1) o baja (+1) una camiseta un lugar en el catálogo.
      const step = Number(body.direction);
      if (step !== -1 && step !== 1) throw new HttpError(400, "Dirección inválida.");
      let name = body.id;
      const products = await updateCatalog((list) => {
        const from = list.findIndex((x) => x.id === body.id);
        if (from === -1) throw new HttpError(404, "Esa camiseta ya no existe.");
        const to = from + step;
        if (to < 0 || to >= list.length) throw new HttpError(400, "Ya está en el borde de la lista.");
        name = list[from].name;
        [list[from], list[to]] = [list[to], list[from]];
        return list;
      }, `chore(catalog): mover ${body.id} ${step < 0 ? "arriba" : "abajo"}`);
      return { products, name };
    }

    case "stock": {
      const sizes = cleanSizes(body.sizes);
      let name = body.id;
      const products = await updateCatalog((list) => {
        const p = list.find((x) => x.id === body.id);
        if (!p) throw new HttpError(404, "Esa camiseta ya no existe.");
        name = p.name;
        p.sizes = sizes;
        return list;
      }, `chore(catalog): stock de ${body.id} → ${sizes.join(", ") || "agotada"}`);
      return { products, name };
    }

    case "delete": {
      const products = await updateCatalog((list) => {
        if (!list.some((x) => x.id === body.id)) throw new HttpError(404, "Esa camiseta ya no existe.");
        return list.filter((x) => x.id !== body.id);
      }, `chore(catalog): borrar ${body.id}`);
      return { products };
    }

    default:
      throw new HttpError(400, "Acción desconocida.");
  }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  const missing = ["ADMIN_EMAIL", "ADMIN_PASSWORD", "GITHUB_TOKEN", "SESSION_SECRET"]
    .filter((k) => !process.env[k]);
  if (missing.length) {
    return res.status(500).json({ error: `Falta configurar en Vercel: ${missing.join(", ")}.` });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Usá POST." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    if (body.action === "login") return res.status(200).json(await login(body));

    checkSession(req);
    return res.status(200).json(await runAction(body));
  } catch (err) {
    const status = err.fromGithub ? 502 : (err.status || 500);
    const message = err.fromGithub ? await githubErrorMessage(err) : (err.status ? err.message : "Error inesperado en el servidor.");
    if (!err.status) console.error(err);
    return res.status(status).json({ error: message });
  }
};
