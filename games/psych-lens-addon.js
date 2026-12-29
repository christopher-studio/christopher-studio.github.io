/* psych-lens-addon.js — 「心理学の視点」レンズ (GAMES)
   Adds a "Psychology Lens" section to the game detail sheet.
   Follows the fictiontech-addon pattern exactly: the current game is
   identified from the sheet's hero image path (img/<game-id>.jpg — an exact
   ID anchor, no title matching) and rendering is driven by a MutationObserver
   on #sheet. Section grammar reuses the room's .blk / h3 structure.
   Data: psych-lens-data.js (window.__GAMES_PSYCH__), lazy-loaded on first open. */
(function () {
  "use strict";
  var DATA_URL = "psych-lens-data.js";
  var loading = false, pending = [];
  var HEADING = {
    ja: "心理学の視点", en: "A Psychology Lens", ko: "심리학의 시점", zh: "心理学视角", zht: "心理學視角",
    es: "Una mirada psicológica", fr: "Un regard psychologique", de: "Ein psychologischer Blick",
    pt: "Um olhar psicológico", it: "Uno sguardo psicologico"
  };
  function lang() {
    try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function DATA() { return window.__GAMES_PSYCH__ || null; }
  function ensureData(cb) {
    if (DATA()) { cb(); return; }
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
  function currentId(sheet) {
    var img = sheet.querySelector(".hero img");
    if (!img) return null;
    var m = /(?:^|\/)img\/(g\d+)\.(?:jpg|jpeg|png|webp)/.exec(img.getAttribute("src") || "");
    return m ? m[1] : null;
  }
  var renderedFor = null;
  function render(id) {
    ensureData(function () {
      var d = DATA(); if (!d) return;
      var sheet = document.getElementById("sheet");
      if (!sheet || currentId(sheet) !== id) return;
      var body = sheet.querySelector(".body");
      if (!body) return;
      body.querySelectorAll(".psych-sec").forEach(function (x) { x.remove(); });
      var rec = d[String(id)];
      if (rec) {
        var l = lang();
        var text = rec[l] || rec.en || rec.ja || "";
        if (text) {
          var sec = document.createElement("section");
          sec.className = "blk psych-sec";
          sec.innerHTML = "<h3>" + esc(HEADING[l] || HEADING.en) + "</h3><p>" + esc(text) + "</p>";
          body.appendChild(sec);
        }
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
    if (renderedFor === key && sheet.querySelector(".psych-sec")) return;
    if (renderedFor === key && DATA() && !DATA()[id]) return;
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
