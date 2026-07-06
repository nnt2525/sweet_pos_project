/**
 * Controller: user.controller.ts
 * จัดการข้อมูลผู้ใช้งาน (Profile, Admin CRUD)
 */

import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { sendSuccess, sendError, createPagination } from '../utils/apiResponse';
import { getPaginationParams } from '../utils/pagination';
import { AppError } from '../middleware/errorHandler';

const USER_SELECT = {
  id: true, email: true, name: true, phone: true,
  avatar: true, address: true, role: true, isActive: true, createdAt: true,
};

/**
 * GET /api/users/profile
 * ดูโปรไฟล์ตัวเอง
 */
export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: USER_SELECT,
    });
    if (!user) throw new AppError('ไม่พบผู้ใช้งาน', 404);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/profile
 * แก้ไขโปรไฟล์ตัวเอง
 */
export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, phone, address } = req.body;
    const userId = req.user!.userId;

    // จัดการ avatar upload
    let avatar: string | undefined;
    if (req.file) {
      avatar = `/uploads/${req.file.filename}`;
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { name, phone, address, ...(avatar && { avatar }) },
      select: USER_SELECT,
    });

    sendSuccess(res, user, 'อัปเดตโปรไฟล์สำเร็จ');
  } catch (err) {
    next(err);
  }
};

// ============================================================
// Admin Controllers
// ============================================================

/**
 * GET /api/users — Admin: ดูรายชื่อผู้ใช้ทั้งหมด
 */
export const getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query.page, req.query.limit);
    const search = req.query.search as string;
    const role = req.query.role as string;

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where, skip, take: limit,
        select: USER_SELECT,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    sendSuccess(res, users, 'Success', 200, createPagination(total, page, limit));
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/:id — Admin: ดูข้อมูลผู้ใช้
 */
export const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: USER_SELECT,
    });
    if (!user) throw new AppError('ไม่พบผู้ใช้งาน', 404);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id — Admin: แก้ไขสถานะผู้ใช้
 */
export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, phone, role, isActive } = req.body;
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { name, phone, role, isActive },
      select: USER_SELECT,
    });
    sendSuccess(res, user, 'อัปเดตผู้ใช้สำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/users/:id — Admin: ลบผู้ใช้
 */
export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // ห้ามลบ admin ตัวเอง
    if (req.params.id === req.user!.userId) {
      throw new AppError('ไม่สามารถลบบัญชีตัวเองได้', 400);
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'ลบผู้ใช้สำเร็จ');
  } catch (err) {
    next(err);
  }
};
