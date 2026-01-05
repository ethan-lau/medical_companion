import { Request, Response } from 'express';
import { CompanionService } from '../services/CompanionService';
import logger from '../config/logger';

export class CompanionController {
  private companionService = new CompanionService();

  /**
   * POST /api/companions - Create a new companion
   */
  createCompanion = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, phone, idCard, gender, age, experience, certifications } = req.body;

      // Validate required fields
      if (!name || !phone) {
        res.status(400).json({
          success: false,
          error: 'MISSING_REQUIRED_FIELDS',
          message: 'Name and phone are required',
        });
        return;
      }

      // Validate phone format
      if (!/^\d{11}$/.test(phone)) {
        res.status(400).json({
          success: false,
          error: 'INVALID_PHONE',
          message: 'Phone number must be 11 digits',
        });
        return;
      }

      const companion = await this.companionService.createCompanion({
        name,
        phone,
        idCard,
        gender,
        age,
        experience,
        certifications,
      });

      res.status(201).json({
        success: true,
        data: companion,
      });
    } catch (error) {
      logger.error('Create companion failed', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to create companion',
      });
    }
  };

  /**
   * GET /api/companions - Get companion list
   */
  getCompanions = async (req: Request, res: Response): Promise<void> => {
    try {
      const { status, gender } = req.query;

      const companions = await this.companionService.getCompanions({
        status: status as any,
        gender: gender as any,
      });

      res.json({
        success: true,
        data: companions,
      });
    } catch (error) {
      logger.error('Get companions failed', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get companions',
      });
    }
  };

  /**
   * GET /api/companions/:id - Get companion details
   */
  getCompanionById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      const companion = await this.companionService.getCompanionById(id);

      if (!companion) {
        res.status(404).json({
          success: false,
          error: 'COMPANION_NOT_FOUND',
          message: 'Companion not found',
        });
        return;
      }

      res.json({
        success: true,
        data: companion,
      });
    } catch (error) {
      logger.error('Get companion failed', { error, params: req.params });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get companion',
      });
    }
  };

  /**
   * PUT /api/companions/:id - Update companion information
   */
  updateCompanion = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, phone, idCard, gender, age, experience, certifications, status } = req.body;

      // Validate phone format if provided
      if (phone && !/^\d{11}$/.test(phone)) {
        res.status(400).json({
          success: false,
          error: 'INVALID_PHONE',
          message: 'Phone number must be 11 digits',
        });
        return;
      }

      const companion = await this.companionService.updateCompanion(id, {
        name,
        phone,
        idCard,
        gender,
        age,
        experience,
        certifications,
        status,
      });

      res.json({
        success: true,
        data: companion,
      });
    } catch (error: any) {
      logger.error('Update companion failed', { error, params: req.params, body: req.body });

      if (error.message === 'COMPANION_NOT_FOUND') {
        res.status(404).json({
          success: false,
          error: 'COMPANION_NOT_FOUND',
          message: 'Companion not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to update companion',
      });
    }
  };

  /**
   * DELETE /api/companions/:id - Delete companion
   */
  deleteCompanion = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      await this.companionService.deleteCompanion(id);

      res.json({
        success: true,
        message: 'Companion deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete companion failed', { error, params: req.params });

      if (error.message === 'COMPANION_NOT_FOUND') {
        res.status(404).json({
          success: false,
          error: 'COMPANION_NOT_FOUND',
          message: 'Companion not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to delete companion',
      });
    }
  };

  /**
   * POST /api/appointments/:id/assign - Assign companion to appointment
   */
  assignCompanion = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id: appointmentId } = req.params;
      const { companionId } = req.body;
      const assignedBy = req.user?.userId;

      // Validate required fields
      if (!companionId) {
        res.status(400).json({
          success: false,
          error: 'MISSING_COMPANION_ID',
          message: 'Companion ID is required',
        });
        return;
      }

      if (!assignedBy) {
        res.status(401).json({
          success: false,
          error: 'UNAUTHORIZED',
          message: 'User not authenticated',
        });
        return;
      }

      const appointment = await this.companionService.assignCompanion(
        appointmentId,
        companionId,
        assignedBy
      );

      res.json({
        success: true,
        data: appointment,
      });
    } catch (error: any) {
      logger.error('Assign companion failed', { error, params: req.params, body: req.body });

      const errorMap: Record<string, { status: number; error: string; message: string }> = {
        APPOINTMENT_NOT_FOUND: {
          status: 404,
          error: 'APPOINTMENT_NOT_FOUND',
          message: 'Appointment not found',
        },
        APPOINTMENT_ALREADY_ASSIGNED: {
          status: 400,
          error: 'APPOINTMENT_ALREADY_ASSIGNED',
          message: 'Appointment is already assigned to a companion',
        },
        APPOINTMENT_CANCELLED: {
          status: 400,
          error: 'APPOINTMENT_CANCELLED',
          message: 'Cannot assign companion to cancelled appointment',
        },
        COMPANION_NOT_FOUND: {
          status: 404,
          error: 'COMPANION_NOT_FOUND',
          message: 'Companion not found',
        },
        COMPANION_NOT_AVAILABLE: {
          status: 400,
          error: 'COMPANION_NOT_AVAILABLE',
          message: 'Companion is not available',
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
        message: 'Failed to assign companion',
      });
    }
  };
}
