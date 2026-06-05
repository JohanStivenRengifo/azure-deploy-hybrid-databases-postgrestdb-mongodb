import type { Request, Response } from 'express';
import { env } from '../config/env';
import { asyncHandler } from '../utils/asyncHandler';

export const getQueryHelp = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Use POST /api/query con Content-Type: application/json',
    authRequired: Boolean(env.QUERY_API_KEY),
    authHeader: env.QUERY_API_KEY ? 'X-Query-Api-Key' : null,
    maxRows: env.QUERY_MAX_ROWS,
    examples: {
      postgres: {
        method: 'POST',
        path: '/api/query',
        body: {
          engine: 'postgres',
          sql: "SELECT d.nombre AS departamento, COUNT(v.id) AS votantes FROM departamentos d JOIN municipios m ON m.departamento_id = d.id JOIN mesas ms ON ms.municipio_id = m.id JOIN votantes v ON v.mesa_id = ms.id WHERE m.nombre ILIKE 'Popayán' GROUP BY d.nombre",
        },
      },
      mongoFind: {
        method: 'POST',
        path: '/api/query',
        body: {
          engine: 'mongo',
          operation: 'find',
          collection: 'audit_logs',
          filter: { action: 'VOTO_REGISTRADO' },
          limit: 20,
        },
      },
      mongoAggregate: {
        method: 'POST',
        path: '/api/query',
        body: {
          engine: 'mongo',
          operation: 'aggregate',
          collection: 'audit_logs',
          pipeline: [{ $group: { _id: '$action', total: { $sum: 1 } } }],
        },
      },
    },
  });
});
