import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-secondary/30 border-t pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-primary">Sweet Shop</span>
              <span className="text-2xl">🍰</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              ร้านขนมหวานสไตล์มินิมอล อบสดใหม่ทุกวัน ใช้วัตถุดิบพรีเมียมนำเข้าจากฝรั่งเศสและญี่ปุ่น 
              เพื่อให้คุณได้รับประสบการณ์ความอร่อยที่ดีที่สุด
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">เมนูแนะนำ</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products?category=cake" className="hover:text-primary transition-colors">เค้กโฮมเมด</Link></li>
              <li><Link href="/products?category=croissant" className="hover:text-primary transition-colors">ครัวซองต์เนยฝรั่งเศส</Link></li>
              <li><Link href="/products?category=bakery" className="hover:text-primary transition-colors">เบเกอรี่อบสด</Link></li>
              <li><Link href="/products?category=drinks" className="hover:text-primary transition-colors">เครื่องดื่มและกาแฟ</Link></li>
              <li><Link href="/products?category=donut" className="hover:text-primary transition-colors">โดนัท</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">ช่วยเหลือ</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#" className="hover:text-primary transition-colors">วิธีการสั่งซื้อ</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">การชำระเงิน</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">การจัดส่งสินค้า</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">นโยบายการคืนเงิน</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">คำถามที่พบบ่อย (FAQ)</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">ติดต่อเรา</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start">
                <MapPin className="h-5 w-5 mr-2 text-primary shrink-0" />
                <span>123 ซอยสุขุมวิท 55 (ทองหล่อ) แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ 10110</span>
              </li>
              <li className="flex items-center">
                <Phone className="h-5 w-5 mr-2 text-primary shrink-0" />
                <span>02-123-4567, 089-987-6543</span>
              </li>
              <li className="flex items-center">
                <Mail className="h-5 w-5 mr-2 text-primary shrink-0" />
                <span>hello@sweetshop.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Sweet Shop. All rights reserved. Designed with ❤️ for sweet lovers.</p>
        </div>
      </div>
    </footer>
  );
}
