import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured, ADMIN_EMAIL } from '../supabaseClient'

/**
 * Autentikasi admin.
 * - Supabase terkonfigurasi: pakai Supabase Auth (signInWithPassword). Buat user
 *   mpksmknciomas@gmail.com di Supabase > Authentication > Users. Keamanan sesungguhnya
 *   ada di RLS (lihat supabase/schema.sql -> is_admin()).
 * - Mode demo: simulasi di browser memakai kredensial di bawah. Ini HANYA untuk uji UI;
 *   kata sandi ada di kode frontend sehingga TIDAK aman untuk produksi.
 */
const DEMO_PASSWORD = '9 naga skanic'
const DEMO_SESSION_KEY = 'mpk_demo_session'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

const onlyAdmin = (u) => (u?.email?.toLowerCase() === ADMIN_EMAIL ? u : null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data }) => {
        setUser(onlyAdmin(data.session?.user))
        setLoading(false)
      })
      const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
        setUser(onlyAdmin(session?.user))
      })
      return () => sub.subscription.unsubscribe()
    }
    try {
      const raw = sessionStorage.getItem(DEMO_SESSION_KEY)
      if (raw) setUser(onlyAdmin(JSON.parse(raw)))
    } catch {
      /* abaikan */
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email, password) => {
    const mail = email.trim().toLowerCase()
    const gagal = new Error('Email atau kata sandi salah.')
    if (mail !== ADMIN_EMAIL) throw gagal

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: mail, password })
      if (error || !onlyAdmin(data.user)) {
        await supabase.auth.signOut()
        throw gagal
      }
      setUser(data.user)
      return
    }
    if (password !== DEMO_PASSWORD) throw gagal
    const u = { email: mail }
    try {
      sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(u))
    } catch {
      /* abaikan */
    }
    setUser(u)
  }, [])

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut()
    try {
      sessionStorage.removeItem(DEMO_SESSION_KEY)
    } catch {
      /* abaikan */
    }
    setUser(null)
  }, [])

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
}
