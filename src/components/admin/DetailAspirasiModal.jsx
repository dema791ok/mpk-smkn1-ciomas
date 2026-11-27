import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import Modal from '../Modal'
import StatusBadge from '../StatusBadge'
import { STATUS_ASPIRASI } from '../../lib/konstanta'
import { tanggalJam } from '../../lib/format'
import { updateAspirasi } from '../../lib/api'

export default function DetailAspirasiModal({ item, onClose }) {
  const [status, setStatus] = useState('Pending')
  const [balasan, setBalasan] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (item) {
      setStatus(item.status)
      setBalasan(item.balasan || '')
      setError('')
    }
    // Hanya reset saat tiket berganti, agar balasan yang sedang diketik tidak
    // tertimpa oleh pembaruan real-time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id])

  const simpan = async () => {
    setSaving(true)
    setError('')
    try {
      await updateAspirasi(item.id, { status, balasan })
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan perubahan.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={Boolean(item)} onClose={onClose} title={item ? `Tiket ${item.ticket_id}` : ''} wide>
      {item && (
        <div className="grid gap-5">
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 dark:bg-slate-800/60">
            <Info k="Pengirim" v={item.is_anonim ? 'Anonim (dirahasiakan)' : item.nama} />
            <Info k="Kelas" v={item.kelas} />
            {!item.is_anonim && item.nis && <Info k="NIS" v={item.nis} />}
            <Info k="Kategori" v={item.kategori} />
            <Info k="Waktu masuk" v={tanggalJam(item.created_at)} />
            <div>
              <p className="label !mb-1">Status saat ini</p>
              <StatusBadge status={item.status} />
            </div>
          </div>

          <div>
            <p className="label">Isi aspirasi</p>
            <p className="whitespace-pre-wrap rounded-xl border border-slate-200 p-4 text-sm leading-relaxed dark:border-slate-700">{item.isi}</p>
          </div>

          <div>
            <p className="label">Ubah status</p>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_ASPIRASI.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                    status === s
                      ? 'border-transparent bg-brand text-white shadow'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="balasan">Balasan admin (tampil di halaman Cek Status)</label>
            <textarea id="balasan" rows={4} className="input resize-y" value={balasan} onChange={(e) => setBalasan(e.target.value)} placeholder="Tulis tanggapan atau tindak lanjut untuk pengirim..." />
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{error}</p>}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button onClick={onClose} className="btn-ghost">Batal</button>
            <button onClick={simpan} disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Simpan Perubahan
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function Info({ k, v }) {
  return (
    <div>
      <p className="label !mb-0.5">{k}</p>
      <p className="font-semibold text-slate-800 dark:text-slate-100">{v}</p>
    </div>
  )
}
