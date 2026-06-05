import type { Request, Response } from 'express';
import { listMunicipios } from '../services/municipioService';
import { logAudit } from '../services/auditService';
import { asyncHandler } from '../utils/asyncHandler';

export const getMunicipios = asyncHandler(async (req: Request, res: Response) => {
  const municipios = await listMunicipios();

  await logAudit({
    action: 'CONSULTA_MUNICIPIOS',
    entity: 'municipios',
    payload: { total: municipios.length },
    req,
  });

  res.json({
    success: true,
    data: municipios,
    total: municipios.length,
  });
});
