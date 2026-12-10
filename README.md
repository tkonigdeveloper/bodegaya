# BodegaYa

Gestor de inventario para pequeños negocios con pedidos por WhatsApp. El cliente arma su carrito en el catálogo, el pedido se envía por WhatsApp y el stock queda reservado hasta que el vendedor lo confirma o cancela desde su panel.

Proyecto final del bootcamp, desarrollado en equipo.

## Estado por entrega

| Entrega | Contenido | Carpeta |
|---|---|---|
| Hito 1 | Maquetas, navegación, modelo de datos y contrato API | `docs/` |
| Hito 2 | Frontend en React | `front/` |
| Próximas | Backend y base de datos | `back/` |

## Hito 2 · Frontend

Aplicación React con las vistas públicas (inicio, catálogo, detalle, registro e inicio de sesión) y el panel privado del vendedor (pedidos, inventario, nueva publicación y perfil). Funciona sin backend gracias a datos de demostración que respetan el contrato API del Hito 1.

**Vista previa navegable:** [abrir la demo](https://claude.ai/artifact/WaZPygVbZXvwKuhJik9j8f) · usuario `admin@bodegaya.cl` / `Admin123!`

| Requerimiento del Hito 2 | Cómo se cumple |
|---|---|
| 1. Proyecto con npx y dependencias (1 pt) | `npx create-vite` + React Router, Axios y Tailwind CSS |
| 2. React Router (3 pts) | 10 rutas públicas y privadas, `PrivateRoute`, `useParams`, `useSearchParams`, `useNavigate` |
| 3. Componentes con props y renderizado dinámico (1 pt) | `ProductCard` reutilizada en inicio, catálogo, detalle y vista previa; listas con `.map()` |
| 4. Hooks (2 pts) | `useState`, `useEffect`, `useMemo`, `useCallback`, `useContext` y el hook propio `useFetch` |
| 5. Context API (3 pts) | `AuthContext` (sesión) y `CartContext` (pedido y total) |
| Consumo del contrato | `front/src/services/bff.js` implementa los 13 endpoints `/bff/*` |

Detalle de rutas, estructura y paleta en [`front/README.md`](front/README.md).

| Inicio | Catálogo |
|---|---|
| ![Inicio](docs/capturas/01-inicio.png) | ![Catálogo](docs/capturas/02-catalogo.png) |
| **Pedido por WhatsApp** | **Panel de pedidos** |
| ![Pedido por WhatsApp](docs/capturas/03-pedido-whatsapp.png) | ![Panel de pedidos](docs/capturas/04-panel-pedidos.png) |
| **Inventario** | **Móvil** |
| ![Inventario](docs/capturas/05-panel-inventario.png) | ![Móvil](docs/capturas/06-movil.png) |

## Stack

| Capa | Tecnologías |
|---|---|
| Frontend (`front/`) | React, Vite, Tailwind CSS, React Router, Axios |
| Backend (`back/`) | Node.js, Express, PostgreSQL (próximas entregas) |

## Estructura

```
.
├── front/                  # App React (Hito 2)
├── back/                   # API (próximas entregas)
├── docs/contrato-api.md    # Endpoints acordados en el Hito 1
├── docs/capturas/          # Capturas del Hito 2
└── CONTRIBUTING.md         # Ramas, commits y Pull Requests
```

## Puesta en marcha

Requisitos: Node.js 20 o superior (recomendado 22, ver `.nvmrc`).

```bash
git clone https://github.com/tkonigdeveloper/bodegaya.git
cd bodegaya/front
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

Más detalles en [`front/README.md`](front/README.md).

## Flujo de trabajo

`master` (entregas) ← `develop` (integración) ← `feature/*` (tareas). Detalle, convención de commits y checklist de PR en [`CONTRIBUTING.md`](CONTRIBUTING.md).
