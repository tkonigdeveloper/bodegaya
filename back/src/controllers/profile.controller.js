import { query } from '../config/db.js';
import { notFound } from '../utils/httpError.js';
import { toProduct, toUser } from '../utils/mappers.js';

// GET /bff/profile  (privada): usuario + sus publicaciones
export async function getProfile(req, res) {
  const userResult = await query('SELECT id, name, email, phone, role FROM users WHERE id = $1', [req.user.id]);
  if (!userResult.rows[0]) throw notFound('Usuario no encontrado');

  const products = await query(
    `SELECT p.*, c.name AS category_name
     FROM products p LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.user_id = $1 ORDER BY p.created_at DESC`,
    [req.user.id],
  );
  res.json({ user: toUser(userResult.rows[0]), products: products.rows.map(toProduct) });
}
