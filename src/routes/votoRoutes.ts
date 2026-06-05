import { Router } from 'express';
import { z } from 'zod';
import { postVoto, getResumenMunicipio } from '../controllers/votoController';
import { validate } from '../middleware/validate';

const router = Router();

const votoBodySchema = z.object({
  documento: z
    .string()
    .trim()
    .min(5, 'documento debe tener al menos 5 caracteres')
    .max(20, 'documento no puede exceder 20 caracteres'),
  candidato: z
    .string()
    .trim()
    .min(2, 'candidato debe tener al menos 2 caracteres')
    .max(100, 'candidato no puede exceder 100 caracteres'),
});

const municipioIdParamSchema = z.object({
  municipioId: z
    .string()
    .regex(/^\d+$/, 'municipioId debe ser numérico')
    .transform(Number),
});

router.post('/voto', validate({ body: votoBodySchema }), postVoto);

router.get(
  '/resumen/:municipioId',
  validate({ params: municipioIdParamSchema }),
  getResumenMunicipio,
);

export default router;
