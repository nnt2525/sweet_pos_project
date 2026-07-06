/**
 * Utils: pagination.ts
 * Helper สำหรับ Pagination — แปลง query params เป็น Prisma skip/take
 */

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

/**
 * แปลง query params เป็น pagination object
 */
export const getPaginationParams = (
  queryPage?: string | number,
  queryLimit?: string | number
): PaginationParams => {
  const page = Math.max(1, parseInt(String(queryPage || 1)));
  const limit = Math.min(100, Math.max(1, parseInt(String(queryLimit || 12))));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * Helper สำหรับสร้าง Prisma orderBy จาก query string
 * เช่น "price_asc" → { price: 'asc' }
 */
export const getOrderBy = (sort?: string): Record<string, 'asc' | 'desc'> => {
  const sortMap: Record<string, Record<string, 'asc' | 'desc'>> = {
    price_asc: { price: 'asc' },
    price_desc: { price: 'desc' },
    name_asc: { name: 'asc' },
    name_desc: { name: 'desc' },
    newest: { createdAt: 'desc' },
    oldest: { createdAt: 'asc' },
    popular: { soldCount: 'desc' },
    rating: { rating: 'desc' },
  };
  return sortMap[sort || 'newest'] || { createdAt: 'desc' };
};
