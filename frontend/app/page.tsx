'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, Truck, Award, Heart } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/product.service';
import ProductCard from '@/components/products/ProductCard';
import ProductSkeleton from '@/components/products/ProductSkeleton';
import Image from 'next/image';

const features = [
  {
    icon: <Award className="h-8 w-8 text-primary" />,
    title: 'วัตถุดิบพรีเมียม',
    description: 'เราคัดสรรแต่วัตถุดิบคุณภาพสูง นำเข้าจากแหล่งผลิตที่ดีที่สุด',
  },
  {
    icon: <Heart className="h-8 w-8 text-primary" />,
    title: 'อบสดใหม่ทุกวัน',
    description: 'รับประกันความสดใหม่ อบใหม่จากเตาทุกเช้า ไม่ใส่สารกันบูด',
  },
  {
    icon: <Truck className="h-8 w-8 text-primary" />,
    title: 'จัดส่งรวดเร็ว',
    description: 'บริการจัดส่งทั่วประเทศ แพ็คอย่างดีเพื่อรักษาคุณภาพขนม',
  },
];

export default function Home() {
  const { data: featuredResponse, isLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productService.getProducts({ featured: true, limit: 4 }),
  });

  const { data: categoriesResponse } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productService.getCategories(),
  });

  const featuredProducts = featuredResponse?.data || [];
  const categories = categoriesResponse?.data || [];

  return (
    <div className="flex flex-col space-y-20 pb-12">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-primary/5 border">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center p-8 md:p-16 lg:p-24">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground">
              <Star className="h-3.5 w-3.5 mr-1 text-primary fill-primary" />
              ร้านขนมหวานอันดับ 1 ในใจคุณ
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
              ความหวานที่ลงตัว <br />
              <span className="text-primary">ในทุกคำที่ได้ชิม</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg">
              สัมผัสประสบการณ์ความอร่อยของขนมหวานสไตล์ฝรั่งเศสและญี่ปุ่น 
              อบสดใหม่ทุกวันด้วยวัตถุดิบพรีเมียม พร้อมส่งตรงถึงหน้าบ้านคุณ
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/products">
                <Button size="lg" className="w-full sm:w-auto group">
                  สั่งซื้อเลย
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/products?category=cake">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  ดูเมนูเค้ก
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative h-[300px] md:h-[450px] w-full rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="absolute inset-0 bg-primary/20 mix-blend-overlay z-10" />
            <img
              src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=1089&q=80"
              alt="Delicious Cake"
              className="object-cover w-full h-full"
            />
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="p-4 bg-primary/10 rounded-full mb-4">
              {feature.icon}
            </div>
            <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
            <p className="text-muted-foreground">{feature.description}</p>
          </motion.div>
        ))}
      </section>

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">หมวดหมู่ยอดนิยม</h2>
            <p className="text-muted-foreground">เลือกดูขนมหวานตามหมวดหมู่ที่คุณชื่นชอบ</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link href={`/products?category=${category.slug}`}>
                  <div className="group relative overflow-hidden rounded-xl bg-secondary hover:bg-primary/10 transition-colors aspect-square flex flex-col items-center justify-center p-4 border text-center cursor-pointer">
                    <span className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      {category.slug === 'cake' ? '🎂' : 
                       category.slug === 'bakery' ? '🥖' : 
                       category.slug === 'drinks' ? '☕' : 
                       category.slug === 'cookies' ? '🍪' : 
                       category.slug === 'croissant' ? '🥐' : 
                       category.slug === 'donut' ? '🍩' : '🍰'}
                    </span>
                    <h3 className="font-semibold">{category.name}</h3>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products Section */}
      <section className="space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">เมนูแนะนำ</h2>
            <p className="text-muted-foreground">สินค้าขายดีที่ใครๆ ก็ต้องสั่งซ้ำ</p>
          </div>
          <Link href="/products?featured=true" className="hidden sm:flex text-primary hover:underline items-center text-sm font-medium">
            ดูทั้งหมด <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
            : featuredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
        </div>
        
        <div className="sm:hidden flex justify-center pt-4">
          <Link href="/products?featured=true">
            <Button variant="outline">ดูทั้งหมด</Button>
          </Link>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="relative rounded-3xl overflow-hidden bg-primary text-primary-foreground p-8 md:p-12 lg:p-16 text-center">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/food.png')] opacity-10 mix-blend-overlay" />
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold">รับส่วนลดพิเศษ 10% สำหรับการสั่งซื้อครั้งแรก</h2>
          <p className="text-primary-foreground/80">สมัครสมาชิกเพื่อรับข่าวสาร โปรโมชั่น และเมนูใหม่ๆ ก่อนใคร</p>
          <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-4">
            <input 
              type="email" 
              placeholder="กรอกอีเมลของคุณ" 
              className="flex h-10 w-full rounded-md border-0 bg-background/20 px-3 py-2 text-sm placeholder:text-primary-foreground/50 focus:outline-none focus:ring-2 focus:ring-background/50"
            />
            <Button variant="secondary" className="shrink-0 font-semibold">
              สมัครรับข่าวสาร
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
