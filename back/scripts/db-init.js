// Ejecuta db/init.sql sobre la base de DATABASE_URL: npm run db:init
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const sql = await readFile(new URL('../db/init.sql', import.meta.url), 'utf8');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();
try {
  await client.query(sql);
  console.log('✔ Base de datos creada y poblada con datos de ejemplo');
} finally {
  await client.end();
}
