/* Konfigurasi halaman pre-order Marakit Solo (marakit.com/solo).
   Semua nilai yang bisa berubah ada di sini. Nilai "TODO" wajib diisi sebelum tayang:
   jalankan `node tools/check-solo.mjs`, yang gagal selama masih ada TODO. */
window.SOLO_CONFIG = {
  // "buka": semua tombol aktif.
  // "tercapai": muncul teks "Target tercapai, produk sedang dibuat", tombol tetap aktif sampai penutupan.
  // "tutup": tombol jadi "Kabari saat rilis" ke formulir, tidak ada link checkout pre-order.
  // Setelah closeAt lewat, halaman otomatis memperlakukan status sebagai "tutup".
  status: "buka",

  productName: "Marakit Solo", // pastikan ini nama produk final

  pricePreorder: 149000, // rupiah, tanpa titik
  priceRelease: 199000,

  buyers: 0,   // jumlah pembayaran di Lynk.id, diperbarui manual minimal sekali sehari
  target: 10,

  // Tanggal dan jam penutupan pre-order, waktu WIB. Format: "2027-01-05T23:59:00+07:00"
  closeAt: "TODO",
  // Tanggal kirim paling lambat kalau target tercapai. Format: "2027-01-19"
  shipBy: "TODO",

  checkoutUrl: "TODO",    // checkout produk pre-order Rp149.000 di Lynk.id
  checklistUrl: "TODO",   // produk gratis "Checklist 7 langkah" di Lynk.id
  releaseFormUrl: "TODO", // formulir "Kabari saat rilis" (dipakai saat status tutup)

  // Bagian "Siapa yang membuat": "Sampai [tanggal], Marakit sudah menjual [jumlah] produk."
  sales: {
    asOf: "TODO",  // tanggal data, format: "2026-12-22"
    count: "TODO"  // jumlah produk terjual, angka asli
  },

  // Kontak untuk pertanyaan, refund, dan permintaan hapus data
  contact: {
    whatsapp: "6281220694447", // format internasional tanpa +
    email: "hello@marakit.com"
  },

  // Analytics, sama seperti halaman utama. Kosong berarti tidak dimuat.
  analytics: {
    ga4Id: "",
    metaPixelId: "",
    clarityId: ""
  }
};
