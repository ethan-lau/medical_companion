import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { Admin } from '../models/Admin';
import { AuthService } from './AuthService';
import * as fc from 'fast-check';
import * as bcrypt from 'bcrypt';

describe('AuthService - Property Tests', () => {
  let authService: AuthService;
  let userRepository: any;
  let adminRepository: any;

  beforeAll(async () => {
    await AppDataSource.initialize();
    authService = new AuthService();
    userRepository = AppDataSource.getRepository(User);
    adminRepository = AppDataSource.getRepository(Admin);
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    // Clean up test data
    await userRepository.delete({ isTestAccount: true });
  });

  describe('Property 3: Test Account Isolation', () => {
    it('should isolate test account data from production data', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            testAccountId: fc.uuid(),
            testNickname: fc.string({ minLength: 1, maxLength: 50 }),
            testPhone: fc.option(
              fc.string({ minLength: 11, maxLength: 11 }).filter(s => /^\d+$/.test(s)),
              { nil: undefined }
            ),
            prodAccountId: fc.uuid(),
            prodNickname: fc.string({ minLength: 1, maxLength: 50 }),
            prodPhone: fc.option(
              fc.string({ minLength: 11, maxLength: 11 }).filter(s => /^\d+$/.test(s)),
              { nil: undefined }
            ),
          }),
          async ({ testAccountId, testNickname, testPhone, prodAccountId, prodNickname, prodPhone }) => {
            // Create test account
            const testUser = userRepository.create({
              id: testAccountId,
              openid: `test_${testAccountId}`,
              nickname: testNickname,
              phone: testPhone,
              isTestAccount: true,
            });
            await userRepository.save(testUser);

            // Create production account
            const prodUser = userRepository.create({
              id: prodAccountId,
              openid: `prod_${prodAccountId}`,
              nickname: prodNickname,
              phone: prodPhone,
              isTestAccount: false,
            });
            await userRepository.save(prodUser);

            // Login with test account
            const testResult = await authService.testAccountLogin(testAccountId);

            // Verify test account token has isTestAccount flag
            expect(testResult.isTestMode).toBe(true);
            expect(testResult.userInfo?.isTestAccount).toBe(true);
            expect(testResult.userInfo?.id).toBe(testAccountId);

            // Verify production account cannot be accessed via test account login
            await expect(authService.testAccountLogin(prodAccountId)).rejects.toThrow('TEST_ACCOUNT_NOT_FOUND');

            // Clean up
            await userRepository.delete({ id: testAccountId });
            await userRepository.delete({ id: prodAccountId });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should prevent test accounts from accessing production features', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            testAccountId: fc.uuid(),
            testNickname: fc.string({ minLength: 1, maxLength: 50 }),
          }),
          async ({ testAccountId, testNickname }) => {
            // Create test account
            const testUser = userRepository.create({
              id: testAccountId,
              openid: `test_${testAccountId}`,
              nickname: testNickname,
              isTestAccount: true,
            });
            await userRepository.save(testUser);

            // Login with test account
            const result = await authService.testAccountLogin(testAccountId);

            // Verify token payload includes isTestAccount flag
            const { verifyToken } = await import('../utils/jwt');
            const payload = verifyToken(result.token);

            expect(payload.isTestAccount).toBe(true);
            expect(payload.userId).toBe(testAccountId);
            expect(payload.role).toBe('user');

            // Clean up
            await userRepository.delete({ id: testAccountId });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain test account flag through token refresh', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            testAccountId: fc.uuid(),
            testNickname: fc.string({ minLength: 1, maxLength: 50 }),
          }),
          async ({ testAccountId, testNickname }) => {
            // Create test account
            const testUser = userRepository.create({
              id: testAccountId,
              openid: `test_${testAccountId}`,
              nickname: testNickname,
              isTestAccount: true,
            });
            await userRepository.save(testUser);

            // Login with test account
            const loginResult = await authService.testAccountLogin(testAccountId);

            // Refresh token
            expect(loginResult.refreshToken).toBeDefined();
            const refreshResult = await authService.refreshToken(loginResult.refreshToken!);

            // Verify refreshed token still has isTestAccount flag
            const { verifyToken } = await import('../utils/jwt');
            const payload = verifyToken(refreshResult.token);

            expect(payload.isTestAccount).toBe(true);
            expect(payload.userId).toBe(testAccountId);

            // Clean up
            await userRepository.delete({ id: testAccountId });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Admin Login Tests', () => {
    it('should successfully login with valid credentials', async () => {
      // Create test admin
      const passwordHash = await bcrypt.hash('testpass123', 10);
      const admin = adminRepository.create({
        username: 'testadmin',
        passwordHash,
        role: 'admin',
        name: 'Test Admin',
      });
      await adminRepository.save(admin);

      // Login
      const result = await authService.adminLogin('testadmin', 'testpass123');

      expect(result.token).toBeDefined();
      expect(result.refreshToken).toBeDefined();

      // Verify token
      const { verifyToken } = await import('../utils/jwt');
      const payload = verifyToken(result.token);

      expect(payload.userId).toBe(admin.id);
      expect(payload.role).toBe('admin');
      expect(payload.isTestAccount).toBeUndefined();

      // Clean up
      await adminRepository.delete({ id: admin.id });
    });

    it('should reject invalid credentials', async () => {
      // Create test admin
      const passwordHash = await bcrypt.hash('testpass123', 10);
      const admin = adminRepository.create({
        username: 'testadmin2',
        passwordHash,
        role: 'admin',
        name: 'Test Admin 2',
      });
      await adminRepository.save(admin);

      // Try login with wrong password
      await expect(authService.adminLogin('testadmin2', 'wrongpassword')).rejects.toThrow('INVALID_CREDENTIALS');

      // Try login with non-existent username
      await expect(authService.adminLogin('nonexistent', 'testpass123')).rejects.toThrow('INVALID_CREDENTIALS');

      // Clean up
      await adminRepository.delete({ id: admin.id });
    });
  });
});
