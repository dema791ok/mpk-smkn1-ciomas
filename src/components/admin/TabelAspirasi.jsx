import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Search, Trash2 } from 'lucide-react'
import StatusBadge from '../StatusBadge'
import { KATEGORI } from '../../lib/konstanta'
import { tanggalJam } from '../../lib/format'

const PER_HALAMAN = 8
const TABS = ['Semua', 'Pending', 'Diproses', 'Selesai']

function eksporCSV(rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const head = ['Tiket', 'Waktu', 'Pengirim', 'NIS', 'Kelas', 'Kategori', 'Isi', 'Status', 'Balasan']
  const lines = rows.map((r) =>
    [r.ticket_id, r.created_at, r.is_anonim ? 'Anonim' : r.nama, r.nis, r.kelas, r.kategori, r.isi, r.status, r.balasan].map(esc).join(','),
  )
  const blob = new Blob(['﻿' + [head.map(esc).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `aspirasi-mpk-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function TabelAspirasi({ data, onOpen, onDelete }) {
  const [tab, setTab] = useState('Semua')
  const [q, setQ] = useState('')
  const [kategori, setKategori] = useState('')
  const [page, setPage] = useState(1)

  const hitung = useMemo(() => {
    const c = { Semua: data.length }
    TABS.slice(1).forEach((t) => (c[t] = data.filter((d) => d.status === t).length))
    return c
  }, [data])

  const filtered = useMemo(() => {
    const kata = q.trim().toLowerCase()
    return data.filter(
      (d) =>
        (tab === 'Semua' || d.status === tab) &&
        (!kategori || d.kategori === kategori) &&
        (!kata ||
          [d.ticket_id, d.nama, d.kelas, d.isi, d.kategori].some((v) => (v || '').toLowerCase().includes(kata)) ||
          (d.is_anonim && 'anonim'.includes(kata))),
    )
  }, [data, tab, q, kategori])

  useEffect(() => setPage(1), [tab, q, kategori])

  const totalHal = Math.max(1, Math.ceil(filtered.length / PER_HALAMAN))
  const halaman = Math.min(page, totalHal)
  const rows = filtered.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN)

  return (
    <section id="aspirasi" className="card scroll-mt-24 p-4 sm:p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === t ? 'bg-brand text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {t} ({hitung[t]})
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari tiket, siswa, kelas..." className="input py-2 pl-9 sm:w-60" aria-label="Cari aspirasi" />
          </div>
          <select value={kategori} onChange={(e) => setKategori(e.target.value)} className="input py-2 sm:w-44" aria-label="Filter kategori">
            <option value="">Semua Kategori</option>
            {KATEGORI.map((k) => <option key={k}>{k}</option>)}
          </select>
          <button onClick={() => eksporCSV(filtered)} disabled={!filtered.length} className="btn-ghost py-2">
            <Download size={15} /> Ekspor CSV
          </button>
        </div>
      </div>

      {/* Desktop: tabel */}
      <div className="mt-5 hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <th className="rounded-l-xl px-3 py-3">Tiket & Waktu</th>
              <th className="px-3 py-3">Pengirim</th>
              <th className="px-3 py-3">Kategori</th>
              <th className="px-3 py-3">Isi Singkat</th>
              <th className="px-3 py-3">Status</th>
              <th className="rounded-r-xl px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.id} className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-3 py-3.5">
                  <p className="font-bold text-blue-700 dark:text-blue-300">{r.ticket_id}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{tanggalJam(r.created_at)}</p>
                </td>
                <td className="px-3 py-3.5">
                  {r.is_anonim ? (
                    <><span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold dark:bg-slate-800">Anonim</span><p className="mt-1 text-[11px] text-slate-500">{r.kelas}</p></>
                  ) : (
                    <><p className="font-semibold">{r.nama}</p><p className="text-[11px] text-slate-500 dark:text-slate-400">{r.kelas}</p></>
                  )}
                </td>
                <td className="px-3 py-3.5">
                  <span className="rounded-md bg-violet-100 px-2 py-1 text-xs font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">{r.kategori}</span>
                </td>
                <td className="max-w-xs px-3 py-3.5"><p className="line-clamp-2 text-slate-600 dark:text-slate-300">{r.isi}</p></td>
                <td className="px-3 py-3.5"><StatusBadge status={r.status} /></td>
                <td className="px-3 py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button onClick={() => onOpen(r)} className={r.status === 'Pending' ? 'btn-primary px-3 py-1.5 text-xs' : 'btn-ghost px-3 py-1.5 text-xs'}>Detail & Balas</button>
                    <button
                      onClick={() => onDelete(r)}
                      className="inline-flex items-center justify-center rounded-xl border border-rose-200 p-2 text-rose-600 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-500/10"
                      aria-label={`Hapus aspirasi ${r.ticket_id}`}
                      title={`Hapus ${r.ticket_id}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: kartu */}
      <div className="mt-5 grid gap-3 md:hidden">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <button onClick={() => onOpen(r)} className="w-full text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-blue-700 dark:text-blue-300">{r.ticket_id}</span>
                <StatusBadge status={r.status} />
              </div>
              <p className="mt-1 text-xs text-slate-500">{r.is_anonim ? 'Anonim' : r.nama} · {r.kelas} · {r.kategori}</p>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{r.isi}</p>
              <p className="mt-2 text-[11px] text-slate-400">{tanggalJam(r.created_at)}</p>
            </button>
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => onDelete(r)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-500/10"
                aria-label={`Hapus aspirasi ${r.ticket_id}`}
              >
                <Trash2 size={14} /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {rows.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Tidak ada aspirasi yang cocok dengan filter.</p>}

      <div className="mt-5 flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row dark:text-slate-400">
        <span>Menampilkan {rows.length} dari {filtered.length} data aspirasi</span>
        <div className="flex items-center gap-1">
          <button onClick={() => setPage(halaman - 1)} disabled={halaman <= 1} className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800" aria-label="Sebelumnya"><ChevronLeft size={16} /></button>
          <span className="px-2 font-bold">Hal. {halaman} / {totalHal}</span>
          <button onClick={() => setPage(halaman + 1)} disabled={halaman >= totalHal} className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800" aria-label="Berikutnya"><ChevronRight size={16} /></button>
        </div>
      </div>
    </section>
  )
}
