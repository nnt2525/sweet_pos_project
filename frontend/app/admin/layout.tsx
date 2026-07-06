'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Package, ShoppingCart, Users, Tags, ArrowLeft } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (isLoading) return <div className="py-20 text-center">กำลังตรวจสอบสิทธิ์...</div>;

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    router.replace('/');
    return null;
  }

  const menuItems = [
    { name: 'ภาพรวม', path: '/admin', icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: 'จัดการสินค้า', path: '/admin/products', icon: <Package className="h-5 w-5" /> },
    { name: 'จัดการหมวดหมู่', path: '/admin/categories', icon: <Tags className="h-5 w-5" /> },
    { name: 'จัดการคำสั่งซื้อ', path: '/admin/orders', icon: <ShoppingCart className="h-5 w-5" /> },
    { name: 'จัดการผู้ใช้', path: '/admin/users', icon: <Users className="h-5 w-5" /> },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-8 -mx-4 sm:mx-0">
      {/* Sidebar */}
      <aside className="w-full md:w-64 shrink-0 bg-card rounded-xl border overflow-hidden self-start sticky top-24">
        <div className="p-4 bg-muted/50 border-b">
          <h2 className="font-bold flex items-center">
            <span className="text-primary mr-2">⚙️</span>
            Admin Dashboard
          </h2>
        </div>
        <nav className="p-2 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-md transition-colors ${
                  isActive 
                    ? 'bg-primary text-primary-foreground font-medium' 
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
          <div className="pt-4 mt-4 border-t">
            <Link
              href="/"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>กลับสู่หน้าร้าน</span>
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-card rounded-xl border p-4 sm:p-6 lg:p-8 min-h-[500px]">
        {children}
      </main>
    </div>
  );
}
