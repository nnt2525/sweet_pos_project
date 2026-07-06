'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/product.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice, formatDate } from '@/lib/utils';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  
  const { data: productsResponse, isLoading } = useQuery({
    queryKey: ['admin-products', search],
    queryFn: () => productService.getProducts({ search, limit: 50 }),
  });

  const products = productsResponse?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">จัดการสินค้า</h1>
          <p className="text-muted-foreground text-sm">จัดการข้อมูลสินค้าในคลัง</p>
        </div>
        <Button className="shrink-0">
          <Plus className="h-4 w-4 mr-2" />
          เพิ่มสินค้าใหม่
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 border-b">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="ค้นหาชื่อสินค้า..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-muted/50 uppercase">
              <tr>
                <th className="px-6 py-3 font-medium">รูป/ชื่อสินค้า</th>
                <th className="px-6 py-3 font-medium">หมวดหมู่</th>
                <th className="px-6 py-3 font-medium">ราคา</th>
                <th className="px-6 py-3 font-medium">สต็อก</th>
                <th className="px-6 py-3 font-medium">สถานะ</th>
                <th className="px-6 py-3 font-medium text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    ไม่พบสินค้า
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded bg-muted overflow-hidden shrink-0">
                          {product.images?.[0] ? (
                            <img src={`http://localhost:5000${product.images[0]}`} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-secondary"></div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium line-clamp-1">{product.name}</div>
                          <div className="text-xs text-muted-foreground">Added: {formatDate(product.createdAt).split(' ')[0]}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-secondary px-2 py-1 rounded text-xs">{product.category?.name}</span>
                    </td>
                    <td className="px-6 py-4 font-medium text-primary">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-6 py-4">
                      {product.stock <= 10 ? (
                        <span className="text-amber-600 font-medium">{product.stock} (ใกล้หมด)</span>
                      ) : (
                        <span>{product.stock}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {product.isActive ? (
                        <span className="text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full text-xs font-medium">ใช้งาน</span>
                      ) : (
                        <span className="text-muted-foreground bg-muted px-2 py-1 rounded-full text-xs font-medium">ปิดใช้งาน</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 ml-1">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
