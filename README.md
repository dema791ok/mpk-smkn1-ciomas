# Website MPK SMKN 1 Ciomas

React (Vite) + Tailwind CSS + Supabase. Mode terang/gelap, responsif desktop & mobile.

## Menjalankan

```bash
npm install
cp .env.example .env     # isi kunci Supabase (lihat di bawah)
npm run dev
```

Tanpa `.env`, aplikasi berjalan dalam **mode demo** (data di localStorage browser, login disimulasikan).
Berguna untuk mencoba tampilan, tetapi data tidak dibagikan antar perangkat.

## Menyambungkan Supabase

1. Buat project di https://supabase.com.
2. **SQL Editor → New query**, tempel seluruh isi `supabase/schema.sql`, lalu **Run**.
   Ini membuat tabel `aspirasi`, `proker`, dan `pengurus`, bucket foto pengurus, RLS, fungsi RPC,
   realtime, serta data awal proker dan pengurus periode 2026/2027.
3. **Authentication → Users → Add user**:
   - Email: `mpksmknciomas@gmail.com`
   - Password: `9 naga skanic`
   - Centang *Auto Confirm User*.
4. **Project Settings → API**: salin *Project URL* dan *anon public key* ke `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
5. Restart `npm run dev`. Login di `/login`.

## Keamanan

- Pada mode Supabase, kata sandi **tidak ada di kode frontend**. Login memakai Supabase Auth, dan
  hak akses sesungguhnya dijaga oleh RLS (`is_admin()` hanya benar untuk email admin MPK).
  `ProtectedRoute` hanya mengatur tampilan; data tetap tidak bisa dibaca tanpa sesi admin.
- Pada mode demo, kata sandi ada di `src/context/AuthContext.jsx` dan bisa dibaca siapa pun yang
  membuka source. **Jangan dipakai untuk produksi.**
- Publik tidak bisa membaca tabel `aspirasi` langsung. Mengirim & mengecek tiket lewat RPC
  (`kirim_aspirasi`, `cek_aspirasi`) yang tidak pernah mengembalikan nama/NIS pengirim.
- ID tiket berurutan (ASP-101, ASP-102, ...) sehingga bisa ditebak. Halaman cek hanya menampilkan
  100 karakter awal isi + balasan admin. Jika ingin lebih ketat, tambahkan PIN/kode acak pada tiket.
- Ganti kata sandi admin di Supabase secara berkala dan jangan membagikannya di tempat umum.

## Struktur

```
src/
  App.jsx                    rute: /, /login, /admin (dilindungi)
  supabaseClient.js          klien Supabase + ADMIN_EMAIL
  context/AuthContext.jsx    login/logout, hanya email admin
  lib/api.js                 semua akses data (Supabase atau demo)
  components/
    Navbar.jsx  Footer.jsx  ThemeToggle.jsx  Modal.jsx  StatusBadge.jsx
    HalamanPublik.jsx        Hero, Visi Misi, Program Kerja, Pengurus
    FormAspirasi.jsx         form + anonim + tiket
    CekAspirasi.jsx          lacak status tiket
    LoginAdmin.jsx  ProtectedRoute.jsx
    DashboardAdmin.jsx       sidebar, statistik, aktivitas
    admin/ TabelAspirasi.jsx  DetailAspirasiModal.jsx  ManajemenProker.jsx  ManajemenPengurus.jsx
  data/konten.js             teks visi/misi, pengurus, periode (edit di sini)
```

## Deploy

Vercel/Netlify: build command `npm run build`, output `dist`. Tambahkan dua variabel env `VITE_*`.
`vercel.json` sudah menyertakan rewrite SPA agar `/admin` dan `/login` tidak 404 saat di-refresh.
