import { useState } from 'react'
import { Check, Copy, EyeOff, Loader2, Search, Send } from 'lucide-react'
import { kirimAspirasi } from '../lib/api'
import { JURUSAN, KATEGORI, ROMBEL, TINGKAT } from '../lib/konstanta'

const KOSONG = { nama: '', nis: '', tingkat: 'X', jurusan: 'PPLG', rombel: '1', kategori: '', isi: '', anonim: false, website: '' }
const COOLDOWN_MS = 30_000
const MAKS = 1000

export default function FormAspirasi() {
  const [f, setF] = useState(KOSONG)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tiket, setTiket] = useState('')
  const [copied, setCopied] = useState(false)

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (f.website) return // honeypot untuk bot
    if (!f.anonim && f.nama.trim().length < 2) return setError('Nama lengkap wajib diisi (atau aktifkan mode anonim).')
    if (!f.kategori) return setError('Pilih kategori aspirasi.')
    if (f.isi.trim().length < 10) return setError('Isi aspirasi minimal 10 karakter.')

    try {
      const last = Number(localStorage.getItem('mpk_last_submit') || 0)
      if (Date.now() - last < COOLDOWN_MS) return setError('Mohon tunggu sebentar sebelum mengirim aspirasi lagi.')
    } catch {
      /* abaikan */
    }

    setLoading(true)
    try {
      const id = await kirimAspirasi({
        nama: f.nama.trim(),
        nis: f.nis.trim(),
        kelas: `${f.tingkat} ${f.jurusan} ${f.rombel}`,
        kategori: f.kategori,
        anonim: f.anonim,
        isi: f.isi.trim(),
      })
      try {
        localStorage.setItem('mpk_last_submit', String(Date.now()))
      } catch {
        /* abaikan */
      }
      setTiket(id)
      setF(KOSONG)
    } catch (err) {
      setError(err.message || 'Gagal mengirim aspirasi. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(tiket)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* abaikan */
    }
  }

  const lacak = () => {
    document.getElementById('cek')?.scrollIntoView({ behavior: 'smooth' })
    window.dispatchEvent(new CustomEvent('mpk-cek', { detail: tiket }))
  }

  return (
    <section id="aspirasi" className="bg-slate-50/55 px-4 py-16 backdrop-blur-[2px] sm:px-6 dark:bg-slate-900/40">
      <div className="mx-auto max-w-3xl">
        <span className="eyebrow">Kanal Aspirasi Siswa</span>
        <h2 className="section-title">Sampaikan Aspirasi & Usulan Anda</h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-sm text-slate-500 dark:text-slate-400">
          Suara Anda dikelola secara objektif dan transparan oleh MPK SMKN 1 Ciomas.
        </p>

        <div className="card mt-8 bg-white/75 p-5 shadow-xl shadow-violet-500/5 backdrop-blur-sm sm:p-8">
          {tiket ? (
            <div className="py-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Check size={28} />
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">Aspirasi berhasil dikirim!</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Simpan ID tiket ini untuk memantau progres aspirasi Anda.</p>
              <div className="mx-auto mt-5 flex max-w-xs items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 px-5 py-3 dark:border-violet-500/40 dark:bg-violet-500/10">
                <span className="text-2xl font-extrabold tracking-wide text-violet-700 dark:text-violet-300">{tiket}</span>
                <button onClick={salin} className="rounded-lg p-2 text-violet-700 hover:bg-violet-100 dark:text-violet-300 dark:hover:bg-violet-500/20" aria-label="Salin ID tiket">
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button onClick={lacak} className="btn-primary"><Search size={16} /> Lacak Tiket Ini</button>
                <button onClick={() => setTiket('')} className="btn-ghost">Kirim Aspirasi Lain</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-5" noValidate>
              {/* Honeypot: disembunyikan dari pengguna */}
              <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="nama">Nama Lengkap</label>
                  <input id="nama" className="input" placeholder="Contoh: Muhammad Rizky" value={f.nama} onChange={set('nama')} disabled={f.anonim} />
                </div>
                <div>
                  <label className="label" htmlFor="nis">Nomor Induk Siswa (opsional)</label>
                  <input id="nis" inputMode="numeric" className="input" placeholder="Contoh: 222103142" value={f.nis} onChange={set('nis')} disabled={f.anonim} />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <span className="label">Kelas & Program Keahlian</span>
                  <div className="grid grid-cols-3 gap-2">
                    <select className="input px-2.5" value={f.tingkat} onChange={set('tingkat')} aria-label="Tingkat">
                      {TINGKAT.map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <select className="input px-2.5" value={f.jurusan} onChange={set('jurusan')} aria-label="Jurusan">
                      {JURUSAN.map((j) => <option key={j}>{j}</option>)}
                    </select>
                    <select className="input px-2.5" value={f.rombel} onChange={set('rombel')} aria-label="Rombel">
                      {ROMBEL.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="kategori">Kategori Aspirasi</label>
                  <select id="kategori" className="input" value={f.kategori} onChange={set('kategori')}>
                    <option value="">Pilih kategori...</option>
                    {KATEGORI.map((k) => <option key={k}>{k}</option>)}
                  </select>
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-violet-50/80 p-3.5 dark:bg-violet-500/10">
                <span className="flex items-start gap-3">
                  <EyeOff size={18} className="mt-0.5 shrink-0 text-violet-600 dark:text-violet-300" />
                  <span>
                    <span className="block text-sm font-bold text-slate-900 dark:text-white">Kirim sebagai Anonim</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">Nama & NIS tidak disimpan. Identitas Anda dirahasiakan dari presidium.</span>
                  </span>
                </span>
                <input type="checkbox" role="switch" checked={f.anonim} onChange={(e) => setF((p) => ({ ...p, anonim: e.target.checked }))} className="peer sr-only" />
                <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-violet-600 peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 dark:bg-slate-600" aria-hidden="true" />
              </label>

              <div>
                <div className="flex items-end justify-between">
                  <label className="label" htmlFor="isi">Isi Aspirasi / Pesan Pokok</label>
                  <span className={`mb-1.5 text-[11px] ${f.isi.length > MAKS ? 'text-rose-500' : 'text-slate-400'}`}>{f.isi.length}/{MAKS}</span>
                </div>
                <textarea id="isi" rows={5} maxLength={MAKS} className="input resize-y" placeholder="Tuliskan secara jelas harapan, kritik, saran, atau usulan Anda kepada MPK..." value={f.isi} onChange={set('isi')} />
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{error}</p>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full sm:ml-auto sm:w-auto sm:px-8">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Kirim Aspirasi
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
