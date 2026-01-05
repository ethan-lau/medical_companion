import { Request, Response } from 'express';
import { PaymentRecordService } from '../services/PaymentRecordService';
import { PricingService } from '../services/PricingService';
import logger from '../config/logger';

export class PaymentRecordController {
  private paymentRecordService = new PaymentRecordService();
  private pricingService = new PricingService();

  /**
   * POST /api/payment-records - Create payment record
   */
  createPaymentRecord = async (req: Request, res: Response): Promise<void> => {
    try {
      const { appointmentId, isUrgent, isNightTime, isWeekend } = req.body;

      if (!appointmentId) {
        res.status(400).json({
          success: false,
          error: 'MISSING_REQUIRED_FIELDS',
          message: 'Appointment ID is required',
        });
        return;
      }

      // Check if payment record already exists for this appointment
      const existingRecord = await this.paymentRecordService.getPaymentRecordByAppointmentId(appointmentId);
      if (existingRecord) {
        // Return existing payment record instead of error
        res.json({
          success: true,
          data: existingRecord,
          message: 'Payment record already exists',
        });
        return;
      }

      // Calculate price based on pricing config
      const priceResult = await this.pricingService.calculateOrderPrice({
        isUrgent: isUrgent || false,
        isNightTime: isNightTime || false,
        isWeekend: isWeekend || false,
      });
      
      const paymentRecord = await this.paymentRecordService.createPaymentRecord(
        appointmentId, 
        priceResult.total,
        priceResult.breakdown
      );

      res.status(201).json({
        success: true,
        data: paymentRecord,
      });
    } catch (error: any) {
      logger.error('Create payment record failed', { error, body: req.body });

      const errorMap: Record<string, { status: number; error: string; message: string }> = {
        APPOINTMENT_NOT_FOUND: {
          status: 404,
          error: 'APPOINTMENT_NOT_FOUND',
          message: 'Appointment not found',
        },
        APPOINTMENT_NOT_ASSIGNED: {
          status: 400,
          error: 'APPOINTMENT_NOT_ASSIGNED',
          message: 'Appointment must be assigned before creating payment record',
        },
        PAYMENT_RECORD_ALREADY_EXISTS: {
          status: 400,
          error: 'PAYMENT_RECORD_ALREADY_EXISTS',
          message: 'Payment record already exists for this appointment',
        },
      };

      const errorResponse = errorMap[error.message];
      if (errorResponse) {
        res.status(errorResponse.status).json({
          success: false,
          error: errorResponse.error,
          message: errorResponse.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to create payment record',
      });
    }
  };

  /**
   * GET /api/payment-records - Get payment records
   */
  getPaymentRecords = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, companionId, status } = req.query;
      const requestingUserId = req.user?.userId;
      const isAdmin = req.user?.role === 'admin' || req.user?.role === 'super_admin';

      const filters: any = {};

      // Non-admin users can only see their own payment records
      if (!isAdmin && requestingUserId) {
        filters.userId = requestingUserId;
      } else if (userId) {
        filters.userId = userId as string;
      }

      if (companionId) {
        filters.companionId = companionId as string;
      }
      if (status) {
        filters.status = status as string;
      }

      const paymentRecords = await this.paymentRecordService.getPaymentRecords(filters);

      res.json({
        success: true,
        data: paymentRecords,
      });
    } catch (error) {
      logger.error('Get payment records failed', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get payment records',
      });
    }
  };

  /**
   * GET /api/payment-records/:id - Get payment record details
   */
  getPaymentRecordById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const requestingUserId = req.user?.userId;
      const isAdmin = req.user?.role === 'admin';

      const paymentRecord = await this.paymentRecordService.getPaymentRecordById(id);

      if (!paymentRecord) {
        res.status(404).json({
          success: false,
          error: 'PAYMENT_RECORD_NOT_FOUND',
          message: 'Payment record not found',
        });
        return;
      }

      // Non-admin users can only see their own payment records
      if (!isAdmin && paymentRecord.userId !== requestingUserId) {
        res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'You can only access your own payment records',
        });
        return;
      }

      res.json({
        success: true,
        data: paymentRecord,
      });
    } catch (error) {
      logger.error('Get payment record failed', { error, params: req.params });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get payment record',
      });
    }
  };

  /**
   * PUT /api/payment-records/:id/status - Update payment record status
   */
  updatePaymentRecordStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const operator = req.user?.userId || 'system';

      if (!status) {
        res.status(400).json({
          success: false,
          error: 'MISSING_STATUS',
          message: 'Status is required',
        });
        return;
      }

      const paymentRecord = await this.paymentRecordService.updatePaymentRecordStatus(id, status, operator);

      res.json({
        success: true,
        data: paymentRecord,
      });
    } catch (error: any) {
      logger.error('Update payment record status failed', { error, params: req.params, body: req.body });

      const errorMap: Record<string, { status: number; error: string; message: string }> = {
        PAYMENT_RECORD_NOT_FOUND: {
          status: 404,
          error: 'PAYMENT_RECORD_NOT_FOUND',
          message: 'Payment record not found',
        },
        INVALID_STATUS_TRANSITION: {
          status: 400,
          error: 'INVALID_STATUS_TRANSITION',
          message: 'Invalid status transition',
        },
      };

      const errorResponse = errorMap[error.message];
      if (errorResponse) {
        res.status(errorResponse.status).json({
          success: false,
          error: errorResponse.error,
          message: errorResponse.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to update payment record status',
      });
    }
  };

  /**
   * POST /api/payment-records/:id/pay - Pay payment record
   */
  payPaymentRecord = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'UNAUTHORIZED',
          message: 'User not authenticated',
        });
        return;
      }

      // Get payment record
      const paymentRecord = await this.paymentRecordService.getPaymentRecordById(id);
      
      if (!paymentRecord) {
        res.status(404).json({
          success: false,
          error: 'PAYMENT_RECORD_NOT_FOUND',
          message: 'Payment record not found',
        });
        return;
      }

      // Check if user owns this payment record
      if (paymentRecord.userId !== userId) {
        res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'You can only pay your own payment records',
        });
        return;
      }

      // Check payment record status
      if (paymentRecord.status !== 'pending') {
        res.status(400).json({
          success: false,
          error: 'INVALID_PAYMENT_RECORD_STATUS',
          message: 'Payment record cannot be paid',
        });
        return;
      }

      // In production, this would integrate with WeChat Pay
      // For now, we'll simulate payment success
      const updatedPaymentRecord = await this.paymentRecordService.updatePaymentRecordStatus(id, 'paid', userId);

      res.json({
        success: true,
        data: updatedPaymentRecord,
        message: 'Payment successful',
      });
    } catch (error) {
      logger.error('Pay payment record failed', { error, params: req.params });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to process payment',
      });
    }
  };

  /**
   * POST /api/payment-records/:id/rate - Rate payment record
   */
  ratePaymentRecord = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { rating, comment } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'UNAUTHORIZED',
          message: 'User not authenticated',
        });
        return;
      }

      if (!rating) {
        res.status(400).json({
          success: false,
          error: 'MISSING_RATING',
          message: 'Rating is required',
        });
        return;
      }

      const paymentRecord = await this.paymentRecordService.ratePaymentRecord(id, userId, rating, comment);

      res.json({
        success: true,
        data: paymentRecord,
      });
    } catch (error: any) {
      logger.error('Rate payment record failed', { error, params: req.params, body: req.body });

      const errorMap: Record<string, { status: number; error: string; message: string }> = {
        PAYMENT_RECORD_NOT_FOUND: {
          status: 404,
          error: 'PAYMENT_RECORD_NOT_FOUND',
          message: 'Payment record not found',
        },
        UNAUTHORIZED: {
          status: 403,
          error: 'UNAUTHORIZED',
          message: 'You can only rate your own payment records',
        },
        PAYMENT_RECORD_NOT_COMPLETED: {
          status: 400,
          error: 'PAYMENT_RECORD_NOT_COMPLETED',
          message: 'Payment record must be completed before rating',
        },
        ALREADY_RATED: {
          status: 400,
          error: 'ALREADY_RATED',
          message: 'Payment record has already been rated',
        },
        INVALID_RATING: {
          status: 400,
          error: 'INVALID_RATING',
          message: 'Rating must be between 1 and 5',
        },
      };

      const errorResponse = errorMap[error.message];
      if (errorResponse) {
        res.status(errorResponse.status).json({
          success: false,
          error: errorResponse.error,
          message: errorResponse.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to rate payment record',
      });
    }
  };
}
