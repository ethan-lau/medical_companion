import { Router } from 'express';
import { CompanionController } from '../controllers/CompanionController';
import { AppointmentController } from '../controllers/AppointmentController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();
const companionController = new CompanionController();
const appointmentController = new AppointmentController();

// All appointment routes require authentication
router.use(authenticate);

// POST /api/appointments/:id/assign - Assign companion to appointment (admin only)
router.post('/:id/assign', requireAdmin, companionController.assignCompanion);

// POST /api/appointments - Create appointment
router.post('/', appointmentController.createAppointment);

// GET /api/appointments - Get appointments
router.get('/', appointmentController.getAppointments);

// GET /api/appointments/:id - Get appointment details
router.get('/:id', appointmentController.getAppointmentById);

// PUT /api/appointments/:id/cancel - Cancel appointment
router.put('/:id/cancel', appointmentController.cancelAppointment);

export default router;
