import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Jika env belum diisi, aplikasi otomatis memakai MODE DEMO (localStorage).
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null

// Satu-satunya akun yang boleh mengakses /admin.
export const ADMIN_EMAIL = 'mpksmknciomas@gmail.com'
