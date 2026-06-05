import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { env } from './env';

export const pgPool = new Pool({
  host: env.PG_HOST,
  port: env.PG_PORT,
  user: env.PG_USER,
  password: env.PG_PASSWORD,
  database: env.PG_DATABASE,
  ssl: env.PG_SSL ? { rejectUnauthorized: true } : undefined,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export async function connectPostgres(): Promise<void> {
  const client = await pgPool.connect();
  try {
    await client.query('SELECT 1');
    console.log('PostgreSQL conectado');
  } finally {
    client.release();
  }
}

export async function query<T extends QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  return pgPool.query<T>(text, params);
}

export async function closePostgres(): Promise<void> {
  await pgPool.end();
}
