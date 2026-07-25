import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = "https://nwatgkhuvfatsorrldrm.supabase.co";
const supabaseAnonKey = "sb_publishable_gHIXug72QZyXkV-bQpqQpQ_qhZEciRR";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function importUsers() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'users.json');
    const fileData = fs.readFileSync(filePath, 'utf8');
    const users = JSON.parse(fileData);

    // تصفية البيانات واختيار الأعمدة المتوافقة فقط لتجنب مشاكل الـ Schema
    const sanitizedUsers = users.map(user => ({
      name: user.name || user.fullNameArabic || 'User',
      email: user.email,
      password: user.password || '123456',
      role: user.role || 'user'
    }));

    console.log(`🚀 جاري رفع ${sanitizedUsers.length} مستخدم إلى Supabase...`);

    const { data, error } = await supabase
      .from('users')
      .insert(sanitizedUsers);

    if (error) {
      console.error('❌ خطأ أثناء الرفع:', error.message);
    } else {
      console.log('✅ تم رفع البيانات بنجاح!', data);
    }
  } catch (err) {
    console.error('❌ حدث خطأ غير متوقع:', err.message);
  }
}

importUsers();