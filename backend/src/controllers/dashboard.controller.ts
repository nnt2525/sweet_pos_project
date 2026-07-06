/**
 * Controller: dashboard.controller.ts
 * Admin Dashboard — สถิติยอดขาย, สมาชิก, สินค้าขายดี
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { sendSuccess } from '../utils/apiResponse';
import { parseImages } from '../utils/fileHelper';

/**
 * GET /api/dashboard/stats
 * ข้อมูลสรุปสำหรับ Dashboard
 */
export const getDashboardStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // ยอดขายเดือนนี้
    const [
      totalRevenue,
      monthlyRevenue,
      lastMonthRevenue,
      totalOrders,
      monthlyOrders,
      totalUsers,
      monthlyUsers,
      totalProducts,
    ] = await Promise.all([
      // รวมทั้งหมด
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID' },
        _sum: { total: true },
      }),
      // เดือนนี้
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID', createdAt: { gte: startOfMonth } },
        _sum: { total: true },
        _count: true,
      }),
      // เดือนที่แล้ว
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID', createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } },
        _sum: { total: true },
      }),
      prisma.order.count(),
      prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.user.count({ where: { role: 'USER', createdAt: { gte: startOfMonth } } }),
      prisma.product.count({ where: { isActive: true } }),
    ]);

    const currentRevenue = Number(monthlyRevenue._sum.total || 0);
    const prevRevenue = Number(lastMonthRevenue._sum.total || 0);
    const revenueGrowth = prevRevenue === 0 ? 100 : ((currentRevenue - prevRevenue) / prevRevenue) * 100;

    sendSuccess(res, {
      totalRevenue: Number(totalRevenue._sum.total || 0),
      monthlyRevenue: currentRevenue,
      revenueGrowth: Math.round(revenueGrowth * 10) / 10,
      totalOrders,
      monthlyOrders,
      totalUsers,
      monthlyUsers,
      totalProducts,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/top-products
 * สินค้าขายดีที่สุด
 */
export const getTopProducts = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { soldCount: 'desc' },
      take: 10,
      select: {
        id: true, name: true, images: true, price: true,
        soldCount: true, rating: true, reviewCount: true,
        category: { select: { name: true } },
      },
    });

    const formatted = products.map(p => ({
      ...p,
      images: parseImages(p.images as string),
    }));

    sendSuccess(res, formatted);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/recent-orders
 * คำสั่งซื้อล่าสุด
 */
export const getRecentOrders = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: { take: 1 },
      },
    });
    sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/sales-chart
 * ข้อมูลกราฟยอดขาย 7 วันล่าสุด
 */
export const getSalesChart = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const days = 7;
    const chartData = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const stats = await prisma.order.aggregate({
        where: {
          createdAt: { gte: date, lt: nextDate },
          paymentStatus: 'PAID',
        },
        _sum: { total: true },
        _count: true,
      });

      chartData.push({
        date: date.toISOString().split('T')[0],
        revenue: Number(stats._sum.total || 0),
        orders: stats._count,
      });
    }

    sendSuccess(res, chartData);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/order-status
 * สัดส่วนสถานะคำสั่งซื้อ
 */
export const getOrderStatusStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const statuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    const stats = await Promise.all(
      statuses.map(async status => ({
        status,
        count: await prisma.order.count({ where: { status: status as any } }),
      }))
    );
    sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
};
