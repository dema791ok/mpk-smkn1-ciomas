import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, ClipboardList, Inbox, LayoutDashboard, Loader2, LogOut, Mail, Menu, MessageSquare, RefreshCw, RefreshCcw, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { hapusAspirasi, listAspirasi, listPengurus, listProker, subscribeAspirasi } from '../lib/api'
import { isSupabaseConfigured } from '../supabaseClient'
import { waktuRelatif } from '../lib/format'
import ThemeToggle from './ThemeToggle'
import TabelAspirasi from './admin/TabelAspirasi'
import DetailAspirasiModal from './admin/DetailAspirasiModal'
import ManajemenProker from './admin/ManajemenProker'
import ManajemenPengurus from './admin/ManajemenPengurus'

const MENU = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'aspirasi', label: 'Kelola Aspirasi', icon: Inbox },
  { id: 'proker', label: 'Program Kerja', icon: ClipboardList },
  { id: 'pengurus', label: 'Keanggotaan', icon: Users },
]

const JUDUL_HALAMAN = {
  dashboard: 'Ikhtisar & Tata Kelola Aspirasi',
  aspirasi: 'Kelola Aspirasi Siswa',
  proker: 'Program Kerja MPK',
  pengurus: 'Manajemen Keanggotaan MPK',
}

export default function DashboardAdmin() {
  const { user, logout } = useAuth()
  const [aspirasi, setAspirasi] = useState([])
  const [proker, setProker] = useState([])
  const [pengurus, setPengurus] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detailId, setDetailId] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeMenu, setActiveMenu] = useState('dashboard')

  const muatAspirasi = useCallback(async () => {
    try {
      setAspirasi(await listAspirasi())
      setError('')
    } catch (e) {
      setError(e.message || 'Gagal memuat data aspirasi.')
    }
  }, [])
  const muatProker = useCallback(async () => {
    try {
      setProker(await listProker())
    } catch (e) {
      setError(e.message || 'Gagal memuat program kerja.')
    }
  }, [])
  const muatPengurus = useCallback(async () => {
    try {
      setPengurus(await listPengurus())
    } catch (e) {
      setError(e.message || 'Gagal memuat data anggota.')
    }
  }, [])

  useEffect(() => {
    Promise.all([muatAspirasi(), muatProker(), muatPengurus()]).finally(() => setLoading(false))
    // Real-time: setiap ada perubahan tabel aspirasi, muat ulang data.
    const unsub = subscribeAspirasi(muatAspirasi)
    return unsub
  }, [muatAspirasi, muatProker, muatPengurus])

  const stat = useMemo(() => {
    const total = aspirasi.length
    const pending = aspirasi.filter((a) => a.status === 'Pending').length
    const diproses = aspirasi.filter((a) => a.status === 'Diproses').length
    const selesai = aspirasi.filter((a) => a.status === 'Selesai').length
    const minggu = aspirasi.filter((a) => Date.now() - new Date(a.created_at).getTime() < 7 * 86400000).length
    return { total, pending, diproses, selesai, minggu, rate: total ? Math.round((selesai / total) * 100) : 0 }
  }, [aspirasi])

  const aktivitas = useMemo(
    () => [...aspirasi].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, 5),
    [aspirasi],
  )

  // Detail diambil dari data terbaru agar ikut ter-update secara real-time.
  const detail = aspirasi.find((a) => a.id === detailId) || null

  const ke = (id) => {
    setActiveMenu(id)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hapus = async (item) => {
    if (!window.confirm(`Yakin ingin menghapus aspirasi ${item.ticket_id}? Tindakan ini tidak dapat dibatalkan.`)) return
    setError('')
    try {
      await hapusAspirasi(item.id)
      setAspirasi((current) => current.filter((row) => row.id !== item.id))
      if (detailId === item.id) setDetailId(null)
    } catch (e) {
      setError(e.message || `Gagal menghapus aspirasi ${item.ticket_id}.`)
    }
  }

  const cards = [
    { label: 'Total Aspirasi Masuk', nilai: stat.total, note: `↑ +${stat.minggu} dari minggu lalu`, warna: 'bg-violet-600', tint: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300', icon: Inbox },
    { label: 'Belum Dibaca / Baru', nilai: stat.pending, note: stat.pending ? 'Perlu ditindaklanjuti segera' : 'Semua sudah ditangani', warna: 'bg-blue-600', tint: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300', icon: Mail },
    { label: 'Sedang Diproses', nilai: stat.diproses, note: 'Dalam tahap kajian', warna: 'bg-emerald-500', tint: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', icon: RefreshCcw },
    { label: 'Aspirasi Selesai', nilai: stat.selesai, note: `${stat.rate}% mencapai target`, warna: 'bg-amber-500', tint: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', icon: CheckCircle2 },
  ]

  const Sidebar = (
    <div className="relative flex h-full flex-col overflow-hidden bg-[linear-gradient(160deg,#30206f_0%,#251958_58%,#21164d_100%)] text-white">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] w-full" viewBox="0 0 256 300" preserveAspectRatio="none">
        <path d="M0 42C42 58 54 93 86 119c32 27 60 39 91 22 29-16 46-48 79-43v202H0Z" fill="#49309a" fillOpacity=".42" />
        <path d="M0 194c38-10 63-8 94 18 29 24 55 42 86 28 30-13 43-42 76-42v59c-38 4-57 22-83 43H0Z" fill="#5a3bb4" fillOpacity=".35" />
        <path d="M0 267c39-3 62 8 88 20 30 14 49 17 74 5 31-15 54-39 94-41v49H0Z" fill="#342274" fillOpacity=".52" />
      </svg>
      <div className="relative z-10 flex items-center gap-2.5 border-b border-white/10 px-3.5 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-lg shadow-slate-950/15 ring-1 ring-white/50">
          <img src="/logo-mpk.jpg" alt="Logo MPK" className="h-full w-full rounded-full object-cover" />
        </div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-extrabold tracking-tight">MPK Panel</p>
          <p className="mt-1 truncate text-[9px] font-semibold uppercase tracking-[0.12em] text-white/70">SMKN 1 Ciomas</p>
        </div>
      </div>
      <nav aria-label="Navigasi admin" className="relative z-10 mt-5 grid gap-1 px-2.5">
        <p className="mb-1 px-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white/45">Menu Utama</p>
        {MENU.map(({ id, label, icon: Icon }) => {
          const aktif = activeMenu === id
          return (
            <button
              key={id}
              onClick={() => ke(id)}
              aria-current={aktif ? 'page' : undefined}
              className={`group relative flex items-center gap-2.5 rounded-xl border px-2.5 py-2.5 text-left text-xs font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                aktif
                  ? 'border-white/20 bg-white/15 text-white shadow-lg shadow-indigo-950/10'
                  : 'border-transparent text-white/75 hover:border-white/10 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {aktif && <span aria-hidden="true" className="absolute -left-2.5 h-5 w-1 rounded-r-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" />}
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${aktif ? 'bg-white/15 text-white' : 'text-white/75 group-hover:bg-white/10 group-hover:text-white'}`}>
                <Icon size={15} strokeWidth={2} />
              </span>
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </nav>
      <div className="relative z-10 mt-auto border-t border-white/10 bg-slate-950/10 p-2.5">
        <button onClick={logout} className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-xs font-semibold text-white/75 transition hover:bg-rose-400/10 hover:text-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80">
          <LogOut size={15} /> <span>Keluar</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="admin-shell min-h-screen">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-44 lg:block">{Sidebar}</aside>

      {/* Sidebar mobile (drawer) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/60" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%]">{Sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-44">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-violet-100 bg-white/90 px-4 py-2.5 backdrop-blur sm:px-6 lg:hidden dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-2">
            <button onClick={() => setMenuOpen(true)} className="rounded-xl p-2 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800" aria-label="Buka menu">
              <Menu size={20} />
            </button>
            <span className="hidden items-center gap-2 text-xs font-bold text-emerald-600 sm:flex dark:text-emerald-400">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
              {isSupabaseConfigured ? 'ONLINE · REALTIME' : 'MODE DEMO'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { muatAspirasi(); muatProker(); muatPengurus() }} className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Muat ulang data" title="Muat ulang">
              <RefreshCw size={17} />
            </button>
            <ThemeToggle className="text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" />
            <div className="ml-1 hidden text-right leading-tight sm:block">
              <p className="text-sm font-bold text-slate-900 dark:text-white">Presidium MPK</p>
              <p className="max-w-[12rem] truncate text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button onClick={logout} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white lg:hidden" aria-label="Keluar"><LogOut size={16} /></button>
          </div>
        </header>

        <main className="mx-auto grid max-w-7xl gap-4 px-4 py-4 sm:px-6 lg:px-5">
          <div id="dashboard" className="relative isolate overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-r from-violet-100 to-indigo-100 px-5 py-5 shadow-sm sm:px-6 dark:border-slate-800 dark:from-slate-900 dark:to-indigo-950">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-cover bg-right opacity-45 dark:opacity-30"
              style={{ backgroundImage: "url('/latar-gerbang-smkn1-ciomas.png')" }}
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-violet-50 via-violet-50/90 to-violet-100/20 dark:from-slate-900 dark:via-slate-900/85 dark:to-slate-900/20" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-violet-700 dark:text-violet-300">Admin Panel · {MENU.find(({ id }) => id === activeMenu)?.label}</p>
                <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">{JUDUL_HALAMAN[activeMenu]}</h1>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">Pondok Sidang Parlemen · SMKN 1 Ciomas</p>
                <span className="mt-2 block h-1 w-8 rounded-full bg-violet-600" />
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700 shadow-sm dark:bg-slate-900/70 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {isSupabaseConfigured ? 'ONLINE · REALTIME' : 'MODE DEMO'}
                </span>
                <button onClick={() => { muatAspirasi(); muatProker(); muatPengurus() }} className="rounded-lg bg-white/75 p-2 text-slate-600 shadow-sm hover:bg-white dark:bg-slate-900/70 dark:text-slate-300" aria-label="Muat ulang data" title="Muat ulang">
                  <RefreshCw size={15} />
                </button>
                <ThemeToggle className="bg-white/75 text-slate-600 shadow-sm hover:bg-white dark:bg-slate-900/70 dark:text-slate-300" />
              </div>
            </div>
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{error}</p>}

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-violet-600" /></div>
          ) : (
            <>
              {activeMenu === 'dashboard' && (
                <>
                  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {cards.map(({ label, nilai, note, warna, tint, icon: Icon }) => (
                      <div key={label} className="card relative overflow-hidden rounded-2xl border-0 p-3.5 shadow-[0_5px_18px_rgba(54,39,112,0.08)] sm:p-4">
                        <span className={`absolute -bottom-7 -right-7 h-20 w-20 rounded-full opacity-10 ${warna}`} />
                        <div className="flex items-start gap-2.5">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${warna}`}><Icon size={17} /></span>
                          <p className="pt-0.5 text-[9px] font-extrabold uppercase leading-snug text-slate-500 sm:text-[10px] dark:text-slate-400">{label}</p>
                        </div>
                        <p className="mt-1 text-2xl font-extrabold leading-none text-slate-900 sm:text-3xl dark:text-white">{nilai}</p>
                        <p className={`mt-2 inline-flex items-center rounded-full px-2 py-1 text-[9px] font-bold ${tint}`}>{note}</p>
                      </div>
                    ))}
                  </div>

                  <aside className="card rounded-2xl border-0 p-4 shadow-[0_5px_18px_rgba(54,39,112,0.08)] sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Aktivitas Terkini</h2>
                      <button onClick={() => ke('aspirasi')} className="inline-flex items-center gap-1 rounded-full border border-violet-200 px-2.5 py-1 text-[10px] font-bold text-violet-700 transition hover:bg-violet-50 dark:border-violet-800 dark:text-violet-300 dark:hover:bg-violet-500/10">
                        Lihat Semua <ArrowRight size={12} />
                      </button>
                    </div>
                    <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
                      {aktivitas.map((a) => (
                        <li key={a.id} className="flex min-w-0 items-center gap-2.5 border-b border-slate-100 py-2 dark:border-slate-800">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300"><MessageSquare size={14} /></span>
                          <button onClick={() => setDetailId(a.id)} className="min-w-0 flex-1 text-left">
                            <p className="truncate text-[11px] font-extrabold text-slate-900 dark:text-white">{a.ticket_id} · {a.status}</p>
                            <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">{waktuRelatif(a.updated_at)}</p>
                          </button>
                          <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${a.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : a.status === 'Diproses' ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
                            {a.status}
                          </span>
                        </li>
                      ))}
                      {aktivitas.length === 0 && <li className="py-4 text-xs text-slate-500 sm:col-span-2">Belum ada aktivitas.</li>}
                    </ul>
                  </aside>
                </>
              )}

              {activeMenu === 'aspirasi' && (
                <TabelAspirasi data={aspirasi} onOpen={(r) => setDetailId(r.id)} onDelete={hapus} />
              )}
              {activeMenu === 'proker' && (
                <ManajemenProker proker={proker} onChanged={muatProker} />
              )}
              {activeMenu === 'pengurus' && (
                <ManajemenPengurus pengurus={pengurus} onChanged={muatPengurus} />
              )}
            </>
          )}
        </main>
      </div>

      <DetailAspirasiModal item={detail} onClose={() => setDetailId(null)} />
    </div>
  )
}
