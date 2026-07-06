import { Product } from '@/types';
import { Card, CardContent, CardFooter } from '../ui/card';
import { Button } from '../ui/button';
import { formatPrice, getImageUrl } from '@/lib/utils';
import { Star, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '@/services/cart.service';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function ProductCard({ product }: { product: Product }) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

  const primaryImage = product.images?.[0] || '';
  const isOutOfStock = product.stock <= 0;

  const addToCartMutation = useMutation({
    mutationFn: () => cartService.addToCart(product.id, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('เพิ่มลงตะกร้าแล้ว');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาด');
    },
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast('กรุณาเข้าสู่ระบบก่อน', { icon: '🔐' });
      router.push('/login');
      return;
    }
    
    addToCartMutation.mutate();
  };

  return (
    <Link href={`/products/${product.slug}`}>
      <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow border-transparent hover:border-primary/20 bg-card group flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={getImageUrl(primaryImage)}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
          {product.comparePrice && product.comparePrice > product.price && (
            <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-md shadow-sm">
              ลด {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}%
            </div>
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center backdrop-blur-[1px]">
              <span className="bg-background text-foreground font-semibold px-4 py-2 rounded-full border shadow-sm">
                สินค้าหมด
              </span>
            </div>
          )}
        </div>
        
        <CardContent className="p-4 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center text-sm font-medium text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded ml-2 shrink-0">
              <Star className="h-3 w-3 fill-current mr-1" />
              {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
            {product.description}
          </p>
          
          <div className="flex items-end justify-between mt-auto">
            <div>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-sm text-muted-foreground line-through mr-2">
                  {formatPrice(product.comparePrice)}
                </span>
              )}
              <span className="text-lg font-bold text-primary">
                {formatPrice(product.price)}
              </span>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="p-4 pt-0">
          <Button 
            className="w-full" 
            disabled={isOutOfStock || addToCartMutation.isPending}
            onClick={handleAddToCart}
          >
            {addToCartMutation.isPending ? (
              <span className="animate-pulse">กำลังเพิ่ม...</span>
            ) : isOutOfStock ? (
              'สินค้าหมด'
            ) : (
              <>
                <ShoppingCart className="mr-2 h-4 w-4" />
                เพิ่มลงตะกร้า
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
