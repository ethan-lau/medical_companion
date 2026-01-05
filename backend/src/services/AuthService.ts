import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { Admin } from '../models/Admin';
import { WeChatAuthService } from './WeChatAuthService';
import { generateToken, generateRefreshToken } from '../utils/jwt';
import { AuthResult, TokenPayload } from '../types';
import logger from '../config/logger';
import * as bcrypt from 'bcrypt';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private adminRepository = AppDataSource.getRepository(Admin);
  private wechatAuthService = new WeChatAuthService();

  /**
   * WeChat OAuth login
   */
  async wechatLogin(code: string): Promise<AuthResult> {
    try {
      // Get user info from WeChat
      const wechatUserInfo = await this.wechatAuthService.authenticate(code);

      // Check if user exists
      let user = await this.userRepository.findOne({
        where: { openid: wechatUserInfo.openid },
      });

      let isNewUser = false;

      if (!user) {
        // Create new user
        user = this.userRepository.create({
          openid: wechatUserInfo.openid,
          unionid: wechatUserInfo.unionid,
          nickname: wechatUserInfo.nickname,
          avatar: wechatUserInfo.headimgurl,
          isTestAccount: false,
        });

        await this.userRepository.save(user);
        isNewUser = true;

        logger.info('New user created via WeChat login', { userId: user.id, openid: user.openid });
      } else {
        // Update user info
        user.nickname = wechatUserInfo.nickname;
        user.avatar = wechatUserInfo.headimgurl;
        if (wechatUserInfo.unionid) {
          user.unionid = wechatUserInfo.unionid;
        }

        await this.userRepository.save(user);

        logger.info('Existing user logged in via WeChat', { userId: user.id, openid: user.openid });
      }

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        role: 'user',
        isTestAccount: user.isTestAccount,
      };

      const token = generateToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      return {
        token,
        refreshToken,
        userInfo: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          isTestAccount: user.isTestAccount,
          createdAt: user.createdAt,
        },
        isNewUser,
      };
    } catch (error) {
      logger.error('WeChat login failed', { error });
      throw error;
    }
  }

  /**
   * Admin login with username and password
   */
  async adminLogin(username: string, password: string): Promise<AuthResult> {
    try {
      // Find admin by username
      const admin = await this.adminRepository.findOne({
        where: { username },
      });

      if (!admin) {
        throw new Error('INVALID_CREDENTIALS');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);

      if (!isPasswordValid) {
        throw new Error('INVALID_CREDENTIALS');
      }

      logger.info('Admin logged in', { adminId: admin.id, username: admin.username });

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: admin.id,
        role: admin.role,
      };

      const token = generateToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      return {
        token,
        refreshToken,
      };
    } catch (error) {
      logger.error('Admin login failed', { error, username });
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<AuthResult> {
    try {
      // Verify refresh token (will throw if invalid)
      const { verifyToken } = await import('../utils/jwt');
      const payload = verifyToken(refreshToken);

      // Generate new tokens
      const newToken = generateToken({
        userId: payload.userId,
        role: payload.role,
        isTestAccount: payload.isTestAccount,
      });

      const newRefreshToken = generateRefreshToken({
        userId: payload.userId,
        role: payload.role,
        isTestAccount: payload.isTestAccount,
      });

      return {
        token: newToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      logger.error('Token refresh failed', { error });
      throw error;
    }
  }

  /**
   * Test account login (for development/testing)
   */
  async testAccountLogin(testAccountId: string): Promise<AuthResult> {
    try {
      // Find test account
      const user = await this.userRepository.findOne({
        where: { id: testAccountId, isTestAccount: true },
      });

      if (!user) {
        throw new Error('TEST_ACCOUNT_NOT_FOUND');
      }

      logger.info('Test account logged in', { userId: user.id });

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        role: 'user',
        isTestAccount: true,
      };

      const token = generateToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      return {
        token,
        refreshToken,
        userInfo: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          isTestAccount: user.isTestAccount,
          createdAt: user.createdAt,
        },
        isTestMode: true,
      };
    } catch (error) {
      logger.error('Test account login failed', { error, testAccountId });
      throw error;
    }
  }

  /**
   * Development login (bypasses WeChat OAuth for testing)
   * Uses the first test user with existing data (张三) for better testing experience
   */
  async devLogin(): Promise<AuthResult> {
    try {
      // First, try to find an existing test user with data (张三 - the first seeded user)
      let user = await this.userRepository.findOne({
        where: { openid: 'test_openid_1' },
      });

      // If not found, try to find any test user
      if (!user) {
        user = await this.userRepository.findOne({
          where: { isTestAccount: true },
        });
      }

      // If still not found, create a new dev user
      if (!user) {
        const devOpenid = 'dev_user_' + Date.now();
        user = this.userRepository.create({
          openid: devOpenid,
          nickname: '测试用户',
          phone: '13800000001',
          avatar: 'https://via.placeholder.com/150',
          isTestAccount: true,
        });
        await this.userRepository.save(user);
        logger.info('Dev test user created', { userId: user.id });
      } else {
        logger.info('Dev test user logged in', { userId: user.id, nickname: user.nickname });
      }

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        role: 'user',
        isTestAccount: user.isTestAccount,
      };

      const token = generateToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      return {
        token,
        refreshToken,
        userInfo: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          isTestAccount: user.isTestAccount,
          createdAt: user.createdAt,
        },
      };
    } catch (error) {
      logger.error('Dev login failed', { error });
      throw error;
    }
  }
}
