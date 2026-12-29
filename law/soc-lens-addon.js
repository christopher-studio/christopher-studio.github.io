/* soc-lens-addon.js — LAW sociology lens (2026-12-28)
 * Mirrors film-links-addon.js: wraps openCard(), appends one .blk block
 * (the room's existing detail grammar) into #sheetBody .sbody before
 * .disclaimer for cards listed in __LAW_SOC__. Language follows the
 * room's full 10-language state (localStorage "law-lang"). */
(function () {
  "use strict";
  var DATA = window.__LAW_SOC__;
  if (!DATA || typeof openCard !== "function") return;
  var HEAD = {"ja": "社会学の視点", "en": "A Sociology Lens", "ko": "사회학의 시점", "zh": "社会学的视角", "zht": "社會學的視角", "es": "Una mirada sociológica", "fr": "Un regard sociologique", "de": "Ein soziologischer Blick", "pt": "Um olhar sociológico", "it": "Uno sguardo sociologico"};
  var lastId = null;
  function lang() {
    var sel = document.getElementById("langSel");
    var l = ((sel && sel.value) || (localStorage.getItem("law-lang") || localStorage.getItem("studio-lang")) || document.documentElement.lang || "ja").toLowerCase();
    return HEAD[l] ? l : "en";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function inject(id) {
    var e = DATA[id]; if (!e) return;
    var body = document.querySelector("#sheetBody .sbody");
    if (!body || body.querySelector(".soc-lens")) return;
    var L = lang();
    var h = '<div class="blk soc-lens"><h4>' + esc(HEAD[L]) + '</h4><p>' + esc(e[L] || e.en || e.ja || "") + "</p></div>";
    var disclaimer = body.querySelector(".disclaimer");
    if (disclaimer) body.insertBefore(document.createRange().createContextualFragment(h), disclaimer);
    else body.insertAdjacentHTML("beforeend", h);
  }
  var orig = openCard;
  openCard = function (id, push) { var r = orig(id, push); lastId = id; inject(id); return r; };
  var sheetBody = document.getElementById("sheetBody");
  if (sheetBody) new MutationObserver(function () { if (lastId && !sheetBody.querySelector(".soc-lens")) inject(lastId); }).observe(sheetBody, { childList: true });
  var sel = document.getElementById("langSel");
  if (sel) sel.addEventListener("change", function () { setTimeout(function () { if (lastId) inject(lastId); }, 0); });
  try { var q = new URLSearchParams(location.search).get("card"); if (q) { lastId = q.replace(/^law-/, ""); inject(lastId); } } catch (e) {}
})();
