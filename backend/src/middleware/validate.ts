/**
 * Middleware: validate.ts
 * Wrapper สำหรับ express-validator — ตรวจสอบ validation errors
 */

import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { sendError } from '../utils/apiResponse';

/**
 * ตรวจสอบ validation errors จาก express-validator
 * ถ้ามี error จะ response 422 และหยุดการทำงาน
 */
export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg).join(', ');
    sendError(res, errorMessages, 422, 'Validation Error');
    return;
  }

  next();
};
