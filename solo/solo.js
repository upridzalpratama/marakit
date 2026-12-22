/* Halaman pre-order Marakit Solo: status, hitung mundur WIB, link checkout + UTM, tombol melayang, dan tracking.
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
  // Event: page_view, view_price, click_preorder, click_checklist.
  function track(name, params) {
    params = Object.assign({ product: C.productName || "Marakit Solo", status: currentStatus() }, utm, params || {});
    if (name !== "page_view" && window.gtag) window.gtag("event", name, params);
    if (window.fbq) {
      if (name === "page_view") return;
      window.fbq("trackCustom", name, params);
      if (name === "click_preorder") window.fbq("track", "InitiateCheckout", { content_name: params.product, value: C.pricePreorder, currency: "IDR" });
    }
    if (window.clarity) window.clarity("event", name);
    if (window.location.hostname === "localhost") console.info("[track]", name, params);
  }

  /* ---------- Format ---------- */
  function rupiah(n) { return "Rp" + Number(n).toLocaleString("id-ID"); }
  var closeAt = isSet(C.closeAt) ? new Date(C.closeAt) : null;
  if (closeAt && isNaN(closeAt.getTime())) closeAt = null;
  var shipBy = isSet(C.shipBy) ? new Date(C.shipBy + (C.shipBy.length === 10 ? "T00:00:00+07:00" : "")) : null;
  if (shipBy && isNaN(shipBy.getTime())) shipBy = null;
  var WIB = "Asia/Jakarta";
  function fmtDate(d) { return d.toLocaleDateString("id-ID", { timeZone: WIB, weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
  function fmtDateTime(d) {
    var time = d.toLocaleTimeString("id-ID", { timeZone: WIB, hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", ".");
    return fmtDate(d) + " pukul " + time + " WIB";
  }
  function setText(sel, text) { document.querySelectorAll(sel).forEach(function (el) { el.textContent = text; }); }

  /* ---------- Status ---------- */
  // Status dari config, tapi setelah closeAt lewat halaman selalu dianggap tutup.
  function currentStatus() {
    if (closeAt && Date.now() >= closeAt.getTime()) return "tutup";
    return ["buka", "tercapai", "tutup"].indexOf(C.status) >= 0 ? C.status : "buka";
  }

  function render() {
    var status = currentStatus();
    document.body.setAttribute("data-status", status);
    document.querySelectorAll("[data-when]").forEach(function (el) { el.hidden = el.getAttribute("data-when") !== status; });
    document.querySelectorAll("[data-when-not]").forEach(function (el) { el.hidden = el.getAttribute("data-when-not") === status; });

    var buyers = Number(C.buyers) || 0, target = Number(C.target) || 10;
    setText("[data-buyers]", String(buyers));
    setText("[data-target]", String(target));
    document.querySelectorAll("[data-progress]").forEach(function (el) { el.style.width = Math.min(100, buyers / target * 100) + "%"; });
    if (isSet(C.pricePreorder)) setText("[data-price-preorder]", rupiah(C.pricePreorder));
    if (isSet(C.priceRelease)) setText("[data-price-release]", rupiah(C.priceRelease));
    if (closeAt) setText("[data-close-text]", fmtDateTime(closeAt));
    if (shipBy) setText("[data-ship-text]", fmtDate(shipBy));
    if (isSet(C.sales && C.sales.asOf)) {
      var asOf = new Date(C.sales.asOf + "T00:00:00+07:00");
      if (!isNaN(asOf.getTime())) setText("[data-sales-date]", asOf.toLocaleDateString("id-ID", { timeZone: WIB, day: "numeric", month: "long", year: "numeric" }));
    }
    if (isSet(C.sales && C.sales.count)) setText("[data-sales-count]", String(C.sales.count));

    // Tombol pre-order. Saat tutup: "Kabari saat rilis" ke formulir, tanpa link checkout.
    document.querySelectorAll("a[data-preorder]").forEach(function (el) {
      if (status === "tutup") {
        el.textContent = "Kabari saat rilis";
        el.setAttribute("href", isSet(C.releaseFormUrl) ? C.releaseFormUrl : "#");
        el.setAttribute("data-kind", "release");
      } else {
        el.textContent = el.getAttribute("data-label-open").replace("Rp149.000", rupiah(C.pricePreorder || 149000));
        el.setAttribute("href", isSet(C.checkoutUrl) ? withUtm(C.checkoutUrl) : "#");
        el.setAttribute("data-kind", "checkout");
      }
      var external = /^https?:/.test(el.getAttribute("href"));
      if (external) { el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener"); }
      else { el.removeAttribute("target"); el.removeAttribute("rel"); }
    });
    return status;
  }

  var lastStatus = render();

  // Link checklist gratis
  document.querySelectorAll("a[data-checklist]").forEach(function (el) {
    if (isSet(C.checklistUrl)) { el.href = withUtm(C.checklistUrl); el.target = "_blank"; el.rel = "noopener"; }
    el.addEventListener("click", function () { track("click_checklist", { location: "penutup" }); });
  });

  // Kontak
  var contact = C.contact || {};
  document.querySelectorAll("a[data-contact-wa]").forEach(function (el) {
    if (isSet(contact.whatsapp)) {
      el.href = "https://wa.me/" + contact.whatsapp + "?text=" + encodeURIComponent("Halo Marakit, saya mau bertanya soal pre-order " + (C.productName || "Marakit Solo") + ".");
      el.target = "_blank"; el.rel = "noopener";
    } else { el.hidden = true; }
  });
  document.querySelectorAll("a[data-contact-email]").forEach(function (el) {
    if (isSet(contact.email)) { el.href = "mailto:" + contact.email; el.textContent = contact.email; }
  });

  document.querySelectorAll("a[data-preorder]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (el.getAttribute("href") === "#") e.preventDefault(); // link belum diisi di config
      track(el.getAttribute("data-kind") === "release" ? "click_release" : "click_preorder", { location: el.getAttribute("data-loc") });
    });
  });

  /* ---------- Hitung mundur ke satu tanggal tetap (WIB) ---------- */
  var cd = document.querySelectorAll("[data-countdown]");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    if (!closeAt) return;
    var ms = closeAt.getTime() - Date.now();
    if (ms <= 0) {
      cd.forEach(function (el) { el.textContent = "pre-order sudah ditutup"; });
      if (lastStatus !== "tutup") lastStatus = render();
      return;
    }
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    var text = (d ? d + " hari " : "") + pad(h) + " jam " + pad(m) + " menit " + pad(sec) + " detik";
    cd.forEach(function (el) { el.textContent = text; });
  }
  tick();
  if (closeAt) window.setInterval(tick, 1000);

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
