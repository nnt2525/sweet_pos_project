'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { User, Camera, Package, MapPin, Settings } from 'lucide-react';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';

const profileSchema = z.object({
  name: z.string().min(2, 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, isAuthenticated, isLoading: isAuthLoading, checkAuth } = useAuth();
  const router = useRouter();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      name: user?.name || '',
      phone: user?.phone || '',
      address: user?.address || '',
    },
  });

  if (isAuthLoading) return <div className="py-20 text-center">กำลังโหลดข้อมูล...</div>;

  if (!isAuthenticated || !user) {
    router.push('/login');
    return null;
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
      setIsEditing(true);
    }
  };

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      setIsSubmitting(true);
      
      const formData = new FormData();
      formData.append('name', data.name);
      if (data.phone) formData.append('phone', data.phone);
      if (data.address) formData.append('address', data.address);
      if (avatarFile) formData.append('avatar', avatarFile);

      await authService.updateProfile(formData);
      await checkAuth(); // Refresh user data
      
      setIsEditing(false);
      setAvatarFile(null);
      toast.success('อัปเดตโปรไฟล์สำเร็จ');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'ไม่สามารถอัปเดตโปรไฟล์ได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold tracking-tight mb-8">บัญชีของฉัน</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Sidebar Menu */}
        <div className="md:col-span-1 space-y-2">
          <Link href="/profile" className="flex items-center p-3 rounded-lg bg-primary text-primary-foreground font-medium">
            <User className="mr-3 h-5 w-5" />
            ข้อมูลส่วนตัว
          </Link>
          <Link href="/orders" className="flex items-center p-3 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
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

        {/* Profile Content */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>ข้อมูลส่วนตัว</CardTitle>
                <CardDescription>
                  จัดการข้อมูลส่วนตัวและการติดต่อของคุณ
                </CardDescription>
              </div>
              {!isEditing && (
                <Button onClick={() => setIsEditing(true)} variant="outline">
                  แก้ไขข้อมูล
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="flex flex-col items-center justify-center mb-8">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-muted relative bg-secondary">
                      <img 
                        src={avatarPreview || getImageUrl(user.avatar) || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.name} 
                        alt={user.name} 
                        className="w-full h-full object-cover"
                      />
                      {isEditing && (
                        <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                          <Camera className="h-6 w-6 mb-1" />
                          <span className="text-xs">เปลี่ยนรูป</span>
                          <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                        </label>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <h3 className="font-semibold text-lg">{user.name}</h3>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">ชื่อ-นามสกุล</Label>
                    <Input 
                      id="name" 
                      {...register('name')} 
                      disabled={!isEditing}
                      className={errors.name ? 'border-destructive' : ''}
                    />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">อีเมล</Label>
                    <Input 
                      id="email" 
                      value={user.email} 
                      disabled 
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">ไม่สามารถเปลี่ยนอีเมลได้</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">เบอร์โทรศัพท์</Label>
                  <Input 
                    id="phone" 
                    {...register('phone')} 
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">ที่อยู่จัดส่งเริ่มต้น</Label>
                  <textarea
                    id="address"
                    {...register('address')}
                    disabled={!isEditing}
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                  />
                </div>

                {isEditing && (
                  <div className="flex justify-end gap-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsEditing(false);
                        setAvatarPreview(null);
                        setAvatarFile(null);
                      }}
                      disabled={isSubmitting}
                    >
                      ยกเลิก
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                    </Button>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
