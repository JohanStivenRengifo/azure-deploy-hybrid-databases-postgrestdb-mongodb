import { Router } from 'express';
import { getMunicipios } from '../controllers/municipioController';

const router = Router();

router.get('/municipios', getMunicipios);

export default router;
