/**
 * Routes: index.ts
 * รวม Routes ทั้งหมดเข้าด้วยกัน
 */

import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import productRoutes from './product.routes';
import categoryRoutes from './category.routes';
import cartRoutes from './cart.routes';
import orderRoutes from './order.routes';
import reviewRoutes from './review.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

/**
 * API Health Check
 */
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: '🍰 Sweet Shop API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/reviews', reviewRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
