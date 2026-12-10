import { query } from '../config/db.js';
import { notFound } from '../utils/httpError.js';
import { toProduct } from '../utils/mappers.js';

const SELECT_PRODUCT = `
  SELECT p.*, c.name AS category_name
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id`;

// GET /bff/catalog  (opcional: ?category=Bebidas&search=agua)
export async function listCatalog(req, res) {
  const { category, search } = req.query;
  const { rows } = await query(
    `${SELECT_PRODUCT}
     WHERE p.is_active
       AND ($1::text IS NULL OR c.name = $1)
       AND ($2::text IS NULL OR p.name ILIKE '%' || $2 || '%')
     ORDER BY p.name`,
    [category ?? null, search ?? null],
  );
  res.json(rows.map(toProduct));
}

// GET /bff/catalog/:id
export async function getProduct(req, res) {
  const { rows } = await query(`${SELECT_PRODUCT} WHERE p.id = $1 AND p.is_active`, [req.params.id]);
  if (!rows[0]) throw notFound('Producto no encontrado');
  res.json(toProduct(rows[0]));
}
