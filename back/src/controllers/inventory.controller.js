import { query, withTransaction } from '../config/db.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { toInventoryItem } from '../utils/mappers.js';

// GET /bff/inventory  (privada): físico, reservado, disponible y alerta de stock bajo
export async function listInventory(_req, res) {
  const { rows } = await query(
    `SELECT id, sku, name, physical_stock, reserved_stock, min_stock
     FROM products WHERE is_active ORDER BY name`,
  );
  res.json(rows.map(toInventoryItem));
}

// POST /bff/inventory/movements  (privada)
// IN: suma unidades (quantity > 0). ADJUST: corrige el físico (quantity puede ser negativa).
export async function createMovement(req, res) {
  const { productId, type, quantity, reason } = req.body ?? {};
  if (!productId || !['IN', 'ADJUST'].includes(type)) throw badRequest('productId y type (IN o ADJUST) son obligatorios');
  if (!Number.isInteger(quantity) || quantity === 0) throw badRequest('quantity debe ser un entero distinto de 0');
  if (type === 'IN' && quantity < 0) throw badRequest('Una entrada (IN) debe tener quantity positiva');
  if (!reason) throw badRequest('reason es obligatorio');

  const product = await withTransaction(async (client) => {
    const { rows } = await client.query('SELECT * FROM products WHERE id = $1 FOR UPDATE', [productId]);
    const p = rows[0];
    if (!p) throw notFound('Producto no encontrado');

    const newPhysical = p.physical_stock + quantity;
    if (newPhysical < p.reserved_stock) {
      throw conflict(`El stock físico no puede quedar bajo lo reservado (${p.reserved_stock})`);
    }

    await client.query(
      `INSERT INTO stock_movements (product_id, user_id, type, quantity, reason) VALUES ($1, $2, $3, $4, $5)`,
      [productId, req.user.id, type, quantity, reason],
    );
    const updated = await client.query(
      `UPDATE products SET physical_stock = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [productId, newPhysical],
    );
    return updated.rows[0];
  });

  res.status(201).json(toInventoryItem(product));
}
