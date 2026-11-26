// products.js
// Carga productos desde FakeStore API con fallback local.

const API_URL = "https://fakestoreapi.com/products";

// Fallback por si la API falla (nunca sabés cuándo se cae)
const FALLBACK_PRODUCTS = [
  {
    id: 1,
    title: "Vinilo Clásico",
    price: 19.99,
    category: "vinilos",
    description: "Disco de vinilo de segunda mano en excelente estado.",
    image: "./assets/img/disco001SATC.jpg",
  },
  {
    id: 2,
    title: "Vinilo Rock Alternativo",
    price: 24.5,
    category: "vinilos",
    description: "Edición especial de rock alternativo, importado.",
    image: "./assets/img/disco002TVOTR.jpeg",
  },
  {
    id: 3,
    title: "Vinilo Indie",
    price: 22.0,
    category: "vinilos",
    description: "Álbum indie aclamado por la crítica, prensado en 180g.",
    image: "./assets/img/disco003AmoerElefante.jpg",
  },
];

async function fetchProducts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al obtener productos");
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn("API falló, usando fallback:", err);
    return FALLBACK_PRODUCTS;
  }
}