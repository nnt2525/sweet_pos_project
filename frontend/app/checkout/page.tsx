'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '@/services/cart.service';
import { orderService } from '@/services/order.service';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatPrice } from '@/lib/utils';
import { CheckCircle2, ChevronRight, Truck, CreditCard, Wallet, Landmark } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Card, CardContent } from '@/components/ui/card';
import { PaymentMethod } from '@/types';

const checkoutSchema = z.object({
  shippingName: z.string().min(2, 'กรุณากรอกชื่อผู้รับ'),
  shippingPhone: z.string().min(9, 'เบอร์โทรศัพท์ไม่ถูกต้อง').max(10, 'เบอร์โทรศัพท์ไม่ถูกต้อง'),
  shippingAddress: z.string().min(5, 'กรุณากรอกที่อยู่จัดส่ง'),
  shippingCity: z.string().min(2, 'กรุณากรอกจังหวัด/เขต'),
  shippingZip: z.string().min(5, 'กรุณากรอกรหัสไปรษณีย์'),
  note: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    // Load coupon from session storage if applied in cart
    const couponStr = sessionStorage.getItem('appliedCoupon');
    if (couponStr) {
      try {
        setAppliedCoupon(JSON.parse(couponStr));
      } catch (e) {}
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingName: user?.name || '',
      shippingPhone: user?.phone || '',
      shippingAddress: user?.address || '',
    },
  });

  const { data: cartResponse, isLoading, isError } = useQuery({
    queryKey: ['cart'],
    queryFn: () => cartService.getCart(),
    enabled: isAuthenticated,
  });

  const cart = cartResponse?.data;
  const items = cart?.items || [];

  const checkoutMutation = useMutation({
    mutationFn: (data: CheckoutFormValues) => 
      orderService.checkout({
        ...data,
        paymentMethod,
        couponId: appliedCoupon?.couponId,
      }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      sessionStorage.removeItem('appliedCoupon');
      setOrderData(response.data);
      setIsSuccess(true);
      toast.success('ทำรายการสั่งซื้อสำเร็จ');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาดในการทำรายการ');
    },
  });

  const onSubmit = (data: CheckoutFormValues) => {
    checkoutMutation.mutate(data);
  };

  if (isAuthLoading || isLoading) return <div className="py-20 text-center">กำลังโหลด...</div>;

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  if ((isError || items.length === 0) && !isSuccess) {
    router.push('/cart');
    return null;
  }

  if (isSuccess && orderData) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12 space-y-8">
        <div className="flex justify-center">
          <div className="rounded-full bg-green-100 p-6 dark:bg-green-900/20">
            <CheckCircle2 className="h-20 w-20 text-green-600 dark:text-green-500" />
          </div>
        </div>
        <h1 className="text-3xl font-bold">สั่งซื้อสำเร็จ!</h1>
        <p className="text-muted-foreground text-lg">
          ขอบคุณสำหรับการสั่งซื้อ หมายเลขคำสั่งซื้อของคุณคือ <br/>
          <span className="font-mono font-bold text-foreground mt-2 block text-xl">{orderData.orderNumber}</span>
        </p>
        <div className="p-6 bg-muted rounded-xl space-y-3 text-left max-w-md mx-auto">
          <div className="flex justify-between">
            <span className="text-muted-foreground">ยอดรวมสุทธิ</span>
            <span className="font-semibold">{formatPrice(orderData.total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">ช่องทางการชำระเงิน</span>
            <span className="font-semibold">{
              orderData.paymentMethod === 'CREDIT_CARD' ? 'บัตรเครดิต/เดบิต' :
              orderData.paymentMethod === 'BANK_TRANSFER' ? 'โอนเงินผ่านธนาคาร' :
              orderData.paymentMethod === 'PROMPTPAY' ? 'สแกน QR พร้อมเพย์' : 'เก็บเงินปลายทาง'
            }</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">สถานะ</span>
            <span className="font-semibold text-amber-600">{
              orderData.paymentStatus === 'PENDING' ? 'รอการชำระเงิน' : 'ชำระเงินแล้ว'
            }</span>
          </div>
        </div>
        <div className="flex justify-center gap-4 pt-4">
          <Button variant="outline" onClick={() => router.push('/')}>กลับหน้าแรก</Button>
          <Button onClick={() => router.push(`/orders/${orderData.id}`)}>ดูรายละเอียดคำสั่งซื้อ</Button>
        </div>
      </div>
    );
  }

  const subtotal = cart?.subtotal || 0;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const shippingFee = subtotal > 1000 ? 0 : 50; 
  const total = subtotal - discount + shippingFee;

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-8">
        <span>ตะกร้าสินค้า</span>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">ชำระเงิน</span>
      </div>

      <h1 className="text-3xl font-bold tracking-tight">ชำระเงิน</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-2 gap-12">
        {/* Left Column - Form */}
        <div className="space-y-10">
          {/* Shipping Address */}
          <section>
            <h2 className="text-xl font-bold flex items-center mb-6">
              <Truck className="mr-2 h-5 w-5" />
              ข้อมูลการจัดส่ง
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shippingName">ชื่อผู้รับ</Label>
                  <Input id="shippingName" {...register('shippingName')} className={errors.shippingName ? 'border-destructive' : ''} />
                  {errors.shippingName && <p className="text-xs text-destructive">{errors.shippingName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shippingPhone">เบอร์โทรศัพท์</Label>
                  <Input id="shippingPhone" {...register('shippingPhone')} className={errors.shippingPhone ? 'border-destructive' : ''} />
                  {errors.shippingPhone && <p className="text-xs text-destructive">{errors.shippingPhone.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="shippingAddress">ที่อยู่</Label>
                <Input id="shippingAddress" {...register('shippingAddress')} className={errors.shippingAddress ? 'border-destructive' : ''} />
                {errors.shippingAddress && <p className="text-xs text-destructive">{errors.shippingAddress.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shippingCity">จังหวัด / เขต</Label>
                  <Input id="shippingCity" {...register('shippingCity')} className={errors.shippingCity ? 'border-destructive' : ''} />
                  {errors.shippingCity && <p className="text-xs text-destructive">{errors.shippingCity.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shippingZip">รหัสไปรษณีย์</Label>
                  <Input id="shippingZip" {...register('shippingZip')} className={errors.shippingZip ? 'border-destructive' : ''} />
                  {errors.shippingZip && <p className="text-xs text-destructive">{errors.shippingZip.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">หมายเหตุ (ตัวเลือก)</Label>
                <Input id="note" {...register('note')} placeholder="เช่น ฝากไว้ที่ป้อมยาม" />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section>
            <h2 className="text-xl font-bold flex items-center mb-6">
              <CreditCard className="mr-2 h-5 w-5" />
              ช่องทางการชำระเงิน
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div 
                className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'CREDIT_CARD' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:border-primary/50'}`}
                onClick={() => setPaymentMethod('CREDIT_CARD')}
              >
                <CreditCard className={`h-6 w-6 mb-3 ${paymentMethod === 'CREDIT_CARD' ? 'text-primary' : 'text-muted-foreground'}`} />
                <h3 className="font-semibold">บัตรเครดิต/เดบิต</h3>
                <p className="text-xs text-muted-foreground mt-1">ชำระผ่านบัตรทันที</p>
              </div>
              <div 
                className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'PROMPTPAY' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:border-primary/50'}`}
                onClick={() => setPaymentMethod('PROMPTPAY')}
              >
                <Wallet className={`h-6 w-6 mb-3 ${paymentMethod === 'PROMPTPAY' ? 'text-primary' : 'text-muted-foreground'}`} />
                <h3 className="font-semibold">สแกน QR พร้อมเพย์</h3>
                <p className="text-xs text-muted-foreground mt-1">สะดวก รวดเร็ว ฟรีค่าธรรมเนียม</p>
              </div>
              <div 
                className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'BANK_TRANSFER' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:border-primary/50'}`}
                onClick={() => setPaymentMethod('BANK_TRANSFER')}
              >
                <Landmark className={`h-6 w-6 mb-3 ${paymentMethod === 'BANK_TRANSFER' ? 'text-primary' : 'text-muted-foreground'}`} />
                <h3 className="font-semibold">โอนเงินผ่านธนาคาร</h3>
                <p className="text-xs text-muted-foreground mt-1">ต้องแนบสลิปหลังชำระเงิน</p>
              </div>
              <div 
                className={`border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'CASH_ON_DELIVERY' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:border-primary/50'}`}
                onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
              >
                <Truck className={`h-6 w-6 mb-3 ${paymentMethod === 'CASH_ON_DELIVERY' ? 'text-primary' : 'text-muted-foreground'}`} />
                <h3 className="font-semibold">เก็บเงินปลายทาง</h3>
                <p className="text-xs text-muted-foreground mt-1">ชำระเมื่อได้รับสินค้า</p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column - Order Summary */}
        <div>
          <Card className="sticky top-24 bg-muted/30">
            <CardContent className="p-6 space-y-6">
              <h2 className="text-xl font-bold">รายการสินค้า</h2>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden bg-muted relative">
                      <img
                        src={item.product.images?.[0] ? `http://localhost:5000${item.product.images[0]}` : '/placeholder-image.jpg'}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute -top-2 -right-2 bg-secondary text-secondary-foreground text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 flex justify-between">
                      <div className="text-sm">
                        <p className="font-medium line-clamp-2">{item.product.name}</p>
                      </div>
                      <div className="font-medium text-sm text-right shrink-0">
                        {formatPrice(item.subtotal)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-3 text-sm">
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
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-bold text-lg">ยอดสุทธิที่ต้องชำระ</span>
                  <span className="text-3xl font-extrabold text-primary">{formatPrice(total)}</span>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full h-14 text-lg" 
                  disabled={checkoutMutation.isPending}
                >
                  {checkoutMutation.isPending ? 'กำลังดำเนินการ...' : 'ยืนยันการสั่งซื้อ'}
                </Button>
                <p className="text-xs text-center text-muted-foreground mt-3">
                  โดยการยืนยันคำสั่งซื้อ คุณยอมรับข้อตกลงและเงื่อนไขของเรา
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
