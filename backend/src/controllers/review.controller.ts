/**
 * Controller: review.controller.ts
 * จัดการรีวิวสินค้า
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { sendSuccess, createPagination } from '../utils/apiResponse';
import { getPaginationParams } from '../utils/pagination';
import { AppError } from '../middleware/errorHandler';

/**
 * GET /api/reviews/product/:productId
 * ดูรีวิวสินค้า
 */
export const getProductReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { productId } = req.params;
    const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit);

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { productId, isActive: true },
        skip, take: limit,
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.review.count({ where: { productId, isActive: true } }),
    ]);

    // คำนวณ rating เฉลี่ย
    const ratingStats = await prisma.review.aggregate({
      where: { productId, isActive: true },
      _avg: { rating: true },
      _count: true,
    });

    sendSuccess(res, {
      reviews,
      avgRating: ratingStats._avg.rating || 0,
      totalReviews: ratingStats._count,
    }, 'Success', 200, createPagination(total, page, limit));
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/reviews
 * สร้างรีวิวสินค้า (ต้องซื้อสินค้าก่อน)
 */
export const createReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { productId, rating, comment } = req.body;

    // ตรวจสอบว่าเคยซื้อสินค้านี้หรือไม่
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: { userId, status: 'DELIVERED' },
      },
    });
    if (!hasPurchased) {
      throw new AppError('คุณต้องซื้อและรับสินค้านี้ก่อนถึงจะรีวิวได้', 403);
    }

    // ตรวจสอบว่ารีวิวแล้วหรือยัง
    const existingReview = await prisma.review.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (existingReview) throw new AppError('คุณรีวิวสินค้านี้ไปแล้ว', 409);

    // สร้างรีวิว
    const review = await prisma.review.create({
      data: { userId, productId, rating: parseInt(rating), comment },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });

    // อัปเดต rating เฉลี่ยในตาราง Product
    const stats = await prisma.review.aggregate({
      where: { productId, isActive: true },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: stats._avg.rating || 0,
        reviewCount: stats._count,
      },
    });

    sendSuccess(res, review, 'รีวิวสำเร็จ', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/reviews/:id — ลบรีวิวตัวเอง หรือ Admin ลบได้ทุกรีวิว
 */
export const deleteReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const isAdmin = req.user!.role === 'ADMIN';

    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) throw new AppError('ไม่พบรีวิว', 404);
    if (!isAdmin && review.userId !== userId) throw new AppError('คุณไม่มีสิทธิ์ลบรีวิวนี้', 403);

    await prisma.review.delete({ where: { id: req.params.id } });

    // อัปเดต rating
    const stats = await prisma.review.aggregate({
      where: { productId: review.productId, isActive: true },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: review.productId },
      data: { rating: stats._avg.rating || 0, reviewCount: stats._count },
    });

    sendSuccess(res, null, 'ลบรีวิวสำเร็จ');
  } catch (err) {
    next(err);
  }
};
