'use client';

import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/services/order.service';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Package, Truck, CreditCard, Clock, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { formatPrice, formatDate } from '@/lib/utils';
import { OrderStatus } from '@/types';

const statusMap: Record<OrderStatus, { label: string; color: string; step: number }> = {
  PENDING: { label: 'รอชำระเงิน', color: 'text-amber-600', step: 1 },
  CONFIRMED: { label: 'ยืนยันแล้ว', color: 'text-blue-600', step: 2 },
  PROCESSING: { label: 'กำลังเตรียมจัดส่ง', color: 'text-indigo-600', step: 3 },
  SHIPPED: { label: 'จัดส่งแล้ว', color: 'text-purple-600', step: 4 },
  DELIVERED: { label: 'ส่งมอบสำเร็จ', color: 'text-green-600', step: 5 },
  CANCELLED: { label: 'ยกเลิก', color: 'text-destructive', step: 0 },
};

export default function OrderDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const { data: orderResponse, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderService.getOrderById(id),
    enabled: isAuthenticated,
  });

  if (isAuthLoading) return <div className="py-20 text-center">กำลังโหลด...</div>;

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded mb-8"></div>
        <div className="h-48 bg-muted rounded-xl"></div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-64 bg-muted rounded-xl"></div>
          <div className="h-64 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (isError || !orderResponse?.data) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-destructive mb-4">ไม่พบคำสั่งซื้อ</h2>
        <Link href="/orders">
          <Button>กลับไปหน้าประวัติคำสั่งซื้อ</Button>
        </Link>
      </div>
    );
  }

  const order = orderResponse.data;
  const currentStep = statusMap[order.status]?.step || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center space-x-4">
        <Link href="/orders" className="p-2 hover:bg-secondary rounded-full transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">รายละเอียดคำสั่งซื้อ</h1>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/30 p-6 rounded-xl border">
        <div>
          <div className="text-sm text-muted-foreground mb-1">หมายเลขคำสั่งซื้อ</div>
          <div className="text-xl font-mono font-bold">{order.orderNumber}</div>
        </div>
        <div className="sm:text-right">
          <div className="text-sm text-muted-foreground mb-1">วันที่สั่งซื้อ</div>
          <div className="font-medium">{formatDate(order.createdAt)}</div>
        </div>
      </div>

      {/* Order Status Timeline */}
      {order.status !== 'CANCELLED' && (
        <Card>
          <CardContent className="p-6 sm:p-10">
            <div className="relative">
              <div className="absolute top-5 left-8 right-8 h-1 bg-muted rounded-full overflow-hidden hidden sm:block">
                <div 
                  className="h-full bg-primary transition-all duration-500 ease-in-out"
                  style={{ width: `${(Math.max(0, currentStep - 1) / 4) * 100}%` }}
                />
              </div>
              <div className="flex flex-col sm:flex-row justify-between relative z-10 space-y-8 sm:space-y-0">
                {[
                  { step: 1, label: 'รอชำระเงิน', icon: <CreditCard className="h-5 w-5" /> },
                  { step: 2, label: 'ยืนยันแล้ว', icon: <CheckCircle2 className="h-5 w-5" /> },
                  { step: 3, label: 'เตรียมจัดส่ง', icon: <Package className="h-5 w-5" /> },
                  { step: 4, label: 'จัดส่งแล้ว', icon: <Truck className="h-5 w-5" /> },
                  { step: 5, label: 'ส่งมอบสำเร็จ', icon: <CheckCircle2 className="h-5 w-5" /> },
                ].map((item) => {
                  const isCompleted = currentStep >= item.step;
                  const isCurrent = currentStep === item.step;
                  
                  return (
                    <div key={item.step} className="flex sm:flex-col items-center sm:text-center gap-4 sm:gap-2">
                      <div className={`
                        w-12 h-12 rounded-full flex items-center justify-center border-4 transition-colors
                        ${isCompleted ? 'bg-primary border-primary/20 text-primary-foreground' : 'bg-background border-muted text-muted-foreground'}
                        ${isCurrent ? 'ring-4 ring-primary/20' : ''}
                      `}>
                        {item.icon}
                      </div>
                      <div className={`font-medium text-sm ${isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {item.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {order.status === 'CANCELLED' && (
        <div className="bg-destructive/10 text-destructive border border-destructive/20 rounded-xl p-6 flex items-center">
          <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center mr-4 shrink-0">
            <span className="text-xl font-bold">X</span>
          </div>
          <div>
            <h3 className="font-bold text-lg">คำสั่งซื้อถูกยกเลิก</h3>
            <p className="text-sm mt-1">คำสั่งซื้อนี้ถูกยกเลิกแล้ว หากมีข้อสงสัยกรุณาติดต่อฝ่ายบริการลูกค้า</p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Shipping & Payment Info */}
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                ข้อมูลการจัดส่ง
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-3 gap-2">
                <span className="text-muted-foreground">ชื่อผู้รับ:</span>
                <span className="col-span-2 font-medium">{order.shippingName}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-muted-foreground">เบอร์โทร:</span>
                <span className="col-span-2 font-medium">{order.shippingPhone}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-muted-foreground">ที่อยู่:</span>
                <span className="col-span-2">{order.shippingAddress}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-muted-foreground">จังหวัด/เขต:</span>
                <span className="col-span-2">{order.shippingCity} {order.shippingZip}</span>
              </div>
              {order.note && (
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-dashed">
                  <span className="text-muted-foreground">หมายเหตุ:</span>
                  <span className="col-span-2">{order.note}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                การชำระเงิน
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-muted-foreground">ช่องทางการชำระเงิน</span>
                <span className="font-medium">{
                  order.paymentMethod === 'CREDIT_CARD' ? 'บัตรเครดิต/เดบิต' :
                  order.paymentMethod === 'BANK_TRANSFER' ? 'โอนเงินผ่านธนาคาร' :
                  order.paymentMethod === 'PROMPTPAY' ? 'สแกน QR พร้อมเพย์' : 'เก็บเงินปลายทาง'
                }</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">สถานะการชำระเงิน</span>
                <span className={`font-semibold px-2 py-1 rounded text-xs ${
                  order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' :
                  order.paymentStatus === 'FAILED' ? 'bg-red-100 text-red-700' :
                  order.paymentStatus === 'REFUNDED' ? 'bg-gray-100 text-gray-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {order.paymentStatus === 'PAID' ? 'ชำระเงินแล้ว' :
                   order.paymentStatus === 'FAILED' ? 'การชำระเงินล้มเหลว' :
                   order.paymentStatus === 'REFUNDED' ? 'คืนเงินแล้ว' : 'รอการชำระเงิน'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Items */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Package className="h-5 w-5 mr-2" />
                รายการสินค้า
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden bg-muted">
                      {item.productImage ? (
                        <img
                          src={`http://localhost:5000${item.productImage}`}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-secondary text-xs">No image</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <Link href={`/products/${item.productId}`} className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                        {item.productName}
                      </Link>
                      <div className="text-sm text-muted-foreground mt-1">
                        {formatPrice(item.price)} x {item.quantity}
                      </div>
                    </div>
                    <div className="font-semibold text-sm text-right shrink-0">
                      {formatPrice(item.subtotal)}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ยอดรวมสินค้า</span>
                  <span className="font-medium">{formatPrice(order.subtotal)}</span>
                </div>
                
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>ส่วนลด</span>
                    <span>-{formatPrice(order.discount)}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ค่าจัดส่ง</span>
                  <span className="font-medium">{order.shippingFee === 0 ? 'ฟรี' : formatPrice(order.shippingFee)}</span>
                </div>
              </div>
              
              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-bold text-lg">ยอดสุทธิ</span>
                <span className="text-2xl font-extrabold text-primary">{formatPrice(order.total)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
