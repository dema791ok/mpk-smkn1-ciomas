import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, ClipboardCheck, Eye, FileSearch, Handshake, MessageSquareHeart, Send, ShieldCheck, Users } from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import FormAspirasi from './FormAspirasi'
import CekAspirasi from './CekAspirasi'
import StatusBadge from './StatusBadge'
import { listPengurus, listProker, statistikPublik } from '../lib/api'
import { tanggal } from '../lib/format'
import { KELAS_TERWAKILI, MISI, PERIODE, VISI } from '../data/konten'
import { KOMISI } from '../lib/konstanta'

/* ------------------------------- HERO ------------------------------- */
function Hero({ stat, jumlahProker }) {
  const ditindak = (stat?.diproses ?? 0) + (stat?.selesai ?? 0)
  const stats = [
    { icon: ClipboardCheck, nilai: ditindak, label: 'Aspirasi Ditindaklanjuti', desc: 'Disuarakan dan dievaluasi bersama pihak sekolah.' },
    { icon: FileSearch, nilai: jumlahProker, label: 'Proker Berjalan & Dievaluasi', desc: 'Dikawal agar selaras dengan kebutuhan siswa.' },
    { icon: Users, nilai: KELAS_TERWAKILI, label: 'Kelas Terwakili Penuh', desc: 'Perwakilan resmi dari seluruh jurusan dan rombel.' },
  ]
  return (
    <section id="beranda" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/20" />
      <div className="pointer-events-none absolute -left-24 top-40 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl dark:bg-blue-600/20" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
            <ShieldCheck size={14} /> Majelis Perwakilan Kelas · Periode {PERIODE}
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            Wadah Suara, Penyalur Aspirasi & <span className="text-gradient">Penggerak Sinergi</span> Siswa SMKN 1 Ciomas
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Menjalankan fungsi legislatif, evaluasi program kerja OSIS, dan pembaruan aspirasi konstruktif antara seluruh siswa lintas jurusan dengan pimpinan sekolah demi kemajuan dan kebanggaan SMKN 1 Ciomas.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#aspirasi" className="btn-primary px-6 py-3"><Send size={16} /> Sampaikan Aspirasi</a>
            <a href="#cek" className="btn-ghost px-6 py-3"><FileSearch size={16} /> Lacak Status Laporan</a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="bg-brand-v relative rounded-[2rem] p-6 shadow-2xl shadow-violet-500/30 sm:p-8">
            <div className="grid grid-cols-3 items-center gap-3 rounded-2xl bg-white p-4 sm:gap-5 sm:p-6">
              <img src="/logo-mpk.jpg" alt="Logo MPK SMKN 1 Ciomas" className="h-24 w-full object-contain sm:h-32" />
              <img src="/logo-sekolah.jpg" alt="Logo SMKN 1 Ciomas" className="h-24 w-full object-contain sm:h-32" />
              <img src="/logo-osis.png" alt="Logo OSIS SMKN 1 Ciomas" className="h-24 w-full object-contain sm:h-32" />
            </div>
            <p className="mt-5 text-center text-sm font-semibold text-white/90">Parlemen siswa yang berintegritas & aspiratif</p>
          </div>
          <div className="relative z-10 -mt-5 ml-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-slate-800">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <MessageSquareHeart size={20} />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-none text-slate-900 dark:text-white">{stat?.total ?? 0}</p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Aspirasi diterima</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-4 px-4 pb-6 sm:px-6 md:grid-cols-3">
        {stats.map(({ icon: Icon, nilai, label, desc }) => (
          <div key={label} className="card flex items-start gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <Icon size={22} />
            </span>
            <div>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{nilai}</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{label}</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------------------------- VISI & MISI ---------------------------- */
const MISI_ICON = [FileSearch, Eye, Handshake, Users]

function VisiMisi() {
  return (
    <section id="visi" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <span className="eyebrow">Landasan Perjuangan</span>
        <h2 className="section-title">Visi & Misi MPK SMKN 1 Ciomas</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500 dark:text-slate-400">
          Komitmen kami menjadi jalur parlemen siswa yang kredibel, terbuka, dan berpihak pada kebutuhan siswa vokasi.
        </p>
        <div className="mt-10 grid gap-5 lg:grid-cols-5">
          <div className="bg-brand-v rounded-3xl p-7 text-white shadow-xl shadow-violet-500/20 lg:col-span-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest">Visi Utama</span>
            <p className="mt-5 text-lg font-semibold leading-relaxed sm:text-xl">“{VISI}”</p>
            <p className="mt-6 text-xs font-semibold text-white/70">Parlemen Siswa · {PERIODE}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
            {MISI.map((m, i) => {
              const Icon = MISI_ICON[i % MISI_ICON.length]
              return (
                <div key={m.judul} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-3 font-bold text-slate-900 dark:text-white">{m.judul}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{m.teks}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------- PROGRAM KERJA --------------------------- */
function ProgramKerja({ proker, loading }) {
  const [tab, setTab] = useState('Semua')
  const tampil = useMemo(() => (tab === 'Semua' ? proker : proker.filter((p) => p.komisi === tab)), [proker, tab])

  return (
    <section id="proker" className="bg-slate-50/55 px-4 py-16 backdrop-blur-[2px] sm:px-6 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl">
        <span className="eyebrow">Agenda Parlemen</span>
        <h2 className="section-title">Program Kerja Unggulan</h2>

        <div className="mt-6 flex justify-center">
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-white/75 p-1 shadow-sm ring-1 ring-slate-200/80 backdrop-blur-sm dark:bg-slate-900 dark:ring-slate-800">
            {['Semua', ...KOMISI].map((k) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  tab === k ? 'bg-brand text-white shadow' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="card h-44 animate-pulse bg-white/75 backdrop-blur-sm dark:bg-slate-900" />)}
          </div>
        ) : tampil.length === 0 ? (
          <p className="mt-10 text-center text-sm text-slate-500">Belum ada program kerja untuk filter ini.</p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tampil.map((p) => (
              <article key={p.id} className="card flex flex-col bg-white/75 p-5 backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/85 hover:shadow-lg dark:bg-slate-900 dark:hover:bg-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-violet-100 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                    {p.komisi}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
                <h3 className="mt-3 font-bold leading-snug text-slate-900 dark:text-white">{p.nama}</h3>
                {p.deskripsi && <p className="mt-1.5 line-clamp-3 text-sm text-slate-500 dark:text-slate-400">{p.deskripsi}</p>}
                <div className="mt-auto pt-4">
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="bg-brand h-full rounded-full" style={{ width: `${p.progress}%` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> {tanggal(p.target_date)}</span>
                    <span>{p.progress}%</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------ PENGURUS ------------------------------ */
function Pengurus({ pengurus, error }) {
  const bph = pengurus.filter((p) => p.divisi === 'BPH')
  const komisi = ['Komisi I', 'Komisi II', 'Komisi III'].map((nama) => {
    const anggota = pengurus.filter((p) => p.divisi === nama)
    return {
      nama,
      ketua: anggota.find((p) => p.jabatan.toLowerCase().startsWith('ketua komisi')) || null,
      anggota: anggota.filter((p) => !p.jabatan.toLowerCase().startsWith('ketua komisi')),
    }
  })
  const ketua = bph.find((p) => p.jabatan.toLowerCase() === 'ketua mpk')
  const wakil = bph.find((p) => p.jabatan.toLowerCase().includes('wakil ketua'))
  const sekretaris = bph.find((p) => p.jabatan.toLowerCase() === 'sekretaris utama')
  const wakilSekretaris = bph.find((p) => p.jabatan.toLowerCase().includes('wakil sekretaris'))
  const bendahara = bph.find((p) => p.jabatan.toLowerCase() === 'bendahara utama')
  const wakilBendahara = bph.find((p) => p.jabatan.toLowerCase().includes('wakil bendahara'))
  const ketuaBph = ketua || bph[0]
  const jajaranBph = [wakil, sekretaris, wakilSekretaris, bendahara, wakilBendahara].filter(Boolean)
  const anggotaBphLain = bph.filter((item) => item.id !== ketuaBph?.id && !jajaranBph.some((pengurus) => pengurus.id === item.id))

  const Anggota = ({ item }) => {
    if (!item) return null
    return (
      <article className="relative z-10 flex w-full max-w-md items-center gap-5 rounded-2xl border border-white/80 bg-white/75 p-5 text-left shadow-lg shadow-slate-900/5 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/75">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-slate-300 bg-white p-0.5 dark:border-slate-600 dark:bg-slate-800">
          {item.foto_url ? (
            <img src={item.foto_url} alt={`Foto ${item.nama}`} className="h-full w-full rounded-full object-cover" loading="lazy" />
          ) : (
            <span className="flex h-full w-full items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
              {item.nama.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.jabatan}</p>
          <h4 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 dark:text-white">{item.nama}</h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.kelas}</p>
        </div>
      </article>
    )
  }

  return (
    <section id="pengurus" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <span className="eyebrow">Struktur Organisasi</span>
        <h2 className="section-title">Pengurus MPK Periode {PERIODE}</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500 dark:text-slate-400">
          Pimpinan inti dan komisi kerja yang siap mengawal kebutuhan seluruh siswa SMKN 1 Ciomas.
        </p>
        {error ? (
          <p className="mt-8 text-center text-sm text-rose-600 dark:text-rose-300" role="alert">{error}</p>
        ) : pengurus.length === 0 ? (
          <p className="mt-8 text-center text-sm text-slate-500">Data pengurus belum tersedia.</p>
        ) : (
          <div className="mt-10 overflow-x-auto pb-6">
          <div className="mx-auto min-w-[900px] max-w-6xl px-6 py-4">
            <div className="flex flex-col items-center">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-600 dark:text-slate-300">Badan Pengurus Harian</p>
              <Anggota item={ketuaBph} />
            </div>
            <div aria-hidden="true" className="mx-auto h-7 w-px bg-slate-400 dark:bg-slate-500" />

            <div className="relative grid grid-cols-3 gap-8 pt-7 before:absolute before:left-[16.666%] before:right-[16.666%] before:top-0 before:border-t before:border-slate-400 dark:before:border-slate-500">
              {[wakil, sekretaris, bendahara].map((item, index) => (
                <div key={item?.id || `bph-${index}`} className="relative flex justify-center before:absolute before:-top-7 before:h-7 before:border-l before:border-slate-400 dark:before:border-slate-500">
                  <Anggota item={item} />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-8">
              {[null, wakilSekretaris, wakilBendahara].map((item, index) => (
                <div key={item?.id || `bph-deputy-${index}`} className="flex flex-col items-center">
                  {item && (
                    <>
                      <div aria-hidden="true" className="h-7 w-px bg-slate-400 dark:bg-slate-500" />
                      <Anggota item={item} />
                    </>
                  )}
                </div>
              ))}
            </div>

            {anggotaBphLain.length > 0 && (
              <div className="mt-6 grid grid-cols-3 gap-8">
                <div />
                <div className="flex justify-center">
                  <div className="flex w-full flex-col items-center">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Pengurus BPH lainnya</p>
                    {anggotaBphLain.map((item) => <Anggota key={item.id} item={item} />)}
                  </div>
                </div>
                <div />
              </div>
            )}

            <div className="relative mt-8 grid grid-cols-3 gap-8 pt-8 before:absolute before:left-[16.666%] before:right-[16.666%] before:top-0 before:border-t before:border-slate-400 dark:before:border-slate-500">
              {komisi.map((c) => (
                <div key={c.nama} className="relative flex min-w-0 flex-col items-center before:absolute before:-top-8 before:h-8 before:border-l before:border-slate-400 dark:before:border-slate-500">
                  <div className="mb-3 rounded-full border border-slate-300 bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-slate-700 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                    {c.nama}
                  </div>
                  <Anggota item={c.ketua} />
                  {c.anggota.map((member) => (
                    <div key={member.id} className="flex w-full flex-col items-center">
                      <div aria-hidden="true" className="h-6 w-px bg-slate-400 dark:bg-slate-500" />
                      <Anggota item={member} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          </div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------- HALAMAN ------------------------------ */
export default function HalamanPublik() {
  const [proker, setProker] = useState([])
  const [stat, setStat] = useState(null)
  const [pengurus, setPengurus] = useState([])
  const [pengurusError, setPengurusError] = useState('')
  const [loading, setLoading] = useState(true)
  const [introPhase, setIntroPhase] = useState('show')

  useEffect(() => {
    let alive = true
    Promise.allSettled([listProker(), statistikPublik(), listPengurus()]).then(([p, s, m]) => {
      if (!alive) return
      if (p.status === 'fulfilled') setProker(p.value)
      if (s.status === 'fulfilled') setStat(s.value)
      if (m.status === 'fulfilled') setPengurus(m.value)
      else setPengurusError(m.reason?.message || 'Gagal memuat daftar pengurus.')
      setLoading(false)
    })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setIntroPhase('exit'), 2500)
    const removeTimer = window.setTimeout(() => setIntroPhase('hidden'), 3000)
    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(removeTimer)
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

    const targets = document.querySelectorAll('main > section, main > section .card')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.05, rootMargin: '0px 0px -32px 0px' })

    document.documentElement.classList.add('scroll-reveal-ready')
    targets.forEach((target, index) => {
      target.style.setProperty('--scroll-reveal-delay', `${(index % 4) * 75}ms`)
      observer.observe(target)
    })

    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('scroll-reveal-ready')
    }
  }, [])

  return (
    <div className="public-site min-h-screen">
      {introPhase !== 'hidden' && (
        <div
          className={`intro-screen fixed inset-0 z-[100] flex items-center justify-center overflow-hidden px-6 text-white transition-opacity duration-500 ${
            introPhase === 'exit' ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
          role="status"
          aria-live="polite"
          aria-label="Memuat website MPK SMKN 1 Ciomas"
        >
          <div className="intro-glow intro-glow-one" aria-hidden="true" />
          <div className="intro-glow intro-glow-two" aria-hidden="true" />
          <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
            <div className="intro-logo-wrap mb-7 flex h-32 w-32 items-center justify-center rounded-full border border-white/20 bg-white/10 p-3 shadow-2xl shadow-violet-950/50 backdrop-blur">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-white p-3">
                <img src="/logo-mpk.jpg" alt="Logo MPK SMKN 1 Ciomas" className="h-full w-full rounded-full object-contain" />
              </span>
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-200">Selamat Datang</p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">MPK SMKN 1 Ciomas</h1>
            <p className="mt-2 text-sm text-white/65">Wadah suara dan aspirasi siswa</p>
            <div className="intro-progress mt-8 h-1 w-40 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
              <span className="block h-full origin-left rounded-full bg-gradient-to-r from-blue-400 via-violet-400 to-fuchsia-300" />
            </div>
            <span className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Menyiapkan halaman</span>
          </div>
        </div>
      )}
      <Navbar />
      <main>
        <Hero stat={stat} jumlahProker={proker.filter((p) => p.status !== 'Berencana').length} />
        <VisiMisi />
        <ProgramKerja proker={proker} loading={loading} />
        <CekAspirasi />
        <FormAspirasi />
        <Pengurus pengurus={pengurus} error={pengurusError} />
      </main>
      <Footer />
    </div>
  )
}
