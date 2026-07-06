'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/product.service';
import ProductCard from '@/components/products/ProductCard';
import ProductSkeleton from '@/components/products/ProductSkeleton';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'newest';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: categoriesResponse } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productService.getCategories(),
  });

  const { data: productsResponse, isLoading, isError } = useQuery({
    queryKey: ['products', { search, category, sort }],
    queryFn: () => productService.getProducts({ search, category, sort, limit: 24 }),
  });

  const categories = categoriesResponse?.data || [];
  const products = productsResponse?.data || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl();
  };

  const updateUrl = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (sort !== 'newest') params.set('sort', sort);
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Mobile Filter Toggle */}
      <div className="md:hidden flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">สินค้าทั้งหมด</h1>
        <Button variant="outline" size="sm" onClick={() => setIsFilterOpen(!isFilterOpen)}>
          <Filter className="h-4 w-4 mr-2" />
          ตัวกรอง
        </Button>
      </div>

      {/* Sidebar Filters */}
      <aside className={`w-full md:w-64 shrink-0 space-y-6 ${isFilterOpen ? 'block' : 'hidden md:block'}`}>
        <div className="hidden md:block">
          <h1 className="text-2xl font-bold mb-6">สินค้าทั้งหมด</h1>
        </div>

        <form onSubmit={handleSearch} className="space-y-2">
          <h3 className="font-semibold">ค้นหา</h3>
          <div className="relative">
            <Input 
              placeholder="ค้นหาชื่อสินค้า..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-10"
            />
            <Button type="submit" size="sm" variant="ghost" className="absolute right-0 top-0 h-full px-3">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          <h3 className="font-semibold flex justify-between items-center">
            หมวดหมู่
            {category && (
              <Button variant="ghost" size="sm" className="h-auto p-0 text-xs text-muted-foreground" onClick={() => { setCategory(''); setTimeout(updateUrl, 0); }}>
                ล้าง <X className="h-3 w-3 ml-1" />
              </Button>
            )}
          </h3>
          <div className="space-y-2">
            <button
              onClick={() => { setCategory(''); setTimeout(updateUrl, 0); }}
              className={`block w-full text-left text-sm py-1.5 px-2 rounded-md transition-colors ${!category ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-secondary'}`}
            >
              ทั้งหมด
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => { setCategory(c.slug); setTimeout(updateUrl, 0); }}
                className={`block w-full text-left text-sm py-1.5 px-2 rounded-md transition-colors flex justify-between items-center ${category === c.slug ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-secondary'}`}
              >
                <span>{c.name}</span>
                {c._count && <span className="text-xs text-muted-foreground bg-secondary px-1.5 rounded">{c._count.products}</span>}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-muted-foreground">
            {isLoading ? 'กำลังโหลด...' : `พบสินค้า ${products.length} รายการ`}
          </p>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground whitespace-nowrap">เรียงตาม:</span>
            <Select 
              value={sort} 
              onValueChange={(val) => { setSort(val); setTimeout(updateUrl, 0); }}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="เรียงลำดับ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">สินค้าใหม่ล่าสุด</SelectItem>
                <SelectItem value="popular">ยอดนิยม</SelectItem>
                <SelectItem value="price_asc">ราคา: ต่ำไปสูง</SelectItem>
                <SelectItem value="price_desc">ราคา: สูงไปต่ำ</SelectItem>
                <SelectItem value="rating">คะแนนรีวิว</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isError && (
          <div className="text-center py-12 text-destructive">
            เกิดข้อผิดพลาดในการโหลดข้อมูล กรุณาลองใหม่อีกครั้ง
          </div>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <div className="text-center py-24 px-4 border rounded-xl bg-secondary/20">
            <div className="text-6xl mb-4">🍩</div>
            <h3 className="text-xl font-bold mb-2">ไม่พบสินค้า</h3>
            <p className="text-muted-foreground mb-6">ลองเปลี่ยนคำค้นหา หรือเลือกหมวดหมู่ใหม่</p>
            <Button onClick={() => { setSearch(''); setCategory(''); setTimeout(updateUrl, 0); }}>
              ดูสินค้าทั้งหมด
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </main>
    </div>
  );
}
