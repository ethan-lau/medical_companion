import { AppDataSource } from '../config/database';
import { Appointment } from '../models/Appointment';
import { User } from '../models/User';
import logger from '../config/logger';
import { FindOptionsWhere } from 'typeorm';

export class AppointmentService {
  private appointmentRepository = AppDataSource.getRepository(Appointment);
  private userRepository = AppDataSource.getRepository(User);

  /**
   * Create a new appointment
   */
  async createAppointment(data: {
    userId: string;
    hospitalName: string;
    hospitalAddress: string;
    department: string;
    appointmentTime: Date;
    patientName: string;
    patientPhone: string;
    patientAge: number;
    patientGender: string;
    medicalCondition: string;
    specialRequirements?: string;
  }): Promise<Appointment> {
    try {
      // Verify user exists
      const user = await this.userRepository.findOne({
        where: { id: data.userId },
      });

      if (!user) {
        throw new Error('USER_NOT_FOUND');
      }

      const appointment = this.appointmentRepository.create({
        ...data,
        status: 'pending',
      });

      await this.appointmentRepository.save(appointment);

      logger.info('Appointment created', { appointmentId: appointment.id, userId: data.userId });
      return appointment;
    } catch (error) {
      logger.error('Failed to create appointment', { error, data });
      throw error;
    }
  }

  /**
   * Get appointments with optional filters
   */
  async getAppointments(filters?: {
    userId?: string;
    status?: string;
    companionId?: string;
  }): Promise<Appointment[]> {
    try {
      const where: FindOptionsWhere<Appointment> = {};

      if (filters?.userId) {
        where.userId = filters.userId;
      }
      if (filters?.status) {
        where.status = filters.status;
      }
      if (filters?.companionId) {
        where.companionId = filters.companionId;
      }

      const appointments = await this.appointmentRepository.find({
        where,
        order: { createdAt: 'DESC' },
        relations: ['user', 'companion', 'paymentRecord'],
      });

      logger.info('Appointments retrieved', { count: appointments.length, filters });
      return appointments;
    } catch (error) {
      logger.error('Failed to get appointments', { error, filters });
      throw error;
    }
  }

  /**
   * Get appointment by ID
   */
  async getAppointmentById(appointmentId: string): Promise<Appointment | null> {
    try {
      const appointment = await this.appointmentRepository.findOne({
        where: { id: appointmentId },
        relations: ['user', 'companion', 'paymentRecord'],
      });

      if (!appointment) {
        logger.warn('Appointment not found', { appointmentId });
        return null;
      }

      logger.info('Appointment retrieved', { appointmentId });
      return appointment;
    } catch (error) {
      logger.error('Failed to get appointment', { error, appointmentId });
      throw error;
    }
  }

  /**
   * Cancel appointment
   */
  async cancelAppointment(appointmentId: string, userId: string): Promise<Appointment> {
    try {
      const appointment = await this.appointmentRepository.findOne({
        where: { id: appointmentId },
      });

      if (!appointment) {
        throw new Error('APPOINTMENT_NOT_FOUND');
      }

      // Verify user owns the appointment
      if (appointment.userId !== userId) {
        throw new Error('UNAUTHORIZED');
      }

      // Check if appointment can be cancelled
      if (appointment.status === 'completed') {
        throw new Error('CANNOT_CANCEL_COMPLETED');
      }

      if (appointment.status === 'cancelled') {
        throw new Error('ALREADY_CANCELLED');
      }

      appointment.status = 'cancelled';
      await this.appointmentRepository.save(appointment);

      logger.info('Appointment cancelled', { appointmentId, userId });
      return appointment;
    } catch (error) {
      logger.error('Failed to cancel appointment', { error, appointmentId, userId });
      throw error;
    }
  }
}
