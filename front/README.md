# BodegaYa · Frontend

Aplicación cliente del proyecto: catálogo público con pedidos por WhatsApp y panel privado del vendedor (pedidos, inventario, publicaciones y perfil).

**Stack:** React 19 · Vite · Tailwind CSS 4 · React Router 7 · Axios · lucide-react (íconos)

## Puesta en marcha

```bash
cd front
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build para probarlo |
| `npm run lint` | Revisa el código con oxlint |

### Modo demo y modo real

El front puede funcionar **sin backend**, con datos simulados que respetan el contrato de la API (`docs/contrato-api.md`):

| `.env` | Comportamiento |
|---|---|
| `VITE_USE_MOCK=true` | Datos simulados en el navegador (se guardan en `localStorage`). |
| `VITE_USE_MOCK=false` | Consume el backend real en `VITE_API_URL` (por defecto `http://localhost:3000`). |

Usuario de prueba en ambos modos: `admin@bodegaya.cl` / `Admin123!`

Para volver a los datos iniciales del modo demo, borra la clave `bodegaya_mock_db` del `localStorage` (DevTools → Application).

## Rutas

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Página principal | Pública |
| `/catalogo` | Galería de publicaciones (búsqueda y filtro por categoría en la URL) | Pública |
| `/producto/:id` | Detalle de una publicación | Pública |
| `/login` · `/registro` | Inicio de sesión y registro | Pública |
| `/admin/pedidos` | Pedidos: confirmar pago o cancelar | Privada |
| `/admin/inventario` | Stock físico, reservado, disponible y movimientos | Privada |
| `/publicaciones/nueva` | Formulario para crear una publicación | Privada |
| `/perfil` | Mi perfil y mis publicaciones | Privada |
| `*` | Página 404 | Pública |

Las rutas privadas están envueltas en `PrivateRoute`: sin sesión redirige a `/login` y, al ingresar, vuelve a la página que se pidió.

## Estructura

```
src/
├── App.jsx                # Definición de rutas (públicas y privadas)
├── main.jsx               # Providers: Router, Toast, Auth, Cart
├── config.js              # Variables de entorno y constantes
├── context/               # Estado global (Context API)
│   ├── AuthContext.jsx    #   sesión: token + usuario (persistida en localStorage)
│   ├── CartContext.jsx    #   pedido del cliente + total calculado por el backend
│   └── ToastContext.jsx   #   mensajes de confirmación / error
├── hooks/                 # Hooks propios
│   ├── useAuth.js · useCart.js · useToast.js   # acceso a cada contexto
│   ├── useFetch.js        #   pedir datos a un servicio: { data, loading, error, reload }
│   └── useDebounce.js     #   esperar a que un valor deje de cambiar
├── services/              # Consumo de la API
│   ├── api.js             #   instancia de Axios (token y errores)
│   ├── bff.js             #   una función por endpoint del contrato /bff/*
│   └── mock/              #   backend simulado con la misma forma de respuesta
├── components/
│   ├── layout/            # Navbar, Footer, Sidebar, PublicLayout, AdminLayout…
│   ├── ui/                # Button, Field, Badge, Card, QuantitySelector, StatCard…
│   ├── product/           # ProductCard, ProductGrid, ProductImage, StockBadge
│   ├── cart/              # CartBar, CartDrawer, CartItem
│   └── orders/            # OrderCard
├── pages/                 # Una vista por ruta (admin/ = vistas privadas)
├── routes/PrivateRoute.jsx
└── utils/format.js        # Precios (centavos → CLP), teléfonos y fechas
```

**Regla del proyecto:** las páginas nunca llaman a Axios directamente; usan las funciones de `services/bff.js`. Así, si cambia un endpoint, se corrige en un solo lugar.

## Paleta corporativa

Definida en `src/index.css` con `@theme` de Tailwind, se usa como `bg-brand-800`, `text-brand-700`, etc.

| Token | Uso | Color |
|---|---|---|
| `brand-800` / `brand-900` | Identidad, botones principales, menú lateral | `#1f3a5f` / `#172a45` |
| `accent-500` | Detalles puntuales (logo, avatar) | `#c9a227` |
| `slate-*` | Textos, bordes y fondos neutros | Tailwind |
| `emerald` · `amber` · `rose` | OK / WhatsApp · stock bajo · agotado o error | Tailwind |

## Requerimientos del Hito 2

| Requerimiento | Dónde se cumple |
|---|---|
| 1. Proyecto creado con npx y dependencias | `npx create-vite` + `react-router-dom`, `axios`, `tailwindcss`, `@tailwindcss/vite`, `lucide-react` |
| 2. React Router para navegar entre rutas | `App.jsx` (rutas anidadas con layouts), `PrivateRoute`, `useParams` en el detalle, `useSearchParams` en el catálogo, `useNavigate` tras login y al publicar |
| 3. Componentes reutilizables con props y renderizado dinámico | `ProductCard` se usa en Home, Catálogo, Detalle y como vista previa en Nueva publicación; `Button`, `Field`, `Badge`, `StatCard`, `OrderCard`; listas renderizadas con `.map()` y estados de carga, vacío y error |
| 4. Hooks | `useState`, `useEffect`, `useMemo`, `useCallback`, `useContext` y hooks propios `useFetch`, `useDebounce`, `useAuth`, `useCart`, `useToast` |
| 5. Context API para estado global | `AuthContext` (sesión), `CartContext` (pedido y total), `ToastContext` (notificaciones) |
| Preparado para consumir el contrato | `services/bff.js` implementa los 13 endpoints `/bff/*`; probado contra el backend de `back/` con `VITE_USE_MOCK=false` |
