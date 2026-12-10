import pg from 'pg';
import { env } from './env.js';

export const pool = new pg.Pool({ connectionString: env.databaseUrl });

// Consulta simple: const { rows } = await query('SELECT ...', [param])
export const query = (text, params) => pool.query(text, params);

// Ejecuta fn(client) dentro de una transacción: COMMIT si todo sale bien, ROLLBACK si falla.
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
