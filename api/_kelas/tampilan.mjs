// HTML member area. Semua data dari luar wajib lewat h().
export const h = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const WA = "https://wa.me/6281220694447?text=" + encodeURIComponent("Halo Marakit, saya butuh bantuan masuk kelas.");
const tombol = (aksi, label, kelas = "btn--secondary btn--sm", isi = "") =>
  `<form method="post" action="${aksi}">${isi}<button class="btn ${kelas}">${label}</button></form>`;

export function halaman(judul, isi, sesi, admin = false) {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${h(judul)} | Kelas Marakit Solo</title>
  <meta name="theme-color" content="#3A1F3D">
  <link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;600&display=swap">
  <link rel="stylesheet" href="/css/styles.css">
  <link rel="stylesheet" href="/css/kelas.css">
</head>
<body class="kelas">
  <a class="skip-link" href="#main">Langsung ke konten</a>
  <header class="kelas-top">
    <div class="container kelas-top__inner">
      <a class="brand brand--light" href="/kelas" aria-label="Kelas Marakit Solo">
        <img class="brand__mark" src="/assets/brand/logo-mark.webp" alt="" width="36" height="36">
        <span class="brand__text"><img class="brand__word" src="/assets/brand/wordmark-white.webp" alt="Marakit" width="99" height="20"></span>
      </a>
      ${sesi ? `<div class="kelas-top__aksi">${admin ? '<a href="/kelas/admin">Admin</a>' : ""}<form method="post" action="/kelas/keluar"><button>Keluar</button></form></div>` : ""}
    </div>
  </header>
  <main id="main" class="container kelas-main">
${isi}
  </main>
  <footer class="container kelas-kaki"><p>Butuh bantuan? <a href="${WA}" target="_blank" rel="noopener">Hubungi kami lewat WhatsApp</a>.</p></footer>
  <script src="/js/kelas.js"></script>
</body>
</html>`;
}

export const pesan = (judul, teks, tautan = "") => `<div class="kelas-sempit"><h1>${h(judul)}</h1><p>${h(teks)}</p>${tautan}</div>`;

export const masuk = (galat = "") => `<div class="kelas-sempit">
  <h1>Masuk kelas</h1>
  <p>Masukkan email yang dipakai saat membayar. Kami kirim link untuk masuk, tanpa password.</p>
  ${galat ? `<p class="kelas-galat" role="alert">${h(galat)}</p>` : ""}
  <form class="kelas-form" method="post" action="/kelas/masuk">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="email" maxlength="254" required>
    <button class="btn btn--deep btn--block">Kirim link masuk</button>
  </form>
  <p>Belum punya akses? <a href="/solo">Lihat Marakit Solo</a>.</p>
</div>`;

// Tombol konfirmasi mencegah link sekali pakai terpakai oleh pemindai email.
export const konfirmasi = (token) => `<div class="kelas-sempit">
  <h1>Satu langkah lagi</h1>
  <p>Klik tombol ini untuk membuka kelasmu.</p>
  <form method="post" action="/kelas/konfirmasi"><input type="hidden" name="token_hash" value="${h(token)}"><button class="btn btn--deep btn--block">Masuk kelas</button></form>
</div>`;

export const bukanPembeli = (email, klaim, galat = "") => `<div class="kelas-sempit">
  <h1>Email ini belum punya akses</h1>
  <p>Kamu masuk sebagai <strong>${h(email)}</strong>, dan belum ada pembelian Marakit Solo dengan email ini.</p>
  <a class="btn btn--deep btn--block" href="/solo">Lihat Marakit Solo</a>
  <section class="card kelas-klaim">
    <h2>Sudah bayar pakai email lain?</h2>
    ${klaim ? `<p>Klaim untuk pesanan <strong>${h(klaim.nomor_pesanan)}</strong> sudah kami terima. Kami periksa paling lambat 1 hari kerja.</p>` : `
    <p>Isi data pesananmu. Kami periksa paling lambat 1 hari kerja, lalu akses dipindah ke ${h(email)}.</p>
    ${galat ? `<p class="kelas-galat" role="alert">${h(galat)}</p>` : ""}
    <form class="kelas-form" method="post" action="/kelas/klaim">
      <label for="nomor">Nomor pesanan Lynk.id</label>
      <input id="nomor" name="nomor_pesanan" maxlength="100" required>
      <label for="lama">Email yang dipakai saat membayar</label>
      <input id="lama" name="email_lama" type="email" maxlength="254" required>
      <button class="btn btn--secondary btn--block">Kirim klaim</button>
    </form>`}
  </section>
</div>`;

export const daftar = (nama, modul, selesai) => `<h1>Halo${nama ? ", " + h(nama) : ""}</h1>
  <p>${selesai.size} dari ${modul.length} modul selesai.</p>
  <progress class="kelas-progres" value="${selesai.size}" max="${modul.length}" aria-label="Progres kelas"></progress>
  <ol class="kelas-daftar">
    ${modul.map((m) => `<li><a class="card" href="/kelas/modul/${m.id}">
      <span class="kelas-nomor">${m.id}</span>
      <span class="kelas-daftar__teks"><strong>${h(m.judul)}</strong><span>${h(m.hasil)}</span></span>
      ${selesai.has(m.id) ? '<span class="kelas-selesai">Selesai</span>' : ""}
    </a></li>`).join("\n    ")}
  </ol>`;

export const modul = (m, video, email, sudah) => `<p><a href="/kelas">Semua modul</a></p>
  <h1>${m.id}. ${h(m.judul)}</h1>
  <p>Setelah modul ini kamu punya: ${h(m.hasil)}.</p>
  ${video ? `<div class="kelas-video" data-video>
    <iframe src="${h(video)}" title="Video modul ${m.id}" allow="autoplay; encrypted-media; picture-in-picture"></iframe>
    <span class="kelas-video__tanda" aria-hidden="true">${h(email)}</span>
    <button type="button" class="kelas-video__penuh" data-penuh hidden>Layar penuh</button>
  </div>` : '<p class="kelas-kosong">Video modul ini belum tersedia.</p>'}
  ${m.file.length ? `<section><h2>Lembar kerja</h2><ul class="kelas-file">${m.file.map((f, i) => `<li><a href="/kelas/modul/${m.id}/file/${i}">Unduh ${h(f.nama)}</a></li>`).join("")}</ul></section>` : ""}
  ${m.prompt.length ? `<section><h2>Prompt siap salin</h2>${m.prompt.map((p) => `<article class="card kelas-prompt" data-prompt><div class="kelas-prompt__atas"><h3>${h(p.judul)}</h3><button type="button" class="btn btn--secondary btn--sm" data-salin>Salin</button></div><pre>${h(p.isi)}</pre></article>`).join("")}</section>` : ""}
  <div class="kelas-aksi">
    ${sudah
      ? `<span class="kelas-selesai">Modul ini selesai</span>${tombol(`/kelas/modul/${m.id}/batal`, "Tandai belum selesai")}`
      : tombol(`/kelas/modul/${m.id}/selesai`, "Tandai selesai", "btn--deep")}
    ${m.id < 7 ? `<a class="btn btn--secondary" href="/kelas/modul/${m.id + 1}">Modul berikutnya</a>` : ""}
  </div>`;

const KABAR = {
  tambah: "Pembeli ditambahkan.", ganda: "Nomor pesanan itu sudah tercatat. Tidak ada yang ditambahkan.",
  isian: "Isi nomor pesanan dan email yang benar.", status: "Status diperbarui.", ditolak: "Klaim ditolak.", ok: "Klaim disetujui. Akses pindah ke email baru.",
  klaim_tidak_ada: "Klaim itu sudah diproses.", pesanan_tidak_ada: "Nomor pesanan tidak ada di daftar pembeli. Cek di Lynk.id, tambahkan pembelinya, lalu setujui lagi.",
  pesanan_tidak_aktif: "Pesanan itu tidak berstatus lunas.", email_lama_beda: "Email lama tidak cocok dengan email di pesanan itu.",
};
export const admin = (pembeli, klaim, kabar) => {
  const id = (v) => `<input type="hidden" name="id" value="${h(v)}">`;
  return `<h1>Admin kelas</h1>
  ${KABAR[kabar] ? `<p class="kelas-kabar" role="status">${KABAR[kabar]}</p>` : ""}
  <section><h2>Klaim menunggu (${klaim.length})</h2>
    ${klaim.length ? klaim.map((k) => `<article class="card kelas-baris"><div><strong>${h(k.nomor_pesanan)}</strong><span>Email lama: ${h(k.email_lama)}</span><span>Email baru: ${h(k.email_baru)}</span></div><div class="kelas-aksi">${tombol("/kelas/admin/setujui", "Setujui", "btn--deep btn--sm", id(k.id))}${tombol("/kelas/admin/tolak", "Tolak", undefined, id(k.id))}</div></article>`).join("") : "<p>Tidak ada klaim.</p>"}
  </section>
  <section><h2>Tambah pembeli</h2>
    <form class="kelas-form card" method="post" action="/kelas/admin/tambah">
      <label for="a-nomor">Nomor pesanan</label><input id="a-nomor" name="nomor_pesanan" maxlength="100" required>
      <label for="a-email">Email</label><input id="a-email" name="email" type="email" maxlength="254" required>
      <label for="a-nama">Nama</label><input id="a-nama" name="nama" maxlength="100">
      <button class="btn btn--deep">Tambah</button>
    </form>
  </section>
  <section><h2>Pembeli (${pembeli.length})</h2>
    ${pembeli.map((p) => `<article class="card kelas-baris"><div><strong>${h(p.nama || p.email)}</strong><span>${h(p.email)}</span><span>Pesanan ${h(p.nomor_pesanan)}, ${h(p.status)}</span></div>${p.status === "lunas" ? tombol("/kelas/admin/cabut", "Cabut akses", undefined, id(p.id)) : tombol("/kelas/admin/pulihkan", "Aktifkan", undefined, id(p.id))}</article>`).join("")}
  </section>`;
};
