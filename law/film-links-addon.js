/* film-links-addon.js — LAW ⇔ FILM chips (pair 09, 2026-12-26)
 * Wraps openCard(): after the existing detail renders, appends one
 * block (the room's existing .blk / .relchips / a.rellink grammar)
 * with chips to FILM for cards listed in LAW_FILM_LINKS.
 * Language follows #langSel / localStorage "law-lang" (ja -> ja,
 * anything else -> en), matching law-addon.js. */
(function () {
  "use strict";
  var LINKS = window.LAW_FILM_LINKS;
  if (!LINKS || typeof openCard !== "function") return;
  var LABEL = {"ja": "実在の事件・裁判を描いた映画", "en": "Films depicting the real case or system", "ko": "실제 사건·재판을 그린 영화", "zh": "描绘真实案件或制度的电影", "zht": "描繪真實案件或制度的電影", "es": "Películas que retratan el caso o el sistema real", "fr": "Films décrivant l'affaire ou le système réels", "de": "Filme, die den echten Fall oder das System zeigen", "pt": "Filmes que retratam o caso ou o sistema real", "it": "Film che ritraggono il caso o il sistema reale"};
  var SRC = {"ja": "裏取り", "en": "Source", "ko": "출처", "zh": "来源", "zht": "來源", "es": "Fuente", "fr": "Source", "de": "Quelle", "pt": "Fonte", "it": "Fonte"};
  var lastId = null;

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
  function inject(id) {
    var list = LINKS[id];
    if (!list || !list.length) return;
    var body = document.querySelector("#sheetBody .sbody");
    if (!body || body.querySelector(".p09-film")) return;
    var L = lang();
    var h = '<div class="blk p09-film"><h4>' + esc(LABEL[L] || LABEL.en) + '</h4><div class="relchips">';
    list.forEach(function (f) {
      h += '<a class="rellink" href="../film/#a=' + esc(f.addr) + '" data-tmdb="' + f.tmdb + '">' +
        esc(tx(f.title, L)) + " (" + f.year + ")</a>";
    });
    h += "</div>";
    list.forEach(function (f) {
      h += '<p style="font-size:13px;margin-top:8px">' + esc(tx(f.note, L)) +
        ' <span style="white-space:nowrap">' + esc(SRC[L] || SRC.en) + ': <a href="' + esc(f.evidence) +
        '" target="_blank" rel="noopener">Wikipedia</a></span></p>';
    });
    h += "</div>";
    var disclaimer = body.querySelector(".disclaimer");
    if (disclaimer) body.insertBefore(document.createRange().createContextualFragment(h), disclaimer);
    else body.insertAdjacentHTML("beforeend", h);
  }
  var orig = openCard;
  openCard = function (id, push) {
    var r = orig(id, push);
    lastId = id;
    inject(id);
    return r;
  };
  /* The room re-renders #sheetBody after open in some paths (landing
   * helpers, language re-apply); re-inject if a render wipes the block. */
  var sheetBody = document.getElementById("sheetBody");
  if (sheetBody) {
    new MutationObserver(function () {
      if (lastId && !sheetBody.querySelector(".p09-film")) inject(lastId);
    }).observe(sheetBody, { childList: true });
  }
  var sel = document.getElementById("langSel");
  if (sel) sel.addEventListener("change", function () {
    setTimeout(function () { if (lastId) inject(lastId); }, 0);
  });
  /* Race guard: the room's own ?card= receiver polls every 400 ms and
   * can open the card before this addon finishes loading on a slow
   * device, in which case the wrapper never sees that first open.
   * If a detail is already open for the ?card= id, inject directly. */
  try {
    var q = new URLSearchParams(location.search).get("card");
    if (q) {
      lastId = q.replace(/^law-/, "");
      inject(lastId);
    }
  } catch (e) {}
})();
