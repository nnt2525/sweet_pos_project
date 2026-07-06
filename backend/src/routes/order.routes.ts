/**
 * Routes: order.routes.ts — /api/orders/*
 */
import { Router } from 'express';
import { body } from 'express-validator';
import * as orderController from '../controllers/order.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/admin';
import { validate } from '../middleware/validate';

const router = Router();

// User routes
router.post(
  '/checkout',
  authenticate,
  [
    body('shippingName').notEmpty().withMessage('กรุณากรอกชื่อผู้รับ'),
    body('shippingPhone').notEmpty().withMessage('กรุณากรอกเบอร์โทร'),
    body('shippingAddress').notEmpty().withMessage('กรุณากรอกที่อยู่'),
    body('shippingCity').notEmpty().withMessage('กรุณากรอกจังหวัด'),
    body('shippingZip').notEmpty().withMessage('กรุณากรอกรหัสไปรษณีย์'),
  ],
  validate,
  orderController.checkout
);
router.get('/my', authenticate, orderController.getMyOrders);
router.get('/:id', authenticate, orderController.getOrderById);

// Admin routes
router.get('/admin/all', authenticate, requireAdmin, orderController.getAllOrders);
router.put('/:id/status', authenticate, requireAdmin, orderController.updateOrderStatus);

export default router;
