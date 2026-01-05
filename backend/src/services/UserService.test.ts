import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { UserService } from './UserService';

describe('UserService', () => {
  let userService: UserService;
  let userRepository: any;

  beforeAll(async () => {
    await AppDataSource.initialize();
    userService = new UserService();
    userRepository = AppDataSource.getRepository(User);
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    // Clean up test data
    await userRepository.delete({ nickname: /^test_/ });
  });

  describe('getUserById', () => {
    it('should return user when user exists', async () => {
      // Create test user
      const testUser = userRepository.create({
        openid: 'test_openid_123',
        nickname: 'test_user_123',
        isTestAccount: true,
      });
      await userRepository.save(testUser);

      // Get user
      const result = await userService.getUserById(testUser.id);

      expect(result).not.toBeNull();
      expect(result?.id).toBe(testUser.id);
      expect(result?.nickname).toBe('test_user_123');

      // Clean up
      await userRepository.delete({ id: testUser.id });
    });

    it('should return null when user does not exist', async () => {
      const result = await userService.getUserById('non-existent-id');
      expect(result).toBeNull();
    });
  });

  describe('updateUser', () => {
    it('should update user nickname', async () => {
      // Create test user
      const testUser = userRepository.create({
        openid: 'test_openid_456',
        nickname: 'test_user_456',
        isTestAccount: true,
      });
      await userRepository.save(testUser);

      // Update nickname
      const result = await userService.updateUser(testUser.id, {
        nickname: 'updated_nickname',
      });

      expect(result.nickname).toBe('updated_nickname');
      expect(result.openid).toBe('test_openid_456');

      // Verify in database
      const updatedUser = await userRepository.findOne({ where: { id: testUser.id } });
      expect(updatedUser.nickname).toBe('updated_nickname');

      // Clean up
      await userRepository.delete({ id: testUser.id });
    });

    it('should update user phone', async () => {
      // Create test user
      const testUser = userRepository.create({
        openid: 'test_openid_789',
        nickname: 'test_user_789',
        isTestAccount: true,
      });
      await userRepository.save(testUser);

      // Update phone
      const result = await userService.updateUser(testUser.id, {
        phone: '13800138000',
      });

      expect(result.phone).toBe('13800138000');

      // Clean up
      await userRepository.delete({ id: testUser.id });
    });

    it('should update multiple fields at once', async () => {
      // Create test user
      const testUser = userRepository.create({
        openid: 'test_openid_multi',
        nickname: 'test_user_multi',
        isTestAccount: true,
      });
      await userRepository.save(testUser);

      // Update multiple fields
      const result = await userService.updateUser(testUser.id, {
        nickname: 'new_nickname',
        phone: '13900139000',
        avatar: 'https://example.com/avatar.jpg',
      });

      expect(result.nickname).toBe('new_nickname');
      expect(result.phone).toBe('13900139000');
      expect(result.avatar).toBe('https://example.com/avatar.jpg');

      // Clean up
      await userRepository.delete({ id: testUser.id });
    });

    it('should throw error when user does not exist', async () => {
      await expect(
        userService.updateUser('non-existent-id', { nickname: 'test' })
      ).rejects.toThrow('USER_NOT_FOUND');
    });

    it('should not modify fields that are not provided', async () => {
      // Create test user
      const testUser = userRepository.create({
        openid: 'test_openid_partial',
        nickname: 'original_nickname',
        phone: '13700137000',
        isTestAccount: true,
      });
      await userRepository.save(testUser);

      // Update only nickname
      const result = await userService.updateUser(testUser.id, {
        nickname: 'new_nickname',
      });

      expect(result.nickname).toBe('new_nickname');
      expect(result.phone).toBe('13700137000'); // Should remain unchanged

      // Clean up
      await userRepository.delete({ id: testUser.id });
    });
  });
});
