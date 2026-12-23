/* Member area: tombol salin prompt dan layar penuh video. Akses diperiksa di server, bukan di sini. */
(function () {
  "use strict";
  document.querySelectorAll("[data-salin]").forEach(function (b) {
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(b.closest("[data-prompt]").querySelector("pre").textContent).then(
        function () { b.textContent = "Tersalin"; setTimeout(function () { b.textContent = "Salin"; }, 2000); },
        function () { b.textContent = "Gagal, salin manual"; });
    });
  });
  // Layar penuh untuk seluruh kotak, supaya watermark ikut tampil. iPhone tidak mendukungnya, jadi tombol disembunyikan.
  document.querySelectorAll("[data-penuh]").forEach(function (b) {
    var kotak = b.closest("[data-video]");
    if (!kotak.requestFullscreen) return;
    b.hidden = false;
    b.addEventListener("click", function () { document.fullscreenElement ? document.exitFullscreen() : kotak.requestFullscreen(); });
    document.addEventListener("fullscreenchange", function () { b.textContent = document.fullscreenElement ? "Tutup" : "Layar penuh"; });
  });
})();
