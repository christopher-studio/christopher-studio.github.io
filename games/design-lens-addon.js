/* design-lens-addon.js — 「制約と設計の視点」レンズ (GAMES)
   Adds a "Constraints-and-Design Lens" section to the game detail sheet.
   Follows the fictiontech-addon pattern exactly: the current game is
   identified from the sheet's hero image path (img/<game-id>.jpg — an exact
   ID anchor, no title matching) and rendering is driven by a MutationObserver
   on #sheet. Section grammar reuses the room's .blk / h3 structure.
   Data: design-lens-data.js (window.__GAMES_DESIGN__), lazy-loaded on first open. */
(function () {
  "use strict";
  var DATA_URL = "design-lens-data.js";
  var loading = false, pending = [];
  var HEADING = {
    ja: "制約と設計の視点", en: "A Constraints-and-Design Lens", ko: "제약과 설계의 시점", zh: "约束与设计的视角", zht: "約束與設計的視角",
    es: "Una mirada de diseño bajo restricciones", fr: "Un regard de conception sous contraintes", de: "Ein Blick auf Design unter Zwängen",
    pt: "Um olhar de design sob restrições", it: "Uno sguardo al design sotto vincoli"
  };
  function lang() {
    try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function DATA() { return window.__GAMES_DESIGN__ || null; }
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
    var m = /(?:^|\/)img\/(g\d+|hw-[a-z0-9-]+)\.(?:jpg|jpeg|png|webp)/.exec(img.getAttribute("src") || "");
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
      body.querySelectorAll(".design-sec").forEach(function (x) { x.remove(); });
      var rec = d[String(id)];
      if (rec) {
        var l = lang();
        var text = rec[l] || rec.en || rec.ja || "";
        if (text) {
          var sec = document.createElement("section");
          sec.className = "blk design-sec";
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
    if (renderedFor === key && sheet.querySelector(".design-sec")) return;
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
