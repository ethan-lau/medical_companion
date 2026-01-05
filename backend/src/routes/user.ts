import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authenticate } from '../middleware/auth';

const router = Router();
const userController = new UserController();

// All user routes require authentication
router.use(authenticate);

// GET /api/users/me - Get current user information
router.get('/me', userController.getCurrentUser);

// GET /api/users/:id - Get user information
router.get('/:id', userController.getUserInfo);

// PUT /api/users/:id - Update user information
router.put('/:id', userController.updateUserInfo);

// DELETE /api/users/:id - Delete user account
router.delete('/:id', userController.deleteUser);

export default router;
