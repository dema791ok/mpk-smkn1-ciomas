import { useState } from 'react'
import { Loader2, Pencil, Plus, Save, X } from 'lucide-react'
import StatusBadge from '../StatusBadge'
import { KOMISI, STATUS_PROKER } from '../../lib/konstanta'
import { tanggal } from '../../lib/format'
import { simpanProker } from '../../lib/api'

const KOSONG = { id: null, nama: '', komisi: KOMISI[0], target_date: '', status: STATUS_PROKER[0], progress: 0, deskripsi: '' }

export default function ManajemenProker({ proker, onChanged }) {
  const [f, setF] = useState(KOSONG)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const editing = Boolean(f.id)

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const pilihStatus = (e) => {
    const status = e.target.value
    setF((p) => ({ ...p, status, progress: status === 'Selesai' ? 100 : status === 'Berencana' ? 0 : p.progress }))
  }

  const edit = (p) => {
    setF({ ...p, target_date: p.target_date || '', deskripsi: p.deskripsi || '' })
    document.getElementById('form-proker')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (f.nama.trim().length < 3) return setError('Nama program kerja minimal 3 karakter.')
    setSaving(true)
    setError('')
    try {
      await simpanProker(f)
      setF(KOSONG)
      onChanged()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan program kerja.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section id="proker" className="scroll-mt-24">
      <h2 className="border-l-4 border-violet-600 pl-3 text-xl font-extrabold text-slate-900 dark:text-white">Manajemen Program Kerja MPK</h2>

      <div className="mt-4 grid gap-5 lg:grid-cols-5">
        <form id="form-proker" onSubmit={submit} className="card grid content-start gap-4 p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              {editing ? <Pencil size={16} /> : <Plus size={16} />} {editing ? 'Edit Proker' : 'Tambah Proker'}
            </h3>
            {editing && (
              <button type="button" onClick={() => setF(KOSONG)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700">
                <X size={14} /> Batal edit
              </button>
            )}
          </div>

          <div>
            <label className="label" htmlFor="p-nama">Nama Program Kerja</label>
            <input id="p-nama" className="input" placeholder="Contoh: Sidang Pleno II" value={f.nama} onChange={set('nama')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="p-komisi">Komisi PJ</label>
              <select id="p-komisi" className="input" value={f.komisi} onChange={set('komisi')}>{KOMISI.map((k) => <option key={k}>{k}</option>)}</select>
            </div>
            <div>
              <label className="label" htmlFor="p-target">Target</label>
              <input id="p-target" type="date" className="input" value={f.target_date} onChange={set('target_date')} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="p-status">Status Pelaksanaan</label>
            <select id="p-status" className="input" value={f.status} onChange={pilihStatus}>{STATUS_PROKER.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          <div>
            <label className="label" htmlFor="p-progress">Progres: {f.progress}%</label>
            <input id="p-progress" type="range" min="0" max="100" step="5" value={f.progress} onChange={set('progress')} className="w-full accent-violet-600" />
          </div>
          <div>
            <label className="label" htmlFor="p-desk">Deskripsi & Catatan Evaluasi</label>
            <textarea id="p-desk" rows={3} className="input resize-y" placeholder="Poin target capaian rapat pleno..." value={f.deskripsi} onChange={set('deskripsi')} />
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{error}</p>}

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Simpan Program Kerja
          </button>
        </form>

        <div className="card p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white">Daftar Program Kerja</h3>
            <span className="text-xs font-bold text-violet-600 dark:text-violet-300">{proker.filter((p) => p.status === 'Sedang Berjalan').length} dari {proker.length} berjalan</span>
          </div>
          <ul className="mt-4 grid max-h-[34rem] gap-3 overflow-y-auto pr-1">
            {proker.map((p) => (
              <li key={p.id} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-bold leading-snug text-slate-900 dark:text-white">{p.nama}</h4>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{p.komisi} · Target: {tanggal(p.target_date)}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="bg-brand h-full rounded-full" style={{ width: `${p.progress}%` }} />
                  </div>
                  <span className="w-9 text-right text-xs font-bold">{p.progress}%</span>
                  <button onClick={() => edit(p)} className="rounded-lg p-1.5 text-violet-600 hover:bg-violet-100 dark:text-violet-300 dark:hover:bg-violet-500/20" aria-label={`Edit ${p.nama}`}>
                    <Pencil size={15} />
                  </button>
                </div>
              </li>
            ))}
            {proker.length === 0 && <li className="py-8 text-center text-sm text-slate-500">Belum ada program kerja.</li>}
          </ul>
        </div>
      </div>
    </section>
  )
}
