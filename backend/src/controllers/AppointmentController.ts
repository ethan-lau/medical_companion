import { Request, Response } from 'express';
import { AppointmentService } from '../services/AppointmentService';
import logger from '../config/logger';

export class AppointmentController {
  private appointmentService = new AppointmentService();

  /**
   * POST /api/appointments - Create appointment
   */
  createAppointment = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'UNAUTHORIZED',
          message: 'User not authenticated',
        });
        return;
      }

      const {
        hospitalName,
        hospitalAddress,
        department,
        appointmentTime,
        patientName,
        patientPhone,
        patientAge,
        patientGender,
        medicalCondition,
        specialRequirements,
      } = req.body;

      // Validate required fields
      if (!hospitalName || !hospitalAddress || !department || !appointmentTime ||
          !patientName || !patientPhone || !patientAge || !patientGender || !medicalCondition) {
        res.status(400).json({
          success: false,
          error: 'MISSING_REQUIRED_FIELDS',
          message: 'All required fields must be provided',
        });
        return;
      }

      const appointment = await this.appointmentService.createAppointment({
        userId,
        hospitalName,
        hospitalAddress,
        department,
        appointmentTime: new Date(appointmentTime),
        patientName,
        patientPhone,
        patientAge,
        patientGender,
        medicalCondition,
        specialRequirements,
      });

      res.status(201).json({
        success: true,
        data: appointment,
      });
    } catch (error: any) {
      logger.error('Create appointment failed', { error, body: req.body });

      if (error.message === 'USER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          error: 'USER_NOT_FOUND',
          message: 'User not found',
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to create appointment',
      });
    }
  };

  /**
   * GET /api/appointments - Get appointments
   */
  getAppointments = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, status, companionId } = req.query;
      const requestingUserId = req.user?.userId;
      const isAdmin = req.user?.role === 'admin' || req.user?.role === 'super_admin';

      // Non-admin users can only see their own appointments
      const filters: any = {};
      if (!isAdmin && requestingUserId) {
        filters.userId = requestingUserId;
      } else if (userId) {
        filters.userId = userId as string;
      }

      if (status) {
        filters.status = status as string;
      }
      if (companionId) {
        filters.companionId = companionId as string;
      }

      const appointments = await this.appointmentService.getAppointments(filters);

      res.json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      logger.error('Get appointments failed', { error, query: req.query });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get appointments',
      });
    }
  };

  /**
   * GET /api/appointments/:id - Get appointment details
   */
  getAppointmentById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const requestingUserId = req.user?.userId;
      const isAdmin = req.user?.role === 'admin' || req.user?.role === 'super_admin';

      const appointment = await this.appointmentService.getAppointmentById(id);

      if (!appointment) {
        res.status(404).json({
          success: false,
          error: 'APPOINTMENT_NOT_FOUND',
          message: 'Appointment not found',
        });
        return;
      }

      // Non-admin users can only see their own appointments
      if (!isAdmin && appointment.userId !== requestingUserId) {
        res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'You can only access your own appointments',
        });
        return;
      }

      res.json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      logger.error('Get appointment failed', { error, params: req.params });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get appointment',
      });
    }
  };

  /**
   * PUT /api/appointments/:id/cancel - Cancel appointment
   */
  cancelAppointment = async (req: Request, res: Response): Promise<void> => {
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

      const appointment = await this.appointmentService.cancelAppointment(id, userId);

      res.json({
        success: true,
        data: appointment,
      });
    } catch (error: any) {
      logger.error('Cancel appointment failed', { error, params: req.params });

      const errorMap: Record<string, { status: number; error: string; message: string }> = {
        APPOINTMENT_NOT_FOUND: {
          status: 404,
          error: 'APPOINTMENT_NOT_FOUND',
          message: 'Appointment not found',
        },
        UNAUTHORIZED: {
          status: 403,
          error: 'UNAUTHORIZED',
          message: 'You can only cancel your own appointments',
        },
        CANNOT_CANCEL_COMPLETED: {
          status: 400,
          error: 'CANNOT_CANCEL_COMPLETED',
          message: 'Cannot cancel completed appointment',
        },
        ALREADY_CANCELLED: {
          status: 400,
          error: 'ALREADY_CANCELLED',
          message: 'Appointment is already cancelled',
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
        message: 'Failed to cancel appointment',
      });
    }
  };
}
