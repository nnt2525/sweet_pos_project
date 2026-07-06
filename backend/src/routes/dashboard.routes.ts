/**
 * Routes: dashboard.routes.ts — /api/dashboard/*
 * Admin only
 */
import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/admin';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', dashboardController.getDashboardStats);
router.get('/top-products', dashboardController.getTopProducts);
router.get('/recent-orders', dashboardController.getRecentOrders);
router.get('/sales-chart', dashboardController.getSalesChart);
router.get('/order-status', dashboardController.getOrderStatusStats);

export default router;
