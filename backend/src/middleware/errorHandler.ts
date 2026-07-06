/**
 * Middleware: errorHandler.ts
 * Global Error Handler — จัดการ error ทั้งหมดในแอปพลิเคชัน
 */

import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/apiResponse';

// Custom Error Class
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error Handler Middleware — ต้องมี 4 parameters เสมอสำหรับ Express error handler
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction): void => {
  // Log error ใน development
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', err);
  }

  // AppError ที่เรา throw เอง
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  // Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    const prismaError = err as any;
    if (prismaError.code === 'P2002') {
      sendError(res, 'ข้อมูลนี้มีอยู่ในระบบแล้ว (Duplicate)', 409);
      return;
    }
    if (prismaError.code === 'P2025') {
      sendError(res, 'ไม่พบข้อมูลที่ต้องการ', 404);
      return;
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    sendError(res, 'Token ไม่ถูกต้อง', 401);
    return;
  }
  if (err.name === 'TokenExpiredError') {
    sendError(res, 'Token หมดอายุ', 401);
    return;
  }

  // Default Internal Server Error
  sendError(res, 'เกิดข้อผิดพลาดภายในระบบ', 500, 
    process.env.NODE_ENV === 'development' ? err.message : undefined
  );
};

/**
 * 404 Not Found Handler
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  sendError(res, `ไม่พบ endpoint: ${req.method} ${req.path}`, 404);
};
