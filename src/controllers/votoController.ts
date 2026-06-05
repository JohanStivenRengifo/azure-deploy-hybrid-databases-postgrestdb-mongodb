import type { Request, Response } from 'express';
import { registrarVoto, obtenerResumenMunicipio } from '../services/votoService';
import { logAudit } from '../services/auditService';
import { asyncHandler } from '../utils/asyncHandler';

export const postVoto = asyncHandler(async (req: Request, res: Response) => {
  const { documento, candidato } = req.body as { documento: string; candidato: string };

  try {
    const voto = await registrarVoto({ documento, candidato });

    await logAudit({
      action: 'VOTO_REGISTRADO',
      entity: 'votos',
      entityId: String(voto.id),
      payload: { documento, candidato, mesaId: voto.mesa_id },
      req,
      success: true,
    });

    res.status(201).json({
      success: true,
      message: 'Voto registrado correctamente',
      data: voto,
    });
  } catch (error) {
    await logAudit({
      action: 'VOTO_RECHAZADO',
      entity: 'votos',
      payload: { documento, candidato },
      req,
      success: false,
      errorMessage: error instanceof Error ? error.message : 'Error desconocido',
    });
    throw error;
  }
});

export const getResumenMunicipio = asyncHandler(async (req: Request, res: Response) => {
  const { municipioId } = req.params as unknown as { municipioId: number };
  const resumen = await obtenerResumenMunicipio(municipioId);

  await logAudit({
    action: 'CONSULTA_RESUMEN',
    entity: 'municipios',
    entityId: String(municipioId),
    payload: {
      totalVotantes: resumen.totalVotantes,
      votantesQueVotaron: resumen.votantesQueVotaron,
    },
    req,
  });

  res.json({
    success: true,
    data: resumen,
  });
});
