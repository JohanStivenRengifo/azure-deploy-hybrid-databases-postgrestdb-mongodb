import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      details: err.flatten().fieldErrors,
    });
    return;
  }

  if (err && typeof err === 'object' && 'code' in err) {
    const pgCode = (err as { code: string }).code;
    if (pgCode === '23505') {
      res.status(409).json({
        success: false,
        message: 'Conflicto: registro duplicado',
      });
      return;
    }
    if (typeof pgCode === 'string' && /^[0-9A-Z]{5}$/.test(pgCode) && 'message' in err) {
      res.status(400).json({
        success: false,
        message: 'Error en la consulta SQL',
        details: {
          code: pgCode,
          detail: (err as { message: string }).message,
        },
      });
      return;
    }
  }

  console.error(err);

  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    ...(env.NODE_ENV === 'development' && err instanceof Error
      ? { stack: err.stack }
      : {}),
  });
}
