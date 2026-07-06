/**
 * Controller: category.controller.ts
 * จัดการหมวดหมู่สินค้า
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../middleware/errorHandler';

/**
 * GET /api/categories
 * ดูหมวดหมู่ทั้งหมด
 */
export const getCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    sendSuccess(res, categories);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/categories/:id
 * ดูรายละเอียดหมวดหมู่
 */
export const getCategoryById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw new AppError('ไม่พบหมวดหมู่', 404);
    sendSuccess(res, category);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/categories — Admin
 */
export const createCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, slug, description, sortOrder } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const category = await prisma.category.create({
      data: { name, slug, description, image, sortOrder: sortOrder ? parseInt(sortOrder) : 0 },
    });
    sendSuccess(res, category, 'สร้างหมวดหมู่สำเร็จ', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/categories/:id — Admin
 */
export const updateCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, slug, description, sortOrder, isActive } = req.body;
    const updateData: any = { name, slug, description };
    if (sortOrder !== undefined) updateData.sortOrder = parseInt(sortOrder);
    if (isActive !== undefined) updateData.isActive = isActive === 'true' || isActive === true;
    if (req.file) updateData.image = `/uploads/${req.file.filename}`;

    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: updateData,
    });
    sendSuccess(res, category, 'อัปเดตหมวดหมู่สำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/categories/:id — Admin
 */
export const deleteCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // ตรวจสอบว่ามีสินค้าในหมวดหมู่นี้ไหม
    const productCount = await prisma.product.count({ where: { categoryId: req.params.id } });
    if (productCount > 0) {
      throw new AppError(`ไม่สามารถลบได้ มีสินค้า ${productCount} รายการในหมวดหมู่นี้`, 400);
    }
    await prisma.category.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'ลบหมวดหมู่สำเร็จ');
  } catch (err) {
    next(err);
  }
};
