import { AppDataSource } from '../config/database';
import { Companion } from '../models/Companion';
import { Appointment } from '../models/Appointment';
import logger from '../config/logger';
import { FindOptionsWhere } from 'typeorm';

export class CompanionService {
  private companionRepository = AppDataSource.getRepository(Companion);
  private appointmentRepository = AppDataSource.getRepository(Appointment);

  /**
   * Create a new companion
   */
  async createCompanion(data: {
    name: string;
    phone: string;
    idCard?: string;
    gender?: 'male' | 'female';
    age?: number;
    experience?: string;
    certifications?: string;
  }): Promise<Companion> {
    try {
      const companion = this.companionRepository.create({
        ...data,
        status: 'available',
      });

      await this.companionRepository.save(companion);

      logger.info('Companion created', { companionId: companion.id, name: companion.name });
      return companion;
    } catch (error) {
      logger.error('Failed to create companion', { error, data });
      throw error;
    }
  }

  /**
   * Get companion list with optional filters
   */
  async getCompanions(filters?: {
    status?: 'available' | 'busy' | 'inactive';
    gender?: 'male' | 'female';
  }): Promise<Companion[]> {
    try {
      const where: FindOptionsWhere<Companion> = {};

      if (filters?.status) {
        where.status = filters.status;
      }
      if (filters?.gender) {
        where.gender = filters.gender;
      }

      const companions = await this.companionRepository.find({
        where,
        order: { createdAt: 'DESC' },
      });

      logger.info('Companions retrieved', { count: companions.length, filters });
      return companions;
    } catch (error) {
      logger.error('Failed to get companions', { error, filters });
      throw error;
    }
  }

  /**
   * Get companion by ID
   */
  async getCompanionById(companionId: string): Promise<Companion | null> {
    try {
      const companion = await this.companionRepository.findOne({
        where: { id: companionId },
      });

      if (!companion) {
        logger.warn('Companion not found', { companionId });
        return null;
      }

      logger.info('Companion retrieved', { companionId });
      return companion;
    } catch (error) {
      logger.error('Failed to get companion', { error, companionId });
      throw error;
    }
  }

  /**
   * Update companion information
   */
  async updateCompanion(
    companionId: string,
    updates: {
      name?: string;
      phone?: string;
      idCard?: string;
      gender?: 'male' | 'female';
      age?: number;
      experience?: string;
      certifications?: string;
      status?: 'available' | 'busy' | 'inactive';
    }
  ): Promise<Companion> {
    try {
      const companion = await this.companionRepository.findOne({
        where: { id: companionId },
      });

      if (!companion) {
        throw new Error('COMPANION_NOT_FOUND');
      }

      // Update fields
      Object.assign(companion, updates);

      await this.companionRepository.save(companion);

      logger.info('Companion updated', { companionId, updates });
      return companion;
    } catch (error) {
      logger.error('Failed to update companion', { error, companionId, updates });
      throw error;
    }
  }

  /**
   * Delete companion
   */
  async deleteCompanion(companionId: string): Promise<void> {
    try {
      const companion = await this.companionRepository.findOne({
        where: { id: companionId },
      });

      if (!companion) {
        throw new Error('COMPANION_NOT_FOUND');
      }

      await this.companionRepository.remove(companion);

      logger.info('Companion deleted', { companionId });
    } catch (error) {
      logger.error('Failed to delete companion', { error, companionId });
      throw error;
    }
  }

  /**
   * Assign companion to appointment
   */
  async assignCompanion(
    appointmentId: string,
    companionId: string,
    assignedBy: string
  ): Promise<Appointment> {
    try {
      // Get appointment
      const appointment = await this.appointmentRepository.findOne({
        where: { id: appointmentId },
      });

      if (!appointment) {
        throw new Error('APPOINTMENT_NOT_FOUND');
      }

      // Check if appointment is already assigned
      if (appointment.status === 'assigned' || appointment.companionId) {
        throw new Error('APPOINTMENT_ALREADY_ASSIGNED');
      }

      // Check if appointment is cancelled
      if (appointment.status === 'cancelled') {
        throw new Error('APPOINTMENT_CANCELLED');
      }

      // Get companion
      const companion = await this.companionRepository.findOne({
        where: { id: companionId },
      });

      if (!companion) {
        throw new Error('COMPANION_NOT_FOUND');
      }

      // Check if companion is available
      if (companion.status !== 'available') {
        throw new Error('COMPANION_NOT_AVAILABLE');
      }

      // Assign companion to appointment
      appointment.companionId = companionId;
      appointment.status = 'assigned';
      appointment.assignedAt = new Date();
      appointment.assignedBy = assignedBy;

      await this.appointmentRepository.save(appointment);

      // Update companion status to busy
      companion.status = 'busy';
      await this.companionRepository.save(companion);

      logger.info('Companion assigned to appointment', {
        appointmentId,
        companionId,
        assignedBy,
      });

      return appointment;
    } catch (error) {
      logger.error('Failed to assign companion', { error, appointmentId, companionId });
      throw error;
    }
  }
}
