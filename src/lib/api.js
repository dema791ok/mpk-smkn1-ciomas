/**
 * Lapisan data. Jika Supabase terkonfigurasi -> pakai Supabase.
 * Jika tidak -> MODE DEMO memakai localStorage (agar UI bisa dicoba langsung).
 */
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import { PENGURUS } from '../data/konten'

/* ====================== MODE DEMO (localStorage) ====================== */
const LS_A = 'mpk_demo_aspirasi'
const LS_P = 'mpk_demo_proker'
const LS_M = 'mpk_demo_pengurus'
const LS_SEQ = 'mpk_demo_seq'

const read = (k, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(k))
    return v ?? fallback
  } catch {
    return fallback
  }
}
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* abaikan */
  }
}
const emit = () => window.dispatchEvent(new Event('mpk-store'))
const ago = (min) => new Date(Date.now() - min * 60000).toISOString()
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))

function seedAspirasi() {
  const base = [
    ['ASP-101', 'Arya Dimas', 'XII PPLG 2', 'Fasilitas', false, 'Koneksi WiFi di Lab Software sering terputus. Mohon kuota bandwidth diprioritaskan untuk kegiatan praktik.', 'Pending', null, 30],
    ['ASP-102', 'Nabila Zahra', 'XI BCF 1', 'Fasilitas', false, 'AC di Studio Broadcasting / Ruang Editing tidak dingin sejak dua minggu lalu.', 'Diproses', 'Sudah kami ajukan ke teknisi sarpras sejak Senin.', 1500],
    ['ASP-103', null, 'XI TO 2', 'Kebersihan', true, 'Ketersediaan sabun cuci tangan di toilet belakang sering habis dan tempat sampah penuh sebelum jam istirahat.', 'Pending', null, 1700],
    ['ASP-104', 'Fauzi Al-Ghifari', 'X TO 3', 'OSIS/Event', false, 'Usulan Festival Kreasi Seni & Vokasi untuk memamerkan karya siswa tiap jurusan.', 'Selesai', 'Telah disetujui saat Rapat Dengar Pendapat dengan OSIS. Terima kasih atas usulannya!', 4000],
    ['ASP-105', 'Citra Lestari', 'XI TPFL 1', 'Kurikulum', false, 'Penjadwalan simulasi sertifikasi kompetensi mohon diinformasikan lebih awal.', 'Diproses', 'Sedang diajukan ke Waka Kurikulum.', 6000],
  ]
  return base.map(([ticket_id, nama, kelas, kategori, is_anonim, isi, status, balasan, min]) => ({
    id: uid(), ticket_id, nama, nis: null, kelas, kategori, is_anonim, isi, status, balasan,
    replied_at: balasan ? ago(min - 30) : null, created_at: ago(min), updated_at: ago(Math.max(min - 30, 1)),
  }))
}

function seedProker() {
  const mk = (nama, komisi, target_date, status, progress, deskripsi) => ({
    id: uid(), nama, komisi, target_date, status, progress, deskripsi, created_at: ago(9000), updated_at: ago(500),
  })
  return [
    mk('Kotak Aspirasi Digital & On-the-Spot', 'Komisi II', '2026-11-28', 'Sedang Berjalan', 45, 'Penyediaan kanal aspirasi digital dan jemput bola langsung di kelas.'),
    mk('Sidang Paripurna Evaluasi OSIS Triwulan', 'Komisi III', '2026-11-15', 'Sedang Berjalan', 75, 'Evaluasi capaian program kerja OSIS setiap triwulan.'),
    mk('Kunjungan Parlemen Kelas (Jemput Suara)', 'Komisi I', '2026-12-05', 'Berencana', 0, 'Kunjungan MPK ke kelas-kelas untuk menyerap suara siswa.'),
    mk('Pembaruan AD/ART Organisasi Siswa', 'Komisi I', '2026-10-30', 'Selesai', 100, 'Peninjauan dan pembaruan AD/ART organisasi kesiswaan.'),
    mk('Forum Dialog Terbuka Siswa & Pihak Sekolah', 'Komisi III', '2026-12-12', 'Berencana', 0, 'Dialog terbuka siswa dengan Kepala Sekolah dan Waka.'),
    mk('Audit Transparansi Dana Kegiatan Siswa', 'Komisi III', '2026-11-20', 'Sedang Berjalan', 30, 'Audit penggunaan dana kegiatan agar transparan.'),
  ]
}

function namaKomisiBaru(nama) {
  return {
    'Komisi A': 'Komisi I',
    'Komisi B': 'Komisi II',
    'Komisi C': 'Komisi III',
    'Komisi D': 'Komisi III',
  }[nama] || nama
}

function demoAspirasi() {
  let rows = read(LS_A, null)
  if (!rows) {
    rows = seedAspirasi()
    write(LS_A, rows)
    write(LS_SEQ, 105)
  }
  return rows
}
function demoProker() {
  let rows = read(LS_P, null)
  if (!rows) {
    rows = seedProker()
    write(LS_P, rows)
  }
  return rows
}

function demoPengurus() {
  let rows = read(LS_M, null)
  if (!rows) {
    rows = PENGURUS.map((p) => ({ id: uid(), ...p, foto_url: null, foto_path: null }))
    write(LS_M, rows)
  }
  return rows
}

function simpanDemoPengurus(rows) {
  try {
    localStorage.setItem(LS_M, JSON.stringify(rows))
  } catch {
    throw new Error('Penyimpanan browser penuh. Hapus data atau gunakan foto yang lebih kecil, lalu coba lagi.')
  }
}

/* ============================== PUBLIK ============================== */

/** Kirim aspirasi -> mengembalikan ID tiket, mis. "ASP-106". */
export async function kirimAspirasi({ nama, nis, kelas, kategori, anonim, isi }) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('kirim_aspirasi', {
      p_nama: nama || null,
      p_nis: nis || null,
      p_kelas: kelas,
      p_kategori: kategori,
      p_anonim: anonim,
      p_isi: isi,
    })
    if (error) throw new Error(error.message)
    return data
  }
  const rows = demoAspirasi()
  const seq = (read(LS_SEQ, 100) || 100) + 1
  write(LS_SEQ, seq)
  const now = new Date().toISOString()
  rows.unshift({
    id: uid(), ticket_id: `ASP-${seq}`,
    nama: anonim ? null : nama, nis: anonim ? null : nis || null,
    kelas, kategori, is_anonim: anonim, isi, status: 'Pending', balasan: null,
    replied_at: null, created_at: now, updated_at: now,
  })
  write(LS_A, rows)
  emit()
  return `ASP-${seq}`
}

/** Cek status tiket. Mengembalikan null jika tidak ditemukan. */
export async function cekAspirasi(ticket) {
  const t = ticket.trim().toUpperCase()
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('cek_aspirasi', { p_ticket: t })
    if (error) throw new Error(error.message)
    return data?.[0] ?? null
  }
  const a = demoAspirasi().find((r) => r.ticket_id === t)
  if (!a) return null
  return {
    ticket_id: a.ticket_id, kategori: a.kategori, status: a.status,
    isi_ringkas: a.isi.length > 100 ? a.isi.slice(0, 100) + '...' : a.isi,
    balasan: a.balasan, created_at: a.created_at, replied_at: a.replied_at, updated_at: a.updated_at,
  }
}

export async function statistikPublik() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('statistik_publik')
    if (error) throw new Error(error.message)
    return data
  }
  const rows = demoAspirasi()
  return {
    total: rows.length,
    diproses: rows.filter((r) => r.status === 'Diproses').length,
    selesai: rows.filter((r) => r.status === 'Selesai').length,
  }
}

export async function listProker() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('proker').select('*').order('created_at', { ascending: true })
    if (error) throw new Error(error.message)
    return data.map((item) => ({ ...item, komisi: namaKomisiBaru(item.komisi) }))
  }
  return demoProker().map((item) => ({ ...item, komisi: namaKomisiBaru(item.komisi) }))
}

/* =============================== ADMIN =============================== */

export async function listPengurus() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('pengurus').select('*').order('created_at', { ascending: true })
    if (error) throw new Error(error.message)
    return data
  }
  return [...demoPengurus()].sort((a, b) => PENGURUS.findIndex((p) => p.divisi === a.divisi) - PENGURUS.findIndex((p) => p.divisi === b.divisi))
}

/** Tambah atau edit anggota; foto baru disimpan ke bucket Supabase atau localStorage demo. */
export async function simpanPengurus(item) {
  const payload = {
    nama: item.nama.trim(),
    kelas: item.kelas.trim(),
    divisi: item.divisi.trim(),
    jabatan: item.jabatan.trim(),
    foto_url: item.hapusFoto ? null : item.foto_url || null,
    foto_path: item.hapusFoto ? null : item.foto_path || null,
  }

  if (!isSupabaseConfigured) {
    if (item.fotoFile) payload.foto_url = await bacaFile(item.fotoFile)
    const rows = demoPengurus()
    const next = item.id
      ? rows.map((row) => row.id === item.id ? { ...row, ...payload } : row)
      : [...rows, { id: uid(), ...payload }]
    simpanDemoPengurus(next)
    emit()
    return { warning: '' }
  }

  let uploadedPath = null
  if (item.fotoFile) {
    const extension = item.fotoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
    uploadedPath = `${uid()}.${extension}`
    const { error } = await supabase.storage.from('foto-pengurus').upload(uploadedPath, item.fotoFile, {
      contentType: item.fotoFile.type,
      upsert: false,
    })
    if (error) throw new Error(error.message)
    payload.foto_path = uploadedPath
    payload.foto_url = supabase.storage.from('foto-pengurus').getPublicUrl(uploadedPath).data.publicUrl
  }

  const query = item.id
    ? supabase.from('pengurus').update(payload).eq('id', item.id)
    : supabase.from('pengurus').insert(payload)
  const { error } = await query
  if (error) {
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage.from('foto-pengurus').remove([uploadedPath])
      if (cleanupError) throw new Error(`${error.message}. Foto baru juga gagal dibersihkan: ${cleanupError.message}`)
    }
    throw new Error(error.message)
  }

  let warning = ''
  if ((item.fotoFile || item.hapusFoto) && item.foto_path) {
    const { error: cleanupError } = await supabase.storage.from('foto-pengurus').remove([item.foto_path])
    if (cleanupError) warning = `Anggota tersimpan, tetapi foto lama gagal dihapus: ${cleanupError.message}`
  }
  return { warning }
}

export async function hapusPengurus(item) {
  if (!isSupabaseConfigured) {
    simpanDemoPengurus(demoPengurus().filter((row) => row.id !== item.id))
    emit()
    return { warning: '' }
  }

  const { error } = await supabase.from('pengurus').delete().eq('id', item.id)
  if (error) throw new Error(error.message)
  if (item.foto_path) {
    const { error: cleanupError } = await supabase.storage.from('foto-pengurus').remove([item.foto_path])
    if (cleanupError) return { warning: `Anggota dihapus, tetapi fotonya gagal dihapus: ${cleanupError.message}` }
  }
  return { warning: '' }
}

function bacaFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'))
    reader.readAsDataURL(file)
  })
}

export async function listAspirasi() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('aspirasi').select('*').order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data
  }
  return [...demoAspirasi()].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

/** patch: { status?, balasan? } */
export async function updateAspirasi(id, patch) {
  const body = { ...patch }
  if (typeof patch.balasan === 'string') {
    body.balasan = patch.balasan.trim() || null
    body.replied_at = body.balasan ? new Date().toISOString() : null
  }
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('aspirasi').update(body).eq('id', id)
    if (error) throw new Error(error.message)
    return
  }
  const rows = demoAspirasi().map((r) =>
    r.id === id ? { ...r, ...body, updated_at: new Date().toISOString() } : r,
  )
  write(LS_A, rows)
  emit()
}

export async function hapusAspirasi(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('aspirasi').delete().eq('id', id)
    if (error) throw new Error(error.message)
    return
  }
  write(LS_A, demoAspirasi().filter((row) => row.id !== id))
  emit()
}

/** Realtime: panggil cb() setiap ada perubahan. Mengembalikan fungsi unsubscribe. */
export function subscribeAspirasi(cb) {
  if (isSupabaseConfigured) {
    const channel = supabase
      .channel('aspirasi-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'aspirasi' }, cb)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }
  window.addEventListener('mpk-store', cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener('mpk-store', cb)
    window.removeEventListener('storage', cb)
  }
}

/** Tambah (tanpa id) atau edit (dengan id) program kerja. */
export async function simpanProker(item) {
  const payload = {
    nama: item.nama.trim(),
    komisi: item.komisi,
    target_date: item.target_date || null,
    status: item.status,
    progress: Number(item.progress) || 0,
    deskripsi: item.deskripsi?.trim() || null,
  }
  if (isSupabaseConfigured) {
    const q = item.id
      ? supabase.from('proker').update(payload).eq('id', item.id)
      : supabase.from('proker').insert(payload)
    const { error } = await q
    if (error) throw new Error(error.message)
    return
  }
  const rows = demoProker()
  const now = new Date().toISOString()
  const next = item.id
    ? rows.map((r) => (r.id === item.id ? { ...r, ...payload, updated_at: now } : r))
    : [...rows, { id: uid(), ...payload, created_at: now, updated_at: now }]
  write(LS_P, next)
  emit()
}
