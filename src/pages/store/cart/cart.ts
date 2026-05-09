// Autor: Archiria Facundo

import type { CartItem } from "../../../types/product";

const CART_KEY = "foodstore_cart";

// ─── Storage ──────────────────────────────────────────────────────────────────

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

function removeItem(productId: number): void {
  const cart = getCart().filter((item) => item.producto.id !== productId);
  saveCart(cart);
}

function updateQuantity(productId: number, delta: number): void {
  const cart = getCart();
  const item = cart.find((i) => i.producto.id === productId);
  if (!item) return;

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    saveCart(cart.filter((i) => i.producto.id !== productId));
  } else {
    saveCart(cart);
  }
}

function clearCart(): void {
  localStorage.removeItem(CART_KEY);
}

// ─── Calculation ──────────────────────────────────────────────────────────────

function calcTotal(cart: CartItem[]): number {
  return cart.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0);
}

function formatPrice(n: number): string {
  return n.toLocaleString("es-AR");
}

// ─── Render ───────────────────────────────────────────────────────────────────

function renderCart(): void {
  const cart = getCart();

  const emptyEl = document.getElementById("empty-cart")!;
  const itemsEl = document.getElementById("cart-items")!;
  const summaryEl = document.getElementById("cart-summary")!;
  const subtitleEl = document.getElementById("cart-subtitle")!;

  if (cart.length === 0) {
    emptyEl.style.display = "flex";
    itemsEl.style.display = "none";
    summaryEl.style.display = "none";
    subtitleEl.textContent = "";
    return;
  }

  emptyEl.style.display = "none";
  itemsEl.style.display = "flex";
  summaryEl.style.display = "block";

  const total = calcTotal(cart);
  subtitleEl.textContent = `${cart.length} ${cart.length === 1 ? "producto" : "productos"} en tu carrito`;

  // Items
  itemsEl.innerHTML = "";
  for (const item of cart) {
    const row = document.createElement("div");
    row.className = "cart-row";

    const subtotal = item.producto.precio * item.cantidad;

    row.innerHTML = `
      <div class="row-info">
        <p class="row-name">${item.producto.nombre}</p>
        <p class="row-unit">$${formatPrice(item.producto.precio)} c/u</p>
      </div>
      <div class="qty-controls">
        <button class="qty-btn minus" data-id="${item.producto.id}">−</button>
        <div class="qty-value">${item.cantidad}</div>
        <button class="qty-btn plus" data-id="${item.producto.id}">+</button>
      </div>
      <div class="row-subtotal"><span>$</span>${formatPrice(subtotal)}</div>
      <button class="remove-btn" data-id="${item.producto.id}" title="Quitar">
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
          <path d="M10 11v6M14 11v6"/>
          <path d="M9 6V4h6v2"/>
        </svg>
      </button>
    `;

    row.querySelector<HTMLButtonElement>(".minus")!.addEventListener("click", () => {
      updateQuantity(item.producto.id, -1);
      renderCart();
    });

    row.querySelector<HTMLButtonElement>(".plus")!.addEventListener("click", () => {
      updateQuantity(item.producto.id, 1);
      renderCart();
    });

    row.querySelector<HTMLButtonElement>(".remove-btn")!.addEventListener("click", () => {
      removeItem(item.producto.id);
      renderCart();
    });

    itemsEl.appendChild(row);
  }

  // Summary lines
  const linesEl = document.getElementById("summary-lines")!;
  linesEl.innerHTML = "";
  for (const item of cart) {
    const line = document.createElement("div");
    line.className = "summary-line";
    line.innerHTML = `
      <span>${item.producto.nombre} × ${item.cantidad}</span>
      <span>$${formatPrice(item.producto.precio * item.cantidad)}</span>
    `;
    linesEl.appendChild(line);
  }

  // Total
  document.getElementById("total-amount")!.textContent = formatPrice(total);

  // Checkout button — habilitado sólo si hay items
  const checkoutBtn = document.getElementById("checkout-btn") as HTMLButtonElement;
  checkoutBtn.disabled = cart.length === 0;
}

// ─── Event listeners ──────────────────────────────────────────────────────────

document.getElementById("clear-btn")?.addEventListener("click", () => {
  if (confirm("¿Querés vaciar el carrito?")) {
    clearCart();
    renderCart();
  }
});

document.getElementById("checkout-btn")?.addEventListener("click", () => {
  alert("¡Gracias por tu compra! (funcionalidad de checkout próximamente)");
});

// ─── Init ─────────────────────────────────────────────────────────────────────

renderCart();
