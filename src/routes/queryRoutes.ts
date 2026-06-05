import { Router } from 'express';
import { z } from 'zod';
import { postQuery } from '../controllers/queryController';
import { getQueryHelp } from '../controllers/queryHelpController';
import { requireQueryAccess } from '../middleware/queryAuth';
import { validate } from '../middleware/validate';

const router = Router();

const postgresBodySchema = z.object({
  engine: z.literal('postgres'),
  sql: z.string().trim().min(8, 'sql debe tener al menos 8 caracteres'),
  params: z.array(z.unknown()).max(20).optional(),
});

const mongoFindBodySchema = z.object({
  engine: z.literal('mongo'),
  operation: z.literal('find'),
  collection: z.literal('audit_logs'),
  filter: z.record(z.unknown()).optional(),
  projection: z.record(z.union([z.number(), z.boolean()])).optional(),
  sort: z.record(z.union([z.literal(1), z.literal(-1)])).optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
});

const mongoAggregateBodySchema = z.object({
  engine: z.literal('mongo'),
  operation: z.literal('aggregate'),
  collection: z.literal('audit_logs'),
  pipeline: z.array(z.record(z.unknown())).min(1).max(20),
});

const queryBodySchema = z.union([
  postgresBodySchema,
  mongoFindBodySchema,
  mongoAggregateBodySchema,
]);

router.get('/query/help', getQueryHelp);
router.post('/query', requireQueryAccess, validate({ body: queryBodySchema }), postQuery);

export default router;
