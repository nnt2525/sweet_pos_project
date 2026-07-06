/**
 * Controller: cart.controller.ts
 * จัดการตะกร้าสินค้า: ดู, เพิ่ม, ลบ, แก้ไขจำนวน, ใช้คูปอง
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { sendSuccess } from '../utils/apiResponse';
import { parseImages } from '../utils/fileHelper';
import { AppError } from '../middleware/errorHandler';

/**
 * GET /api/cart
 * ดูตะกร้าสินค้าของตัวเอง
 */
export const getCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;

    // หาหรือสร้าง cart
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true, name: true, slug: true, price: true,
                comparePrice: true, stock: true, images: true, isActive: true,
                category: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        where: { userId },
        data: { userId },
        include: { items: { include: { product: true } } },
      } as any);
    }

    // แปลง images และคำนวณราคา
    const items = cart!.items.map(item => ({
      ...item,
      product: {
        ...item.product,
        images: parseImages((item.product as any).images),
      },
      subtotal: Number(item.product.price) * item.quantity,
    }));

    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    sendSuccess(res, { ...cart, items, subtotal, totalItems });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/cart/items
 * เพิ่มสินค้าลงตะกร้า
 */
export const addToCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { productId, quantity = 1 } = req.body;

    // ตรวจสอบสินค้า
    const product = await prisma.product.findFirst({
      where: { id: productId, isActive: true },
    });
    if (!product) throw new AppError('ไม่พบสินค้า', 404);
    if (product.stock < quantity) throw new AppError(`สินค้าเหลือเพียง ${product.stock} ชิ้น`, 400);

    // หา cart
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId } });
    }

    // เพิ่มหรืออัปเดต CartItem
    const existingItem = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      if (product.stock < newQty) throw new AppError(`สินค้าเหลือเพียง ${product.stock} ชิ้น`, 400);
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
      });
    }

    sendSuccess(res, null, 'เพิ่มสินค้าลงตะกร้าสำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/cart/items/:itemId
 * แก้ไขจำนวนสินค้า
 */
export const updateCartItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { itemId } = req.params;
    const { quantity } = req.body;

    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) throw new AppError('ไม่พบตะกร้าสินค้า', 404);

    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cartId: cart.id },
      include: { product: true },
    });
    if (!item) throw new AppError('ไม่พบสินค้าในตะกร้า', 404);
    if (item.product.stock < quantity) throw new AppError(`สินค้าเหลือเพียง ${item.product.stock} ชิ้น`, 400);

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    sendSuccess(res, null, 'อัปเดตจำนวนสำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/cart/items/:itemId
 * ลบสินค้าออกจากตะกร้า
 */
export const removeFromCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) throw new AppError('ไม่พบตะกร้าสินค้า', 404);

    await prisma.cartItem.deleteMany({
      where: { id: req.params.itemId, cartId: cart.id },
    });

    sendSuccess(res, null, 'ลบสินค้าออกจากตะกร้าสำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/cart
 * ล้างตะกร้าทั้งหมด
 */
export const clearCart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    sendSuccess(res, null, 'ล้างตะกร้าสำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/cart/coupon
 * ตรวจสอบและใช้คูปอง
 */
export const validateCoupon = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { code, orderAmount } = req.body;

    const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon || !coupon.isActive) throw new AppError('คูปองไม่ถูกต้องหรือหมดอายุ', 400);

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      throw new AppError('คูปองหมดอายุแล้ว', 400);
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError('คูปองถูกใช้งานครบแล้ว', 400);
    }

    if (Number(coupon.minOrderAmount) > 0 && orderAmount < Number(coupon.minOrderAmount)) {
      throw new AppError(`ต้องสั่งซื้อขั้นต่ำ ${coupon.minOrderAmount} บาท`, 400);
    }

    let discount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discount = (orderAmount * Number(coupon.discountValue)) / 100;
      if (coupon.maxDiscount) discount = Math.min(discount, Number(coupon.maxDiscount));
    } else {
      discount = Number(coupon.discountValue);
    }

    sendSuccess(res, {
      couponId: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discount: Math.round(discount * 100) / 100,
    }, 'คูปองถูกต้อง');
  } catch (err) {
    next(err);
  }
};
