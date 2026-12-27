/* film-links-addon.js — CIV ⇔ FILM chips (pair 09, 2026-12-26)
 * CIV's openDetail() is private to app.js, so this addon watches
 * #sheet for detail renders and appends one .sec (the room's existing
 * detail grammar) with chips to FILM for nodes in CIV_FILM_LINKS.
 * The node id is recovered from the rendered detail itself, in order:
 * hero image file name (img/<id>.jpg), the h2 name matched against
 * window.CIV_NODES, the last clicked [data-open], the ?card= param.
 * Language follows localStorage "studio-lang" (ja -> ja, else en);
 * CIV reloads the page on language change, so no live re-render. */
(function () {
  "use strict";
  var LINKS = window.CIV_FILM_LINKS;
  var NODES = window.CIV_NODES || [];
  if (!LINKS) return;
  var LABEL = { ja: "実在の出来事・人物を描いた映画", en: "Films depicting the real event or person" };
  var SRC = { ja: "裏取り", en: "Source" };
  var lastOpen = null;
  try {
    var q = new URLSearchParams(location.search).get("card");
    if (q) lastOpen = q;
  } catch (e) {}
  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("[data-open]") : null;
    if (el) lastOpen = el.getAttribute("data-open");
  }, true);

  var css = document.createElement("style");
  css.textContent = ".p09-chips{display:flex;gap:6px;flex-wrap:wrap}" +
    ".p09-chips a{background:#fffdf6;border:1.5px solid var(--gold2,#c9a227);border-radius:999px;padding:6px 13px;font-size:13.5px;text-decoration:none;color:inherit;font-weight:700}" +
    ".p09-note{font-size:13px;margin:6px 0}";
  document.head.appendChild(css);

  function lang() {
    var l = "ja";
    try { l = (localStorage.getItem("studio-lang") || "ja").toLowerCase(); } catch (e) {}
    return l === "ja" ? "ja" : "en";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function nodeId(sheet) {
    var img = sheet.querySelector("img.heroimg");
    if (img) {
      var m = /img\/([a-z0-9-]+)\.jpg/.exec(img.getAttribute("src") || "");
      if (m && LINKS[m[1]]) return m[1];
    }
    var h2 = sheet.querySelector("h2");
    if (h2) {
      var name = h2.textContent.trim();
      for (var i = 0; i < NODES.length; i++) {
        if ((NODES[i].ja === name || NODES[i].en === name) && LINKS[NODES[i].id]) return NODES[i].id;
      }
    }
    if (lastOpen && LINKS[lastOpen]) return lastOpen;
    return null;
  }
  function inject() {
    var sheet = document.getElementById("sheet");
    if (!sheet || sheet.querySelector(".p09-film")) return;
    var body = sheet.querySelector(".body");
    if (!body) return;
    var id = nodeId(sheet);
    if (!id) return;
    var list = LINKS[id];
    var L = lang();
    var h = '<div class="sec p09-film"><h3>' + esc(LABEL[L]) + '</h3><div class="p09-chips">';
    list.forEach(function (f) {
      h += '<a href="../film/#a=' + esc(f.addr) + '" data-tmdb="' + f.tmdb + '">' +
        esc(f.title[L]) + " (" + f.year + ")</a>";
    });
    h += "</div>";
    list.forEach(function (f) {
      h += '<p class="p09-note">' + esc(f.note[L]) + " " + esc(SRC[L]) +
        ': <a href="' + esc(f.evidence) + '" target="_blank" rel="noopener">Wikipedia</a></p>';
    });
    h += "</div>";
    var readBtn = body.querySelector("#readBtn");
    if (readBtn) body.insertBefore(document.createRange().createContextualFragment(h), readBtn);
    else body.insertAdjacentHTML("beforeend", h);
  }
  var sheetEl = document.getElementById("sheet");
  if (!sheetEl) return;
  new MutationObserver(function () { inject(); }).observe(sheetEl, { childList: true });
  inject();
})();
