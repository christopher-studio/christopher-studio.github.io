/* soc-lens-addon.js — COMICS「社会学の視点」レンズ (2026-12-28)
 * Data: soc-lens-data.js (window.__SOC_LENS__, keyed by COMICS work index i).
 * Follows the fictiontech-addon pattern for this room: listens for
 * "comics:open", keys rendering off window.__COMICS_CUR__ (ground truth),
 * inserts a #socExtra box into .modal before .studio-rpt-wrap, and reuses
 * the room's section grammar (.ft-sec-like block: h4 heading + body text). */
(function () {
  "use strict";
  var HEADING = {
    ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점",
    zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica",
    fr: "Un regard sociologique", de: "Ein soziologischer Blick",
    pt: "Um olhar sociológico", it: "Uno sguardo sociologico"
  };
  function lang() {
    try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pick(o) { var l = lang(); return (o && (o[l] || o.en || o.ja)) || ""; }
  var style = document.createElement("style");
  style.textContent = [
    ".soc-sec{margin-top:16px}",
    ".soc-sec>h4{font-size:12px;letter-spacing:.16em;color:var(--ink-soft);margin-bottom:6px}",
    ".soc-body{font-size:14px;line-height:1.9}"
  ].join("\n");
  document.head.appendChild(style);
  function build(i) {
    var d = window.__SOC_LENS__ || {};
    var e = d[String(i)]; if (!e || !e.soc) return "";
    var text = pick(e.soc); if (!text) return "";
    return '<div class="soc-sec"><h4>' + esc(pick(HEADING)) + '</h4><p class="soc-body">' + esc(text) + "</p></div>";
  }
  var cur = null;
  function render(i) {
    cur = i;
    var modal = document.querySelector(".modal");
    if (!modal) return;
    var old = modal.querySelector("#socExtra");
    if (old) old.remove();
    var html = build(i);
    if (!html) return;
    var box = document.createElement("div");
    box.id = "socExtra";
    box.innerHTML = html;
    var anchor = modal.querySelector(".studio-rpt-wrap");
    if (anchor) modal.insertBefore(box, anchor); else modal.appendChild(box);
  }
  function renderCurrent() {
    var i = (typeof window.__COMICS_CUR__ !== "undefined" && window.__COMICS_CUR__ != null)
      ? window.__COMICS_CUR__ : cur;
    if (i == null) return;
    render(i);
  }
  document.addEventListener("comics:open", function (ev) {
    if (ev.detail && ev.detail.i != null) cur = ev.detail.i;
    renderCurrent();
  });
  document.addEventListener("studio-lang-change", function () {
    if (document.querySelector(".modal.show")) renderCurrent();
  });
})();
