import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import logger from '../config/logger';

export class UserService {
  private userRepository = AppDataSource.getRepository(User);

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<User | null> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        logger.warn('User not found', { userId });
        return null;
      }

      logger.info('User retrieved', { userId });
      return user;
    } catch (error) {
      logger.error('Failed to get user', { error, userId });
      throw error;
    }
  }

  /**
   * Update user information
   */
  async updateUser(
    userId: string,
    updates: {
      nickname?: string;
      phone?: string;
      avatar?: string;
    }
  ): Promise<User> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('USER_NOT_FOUND');
      }

      // Update fields
      if (updates.nickname !== undefined) {
        user.nickname = updates.nickname;
      }
      if (updates.phone !== undefined) {
        user.phone = updates.phone;
      }
      if (updates.avatar !== undefined) {
        user.avatar = updates.avatar;
      }

      await this.userRepository.save(user);

      logger.info('User updated', { userId, updates });
      return user;
    } catch (error) {
      logger.error('Failed to update user', { error, userId, updates });
      throw error;
    }
  }

  /**
   * Delete user account (anonymize data)
   */
  async deleteUser(userId: string): Promise<void> {
    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('USER_NOT_FOUND');
      }

      // Anonymize user data instead of hard delete
      user.nickname = `deleted_user_${userId.substring(0, 8)}`;
      user.openid = `deleted_${Date.now()}`;
      user.phone = undefined;
      user.avatar = undefined;
      user.unionid = undefined;

      await this.userRepository.save(user);

      logger.info('User deleted (anonymized)', { userId });
    } catch (error) {
      logger.error('Failed to delete user', { error, userId });
      throw error;
    }
  }
}
