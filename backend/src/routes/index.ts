import { Router } from 'express';
import authRoutes from './auth';
import userRoutes from './user';
import companionRoutes from './companion';
import appointmentRoutes from './appointment';
import paymentRecordRoutes from './payment-record';
import statsRoutes from './stats';
import pricingRoutes from './pricing';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/companions', companionRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/payment-records', paymentRecordRoutes);
router.use('/stats', statsRoutes);
router.use('/pricing', pricingRoutes);

export default router;
