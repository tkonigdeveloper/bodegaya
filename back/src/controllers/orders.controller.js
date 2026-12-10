import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { toOrder } from '../utils/mappers.js';

const STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'];

// Valida items y junta cantidades repetidas del mismo producto: [{ productId, quantity }]
function normalizeItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw badRequest('El carrito está vacío');
  const totals = new Map();
  for (const { productId, quantity } of items) {
    if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
      throw badRequest('Cada item necesita productId y quantity (entero > 0)');
    }
    totals.set(productId, (totals.get(productId) ?? 0) + quantity);
  }
  return [...totals].map(([productId, quantity]) => ({ productId, quantity }));
}

// Trae los productos del carrito (con FOR UPDATE si estamos en transacción) y calcula el total.
async function priceItems(db, items, { lock = false } = {}) {
  const ids = items.map((i) => i.productId);
  const { rows } = await db.query(
    `SELECT id, name, price_cents, physical_stock, reserved_stock
     FROM products WHERE id = ANY($1::uuid[]) AND is_active
     ORDER BY id ${lock ? 'FOR UPDATE' : ''}`,
    [ids],
  );
  const byId = new Map(rows.map((p) => [p.id, p]));

  let totalCents = 0;
  const lines = items.map(({ productId, quantity }) => {
    const p = byId.get(productId);
    if (!p) throw notFound(`Producto no encontrado: ${productId}`);
    const available = p.physical_stock - p.reserved_stock;
    if (quantity > available) throw conflict(`Stock insuficiente para "${p.name}" (disponible: ${available})`);
    const subtotalCents = p.price_cents * quantity;
    totalCents += subtotalCents;
    return { productId, name: p.name, quantity, unitPriceCents: p.price_cents, subtotalCents };
  });
  return { lines, totalCents };
}

const formatCLP = (cents) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(cents / 100);

function buildWhatsappUrl(code, customerName, lines, totalCents, notes) {
  const text = [
    `Hola, soy ${customerName}. Quiero confirmar el pedido ${code}:`,
    ...lines.map((l) => `• ${l.quantity} x ${l.name} (${formatCLP(l.subtotalCents)})`),
    `Total: ${formatCLP(totalCents)}`,
    notes ? `Notas: ${notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');
  return `https://wa.me/${env.whatsappPhone}?text=${encodeURIComponent(text)}`;
}

// POST /bff/orders/quote  (pública): calcula el total sin reservar stock
export async function quote(req, res) {
  const items = normalizeItems(req.body?.items);
  const { lines, totalCents } = await priceItems({ query }, items);
  res.json({ items: lines, totalCents });
}

// POST /bff/orders/whatsapp  (pública): crea el pedido PENDING y reserva stock
export async function createWhatsappOrder(req, res) {
  const { customerName, customerPhone, notes } = req.body ?? {};
  if (!customerName || !customerPhone) throw badRequest('customerName y customerPhone son obligatorios');
  const items = normalizeItems(req.body.items);

  const result = await withTransaction(async (client) => {
    const { lines, totalCents } = await priceItems(client, items, { lock: true });

    const { rows } = await client.query(
      `INSERT INTO orders (code, customer_name, customer_phone, notes, total_cents)
       VALUES ('ORD-' || nextval('order_code_seq'), $1, $2, $3, $4)
       RETURNING id, code`,
      [customerName, customerPhone, notes ?? null, totalCents],
    );
    const order = rows[0];

    for (const line of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents) VALUES ($1, $2, $3, $4)`,
        [order.id, line.productId, line.quantity, line.unitPriceCents],
      );
      await client.query(
        `UPDATE products SET reserved_stock = reserved_stock + $2, updated_at = NOW() WHERE id = $1`,
        [line.productId, line.quantity],
      );
    }

    return {
      orderId: order.id,
      code: order.code,
      totalCents,
      whatsappUrl: buildWhatsappUrl(order.code, customerName, lines, totalCents, notes),
    };
  });

  res.status(201).json(result);
}

// GET /bff/orders?status=PENDING  (privada)
export async function listOrders(req, res) {
  const status = req.query.status?.toUpperCase();
  if (status && !STATUSES.includes(status)) throw badRequest(`status debe ser uno de: ${STATUSES.join(', ')}`);

  const { rows } = await query(
    `SELECT o.*,
       COALESCE(json_agg(json_build_object(
         'productId', oi.product_id, 'name', p.name,
         'quantity', oi.quantity, 'unitPriceCents', oi.unit_price_cents
       )) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     LEFT JOIN products p ON p.id = oi.product_id
     WHERE ($1::text IS NULL OR o.status = $1)
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [status ?? null],
  );
  res.json(rows.map(toOrder));
}

// Bloquea el pedido y verifica que siga PENDING antes de confirmarlo o cancelarlo
async function lockPendingOrder(client, orderId) {
  const { rows } = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [orderId]);
  if (!rows[0]) throw notFound('Pedido no encontrado');
  if (rows[0].status !== 'PENDING') throw conflict(`El pedido ya está ${rows[0].status}`);
  const items = await client.query(
    `SELECT oi.product_id, oi.quantity FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = $1 ORDER BY oi.product_id FOR UPDATE OF p`,
    [orderId],
  );
  return { order: rows[0], items: items.rows };
}

// PATCH /bff/orders/:id/confirm  (privada): baja stock físico y reservado, registra salida (OUT)
export async function confirmOrder(req, res) {
  const order = await withTransaction(async (client) => {
    const { order, items } = await lockPendingOrder(client, req.params.id);
    for (const item of items) {
      await client.query(
        `UPDATE products
         SET physical_stock = physical_stock - $2, reserved_stock = reserved_stock - $2, updated_at = NOW()
         WHERE id = $1`,
        [item.product_id, item.quantity],
      );
      await client.query(
        `INSERT INTO stock_movements (product_id, user_id, type, quantity, reason)
         VALUES ($1, $2, 'OUT', $3, $4)`,
        [item.product_id, req.user.id, item.quantity, `Pedido ${order.code} confirmado`],
      );
    }
    const { rows } = await client.query(
      `UPDATE orders SET status = 'CONFIRMED', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [order.id],
    );
    return rows[0];
  });
  res.json(toOrder(order));
}

// PATCH /bff/orders/:id/cancel  (privada): libera el stock reservado
export async function cancelOrder(req, res) {
  const order = await withTransaction(async (client) => {
    const { order, items } = await lockPendingOrder(client, req.params.id);
    for (const item of items) {
      await client.query(
        `UPDATE products SET reserved_stock = reserved_stock - $2, updated_at = NOW() WHERE id = $1`,
        [item.product_id, item.quantity],
      );
    }
    const { rows } = await client.query(
      `UPDATE orders SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [order.id],
    );
    return rows[0];
  });
  res.json(toOrder(order));
}
