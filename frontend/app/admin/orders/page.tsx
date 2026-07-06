'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminOrderService } from '@/services/order.service';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice, formatDate } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { OrderStatus } from '@/types';
import toast from 'react-hot-toast';

const statusOptions = [
  { value: 'PENDING', label: 'รอชำระเงิน' },
  { value: 'CONFIRMED', label: 'ยืนยันแล้ว' },
  { value: 'PROCESSING', label: 'กำลังเตรียมจัดส่ง' },
  { value: 'SHIPPED', label: 'จัดส่งแล้ว' },
  { value: 'DELIVERED', label: 'ส่งมอบสำเร็จ' },
  { value: 'CANCELLED', label: 'ยกเลิก' },
];

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const queryClient = useQueryClient();
  
  const { data: ordersResponse, isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter],
    queryFn: () => adminOrderService.getAllOrders(1, 50, statusFilter !== 'all' ? statusFilter : undefined),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: string }) => adminOrderService.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('อัปเดตสถานะสำเร็จ');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'ไม่สามารถอัปเดตสถานะได้');
    }
  });

  const orders = ordersResponse?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">จัดการคำสั่งซื้อ</h1>
          <p className="text-muted-foreground text-sm">ติดตามและจัดการสถานะการสั่งซื้อของลูกค้า</p>
        </div>
        <div className="w-full sm:w-auto flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">กรองสถานะ:</span>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="ทั้งหมด" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ทั้งหมด</SelectItem>
              {statusOptions.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-muted/50 uppercase">
              <tr>
                <th className="px-6 py-3 font-medium">หมายเลข / วันที่</th>
                <th className="px-6 py-3 font-medium">ลูกค้า</th>
                <th className="px-6 py-3 font-medium">ยอดรวม</th>
                <th className="px-6 py-3 font-medium">ช่องทางชำระเงิน</th>
                <th className="px-6 py-3 font-medium">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    ไม่พบคำสั่งซื้อ
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium">{order.orderNumber}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium">{order.shippingName}</div>
                      <div className="text-xs text-muted-foreground">{order.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-primary">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs">
                        {order.paymentMethod === 'CREDIT_CARD' ? 'บัตรเครดิต' :
                         order.paymentMethod === 'BANK_TRANSFER' ? 'โอนเงิน' :
                         order.paymentMethod === 'PROMPTPAY' ? 'พร้อมเพย์' : 'เก็บเงินปลายทาง'}
                      </div>
                      <div className={`text-xs mt-1 font-medium ${
                        order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-amber-600'
                      }`}>
                        {order.paymentStatus === 'PAID' ? 'ชำระแล้ว' : 'รอชำระ'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Select 
                        value={order.status} 
                        onValueChange={(val) => updateStatusMutation.mutate({ id: order.id, status: val })}
                        disabled={updateStatusMutation.isPending}
                      >
                        <SelectTrigger className={`h-8 text-xs ${
                          order.status === 'DELIVERED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30' :
                          order.status === 'CANCELLED' ? 'bg-red-100 text-red-700 dark:bg-red-900/30' : ''
                        }`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
