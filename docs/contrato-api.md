# Contrato API simplificado (Hito 1, versión entregada)

Base: `http://localhost:3000`, JSON. Rutas privadas con `Authorization: Bearer <token>`. Precios en centavos. Disponible = physical_stock − reserved_stock.

| Método | Ruta | Acceso | Qué hace |
|---|---|---|---|
| POST | /bff/auth/register | Pública | Registrar vendedor |
| POST | /bff/auth/login | Pública | Login, devuelve `{ token, user }` |
| GET | /bff/catalog | Pública | Productos activos con `availableStock`, `isLowStock` |
| GET | /bff/catalog/:id | Pública | Detalle de producto |
| POST | /bff/orders/quote | Pública | Total del carrito sin reservar |
| POST | /bff/orders/whatsapp | Pública | Crea pedido PENDING, reserva stock, devuelve `whatsappUrl` |
| GET | /bff/profile | Privada | Usuario + sus publicaciones |
| POST | /bff/products | Privada | Crear publicación |
| GET | /bff/orders?status=PENDING | Privada | Pedidos por estado |
| PATCH | /bff/orders/:id/confirm | Privada | Confirma: baja físico y reservado, movimiento OUT |
| PATCH | /bff/orders/:id/cancel | Privada | Cancela: libera reservado |
| GET | /bff/inventory | Privada | Físico, reservado, disponible, alerta |
| POST | /bff/inventory/movements | Privada | Entrada (IN) o ajuste (ADJUST) |

Errores: 400 datos inválidos · 401 sin sesión · 404 no existe · 409 sin stock suficiente.

Ejemplo `POST /bff/orders/whatsapp`
Request: `{ "customerName": "Juan Pérez", "customerPhone": "56912345678", "notes": "Retiro hoy 18:00", "items": [{ "productId": "uuid", "quantity": 2 }] }`
Response 201: `{ "orderId": "uuid", "code": "ORD-1001", "totalCents": 180000, "whatsappUrl": "https://wa.me/..." }`

Las operaciones de stock (crear, confirmar y cancelar pedido, y los movimientos) van en transacción con `SELECT ... FOR UPDATE`, según la especificación del compañero.
