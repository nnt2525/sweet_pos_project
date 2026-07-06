/**
 * Middleware: admin.ts
 * ตรวจสอบว่าเป็น Admin — ใช้ต่อจาก authenticate middleware
 */

import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/apiResponse';

export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    sendError(res, 'กรุณาเข้าสู่ระบบก่อน', 401);
    return;
  }

  if (req.user.role !== 'ADMIN') {
    sendError(res, 'คุณไม่มีสิทธิ์เข้าถึงส่วนนี้', 403);
    return;
  }

  next();
};
