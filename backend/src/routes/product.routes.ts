/**
 * Routes: product.routes.ts — /api/products/*
 */
import { Router } from 'express';
import { body } from 'express-validator';
import * as productController from '../controllers/product.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { requireAdmin } from '../middleware/admin';
import { uploadMultiple } from '../middleware/upload';
import { validate } from '../middleware/validate';

const router = Router();

// Public routes
router.get('/', optionalAuth, productController.getProducts);
router.get('/:id', productController.getProductById);

// Admin routes
router.post(
  '/',
  authenticate, requireAdmin, uploadMultiple,
  [
    body('name').trim().notEmpty().withMessage('กรุณากรอกชื่อสินค้า'),
    body('slug').trim().notEmpty().withMessage('กรุณากรอก slug'),
    body('price').isFloat({ min: 0 }).withMessage('กรุณากรอกราคาที่ถูกต้อง'),
    body('stock').isInt({ min: 0 }).withMessage('กรุณากรอกจำนวน stock ที่ถูกต้อง'),
    body('categoryId').notEmpty().withMessage('กรุณาเลือกหมวดหมู่'),
  ],
  validate,
  productController.createProduct
);
router.put('/:id', authenticate, requireAdmin, uploadMultiple, productController.updateProduct);
router.delete('/:id', authenticate, requireAdmin, productController.deleteProduct);

export default router;
