import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://nwatgkhuvfatsorrldrm.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_gHIXug72QZyXkV-bQpqQpQ_qhZEciRR'

// إنشاء عميل واحد مشترك لجميع أنحاء التطبيق (Singleton)
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
  },
})