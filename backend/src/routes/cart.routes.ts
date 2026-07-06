/**
 * Routes: cart.routes.ts — /api/cart/*
 */
import { Router } from 'express';
import { body } from 'express-validator';
import * as cartController from '../controllers/cart.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', authenticate, cartController.getCart);
router.post(
  '/items',
  authenticate,
  [
    body('productId').notEmpty().withMessage('กรุณาระบุสินค้า'),
    body('quantity').isInt({ min: 1 }).withMessage('จำนวนต้องมากกว่า 0'),
  ],
  validate,
  cartController.addToCart
);
router.put('/items/:itemId', authenticate,
  [body('quantity').isInt({ min: 1 }).withMessage('จำนวนต้องมากกว่า 0')],
  validate,
  cartController.updateCartItem
);
router.delete('/items/:itemId', authenticate, cartController.removeFromCart);
router.delete('/', authenticate, cartController.clearCart);
router.post('/coupon', authenticate, cartController.validateCoupon);

export default router;
