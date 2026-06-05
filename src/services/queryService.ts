import mongoose from 'mongoose';
import { DatabaseError } from 'pg';
import { pgPool } from '../config/postgres';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { applyRowLimit, assertReadOnlyPostgresSql } from '../utils/sqlGuard';

const ALLOWED_MONGO_COLLECTIONS = new Set(['audit_logs']);

export interface PostgresQueryInput {
  sql: string;
  params?: unknown[];
}

export interface MongoFindInput {
  collection: string;
  filter?: Record<string, unknown>;
  projection?: Record<string, number | boolean>;
  sort?: Record<string, 1 | -1>;
  limit?: number;
}

export interface MongoAggregateInput {
  collection: string;
  pipeline: Record<string, unknown>[];
}

export interface QueryResultPayload {
  engine: 'postgres' | 'mongo';
  rowCount: number;
  rows: unknown[];
  fields?: Array<{ name: string; dataTypeId: number }>;
  durationMs: number;
}

function assertAllowedCollection(collection: string): void {
  if (!ALLOWED_MONGO_COLLECTIONS.has(collection)) {
    throw new AppError(
      400,
      `Colección no permitida. Permitidas: ${[...ALLOWED_MONGO_COLLECTIONS].join(', ')}`,
    );
  }
}

function assertReadOnlyPipeline(pipeline: Record<string, unknown>[]): void {
  const writeStages = ['$out', '$merge'];
  for (const stage of pipeline) {
    const keys = Object.keys(stage);
    for (const key of keys) {
      if (writeStages.includes(key)) {
        throw new AppError(400, `Etapa de escritura no permitida en agregación: ${key}`);
      }
    }
  }
}

export async function executePostgresQuery(
  input: PostgresQueryInput,
): Promise<QueryResultPayload> {
  const started = Date.now();
  const safeSql = assertReadOnlyPostgresSql(input.sql);
  const limitedSql = applyRowLimit(safeSql, env.QUERY_MAX_ROWS);

  try {
    const result = await pgPool.query(limitedSql, input.params ?? []);

    return {
      engine: 'postgres',
      rowCount: result.rowCount ?? result.rows.length,
      rows: result.rows,
      fields: result.fields?.map((field) => ({
        name: field.name,
        dataTypeId: field.dataTypeID,
      })),
      durationMs: Date.now() - started,
    };
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw new AppError(400, 'Error en la consulta SQL', {
        code: error.code,
        detail: error.message,
        position: error.position,
      });
    }
    throw error;
  }
}

export async function executeMongoFind(input: MongoFindInput): Promise<QueryResultPayload> {
  const started = Date.now();
  assertAllowedCollection(input.collection);

  const limit = Math.min(input.limit ?? env.QUERY_MAX_ROWS, env.QUERY_MAX_ROWS);
  const db = mongoose.connection.db;

  if (!db) {
    throw new AppError(503, 'MongoDB no está conectado');
  }

  const collection = db.collection(input.collection);
  const cursor = collection
    .find(input.filter ?? {}, { projection: input.projection })
    .sort(input.sort ?? { createdAt: -1 })
    .limit(limit);

  const rows = await cursor.toArray();

  return {
    engine: 'mongo',
    rowCount: rows.length,
    rows,
    durationMs: Date.now() - started,
  };
}

export async function executeMongoAggregate(
  input: MongoAggregateInput,
): Promise<QueryResultPayload> {
  const started = Date.now();
  assertAllowedCollection(input.collection);

  if (!input.pipeline.length) {
    throw new AppError(400, 'El pipeline de agregación no puede estar vacío');
  }

  assertReadOnlyPipeline(input.pipeline);

  const db = mongoose.connection.db;

  if (!db) {
    throw new AppError(503, 'MongoDB no está conectado');
  }

  const pipeline = [...input.pipeline, { $limit: env.QUERY_MAX_ROWS }];
  const rows = await db.collection(input.collection).aggregate(pipeline).toArray();

  return {
    engine: 'mongo',
    rowCount: rows.length,
    rows,
    durationMs: Date.now() - started,
  };
}
