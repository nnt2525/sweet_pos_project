/**
 * Prisma Seed Script — Sweet Shop
 * สร้างข้อมูลตัวอย่างสำหรับทดสอบระบบ
 */

import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // ============================================================
  // 1. Create Admin User
  // ============================================================
  const adminPassword = await bcrypt.hash('Admin@123456', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sweetshop.com' },
    update: {},
    create: {
      email: 'admin@sweetshop.com',
      password: adminPassword,
      name: 'Admin Sweet Shop',
      role: Role.ADMIN,
      phone: '0812345678',
    },
  });
  console.log('✅ Admin created:', admin.email);

  // ============================================================
  // 2. Create Sample User
  // ============================================================
  const userPassword = await bcrypt.hash('User@123456', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      password: userPassword,
      name: 'สมชาย ใจดี',
      role: Role.USER,
      phone: '0898765432',
      address: '123 ถนนสุขุมวิท แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110',
    },
  });
  console.log('✅ Sample user created:', user.email);

  // ============================================================
  // 3. Create Categories
  // ============================================================
  const categories = [
    { name: 'เค้ก', slug: 'cake', description: 'เค้กแสนอร่อยหลากหลายรูปแบบ', sortOrder: 1 },
    { name: 'เบเกอรี่', slug: 'bakery', description: 'ขนมปังและเบเกอรี่สดใหม่ทุกวัน', sortOrder: 2 },
    { name: 'เครื่องดื่ม', slug: 'drinks', description: 'เครื่องดื่มหลากหลายรสชาติ', sortOrder: 3 },
    { name: 'คุกกี้', slug: 'cookies', description: 'คุกกี้กรุบกรอบทำสด', sortOrder: 4 },
    { name: 'ครัวซองต์', slug: 'croissant', description: 'ครัวซองต์เนยแท้นำเข้า', sortOrder: 5 },
    { name: 'โดนัท', slug: 'donut', description: 'โดนัทสีสันสวยงามหลากหลายรสชาติ', sortOrder: 6 },
  ];

  const createdCategories: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories[cat.slug] = created.id;
    console.log('✅ Category:', cat.name);
  }

  // ============================================================
  // 4. Create Products
  // ============================================================
  const products = [
    // Cakes
    {
      name: 'เค้กช็อกโกแลตลาวา',
      slug: 'chocolate-lava-cake',
      description: 'เค้กช็อกโกแลตเนื้อนุ่มนวล ข้างในมีซอสช็อกโกแลตไหลออกมา รับประทานร้อนๆ อร่อยมาก',
      price: 350,
      comparePrice: 420,
      stock: 20,
      categoryId: createdCategories['cake'],
      isFeatured: true,
      rating: 4.8,
      reviewCount: 124,
      soldCount: 580,
    },
    {
      name: 'เค้กสตรอเบอร์รี่ชีส',
      slug: 'strawberry-cheesecake',
      description: 'ชีสเค้กเนื้อเนียนนุ่มหอมกลิ่นวานิลลา ด้านบนตกแต่งด้วยสตรอเบอร์รี่สดหวานอมเปรี้ยว',
      price: 450,
      comparePrice: 520,
      stock: 15,
      categoryId: createdCategories['cake'],
      isFeatured: true,
      rating: 4.9,
      reviewCount: 89,
      soldCount: 320,
    },
    {
      name: 'เค้กมะม่วง',
      slug: 'mango-cake',
      description: 'เค้กเนื้อฟูนุ่มรสมะม่วงอมเปรี้ยว ตกแต่งด้วยมะม่วงสุกและครีมสด เหมาะสำหรับเทศกาลร้อน',
      price: 380,
      stock: 12,
      categoryId: createdCategories['cake'],
      rating: 4.6,
      reviewCount: 67,
      soldCount: 210,
    },
    // Bakery
    {
      name: 'ขนมปังไส้ทูน่า',
      slug: 'tuna-bread',
      description: 'ขนมปังนุ่มไส้ทูน่าผัดกับมายองเนส หอมกลิ่นเนยอบสด',
      price: 55,
      stock: 50,
      categoryId: createdCategories['bakery'],
      isFeatured: true,
      rating: 4.5,
      reviewCount: 201,
      soldCount: 1200,
    },
    {
      name: 'ขนมปังโฮลวีต',
      slug: 'whole-wheat-bread',
      description: 'ขนมปังโฮลวีตเพื่อสุขภาพ อุดมด้วยไฟเบอร์ ไม่มีสารกันบูด อบสดทุกวัน',
      price: 75,
      stock: 30,
      categoryId: createdCategories['bakery'],
      rating: 4.3,
      reviewCount: 88,
      soldCount: 450,
    },
    // Drinks
    {
      name: 'มัทฉะลาเต้ร้อน',
      slug: 'hot-matcha-latte',
      description: 'ชามัทฉะญี่ปุ่นแท้ ผสมนมสดอุ่นๆ หอมกลิ่นชาเขียว รสไม่หวานจัด',
      price: 120,
      comparePrice: 150,
      stock: 100,
      categoryId: createdCategories['drinks'],
      isFeatured: true,
      rating: 4.7,
      reviewCount: 345,
      soldCount: 2100,
    },
    {
      name: 'ชาไทยเย็น',
      slug: 'thai-iced-tea',
      description: 'ชาไทยสูตรต้นตำรับ หอมหวานมันด้วยนมข้นและนมสด เสิร์ฟพร้อมน้ำแข็ง',
      price: 75,
      stock: 100,
      categoryId: createdCategories['drinks'],
      rating: 4.8,
      reviewCount: 512,
      soldCount: 3400,
    },
    {
      name: 'สตรอเบอร์รี่สมูทตี้',
      slug: 'strawberry-smoothie',
      description: 'สมูทตี้สตรอเบอร์รี่สดผสมโยเกิร์ตและน้ำผึ้ง หวานเปรี้ยวสดชื่น',
      price: 95,
      stock: 80,
      categoryId: createdCategories['drinks'],
      rating: 4.5,
      reviewCount: 178,
      soldCount: 890,
    },
    // Cookies
    {
      name: 'คุกกี้ช็อกโกแลตชิพ',
      slug: 'chocolate-chip-cookies',
      description: 'คุกกี้กรุบกรอบนอก นุ่มใน เต็มไปด้วยช็อกโกแลตชิพเกรดพรีเมียม (12 ชิ้น)',
      price: 180,
      comparePrice: 220,
      stock: 40,
      categoryId: createdCategories['cookies'],
      isFeatured: true,
      rating: 4.9,
      reviewCount: 267,
      soldCount: 1650,
    },
    {
      name: 'คุกกี้เนยสดวานิลลา',
      slug: 'vanilla-butter-cookies',
      description: 'คุกกี้เนยเนื้อละเอียดหอมกลิ่นวานิลลา ร่อนแป้งถึง 3 ครั้ง (16 ชิ้น)',
      price: 160,
      stock: 35,
      categoryId: createdCategories['cookies'],
      rating: 4.7,
      reviewCount: 134,
      soldCount: 780,
    },
    // Croissants
    {
      name: 'ครัวซองต์เนยสด',
      slug: 'butter-croissant',
      description: 'ครัวซองต์เนยแท้นำเข้าจากฝรั่งเศส กรอบนอก นุ่มใน 36 ชั้น อบสดทุกเช้า',
      price: 85,
      comparePrice: 100,
      stock: 25,
      categoryId: createdCategories['croissant'],
      isFeatured: true,
      rating: 4.8,
      reviewCount: 198,
      soldCount: 1100,
    },
    {
      name: 'ครัวซองต์ไส้ช็อกโกแลต',
      slug: 'chocolate-croissant',
      description: 'ครัวซองต์เนยสดไส้ช็อกโกแลตเบลเยียมแท้ หอม อร่อย คุ้มค่า',
      price: 95,
      stock: 20,
      categoryId: createdCategories['croissant'],
      rating: 4.7,
      reviewCount: 156,
      soldCount: 870,
    },
    // Donuts
    {
      name: 'โดนัทช็อกโกแลตสปริงเกิล',
      slug: 'chocolate-sprinkle-donut',
      description: 'โดนัทเนื้อนุ่มเคลือบช็อกโกแลตเข้มข้น โรยสปริงเกิลหลากสีสดใส',
      price: 65,
      stock: 45,
      categoryId: createdCategories['donut'],
      isFeatured: true,
      rating: 4.6,
      reviewCount: 312,
      soldCount: 2200,
    },
    {
      name: 'โดนัทสตรอเบอร์รี่กลาซ',
      slug: 'strawberry-glazed-donut',
      description: 'โดนัทเนื้อนุ่มเคลือบน้ำตาลสตรอเบอร์รี่สีชมพูสวยงาม หวานหอม',
      price: 65,
      stock: 40,
      categoryId: createdCategories['donut'],
      rating: 4.5,
      reviewCount: 234,
      soldCount: 1800,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...product,
        price: product.price,
        comparePrice: product.comparePrice || null,
      } as any,
    });
    console.log('✅ Product:', product.name);
  }

  // ============================================================
  // 5. Create Coupons
  // ============================================================
  await prisma.coupon.upsert({
    where: { code: 'SWEET10' },
    update: {},
    create: {
      code: 'SWEET10',
      description: 'ส่วนลด 10% สำหรับสมาชิกใหม่',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderAmount: 200,
      maxDiscount: 100,
      usageLimit: 1000,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: 'SAVE50' },
    update: {},
    create: {
      code: 'SAVE50',
      description: 'ส่วนลด 50 บาท สำหรับออเดอร์ 300 บาทขึ้นไป',
      discountType: 'FIXED',
      discountValue: 50,
      minOrderAmount: 300,
      usageLimit: 500,
      isActive: true,
    },
  });
  console.log('✅ Coupons created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('👤 Admin: admin@sweetshop.com / Admin@123456');
  console.log('👤 User:  user@example.com / User@123456');
}

main()
  .catch(e => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
