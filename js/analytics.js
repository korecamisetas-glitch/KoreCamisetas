// Vercel Web Analytics (plan gratis): cuenta visitas, visitantes y páginas más vistas.
// Se ve en vercel.com → tu proyecto → pestaña "Analytics".
//
// Truco para saber QUÉ CAMISETA se mira más sin pagar "custom events":
// antes de enviar cada visita (beforeSend), cambiamos la URL
//   producto.html?id=p1   →   /camiseta/p1-boca-titular-2026-27
// Así cada camiseta aparece como una página propia, con su nombre, en el
// panel "Pages" de Vercel.
//
// Tus propias visitas NO se cuentan: al abrir admin.html, este navegador
// queda marcado como "dueño" y deja de enviar visitas.

const OWNER_FLAG_KEY = "kore-owner-no-track";

// Cola oficial de Vercel: guarda las llamadas hasta que carga su script.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

function isOwnerBrowser() {
  try {
    return localStorage.getItem(OWNER_FLAG_KEY) === "1";
  } catch {
    return false;
  }
}

function markOwnerBrowser() {
  try {
    localStorage.setItem(OWNER_FLAG_KEY, "1");
  } catch {
    // Si el navegador bloquea localStorage, simplemente se van a contar tus visitas.
  }
}

// "BOCA TITULAR 2026/27 - Paredes" → "boca-titular-2026-27-paredes"
function slugify(text) {
  return text
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // saca acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const isAdminPath = (pathname) => pathname.endsWith("/admin.html") || pathname.endsWith("/admin");

// Marcamos al dueño apenas abre el admin (sin esperar a que cargue Vercel).
if (isAdminPath(window.location.pathname)) markOwnerBrowser();

window.va("beforeSend", (event) => {
  const url = new URL(event.url);

  // El panel admin no se cuenta, y quien lo abre queda marcado como dueño.
  // null = no enviar esta visita.
  if (isAdminPath(url.pathname) || isOwnerBrowser()) return null;

  // Página de detalle → una "página" por camiseta, con el nombre.
  const isProductPage = url.pathname.endsWith("/producto.html") || url.pathname.endsWith("/producto");
  const id = url.searchParams.get("id");
  if (isProductPage && id) {
    const product = typeof PRODUCTS !== "undefined" ? PRODUCTS.find((p) => p.id === id) : null;
    const slug = product ? `${id}-${slugify(product.name)}` : id;
    return { ...event, url: `${url.origin}/camiseta/${slug}` };
  }

  return event;
});
