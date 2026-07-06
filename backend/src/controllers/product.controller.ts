/**
 * Controller: product.controller.ts
 * จัดการสินค้า: CRUD, Search, Filter, Sort, Paginate
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { sendSuccess, createPagination } from '../utils/apiResponse';
import { getPaginationParams, getOrderBy } from '../utils/pagination';
import { parseImages, stringifyImages } from '../utils/fileHelper';
import { AppError } from '../middleware/errorHandler';

// Fields ที่ return ให้ client
const PRODUCT_SELECT = {
  id: true, name: true, slug: true, description: true,
  price: true, comparePrice: true, stock: true, images: true,
  isActive: true, isFeatured: true, rating: true, reviewCount: true,
  soldCount: true, weight: true, categoryId: true, createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
};

/**
 * GET /api/products
 * ดูรายการสินค้าทั้งหมด (พร้อม filter, search, sort, pagination)
 */
export const getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit);
    const search = req.query.search as string;
    const categorySlug = req.query.category as string;
    const sort = req.query.sort as string;
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined;
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined;
    const featured = req.query.featured === 'true';
    const isAdmin = req.user?.role === 'ADMIN';

    const where: any = {};
    if (!isAdmin) where.isActive = true;
    if (featured) where.isFeatured = true;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }
    if (categorySlug) {
      where.category = { slug: categorySlug };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where, skip, take: limit,
        select: PRODUCT_SELECT,
        orderBy: getOrderBy(sort),
      }),
      prisma.product.count({ where }),
    ]);

    // แปลง images JSON string เป็น array
    const formatted = products.map(p => ({
      ...p,
      images: parseImages(p.images as string),
    }));

    sendSuccess(res, formatted, 'Success', 200, createPagination(total, page, limit));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/products/:id
 * ดูรายละเอียดสินค้า (by ID หรือ slug)
 */
export const getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findFirst({
      where: { OR: [{ id }, { slug: id }], isActive: true },
      select: {
        ...PRODUCT_SELECT,
        reviews: {
          where: { isActive: true },
          select: {
            id: true, rating: true, comment: true, createdAt: true,
            user: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!product) throw new AppError('ไม่พบสินค้า', 404);

    sendSuccess(res, { ...product, images: parseImages(product.images as string) });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/products — Admin: สร้างสินค้า
 */
export const createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, slug, description, price, comparePrice, stock, categoryId, isFeatured, weight } = req.body;

    // จัดการไฟล์รูปภาพ
    const files = req.files as Express.Multer.File[];
    const images = files ? files.map(f => `/uploads/${f.filename}`) : [];

    // ตรวจสอบว่า slug ซ้ำหรือไม่
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) throw new AppError('Slug นี้มีอยู่แล้ว', 409);

    const product = await prisma.product.create({
      data: {
        name, slug, description,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        stock: parseInt(stock),
        images: stringifyImages(images),
        categoryId,
        isFeatured: isFeatured === 'true',
        weight: weight ? parseFloat(weight) : null,
      },
      select: PRODUCT_SELECT,
    });

    sendSuccess(res, { ...product, images }, 'สร้างสินค้าสำเร็จ', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/products/:id — Admin: แก้ไขสินค้า
 */
export const updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, slug, description, price, comparePrice, stock, categoryId, isFeatured, isActive, weight } = req.body;

    const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('ไม่พบสินค้า', 404);

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (comparePrice !== undefined) updateData.comparePrice = comparePrice ? parseFloat(comparePrice) : null;
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (isFeatured !== undefined) updateData.isFeatured = isFeatured === 'true' || isFeatured === true;
    if (isActive !== undefined) updateData.isActive = isActive === 'true' || isActive === true;
    if (weight !== undefined) updateData.weight = weight ? parseFloat(weight) : null;

    // อัปเดตรูปภาพถ้ามีอัปโหลดใหม่
    if (req.files) {
      const files = req.files as Express.Multer.File[];
      if (files.length > 0) {
        const newImages = files.map(f => `/uploads/${f.filename}`);
        updateData.images = stringifyImages(newImages);
      }
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData,
      select: PRODUCT_SELECT,
    });

    sendSuccess(res, { ...product, images: parseImages(product.images as string) }, 'อัปเดตสินค้าสำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/products/:id — Admin: ลบสินค้า
 */
export const deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'ลบสินค้าสำเร็จ');
  } catch (err) {
    next(err);
  }
};
