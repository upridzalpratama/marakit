// Akses Supabase dari server memakai service role. Jangan pernah diimpor dari kode browser.
const env = (k) => process.env[k] || "";

const WAJIB = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SESSION_SECRET", "ADMIN_EMAILS"];
export const siap = () => WAJIB.every(env) && env("SESSION_SECRET").length >= 32;

async function panggil(path, { method = "GET", body, headers = {} } = {}) {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const res = await fetch(env("SUPABASE_URL").replace(/\/$/, "") + path, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Supabase ${method} ${path.split("?")[0]}: ${res.status} ${text.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  return text ? JSON.parse(text) : null;
}

const q = encodeURIComponent;
export const normalEmail = (v) => String(v || "").trim().toLowerCase();

/* Login */
export const kirimLink = (email) => panggil("/auth/v1/otp", { method: "POST", body: { email, create_user: true } });
export async function verifikasi(tokenHash) {
  const r = await panggil("/auth/v1/verify", { method: "POST", body: { type: "email", token_hash: tokenHash } });
  return { id: r.user.id, email: normalEmail(r.user.email) };
}

/* Pembeli */
export async function pembelianAktif(email) {
  const r = await panggil(`/rest/v1/pembeli?email=eq.${q(email)}&status=eq.lunas&produk=eq.marakit-solo&select=nama&limit=1`);
  return r[0] || null;
}
export const daftarPembeli = () => panggil("/rest/v1/pembeli?select=*&order=dibuat_pada.desc");
// Nomor pesanan unik: kiriman kedua dengan nomor sama diabaikan. Hasil false berarti sudah pernah tercatat.
export async function catatPembeli(baris) {
  const r = await panggil("/rest/v1/pembeli?on_conflict=nomor_pesanan", {
    method: "POST", body: { ...baris, email: normalEmail(baris.email) },
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
  });
  return r.length > 0;
}
export const ubahStatus = (id, status) => panggil(`/rest/v1/pembeli?id=eq.${q(id)}`, { method: "PATCH", body: { status } });

/* Klaim */
export async function klaimMenunggu(userId) {
  const r = await panggil(`/rest/v1/klaim?user_id=eq.${q(userId)}&status=eq.menunggu&select=nomor_pesanan&limit=1`);
  return r[0] || null;
}
export const buatKlaim = (baris) => panggil("/rest/v1/klaim", { method: "POST", body: baris });
export const daftarKlaim = () => panggil("/rest/v1/klaim?status=eq.menunggu&select=*&order=dibuat_pada.asc");
export const setujuiKlaim = (id) => panggil("/rest/v1/rpc/setujui_klaim", { method: "POST", body: { p_klaim: id } });
export const tolakKlaim = (id) => panggil(`/rest/v1/klaim?id=eq.${q(id)}&status=eq.menunggu`, { method: "PATCH", body: { status: "ditolak" } });

/* Modul dan progres */
export const daftarModul = () => panggil("/rest/v1/modul?select=id,judul,hasil&order=id.asc");
export async function ambilModul(id) {
  const r = await panggil(`/rest/v1/modul?id=eq.${id}&select=*`);
  return r[0] || null;
}
export async function progres(userId) {
  const r = await panggil(`/rest/v1/progres?user_id=eq.${q(userId)}&select=modul_id`);
  return new Set(r.map((x) => x.modul_id));
}
export const tandaiSelesai = (userId, modulId) => panggil("/rest/v1/progres?on_conflict=user_id,modul_id", {
  method: "POST", body: { user_id: userId, modul_id: modulId }, headers: { Prefer: "resolution=ignore-duplicates" },
});
export const batalSelesai = (userId, modulId) => panggil(`/rest/v1/progres?user_id=eq.${q(userId)}&modul_id=eq.${modulId}`, { method: "DELETE" });

/* File privat: link berlaku 60 detik, dibuat setelah akses diperiksa */
export async function linkFile(path) {
  const aman = path.split("/").map(q).join("/");
  const r = await panggil(`/storage/v1/object/sign/kelas/${aman}`, { method: "POST", body: { expiresIn: 60 } });
  return `${env("SUPABASE_URL").replace(/\/$/, "")}/storage/v1${r.signedURL}&download=`;
}
