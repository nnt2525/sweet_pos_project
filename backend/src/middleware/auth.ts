/**
 * Middleware: auth.ts
 * ตรวจสอบ JWT Token จาก Authorization header
 * ใส่ข้อมูล user ใน req.user
 */

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../config/jwt';
import { sendError } from '../utils/apiResponse';

// Extend Express Request type เพื่อเพิ่ม user property
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * Middleware: ตรวจสอบว่า Login แล้ว
 */
export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendError(res, 'กรุณาเข้าสู่ระบบก่อน', 401);
      return;
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch {
    sendError(res, 'Token ไม่ถูกต้องหรือหมดอายุ', 401);
  }
};

/**
 * Middleware: optional auth (ไม่บังคับ login แต่ถ้า login จะดึง user ด้วย)
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      req.user = verifyAccessToken(token);
    }
  } catch {
    // ไม่ต้องทำอะไร — optional
  }
  next();
};
