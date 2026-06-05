import type { Request, Response } from 'express';
import { listMesas } from '../services/mesaService';
import { logAudit } from '../services/auditService';
import { asyncHandler } from '../utils/asyncHandler';

interface MesasQuery {
  municipioId?: number;
}

export const getMesas = asyncHandler(async (req: Request, res: Response) => {
  const { municipioId } = req.query as MesasQuery;
  const mesas = await listMesas(municipioId);

  await logAudit({
    action: 'CONSULTA_MESAS',
    entity: 'mesas',
    entityId: municipioId?.toString(),
    payload: { municipioId, total: mesas.length },
    req,
  });

  res.json({
    success: true,
    data: mesas,
    total: mesas.length,
    filters: municipioId !== undefined ? { municipioId } : {},
  });
});
