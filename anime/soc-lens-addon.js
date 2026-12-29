/* soc-lens-addon.js — ANIME「社会学の視点」レンズ (2026-12-28)
 * Data: soc-lens-data.js (window.__SOC_LENS__, keyed by ANIME work id "w<n>").
 * Follows the cross-links-addon pattern (MCUR + #modal-body observer) and the
 * room's section grammar (.m-sec > h3 + p). */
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
  function build(id) {
    var d = window.__SOC_LENS__ || {};
    var e = d[String(id)]; if (!e || !e.soc) return "";
    var text = pick(e.soc); if (!text) return "";
    return '<div class="m-sec soc-sec"><h3>' + esc(pick(HEADING)) + "</h3><p>" + esc(text) + "</p></div>";
  }
  function tryRender() {
    var cur = (typeof MCUR !== "undefined") ? MCUR : null;
    var body = document.querySelector("#modal-body");
    if (!cur || cur.kind !== "work" || !body) return;
    if (body.querySelector(".soc-sec")) return;
    var html = build(cur.id);
    if (!html) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = html;
    body.appendChild(tmp.firstChild);
  }
  var mo = new MutationObserver(function () { tryRender(); });
  function boot() {
    var body = document.querySelector("#modal-body");
    if (body) mo.observe(body, { childList: true });
    setInterval(tryRender, 900);
    document.addEventListener("studio-lang-change", function () {
      var b = document.querySelector("#modal-body");
      var sec = b && b.querySelector(".soc-sec");
      if (sec) { sec.remove(); tryRender(); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
