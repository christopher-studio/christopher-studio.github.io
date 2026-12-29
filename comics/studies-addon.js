/* studies-addon.js — COMICS「漫画学の基礎」アドオン (2026-12-26, name-discipline-audit)
 * 正本データ・既存UIには触れず、モードバーの直下に畳める基礎概念バンドを1つ追加する。
 * データ: studies-data.js (COMICS_STUDIES)。言語は localStorage "studio-lang" に追随し、
 * <html lang> の変化で再描画する（elements-addon と同じ作法）。本文は全10言語、
 * studio-lang の言語をそのまま使い、無い場合のみ en にフォールバックする
 * （2026-12-29 U10 i18n 修正：従来は ja 以外すべて en に潰していた）。 */
(function () {
  "use strict";
  var S = window.COMICS_STUDIES;
  if (!S) return;
  var D = window.COMICS;
  var byI = {};
  if (D && D.works) D.works.forEach(function (w) { byI[w.i] = w; });

  var css = document.createElement("style");
  css.textContent = [
    ".mst-band{margin:10px 0 2px;border:1.5px solid var(--wood,#8a5a33);border-radius:12px;background:#fffdf6;box-shadow:0 2px 0 rgba(43,33,24,.12)}",
    ".mst-head{display:flex;align-items:center;gap:10px;width:100%;padding:10px 14px;background:none;border:0;cursor:pointer;text-align:left;color:var(--ink,#2b2118)}",
    ".mst-head .mst-kicker{font-size:10px;letter-spacing:.14em;color:var(--red,#c23b2a);font-weight:700}",
    ".mst-head .mst-title{font-size:16px;font-weight:800}",
    ".mst-head .mst-lead{font-size:11.5px;opacity:.75;margin-left:2px}",
    ".mst-head .mst-arrow{margin-left:auto;font-size:13px;color:var(--red,#c23b2a);transition:transform .25s}",
    ".mst-band.open .mst-arrow{transform:rotate(180deg)}",
    ".mst-body{display:none;padding:2px 14px 14px}",
    ".mst-band.open .mst-body{display:block}",
    ".mst-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}",
    ".mst-card{border:1px solid rgba(138,90,51,.45);border-radius:10px;padding:10px 12px;background:var(--paper,#f7f1e3)}",
    ".mst-card h3{margin:0 0 6px;font-size:13.5px;color:var(--ink,#2b2118)}",
    ".mst-card h3 .mst-no{color:var(--red,#c23b2a);margin-right:6px;font-size:11px}",
    ".mst-card p{margin:0;font-size:12px;line-height:1.75;color:var(--ink,#2b2118)}",
    ".mst-ex{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}",
    ".mst-ex .mst-exl{font-size:10px;letter-spacing:.08em;opacity:.65}",
    ".mst-chip{border:1px solid var(--wood,#8a5a33);background:#fffdf6;border-radius:999px;padding:2px 9px;font-size:11px;cursor:pointer;color:var(--ink,#2b2118)}",
    ".mst-chip:hover{background:var(--yellow,#f2c230)}",
    "@media (max-width:560px){.mst-head .mst-lead{display:none}}"
  ].join("\n");
  document.head.appendChild(css);

  var band = document.createElement("section");
  band.className = "mst-band";
  band.id = "mstBand";

  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  function lang() {
    var l = (localStorage.getItem("studio-lang") || document.documentElement.lang || "ja").toLowerCase();
    return LANGS.indexOf(l) >= 0 ? l : "en";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function titleOf(w, L) {
    if (!w || !w.t) return "";
    return w.t[L] || w.t.ja || w.t.en || "";
  }

  function render() {
    var L = lang();
    var h = '<button class="mst-head" id="mstHead" aria-expanded="false">' +
      '<span class="mst-kicker">STUDIES</span>' +
      '<span class="mst-title">' + esc(S.title[L]) + "</span>" +
      '<span class="mst-lead">' + esc(S.lead[L]) + "</span>" +
      '<span class="mst-arrow">▾</span></button><div class="mst-body"><div class="mst-grid">';
    S.items.forEach(function (it, ix) {
      h += '<article class="mst-card"><h3><span class="mst-no">' + (ix + 1) + "</span>" + esc(it.term[L]) + "</h3><p>" + esc(it.body[L]) + "</p>";
      if (it.works && it.works.length) {
        h += '<div class="mst-ex"><span class="mst-exl">' + esc(S.exLabel[L]) + "</span>";
        it.works.forEach(function (wi) {
          var w = byI[wi];
          if (w) h += '<button class="mst-chip" data-mst-open="' + wi + '">' + esc(titleOf(w, L)) + "</button>";
        });
        h += "</div>";
      }
      h += "</article>";
    });
    h += "</div></div>";
    band.innerHTML = h;
    var head = band.querySelector("#mstHead");
    head.addEventListener("click", function () {
      var open = band.classList.toggle("open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
    });
    band.querySelectorAll("[data-mst-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = parseInt(b.getAttribute("data-mst-open"), 10);
        if (typeof window.__COMICS_OPEN__ === "function") window.__COMICS_OPEN__(i);
      });
    });
  }

  var modebar = document.querySelector(".modebar");
  if (!modebar || !modebar.parentNode) return;
  modebar.parentNode.insertBefore(band, modebar.nextSibling);
  render();

  new MutationObserver(function () { render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
