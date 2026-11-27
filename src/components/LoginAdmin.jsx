import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../supabaseClient'
import ThemeToggle from './ThemeToggle'

export default function LoginAdmin() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to="/admin" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-brand-v relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4"><ThemeToggle className="text-white hover:bg-white/15" /></div>

      <div className="w-full max-w-md">
        <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
          <ArrowLeft size={16} /> Kembali ke beranda
        </Link>

        <div className="rounded-3xl bg-white p-6 shadow-2xl sm:p-8 dark:bg-slate-900">
          <div className="flex flex-col items-center text-center">
            <img src="/logo-mpk.jpg" alt="Logo MPK" className="h-20 w-20 rounded-full object-contain" />
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">Login Admin</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Khusus presidium MPK SMKN 1 Ciomas</p>
          </div>

          <form onSubmit={submit} className="mt-6 grid gap-4">
            <div>
              <label htmlFor="email" className="label">Email</label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@admin.com" className="input pl-10" />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="label">Kata Sandi</label>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input pl-10 pr-11" />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-600" aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />} Masuk
            </button>
          </form>

          {!isSupabaseConfigured && (
            <p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              <b>Mode demo:</b> Supabase belum dikonfigurasi, login disimulasikan di browser dan data disimpan lokal.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
