// Autor: Archiria Facundo

import { PRODUCTS, getCategories } from "../../../data/data";
import type { Product } from "../../../types/product";
import type { CartItem } from "../../../types/product";
import type { ICategory } from "../../../types/category";

const CART_KEY = "foodstore_cart";

// Cart utilities

function getCart(): CartItem[] {
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

function saveCart(cart: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(product: Product): void {
  const cart = getCart();
  const existing = cart.find((item) => item.producto.id === product.id);
  if (existing) {
    existing.cantidad += 1;
  } else {
    cart.push({ producto: product, cantidad: 1 });
  }
  saveCart(cart);
  updateCartCount();
}

function getTotalItems(): number {
  return getCart().reduce((acc, item) => acc + item.cantidad, 0);
}

function updateCartCount(): void {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = String(getTotalItems());
}

// Toast

let toastTimer: ReturnType<typeof setTimeout> | null = null;

function showToast(message: string): void {
  const toast = document.getElementById("toast");
  const msg = document.getElementById("toast-msg");
  if (!toast || !msg) return;
  msg.textContent = message;
  toast.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// Render

const ICON_MAP: Record<string, string> = {
  Pizzas: "fa-pizza-slice",
  Hamburguesas: "fa-burger",
  Bebidas: "fa-wine-glass",
  Postres: "fa-cake-candles",
  Empanadas: "fa-bread-slice",
  Ensaladas: "fa-leaf",
};

function getIcon(categorias: ICategory[]): string {
  if (!categorias.length) return "fa-utensils";
  return ICON_MAP[categorias[0].nombre] ?? "fa-utensils";
}

function formatPrice(price: number): string {
  return price.toLocaleString("es-AR");
}

function buildProductCard(product: Product): HTMLElement {
  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.id = String(product.id);

  const imgSection = `
    <div class="card-img-placeholder">
     <i class="fa-solid ${getIcon(product.categorias)}"></i>
    </div>
  `;

  const tags = product.categorias
    .map((c) => `<span class="card-cat-tag">${c.nombre}</span>`)
    .join("");

  const actionArea = product.disponible && product.stock > 0
    ? `<button class="add-btn" data-id="${product.id}">+ Agregar</button>`
    : `<span class="badge-nostock">Sin stock</span>`;

  card.innerHTML = `
    ${imgSection}
    <div class="card-body">
      <div class="card-cats">${tags}</div>
      <p class="card-name">${product.nombre}</p>
      <p class="card-desc">${product.descripcion}</p>
    </div>
    <div class="card-footer">
      <p class="card-price"><span>$</span>${formatPrice(product.precio)}</p>
      ${actionArea}
    </div>
  `;

  const btn = card.querySelector<HTMLButtonElement>(".add-btn");
  if (btn && product.disponible && product.stock > 0) {
    btn.addEventListener("click", () => {
      addToCart(product);
      showToast(`"${product.nombre}" agregado al carrito`);
    });
  }

  return card;
}

function renderProducts(products: Product[]): void {
  const grid = document.getElementById("products-grid")!;
  const empty = document.getElementById("empty-state")!;

  grid.innerHTML = "";

  if (products.length === 0) {
    grid.style.display = "none";
    empty.style.display = "flex";
    return;
  }

  empty.style.display = "none";
  grid.style.display = "grid";

  for (const p of products) {
    grid.appendChild(buildProductCard(p));
  }
}

function renderCategories(
  categories: ICategory[],
  onSelect: (id: number | null) => void
): void {
  const list = document.getElementById("cat-list")!;
  list.innerHTML = "";

  const all = document.createElement("li");
  all.className = "cat-item active";
  all.textContent = "Todos";
  all.addEventListener("click", () => {
    setActive(all);
    onSelect(null);
  });
  list.appendChild(all);

  for (const cat of categories) {
    const li = document.createElement("li");
    li.className = "cat-item";
    li.innerHTML = `<i class="fa-solid ${ICON_MAP[cat.nombre] ?? "fa-utensils"}"></i> ${cat.nombre}`;
    li.dataset.catId = String(cat.id);
    li.addEventListener("click", () => {
      setActive(li);
      onSelect(cat.id);
    });
    list.appendChild(li);
  }
}

function setActive(target: HTMLElement): void {
  const items = document.querySelectorAll(".cat-item");
  items.forEach((i) => i.classList.remove("active"));
  target.classList.add("active");
}

// Filtering

let activeCategoryId: number | null = null;
let searchQuery = "";

function getFiltered(): Product[] {
  let result = PRODUCTS.filter((p) => !p.eliminado);

  if (activeCategoryId !== null) {
    result = result.filter((p) =>
      p.categorias.some((c) => c.id === activeCategoryId)
    );
  }

  if (searchQuery.trim() !== "") {
    const q = searchQuery.toLowerCase();
    result = result.filter((p) => p.nombre.toLowerCase().includes(q));
  }

  return result;
}

function applyFilters(): void {
  renderProducts(getFiltered());
}

// Init

function init(): void {
  const categories = getCategories();

  renderCategories(categories, (id) => {
    activeCategoryId = id;
    applyFilters();
  });

  renderProducts(PRODUCTS.filter((p) => !p.eliminado));
  updateCartCount();

  const searchInput = document.getElementById(
    "search-input"
  ) as HTMLInputElement;
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    applyFilters();
  });
}

init();
