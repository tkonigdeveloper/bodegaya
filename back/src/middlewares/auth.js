import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { unauthorized } from '../utils/httpError.js';

// Protege rutas privadas: exige "Authorization: Bearer <token>" y deja el usuario en req.user
export function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized();

  try {
    req.user = jwt.verify(token, env.jwtSecret); // { id, email, role }
    next();
  } catch {
    throw unauthorized('Sesión inválida o expirada');
  }
}
