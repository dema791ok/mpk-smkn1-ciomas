-- =====================================================================
-- MPK SMKN 1 Ciomas - Skema Supabase
-- Jalankan seluruh isi file ini di Supabase > SQL Editor > New query.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Helper: hanya akun admin MPK yang dianggap admin
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'mpksmknciomas@gmail.com'
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- 2. Tabel aspirasi (ID tiket otomatis: ASP-101, ASP-102, ...)
-- ---------------------------------------------------------------------
create sequence if not exists public.aspirasi_ticket_seq start 101;

create table if not exists public.aspirasi (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   text not null unique default ('ASP-' || nextval('public.aspirasi_ticket_seq')),
  nama        text,
  nis         text,
  kelas       text not null,
  kategori    text not null check (kategori in
                ('Fasilitas','Kebersihan','Kurikulum','OSIS/Event','Kesiswaan','Lainnya')),
  is_anonim   boolean not null default false,
  isi         text not null check (char_length(isi) between 10 and 2000),
  status      text not null default 'Pending' check (status in ('Pending','Diproses','Selesai')),
  balasan     text,
  replied_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists aspirasi_status_idx  on public.aspirasi (status);
create index if not exists aspirasi_created_idx on public.aspirasi (created_at desc);

drop trigger if exists aspirasi_updated_at on public.aspirasi;
create trigger aspirasi_updated_at before update on public.aspirasi
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. Tabel proker
-- ---------------------------------------------------------------------
create table if not exists public.proker (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null,
  komisi      text not null,
  target_date date,
  status      text not null default 'Berencana' check (status in ('Berencana','Sedang Berjalan','Selesai')),
  progress    int  not null default 0 check (progress between 0 and 100),
  deskripsi   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists proker_updated_at on public.proker;
create trigger proker_updated_at before update on public.proker
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. Tabel pengurus MPK dan penyimpanan foto
-- ---------------------------------------------------------------------
create table if not exists public.pengurus (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null,
  kelas       text not null,
  divisi      text not null,
  jabatan     text not null,
  foto_url    text,
  foto_path   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists pengurus_updated_at on public.pengurus;
create trigger pengurus_updated_at before update on public.pengurus
  for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-pengurus', 'foto-pengurus', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- ---------------------------------------------------------------------
-- 5. Row Level Security
--    - aspirasi : TIDAK bisa dibaca/ditulis langsung oleh publik.
--                 Publik hanya lewat fungsi RPC di bawah.
--    - proker/pengurus : publik boleh membaca, hanya admin yang boleh mengubah.
-- ---------------------------------------------------------------------
alter table public.aspirasi enable row level security;
alter table public.proker   enable row level security;
alter table public.pengurus enable row level security;

drop policy if exists "admin kelola aspirasi" on public.aspirasi;
create policy "admin kelola aspirasi" on public.aspirasi
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "publik baca proker" on public.proker;
create policy "publik baca proker" on public.proker
  for select to anon, authenticated using (true);

drop policy if exists "admin kelola proker" on public.proker;
create policy "admin kelola proker" on public.proker
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "publik baca pengurus" on public.pengurus;
create policy "publik baca pengurus" on public.pengurus
  for select to anon, authenticated using (true);

drop policy if exists "admin kelola pengurus" on public.pengurus;
create policy "admin kelola pengurus" on public.pengurus
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "publik lihat foto pengurus" on storage.objects;
create policy "publik lihat foto pengurus" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'foto-pengurus');

drop policy if exists "admin unggah foto pengurus" on storage.objects;
create policy "admin unggah foto pengurus" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'foto-pengurus' and public.is_admin());

drop policy if exists "admin ubah foto pengurus" on storage.objects;
create policy "admin ubah foto pengurus" on storage.objects
  for update to authenticated
  using (bucket_id = 'foto-pengurus' and public.is_admin())
  with check (bucket_id = 'foto-pengurus' and public.is_admin());

drop policy if exists "admin hapus foto pengurus" on storage.objects;
create policy "admin hapus foto pengurus" on storage.objects
  for delete to authenticated
  using (bucket_id = 'foto-pengurus' and public.is_admin());

-- ---------------------------------------------------------------------
-- 6. Fungsi RPC untuk publik
-- ---------------------------------------------------------------------

-- Kirim aspirasi -> mengembalikan ID tiket (mis. 'ASP-101')
create or replace function public.kirim_aspirasi(
  p_nama     text,
  p_nis      text,
  p_kelas    text,
  p_kategori text,
  p_anonim   boolean,
  p_isi      text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket text;
  v_anonim boolean := coalesce(p_anonim, false);
begin
  if p_isi is null or char_length(trim(p_isi)) < 10 then
    raise exception 'Isi aspirasi minimal 10 karakter';
  end if;
  if p_kelas is null or char_length(trim(p_kelas)) < 2 then
    raise exception 'Kelas wajib diisi';
  end if;
  if not v_anonim and (p_nama is null or char_length(trim(p_nama)) < 2) then
    raise exception 'Nama wajib diisi';
  end if;

  insert into public.aspirasi (nama, nis, kelas, kategori, is_anonim, isi)
  values (
    case when v_anonim then null else trim(p_nama) end,
    case when v_anonim then null else nullif(trim(p_nis), '') end,
    trim(p_kelas),
    p_kategori,
    v_anonim,
    trim(p_isi)
  )
  returning ticket_id into v_ticket;

  return v_ticket;
end $$;

-- Cek status tiket. Nama/NIS pengirim TIDAK pernah dikembalikan.
create or replace function public.cek_aspirasi(p_ticket text)
returns table (
  ticket_id   text,
  kategori    text,
  status      text,
  isi_ringkas text,
  balasan     text,
  created_at  timestamptz,
  replied_at  timestamptz,
  updated_at  timestamptz
)
language sql
security definer
set search_path = public
as $$
  select a.ticket_id, a.kategori, a.status,
         left(a.isi, 100) || case when char_length(a.isi) > 100 then '...' else '' end,
         a.balasan, a.created_at, a.replied_at, a.updated_at
  from public.aspirasi a
  where a.ticket_id = upper(trim(p_ticket))
  limit 1
$$;

-- Statistik publik (hanya angka agregat)
create or replace function public.statistik_publik()
returns json
language sql
security definer
set search_path = public
as $$
  select json_build_object(
    'total',    count(*),
    'diproses', count(*) filter (where status = 'Diproses'),
    'selesai',  count(*) filter (where status = 'Selesai')
  ) from public.aspirasi
$$;

grant execute on function public.kirim_aspirasi(text,text,text,text,boolean,text) to anon, authenticated;
grant execute on function public.cek_aspirasi(text)  to anon, authenticated;
grant execute on function public.statistik_publik()  to anon, authenticated;

-- ---------------------------------------------------------------------
-- 7. Realtime untuk dashboard admin
-- ---------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.aspirasi;
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------
-- 8. Data awal proker (opsional)
-- ---------------------------------------------------------------------
insert into public.proker (nama, komisi, target_date, status, progress, deskripsi) values
  ('Kotak Aspirasi Digital & On-the-Spot', 'Komisi B', '2026-11-28', 'Sedang Berjalan', 45, 'Penyediaan kanal aspirasi digital dan jemput bola langsung di kelas.'),
  ('Sidang Paripurna Evaluasi OSIS Triwulan', 'Komisi C', '2026-11-15', 'Sedang Berjalan', 75, 'Evaluasi capaian program kerja OSIS setiap triwulan.'),
  ('Kunjungan Parlemen Kelas (Jemput Suara)', 'Komisi A', '2026-12-05', 'Berencana', 0, 'Kunjungan MPK ke kelas-kelas untuk menyerap suara siswa.'),
  ('Pembaruan AD/ART Organisasi Siswa', 'Komisi A', '2026-10-30', 'Selesai', 100, 'Peninjauan dan pembaruan AD/ART organisasi kesiswaan.'),
  ('Forum Dialog Terbuka Siswa & Pihak Sekolah', 'Komisi D', '2026-12-12', 'Berencana', 0, 'Dialog terbuka siswa dengan Kepala Sekolah dan Waka.'),
  ('Audit Transparansi Dana Kegiatan Siswa', 'Komisi C', '2026-11-20', 'Sedang Berjalan', 30, 'Audit penggunaan dana kegiatan agar transparan.')
on conflict do nothing;

-- Sesuaikan data proker lama dengan struktur tiga komisi (I-III).
update public.proker
set komisi = case komisi
  when 'Komisi A' then 'Komisi I'
  when 'Komisi B' then 'Komisi II'
  when 'Komisi C' then 'Komisi III'
  when 'Komisi D' then 'Komisi III'
  else komisi
end
where komisi in ('Komisi A', 'Komisi B', 'Komisi C', 'Komisi D');

-- Data awal pengurus dari struktur periode 2026/2027.
insert into public.pengurus (nama, kelas, divisi, jabatan)
select seed.nama, seed.kelas, seed.divisi, seed.jabatan
from (values
  ('Fahmi Syamil El Hanif', 'XI BCF 2', 'BPH', 'Ketua MPK'),
  ('Mochammad Raden Aria Suryadiningrat', 'X PPLG 1', 'BPH', 'Wakil Ketua MPK'),
  ('Khaira Putri Madani', 'XI PPLG 3', 'BPH', 'BPH/BBP'),
  ('Anditha Utami Putri', 'XI BCF 2', 'BPH', 'Sekretaris Utama'),
  ('Senandung Melodya Marsha Maulana', 'X PPLG 1', 'BPH', 'Wakil Sekretaris'),
  ('Nafis Ramadhani Waryasasmita', 'XI BCF 1', 'BPH', 'Bendahara Utama'),
  ('Syifani Sunniah', 'X ANIM 1', 'BPH', 'Wakil Bendahara'),
  ('Najwari Achmad Muhajir', 'X TPFL', 'Komisi I', 'Ketua Komisi I'),
  ('Rachmat Fauzan', 'X PPLG 1', 'Komisi I', 'Anggota Komisi I'),
  ('Dede Maulana', 'XI PPLG 2', 'Komisi I', 'Anggota Komisi I'),
  ('Jemy Putri Irawan', 'X PPLG 1', 'Komisi II', 'Ketua Komisi II'),
  ('Nizar Syafiq Firmansyah', 'X BCF 2', 'Komisi II', 'Anggota Komisi II'),
  ('Afsya Mahalika Putri', 'X PPLG 1', 'Komisi II', 'Anggota Komisi II'),
  ('Khalisa Raehaana Syahputri', 'X ANIM 1', 'Komisi III', 'Ketua Komisi III'),
  ('Salma Afrilliani', 'X PPLG 3', 'Komisi III', 'Anggota Komisi III'),
  ('Rifda Talita Zahra Sihotang', 'XI ANIM 1', 'Komisi III', 'Anggota Komisi III'),
  ('Fahry Alvianysah', 'XI BCF 1', 'Komisi III', 'Anggota Komisi III')
) as seed(nama, kelas, divisi, jabatan)
where not exists (
  select 1 from public.pengurus p
  where p.nama = seed.nama and p.kelas = seed.kelas and p.divisi = seed.divisi
);
