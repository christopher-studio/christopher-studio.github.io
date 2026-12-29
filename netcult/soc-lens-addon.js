/* soc-lens-addon.js — NETCULT「社会学の視点」レンズ (2026-12-28)
 * Data: soc-lens-data.js (window.__SOC_LENS__, keyed by NETCULT record slug).
 * This room has no MCUR/addon pattern of its own: the detail view is the
 * #sheet article rebuilt by openDetail(), with the current record's slug in
 * location.hash. This addon follows the same detail-container observation
 * approach: it watches #sheet (childList) plus a light interval, reads the
 * slug from the hash, and appends a block to .dbody using the room's own
 * detail grammar (<h3> heading + <p>), matching the sections openDetail
 * builds (hLens etc.). Language follows the room's own 'netcult-lang'
 * localStorage key (falling back to <html lang>); the room's UI ships
 * ja/en, other languages render where data exists. */
(function () {
  "use strict";
  var HEADING = {
    ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점",
    zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica",
    fr: "Un regard sociologique", de: "Ein soziologischer Blick",
    pt: "Um olhar sociológico", it: "Uno sguardo sociologico"
  };
  function lang() {
    try { return localStorage.getItem("netcult-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pick(o) { var l = lang(); return (o && (o[l] || o.en || o.ja)) || ""; }
  function slug() {
    var h = (location.hash || "").replace(/^#/, "");
    try { h = decodeURIComponent(h); } catch (e) {}
    return h;
  }
  function tryRender() {
    var sheet = document.getElementById("sheet");
    if (!sheet || !sheet.classList.contains("open")) return;
    if (sheet.querySelector(".soc-sec")) return;
    var d = window.__SOC_LENS__ || {};
    var e = d[slug()]; if (!e || !e.soc) return;
    var text = pick(e.soc); if (!text) return;
    var dbody = sheet.querySelector(".dbody");
    if (!dbody) return;
    var sec = document.createElement("div");
    sec.className = "soc-sec";
    sec.innerHTML = "<h3>" + esc(pick(HEADING)) + "</h3><p>" + esc(text) + "</p>";
    dbody.appendChild(sec);
  }
  var mo = new MutationObserver(function () { tryRender(); });
  function boot() {
    var sheet = document.getElementById("sheet");
    if (sheet) mo.observe(sheet, { childList: true });
    setInterval(tryRender, 700);
    window.addEventListener("hashchange", function () { setTimeout(tryRender, 60); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
