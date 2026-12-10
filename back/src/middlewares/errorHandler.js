// Respuesta 404 para rutas que no existen
export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// Manejo central de errores: todas las rutas terminan aquí si algo falla
export function errorHandler(err, _req, res, _next) {
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  // Errores de PostgreSQL más comunes
  if (err.code === '23505') return res.status(409).json({ error: 'El registro ya existe' });
  if (err.code === '22P02') return res.status(400).json({ error: 'Identificador inválido' });
  if (err.code === '23503') return res.status(400).json({ error: 'Referencia inexistente' });

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
