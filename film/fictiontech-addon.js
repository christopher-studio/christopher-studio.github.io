/* fictiontech-addon.js — 「空想技術を科学で測る」視点 + サウンドトラック逆リンク (FILM)
   Adds to the film detail view (#detail .detail-inner):
   1) a "Fictional Tech, Measured by Science" section (topic-queue #2247 lane)
   2) a "Soundtrack" section for the 17 films cross-referenced from the SOUND room
      (SOUND data-media-use.js filmTmdbId; receiving slot requested by the
      sound-expansion lane, 2026-12-26).
   The page body keeps openDetail/currentDetail inside an IIFE, so — exactly like
   elements-addon.js — the current film is identified from the .tmdb-note text
   ("TMDB ID <n>") and rendering is driven by a MutationObserver on #detail.
   Data: fictiontech-data.js (window.__FICTECH__), lazy-loaded on first open. */
(function () {
  "use strict";
  var DATA_URL = "fictiontech-data.js";
  var loading = false, pending = [];
  function lang() {
    try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function FT() { return window.__FICTECH__ || null; }
  function ensureData(cb) {
    if (FT()) { cb(); return; }
    pending.push(cb);
    if (loading) return;
    loading = true;
    var s = document.createElement("script");
    s.src = DATA_URL; s.async = false;
    s.onload = function () { loading = false; var q = pending; pending = []; q.forEach(function (f) { f(); }); };
    s.onerror = function () { loading = false; pending = []; };
    document.head.appendChild(s);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pick(o) { var l = lang(); return (o && (o[l] || o.en || o.ja)) || ""; }
  var style = document.createElement("style");
  style.textContent = [
    ".ft-tech{font-weight:700;margin:10px 0 4px}",
    ".ft-tech:first-of-type{margin-top:2px}",
    ".ft-land{margin-top:6px}",
    ".ft-song{margin:2px 0}",
    ".ft-songlink{display:inline-block;margin-top:8px}"
  ].join("\n");
  document.head.appendChild(style);
  function currentTmdb(detail) {
    var note = detail.querySelector(".tmdb-note");
    if (!note) return null;
    var m = /TMDB ID\s+(\d+)/.exec(note.textContent || "");
    return m ? +m[1] : null;
  }
  function techHtml(d, tmdb) {
    var list = d.works && d.works[String(tmdb)];
    if (!list || !list.length) return "";
    var html = "";
    list.forEach(function (e) {
      html += '<div class="ft-tech">' + esc(pick(e.tech)) + "</div>";
      e.parts.forEach(function (p) {
        html += "<p><b>" + esc(pick(p.n)) + "</b> — " + esc(pick(p.s)) + "</p>";
      });
      html += '<p class="ft-land">' + esc(pick(e.land)) + "</p>";
    });
    return '<div class="d-sec ft-sec"><h3>' + esc(pick(d.ui.heading)) + "</h3>" + html + "</div>";
  }
  function soundHtml(d, tmdb) {
    var st = d.soundtrack && d.soundtrack[String(tmdb)];
    if (!st) return "";
    return '<div class="d-sec ft-snd"><h3>' + esc(pick(d.ui.soundHeading)) + "</h3>" +
      '<p class="ft-song"><b>' + esc(st.title) + "</b> — " + esc(st.composer) + "</p>" +
      "<p>" + esc(pick(d.ui.soundNote)) + "</p>" +
      '<a class="ft-songlink" href="../sound/">' + esc(pick(d.ui.soundLink)) + "</a></div>";
  }
  var renderedFor = null;
  function render(tmdb) {
    ensureData(function () {
      var d = FT(); if (!d) return;
      var detail = document.getElementById("detail");
      if (!detail || currentTmdb(detail) !== tmdb) return; // detail changed while loading
      var inner = detail.querySelector(".detail-inner");
      if (!inner) return;
      var html = techHtml(d, tmdb) + soundHtml(d, tmdb);
      inner.querySelectorAll(".ft-sec,.ft-snd").forEach(function (x) { x.remove(); });
      if (html) inner.insertAdjacentHTML("beforeend", html);
      renderedFor = tmdb + "|" + lang();
    });
  }
  function tick() {
    var detail = document.getElementById("detail");
    if (!detail) return;
    var open = detail.classList.contains("on") || detail.classList.contains("open");
    if (!open) { renderedFor = null; return; }
    var tmdb = currentTmdb(detail);
    if (tmdb == null) return;
    var key = tmdb + "|" + lang();
    if (renderedFor === key && detail.querySelector(".ft-sec,.ft-snd")) return;
    render(tmdb);
  }
  var mo = new MutationObserver(function () { tick(); });
  function arm() {
    var detail = document.getElementById("detail");
    if (detail) mo.observe(detail, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    document.addEventListener("studio-lang-change", function () { renderedFor = null; tick(); });
    tick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();
