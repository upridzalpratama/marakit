// Tes akses member area. Jalankan: node --test tests/kelas.test.mjs
// Supabase diganti tiruan di memori; aturan RLS diuji terpisah di tests/rls.sql.
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, {
  SUPABASE_URL: "https://uji.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "kunci-rahasia-uji", SESSION_SECRET: "x".repeat(40),
  ADMIN_EMAILS: "Admin@uji.id", BUNNY_LIBRARY_ID: "1", BUNNY_TOKEN_KEY: "bunny-rahasia",
});
const { GET, POST } = await import("../api/kelas.mjs");
const { buatCookie } = await import("../api/_kelas/sesi.mjs");

let pembeli, panggilan;
const modul = { id: 1, judul: "Pilih ide", hasil: "Satu ide", video_id: "vid-1", file: [{ nama: "Lembar 1", path: "modul-1/a.pdf" }], prompt: [{ judul: "P", isi: "<script>alert(1)</script>" }] };
beforeEach(() => { pembeli = [{ email: "beli@uji.id", status: "lunas", nama: "Beli" }]; panggilan = []; });
globalThis.fetch = async (url, o) => {
  const u = new URL(url), jawab = (x, status = 200) => new Response(JSON.stringify(x), { status });
  panggilan.push(o.method + " " + u.pathname);
  if (u.pathname === "/auth/v1/verify") return JSON.parse(o.body).token_hash === "benar" ? jawab({ user: { id: "u1", email: "Beli@Uji.id" } }) : jawab({}, 403);
  if (u.pathname === "/rest/v1/pembeli" && o.method === "GET") {
    const e = u.searchParams.get("email");
    return jawab(e ? pembeli.filter((p) => "eq." + p.email === e && "eq." + p.status === u.searchParams.get("status")) : pembeli);
  }
  if (u.pathname === "/rest/v1/modul") return jawab([modul]);
  if (u.pathname.startsWith("/storage/")) return jawab({ signedURL: "/object/sign/kelas/modul-1/a.pdf?token=t" });
  return jawab([]);
};

const A = "https://marakit.com";
const kue = (email, now) => buatCookie({ id: "u-" + email, email }, now).split(";")[0];
const buka = (p, cookie = "") => GET(new Request(`${A}/api/kelas?p=${p}`, { headers: { cookie } }));
const kirim = (p, cookie = "", isi = {}, origin = A) =>
  POST(new Request(`${A}/api/kelas?p=${p}`, { method: "POST", headers: { cookie, host: "marakit.com", ...(origin && { origin }) }, body: new URLSearchParams(isi) }));
const MATERI = ["modul/1", "modul/1/file/0"];
const bocor = (s) => /mediadelivery|Lembar 1|token=/.test(s);

test("belum login: materi tidak terbuka", async () => {
  for (const p of [...MATERI, "admin"]) { const r = await buka(p); assert.equal(r.status, 303); assert.equal(r.headers.get("location"), "/kelas"); }
  assert.match(await (await buka("")).text(), /Kirim link masuk/);
  assert.equal(panggilan.length, 0);
});
test("login tapi bukan pembeli: ditolak dan ditawari klaim", async () => {
  const c = kue("lain@uji.id");
  for (const p of MATERI) assert.equal((await buka(p, c)).headers.get("location"), "/kelas");
  const r = await buka("", c), s = await r.text();
  assert.equal(r.status, 403); assert.match(s, /belum punya akses/); assert.ok(!bocor(s));
  await kirim("modul/1/selesai", c);
  assert.ok(!panggilan.some((x) => /progres|storage/.test(x)));
});
test("pembeli: kelas, video bertanda tangan, watermark, dan file terbuka", async () => {
  const c = kue("beli@uji.id"), r = await buka("modul/1", c), s = await r.text();
  assert.equal(r.status, 200); assert.match(s, /embed\/1\/vid-1\?token=[0-9a-f]{64}&amp;expires=\d+/); assert.match(s, /beli@uji\.id/);
  assert.ok(!s.includes("<script>alert")); assert.ok(!/rahasia/.test(s));
  assert.equal(r.headers.get("cache-control"), "private, no-store"); assert.match(r.headers.get("x-robots-tag"), /noindex/);
  assert.match((await buka("modul/1/file/0", c)).headers.get("location"), /uji\.supabase\.co\/storage\/v1\/object\/sign/);
  assert.equal((await buka("modul/1/file/9", c)).status, 404);
  assert.equal((await kirim("modul/1/selesai", c)).headers.get("location"), "/kelas/modul/1");
});
test("akses dicabut berlaku langsung walau cookie masih ada", async () => {
  pembeli[0].status = "dicabut";
  assert.equal((await buka("modul/1", kue("beli@uji.id"))).headers.get("location"), "/kelas");
});
test("cookie palsu atau kedaluwarsa ditolak", async () => {
  const [data, tanda] = kue("lain@uji.id").split("=")[1].split(".");
  const palsu = Buffer.from(JSON.stringify({ id: "x", email: "beli@uji.id", exp: 9e9 })).toString("base64url");
  for (const c of [`__Host-kelas=${palsu}.${tanda}`, `__Host-kelas=${data}.salah`, kue("beli@uji.id", Date.now() - 31 * 864e5)])
    assert.equal((await buka("modul/1", c)).status, 303);
});
test("admin hanya untuk email admin", async () => {
  const c = kue("beli@uji.id");
  assert.equal((await buka("admin", c)).status, 404);
  for (const p of ["tambah", "cabut", "pulihkan", "setujui", "tolak"])
    assert.equal((await kirim("admin/" + p, c, { id: "00000000-0000-0000-0000-000000000000", email: "a@b.id", nomor_pesanan: "1" })).status, 404);
  assert.ok(!panggilan.some((x) => /^(POST|PATCH)/.test(x)));
  assert.equal((await buka("admin", kue("admin@uji.id"))).status, 200);
});
test("formulir dari situs lain ditolak", async () => {
  for (const o of ["https://jahat.id", "null", ""]) assert.equal((await kirim("admin/tambah", kue("admin@uji.id"), {}, o)).status, 403);
});
test("link login: GET tidak memakai token, token benar membuat cookie aman, token salah ditolak", async () => {
  await buka("konfirmasi&token_hash=benar"); assert.equal(panggilan.length, 0);
  const r = await kirim("konfirmasi", "", { token_hash: "benar" });
  assert.match(r.headers.get("set-cookie"), /^__Host-kelas=.*HttpOnly; Secure; SameSite=Lax/);
  assert.equal((await buka("modul/1", r.headers.get("set-cookie").split(";")[0])).status, 200);
  const s = await kirim("konfirmasi", "", { token_hash: "salah" });
  assert.equal(s.status, 400); assert.equal(s.headers.get("set-cookie"), null);
});
test("tanpa pengaturan server, kelas tertutup", async () => {
  const k = process.env.SESSION_SECRET; process.env.SESSION_SECRET = "pendek";
  assert.equal((await buka("modul/1", kue("beli@uji.id"))).status, 503); process.env.SESSION_SECRET = k;
});
