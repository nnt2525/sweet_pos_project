/**
 * Routes: category.routes.ts — /api/categories/*
 */
import { Router } from 'express';
import * as categoryController from '../controllers/category.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/admin';
import { uploadSingle } from '../middleware/upload';

const router = Router();

router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);
router.post('/', authenticate, requireAdmin, uploadSingle, categoryController.createCategory);
router.put('/:id', authenticate, requireAdmin, uploadSingle, categoryController.updateCategory);
router.delete('/:id', authenticate, requireAdmin, categoryController.deleteCategory);

export default router;
