import { Router } from 'express';
import { CompanionController } from '../controllers/CompanionController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();
const companionController = new CompanionController();

// All companion routes require authentication
router.use(authenticate);

// POST /api/companions - Create companion (admin only)
router.post('/', requireAdmin, companionController.createCompanion);

// GET /api/companions - Get companion list
router.get('/', companionController.getCompanions);

// GET /api/companions/:id - Get companion details
router.get('/:id', companionController.getCompanionById);

// PUT /api/companions/:id - Update companion (admin only)
router.put('/:id', requireAdmin, companionController.updateCompanion);

// DELETE /api/companions/:id - Delete companion (admin only)
router.delete('/:id', requireAdmin, companionController.deleteCompanion);

export default router;
