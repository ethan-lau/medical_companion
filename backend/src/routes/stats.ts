import { Router } from 'express';
import { StatsController } from '../controllers/StatsController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();
const statsController = new StatsController();

// All stats routes require admin authentication
router.use(authenticate);
router.use(requireAdmin);

// GET /api/stats/dashboard - Get dashboard statistics
router.get('/dashboard', statsController.getDashboardStats);

export default router;
