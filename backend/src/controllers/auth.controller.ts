/**
 * Controller: auth.controller.ts
 * จัดการ Authentication: Register, Login, Logout, Me, Forgot Password
 */

import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { signAccessToken, signRefreshToken } from '../config/jwt';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { AppError } from '../middleware/errorHandler';

/**
 * POST /api/auth/register
 * สมัครสมาชิกใหม่
 */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, name, phone } = req.body;

    // ตรวจสอบว่า email ซ้ำหรือไม่
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('อีเมลนี้มีผู้ใช้งานแล้ว', 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // สร้าง user ใหม่
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, phone },
      select: {
        id: true, email: true, name: true, phone: true,
        avatar: true, role: true, createdAt: true,
      },
    });

    // สร้าง token
    const accessToken = signAccessToken({ userId: user.id, email: user.email, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id, email: user.email, role: user.role });

    // สร้าง Cart สำหรับ user ใหม่
    await prisma.cart.create({ data: { userId: user.id } });

    sendSuccess(res, { user, accessToken, refreshToken }, 'สมัครสมาชิกสำเร็จ', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * เข้าสู่ระบบ
 */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    // ค้นหา user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new AppError('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);
    }

    // ตรวจสอบ password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);
    }

    // สร้าง token
    const accessToken = signAccessToken({ userId: user.id, email: user.email, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id, email: user.email, role: user.role });

    const { password: _, ...userWithoutPassword } = user;
    sendSuccess(res, { user: userWithoutPassword, accessToken, refreshToken }, 'เข้าสู่ระบบสำเร็จ');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * ดูข้อมูลตัวเอง
 */
export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true, email: true, name: true, phone: true,
        avatar: true, address: true, role: true, createdAt: true,
      },
    });
    if (!user) throw new AppError('ไม่พบผู้ใช้งาน', 404);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/logout
 * ออกจากระบบ (Client-side token removal)
 */
export const logout = (_req: Request, res: Response): void => {
  sendSuccess(res, null, 'ออกจากระบบสำเร็จ');
};

/**
 * POST /api/auth/forgot-password
 * ลืมรหัสผ่าน (Mock — ในระบบจริงส่ง Email)
 */
export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    // ไม่ระบุว่า email มีอยู่หรือไม่ (Security best practice)
    if (user) {
      // TODO: ส่ง Email จริง (ใน production)
      console.log(`📧 Password reset link sent to: ${email}`);
    }

    sendSuccess(res, null, 'ถ้าอีเมลนี้มีในระบบ คุณจะได้รับลิงก์รีเซ็ตรหัสผ่านทางอีเมล');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/change-password
 * เปลี่ยนรหัสผ่าน
 */
export const changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('ไม่พบผู้ใช้งาน', 404);

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) throw new AppError('รหัสผ่านปัจจุบันไม่ถูกต้อง', 401);

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    sendSuccess(res, null, 'เปลี่ยนรหัสผ่านสำเร็จ');
  } catch (err) {
    next(err);
  }
};
