/* fictiontech-addon.js — 「空想技術を科学で測る」視点 (ANIME)
   Adds a "Fictional Tech, Measured by Science" section to work detail modals.
   Data: fictiontech-data.js (window.__FICTECH__), lazy-loaded on first open.
   Follows the relations-addon pattern (MCUR + #modal-body observer). */
(function () {
  "use strict";
  var DATA_URL = "fictiontech-data.js";
  var loading = false, pending = null;
  function lang() {
    try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function FT() { return window.__FICTECH__ || null; }
  function ensureData(cb) {
    if (FT()) { cb(); return; }
    pending = cb;
    if (loading) return;
    loading = true;
    var s = document.createElement("script");
    s.src = DATA_URL; s.async = false;
    s.onload = function () { loading = false; var f = pending; pending = null; if (f) f(); };
    s.onerror = function () { loading = false; pending = null; };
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
  function build(id) {
    var d = FT(); if (!d || !d.works) return "";
    var list = d.works[String(id)]; if (!list || !list.length) return "";
    var html = "";
    list.forEach(function (e) {
      html += '<div class="ft-tech">' + esc(pick(e.tech)) + "</div>";
      e.parts.forEach(function (p) {
        html += "<p><b>" + esc(pick(p.n)) + "</b> — " + esc(pick(p.s)) + "</p>";
      });
      html += '<p class="ft-land">' + esc(pick(e.land)) + "</p>";
    });
    return '<div class="m-sec ft-sec"><h3>' + esc(pick(d.ui.heading)) + "</h3>" + html + "</div>";
  }
  var renderedFor = null;
  function tryRender() {
    var cur = (typeof MCUR !== "undefined") ? MCUR : null;
    var body = document.querySelector("#modal-body");
    if (!cur || cur.kind !== "work" || !body) return;
    if (body.querySelector(".ft-sec")) { renderedFor = cur.id; return; }
    ensureData(function () {
      var html = build(cur.id);
      if (!html) { renderedFor = cur.id; return; }
      if (body.querySelector(".ft-sec")) return;
      var tmp = document.createElement("div");
      tmp.innerHTML = html;
      body.appendChild(tmp.firstChild);
      renderedFor = cur.id;
    });
  }
  var mo = new MutationObserver(function () { tryRender(); });
  function boot() {
    var body = document.querySelector("#modal-body");
    if (body) mo.observe(body, { childList: true });
    setInterval(tryRender, 900);
    document.addEventListener("studio-lang-change", function () {
      var body2 = document.querySelector("#modal-body");
      var sec = body2 && body2.querySelector(".ft-sec");
      if (sec) { sec.remove(); renderedFor = null; tryRender(); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
