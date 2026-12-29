/* psych-lens-addon.js — NETCULT「心理学の視点」レンズ (2026-12-28)
 * Data: psych-lens-data.js (window.__PSYCH_LENS__, keyed by NETCULT record slug).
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
    ja: "心理学の視点", en: "A Psychology Lens", ko: "심리학의 시점",
    zh: "心理学视角", zht: "心理學視角", es: "Una mirada psicológica",
    fr: "Un regard psychologique", de: "Ein psychologischer Blick",
    pt: "Um olhar psicológico", it: "Uno sguardo psicologico"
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
    if (sheet.querySelector(".psych-sec")) return;
    var d = window.__PSYCH_LENS__ || {};
    var e = d[slug()]; if (!e || !e.psych) return;
    var text = pick(e.psych); if (!text) return;
    var dbody = sheet.querySelector(".dbody");
    if (!dbody) return;
    var sec = document.createElement("div");
    sec.className = "psych-sec";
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
