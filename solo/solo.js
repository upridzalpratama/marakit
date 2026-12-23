/* Halaman jualan Marakit Solo: harga dan hitung mundur WIB, link checkout + UTM, tombol melayang, dan tracking.
   Semua nilai dibaca dari solo/config.js. */
(function () {
  "use strict";

  var C = window.SOLO_CONFIG || {};
  var isSet = function (v) { return v !== undefined && v !== null && v !== "" && v !== "TODO"; };

  /* ---------- UTM ---------- */
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var utm = {};
  (function () {
    var params = new URLSearchParams(window.location.search);
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem("mk_solo_utm") || "{}"); } catch (e) { stored = {}; }
    UTM_KEYS.forEach(function (k) { var v = params.get(k) || stored[k]; if (v) utm[k] = v; });
    try { sessionStorage.setItem("mk_solo_utm", JSON.stringify(utm)); } catch (e) { /* storage tidak tersedia */ }
  })();
  function withUtm(url) {
    try {
      var u = new URL(url);
      UTM_KEYS.forEach(function (k) { if (utm[k] && !u.searchParams.has(k)) u.searchParams.set(k, utm[k]); });
      return u.toString();
    } catch (e) { return url; }
  }

  /* ---------- Analytics (pola yang sama dengan halaman utama) ---------- */
  var A = C.analytics || {};
  function loadScript(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  if (A.ga4Id) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    // page_view terkirim otomatis oleh config GA4, lengkap dengan UTM dari URL.
    window.gtag("config", A.ga4Id);
    loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(A.ga4Id));
  }
  if (A.metaPixelId) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("init", A.metaPixelId);
    window.fbq("track", "PageView");
  }
  if (A.clarityId) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    loadScript("https://www.clarity.ms/tag/" + encodeURIComponent(A.clarityId));
  }
  // Event: page_view, view_price, click_buy, click_checklist, click_waitlist.
  function track(name, params) {
    params = Object.assign({ product: C.productName, price: priceNow() }, utm, params || {});
    if (name !== "page_view" && window.gtag) window.gtag("event", name, params);
    if (window.fbq) {
      if (name === "page_view") return;
      window.fbq("trackCustom", name, params);
      if (name === "click_buy") window.fbq("track", "InitiateCheckout", { content_name: params.product, value: params.price, currency: "IDR" });
      if (name === "click_waitlist") window.fbq("track", "Lead", { content_name: params.product });
    }
    if (window.clarity) window.clarity("event", name);
    if (window.location.hostname === "localhost") console.info("[track]", name, params);
  }

  /* ---------- Harga dan tanggal ---------- */
  var WIB = "Asia/Jakarta";
  var endsAt = new Date(C.earlyEndsAt);
  function isEarly() { return Date.now() < endsAt.getTime(); }
  function priceNow() { return isEarly() ? C.priceEarly : C.priceNormal; }
  function rupiah(n) { return "Rp" + Number(n).toLocaleString("id-ID"); }
  function fmtDate(d) { return d.toLocaleDateString("id-ID", { timeZone: WIB, day: "numeric", month: "long", year: "numeric" }); }
  function fmtTime(d) { return d.toLocaleTimeString("id-ID", { timeZone: WIB, hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", "."); }
  function setText(sel, text) { document.querySelectorAll(sel).forEach(function (el) { el.textContent = text; }); }

  var contact = C.contact;
  function waUrl(text) { return "https://wa.me/" + contact.whatsapp + "?text=" + encodeURIComponent(text); }
  var onSale = isSet(C.checkoutUrl);

  function render() {
    var early = isEarly();
    document.querySelectorAll("[data-early]").forEach(function (el) { el.hidden = !early; });
    setText("[data-price-now]", rupiah(priceNow()));
    setText("[data-price-early]", rupiah(C.priceEarly));
    setText("[data-price-normal]", rupiah(C.priceNormal));
    setText("[data-early-date]", fmtDate(endsAt));
    setText("[data-early-datetime]", fmtDate(endsAt) + " pukul " + fmtTime(endsAt) + " WIB");
    setText("[data-normal-date]", fmtDate(new Date(endsAt.getTime() + 864e5)));
    // Selama link checkout belum diisi, tombol mengarah ke WhatsApp supaya tidak ada tombol mati.
    document.querySelectorAll("a[data-buy]").forEach(function (el) {
      el.textContent = onSale ? el.getAttribute("data-label").replace("{harga}", rupiah(priceNow())) : "Kabari saya saat dibuka";
      el.href = onSale ? withUtm(C.checkoutUrl) : waUrl("Halo Marakit, saya mau dikabari saat " + C.productName + " dibuka.");
      el.target = "_blank";
      el.rel = "noopener";
    });
  }
  render();

  /* ---------- Bagian yang tampil hanya kalau datanya sudah diisi ---------- */
  if (isSet(C.sales.asOf) && isSet(C.sales.count)) {
    setText("[data-sales-date]", fmtDate(new Date(C.sales.asOf + "T00:00:00+07:00")));
    setText("[data-sales-count]", Number(C.sales.count).toLocaleString("id-ID"));
    document.querySelector("[data-sales]").hidden = false;
  }
  if (isSet(C.accessDuration)) {
    setText("[data-access-text]", C.accessDuration);
    document.querySelector("[data-access]").hidden = false;
  }
  if (isSet(C.checklistUrl)) {
    var checklist = document.querySelector("a[data-checklist]");
    checklist.href = withUtm(C.checklistUrl);
    checklist.target = "_blank";
    checklist.rel = "noopener";
    checklist.addEventListener("click", function () { track("click_checklist", { location: "penutup" }); });
    document.querySelector("[data-checklist-wrap]").hidden = false;
  }
  document.querySelectorAll("a[data-contact-wa]").forEach(function (el) {
    el.href = waUrl("Halo Marakit, saya mau bertanya soal " + C.productName + ".");
    el.target = "_blank";
    el.rel = "noopener";
  });
  document.querySelectorAll("a[data-contact-email]").forEach(function (el) { el.href = "mailto:" + contact.email; el.textContent = contact.email; });
  document.querySelectorAll("a[data-buy]").forEach(function (el) {
    el.addEventListener("click", function () { track(onSale ? "click_buy" : "click_waitlist", { location: el.getAttribute("data-loc") }); });
  });

  /* ---------- Hitung mundur ke satu tanggal tetap ---------- */
  var timer = document.querySelector("[data-countdown]");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var s = Math.floor((endsAt.getTime() - Date.now()) / 1000);
    if (s < 0) { window.clearInterval(interval); render(); return; }
    var d = Math.floor(s / 86400);
    timer.textContent = (d ? d + " hari " : "") + pad(Math.floor(s % 86400 / 3600)) + " jam " + pad(Math.floor(s % 3600 / 60)) + " menit " + pad(s % 60) + " detik";
  }
  var interval;
  if (isEarly()) { interval = window.setInterval(tick, 1000); tick(); }

  /* ---------- Tombol melayang di HP ---------- */
  var float = document.querySelector(".solo-float");
  var hero = document.getElementById("hero");
  var hideZones = [document.getElementById("harga"), document.getElementById("penutup")];
  if (float && hero && "IntersectionObserver" in window) {
    var heroVisible = true, inZone = {};
    var update = function () {
      var show = !heroVisible && !Object.keys(inZone).some(function (k) { return inZone[k]; });
      float.classList.toggle("is-visible", show);
      float.setAttribute("aria-hidden", show ? "false" : "true");
      float.querySelectorAll("a").forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    };
    new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; update(); }).observe(hero);
    hideZones.forEach(function (z, i) {
      if (z) new IntersectionObserver(function (en) { inZone[i] = en[0].isIntersecting; update(); }).observe(z);
    });
  }

  /* ---------- Tracking ---------- */
  track("page_view");
  var price = document.getElementById("harga");
  if (price && "IntersectionObserver" in window) {
    var seen = false;
    var po = new IntersectionObserver(function (en) {
      if (!seen && en[0].isIntersecting) { seen = true; track("view_price"); po.disconnect(); }
    }, { threshold: 0.5 });
    po.observe(price);
  }
})();
