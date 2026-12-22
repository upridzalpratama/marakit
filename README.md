# Marakit

Landing page untuk satu produk: **AI Marketing Worksheet untuk UMKM**, satu versi seharga Rp59.000 yang berisi semua tab. Tujuan utama: pengunjung membeli lewat Lynk.id. Tujuan sekunder: pengunjung masuk daftar tunggu produk berikutnya lewat WhatsApp.

Plain HTML, CSS, dan JS tanpa build step. Bisa di-deploy ke Vercel, Netlify, Cloudflare Pages, atau hosting statis mana pun.

```
index.html          landing page produk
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
| `demoUrl` | Video demo 60 detik (YouTube, Google Drive, .mp4, atau gambar) | Modal demo menampilkan placeholder "VIDEO DEMO 60 DETIK" |
| `social.instagram`, `social.tiktok` | Akun Marakit (footer) | Link disembunyikan |
| `ga4Id`, `metaPixelId`, `clarityId` | ID tracking | Script tidak dimuat |

Gambar:
- `assets/steps/`: screenshot tab worksheet (WebP, lebar 1400px). Profil Bisnis, Jalur Kamu, Checklist Persiapan, dan Prompt Otomatis dipakai di 4 langkah section Cara Kerja (Jalur Kamu juga di frame laptop hero). Kalender Konten, Tracker Iklan, dan Tracker WhatsApp dipakai di preview bertab di section Isi Produk. Ganti file dengan nama yang sama untuk memperbarui. Semua screenshot bisa diketuk untuk dibuka ukuran penuh.

Konten yang ditandai `GANTI` di `index.html`:
- FAQ "Bisa refund?" masih disembunyikan (`hidden`) sampai kebijakan refund ditulis. Tambahkan juga ke FAQPage JSON-LD di `<head>`.
- FAQ "Apakah ada update?": pastikan jawabannya benar.
- Deskripsi singkat tiap tab di section Isi Produk.
- Harga Rp59.000 tertulis di tombol, kartu harga, sticky bar, schema Product, dan `PRICE` di `js/main.js`. Kalau harga berubah, ganti semuanya (cari `59.000` dan `59000`), lalu render ulang OG image.

## Testimoni
Komponennya sudah ada tapi disembunyikan. Untuk menampilkan, isi `CONFIG.testimonials` dengan testimoni asli (`{ quote, name, business }`) lalu set `showTestimonials: true`. Section hanya muncul kalau keduanya terpenuhi. Jangan isi dengan contoh atau nama karangan.

## Tracking

| Event | Kapan | Parameter |
|---|---|---|
| `click_buy` | Semua tombol beli (navbar, hero, harga, penutup, sticky bar) | `product`, `value` (59000), `currency`, `location`, `via` (lynk/whatsapp) |
| `click_demo` | Tombol "Lihat demo 60 detik" | `product`, `has_video` |
| `click_waitlist` | "Kabari saya" di section Segera Hadir | `product` |
| `scroll_75` | Scroll 75 persen halaman | |

Di Meta Pixel, klik beli juga dikirim sebagai `InitiateCheckout` dan daftar tunggu sebagai `Lead`.

UTM dari URL halaman (misalnya `?utm_source=tiktok`) disimpan per sesi, dikirim di setiap event, ditempel ke link Lynk.id, dan disisipkan ke pesan WhatsApp. Jadi asal pembeli tetap terlihat.

## Aturan desain dan copy
- Palette: Plum `#3A1F3D`, Plum Soft `#5A3360`, Putih `#FBFAF8`, Mint `#7FD8BE` (hanya di atas plum), Mint Deep `#1F7A63` (di latar terang), Mint Wash `#E3F6F0`, Lilac `#F1ECF3`, border `#ECE7EC`.
- Font: Plus Jakarta Sans (judul, angka), Inter (isi). Kartu radius 14px, border tipis, tanpa shadow tebal.
- Tanpa gradien, glow, partikel, atau ilustrasi robot dan otak. Animasi hanya fade-in saat scroll.
- Mobile first. Sticky bar "Beli Rp59.000" muncul di mobile setelah melewati hero.
- Bahasa Indonesia, panggil pembaca "kamu", tanpa em dash, harga ditulis lengkap (Rp59.000).
- Jangan membuat klaim hasil produk.
- Section Tentang Pembuat dan Perbandingan prompt sudah dihapus dari halaman. HTML dan CSS-nya disimpan di `archive/product/`.

## OG image
`assets/og-worksheet.png` dibuat dari `tools/og-worksheet.html`. Edit templatenya lalu jalankan `node tools/render-og.mjs` (butuh Playwright).

## Marakit Solo (marakit.com/solo)
Halaman pre-order terpisah, tidak mengubah halaman Worksheet. File ada di `solo/`:
- `solo/config.js`: satu-satunya file yang perlu diubah. Status (`buka`, `tercapai`, `tutup`), harga, jumlah pembeli, target, tanggal tutup (WIB, akhiran `+07:00`), tanggal kirim, link checkout, link checklist gratis, link formulir "Kabari saat rilis", data penjualan Marakit, kontak, dan ID analytics.
- `solo/index.html`, `solo/solo.js`, `solo/solo.css`: halaman, logika, dan style tambahan (dipakai di atas `css/styles.css`).
- Setelah tanggal tutup lewat, halaman otomatis memperlakukan status sebagai `tutup`.
- Jumlah pembeli (`buyers`) diperbarui manual, minimal sekali sehari, sesuai jumlah pembayaran di Lynk.id.

Sebelum tayang: jalankan `node tools/check-solo.mjs`. Perintah ini gagal selama masih ada nilai `TODO` di config. Supaya deploy Vercel ikut gagal kalau masih ada TODO, isi Build Command di Vercel dengan `node tools/check-solo.mjs` (catatan: ini juga menahan deploy halaman utama sampai config Solo lengkap).

Event tracking: `page_view`, `view_price`, `click_preorder`, `click_checklist`, ditambah `click_release` saat status tutup. Parameter UTM dari URL ikut ke link checkout dan checklist.

OG image: `assets/og-solo.png`, dibuat dari `tools/og-solo.html` dengan `node tools/render-og-solo.mjs`.
