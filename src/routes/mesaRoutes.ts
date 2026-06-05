import { Router } from 'express';
import { z } from 'zod';
import { getMesas } from '../controllers/mesaController';
import { validate } from '../middleware/validate';

const router = Router();

const mesasQuerySchema = z.object({
  municipioId: z
    .string()
    .regex(/^\d+$/, 'municipioId debe ser numérico')
    .transform(Number)
    .optional(),
});

router.get('/mesas', validate({ query: mesasQuerySchema }), getMesas);

export default router;
