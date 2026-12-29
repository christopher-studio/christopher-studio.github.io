/* epi-lens-addon.js — CIV epidemiology lens (2026-12-28)
 * Mirrors film-links-addon.js: watches #sheet for detail renders and
 * appends one .sec block (the room's existing detail grammar) for nodes
 * in __CIV_EPI__. Node id recovered the same way as film-links-addon
 * (hero image name, h2 match, last clicked [data-open], ?card= param).
 * CIV's UI is ja/en; other languages in the data map are used when the
 * stored studio-lang matches, falling back to en/ja. */
(function () {
  "use strict";
  var DATA = window.__CIV_EPI__;
  var NODES = window.CIV_NODES || [];
  if (!DATA) return;
  var HEAD = {"ja": "疫学の視点", "en": "An Epidemiology Lens", "ko": "역학의 시점", "zh": "流行病学视角", "zht": "流行病學視角", "es": "Una mirada epidemiológica", "fr": "Un regard épidémiologique", "de": "Ein epidemiologischer Blick", "pt": "Um olhar epidemiológico", "it": "Uno sguardo epidemiologico"};
  var lastOpen = null;
  try { var q = new URLSearchParams(location.search).get("card"); if (q) lastOpen = q; } catch (e) {}
  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("[data-open]") : null;
    if (el) lastOpen = el.getAttribute("data-open");
  }, true);
  function lang() {
    var l = "ja";
    try { l = (localStorage.getItem("studio-lang") || "ja").toLowerCase(); } catch (e) {}
    return HEAD[l] ? l : "en";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nodeId(sheet) {
    var img = sheet.querySelector("img.heroimg");
    if (img) { var m = /img\/([a-z0-9-]+)\.jpg/.exec(img.getAttribute("src") || ""); if (m && DATA[m[1]]) return m[1]; }
    var h2 = sheet.querySelector("h2");
    if (h2) { var name = h2.textContent.trim(); for (var i = 0; i < NODES.length; i++) { if ((NODES[i].ja === name || NODES[i].en === name) && DATA[NODES[i].id]) return NODES[i].id; } }
    if (lastOpen && DATA[lastOpen]) return lastOpen;
    return null;
  }
  function inject() {
    var sheet = document.getElementById("sheet");
    if (!sheet || sheet.querySelector(".epi-lens")) return;
    var body = sheet.querySelector(".body");
    if (!body) return;
    var id = nodeId(sheet); if (!id) return;
    var e = DATA[id]; var L = lang();
    var h = '<div class="sec epi-lens"><h3>' + esc(HEAD[L]) + '</h3><p>' + esc(e[L] || e.en || e.ja || "") + "</p></div>";
    var readBtn = body.querySelector("#readBtn");
    if (readBtn) body.insertBefore(document.createRange().createContextualFragment(h), readBtn);
    else body.insertAdjacentHTML("beforeend", h);
  }
  var sheetEl = document.getElementById("sheet");
  if (!sheetEl) return;
  new MutationObserver(function () { inject(); }).observe(sheetEl, { childList: true });
  inject();
})();
