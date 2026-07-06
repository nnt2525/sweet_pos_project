/**
 * Utils: fileHelper.ts
 * Helper functions สำหรับจัดการไฟล์อัปโหลด
 */

import fs from 'fs';
import path from 'path';

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

/**
 * ลบไฟล์รูปภาพเก่า
 */
export const deleteFile = (filePath: string): void => {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

/**
 * แปลง path รูปภาพเป็น URL สำหรับ response
 */
export const getImageUrl = (filename: string): string => {
  if (!filename) return '';
  if (filename.startsWith('http')) return filename;
  return `/${UPLOAD_DIR}/${filename}`;
};

/**
 * แปลง array รูปภาพจาก JSON string
 */
export const parseImages = (imagesJson?: string | null): string[] => {
  if (!imagesJson) return [];
  try {
    return JSON.parse(imagesJson);
  } catch {
    return [];
  }
};

/**
 * แปลง array รูปภาพเป็น JSON string
 */
export const stringifyImages = (images: string[]): string => {
  return JSON.stringify(images);
};

/**
 * ดึงรูปภาพหลัก (รูปแรก) จาก JSON string
 */
export const getPrimaryImage = (imagesJson?: string | null): string => {
  const images = parseImages(imagesJson);
  return images.length > 0 ? images[0] : '';
};
