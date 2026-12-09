// Catálogo de KORE Camisetas.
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
const PRODUCTS = [];
