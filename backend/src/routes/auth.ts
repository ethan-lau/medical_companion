import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';

const router = Router();
const authController = new AuthController();

// WeChat OAuth login
router.post('/wechat', authController.wechatLogin);

// Admin login
router.post('/admin/login', authController.adminLogin);

// Refresh token
router.post('/refresh', authController.refreshToken);

// Test account login
router.post('/test-account', authController.testAccountLogin);

// Development login (bypasses WeChat OAuth)
router.post('/dev-login', authController.devLogin);

export default router;
