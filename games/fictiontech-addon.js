/* fictiontech-addon.js — 「空想技術を科学で測る」視点 (GAMES)
   Adds a "Fictional Tech, Measured by Science" section to the game detail sheet.
   The page body keeps openDetail inside an IIFE, so the current game is
   identified from the sheet's hero image path (img/<game-id>.jpg — an exact ID
   anchor, no title matching) and rendering is driven by a MutationObserver
   on #sheet, the same pattern as the FILM elements-addon.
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
    ".ft-land{margin-top:6px}"
  ].join("\n");
  document.head.appendChild(style);
  function currentId(sheet) {
    var img = sheet.querySelector(".hero img");
    if (!img) return null;
    var m = /(?:^|\/)img\/(g\d+)\.(?:jpg|jpeg|png|webp)/.exec(img.getAttribute("src") || "");
    return m ? m[1] : null;
  }
  var renderedFor = null;
  function render(id) {
    ensureData(function () {
      var d = FT(); if (!d || !d.works) return;
      var sheet = document.getElementById("sheet");
      if (!sheet || currentId(sheet) !== id) return; // sheet changed while loading
      var body = sheet.querySelector(".body");
      if (!body) return;
      var list = d.works[String(id)];
      body.querySelectorAll(".ft-sec").forEach(function (x) { x.remove(); });
      if (list && list.length) {
        var html = "";
        list.forEach(function (e) {
          html += '<div class="ft-tech">' + esc(pick(e.tech)) + "</div>";
          e.parts.forEach(function (p) {
            html += "<p><b>" + esc(pick(p.n)) + "</b> — " + esc(pick(p.s)) + "</p>";
          });
          html += '<p class="ft-land">' + esc(pick(e.land)) + "</p>";
        });
        var sec = document.createElement("section");
        sec.className = "blk ft-sec";
        sec.innerHTML = "<h3>" + esc(pick(d.ui.heading)) + "</h3>" + html;
        body.appendChild(sec);
      }
      renderedFor = id + "|" + lang();
    });
  }
  function tick() {
    var sheet = document.getElementById("sheet");
    if (!sheet) return;
    var ov = document.getElementById("overlay");
    if (!ov || !ov.classList.contains("open")) { renderedFor = null; return; }
    var id = currentId(sheet);
    if (!id) return;
    var key = id + "|" + lang();
    if (renderedFor === key && sheet.querySelector(".ft-sec")) return;
    if (renderedFor === key && FT() && !(FT().works || {})[id]) return;
    render(id);
  }
  var mo = new MutationObserver(function () { tick(); });
  function arm() {
    var sheet = document.getElementById("sheet");
    if (sheet) mo.observe(sheet, { childList: true, subtree: true });
    var ov = document.getElementById("overlay");
    if (ov) new MutationObserver(function () { tick(); }).observe(ov, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("studio-lang-change", function () { renderedFor = null; tick(); });
    tick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();
