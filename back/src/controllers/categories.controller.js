import { query } from '../config/db.js';

// GET /bff/categories  (pública): lista para el selector de "Nueva publicación"
export async function listCategories(_req, res) {
  const { rows } = await query('SELECT id, name FROM categories ORDER BY name');
  res.json(rows);
}
