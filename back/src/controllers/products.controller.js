import { query } from '../config/db.js';
import { badRequest } from '../utils/httpError.js';
import { toProduct } from '../utils/mappers.js';

// POST /bff/products  (privada)
export async function createProduct(req, res) {
  const { sku, name, description, imageUrl, priceCents, physicalStock = 0, minStock = 0, categoryId } =
    req.body ?? {};
  if (!sku || !name || !Number.isInteger(priceCents) || priceCents < 0) {
    throw badRequest('sku, name y priceCents (entero >= 0) son obligatorios');
  }

  const { rows } = await query(
    `INSERT INTO products (sku, name, description, image_url, price_cents, physical_stock, min_stock, category_id, user_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [sku, name, description ?? null, imageUrl ?? null, priceCents, physicalStock, minStock, categoryId ?? null, req.user.id],
  );
  res.status(201).json(toProduct(rows[0]));
}
