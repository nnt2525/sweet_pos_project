/**
 * Controller: order.controller.ts
 * จัดการคำสั่งซื้อ: Checkout, ประวัติ, Admin CRUD
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { sendSuccess, createPagination } from '../utils/apiResponse';
import { getPaginationParams } from '../utils/pagination';
import { getPrimaryImage, parseImages } from '../utils/fileHelper';
import { AppError } from '../middleware/errorHandler';

/**
 * สร้าง Order Number เช่น SS-20240101-00001
 */
const generateOrderNumber = async (): Promise<string> => {
  const date = new Date();
  const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const count = await prisma.order.count();
  return `SS-${dateStr}-${String(count + 1).padStart(5, '0')}`;
};

/**
 * POST /api/orders/checkout
 * สร้างคำสั่งซื้อใหม่
 */
export const checkout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const {
      shippingName, shippingPhone, shippingAddress, shippingCity, shippingZip,
      paymentMethod = 'CASH_ON_DELIVERY', couponId, note,
    } = req.body;

    // ดึง cart ของ user
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('ตะกร้าสินค้าว่างเปล่า', 400);
    }

    // ตรวจสอบ stock ทุกรายการ
    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new AppError(`สินค้า "${item.product.name}" ไม่มีในระบบแล้ว`, 400);
      }
      if (item.product.stock < item.quantity) {
        throw new AppError(`สินค้า "${item.product.name}" เหลือเพียง ${item.product.stock} ชิ้น`, 400);
      }
    }

    // คำนวณราคา
    const subtotal = cart.items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity, 0
    );

    // ตรวจสอบคูปอง
    let discount = 0;
    let validCouponId: string | undefined;
    if (couponId) {
      const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
      if (coupon && coupon.isActive) {
        if (coupon.discountType === 'PERCENTAGE') {
          discount = (subtotal * Number(coupon.discountValue)) / 100;
          if (coupon.maxDiscount) discount = Math.min(discount, Number(coupon.maxDiscount));
        } else {
          discount = Number(coupon.discountValue);
        }
        validCouponId = couponId;
        await prisma.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });
      }
    }

    const shippingFee = subtotal >= 500 ? 0 : 50; // ฟรีส่งเมื่อซื้อครบ 500
    const total = Math.max(0, subtotal - discount + shippingFee);

    // สร้าง Order
    const order = await prisma.order.create({
      data: {
        orderNumber: await generateOrderNumber(),
        userId,
        subtotal,
        discount,
        shippingFee,
        total,
        couponId: validCouponId || null,
        paymentMethod,
        shippingName, shippingPhone, shippingAddress, shippingCity, shippingZip,
        note,
        items: {
          create: cart.items.map(item => ({
            productId: item.productId,
            productName: item.product.name,
            productImage: getPrimaryImage(item.product.images as string),
            price: item.product.price,
            quantity: item.quantity,
            subtotal: Number(item.product.price) * item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    // อัปเดต stock สินค้า
    await Promise.all(
      cart.items.map(item =>
        prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        })
      )
    );

    // ล้างตะกร้า
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    sendSuccess(res, order, 'สั่งซื้อสำเร็จ', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders
 * ดูประวัติคำสั่งซื้อของตัวเอง
 */
export const getMyOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit);

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        skip, take: limit,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where: { userId } }),
    ]);

    sendSuccess(res, orders, 'Success', 200, createPagination(total, page, limit));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/:id
 * ดูรายละเอียด Order
 */
export const getOrderById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const isAdmin = req.user!.role === 'ADMIN';

    const order = await prisma.order.findFirst({
      where: {
        id: req.params.id,
        ...(isAdmin ? {} : { userId }), // Admin ดูได้ทุก order
      },
      include: {
        items: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
        coupon: true,
      },
    });

    if (!order) throw new AppError('ไม่พบคำสั่งซื้อ', 404);
    sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
};

// ============================================================
// Admin Controllers
// ============================================================

/**
 * GET /api/orders/admin/all — Admin: ดู Orders ทั้งหมด
 */
export const getAllOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit);
    const status = req.query.status as string;

    const where: any = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where, skip, take: limit,
        include: {
          items: true,
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ]);

    sendSuccess(res, orders, 'Success', 200, createPagination(total, page, limit));
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/orders/:id/status — Admin: อัปเดตสถานะ Order
 */
export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, paymentStatus } = req.body;

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        ...(status && { status }),
        ...(paymentStatus && { paymentStatus }),
      },
    });

    sendSuccess(res, order, 'อัปเดตสถานะสำเร็จ');
  } catch (err) {
    next(err);
  }
};
