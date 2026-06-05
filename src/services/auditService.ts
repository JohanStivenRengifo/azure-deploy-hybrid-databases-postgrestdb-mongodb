import type { Request } from 'express';
import { AuditLog, type AuditAction } from '../models/AuditLog';

interface LogAuditParams {
  action: AuditAction;
  entity: string;
  entityId?: string;
  payload?: Record<string, unknown>;
  req?: Request;
  success?: boolean;
  errorMessage?: string;
}

export async function logAudit(params: LogAuditParams): Promise<void> {
  const { action, entity, entityId, payload = {}, req, success = true, errorMessage } = params;

  await AuditLog.create({
    action,
    entity,
    entityId,
    payload,
    ip: req?.ip ?? req?.socket.remoteAddress,
    userAgent: req?.get('user-agent'),
    success,
    errorMessage,
  });
}
