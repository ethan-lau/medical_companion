import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import logger from '../config/logger';

export class UserController {
  private userService = new UserService();

  /**
   * GET /api/users/me - Get current user information
   */
  getCurrentUser = async (req: Request, res: Response): Promise<void> => {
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

      const user = await this.userService.getUserById(userId);

      if (!user) {
        res.status(404).json({
          success: false,
          error: 'USER_NOT_FOUND',
          message: 'User not found',
        });
        return;
      }

      res.json({
        success: true,
        data: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          isTestAccount: user.isTestAccount,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      logger.error('Get current user failed', { error });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get user information',
      });
    }
  };

  /**
   * GET /api/users/:id - Get user information
   */
  getUserInfo = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const requestingUserId = req.user?.userId;

      // Users can only access their own information (unless admin)
      if (requestingUserId !== id && req.user?.role !== 'admin') {
        res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'You can only access your own information',
        });
        return;
      }

      const user = await this.userService.getUserById(id);

      if (!user) {
        res.status(404).json({
          success: false,
          error: 'USER_NOT_FOUND',
          message: 'User not found',
        });
        return;
      }

      res.json({
        success: true,
        data: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          isTestAccount: user.isTestAccount,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      logger.error('Get user info failed', { error, params: req.params });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get user information',
      });
    }
  };

  /**
   * PUT /api/users/:id - Update user information
   */
  updateUserInfo = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const requestingUserId = req.user?.userId;

      // Users can only update their own information (unless admin)
      if (requestingUserId !== id && req.user?.role !== 'admin') {
        res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'You can only update your own information',
        });
        return;
      }

      const { nickname, phone, avatar } = req.body;

      // Validate phone format if provided
      if (phone && !/^\d{11}$/.test(phone)) {
        res.status(400).json({
          success: false,
          error: 'INVALID_PHONE',
          message: 'Phone number must be 11 digits',
        });
        return;
      }

      const user = await this.userService.updateUser(id, {
        nickname,
        phone,
        avatar,
      });

      res.json({
        success: true,
        data: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          isTestAccount: user.isTestAccount,
          createdAt: user.createdAt,
        },
      });
    } catch (error: any) {
      logger.error('Update user info failed', { error, params: req.params, body: req.body });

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
        message: 'Failed to update user information',
      });
    }
  };

  /**
   * DELETE /api/users/:id - Delete user account
   */
  deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const requestingUserId = req.user?.userId;

      // Users can only delete their own account (unless admin)
      if (requestingUserId !== id && req.user?.role !== 'admin') {
        res.status(403).json({
          success: false,
          error: 'FORBIDDEN',
          message: 'You can only delete your own account',
        });
        return;
      }

      await this.userService.deleteUser(id);

      res.json({
        success: true,
        message: 'User account deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete user failed', { error, params: req.params });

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
        message: 'Failed to delete user account',
      });
    }
  };
}
