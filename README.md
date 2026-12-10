# BodegaYa

Gestor de inventario para pequeños negocios con pedidos por WhatsApp. El cliente arma su carrito en el catálogo, el pedido se envía por WhatsApp y el stock queda reservado hasta que el vendedor lo confirma o cancela desde su panel.

Proyecto final del bootcamp, desarrollado en equipo.

## Stack

| Capa | Tecnologías |
|---|---|
| Frontend (`front/`) | React, Vite, Tailwind CSS, React Router, Axios |
| Backend (`back/`) | Node.js, Express 5, pg, JWT, bcryptjs |
| Base de datos | PostgreSQL 16 + pgcrypto |

## Estructura

```
.
├── front/                  # App React (Hito 2)
├── back/
│   ├── db/init.sql         # Esquema + datos de ejemplo (re-ejecutable)
│   ├── scripts/db-init.js  # npm run db:init
│   └── src/
│       ├── config/         # Variables de entorno y conexión a PostgreSQL
│       ├── controllers/    # Lógica de cada endpoint
│       ├── middlewares/    # Autenticación JWT y manejo de errores
│       ├── routes/         # Rutas /bff/* del contrato API
│       ├── utils/          # Errores HTTP y mapeo snake_case → camelCase
│       ├── app.js          # Configuración de Express
│       └── server.js       # Punto de entrada
├── docs/contrato-api.md    # Endpoints, request/response y errores
├── docker-compose.yml      # PostgreSQL opcional con Docker
└── CONTRIBUTING.md         # Ramas, commits y Pull Requests
```

## Puesta en marcha

Requisitos: Node.js 20 o superior (recomendado 22, ver `.nvmrc`) y PostgreSQL 16.

### 1. Base de datos

Con PostgreSQL instalado:

```bash
createdb -U postgres bodegaya
```

O con Docker (crea la base y carga `init.sql` solo):

```bash
docker compose up -d
```

### 2. Backend

```bash
cd back
cp .env.example .env     # ajusta DATABASE_URL y JWT_SECRET
npm install
npm run db:init          # crea tablas y datos de ejemplo (borra lo que hubiera)
npm run dev              # http://localhost:3000
```

Prueba rápida: `curl http://localhost:3000/health` y `curl http://localhost:3000/bff/catalog`.

Usuario de ejemplo: `admin@bodegaya.cl` / `Admin123!`

### 3. Frontend

Ver [`front/README.md`](front/README.md).

## API

Los 14 endpoints están documentados en [`docs/contrato-api.md`](docs/contrato-api.md). Precios en centavos; disponible = stock físico − reservado. Las operaciones de stock (crear, confirmar y cancelar pedidos, y movimientos) se ejecutan en transacción con `SELECT ... FOR UPDATE`.

## Flujo de trabajo

`master` (entregas) ← `develop` (integración) ← `feature/*` (tareas). Detalle, convención de commits y checklist de PR en [`CONTRIBUTING.md`](CONTRIBUTING.md).
