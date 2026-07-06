'use client';

import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/services/order.service';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { User, Package, MapPin, Settings, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { formatPrice, formatDate } from '@/lib/utils';
import { OrderStatus } from '@/types';

const statusMap: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: 'รอชำระเงิน', color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30' },
  CONFIRMED: { label: 'ยืนยันแล้ว', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
  PROCESSING: { label: 'กำลังเตรียมจัดส่ง', color: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30' },
  SHIPPED: { label: 'จัดส่งแล้ว', color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
  DELIVERED: { label: 'ส่งมอบสำเร็จ', color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
  CANCELLED: { label: 'ยกเลิก', color: 'text-destructive bg-destructive/10' },
};

export default function OrdersPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  const { data: ordersResponse, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => orderService.getMyOrders(),
    enabled: isAuthenticated,
  });

  if (isAuthLoading) return <div className="py-20 text-center">กำลังโหลดข้อมูล...</div>;

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  const orders = ordersResponse?.data || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold tracking-tight mb-8">บัญชีของฉัน</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Sidebar Menu */}
        <div className="md:col-span-1 space-y-2">
          <Link href="/profile" className="flex items-center p-3 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <User className="mr-3 h-5 w-5" />
            ข้อมูลส่วนตัว
          </Link>
          <Link href="/orders" className="flex items-center p-3 rounded-lg bg-primary text-primary-foreground font-medium">
            <Package className="mr-3 h-5 w-5" />
            คำสั่งซื้อของฉัน
          </Link>
          <Link href="#" className="flex items-center p-3 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <MapPin className="mr-3 h-5 w-5" />
            ที่อยู่จัดส่ง
          </Link>
          <Link href="#" className="flex items-center p-3 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <Settings className="mr-3 h-5 w-5" />
            ตั้งค่าบัญชี
          </Link>
        </div>

        {/* Orders Content */}
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-xl font-bold">ประวัติคำสั่งซื้อ</h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <Card className="p-12 text-center border-dashed">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">คุณยังไม่มีคำสั่งซื้อ</h3>
              <p className="text-muted-foreground mb-6">เลือกซื้อขนมหวานแสนอร่อยได้เลย</p>
              <Link href="/products">
                <Button>ไปที่หน้าสินค้า</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Card key={order.id} className="hover:border-primary/50 transition-colors">
                  <CardContent className="p-0">
                    <Link href={`/orders/${order.id}`} className="block p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="font-semibold flex items-center">
                            คำสั่งซื้อ #{order.orderNumber}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {formatDate(order.createdAt)}
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${statusMap[order.status]?.color}`}>
                          {statusMap[order.status]?.label}
                        </div>
                      </div>
                      
                      <div className="border-t border-b py-4 my-4 flex gap-4 overflow-x-auto">
                        {order.items?.map((item: any) => (
                          <div key={item.id} className="w-16 h-16 shrink-0 rounded bg-muted overflow-hidden relative">
                            {item.productImage ? (
                              <img src={`http://localhost:5000${item.productImage}`} alt={item.productName} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-secondary text-xs">ภาพ</div>
                            )}
                            <span className="absolute bottom-0 right-0 bg-background/80 text-[10px] px-1 font-medium">
                              x{item.quantity}
                            </span>
                          </div>
                        ))}
                        {order.items?.length === 0 && (
                          <div className="text-sm text-muted-foreground">ไม่มีข้อมูลสินค้า</div>
                        )}
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="text-sm">
                          <span className="text-muted-foreground">ยอดรวม: </span>
                          <span className="font-bold text-primary">{formatPrice(order.total)}</span>
                        </div>
                        <div className="flex items-center text-sm font-medium text-primary">
                          ดูรายละเอียด <ChevronRight className="h-4 w-4 ml-1" />
                        </div>
                      </div>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
