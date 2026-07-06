'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services/product.service';
import { reviewService } from '@/services/review.service';
import { cartService } from '@/services/cart.service';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatPrice, getImageUrl, formatDate } from '@/lib/utils';
import { Star, Minus, Plus, ShoppingCart, ArrowLeft, Send } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const { data: productResponse, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProductById(id),
  });

  const { data: reviewsResponse, isLoading: isLoadingReviews } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => reviewService.getProductReviews(id),
  });

  const product = productResponse?.data;
  const reviewsData = reviewsResponse?.data;

  const addToCartMutation = useMutation({
    mutationFn: () => cartService.addToCart(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('เพิ่มลงตะกร้าเรียบร้อยแล้ว');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'ไม่สามารถเพิ่มลงตะกร้าได้');
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: () => reviewService.createReview(id, reviewRating, reviewText),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', id] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
      setReviewText('');
      setReviewRating(5);
      toast.success('ขอบคุณสำหรับรีวิวของคุณ!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'ไม่สามารถส่งรีวิวได้ อาจเป็นเพราะคุณเคยรีวิวแล้ว หรือยังไม่เคยซื้อสินค้านี้');
    },
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('กรุณาเข้าสู่ระบบก่อน');
      router.push('/login');
      return;
    }
    addToCartMutation.mutate();
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('กรุณาเข้าสู่ระบบก่อนรีวิว');
      return;
    }
    if (reviewRating < 1 || reviewRating > 5) {
      toast.error('กรุณาให้คะแนน 1-5 ดาว');
      return;
    }
    submitReviewMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-8 w-32 bg-muted rounded"></div>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square bg-muted rounded-2xl"></div>
          <div className="space-y-4">
            <div className="h-10 w-3/4 bg-muted rounded"></div>
            <div className="h-6 w-1/4 bg-muted rounded"></div>
            <div className="h-24 w-full bg-muted rounded mt-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-destructive mb-4">ไม่พบสินค้านี้</h2>
        <Link href="/products">
          <Button>กลับไปหน้าสินค้าทั้งหมด</Button>
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const images = product.images?.length > 0 ? product.images : ['/placeholder-image.jpg'];

  return (
    <div className="space-y-12">
      <div className="mb-4">
        <Link href="/products" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          กลับไปเลือกสินค้า
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square relative rounded-2xl overflow-hidden border bg-muted">
            <img
              src={getImageUrl(images[activeImage])}
              alt={product.name}
              className="object-cover w-full h-full"
            />
            {product.comparePrice && product.comparePrice > product.price && (
              <div className="absolute top-4 left-4 bg-destructive text-destructive-foreground font-bold px-3 py-1 rounded-md shadow-md">
                ลด {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}%
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    activeImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-primary/50'
                  }`}
                >
                  <img src={getImageUrl(img)} alt={`${product.name} ${idx+1}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-medium text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
              {product.category?.name}
            </span>
            <div className="flex items-center text-amber-500 text-sm font-medium">
              <Star className="h-4 w-4 fill-current mr-1" />
              {product.rating > 0 ? `${product.rating.toFixed(1)} (${product.reviewCount} รีวิว)` : 'ยังไม่มีรีวิว'}
            </div>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{product.name}</h1>
          
          <div className="flex items-end gap-4 mb-6">
            <span className="text-3xl font-extrabold text-primary">{formatPrice(product.price)}</span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-xl text-muted-foreground line-through pb-1">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>

          <div className="prose prose-sm dark:prose-invert text-muted-foreground mb-8">
            <p>{product.description || 'ไม่มีคำอธิบายสินค้า'}</p>
          </div>

          <div className="mt-auto space-y-6 pt-6 border-t">
            <div className="flex items-center gap-4">
              <span className="font-medium">สถานะ:</span>
              {isOutOfStock ? (
                <span className="text-destructive font-semibold">สินค้าหมด</span>
              ) : (
                <span className="text-green-600 font-semibold dark:text-green-400">
                  มีสินค้า ({product.stock} ชิ้น)
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center border rounded-md h-12 bg-background">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-none rounded-l-md h-full"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="w-12 text-center font-medium">{quantity}</div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-none rounded-r-md h-full"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={isOutOfStock || quantity >= product.stock}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <Button
                size="lg"
                className="flex-1 h-12"
                disabled={isOutOfStock || addToCartMutation.isPending}
                onClick={handleAddToCart}
              >
                {addToCartMutation.isPending ? 'กำลังเพิ่ม...' : (
                  <>
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    เพิ่มลงตะกร้า
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="border-t pt-12 mt-12">
        <h2 className="text-2xl font-bold mb-8">รีวิวจากลูกค้า ({product.reviewCount})</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <div className="text-5xl font-extrabold text-primary mb-2">
                    {product.rating > 0 ? product.rating.toFixed(1) : '0.0'}
                  </div>
                  <div className="flex justify-center text-amber-500 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className={`h-5 w-5 ${star <= Math.round(product.rating) ? 'fill-current' : 'text-muted'}`} />
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground">จากทั้งหมด {product.reviewCount} รีวิว</div>
                </div>
              </CardContent>
            </Card>

            {isAuthenticated ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">เขียนรีวิวของคุณ</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">ให้คะแนน (1-5)</span>
                        <div className="flex items-center">
                          <Input 
                            type="number" 
                            min="1" 
                            max="5" 
                            value={reviewRating}
                            onChange={(e) => setReviewRating(Number(e.target.value))}
                            className="w-16 h-8 text-center"
                          />
                          <Star className="h-4 w-4 ml-2 text-amber-500 fill-amber-500" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <textarea
                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[100px] resize-none"
                        placeholder="เขียนความคิดเห็นของคุณเกี่ยวกับสินค้านี้..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={submitReviewMutation.isPending}
                    >
                      {submitReviewMutation.isPending ? 'กำลังส่ง...' : (
                        <>
                          <Send className="mr-2 h-4 w-4" />
                          ส่งรีวิว
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground mb-4">เข้าสู่ระบบเพื่อเขียนรีวิว</p>
                  <Link href="/login">
                    <Button variant="outline" className="w-full">เข้าสู่ระบบ</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="md:col-span-2 space-y-4">
            {isLoadingReviews ? (
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 bg-muted rounded-xl"></div>
                ))}
              </div>
            ) : reviewsData?.reviews && reviewsData.reviews.length > 0 ? (
              reviewsData.reviews.map((review) => (
                <div key={review.id} className="p-6 rounded-xl border bg-card">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                        {review.user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold">{review.user.name}</div>
                        <div className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</div>
                      </div>
                    </div>
                    <div className="flex text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={`h-4 w-4 ${star <= review.rating ? 'fill-current' : 'text-muted'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-foreground/90">{review.comment || 'ไม่มีความคิดเห็นเพิ่มเติม'}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border rounded-xl bg-muted/20">
                <p className="text-muted-foreground">ยังไม่มีรีวิวสำหรับสินค้านี้</p>
                <p className="text-sm text-muted-foreground mt-1">เป็นคนแรกที่รีวิวสินค้านี้สิ!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
