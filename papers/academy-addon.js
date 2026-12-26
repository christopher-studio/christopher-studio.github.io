/* academy-addon.js — PAPERS「学術の仕組み」アドオン (2026-12-26, name-discipline-audit)
 * 既存UI・データには触れず、「分野から入る」節の直前に畳める基礎概念バンドを1つ追加する。
 * データ: academy-data.js (PAPERS_ACADEMY)。言語は localStorage "studio-lang" に追随し、
 * <html lang> の変化で再描画する。本文は ja/en、他言語は en を表示し remainder-burndown 管理。 */
(function () {
  "use strict";
  var S = window.PAPERS_ACADEMY;
  if (!S) return;
  var anchor = document.querySelector("section.fields");
  if (!anchor || !anchor.parentNode) return;

  var css = document.createElement("style");
  css.textContent = [
    ".acd-band{margin-top:26px;background:var(--paper,#FFFDF6);border:2px solid var(--edge,#22304A);border-radius:14px;box-shadow:6px 7px 0 rgba(34,48,74,.14);overflow:hidden}",
    ".acd-head{display:flex;align-items:baseline;gap:12px;width:100%;padding:16px 20px;background:none;border:0;cursor:pointer;text-align:left;color:var(--ink,#22304A)}",
    ".acd-kick{font-size:11px;font-weight:800;letter-spacing:.22em;color:#8A6508}",
    ".acd-title{font-family:Georgia,'Hiragino Mincho ProN','Yu Mincho',serif;font-size:20px;font-weight:700}",
    ".acd-lead{font-size:12.5px;color:var(--dim,#5A6B84)}",
    ".acd-arrow{margin-left:auto;font-size:14px;transition:transform .25s}",
    ".acd-band.open .acd-arrow{transform:rotate(180deg)}",
    ".acd-body{display:none;padding:0 20px 18px}",
    ".acd-band.open .acd-body{display:block}",
    ".acd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}",
    ".acd-card{border:1.5px solid var(--edge,#22304A);border-radius:10px;padding:12px 14px;background:#fff}",
    ".acd-card h3{margin:0 0 6px;font-size:14.5px;font-family:Georgia,'Hiragino Mincho ProN','Yu Mincho',serif}",
    ".acd-card h3 .acd-no{color:#8A6508;margin-right:7px;font-size:12px}",
    ".acd-card p{margin:0;font-size:12.5px;line-height:1.8;color:var(--ink,#22304A)}",
    "@media (max-width:560px){.acd-lead{display:none}}"
  ].join("\n");
  document.head.appendChild(css);

  var band = document.createElement("section");
  band.className = "acd-band";
  band.id = "acdBand";
  band.setAttribute("aria-label", "How scholarship works");

  function lang() {
    var l = (localStorage.getItem("studio-lang") || document.documentElement.lang || "ja").toLowerCase();
    return l === "ja" ? "ja" : "en";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render() {
    var L = lang();
    var h = '<button class="acd-head" id="acdHead" aria-expanded="false">' +
      '<span class="acd-kick">BASICS</span>' +
      '<span class="acd-title">' + esc(S.title[L]) + "</span>" +
      '<span class="acd-lead">' + esc(S.lead[L]) + "</span>" +
      '<span class="acd-arrow">▾</span></button><div class="acd-body"><div class="acd-grid">';
    S.items.forEach(function (it, ix) {
      h += '<article class="acd-card"><h3><span class="acd-no">' + (ix + 1) + "</span>" + esc(it.term[L]) + "</h3><p>" + esc(it.body[L]) + "</p></article>";
    });
    h += "</div></div>";
    band.innerHTML = h;
    var head = band.querySelector("#acdHead");
    head.addEventListener("click", function () {
      var open = band.classList.toggle("open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  anchor.parentNode.insertBefore(band, anchor);
  render();
  new MutationObserver(function () { render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
