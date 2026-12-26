/* ling-addon.js — VOCAB「言語学の基礎」アドオン (2026-12-26, name-discipline-audit)
 * 既存UI・データには触れず、単語帳ビュー（#bookView）のジャンル一覧の直前に
 * 畳める基礎概念バンドを1つ追加する。部屋の文法（--card 地／--line2 罫／赤の背骨／
 * serif）に合わせる。データ: ling-data.js (VOCAB_LING)。
 * 言語は #langSel の現在値に追随し、その change で再描画する。本文は ja/en、
 * 他言語は en を表示し remainder-burndown 管理（翻訳経路へ接続）。 */
(function () {
  "use strict";
  var S = window.VOCAB_LING;
  if (!S) return;
  var genreList = document.getElementById("genreList");
  if (!genreList || !genreList.parentNode) return;

  var css = document.createElement("style");
  css.textContent = [
    ".lng-band{margin:14px 0 6px;background:var(--card);border:1px solid var(--line2);border-left:5px solid var(--red);border-radius:14px;box-shadow:var(--shadow);overflow:hidden}",
    ".lng-head{display:flex;align-items:baseline;gap:12px;width:100%;padding:13px 16px;background:none;border:0;cursor:pointer;text-align:left;color:var(--ink)}",
    ".lng-kick{font-size:10.5px;font-weight:800;letter-spacing:.2em;color:var(--red)}",
    ".lng-title{font-family:var(--serif);font-size:17px;font-weight:700}",
    ".lng-lead{font-size:12px;opacity:.72}",
    ".lng-arrow{margin-left:auto;font-size:13px;color:var(--red);transition:transform .25s}",
    ".lng-band.open .lng-arrow{transform:rotate(180deg)}",
    ".lng-body{display:none;padding:0 16px 14px}",
    ".lng-band.open .lng-body{display:block}",
    ".lng-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:10px}",
    ".lng-card{border:1px solid var(--line2);border-radius:11px;padding:10px 12px;background:rgba(127,127,127,.05)}",
    ".lng-card h3{margin:0 0 6px;font-size:13.5px;font-family:var(--serif)}",
    ".lng-card h3 .lng-no{color:var(--red);margin-right:6px;font-size:11px}",
    ".lng-card p{margin:0;font-size:12px;line-height:1.75}",
    "@media (max-width:560px){.lng-lead{display:none}}"
  ].join("\n");
  document.head.appendChild(css);

  var band = document.createElement("section");
  band.className = "lng-band";
  band.id = "lngBand";
  band.setAttribute("aria-label", "Foundations of linguistics");

  function lang() {
    var sel = document.getElementById("langSel");
    var l = ((sel && sel.value) || localStorage.getItem("studio-lang") || "ja").toLowerCase();
    return l === "ja" ? "ja" : "en";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render() {
    var L = lang();
    var h = '<button class="lng-head" id="lngHead" aria-expanded="false">' +
      '<span class="lng-kick">LINGUISTICS</span>' +
      '<span class="lng-title">' + esc(S.title[L]) + "</span>" +
      '<span class="lng-lead">' + esc(S.lead[L]) + "</span>" +
      '<span class="lng-arrow">▾</span></button><div class="lng-body"><div class="lng-grid">';
    S.items.forEach(function (it, ix) {
      h += '<article class="lng-card"><h3><span class="lng-no">' + (ix + 1) + "</span>" + esc(it.term[L]) + "</h3><p>" + esc(it.body[L]) + "</p></article>";
    });
    h += "</div></div>";
    band.innerHTML = h;
    var head = band.querySelector("#lngHead");
    head.addEventListener("click", function () {
      var open = band.classList.toggle("open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  genreList.parentNode.insertBefore(band, genreList);
  render();
  var sel = document.getElementById("langSel");
  if (sel) sel.addEventListener("change", function () { setTimeout(render, 0); });
})();
