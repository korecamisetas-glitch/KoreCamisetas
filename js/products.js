// Catálogo. Editá/agregá/quitá objetos para cambiar el catálogo.
// Lo más fácil para agregar uno nuevo es usar admin.html: sube la foto a
// Cloudinary y te genera la línea lista para pegar acá adentro del array.
//
// "images": array con una o varias URLs de fotos (las que te da Cloudinary).
//   Con 2 o más, aparecen puntitos abajo de la foto para pasar entre ellas
//   (ej: frente y espalda). Si hay "images", "primary"/"secondary" se ignoran.
// "image" (singular): alternativa para una sola foto, equivale a images: [esa URL].
// "primary"/"secondary": colores del dibujo de camiseta que se usa cuando NO hay "image".
// "badge": opcional, texto corto tipo "Nuevo" o "Más vendida" (quitá la línea si no querés mostrar nada).
//
// STOCK: "sizes" es lo que tenés disponible ahora. Si se vende el talle M,
//   borralo del array de ese producto. Si se agotan todos los talles, dejá
//   "sizes: []" (vacío) — la página sola lo muestra como "Agotado" y bloquea
//   el botón de compra, sin que tengas que borrar el producto del catálogo.
const PRODUCTS = [
  { id: "p1", name: "Camiseta Albiceleste Local", price: 45000, primary: "#4fa8f5", secondary: "#ffffff", sizes: ["S", "M", "L", "XL"], badge: "Más vendida" },
  { id: "p2", name: "Camiseta Verdeamarela Local", price: 45000, primary: "#f4c430", secondary: "#2e7d32", sizes: ["S", "M", "L", "XL"] },
  { id: "p3", name: "Camiseta Roja Clásica", price: 42000, primary: "#d32f2f", secondary: "#ffffff", sizes: ["S", "M", "L", "XL"] },
  { id: "p4", name: "Camiseta Azul y Grana", price: 42000, primary: "#1e3a8a", secondary: "#b71c1c", sizes: ["S", "M", "L", "XL"] },
  { id: "p5", name: "Camiseta Blanca Real", price: 48000, primary: "#f5f5f5", secondary: "#1e293b", sizes: ["S", "M", "L", "XL"], badge: "Nuevo" },
  { id: "p6", name: "Camiseta Negra Alternativa", price: 40000, primary: "#111111", secondary: "#22c55e", sizes: ["S", "M", "L", "XL"] },
  { id: "p7", name: "Camiseta Celeste Nacional", price: 41000, primary: "#38bdf8", secondary: "#1e293b", sizes: ["S", "M", "L", "XL"] },
  { id: "p8", name: "Camiseta Tricolor Retro", price: 47000, primary: "#16a34a", secondary: "#facc15", sizes: ["S", "M", "L", "XL"], badge: "Nuevo" },
  { id: "p9", name: "Argentina suplente MUNDIAL 2006 - Messi", price: 48000, image: "https://res.cloudinary.com/pjk7xabw/image/upload/v1796855437/f6zik5huqchfrkhikr2n.jpg", sizes: ["S", "M", "L", "XL"] },
  { id: "p10", name: "BOCA TITULAR 2026/27 - Sin dorsal y Paredes", price: 45000, image: "https://res.cloudinary.com/pjk7xabw/image/upload/v1796855570/xdztlyl14xo41lwz0gw6.jpg", sizes: ["S", "M", "L", "XL"] },
];
