import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { pgPool } from '../config/postgres';
import { asyncHandler } from '../utils/asyncHandler';
import { logAudit } from '../services/auditService';

export const getHealth = asyncHandler(async (req: Request, res: Response) => {
  let postgres: 'up' | 'down' = 'down';
  let mongo: 'up' | 'down' = 'down';

  try {
    await pgPool.query('SELECT 1');
    postgres = 'up';
  } catch {
    postgres = 'down';
  }

  try {
    mongo = mongoose.connection.readyState === 1 ? 'up' : 'down';
  } catch {
    mongo = 'down';
  }

  const status = postgres === 'up' && mongo === 'up' ? 'ok' : 'degraded';

  try {
    await logAudit({
      action: 'HEALTH_CHECK',
      entity: 'system',
      payload: { postgres, mongo, status },
      req,
      success: status === 'ok',
    });
  } catch {
    // Mongo puede no estar listo; no fallar el health por auditoría
  }

  res.status(status === 'ok' ? 200 : 503).json({
    success: status === 'ok',
    status,
    services: { postgres, mongo },
    timestamp: new Date().toISOString(),
  });
});
