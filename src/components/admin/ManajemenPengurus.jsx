import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Loader2, Pencil, Plus, Save, Trash2, UserRound, X } from 'lucide-react'
import { hapusPengurus, simpanPengurus } from '../../lib/api'

const DIVISI = ['BPH', 'Komisi I', 'Komisi II', 'Komisi III']
const KOSONG = { id: null, nama: '', kelas: '', divisi: DIVISI[0], jabatan: '', foto_url: null, foto_path: null }

export default function ManajemenPengurus({ pengurus, onChanged }) {
  const [form, setForm] = useState(KOSONG)
  const [fotoFile, setFotoFile] = useState(null)
  const fotoInput = useRef(null)
  const [fotoPreview, setFotoPreview] = useState('')
  const [hapusFoto, setHapusFoto] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const editing = Boolean(form.id)

  useEffect(() => {
    if (!fotoFile) {
      setFotoPreview('')
      return
    }
    const url = URL.createObjectURL(fotoFile)
    setFotoPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [fotoFile])

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const reset = () => {
    setForm(KOSONG)
    setFotoFile(null)
    if (fotoInput.current) fotoInput.current.value = ''
    setHapusFoto(false)
    setError('')
  }

  const edit = (member) => {
    setForm({ ...member })
    setFotoFile(null)
    if (fotoInput.current) fotoInput.current.value = ''
    setHapusFoto(false)
    setError('')
    setNotice('')
    document.getElementById('form-pengurus')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const pilihFoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Foto harus berformat JPG, PNG, atau WebP.')
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran foto maksimal 5 MB.')
      event.target.value = ''
      return
    }
    setError('')
    setHapusFoto(false)
    setFotoFile(file)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (form.nama.trim().length < 2) return setError('Nama anggota minimal 2 karakter.')
    if (!form.kelas.trim() || !form.jabatan.trim()) return setError('Kelas dan jabatan wajib diisi.')
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const result = await simpanPengurus({ ...form, fotoFile, hapusFoto })
      await onChanged()
      reset()
      setNotice(result.warning)
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data anggota.')
    } finally {
      setSaving(false)
    }
  }

  const hapus = async (member) => {
    if (!window.confirm(`Hapus ${member.nama} dari daftar pengurus?`)) return
    setDeletingId(member.id)
    setError('')
    setNotice('')
    try {
      const result = await hapusPengurus(member)
      await onChanged()
      if (form.id === member.id) reset()
      setNotice(result.warning)
    } catch (err) {
      setError(err.message || 'Gagal menghapus data anggota.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section id="pengurus" className="scroll-mt-24">
      <h2 className="border-l-4 border-violet-600 pl-3 text-xl font-extrabold text-slate-900 dark:text-white">Manajemen Keanggotaan MPK</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Kelola nama, kelas, jabatan, kelompok, dan foto pengurus.</p>

      <div className="mt-4 grid gap-5 lg:grid-cols-5">
        <form id="form-pengurus" onSubmit={submit} className="card grid content-start gap-4 p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              {editing ? <Pencil size={16} /> : <Plus size={16} />} {editing ? 'Edit Anggota' : 'Tambah Anggota'}
            </h3>
            {editing && (
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700">
                <X size={14} /> Batal
              </button>
            )}
          </div>

          <div>
            <label className="label" htmlFor="m-nama">Nama Lengkap</label>
            <input id="m-nama" className="input" value={form.nama} onChange={set('nama')} placeholder="Nama anggota" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="m-kelas">Kelas</label>
              <input id="m-kelas" className="input" value={form.kelas} onChange={set('kelas')} placeholder="XI PPLG 1" required />
            </div>
            <div>
              <label className="label" htmlFor="m-divisi">Kelompok</label>
              <select id="m-divisi" className="input" value={form.divisi} onChange={set('divisi')}>
                {DIVISI.map((divisi) => <option key={divisi}>{divisi}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="m-jabatan">Jabatan</label>
            <input id="m-jabatan" className="input" value={form.jabatan} onChange={set('jabatan')} placeholder="Contoh: Anggota Komisi I" required />
          </div>
          <div>
            <label className="label" htmlFor="m-foto">Foto Anggota (opsional, maks. 5 MB)</label>
            <input ref={fotoInput} id="m-foto" type="file" accept="image/jpeg,image/png,image/webp" onChange={pilihFoto} className="input file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-violet-700 dark:file:bg-violet-500/20 dark:file:text-violet-200" />
            {(fotoPreview || (form.foto_url && !hapusFoto)) && (
              <img src={fotoPreview || form.foto_url} alt="Pratinjau foto anggota" className="mt-3 h-24 w-24 rounded-2xl object-cover" />
            )}
            {editing && form.foto_url && !fotoFile && (
              <label className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <input type="checkbox" checked={hapusFoto} onChange={(event) => setHapusFoto(event.target.checked)} />
                Hapus foto saat disimpan
              </label>
            )}
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{error}</p>}
          {notice && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200" role="status">{notice}</p>}

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? <Loader2 size={16} className="animate-spin" /> : editing ? <Save size={16} /> : <ImagePlus size={16} />}
            {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Anggota'}
          </button>
        </form>

        <div className="card p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white">Daftar Anggota</h3>
            <span className="text-xs font-bold text-violet-600 dark:text-violet-300">{pengurus.length} orang</span>
          </div>
          <ul className="mt-4 grid max-h-[42rem] gap-3 overflow-y-auto pr-1">
            {pengurus.map((member) => (
              <li key={member.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                {member.foto_url ? (
                  <img src={member.foto_url} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="bg-brand flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white">
                    <UserRound size={20} />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h4 className="truncate font-bold text-slate-900 dark:text-white">{member.nama}</h4>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{member.divisi} · {member.jabatan}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{member.kelas}</p>
                </div>
                <button onClick={() => edit(member)} className="rounded-lg p-2 text-violet-600 hover:bg-violet-100 dark:text-violet-300 dark:hover:bg-violet-500/20" aria-label={`Edit ${member.nama}`}>
                  <Pencil size={16} />
                </button>
                <button onClick={() => hapus(member)} disabled={deletingId === member.id} className="rounded-lg p-2 text-rose-600 hover:bg-rose-100 disabled:opacity-50 dark:text-rose-300 dark:hover:bg-rose-500/20" aria-label={`Hapus ${member.nama}`}>
                  {deletingId === member.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </button>
              </li>
            ))}
            {pengurus.length === 0 && <li className="py-8 text-center text-sm text-slate-500">Belum ada data anggota.</li>}
          </ul>
        </div>
      </div>
    </section>
  )
}
