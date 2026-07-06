'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '@/services/cart.service';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatPrice, getImageUrl } from '@/lib/utils';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Card, CardContent } from '@/components/ui/card';

export default function CartPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);

  const { data: cartResponse, isLoading, isError } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartService.getCart(),
    enabled: isAuthenticated,
  });

  const cart = cartResponse?.data;
  const items = cart?.items || [];

  const updateItemMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) => 
      cartService.updateCartItem(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'ไม่สามารถอัปเดตจำนวนได้');
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: (id: string) => cartService.removeFromCart(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('ลบสินค้าออกจากตะกร้าแล้ว');
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: () => cartService.clearCart(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setAppliedCoupon(null);
      toast.success('ล้างตะกร้าสินค้าแล้ว');
    },
  });

  const validateCouponMutation = useMutation({
    mutationFn: (code: string) => cartService.validateCoupon(code, cart?.subtotal || 0),
    onSuccess: (response) => {
      setAppliedCoupon(response.data);
      toast.success('ใช้คูปองส่วนลดสำเร็จ');
    },
    onError: (error: any) => {
      setAppliedCoupon(null);
      toast.error(error.response?.data?.message || 'คูปองไม่ถูกต้อง');
    },
  });

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateItemMutation.mutate({ id: itemId, quantity: newQuantity });
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    if (!cart?.subtotal) return;
    validateCouponMutation.mutate(couponCode);
  };

  if (isAuthLoading) return <div className="py-20 text-center">กำลังตรวจสอบสิทธิ์...</div>;

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6">
        <ShoppingBag className="h-20 w-20 text-muted-foreground" />
        <h2 className="text-2xl font-bold">คุณยังไม่ได้เข้าสู่ระบบ</h2>
        <p className="text-muted-foreground">กรุณาเข้าสู่ระบบเพื่อดูตะกร้าสินค้าของคุณ</p>
        <Link href="/login">
          <Button size="lg">เข้าสู่ระบบ</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded"></div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-xl"></div>
            ))}
          </div>
          <div className="h-64 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (isError || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6">
        <div className="p-6 bg-muted rounded-full">
          <ShoppingBag className="h-16 w-16 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold">ตะกร้าสินค้าว่างเปล่า</h2>
        <p className="text-muted-foreground">ดูเหมือนคุณจะยังไม่ได้เพิ่มอะไรลงในตะกร้าเลย</p>
        <Link href="/products">
          <Button size="lg">ไปเลือกซื้อสินค้ากันเลย</Button>
        </Link>
      </div>
    );
  }

  const subtotal = cart?.subtotal || 0;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  // Shipping logic (e.g. free over 1000)
  const shippingFee = subtotal > 1000 ? 0 : 50; 
  const total = subtotal - discount + shippingFee;

  const handleCheckout = () => {
    // Store coupon in sessionStorage if exists for checkout page
    if (appliedCoupon) {
      sessionStorage.setItem('appliedCoupon', JSON.stringify(appliedCoupon));
    } else {
      sessionStorage.removeItem('appliedCoupon');
    }
    router.push('/checkout');
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <h1 className="text-3xl font-bold tracking-tight">ตะกร้าสินค้า</h1>
        <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => clearCartMutation.mutate()} disabled={clearCartMutation.isPending}>
          ล้างตะกร้า
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6 items-center">
                <div className="w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-muted">
                  <img
                    src={getImageUrl(item.product.images?.[0])}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex-1 flex flex-col sm:flex-row justify-between w-full">
                  <div className="space-y-1 mb-4 sm:mb-0">
                    <Link href={`/products/${item.product.id}`} className="font-semibold text-lg hover:text-primary transition-colors line-clamp-2">
                      {item.product.name}
                    </Link>
                    <div className="text-primary font-bold">{formatPrice(item.product.price)}</div>
                  </div>
                  
                  <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-1/2">
                    <div className="flex items-center border rounded-md">
                      <button
                        className="px-3 py-1 text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1 || updateItemMutation.isPending}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        className="px-3 py-1 text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock || updateItemMutation.isPending}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    
                    <div className="font-semibold hidden sm:block w-24 text-right">
                      {formatPrice(item.subtotal)}
                    </div>
                    
                    <button
                      className="text-muted-foreground hover:text-destructive transition-colors p-2"
                      onClick={() => removeItemMutation.mutate(item.id)}
                      disabled={removeItemMutation.isPending}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6 space-y-6">
              <h2 className="text-xl font-bold border-b pb-4">สรุปคำสั่งซื้อ</h2>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ยอดรวมสินค้า ({cart.totalItems} ชิ้น)</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>ส่วนลด ({appliedCoupon.code})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ค่าจัดส่ง</span>
                  <span className="font-medium">{shippingFee === 0 ? 'ฟรี' : formatPrice(shippingFee)}</span>
                </div>
                
                {shippingFee > 0 && (
                  <div className="text-xs text-muted-foreground">
                    * ส่งฟรีเมื่อสั่งซื้อครบ {formatPrice(1000)}
                  </div>
                )}
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-bold">ยอดสุทธิ</span>
                  <span className="text-2xl font-extrabold text-primary">{formatPrice(total)}</span>
                </div>
                
                <Button className="w-full h-12 text-lg group" onClick={handleCheckout}>
                  ดำเนินการชำระเงิน
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>

              {/* Coupon Form */}
              <div className="border-t pt-6 mt-6">
                <h3 className="text-sm font-semibold mb-3">รหัสส่วนลด</h3>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <Input 
                    placeholder="กรอกรหัสส่วนลด" 
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    disabled={validateCouponMutation.isPending}
                  />
                  <Button 
                    type="submit" 
                    variant="outline"
                    disabled={!couponCode.trim() || validateCouponMutation.isPending}
                  >
                    ใช้โค้ด
                  </Button>
                </form>
                {appliedCoupon && (
                  <div className="mt-3 flex items-center justify-between bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-2 rounded text-sm">
                    <span>ใช้งานคูปอง: <strong>{appliedCoupon.code}</strong></span>
                    <button 
                      onClick={() => { setAppliedCoupon(null); setCouponCode(''); }}
                      className="text-green-700/70 hover:text-green-700"
                    >
                      ยกเลิก
                    </button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
