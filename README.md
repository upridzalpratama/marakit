# Marakit

Landing page untuk satu produk: **AI Marketing Worksheet untuk UMKM**, satu versi seharga Rp59.000 yang berisi semua tab. Tujuan utama: pengunjung membeli lewat Lynk.id. Tujuan sekunder: pengunjung masuk daftar tunggu produk berikutnya lewat WhatsApp.

Plain HTML, CSS, dan JS tanpa build step. Bisa di-deploy ke Vercel, Netlify, Cloudflare Pages, atau hosting statis mana pun.

```
index.html          halaman awal: penjelasan singkat dua produk (css/home.css, js/home.js)
worksheet/index.html halaman jualan AI Marketing Worksheet
solo/               halaman jualan Marakit Solo
api/, supabase/     member area Marakit Solo di /kelas
css/styles.css      design token dan komponen
js/main.js          CONFIG, link Lynk.id + UTM, demo modal, daftar tunggu, menu mobile, sticky bar, tracking
js/fx.js            fade-in halus saat scroll (mati kalau "kurangi gerakan" aktif)
assets/             logo (brand/), favicon, OG image, gambar produk
archive/            landing page layanan agensi yang lama (lihat archive/README.md)
en/index.html       redirect ke halaman utama (halaman Inggris lama ada di arsip)
tools/              template dan script render OG image
```

Preview lokal: `npx serve .` lalu buka http://localhost:3000.

## Wajib diisi sebelum launch

Semua di `js/main.js`, objek `CONFIG`:

| Kunci | Isi | Kalau masih kosong |
|---|---|---|
| `lynkUrl` | Halaman checkout Lynk.id (sudah diisi: `lynk.id/upridzal/17vdrmmmrpx4/checkout`) | Kalau dikosongkan, tombol beli membuka WhatsApp dengan pesan "mau beli AI Marketing Worksheet" |
| `demoUrl` | Video demo 60 detik (YouTube, Google Drive, .mp4, atau gambar) | Tombol demo disembunyikan |
| `social.instagram`, `social.tiktok` | Akun Marakit (footer) | Link disembunyikan |
| `ga4Id`, `metaPixelId`, `clarityId` | ID tracking | Script tidak dimuat |

Gambar:
- `assets/steps/`: screenshot tab worksheet (WebP, lebar 1400px). Profil Bisnis, Jalur Kamu, Checklist Persiapan, dan Prompt Otomatis dipakai di 4 langkah section Cara Kerja (Jalur Kamu juga di frame laptop hero). Kalender Konten, Tracker Iklan, dan Tracker WhatsApp dipakai di preview bertab di section Isi Produk. Ganti file dengan nama yang sama untuk memperbarui. Semua screenshot bisa diketuk untuk dibuka ukuran penuh.

Konten yang ditandai `GANTI` di `worksheet/index.html`:
- Garansi atau refund (`.lp-guarantee` di kartu harga) disembunyikan sampai kebijakannya ditulis.
- FAQ "Apakah ada update?": pastikan jawabannya benar.
- Deskripsi singkat tiap tab di section Harga.
- Harga Rp59.000 tertulis di tombol, kartu harga, sticky bar, schema Product, dan `PRICE` di `js/main.js`. Kalau harga berubah, ganti semuanya (cari `59.000` dan `59000`), lalu render ulang OG image.

## Struktur halaman Worksheet
Mengikuti kerangka 17 langkah Sabri Suby: sapaan audiens, janji, penjelasan, masalah, kenapa cara lain gagal, solusi bernama ("Sistem Isi Sekali"), manfaat, bukti, penawaran, harga, langkah setelah klik, FAQ, lalu PS. Aturannya:
- Satu ide utama: "AI belum kenal usahamu, jadi kenalkan sekali." Kalimat yang tidak mendukung ide ini dihapus.
- Nada seperti ngobrol: "kamu", "nggak", kalimat pendek, tanpa istilah marketing yang tidak dijelaskan.
- Pakai fakta dari worksheet, bukan pujian. Kalender Konten berupa rencana kosong yang diisi pembeli, dan sebagian prompt butuh input tambahan.
- Setiap klaim harus punya bukti di halaman. Kalau tidak ada buktinya, hapus klaimnya.
- Judul tiap section harus tetap masuk akal kalau dibaca sendiri dari atas ke bawah.
- Contoh prompt di hero disalin dari tab Prompt Otomatis. Jangan diganti dengan teks karangan.
- Screenshot punya versi kecil `-700.webp` untuk HP. Kalau screenshot diganti, ganti keduanya.

## Testimoni
Komponennya sudah ada tapi disembunyikan. Untuk menampilkan, isi `CONFIG.testimonials` dengan testimoni asli (`{ quote, name, business }`) lalu set `showTestimonials: true`. Section hanya muncul kalau keduanya terpenuhi. Jangan isi dengan contoh atau nama karangan.

## Tracking

| Event | Kapan | Parameter |
|---|---|---|
| `click_buy` | Semua tombol beli (navbar, hero, harga, penutup, sticky bar) | `product`, `value` (59000), `currency`, `location`, `via` (lynk/whatsapp) |
| `click_demo` | Tombol "Lihat demo 60 detik" | `product`, `has_video` |
| `scroll_75` | Scroll 75 persen halaman | |

Di Meta Pixel, klik beli juga dikirim sebagai `InitiateCheckout`.

UTM dari URL halaman (misalnya `?utm_source=tiktok`) disimpan per sesi, dikirim di setiap event, ditempel ke link Lynk.id, dan disisipkan ke pesan WhatsApp. Jadi asal pembeli tetap terlihat.

## Aturan desain dan copy
- Palette: Plum `#3A1F3D`, Plum Soft `#5A3360`, Putih `#FBFAF8`, Mint `#7FD8BE` (hanya di atas plum), Mint Deep `#1F7A63` (di latar terang), Mint Wash `#E3F6F0`, Lilac `#F1ECF3`, border `#ECE7EC`.
- Font: Plus Jakarta Sans (judul, angka), Inter (isi), disimpan di `assets/fonts/` supaya halaman cepat. Kartu radius 14px, border tipis, tanpa shadow tebal.
- Tanpa gradien, glow, partikel, atau ilustrasi robot dan otak. Animasi hanya fade-in saat scroll.
- Mobile first. Sticky bar "Beli Rp59.000" muncul di mobile setelah melewati hero.
- Bahasa Indonesia, panggil pembaca "kamu", tanpa em dash, harga ditulis lengkap (Rp59.000).
- Jangan membuat klaim hasil produk.
- Section Tentang Pembuat dan Perbandingan prompt sudah dihapus dari halaman. HTML dan CSS-nya disimpan di `archive/product/`.

## OG image
`assets/og-worksheet.png` dibuat dari `tools/og-worksheet.html`. Edit templatenya lalu jalankan `node tools/render-og.mjs` (butuh Playwright).

## Marakit Solo (marakit.com/solo)

Harga, batas waktu, link, dan data penjualan ada di `solo/config.js`. Halaman awal memakai harga yang sama.

- Selama `checkoutUrl` masih `TODO`, tombol beli menjadi "Kabari saya saat dibuka" (WhatsApp).
- Data penjualan, lama akses, dan link checklist disembunyikan selama nilainya masih `TODO`.
- Harga di halaman naik otomatis setelah `earlyEndsAt`. **Harga di Lynk.id harus diganti manual pada 2 Februari 2027.**
- Event: `page_view`, `view_price`, `click_buy`, `click_checklist`, `click_waitlist`.
- `node tools/check-solo.mjs` gagal selama masih ada `TODO`. Jalankan sebelum membuka penjualan. Kalau dipasang sebagai Build Command di Vercel, semua halaman ikut tertahan sampai config lengkap.

## Member area (marakit.com/kelas)

Satu fungsi server (`api/kelas.mjs`) melayani semua halaman `/kelas` dan memeriksa akses di setiap permintaan. Selama variabel di bawah belum diisi, `/kelas` menampilkan "Kelas belum dibuka".

### Pengaturan

1. Buat project Supabase, lalu jalankan `supabase/kelas.sql` di SQL Editor.
2. Authentication > SMTP: pakai SMTP sendiri, misalnya Resend. Email bawaan Supabase hanya untuk uji coba.
3. Authentication > URL Configuration: Site URL `https://marakit.com`.
4. Authentication > Email Templates: di template **Magic Link** dan **Confirm signup**, pakai link ini:
   `{{ .SiteURL }}/kelas/konfirmasi?token_hash={{ .TokenHash }}`
5. Vercel > Settings > Environment Variables, lalu deploy ulang:

| Nama | Isi |
| --- | --- |
| `SUPABASE_URL` | URL project |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key. Rahasia, jangan masuk Git |
| `SESSION_SECRET` | teks acak minimal 32 karakter, misalnya dari `openssl rand -hex 32` |
| `ADMIN_EMAILS` | email admin, pisahkan dengan koma |
| `BUNNY_LIBRARY_ID`, `BUNNY_TOKEN_KEY` | dari Bunny Stream, dengan Embed View Token Authentication aktif |

6. Isi materi: unggah file ke bucket privat `kelas`, lalu isi kolom `video_id`, `file`, dan `prompt` di tabel `modul`.

Admin ada di `/kelas/admin`: tambah pembeli, cabut akses, dan setujui klaim.

### Belum dibuat: webhook Lynk.id

Perlu contoh payload asli dan cara verifikasi dari dashboard Lynk.id dulu. Sampai itu ada, pembeli ditambahkan manual di halaman admin, jadi akses belum aktif otomatis.

### Tes

- `node --test tests/kelas.test.mjs`: akses belum login, bukan pembeli, pembeli, admin, cookie palsu.
- `tests/rls.sql`: aturan database, dijalankan di Postgres kosong.
