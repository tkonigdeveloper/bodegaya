import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { badRequest, unauthorized } from '../utils/httpError.js';
import { toUser } from '../utils/mappers.js';

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

// POST /bff/auth/register
export async function register(req, res) {
  const { name, email, password, phone } = req.body ?? {};
  if (!name || !email || !password) throw badRequest('name, email y password son obligatorios');
  if (password.length < 8) throw badRequest('La contraseña debe tener al menos 8 caracteres');

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO users (name, email, password, phone)
     VALUES ($1, LOWER($2), $3, $4)
     RETURNING id, name, email, phone, role`,
    [name, email, hash, phone ?? null],
  );
  const user = toUser(rows[0]);
  res.status(201).json({ token: signToken(user), user });
}

// POST /bff/auth/login
export async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (!email || !password) throw badRequest('email y password son obligatorios');

  const { rows } = await query('SELECT * FROM users WHERE email = LOWER($1)', [email]);
  const row = rows[0];
  if (!row || !(await bcrypt.compare(password, row.password))) {
    throw unauthorized('Email o contraseña incorrectos');
  }
  const user = toUser(row);
  res.json({ token: signToken(user), user });
}
