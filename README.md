# BodegaYa

Gestor de inventario para pequeños negocios con pedidos por WhatsApp. El cliente arma su carrito en el catálogo, el pedido se envía por WhatsApp y el stock queda reservado hasta que el vendedor lo confirma o cancela desde su panel.

Proyecto final del bootcamp, desarrollado en equipo.

## Estado por entrega

| Entrega | Contenido | Carpeta |
|---|---|---|
| Hito 1 | Maquetas, navegación, modelo de datos y contrato API | `docs/` |
| Hito 2 | Frontend en React | `front/` |
| Próximas | Backend y base de datos | `back/` |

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
└── CONTRIBUTING.md         # Ramas, commits y Pull Requests
```

## Puesta en marcha

Requisitos: Node.js 20 o superior (recomendado 22, ver `.nvmrc`). Instrucciones en [`front/README.md`](front/README.md).

## Flujo de trabajo

`master` (entregas) ← `develop` (integración) ← `feature/*` (tareas). Detalle, convención de commits y checklist de PR en [`CONTRIBUTING.md`](CONTRIBUTING.md).
