import { Router } from 'express';
import healthRoutes from './healthRoutes';
import municipioRoutes from './municipioRoutes';
import mesaRoutes from './mesaRoutes';
import votoRoutes from './votoRoutes';
import queryRoutes from './queryRoutes';

const router = Router();

router.use(healthRoutes);
router.use('/api', municipioRoutes);
router.use('/api', mesaRoutes);
router.use('/api', votoRoutes);
router.use('/api', queryRoutes);

export default router;
