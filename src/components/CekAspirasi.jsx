import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Clock, Loader2, MessageSquare, Search } from 'lucide-react'
import { cekAspirasi } from '../lib/api'
import { tanggalJam } from '../lib/format'
import StatusBadge from './StatusBadge'

const STEPS = [
  { key: 'Pending', label: 'Diterima', desc: 'Aspirasi masuk ke sistem' },
  { key: 'Diproses', label: 'Diproses', desc: 'Sedang ditindaklanjuti MPK' },
  { key: 'Selesai', label: 'Selesai', desc: 'Telah dituntaskan' },
]

export default function CekAspirasi() {
  const [ticket, setTicket] = useState('')
  const [hasil, setHasil] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const cari = async (kode) => {
    const t = (kode ?? ticket).trim()
    if (!t) return setError('Masukkan ID tiket terlebih dahulu.')
    setLoading(true)
    setError('')
    setHasil(null)
    try {
      const r = await cekAspirasi(t)
      if (!r) setError(`Tiket "${t.toUpperCase()}" tidak ditemukan. Periksa kembali ID Anda.`)
      else setHasil(r)
    } catch {
      setError('Gagal memeriksa tiket. Coba lagi beberapa saat.')
    } finally {
      setLoading(false)
    }
  }

  // Dipicu dari FormAspirasi setelah berhasil mengirim.
  useEffect(() => {
    const onCek = (e) => {
      setTicket(e.detail)
      cari(e.detail)
    }
    window.addEventListener('mpk-cek', onCek)
    return () => window.removeEventListener('mpk-cek', onCek)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const stepIndex = hasil ? STEPS.findIndex((s) => s.key === hasil.status) : -1

  return (
    <section id="cek" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="card overflow-hidden p-5 shadow-xl shadow-violet-500/5 sm:p-8">
          <span className="eyebrow">Transparansi Pengaduan</span>
          <h2 className="section-title">Lacak Status Tiket Aspirasi</h2>
          <p className="mx-auto mt-2 max-w-md text-center text-sm text-slate-500 dark:text-slate-400">
            Masukkan ID tiket yang Anda terima saat mengirim aspirasi, mis. <b>ASP-101</b>.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              cari()
            }}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={ticket}
                onChange={(e) => setTicket(e.target.value)}
                placeholder="ASP-101"
                className="input pl-10 uppercase"
                aria-label="ID Tiket"
                autoComplete="off"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary sm:w-44">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} Periksa Tiket
            </button>
          </form>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-rose-50 p-3.5 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
              <AlertCircle size={17} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}

          {hasil && (
            <div className="mt-6 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-violet-700 dark:text-violet-300">{hasil.ticket_id}</span>
                  <StatusBadge status={hasil.status} />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {hasil.kategori} · {tanggalJam(hasil.created_at)}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">“{hasil.isi_ringkas}”</p>

              <ol className="mt-6 grid grid-cols-3 gap-2">
                {STEPS.map((s, i) => {
                  const done = i <= stepIndex
                  return (
                    <li key={s.key} className="text-center">
                      <div className="relative flex justify-center">
                        {i > 0 && (
                          <span className={`absolute right-1/2 top-4 h-0.5 w-full ${i <= stepIndex ? 'bg-violet-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                        )}
                        <span
                          className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${
                            done ? 'bg-violet-600 text-white' : 'bg-slate-200 text-slate-400 dark:bg-slate-700'
                          }`}
                        >
                          {done ? <CheckCircle2 size={18} /> : <Clock size={16} />}
                        </span>
                      </div>
                      <p className={`mt-2 text-xs font-bold ${done ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{s.label}</p>
                      <p className="hidden text-[11px] text-slate-500 sm:block dark:text-slate-400">{s.desc}</p>
                    </li>
                  )
                })}
              </ol>

              <div className="mt-6 rounded-xl bg-violet-50 p-4 dark:bg-violet-500/10">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                  <MessageSquare size={14} /> Catatan / Balasan Presidium
                </p>
                {hasil.balasan ? (
                  <>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{hasil.balasan}</p>
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">Dibalas {tanggalJam(hasil.replied_at)}</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">Belum ada balasan dari presidium.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
