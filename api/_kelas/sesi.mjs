// Cookie sesi bertanda tangan (HMAC). Isinya hanya identitas; hak akses selalu dicek ulang ke database.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const NAMA = "__Host-kelas";
const UMUR = 30 * 24 * 3600; // 30 hari
const tanda = (data) => createHmac("sha256", process.env.SESSION_SECRET).update(data).digest("base64url");
const atribut = "Path=/; HttpOnly; Secure; SameSite=Lax";

export function buatCookie(user, now = Date.now()) {
  const data = Buffer.from(JSON.stringify({ id: user.id, email: user.email, exp: Math.floor(now / 1000) + UMUR })).toString("base64url");
  return `${NAMA}=${data}.${tanda(data)}; ${atribut}; Max-Age=${UMUR}`;
}
export const hapusCookie = () => `${NAMA}=; ${atribut}; Max-Age=0`;

export function bacaSesi(request, now = Date.now()) {
  const m = (request.headers.get("cookie") || "").match(new RegExp(`(?:^|; )${NAMA}=([\\w-]+)\\.([\\w-]+)`));
  if (!m) return null;
  const a = Buffer.from(m[2]), b = Buffer.from(tanda(m[1]));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const s = JSON.parse(Buffer.from(m[1], "base64url").toString());
  return s.exp > now / 1000 ? s : null;
}

export const adalahAdmin = (email) =>
  process.env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email);

// Bunny Stream, embed bertanda tangan: SHA256(kunci + videoId + kedaluwarsa). Link mati setelah 2 jam.
export function linkVideo(videoId, now = Date.now()) {
  const { BUNNY_LIBRARY_ID: lib, BUNNY_TOKEN_KEY: key } = process.env;
  if (!videoId || !lib || !key) return null;
  const expires = Math.floor(now / 1000) + 2 * 3600;
  const token = createHash("sha256").update(key + videoId + expires).digest("hex");
  return `https://iframe.mediadelivery.net/embed/${lib}/${encodeURIComponent(videoId)}?token=${token}&expires=${expires}`;
}
