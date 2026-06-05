import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export function requireQueryAccess(req: Request, _res: Response, next: NextFunction): void {
  if (!env.QUERY_API_KEY) {
    next();
    return;
  }

  const provided = req.get('x-query-api-key');

  if (provided !== env.QUERY_API_KEY) {
    throw new AppError(401, 'Se requiere cabecera X-Query-Api-Key válida');
  }

  next();
}
