import { Router } from 'express';
import { PaymentRecordController } from '../controllers/PaymentRecordController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();
const paymentRecordController = new PaymentRecordController();

// All payment record routes require authentication
router.use(authenticate);

// POST /api/payment-records - Create payment record
router.post('/', paymentRecordController.createPaymentRecord);

// GET /api/payment-records - Get payment records
router.get('/', paymentRecordController.getPaymentRecords);

// GET /api/payment-records/:id - Get payment record details
router.get('/:id', paymentRecordController.getPaymentRecordById);

// POST /api/payment-records/:id/pay - Pay payment record
router.post('/:id/pay', paymentRecordController.payPaymentRecord);

// PUT /api/payment-records/:id/status - Update payment record status (admin only)
router.put('/:id/status', requireAdmin, paymentRecordController.updatePaymentRecordStatus);

// POST /api/payment-records/:id/rate - Rate payment record
router.post('/:id/rate', paymentRecordController.ratePaymentRecord);

export default router;
