# 🍰 โปรเจกต์ร้านขนมหวาน (Sweet Shop Full-Stack Project)

โปรเจกต์นี้เป็นระบบร้านขนมหวานแบบ Full-Stack ที่พัฒนาด้วยเทคโนโลยีสมัยใหม่ แบ่งการทำงานออกเป็น 2 ส่วนหลัก ได้แก่ **Frontend** ที่พัฒนาด้วย Next.js และ **Backend** ที่พัฒนาด้วย Express.js เพื่อรองรับการจัดการข้อมูลและการให้บริการผ่าน REST API

---

# 🛠 เทคโนโลยีที่ใช้ (Tech Stack)

## Frontend

- Next.js (App Router)
- TypeScript
- Tailwind CSS v4
- Shadcn/ui (ชุดคอมโพเนนต์ UI)
- React Hook Form
- Zod (Validation)
- Axios
- TanStack Query
- Framer Motion (Animation)

## Backend

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- MySQL
- JWT Authentication
- bcrypt (เข้ารหัสรหัสผ่าน)
- Multer (อัปโหลดไฟล์)
- Express Validator
- Helmet
- CORS
- Morgan

---

# 📁 โครงสร้างโปรเจกต์

```
/frontend   เว็บไซต์ที่ผู้ใช้งานใช้งานผ่านเว็บเบราว์เซอร์
/backend    ระบบ REST API และฐานข้อมูล
```

---

# ✨ ฟีเจอร์ของระบบ

## 👤 ฟีเจอร์สำหรับผู้ใช้งาน

- สมัครสมาชิก
- เข้าสู่ระบบด้วย JWT Authentication
- แก้ไขข้อมูลส่วนตัว
- อัปโหลดรูปโปรไฟล์
- ดูรายการสินค้า
- ค้นหาสินค้า
- กรองสินค้าตามหมวดหมู่
- เพิ่มสินค้าเข้าตะกร้า
- แก้ไขจำนวนสินค้าในตะกร้า
- ลบสินค้าออกจากตะกร้า
- ระบบสั่งซื้อสินค้า (Checkout)
- รองรับการชำระเงินหลายรูปแบบ
- ดูประวัติการสั่งซื้อ
- ติดตามสถานะคำสั่งซื้อ

---

## 👨‍💼 ฟีเจอร์สำหรับผู้ดูแลระบบ (Admin)

- Dashboard แสดงภาพรวมของยอดขาย
- แสดงสถิติการใช้งาน
- จัดการสินค้า
  - เพิ่มสินค้า
  - แก้ไขสินค้า
  - ลบสินค้า
  - ดูรายการสินค้า

- จัดการคำสั่งซื้อ
- อัปเดตสถานะคำสั่งซื้อ
- จัดการหมวดหมู่สินค้า
- จัดการข้อมูลผู้ใช้งาน

---

# 📋 สิ่งที่ต้องติดตั้งก่อนใช้งาน

- Node.js เวอร์ชัน 18 ขึ้นไป
- MySQL Server

---

# 🚀 วิธีติดตั้งและใช้งาน

## 1. ติดตั้งฝั่ง Backend

เข้าไปยังโฟลเดอร์ Backend

```bash
cd backend
```

ติดตั้งแพ็กเกจที่จำเป็น

```bash
npm install
```

สร้างไฟล์ `.env`

```env
PORT=5000
DATABASE_URL="mysql://root:@localhost:3306/sweet_shop"
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

สร้างโครงสร้างฐานข้อมูล

```bash
npx prisma db push --schema=src/prisma/schema.prisma
```

เพิ่มข้อมูลตัวอย่างลงฐานข้อมูล

```bash
npm run prisma:seed
```

เริ่มต้นเซิร์ฟเวอร์ Backend

```bash
npm run dev
```

ระบบ Backend จะทำงานที่

```
http://localhost:5000/api
```

---

## 2. ติดตั้งฝั่ง Frontend

เปิด Terminal ใหม่

เข้าไปยังโฟลเดอร์ Frontend

```bash
cd frontend
```

ติดตั้งแพ็กเกจ

```bash
npm install
```

เริ่มต้นเซิร์ฟเวอร์

```bash
npm run dev
```

เว็บไซต์จะเปิดใช้งานที่

```
http://localhost:3000
```

---

# 🔑 บัญชีผู้ดูแลระบบเริ่มต้น (Admin)

สามารถเข้าสู่ระบบด้วยบัญชีตัวอย่างที่ถูกสร้างจาก Seed ได้

**อีเมล**

```
admin@sweetshop.com
```

**รหัสผ่าน**

```
Admin@123456
```

---

# 📄 ใบอนุญาต (License)

โปรเจกต์นี้เผยแพร่ภายใต้สัญญาอนุญาต **MIT License**
