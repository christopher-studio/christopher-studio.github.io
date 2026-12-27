/* papers-film-links.js — PAPERS ⇔ FILM cross-room links (pair 10), PAPERS side.
   Follows the room's add-on pattern (papers-enrich.js): watches #detail and,
   when a paper with a verified film link is open (#p=<slug>), injects a
   "この論文と映画" section with chips into the FILM room.
   Data: window.__PAPERS_FILM_LINKS__ from papers-film-links-data.js.
   FILM address code: film/index.html parses #a= as a signed base36 TMDB id
   (parseInt(...,36)), so the chip href encodes the TMDB anchor in base36. */
(function () {
  "use strict";
  var DATA = window.__PAPERS_FILM_LINKS__;
  if (!DATA || !DATA.bySlug) return;

  function lang() {
    var l = window.__STUDIO_LANG__ || document.documentElement.lang || "ja";
    return String(l).slice(0, 2) === "en" ? "en" : "ja";
  }
  var STR = {
    ja: { head: "この論文と映画", sub: "FILM の部屋で見る", ev: "裏取り" },
    en: { head: "This paper on film", sub: "See it in the FILM room", ev: "Source" }
  };
  function T(k) { return STR[lang()][k]; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function filmHref(tmdb) { return "../film/#a=" + Number(tmdb).toString(36); }

  var style = document.createElement("style");
  style.textContent =
    ".pfl-sec{margin-top:22px}" +
    ".pfl-item{margin:10px 0 14px}" +
    ".pfl-chip{display:inline-block;padding:9px 14px;border:1px solid var(--line,#3a3f4a);border-radius:999px;color:inherit;text-decoration:none;font-weight:600}" +
    ".pfl-chip small{opacity:.65;font-weight:400;margin-left:8px}" +
    ".pfl-chip:hover{border-color:var(--amber,#e8a33d)}" +
    ".pfl-note{margin:7px 2px 3px;font-size:.92em;line-height:1.65;opacity:.92}" +
    ".pfl-ev{margin:2px;font-size:.78em;opacity:.6}.pfl-ev a{color:inherit}";
  (document.head || document.documentElement).appendChild(style);

  function paperSlugFromHash() {
    var m = location.hash.match(/#p=([\w-]+)/);
    return m ? m[1] : null;
  }

  function inject() {
    var slug = paperSlugFromHash();
    var d = document.getElementById("detail");
    if (!slug || !d) return;
    var links = DATA.bySlug[slug];
    if (!links || !links.length) return;
    if (d.getAttribute("data-pfl") === slug && d.querySelector(".pfl-wrap")) return;
    d.setAttribute("data-pfl", slug);
    var ja = lang() === "ja";
    var html = '<section class="pfl-sec"><h3 class="sec-h">' + esc(T("head")) + "</h3>" +
      '<p class="pfl-note">' + esc(T("sub")) + "</p>";
    links.forEach(function (l) {
      html += '<div class="pfl-item">' +
        '<a class="pfl-chip" href="' + esc(filmHref(l.tmdb)) + '">' +
        esc(ja ? l.titleJa : l.titleEn) + "<small>" + l.year + "</small></a>" +
        '<p class="pfl-note">' + esc(ja ? l.noteJa : l.noteEn) + "</p>" +
        '<p class="pfl-ev">' + esc(T("ev")) + ': <a href="' + esc(l.evidence) + '" target="_blank" rel="noopener">' +
        esc(String(l.evidence).replace(/^https?:\/\//, "").split("/")[0]) + "</a></p></div>";
    });
    html += "</section>";
    var wrap = document.createElement("div");
    wrap.className = "pfl-wrap";
    wrap.innerHTML = html;
    var enr = d.querySelector(".enr-wrap");
    if (enr && enr.parentNode === d) d.insertBefore(wrap, enr);
    else {
      var rpt = d.querySelector(".studio-rpt-wrap");
      if (rpt) d.insertBefore(wrap, rpt); else d.appendChild(wrap);
    }
  }

  var mo = new MutationObserver(function () { inject(); });
  var detail = document.getElementById("detail");
  if (detail) mo.observe(detail, { childList: true });
  window.addEventListener("hashchange", function () {
    var d = document.getElementById("detail");
    if (d) d.removeAttribute("data-pfl");
    setTimeout(inject, 60);
  });
  if (paperSlugFromHash()) setTimeout(inject, 300);
})();
