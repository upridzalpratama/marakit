// Cek halaman pre-order Marakit Solo sebelum tayang: gagal (exit 1) kalau solo/config.js masih punya nilai TODO.
// Jalankan: node tools/check-solo.mjs
// Supaya deploy otomatis ikut gagal, isi Build Command di Vercel dengan perintah ini.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "solo", "config.js");
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(file, "utf8"), sandbox);
const cfg = sandbox.window.SOLO_CONFIG;
if (!cfg) { console.error("solo/config.js tidak mendefinisikan window.SOLO_CONFIG"); process.exit(1); }

const todo = [];
(function walk(obj, prefix) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") walk(v, key);
    else if (typeof v === "string" && v.trim().toUpperCase() === "TODO") todo.push(key);
  }
})(cfg, "");

const problems = [...todo.map((k) => `${k} masih TODO`)];
if (!["buka", "tercapai", "tutup"].includes(cfg.status)) problems.push(`status harus "buka", "tercapai", atau "tutup" (sekarang: ${cfg.status})`);
if (!todo.includes("closeAt") && !/[+-]07:00$/.test(cfg.closeAt)) problems.push("closeAt harus memakai zona WIB, akhiran +07:00");
if (!todo.includes("closeAt") && isNaN(new Date(cfg.closeAt))) problems.push("closeAt bukan tanggal yang valid");
for (const k of ["checkoutUrl", "checklistUrl", "releaseFormUrl"]) {
  if (!todo.includes(k) && !/^https:\/\//.test(cfg[k])) problems.push(`${k} harus diawali https://`);
}

if (problems.length) {
  console.error("Halaman Marakit Solo belum siap tayang:");
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log("solo/config.js lengkap. Halaman Marakit Solo siap tayang.");
