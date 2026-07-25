# منصة PhysX - دليل النشر الدائم

## الرابط الدائم المطلوب
**النطاق**: `wikiphysx.com`

## خطوات الحصول على النطاق والنشر الدائم

### 1. شراء النطاق
1. اذهب إلى موقع تسجيل النطاقات مثل:
   - Namecheap: https://www.namecheap.com
   - GoDaddy: https://www.godaddy.com
   - Google Domains: https://domains.google.com

2. ابحث عن `wikiphysx.com` وتأكد من توفره
3. أتمم عملية الشراء (سعر تقريبي: $10-15 سنويًا)

### 2. نشر على Vercel (الخيار الأول والأسهل)
1. اذهب إلى https://vercel.com وأنشئ حساب مجاني
2. ربط حساب GitHub الخاص بك
3. Import المشروع من GitHub أو من الملفات المحلية
4. في الإعدادات، أضف النطاق المخصص `wikiphysx.com`
5. اتبع التعليمات لربط DNS

### 3. خوادم DNS (بعد شراء النطاق)
بعد شراء `wikiphysx.com`، عدّل سجلات DNS في مسجل النطاق:

**إذا كنت تستخدم Vercel:**
```
CNAME: www -> cname.vercel-dns.com
A Record: @ -> IP خاص بـ Vercel (سيوفره Vercel)
```

**إذا كنت تستخدم Netlify:**
```
CNAME: www -> netlify.com
A Record: @ -> IP خاص بـ Netlify
```

### 4. بدائل مجانية (إذا كنت تريد اختبار أولًا)
- **Vercel**: مجاني للمشاريع الثابتة والديناميكية
- **Netlify**: مجاني مع ميزات متقدمة
- **Railway**: $5/شهر للخطة الأساسية
- **Render**: مجاني مع قيود

### 5. خطوات النشر على Vercel تفصيلًا

#### أ) إنشاء Repository على GitHub
```bash
cd physics-platform
git init
git add .
git commit -m "Initial commit: PhysX Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/physics-platform.git
git push -u origin main
```

#### ب) ربط مع Vercel
1. اذهب إلى https://vercel.com/import
2. اختر "Import Git Repository"
3. اختر المشروع من GitHub
4. في الإعدادات:
   - Root Directory: `.` (المجلد الجذر)
   - Build Command: `npm run build` (مضبوط بالفعل)
   - Output Directory: `.next` (مضبوط بالفعل)

#### ج) ربط النطاق المخصص
1. في لوحة تحكم Vercel، اذهب إلى Settings → Domains
2. أضف `wikiphysx.com`
3. انسخ سجلات DNS المعطاة
4. الصق في مسجل النطاق (Namecheap/GoDaddy)
5. انتظر 24-48 ساعة للتصديق

## متغيرات البيئة المهمة

أضف هذه المتغيرات في Vercel:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

## المميزات المتضمنة
✅ لوحة تحكم تفاعلية
✅ مختبر فيزياء متقدم
✅ مساعد ذكي مدعوم بـ Gemini
✅ مكتبة رسوم بيانية تفاعلية
✅ نظام تحميل/تنزيل ملفات
✅ نظام تسجيل دخول وموافقة مدير
✅ اختبارات تفاعلية

## الدعم التقني
للمساعدة في النشر، تواصل مع:
- Vercel Support: https://vercel.com/support
- معك AI Assistant الخاص بك في المنصة!
