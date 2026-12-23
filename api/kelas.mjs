// Member area Marakit Solo: semua halaman di /kelas lewat sini (lihat vercel.json).
// Setiap permintaan memeriksa sesi, lalu hak akses ke database, sebelum mengirim apa pun.
import * as db from "./_kelas/supabase.mjs";
import * as t from "./_kelas/tampilan.mjs";
import { adalahAdmin, bacaSesi, buatCookie, hapusCookie, linkVideo } from "./_kelas/sesi.mjs";

const HEADER = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; frame-src https://iframe.mediadelivery.net; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};
const kirim = (judul, isi, { status = 200, sesi = null, admin = false } = {}) =>
  new Response(t.halaman(judul, isi, sesi, admin), { status, headers: HEADER });
const pindah = (ke, cookie) =>
  new Response(null, { status: 303, headers: { Location: ke, "Cache-Control": "private, no-store", ...(cookie && { "Set-Cookie": cookie }) } });
const tidakAda = (sesi) => kirim("Tidak ditemukan", t.pesan("Halaman tidak ditemukan", "Cek lagi alamatnya.", '<p><a href="/kelas">Ke halaman kelas</a></p>'), { status: 404, sesi });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f-]{36}$/i;

function jalur(request) {
  const url = new URL(request.url);
  const p = url.pathname.startsWith("/kelas") ? url.pathname.slice(6) : url.searchParams.get("p") || "";
  return { rute: p.replace(/^\/+|\/+$/g, ""), query: url.searchParams };
}

// Formulir hanya diterima dari situs sendiri (cegah CSRF).
function asalSama(request) {
  try { return new URL(request.headers.get("origin")).host === request.headers.get("host"); } catch { return false; }
}

async function halamanAdmin(sesi, query) {
  const [pembeli, klaim] = await Promise.all([db.daftarPembeli(), db.daftarKlaim()]);
  return kirim("Admin", t.admin(pembeli, klaim, query.get("kabar")), { sesi, admin: true });
}

async function get(request) {
  const { rute, query } = jalur(request);
  const sesi = bacaSesi(request);

  if (rute === "konfirmasi") return kirim("Konfirmasi", t.konfirmasi(query.get("token_hash")));
  if (!sesi) return rute === "" ? kirim("Masuk", t.masuk()) : pindah("/kelas");

  const admin = adalahAdmin(sesi.email);
  if (rute === "admin") return admin ? halamanAdmin(sesi, query) : tidakAda(sesi);

  const pembelian = await db.pembelianAktif(sesi.email);
  if (!pembelian && !admin) {
    if (rute !== "") return pindah("/kelas");
    return kirim("Belum punya akses", t.bukanPembeli(sesi.email, await db.klaimMenunggu(sesi.id)), { status: 403, sesi });
  }

  if (rute === "") {
    const [modul, selesai] = await Promise.all([db.daftarModul(), db.progres(sesi.id)]);
    return kirim("Kelas", t.daftar(pembelian?.nama, modul, selesai), { sesi, admin });
  }
  const m = rute.match(/^modul\/([1-7])(?:\/file\/(\d{1,2}))?$/);
  if (!m) return tidakAda(sesi);
  const modul = await db.ambilModul(m[1]);
  if (m[2] !== undefined) {
    const file = modul.file[m[2]];
    return file ? pindah(await db.linkFile(file.path)) : tidakAda(sesi);
  }
  const selesai = await db.progres(sesi.id);
  return kirim(modul.judul, t.modul(modul, linkVideo(modul.video_id), sesi.email, selesai.has(modul.id)), { sesi, admin });
}

async function post(request) {
  if (!asalSama(request)) return kirim("Ditolak", t.pesan("Permintaan ditolak", "Muat ulang halaman, lalu coba lagi."), { status: 403 });
  const { rute } = jalur(request);
  const form = await request.formData();
  const isi = (k) => String(form.get(k) || "").trim();

  if (rute === "masuk") {
    const email = db.normalEmail(isi("email"));
    if (!EMAIL.test(email)) return kirim("Masuk", t.masuk("Cek lagi penulisan emailnya."), { status: 400 });
    try { await db.kirimLink(email); } catch (e) {
      if (e.status !== 429) throw e;
      return kirim("Masuk", t.masuk("Link baru saja dikirim. Tunggu satu menit, lalu coba lagi."), { status: 429 });
    }
    return kirim("Cek email", t.pesan("Cek emailmu", `Kami mengirim link masuk ke ${email}. Kalau belum ada, cek folder spam.`));
  }
  if (rute === "konfirmasi") {
    try { return pindah("/kelas", buatCookie(await db.verifikasi(isi("token_hash")))); } catch (e) {
      if (!(e.status >= 400 && e.status < 500)) throw e;
      return kirim("Masuk", t.masuk("Link sudah dipakai atau kedaluwarsa. Minta link baru."), { status: 400 });
    }
  }
  if (rute === "keluar") return pindah("/kelas", hapusCookie());

  const sesi = bacaSesi(request);
  if (!sesi) return pindah("/kelas");
  const admin = adalahAdmin(sesi.email);

  if (rute.startsWith("admin/")) {
    if (!admin) return tidakAda(sesi);
    const balik = (kabar) => pindah("/kelas/admin?kabar=" + kabar);
    if (rute === "admin/tambah") {
      const email = db.normalEmail(isi("email")), nomor = isi("nomor_pesanan");
      if (!nomor || !EMAIL.test(email)) return balik("isian");
      return balik(await db.catatPembeli({ nomor_pesanan: nomor, email, nama: isi("nama"), sumber: "manual" }) ? "tambah" : "ganda");
    }
    const id = isi("id");
    if (!UUID.test(id)) return tidakAda(sesi);
    if (rute === "admin/cabut") { await db.ubahStatus(id, "dicabut"); return balik("status"); }
    if (rute === "admin/pulihkan") { await db.ubahStatus(id, "lunas"); return balik("status"); }
    if (rute === "admin/setujui") return balik(await db.setujuiKlaim(id));
    if (rute === "admin/tolak") { await db.tolakKlaim(id); return balik("ditolak"); }
    return tidakAda(sesi);
  }

  const pembelian = await db.pembelianAktif(sesi.email);
  if (rute === "klaim") {
    if (pembelian) return pindah("/kelas");
    const nomor = isi("nomor_pesanan"), lama = db.normalEmail(isi("email_lama"));
    if (!nomor || !EMAIL.test(lama)) return kirim("Belum punya akses", t.bukanPembeli(sesi.email, null, "Isi nomor pesanan dan email yang benar."), { status: 400, sesi });
    try { await db.buatKlaim({ user_id: sesi.id, email_baru: sesi.email, email_lama: lama, nomor_pesanan: nomor }); } catch (e) {
      if (e.status !== 409) throw e; // 409: klaim sebelumnya masih menunggu
    }
    return pindah("/kelas");
  }
  const m = rute.match(/^modul\/([1-7])\/(selesai|batal)$/);
  if (!m) return tidakAda(sesi);
  if (!pembelian && !admin) return pindah("/kelas");
  await (m[2] === "selesai" ? db.tandaiSelesai : db.batalSelesai)(sesi.id, Number(m[1]));
  return pindah("/kelas/modul/" + m[1]);
}

const jalankan = (fn) => async (request) => {
  if (!db.siap()) return kirim("Belum dibuka", t.pesan("Kelas belum dibuka", "Member area Marakit Solo sedang disiapkan.", '<p><a href="/solo">Lihat Marakit Solo</a></p>'), { status: 503 });
  try { return await fn(request); } catch (e) {
    console.error(e);
    return kirim("Ada gangguan", t.pesan("Ada gangguan", "Coba lagi beberapa saat lagi. Kalau masih terjadi, hubungi kami."), { status: 500 });
  }
};
export const GET = jalankan(get);
export const POST = jalankan(post);
