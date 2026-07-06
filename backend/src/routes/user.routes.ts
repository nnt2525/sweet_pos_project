/**
 * Routes: user.routes.ts — /api/users/*
 */
import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/admin';
import { uploadSingle } from '../middleware/upload';

const router = Router();

// User routes (authenticated)
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, uploadSingle, userController.updateProfile);

// Admin routes
router.get('/', authenticate, requireAdmin, userController.getAllUsers);
router.get('/:id', authenticate, requireAdmin, userController.getUserById);
router.put('/:id', authenticate, requireAdmin, userController.updateUser);
router.delete('/:id', authenticate, requireAdmin, userController.deleteUser);

export default router;
