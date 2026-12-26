/* papers-enrich.js — PAPERS enrichment add-on.
   Adds, without touching the room's own files:
   - detail sections: 系譜 (genealogy), ノーベル賞 (verified Nobel link),
     撤回・訂正の記録 (reproducibility record), 著者 (authors)
   - a citation map view (引用マップ) and an author view (著者からさがす)
   Data: window.__PAPERS_ENRICH__ from papers-enrich-data.js.
   Papers are opened through the room's own hash router (#p=<slug>). */
(function () {
  "use strict";
  var ENR = window.__PAPERS_ENRICH__;
  var PAPERS = window.__PAPERS__ || [];
  if (!ENR || !PAPERS.length) return;
  var bySlug = {};
  PAPERS.forEach(function (p) { bySlug[p.slug] = p; });

  function lang() {
    var l = window.__STUDIO_LANG__ || document.documentElement.lang || "ja";
    return l.slice(0, 2) === "en" ? "en" : "ja";
  }
  var STR = {
    ja: {
      navMap: "引用マップ", navAuthors: "著者からさがす",
      genealogy: "系譜 — この論文の前と後",
      citesH: "この論文が引用した、棚の論文", citedByH: "この論文を引用した、棚の論文",
      noLinks: "この棚の中では、直接の引用関係は見つかりませんでした。",
      citedTotal: "全体の引用数", influential: "影響の大きい引用", refsTotal: "参考文献の数",
      srcNote: "引用関係は Semantic Scholar と OpenAlex の実データで確かめました。",
      nobel: "ノーベル賞との関係", direct: "受賞のもとになった論文", program: "受賞した研究の中心になった論文",
      prizeFmt: "{y}年 ノーベル{cat}賞", authorsOf: "受賞した著者：", allLaureates: "その年の受賞者全員：",
      repro: "撤回・訂正の記録", reproNone: "撤回・訂正の記録は見つかりませんでした",
      reproNoneNote: "{srcs} の記録で確かめました（{date}時点）。",
      reproRetracted: "この論文は撤回されています", reproCorrected: "訂正の記録があります",
      reproConcern: "懸念表明の記録があります", reproUnchecked: "記録を確認できませんでした",
      reproUncheckedNote: "この論文は Crossref / OpenAlex に収録がなく、撤回・訂正の有無を確認できませんでした。",
      authors: "書いた人たち", authorPapers: "この棚の論文", allPapers: "発表した論文",
      allCited: "引用された回数", hIndex: "h-index", affiliation: "所属", fields: "専門",
      mapTitle: "引用マップ", mapHint: "丸が論文、線が引用の関係です。左が古く、右が新しい論文。丸をタップすると選べます。",
      open: "この論文を開く", authorsTitle: "著者からさがす", searchPh: "著者の名前でさがす",
      close: "閉じる", back: "← もどる", nobelLaureate: "ノーベル賞受賞者",
      inShelf: "棚の論文 {n} 本", year: "年"
    },
    en: {
      navMap: "Citation map", navAuthors: "Browse by author",
      genealogy: "Genealogy — before and after this paper",
      citesH: "Shelf papers this paper cites", citedByH: "Shelf papers citing this paper",
      noLinks: "No direct citation link to another shelf paper was found.",
      citedTotal: "Total citations", influential: "Influential citations", refsTotal: "References",
      srcNote: "Citation links verified in Semantic Scholar and OpenAlex data.",
      nobel: "Nobel Prize connection", direct: "The paper behind the prize", program: "A central paper of the prize-winning research",
      prizeFmt: "Nobel Prize in {cat}, {y}", authorsOf: "Laureate authors: ", allLaureates: "All laureates that year: ",
      repro: "Retraction & correction record", reproNone: "No retraction or correction record found",
      reproNoneNote: "Checked in {srcs} records (as of {date}).",
      reproRetracted: "This paper has been retracted", reproCorrected: "A correction is on record",
      reproConcern: "An expression of concern is on record", reproUnchecked: "Record could not be checked",
      reproUncheckedNote: "This paper is not indexed in Crossref / OpenAlex, so its retraction status could not be checked.",
      authors: "The authors", authorPapers: "Papers on this shelf", allPapers: "Papers published",
      allCited: "Times cited", hIndex: "h-index", affiliation: "Affiliation", fields: "Fields",
      mapTitle: "Citation map", mapHint: "Circles are papers, lines are citations. Older papers are on the left. Tap a circle to select it.",
      open: "Open this paper", authorsTitle: "Browse by author", searchPh: "Search by author name",
      close: "Close", back: "← Back", nobelLaureate: "Nobel laureate",
      inShelf: "{n} on this shelf", year: ""
    }
  };
  function T(k) { return (STR[lang()] || STR.ja)[k] || STR.ja[k] || k; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function clusterName(cl) {
    var d = window.__STUDIO_DICT__ || {};
    var e = d["cl_" + cl];
    if (e) return e[lang()] || e.ja || cl;
    return cl;
  }
  function titleOf(p) { return lang() === "ja" ? (p.jaTitle || p.title) : p.title; }

  /* ---------------- home nav ---------------- */
  function injectNav() {
    var home = document.getElementById("view-home");
    if (!home || home.querySelector(".enr-nav")) return;
    var nav = document.createElement("div");
    nav.className = "enr-nav";
    nav.innerHTML =
      '<button type="button" data-enr="map">' + esc(T("navMap")) + "</button>" +
      '<button type="button" data-enr="authors">' + esc(T("navAuthors")) + "</button>";
    home.insertBefore(nav, home.firstChild);
    nav.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-enr]");
      if (!b) return;
      if (b.getAttribute("data-enr") === "map") openMap();
      else openAuthors(null);
    });
  }

  /* ---------------- detail sections ---------------- */
  function paperSlugFromHash() {
    var m = location.hash.match(/#p=([\w-]+)/);
    return m ? m[1] : null;
  }
  function linkChip(slug) {
    var p = bySlug[slug];
    if (!p) return "";
    return '<button type="button" class="enr-link" data-goto="' + esc(slug) + '">' +
      esc(titleOf(p)) + "<small>" + p.year + " · " + esc(clusterName(p.cluster)) + "</small></button>";
  }
  function enrichDetail() {
    var slug = paperSlugFromHash();
    var d = document.getElementById("detail");
    if (!slug || !d) return;
    if (d.getAttribute("data-enr") === slug && d.querySelector(".enr-wrap")) return;
    var e = ENR.papers[slug];
    var p = bySlug[slug];
    if (!e || !p) return;
    d.setAttribute("data-enr", slug);
    var html = "";

    /* Nobel badge for newly verified papers the base data had not flagged */
    if (e.nobel && !p.nobel) {
      var badges = d.querySelector(".badges");
      if (badges && !badges.querySelector(".enr-badge-new")) {
        var nb = document.createElement("span");
        nb.className = "enr-badge-new";
        nb.textContent = lang() === "ja" ? "ノーベル賞につながる" : "Nobel-linked";
        badges.appendChild(nb);
      }
    }

    /* --- genealogy --- */
    html += '<section class="enr-sec"><h3 class="sec-h">' + esc(T("genealogy")) + "</h3>";
    html += '<div class="enr-stats">' +
      (e.citationCount != null ? '<div class="enr-stat"><b>' + e.citationCount.toLocaleString() + "</b><span>" + esc(T("citedTotal")) + "</span></div>" : "") +
      (e.influential != null ? '<div class="enr-stat"><b>' + e.influential.toLocaleString() + "</b><span>" + esc(T("influential")) + "</span></div>" : "") +
      (e.referenceCount != null ? '<div class="enr-stat"><b>' + e.referenceCount.toLocaleString() + "</b><span>" + esc(T("refsTotal")) + "</span></div>" : "") +
      "</div>";
    if (e.cites && e.cites.length) {
      html += '<p class="enr-subh">' + esc(T("citesH")) + '</p><div class="enr-links">' +
        e.cites.map(linkChip).join("") + "</div>";
    }
    if (e.citedBy && e.citedBy.length) {
      html += '<p class="enr-subh">' + esc(T("citedByH")) + '</p><div class="enr-links">' +
        e.citedBy.map(linkChip).join("") + "</div>";
    }
    if ((!e.cites || !e.cites.length) && (!e.citedBy || !e.citedBy.length)) {
      html += '<p class="enr-note">' + esc(T("noLinks")) + "</p>";
    }
    html += '<p class="enr-small">' + esc(T("srcNote")) + "</p></section>";

    /* --- Nobel --- */
    if (e.nobel) {
      var n = e.nobel;
      var catJa = { physics: "物理学", chemistry: "化学", medicine: "生理学・医学", economics: "経済学", literature: "文学", peace: "平和" }[n.category] || n.category;
      var catEn = { physics: "Physics", chemistry: "Chemistry", medicine: "Physiology or Medicine", economics: "Economic Sciences", literature: "Literature", peace: "Peace" }[n.category] || n.category;
      html += '<section class="enr-sec enr-nobel"><h3 class="sec-h">' + esc(T("nobel")) + "</h3>" +
        '<p class="prize">' + esc(T("prizeFmt").replace("{y}", n.year).replace("{cat}", lang() === "ja" ? catJa : catEn)) + "</p>" +
        '<p class="enr-note">' + esc(lang() === "ja" ? n.noteJa : n.noteEn) + "</p>" +
        '<p class="enr-small">' + esc(n.tier === "direct" ? T("direct") : T("program")) + "</p>" +
        (n.motivation ? '<p class="motiv">“' + esc(n.motivation) + '”</p>' : "") +
        '<p class="enr-small">' + esc(T("authorsOf")) + esc(n.authorLaureates.join(", ")) + "</p>" +
        (n.laureates.length > n.authorLaureates.length ? '<p class="enr-small">' + esc(T("allLaureates")) + esc(n.laureates.join(", ")) + "</p>" : "") + "</section>";
    }

    /* --- reproducibility / retraction record --- */
    var r = e.repro || { status: "unchecked" };
    var bad = r.status === "retracted" || r.status === "concern";
    html += '<section class="enr-sec enr-repro' + (bad ? " bad" : "") + '"><h3 class="sec-h">' + esc(T("repro")) + "</h3>";
    if (r.status === "retracted") html += '<p class="status">' + esc(T("reproRetracted")) + "</p>";
    else if (r.status === "corrected") html += '<p class="status">' + esc(T("reproCorrected")) + "</p>";
    else if (r.status === "concern") html += '<p class="status">' + esc(T("reproConcern")) + "</p>";
    else if (r.status === "none") html += '<p class="status">' + esc(T("reproNone")) + "</p>";
    else html += '<p class="status">' + esc(T("reproUnchecked")) + "</p>";
    if (r.detail) html += '<p class="enr-note">' + esc(r.detail) + "</p>";
    html += '<p class="enr-small">' + esc(r.status === "unchecked" ? T("reproUncheckedNote") : T("reproNoneNote").replace("{date}", ENR.meta.checkedDate || "").replace("{srcs}", (r.sources || []).join(" / "))) + "</p></section>";

    /* --- authors --- */
    if (e.authors && e.authors.length) {
      html += '<section class="enr-sec"><h3 class="sec-h">' + esc(T("authors")) + '</h3><div class="enr-links">' +
        e.authors.map(function (k) {
          var a = ENR.authors[k];
          if (!a) return "";
          return '<button type="button" class="enr-link" data-author="' + esc(k) + '">' + esc(a.name) +
            (a.nobel ? "<small>" + esc(T("nobelLaureate")) + "</small>" : "") + "</button>";
        }).join("") + "</div></section>";
    }

    var wrap = document.createElement("div");
    wrap.className = "enr-wrap";
    wrap.innerHTML = html;
    var rpt = d.querySelector(".studio-rpt-wrap");
    if (rpt) d.insertBefore(wrap, rpt); else d.appendChild(wrap);
    wrap.addEventListener("click", function (ev) {
      var g = ev.target.closest("[data-goto]");
      if (g) { location.hash = "p=" + g.getAttribute("data-goto"); return; }
      var a = ev.target.closest("[data-author]");
      if (a) openAuthors(a.getAttribute("data-author"));
    });
  }

  /* ---------------- overlay scaffolding ---------------- */
  function makeView(id, title) {
    var v = document.getElementById(id);
    if (v) return v;
    v = document.createElement("div");
    v.className = "enr-view";
    v.id = id;
    v.hidden = true;
    v.innerHTML = "<header>" +
      '<button type="button" class="bkbtn" data-act="back" hidden>' + esc(T("back")) + "</button>" +
      "<h2>" + esc(title) + "</h2>" +
      '<button type="button" class="xbtn" data-act="close">' + esc(T("close")) + "</button></header>" +
      '<div class="body"></div>';
    document.body.appendChild(v);
    v.querySelector('[data-act="close"]').addEventListener("click", function () { closeView(v); });
    return v;
  }
  function showView(v) { v.hidden = false; document.body.style.overflow = "hidden"; }
  function closeView(v) { v.hidden = true; document.body.style.overflow = ""; }
  function gotoPaper(slug) {
    document.querySelectorAll(".enr-view").forEach(function (v) { closeView(v); });
    if (paperSlugFromHash() === slug) { location.hash = ""; }
    setTimeout(function () { location.hash = "p=" + slug; }, 30);
  }

  /* ---------------- citation map ---------------- */
  var mapState = { sel: null };
  function openMap() {
    var v = makeView("enr-map-view", T("mapTitle"));
    var body = v.querySelector(".body");
    body.classList.add("noscroll");
    if (!body.querySelector("svg")) buildMap(v, body);
    showView(v);
  }
  function buildMap(v, body) {
    var W = 1680, PADX = 70;
    var years = PAPERS.map(function (p) { return p.year; });
    var yMin = Math.min.apply(null, years), yMax = Math.max.apply(null, years);
    /* cluster bands: order of first appearance in the data (citation order) */
    var clusters = [];
    PAPERS.forEach(function (p) { if (clusters.indexOf(p.cluster) < 0) clusters.push(p.cluster); });
    var bandH = 64, H = clusters.length * bandH + 56;
    var pos = {};
    var byCluster = {};
    clusters.forEach(function (c) { byCluster[c] = []; });
    PAPERS.forEach(function (p) { byCluster[p.cluster].push(p); });
    clusters.forEach(function (c, bi) {
      var list = byCluster[c].slice().sort(function (a, b) { return a.year - b.year || b.cited - a.cited; });
      var rows = 3;
      list.forEach(function (p, i) {
        var x = PADX + (p.year - yMin) / Math.max(1, (yMax - yMin)) * (W - PADX * 2);
        var row = i % rows;
        var jitter = ((i * 37) % 13) - 6;
        pos[p.slug] = { x: x + jitter, y: bi * bandH + 34 + row * 17 + ((i * 11) % 5), p: p };
      });
    });
    function rad(p) { return 4.5 + Math.min(7, Math.log10((p.cited || 0) + 1) * 1.9); }
    var s = '<svg id="enr-map-svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid meet">';
    s += '<g id="enr-map-g">';
    clusters.forEach(function (c, bi) {
      s += '<text class="enr-band-label" x="8" y="' + (bi * bandH + 22) + '">' + esc(clusterName(c)) + "</text>";
      s += '<line x1="' + PADX + '" x2="' + (W - 30) + '" y1="' + (bi * bandH + bandH - 4) + '" y2="' + (bi * bandH + bandH - 4) + '" stroke="rgba(34,48,74,.12)"/>';
    });
    [yMin, 1950, 1970, 1990, 2010, yMax].forEach(function (yy) {
      if (yy < yMin || yy > yMax) return;
      var x = PADX + (yy - yMin) / Math.max(1, (yMax - yMin)) * (W - PADX * 2);
      s += '<text class="enr-year-label" x="' + x + '" y="' + (H - 8) + '" text-anchor="middle">' + yy + "</text>";
    });
    ENR.edges.forEach(function (e) {
      var a = pos[e[0]], b = pos[e[1]];
      if (!a || !b) return;
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 16;
      s += '<path class="enr-edge" data-a="' + e[0] + '" data-b="' + e[1] + '" d="M' + a.x + "," + a.y + " Q" + mx + "," + my + " " + b.x + "," + b.y + '"/>';
    });
    PAPERS.forEach(function (p) {
      var q = pos[p.slug];
      s += '<g class="enr-node" data-slug="' + esc(p.slug) + '" transform="translate(' + q.x + "," + q.y + ')">' +
        '<circle r="' + rad(p).toFixed(1) + '" fill="' + (ENR.papers[p.slug] && ENR.papers[p.slug].nobel ? "#D8543E" : "#2E5FA3") + '"></circle></g>';
    });
    s += "</g></svg>";
    body.innerHTML = s + '<div class="enr-map-info" id="enr-map-info">' + esc(T("mapHint")) + "</div>";
    var svg = body.querySelector("svg");
    var g = body.querySelector("#enr-map-g");
    var view = { k: 1, x: 0, y: 0 };
    function apply() { g.setAttribute("transform", "translate(" + view.x + "," + view.y + ") scale(" + view.k + ")"); }
    /* pan / pinch / wheel — the room's usual map grammar */
    var pointers = {}, pinchD = 0, moved = 0, lastTap = null;
    svg.addEventListener("pointerdown", function (ev) {
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      moved = 0;
      try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
      if (Object.keys(pointers).length === 2) {
        var ps = Object.values(pointers);
        pinchD = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      }
    });
    svg.addEventListener("pointermove", function (ev) {
      if (!pointers[ev.pointerId]) return;
      var prev = pointers[ev.pointerId];
      var dx = ev.clientX - prev.x, dy = ev.clientY - prev.y;
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      moved += Math.abs(dx) + Math.abs(dy);
      if (Object.keys(pointers).length === 2) {
        var ps = Object.values(pointers);
        var d2 = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        if (pinchD > 0) { view.k = Math.max(0.5, Math.min(6, view.k * (d2 / pinchD))); apply(); }
        pinchD = d2;
      } else {
        var rect = svg.getBoundingClientRect();
        var sx = W / rect.width, sy = H / rect.height;
        view.x += dx * sx; view.y += dy * sy; apply();
      }
    });
    function endPointer(ev) {
      var pt = pointers[ev.pointerId];
      delete pointers[ev.pointerId];
      if (pt && moved < 6) {
        var node = ev.target.closest ? ev.target.closest(".enr-node") : null;
        if (node) selectNode(node.getAttribute("data-slug"));
      }
    }
    svg.addEventListener("pointerup", endPointer);
    svg.addEventListener("pointercancel", endPointer);
    svg.addEventListener("wheel", function (ev) {
      ev.preventDefault();
      view.k = Math.max(0.5, Math.min(6, view.k * (ev.deltaY < 0 ? 1.12 : 0.89)));
      apply();
    }, { passive: false });
    function selectNode(slug) {
      mapState.sel = slug;
      svg.querySelectorAll(".enr-node").forEach(function (n) {
        n.classList.toggle("sel", n.getAttribute("data-slug") === slug);
      });
      svg.querySelectorAll(".enr-edge").forEach(function (e) {
        e.classList.toggle("hl", e.getAttribute("data-a") === slug || e.getAttribute("data-b") === slug);
      });
      var p = bySlug[slug];
      var info = document.getElementById("enr-map-info");
      if (p && info) {
        info.innerHTML = "<b>" + esc(titleOf(p)) + "</b> (" + p.year + ") · " + esc(clusterName(p.cluster)) +
          '<button type="button" id="enr-open-btn">' + esc(T("open")) + "</button>";
        document.getElementById("enr-open-btn").addEventListener("click", function () { gotoPaper(slug); });
      }
    }
  }

  /* ---------------- authors ---------------- */
  function openAuthors(authorKey) {
    var v = makeView("enr-author-view", T("authorsTitle"));
    var body = v.querySelector(".body");
    var back = v.querySelector('[data-act="back"]');
    if (authorKey) renderAuthor(v, body, back, authorKey);
    else renderAuthorIndex(v, body, back);
    showView(v);
  }
  function renderAuthorIndex(v, body, back) {
    back.hidden = true;
    back.onclick = null;
    var keys = Object.keys(ENR.authors).sort(function (a, b) {
      var A = ENR.authors[a], B = ENR.authors[b];
      return B.papers.length - A.papers.length || (B.citationCount || 0) - (A.citationCount || 0);
    });
    body.innerHTML = '<div class="enr-search"><input type="search" id="enr-aq" placeholder="' + esc(T("searchPh")) + '"></div>' +
      '<div class="enr-author-list" id="enr-alist"></div>';
    var list = body.querySelector("#enr-alist");
    function draw(q) {
      var n = 0, html = "";
      for (var i = 0; i < keys.length && n < 300; i++) {
        var a = ENR.authors[keys[i]];
        if (q && a.name.toLowerCase().indexOf(q.toLowerCase()) < 0) continue;
        n++;
        html += '<button type="button" class="enr-author-row" data-ak="' + esc(keys[i]) + '"><b>' + esc(a.name) + "</b>" +
          (a.nobel ? ' <span class="enr-badge-new">' + esc(T("nobelLaureate")) + "</span>" : "") +
          "<small>" + esc(T("inShelf").replace("{n}", a.papers.length)) +
          (a.affiliations && a.affiliations.length ? " · " + esc(a.affiliations[0]) : "") +
          (a.fields && a.fields.length ? " · " + esc(a.fields.slice(0, 2).join(" / ")) : "") + "</small></button>";
      }
      list.innerHTML = html || '<p class="enr-note" style="padding:12px 4px;">—</p>';
    }
    draw("");
    body.querySelector("#enr-aq").addEventListener("input", function (ev) { draw(ev.target.value); });
    list.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-ak]");
      if (b) renderAuthor(v, body, back, b.getAttribute("data-ak"));
    });
  }
  function renderAuthor(v, body, back, key) {
    var a = ENR.authors[key];
    if (!a) return;
    back.hidden = false;
    back.onclick = function () { renderAuthorIndex(v, body, back); };
    var stats = "";
    if (a.paperCount != null || a.citationCount != null) {
      stats = '<div class="enr-stats">' +
        (a.paperCount != null ? '<div class="enr-stat"><b>' + a.paperCount.toLocaleString() + "</b><span>" + esc(T("allPapers")) + "</span></div>" : "") +
        (a.citationCount != null ? '<div class="enr-stat"><b>' + a.citationCount.toLocaleString() + "</b><span>" + esc(T("allCited")) + "</span></div>" : "") +
        (a.hIndex != null ? '<div class="enr-stat"><b>' + a.hIndex + "</b><span>" + esc(T("hIndex")) + "</span></div>" : "") + "</div>";
    }
    body.innerHTML = '<div class="enr-author-head"><h3>' + esc(a.name) + "</h3>" +
      (a.nobel ? '<span class="enr-badge-new">' + esc(T("nobelLaureate")) + "</span>" : "") +
      (a.affiliations && a.affiliations.length ? '<p class="enr-small">' + esc(T("affiliation")) + "：" + esc(a.affiliations.join(" / ")) + "</p>" : "") +
      (a.fields && a.fields.length ? '<p class="enr-small">' + esc(T("fields")) + "：" + esc(a.fields.join(" / ")) + "</p>" : "") +
      stats +
      '<p class="enr-subh">' + esc(T("authorPapers")) + '</p><div class="enr-links">' +
      a.papers.map(linkChip).join("") + "</div></div>";
    body.querySelector(".enr-author-head").addEventListener("click", function (ev) {
      var g = ev.target.closest("[data-goto]");
      if (g) gotoPaper(g.getAttribute("data-goto"));
    });
    body.scrollTop = 0;
  }

  /* ---------------- boot ---------------- */
  injectNav();
  // the host page can re-render #view-home after boot (language data load),
  // which would wipe the injected nav; re-inject whenever it disappears
  var homeEl = document.getElementById("view-home");
  if (homeEl && window.MutationObserver) {
    new MutationObserver(function () {
      if (!homeEl.querySelector(".enr-nav")) injectNav();
    }).observe(homeEl, { childList: true });
  }
  window.addEventListener("hashchange", function () { setTimeout(injectNav, 120); });
  var mo = new MutationObserver(function () { enrichDetail(); });
  var detail = document.getElementById("detail");
  if (detail) mo.observe(detail, { childList: true });
  window.addEventListener("hashchange", function () {
    var d = document.getElementById("detail");
    if (d) d.removeAttribute("data-enr");
    setTimeout(enrichDetail, 60);
  });
  if (paperSlugFromHash()) setTimeout(enrichDetail, 300);
})();

/* ============================================================
 * LayerLanding named-return (DC-E9 rollout, 2026-12-25 lane-g)
 * PAPERS addresses its records by hash (#p=<slug>), so the mount
 * condition also accepts that form. Behaviour is otherwise the
 * shared pattern: named return with an origin token only (the
 * room-top fallback was removed, owner decision 2026-12-25), and
 * no button on a normal visit.
 * ============================================================ */
(function () {
  var ROOM = 'PAPERS';
  function mount() {
    if (!window.LayerLanding) return;
    if (document.querySelector('.ll-back')) return;
    try {
      var a = window.LayerLanding.parse();
      if (a.card || a.sec || a.ret || a.from || /#p=/.test(location.hash || '')) {
        window.LayerLanding.mountReturn({ fallback: 'none' });
      }
    } catch (e) {}
  }
  function go() {
    if (window.LayerLanding) { mount(); return; }
    var s = document.createElement('script');
    s.src = '../shared/landing.js';
    s.onload = mount;
    s.onerror = function () {};
    (document.head || document.documentElement).appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
