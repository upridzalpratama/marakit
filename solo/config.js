/* Konfigurasi halaman jualan Marakit Solo (marakit.com/solo). Dipakai juga oleh halaman awal untuk harga.
   Nilai "TODO" wajib diisi sebelum penjualan dibuka. Cek dengan: node tools/check-solo.mjs
   Selama checkoutUrl masih TODO, tombol beli menjadi "Kabari saya saat dibuka" lewat WhatsApp. */
window.SOLO_CONFIG = {
  productName: "Marakit Solo", // pastikan ini nama produk final

  priceEarly: 99000,   // harga early release, rupiah tanpa titik
  priceNormal: 149000, // harga setelah earlyEndsAt
  // Batas harga early release, WIB. Halaman otomatis pindah ke priceNormal setelah waktu ini.
  // Harga di Lynk.id TIDAK ikut berubah: ganti manual pada 2 Februari 2027.
  earlyEndsAt: "2027-02-01T23:59:00+07:00",

  checkoutUrl: "TODO",  // checkout Marakit Solo Rp99.000 di Lynk.id
  checklistUrl: "TODO", // produk gratis "Checklist 7 langkah" di Lynk.id

  accessDuration: "TODO", // jawaban FAQ "Berapa lama aksesnya?", misalnya "Selama kelas ini tersedia."

  // "Sampai [tanggal], Marakit sudah menjual [jumlah] produk."
  sales: {
    asOf: "TODO", // format: "2026-12-22"
    count: "TODO" // angka asli
  },

  contact: {
    whatsapp: "6281220694447", // format internasional tanpa +
    email: "hello@marakit.com"
  },

  // Kosong berarti tidak dimuat.
  analytics: { ga4Id: "", metaPixelId: "", clarityId: "" }
};
