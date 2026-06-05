import type { Request, Response } from 'express';
import { logAudit } from '../services/auditService';
import {
  executeMongoAggregate,
  executeMongoFind,
  executePostgresQuery,
} from '../services/queryService';
import { asyncHandler } from '../utils/asyncHandler';

export const postQuery = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as
    | { engine: 'postgres'; sql: string; params?: unknown[] }
    | {
        engine: 'mongo';
        operation: 'find';
        collection: string;
        filter?: Record<string, unknown>;
        projection?: Record<string, number | boolean>;
        sort?: Record<string, 1 | -1>;
        limit?: number;
      }
    | {
        engine: 'mongo';
        operation: 'aggregate';
        collection: string;
        pipeline: Record<string, unknown>[];
      };

  let result;

  if (body.engine === 'postgres') {
    try {
      result = await executePostgresQuery({ sql: body.sql, params: body.params });

      await logAudit({
        action: 'CONSULTA_SQL_POSTGRES',
        entity: 'query',
        payload: {
          sqlPreview: body.sql.slice(0, 200),
          rowCount: result.rowCount,
          durationMs: result.durationMs,
        },
        req,
      });
    } catch (error) {
      await logAudit({
        action: 'CONSULTA_SQL_POSTGRES',
        entity: 'query',
        payload: { sqlPreview: body.sql.slice(0, 200) },
        req,
        success: false,
        errorMessage: error instanceof Error ? error.message : 'Error en consulta SQL',
      }).catch(() => undefined);
      throw error;
    }
  } else if (body.operation === 'find') {
    result = await executeMongoFind({
      collection: body.collection,
      filter: body.filter,
      projection: body.projection,
      sort: body.sort,
      limit: body.limit,
    });

    await logAudit({
      action: 'CONSULTA_MONGO',
      entity: body.collection,
      payload: {
        operation: 'find',
        rowCount: result.rowCount,
        durationMs: result.durationMs,
      },
      req,
    });
  } else {
    result = await executeMongoAggregate({
      collection: body.collection,
      pipeline: body.pipeline,
    });

    await logAudit({
      action: 'CONSULTA_MONGO',
      entity: body.collection,
      payload: {
        operation: 'aggregate',
        rowCount: result.rowCount,
        durationMs: result.durationMs,
      },
      req,
    });
  }

  res.json({
    success: true,
    data: result,
  });
});
