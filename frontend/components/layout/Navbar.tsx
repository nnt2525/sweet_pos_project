'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { cartService } from '@/services/cart.service';
import { ShoppingCart, User as UserIcon, Menu, LogOut, Package, Settings, Search } from 'lucide-react';
import { Button } from '../ui/button';
import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';
import { Input } from '../ui/input';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);

  const { data: cartResponse } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartService.getCart(),
    enabled: isAuthenticated,
  });

  const cartItemCount = cartResponse?.data?.totalItems || 0;

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-primary">Sweet Shop</span>
              <span className="text-2xl">🍰</span>
            </Link>
          </div>

          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type="text"
                placeholder="ค้นหาสินค้า..."
                className="pl-10 w-full bg-secondary/50 border-none focus-visible:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Link href="/products" className="hidden md:block text-sm font-medium hover:text-primary transition-colors">
              สินค้าทั้งหมด
            </Link>
            
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
                aria-label="Toggle Dark Mode"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
            )}

            <Link href="/cart" className="relative p-2 rounded-full hover:bg-secondary transition-colors group">
              <ShoppingCart className="h-5 w-5 group-hover:text-primary transition-colors" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-primary-foreground transform translate-x-1/4 -translate-y-1/4 bg-primary rounded-full">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {isAuthenticated && user ? (
              <div className="relative group">
                <button className="flex items-center space-x-1 p-2 rounded-full hover:bg-secondary transition-colors">
                  <UserIcon className="h-5 w-5" />
                  <span className="hidden sm:block text-sm font-medium max-w-[100px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>
                <div className="absolute right-0 w-48 mt-2 origin-top-right bg-card border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 ease-in-out">
                  <div className="py-1">
                    {user.role === 'ADMIN' && (
                      <Link href="/admin" className="flex items-center px-4 py-2 text-sm hover:bg-secondary hover:text-primary">
                        <Settings className="h-4 w-4 mr-2" /> Admin Dashboard
                      </Link>
                    )}
                    <Link href="/profile" className="flex items-center px-4 py-2 text-sm hover:bg-secondary hover:text-primary">
                      <UserIcon className="h-4 w-4 mr-2" /> โปรไฟล์
                    </Link>
                    <Link href="/orders" className="flex items-center px-4 py-2 text-sm hover:bg-secondary hover:text-primary">
                      <Package className="h-4 w-4 mr-2" /> คำสั่งซื้อของฉัน
                    </Link>
                    <button
                      onClick={logout}
                      className="flex items-center w-full px-4 py-2 text-sm text-destructive hover:bg-secondary text-left"
                    >
                      <LogOut className="h-4 w-4 mr-2" /> ออกจากระบบ
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="hidden sm:flex space-x-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">เข้าสู่ระบบ</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">สมัครสมาชิก</Button>
                </Link>
              </div>
            )}
            
            <button className="md:hidden p-2 rounded-md hover:bg-secondary transition-colors">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
