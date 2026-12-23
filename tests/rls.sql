-- Tes aturan database di Postgres kosong (bukan di Supabase asli):
--   psql -v ON_ERROR_STOP=1 -f tests/rls.sql
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema storage;
create table auth.users (id uuid primary key);
create table storage.buckets (id text, name text, public boolean);
create function auth.jwt() returns jsonb language sql stable as $$ select current_setting('uji.jwt')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
-- Meniru default Supabase yang memberi semua hak ke anon dan authenticated
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
\ir ../supabase/kelas.sql

insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
insert into pembeli (nomor_pesanan, email) values ('A1', 'a@uji.id'), ('B1', 'b@uji.id');
insert into progres (user_id, modul_id) values ('00000000-0000-0000-0000-000000000002', 1);
insert into klaim (id, user_id, email_baru, email_lama, nomor_pesanan) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000001', 'baru@uji.id', 'salah@uji.id', 'B1'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-000000000002', 'baru@uji.id', 'b@uji.id', 'B1');

create function harus_ditolak(q text) returns void language plpgsql as $$
begin
  begin execute q; exception when insufficient_privilege then return; end;
  raise exception 'SEHARUSNYA DITOLAK: %', q;
end $$;

set uji.jwt = '{"sub":"00000000-0000-0000-0000-000000000001","email":"A@uji.id"}';
set role authenticated;
do $$ begin
  assert (select array_agg(nomor_pesanan) from pembeli) = array['A1'], 'hanya pembelian sendiri';
  assert (select count(*) from progres) = 0, 'progres orang lain tidak terbaca';
  assert (select count(*) from klaim) = 1, 'klaim orang lain tidak terbaca';
end $$;
select harus_ditolak($$update pembeli set status = 'lunas'$$);
select harus_ditolak($$insert into pembeli (nomor_pesanan, email) values ('X', 'a@uji.id')$$);
select harus_ditolak($$insert into progres values ('00000000-0000-0000-0000-000000000001', 1)$$);
select harus_ditolak($$select * from modul$$);
select harus_ditolak($$select setujui_klaim('00000000-0000-0000-0000-0000000000c2')$$);
reset role; set role anon;
select harus_ditolak($$select * from pembeli$$);
select harus_ditolak($$select * from modul$$);
reset role; set role service_role;
do $$ begin
  assert setujui_klaim('00000000-0000-0000-0000-0000000000c1') = 'email_lama_beda';
  assert setujui_klaim('00000000-0000-0000-0000-0000000000c2') = 'ok';
  assert setujui_klaim('00000000-0000-0000-0000-0000000000c2') = 'klaim_tidak_ada';
  assert (select email from pembeli where nomor_pesanan = 'B1') = 'baru@uji.id';
end $$;
\echo 'RLS: semua tes lolos'
