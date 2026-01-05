import { AppDataSource } from '../config/database';
import { PaymentRecord } from '../models/PaymentRecord';
import { Appointment } from '../models/Appointment';
import logger from '../config/logger';
import { FindOptionsWhere } from 'typeorm';

export class PaymentRecordService {
  private paymentRecordRepository = AppDataSource.getRepository(PaymentRecord);
  private appointmentRepository = AppDataSource.getRepository(Appointment);

  /**
   * Create payment record from appointment
   */
  async createPaymentRecord(
    appointmentId: string, 
    amount: number,
    priceBreakdown?: { name: string; amount: number }[]
  ): Promise<PaymentRecord> {
    try {
      const appointment = await this.appointmentRepository.findOne({
        where: { id: appointmentId },
      });

      if (!appointment) {
        throw new Error('APPOINTMENT_NOT_FOUND');
      }

      if (appointment.status !== 'assigned') {
        throw new Error('APPOINTMENT_NOT_ASSIGNED');
      }

      // Check if payment record already exists
      const existingRecord = await this.paymentRecordRepository.findOne({
        where: { appointmentId },
      });

      if (existingRecord) {
        throw new Error('PAYMENT_RECORD_ALREADY_EXISTS');
      }

      // Generate record number: PAY + timestamp + random 4 digits
      const recordNo = `PAY${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

      const paymentRecord = this.paymentRecordRepository.create({
        recordNo,
        appointmentId,
        userId: appointment.userId,
        companionId: appointment.companionId,
        amount,
        priceBreakdown,
        status: 'pending',
      });

      await this.paymentRecordRepository.save(paymentRecord);

      logger.info('Payment record created', { paymentRecordId: paymentRecord.id, recordNo, appointmentId });
      return paymentRecord;
    } catch (error) {
      logger.error('Failed to create payment record', { error, appointmentId });
      throw error;
    }
  }

  /**
   * Get payment records with filters
   */
  async getPaymentRecords(filters?: {
    userId?: string;
    companionId?: string;
    status?: string;
  }): Promise<PaymentRecord[]> {
    try {
      const where: FindOptionsWhere<PaymentRecord> = {};

      if (filters?.userId) {
        where.userId = filters.userId;
      }
      if (filters?.companionId) {
        where.companionId = filters.companionId;
      }
      if (filters?.status) {
        where.status = filters.status;
      }

      const paymentRecords = await this.paymentRecordRepository.find({
        where,
        order: { createdAt: 'DESC' },
        relations: ['user', 'companion', 'appointment'],
      });

      logger.info('Payment records retrieved', { count: paymentRecords.length, filters });
      return paymentRecords;
    } catch (error) {
      logger.error('Failed to get payment records', { error, filters });
      throw error;
    }
  }

  /**
   * Get payment record by ID
   */
  async getPaymentRecordById(paymentRecordId: string): Promise<PaymentRecord | null> {
    try {
      const paymentRecord = await this.paymentRecordRepository.findOne({
        where: { id: paymentRecordId },
        relations: ['user', 'companion', 'appointment', 'payments'],
      });

      if (!paymentRecord) {
        logger.warn('Payment record not found', { paymentRecordId });
        return null;
      }

      logger.info('Payment record retrieved', { paymentRecordId });
      return paymentRecord;
    } catch (error) {
      logger.error('Failed to get payment record', { error, paymentRecordId });
      throw error;
    }
  }

  /**
   * Get payment record by appointment ID
   */
  async getPaymentRecordByAppointmentId(appointmentId: string): Promise<PaymentRecord | null> {
    try {
      const paymentRecord = await this.paymentRecordRepository.findOne({
        where: { appointmentId },
        relations: ['user', 'companion', 'appointment', 'payments'],
      });

      if (paymentRecord) {
        logger.info('Payment record found by appointment', { paymentRecordId: paymentRecord.id, appointmentId });
      }

      return paymentRecord;
    } catch (error) {
      logger.error('Failed to get payment record by appointment', { error, appointmentId });
      throw error;
    }
  }

  /**
   * Update payment record status
   */
  async updatePaymentRecordStatus(
    paymentRecordId: string,
    status: string,
    operator: string
  ): Promise<PaymentRecord> {
    try {
      const paymentRecord = await this.paymentRecordRepository.findOne({
        where: { id: paymentRecordId },
      });

      if (!paymentRecord) {
        throw new Error('PAYMENT_RECORD_NOT_FOUND');
      }

      // Validate status transitions
      const validTransitions: Record<string, string[]> = {
        pending: ['paid', 'cancelled'],
        paid: ['in_progress', 'cancelled'],
        in_progress: ['completed', 'cancelled'],
        completed: ['rated'],
        cancelled: [],
        rated: [],
      };

      if (!validTransitions[paymentRecord.status]?.includes(status)) {
        throw new Error('INVALID_STATUS_TRANSITION');
      }

      paymentRecord.status = status;
      await this.paymentRecordRepository.save(paymentRecord);

      logger.info('Payment record status updated', { paymentRecordId, status, operator });
      return paymentRecord;
    } catch (error) {
      logger.error('Failed to update payment record status', { error, paymentRecordId, status });
      throw error;
    }
  }

  /**
   * Rate payment record
   */
  async ratePaymentRecord(
    paymentRecordId: string,
    userId: string,
    rating: number,
    comment?: string
  ): Promise<PaymentRecord> {
    try {
      const paymentRecord = await this.paymentRecordRepository.findOne({
        where: { id: paymentRecordId },
      });

      if (!paymentRecord) {
        throw new Error('PAYMENT_RECORD_NOT_FOUND');
      }

      if (paymentRecord.userId !== userId) {
        throw new Error('UNAUTHORIZED');
      }

      if (paymentRecord.status !== 'completed') {
        throw new Error('PAYMENT_RECORD_NOT_COMPLETED');
      }

      if (paymentRecord.rating) {
        throw new Error('ALREADY_RATED');
      }

      if (rating < 1 || rating > 5) {
        throw new Error('INVALID_RATING');
      }

      paymentRecord.rating = rating;
      paymentRecord.comment = comment;
      paymentRecord.status = 'rated';

      await this.paymentRecordRepository.save(paymentRecord);

      logger.info('Payment record rated', { paymentRecordId, userId, rating });
      return paymentRecord;
    } catch (error) {
      logger.error('Failed to rate payment record', { error, paymentRecordId, userId });
      throw error;
    }
  }
}
