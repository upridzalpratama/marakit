/* Halaman awal: harga Marakit Solo dari solo/config.js, dan UTM diteruskan ke halaman produk. */
(function () {
  "use strict";
  var C = window.SOLO_CONFIG;
  if (C) {
    var early = Date.now() < new Date(C.earlyEndsAt).getTime();
    var price = document.querySelector("[data-solo-price]");
    var note = document.querySelector("[data-solo-note]");
    price.textContent = "Rp" + (early ? C.priceEarly : C.priceNormal).toLocaleString("id-ID");
    if (!/^https:/.test(C.checkoutUrl)) note.textContent = "segera dibuka";
  }
  var utm = new URLSearchParams();
  new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_/.test(k)) utm.set(k, v); });
  if (utm.toString()) {
    document.querySelectorAll("a[data-internal]").forEach(function (a) { a.search = utm.toString(); });
  }
})();
