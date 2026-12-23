-- Member area Marakit Solo. Jalankan sekali di Supabase: SQL Editor > New query.
-- Browser tidak pernah memegang kunci Supabase. Server memakai service role; RLS menjaga kalau anon key bocor.

create table public.pembeli (
  id uuid primary key default gen_random_uuid(),
  nomor_pesanan text not null unique check (nomor_pesanan <> ''),
  email text not null check (email = lower(email)),
  nama text not null default '',
  produk text not null default 'marakit-solo',
  status text not null default 'lunas' check (status in ('menunggu', 'lunas', 'batal', 'dicabut')),
  sumber text not null default 'manual' check (sumber in ('lynk', 'manual', 'klaim')),
  dibuat_pada timestamptz not null default now()
);
create index pembeli_email_idx on public.pembeli (email);

create table public.modul (
  id int primary key check (id between 1 and 7),
  judul text not null,
  hasil text not null,
  video_id text,                                -- ID video di Bunny Stream
  file jsonb not null default '[]',             -- [{"nama":"Lembar kerja 1","path":"modul-1/lembar-kerja.pdf"}]
  prompt jsonb not null default '[]'            -- [{"judul":"Cari ide","isi":"..."}]
);

create table public.progres (
  user_id uuid not null references auth.users (id) on delete cascade,
  modul_id int not null references public.modul (id),
  selesai_pada timestamptz not null default now(),
  primary key (user_id, modul_id)
);

create table public.klaim (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email_baru text not null check (email_baru = lower(email_baru)),
  email_lama text not null check (email_lama = lower(email_lama)),
  nomor_pesanan text not null check (nomor_pesanan <> ''),
  status text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak')),
  dibuat_pada timestamptz not null default now()
);
-- Satu klaim menunggu per orang
create unique index klaim_menunggu_idx on public.klaim (user_id) where status = 'menunggu';

alter table public.pembeli enable row level security;
alter table public.modul enable row level security;
alter table public.progres enable row level security;
alter table public.klaim enable row level security;

-- Pengguna hanya boleh membaca data miliknya. Tidak ada yang boleh menulis selain server.
revoke all on public.pembeli, public.modul, public.progres, public.klaim from anon, authenticated;
grant select on public.pembeli, public.progres, public.klaim to authenticated;
grant all on public.pembeli, public.modul, public.progres, public.klaim to service_role;

create policy "baca pembelian sendiri" on public.pembeli for select to authenticated
  using (email = lower((select auth.jwt()) ->> 'email'));
create policy "baca progres sendiri" on public.progres for select to authenticated
  using (user_id = (select auth.uid()));
create policy "baca klaim sendiri" on public.klaim for select to authenticated
  using (user_id = (select auth.uid()));
-- Tabel modul sengaja tanpa policy: isinya hanya dibaca server.

-- Menyetujui klaim dalam satu transaksi: akses pindah dari email lama ke email baru.
create function public.setujui_klaim(p_klaim uuid) returns text
language plpgsql set search_path = '' as $$
declare
  k public.klaim;
  p public.pembeli;
begin
  select * into k from public.klaim where id = p_klaim and status = 'menunggu' for update;
  if not found then return 'klaim_tidak_ada'; end if;
  select * into p from public.pembeli where nomor_pesanan = k.nomor_pesanan for update;
  if not found then return 'pesanan_tidak_ada'; end if;
  if p.status <> 'lunas' or p.produk <> 'marakit-solo' then return 'pesanan_tidak_aktif'; end if;
  if p.email <> k.email_lama then return 'email_lama_beda'; end if;
  update public.pembeli set email = k.email_baru where id = p.id;
  update public.klaim set status = 'disetujui' where id = k.id;
  return 'ok';
end $$;
revoke all on function public.setujui_klaim(uuid) from public, anon, authenticated;
grant execute on function public.setujui_klaim(uuid) to service_role;

insert into public.modul (id, judul, hasil) values
  (1, 'Pilih ide', 'Satu ide yang sudah ditanyakan ke calon pembeli'),
  (2, 'Buat penawaran', 'Penawaran satu halaman'),
  (3, 'Bikin produknya', 'Produk atau paket jasa versi pertama'),
  (4, 'Siapkan tempat jualan', 'Halaman jualan yang aktif'),
  (5, 'Jalankan konten', 'Kalender konten 2 minggu'),
  (6, 'Hitung uangnya', 'Harga dan batas biaya iklan'),
  (7, 'Rapikan sistemnya', 'SOP kerja mingguan');

-- Tempat file lembar kerja: privat, link dibuat server saat diminta.
insert into storage.buckets (id, name, public) values ('kelas', 'kelas', false);
