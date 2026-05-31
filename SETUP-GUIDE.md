# دليل تثبيت وتشغيل نظام إدارة المشتركين
# Training Course Participants CRM - Setup Guide

## المتطلبات / Prerequisites
- Node.js 18+ 
- PostgreSQL (للإنتاج) أو SQLite (للتطوير)
- Git

---

## الخطوة 1: إنشاء المشروع / Step 1: Create Project

```bash
npx create-next-app@latest crm-training --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd crm-training
```

## الخطوة 2: نسخ الملفات / Step 2: Copy Files

انسخ محتوى الـ ZIP فوق ملفات المشروع:

```bash
# فك الضغط فوق الملفات الموجودة
unzip -o crm-training-complete.zip -d .
```

أو انسخ كل ملف يدوياً - هيكل الملفات في الـ ZIP مطابق لهيكل المشروع.

## الخطوة 3: تثبيت المكتبات / Step 3: Install Dependencies

```bash
npm install
```

هذا سيثبت كل المكتبات المذكورة في package.json تلقائياً.

## الخطوة 4: إعداد قاعدة البيانات / Step 4: Database Setup

### خيار أ: SQLite (التطوير المحلي - أسهل)

الملفات جاهزة لـ SQLite افتراضياً. فقط شغّل:

```bash
npx prisma generate
npx prisma db push
```

### خيار ب: PostgreSQL (الإنتاج)

1. غيّر `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. غيّر `.env`:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/crm_participants"
```

3. أضف `mode: 'insensitive'` في API routes للبحث:
   - في `src/app/api/projects/route.ts`: `{ name: { contains: search, mode: 'insensitive' } }`
   - في `src/app/api/participants/route.ts`: نفس الشيء

4. شغّل PostgreSQL:
```bash
docker-compose up -d
```

5. شغّل:
```bash
npx prisma generate
npx prisma db push
```

## الخطوة 5: تشغيل المشروع / Step 5: Run

```bash
npm run dev
```

افتح: http://localhost:3000

---

## النشر على Vercel / Deploy to Vercel

1. أنشئ قاعدة بيانات PostgreSQL على [Neon](https://neon.tech) (مجاني)
2. غيّر schema.prisma إلى postgresql (كما في الخطوة 4ب)
3. أضف `mode: 'insensitive'` في API routes
4. ارفع إلى GitHub:
```bash
git init && git add . && git commit -m "CRM Training"
git remote add origin https://github.com/USERNAME/crm-training.git
git push -u origin main
```
5. اذهب إلى vercel.com، اختر المشروع، أضف DATABASE_URL، ثم Deploy

---

## ميزات النظام / Features
- ✅ 5 تبويبات: لوحة التحكم، المشتركون، الغرف، المدفوعات، المالية
- ✅ واجهة ثنائية اللغة (عربي/فرنسي) مع RTL
- ✅ عملة الدينار الجزائري (د.ج/DA) مع CCP و BaridiMob
- ✅ إدارة مشاريع متعددة (كل دورة كمشروع منفصل)
- ✅ تصدير واستيراد Excel/CSV
- ✅ تتبع مالي: مداخيل ومصاريف مفصلة
- ✅ جاهز للنشر على Vercel
