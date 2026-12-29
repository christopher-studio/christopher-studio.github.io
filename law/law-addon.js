/* law-addon.js — LAW「法学の基礎」アドオン (2026-12-26, name-discipline-audit)
 * 既存UI・データには触れず、タブ帯の直下に畳める基礎概念バンドを1つ追加する。
 * 部屋の文法（--card 地／--line 罫／--gold アクセント）に合わせる。
 * データ: law-data.js (LAW_BASICS)。言語は #langSel／localStorage "law-lang" に追随し、
 * langSel の change と <html lang> の変化で再描画する。本文は ja/en、
 * 他言語は en を表示し remainder-burndown 管理（翻訳経路へ接続）。 */
(function () {
  "use strict";
  var S = window.LAW_BASICS;
  if (!S) return;
  var tabs = document.getElementById("tabs");
  if (!tabs || !tabs.parentNode) return;

  var css = document.createElement("style");
  css.textContent = [
    ".lb-band{margin:12px 16px 0;background:var(--card,#FFFDF7);border:1px solid var(--line,#D8CFBB);border-top:4px solid var(--gold,#B8862B);border-radius:12px;overflow:hidden}",
    ".lb-head{display:flex;align-items:baseline;gap:12px;width:100%;padding:12px 16px;background:none;border:0;cursor:pointer;text-align:left;color:var(--ink,#1D2433)}",
    ".lb-kick{font-size:10.5px;font-weight:800;letter-spacing:.2em;color:var(--gold,#B8862B)}",
    ".lb-title{font-size:16.5px;font-weight:800}",
    ".lb-lead{font-size:12px;opacity:.72}",
    ".lb-arrow{margin-left:auto;font-size:13px;color:var(--gold,#B8862B);transition:transform .25s}",
    ".lb-band.open .lb-arrow{transform:rotate(180deg)}",
    ".lb-body{display:none;padding:0 16px 14px}",
    ".lb-band.open .lb-body{display:block}",
    ".lb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:10px}",
    ".lb-card{border:1px solid var(--line,#D8CFBB);border-radius:10px;padding:10px 12px;background:var(--paper,#F6F1E7)}",
    ".lb-card h3{margin:0 0 6px;font-size:13.5px}",
    ".lb-card h3 .lb-no{color:var(--gold,#B8862B);margin-right:6px;font-size:11px}",
    ".lb-card p{margin:0;font-size:12px;line-height:1.75}",
    "@media (max-width:560px){.lb-lead{display:none}.lb-band{margin:12px 10px 0}}"
  ].join("\n");
  document.head.appendChild(css);

  var band = document.createElement("section");
  band.className = "lb-band";
  band.id = "lbBand";
  band.setAttribute("aria-label", "Foundations of law");

  var LANGS10 = ["ja", "en", "ko", "zh", "zht", "es", "fr", "de", "pt", "it"];
  function lang() {
    var sel = document.getElementById("langSel");
    var l = ((sel && sel.value) || localStorage.getItem("law-lang") || localStorage.getItem("studio-lang") || document.documentElement.lang || "ja").toLowerCase();
    return LANGS10.indexOf(l) >= 0 ? l : "en";
  }
  function tx(o, L) { return (o && (o[L] || o.en || o.ja)) || ""; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render() {
    var L = lang();
    var h = '<button class="lb-head" id="lbHead" aria-expanded="false">' +
      '<span class="lb-kick">JURISPRUDENCE</span>' +
      '<span class="lb-title">' + esc(tx(S.title, L)) + "</span>" +
      '<span class="lb-lead">' + esc(tx(S.lead, L)) + "</span>" +
      '<span class="lb-arrow">▾</span></button><div class="lb-body"><div class="lb-grid">';
    S.items.forEach(function (it, ix) {
      h += '<article class="lb-card"><h3><span class="lb-no">' + (ix + 1) + "</span>" + esc(tx(it.term, L)) + "</h3><p>" + esc(tx(it.body, L)) + "</p></article>";
    });
    h += "</div></div>";
    band.innerHTML = h;
    var head = band.querySelector("#lbHead");
    head.addEventListener("click", function () {
      var open = band.classList.toggle("open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  tabs.parentNode.insertBefore(band, tabs.nextSibling);
  render();
  var sel = document.getElementById("langSel");
  if (sel) sel.addEventListener("change", function () { setTimeout(render, 0); });
  new MutationObserver(function () { render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
