/* fictiontech-addon.js — 「空想技術を科学で測る」視点 (COMICS)
   Adds a "Fictional Tech, Measured by Science" section to work modals.
   Data: fictiontech-data.js (window.__FICTECH__), lazy-loaded on first open.
   Placement rule: topic-queue #2247+#2248-2268 lane, 2026-12-26. */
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
    ".ft-sec{margin-top:16px}",
    ".ft-sec>h4{font-size:12px;letter-spacing:.16em;color:var(--ink-soft);margin-bottom:6px}",
    ".ft-entry{margin-top:10px}.ft-entry:first-of-type{margin-top:2px}",
    ".ft-tech{font-weight:700;font-size:14.5px;margin-bottom:4px}",
    ".ft-part{font-size:14px;line-height:1.9}",
    ".ft-part b{font-weight:700}",
    ".ft-land{font-size:14px;line-height:1.9;margin-top:6px}"
  ].join("\n");
  document.head.appendChild(style);
  function build(i) {
    var d = FT(); if (!d || !d.works) return "";
    var list = d.works[String(i)]; if (!list || !list.length) return "";
    var html = '<div class="ft-sec"><h4>' + esc(pick(d.ui.heading)) + "</h4>";
    list.forEach(function (e) {
      html += '<div class="ft-entry"><div class="ft-tech">' + esc(pick(e.tech)) + "</div>";
      e.parts.forEach(function (p) {
        html += '<p class="ft-part"><b>' + esc(pick(p.n)) + "</b> — " + esc(pick(p.s)) + "</p>";
      });
      html += '<p class="ft-land">' + esc(pick(e.land)) + "</p></div>";
    });
    return html + "</div>";
  }
  var cur = null;
  function render(i) {
    cur = i;
    var modal = document.querySelector(".modal");
    if (!modal) return;
    var old = modal.querySelector("#ftExtra");
    if (old) old.remove();
    var html = build(i);
    if (!html) return;
    var box = document.createElement("div");
    box.id = "ftExtra";
    box.innerHTML = html;
    var anchor = modal.querySelector(".studio-rpt-wrap");
    if (anchor) modal.insertBefore(box, anchor); else modal.appendChild(box);
  }
  /* The event's detail.i can be a stale re-dispatch (elements-addon re-fires
     comics:open for an earlier work after its lazy data lands). The app's own
     window.__COMICS_CUR__ is the ground truth for which work the modal shows,
     so rendering always keys off it — checked again after the async data load. */
  function renderCurrent() {
    var i = (typeof window.__COMICS_CUR__ !== "undefined" && window.__COMICS_CUR__ != null)
      ? window.__COMICS_CUR__ : cur;
    if (i == null) return;
    render(i);
  }
  document.addEventListener("comics:open", function (ev) {
    if (ev.detail && ev.detail.i != null) cur = ev.detail.i;
    ensureData(renderCurrent);
  });
  document.addEventListener("studio-lang-change", function () {
    if (document.querySelector(".modal.show")) renderCurrent();
  });
})();
