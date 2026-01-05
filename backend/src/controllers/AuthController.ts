import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import logger from '../config/logger';

export class AuthController {
  private authService = new AuthService();

  /**
   * POST /api/auth/wechat
   * WeChat OAuth login
   */
  wechatLogin = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code } = req.body;

      if (!code) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_CODE',
            message: 'Authorization code is required',
          },
        });
        return;
      }

      const result = await this.authService.wechatLogin(code);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('WeChat login controller error', { error });

      const errorMessage = error instanceof Error ? error.message : 'WeChat login failed';

      res.status(401).json({
        success: false,
        error: {
          code: 'WECHAT_LOGIN_FAILED',
          message: errorMessage,
        },
      });
    }
  };

  /**
   * POST /api/auth/admin/login
   * Admin login with username and password
   */
  adminLogin = async (req: Request, res: Response): Promise<void> => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_CREDENTIALS',
            message: 'Username and password are required',
          },
        });
        return;
      }

      const result = await this.authService.adminLogin(username, password);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Admin login controller error', { error });

      const errorMessage = error instanceof Error ? error.message : 'Login failed';

      res.status(401).json({
        success: false,
        error: {
          code: errorMessage === 'INVALID_CREDENTIALS' ? 'INVALID_CREDENTIALS' : 'LOGIN_FAILED',
          message: errorMessage === 'INVALID_CREDENTIALS' ? 'Invalid username or password' : errorMessage,
        },
      });
    }
  };

  /**
   * POST /api/auth/refresh
   * Refresh access token
   */
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REFRESH_TOKEN',
            message: 'Refresh token is required',
          },
        });
        return;
      }

      const result = await this.authService.refreshToken(refreshToken);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Token refresh controller error', { error });

      res.status(401).json({
        success: false,
        error: {
          code: 'REFRESH_FAILED',
          message: 'Failed to refresh token',
        },
      });
    }
  };

  /**
   * POST /api/auth/test-account
   * Test account login (for development/testing)
   */
  testAccountLogin = async (req: Request, res: Response): Promise<void> => {
    try {
      const { testAccountId } = req.body;

      if (!testAccountId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_TEST_ACCOUNT_ID',
            message: 'Test account ID is required',
          },
        });
        return;
      }

      const result = await this.authService.testAccountLogin(testAccountId);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Test account login controller error', { error });

      res.status(401).json({
        success: false,
        error: {
          code: 'TEST_ACCOUNT_LOGIN_FAILED',
          message: 'Test account login failed',
        },
      });
    }
  };

  /**
   * POST /api/auth/dev-login
   * Development login (bypasses WeChat OAuth for testing)
   */
  devLogin = async (req: Request, res: Response): Promise<void> => {
    try {
      // Only allow in development environment
      if (process.env.NODE_ENV === 'production') {
        res.status(403).json({
          success: false,
          error: {
            code: 'NOT_ALLOWED',
            message: 'Development login is not allowed in production',
          },
        });
        return;
      }

      const result = await this.authService.devLogin();

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Dev login controller error', { error });

      res.status(500).json({
        success: false,
        error: {
          code: 'DEV_LOGIN_FAILED',
          message: 'Development login failed',
        },
      });
    }
  };
}
