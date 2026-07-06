/**
 * Routes: review.routes.ts — /api/reviews/*
 */
import { Router } from 'express';
import { body } from 'express-validator';
import * as reviewController from '../controllers/review.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/product/:productId', reviewController.getProductReviews);
router.post(
  '/',
  authenticate,
  [
    body('productId').notEmpty().withMessage('กรุณาระบุสินค้า'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating ต้องอยู่ระหว่าง 1-5'),
  ],
  validate,
  reviewController.createReview
);
router.delete('/:id', authenticate, reviewController.deleteReview);

export default router;
