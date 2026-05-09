# FoodStore — Primer Parcial Programación III

**Materia: Programación III
**Alumno:  Facundo Archiria
**Profesor: Alberto Cortez - Cinthia Rigoni
**Matricula: 100190

Implementé una app de e-commerce frontend con TypeScript y Vite, sin frameworks.
Agregué un catálogo de productos con búsqueda en tiempo real y filtrado por categoría,
y un carrito de compras que persiste en localStorage aunque recargues la página.

Archivos principales que trabajé:
- `src/pages/store/home/home.ts` — lógica del catálogo, filtros y búsqueda
- `src/pages/store/cart/cart.ts` — lógica del carrito y persistencia
- `src/data/data.ts` — productos y categorías

Las funciones clave son `getCart` y `saveCart` que leen y escriben el carrito 
en localStorage, y `getFiltered` que combina el filtro de categoría con la búsqueda 
por nombre sin que se pisen entre sí.

Un problema que tuve fue que al combinar los dos filtros a la vez el resultado 
no se actualizaba bien, lo resolví centralizando todo en una sola función `applyFilters` 
que siempre recalcula desde cero.

## Cómo ejecutarlo

Necesitás tener instalado Node.js y pnpm.

Si no tenés pnpm:
```bash
npm install -g pnpm
```

Dentro de la carpeta del proyecto:
```bash
pnpm install
pnpm dev
```

Rutas de acceso:
```
http://localhost:5173/
http://localhost:5173/src/pages/store/home/home.html
```
