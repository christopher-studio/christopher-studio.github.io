/* ART — collections: UNESCO Intangible Cultural Heritage (903 elements),
   Museums (83), Seven Wonders of the World (14). Integrated 2026-12-24.
   Data: ich-data.js (window.ART_ICH), museums-data.js (ART_MUSEUMS),
   wonders-data.js (ART_WONDERS) — kept as separate files, read-only here.
   Works stay in app.js untouched: museum cards link into works via
   window.ART_openDetail, and work details link back to museum cards via
   window.ART_openCollItem (used by the museum box app.js renders when
   window.ART_MUS_BY_WORK has the work). Body text follows the ART room's
   current state: names in every language the data carries, summaries and
   viewpoints in ja/en (other languages fall back to en, never invented). */
(function () {
  "use strict";
  var ICH = (window.ART_ICH && window.ART_ICH.items) || [];
  var MUS = (window.ART_MUSEUMS && window.ART_MUSEUMS.items) || [];
  var WON = (window.ART_WONDERS && window.ART_WONDERS.items) || [];
  var WORKS = (window.ART_DATA && window.ART_DATA.works) || [];
  var workByKey = {}, musByKey = {}, musByWork = {};
  WORKS.forEach(function (w) { workByKey[w.key] = w; });
  MUS.forEach(function (m) {
    musByKey[m.key] = m;
    (m.works || []).forEach(function (wk) { if (!musByWork[wk]) musByWork[wk] = m; });
  });
  window.ART_MUS_BY_WORK = musByWork;
  /* perf lane 2 (2026-12-25): ICH detail fields (summary, official
     description, lens, domains...) live in ich-detail-*.js, fetched in
     the background after load and merged into the ICH items in place;
     opening an ICH detail waits for the merge. */
  var ICH_DETAIL_CHUNKS = 2, ichDetailPromise = null, ichDetailMerged = false;
  function mergeIchDetail() {
    var byKey = {};
    (window.ICH_DETAIL_PARTS || []).forEach(function (p) { for (var k in p) byKey[k] = p[k]; });
    ICH.forEach(function (it) {
      var dd = byKey[it.key];
      if (dd) for (var k in dd) it[k] = dd[k];
    });
    ichDetailMerged = true;
  }
  function ensureIchDetail() {
    if (ichDetailMerged) return Promise.resolve();
    if (!ichDetailPromise) {
      ichDetailPromise = new Promise(function (res) {
        var left = ICH_DETAIL_CHUNKS;
        if (!left) { mergeIchDetail(); res(); return; }
        for (var i = 1; i <= ICH_DETAIL_CHUNKS; i++) {
          var sc = document.createElement("script");
          sc.src = "ich-detail-" + i + ".js";
          sc.onload = sc.onerror = function () { if (--left === 0) { mergeIchDetail(); res(); } };
          document.head.appendChild(sc);
        }
      });
    }
    return ichDetailPromise;
  }
  if (document.readyState === "complete") setTimeout(ensureIchDetail, 2000);
  else window.addEventListener("load", function () { setTimeout(ensureIchDetail, 2000); });


  function lang() {
    if (window.ART_getLang) return window.ART_getLang();
    try { return localStorage.getItem("art-lang") || "ja"; } catch (e) { return "ja"; }
  }
  function L() { return lang() === "ja" ? "ja" : "en"; }
  function txd(d) { if (!d) return ""; return d[lang()] || d.en || d.ja || ""; }
  function txdj(d) { if (!d) return ""; return d[L()] || d.en || d.ja || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  var UI = {
    tabWorks: { ja: "作品", en: "Works" },
    tabIch: { ja: "無形文化遺産", en: "Intangible Heritage" },
    tabMus: { ja: "美術館・博物館", en: "Museums" },
    tabWon: { ja: "世界の七不思議", en: "Seven Wonders" },
    searchIch: { ja: "名称・国で検索", en: "Search by name or country" },
    searchMus: { ja: "館名・都市・国で検索", en: "Search by name, city or country" },
    searchWon: { ja: "名称で検索", en: "Search by name" },
    all: { ja: "すべて", en: "All" },
    fHolder: { ja: "所蔵館", en: "Holding museums" },
    fTea: { ja: "来館者数上位（TEA 2023）", en: "Most visited (TEA 2023)" },
    fFlagship: { ja: "主要館", en: "Flagship museums" },
    fAncient: { ja: "古代の七不思議", en: "Ancient Wonders" },
    fNew: { ja: "新・世界七不思議", en: "New Wonders" },
    items: { ja: "件", en: "items" },
    more: { ja: "もっと見る", en: "Show more" },
    noHit: { ja: "条件に合う項目がありません。絞り込みを変えてみてください。", en: "No items match. Try changing the filters." },
    sumLabel: { ja: "概要", en: "Summary" },
    descOfficial: { ja: "公式説明（英語）", en: "Official description" },
    lensIch: { ja: "文化・伝統の視点", en: "Cultural-tradition viewpoint" },
    lensMus: { ja: "美術館学の視点", en: "Museology viewpoint" },
    lensWon: { ja: "七不思議の視点", en: "Wonder viewpoint" },
    fList: { ja: "区分", en: "List" },
    fYearInsc: { ja: "登録年", en: "Inscribed" },
    fCountry: { ja: "国", en: "Country" },
    fDomains: { ja: "分野", en: "Domains" },
    fCoord: { ja: "座標", en: "Coordinates" },
    fLocation: { ja: "所在地", en: "Location" },
    fOpened: { ja: "開館年", en: "Opened" },
    fWorksInArt: { ja: "ART収録作品", en: "Works in ART" },
    fTeaRank: { ja: "TEA/AECOM 2023 来館者数", en: "TEA/AECOM 2023 visitors" },
    fSet: { ja: "区分", en: "Set" },
    fStatus: { ja: "状態", en: "Status" },
    stExtant: { ja: "現存", en: "Extant" },
    stLost: { ja: "現存せず（遺跡地）", en: "Lost (site remains)" },
    fHeritage: { ja: "世界遺産", en: "World Heritage" },
    musWorksHead: { ja: "この館にある ART 作品", en: "ART works held here" },
    wonWorkHead: { ja: "作品カード", en: "Work card" },
    seeGlobe: { ja: "地球儀で見る", en: "See on the globe" },
    official: { ja: "UNESCO 公式ページ", en: "Official UNESCO page" },
    imgCredit: { ja: "画像", en: "Image" }
  };
  function u(k) { var d = UI[k]; return d ? (d[L()] || d.en || "") : ""; }

  var PAGE = 120;
  var SECTIONS = {
    ich: { items: ICH, tab: "collTabIch", tabKey: "tabIch", searchKey: "searchIch",
      filters: [["all", "all"], ["RL", null], ["USL", null], ["BSP", null]] },
    mus: { items: MUS, tab: "collTabMus", tabKey: "tabMus", searchKey: "searchMus",
      filters: [["all", "all"], ["holder", "fHolder"], ["tea2023", "fTea"], ["flagship", "fFlagship"]] },
    won: { items: WON, tab: "collTabWon", tabKey: "tabWon", searchKey: "searchWon",
      filters: [["all", "all"], ["ancient", "fAncient"], ["new", "fNew"]] }
  };
  var state = {
    ich: { q: "", f: "all", shown: PAGE },
    mus: { q: "", f: "all", shown: PAGE },
    won: { q: "", f: "all", shown: PAGE }
  };
  var cur = "works";
  var collStack = [];
  var collActive = false;
  var collReturnWork = null;

  function $(id) { return document.getElementById(id); }
  var collView = $("collView"), collWall = $("collWall"), collChips = $("collChips"),
      collCount = $("collCount"), collSearch = $("collSearch"), collMore = $("collMore");
  if (!collView) return;
  var worksBlocks = [$("todaySec"), document.querySelector(".museum-entry"),
    document.querySelector(".art-study-tabs"),
    document.querySelector(".controls:not(.coll-controls)"),
    $("wall"), $("studyView")].filter(Boolean);

  function nameOf(sec, it) { return txd(it.name); }
  function metaOf(sec, it) {
    if (sec === "ich") return (L() === "ja" ? it.listJa : it.listEn) + " ・ " + it.year + " ・ " +
      it.countries.map(function (c) { return L() === "ja" ? (c.ja || c.en) : c.en; }).join(", ");
    if (sec === "mus") return txd(it.city) + " ・ " + txd(it.country) + (it.year ? " ・ " + it.year : "");
    return u(it.set === "ancient" ? "fAncient" : "fNew") + (it.status === "lost" ? " ・ " + u("stLost") : "");
  }
  function filterVal(sec, it) {
    if (sec === "ich") return it.list;
    if (sec === "mus") return it.basis;
    return it.set;
  }
  function filterChipLabel(sec, fid, lk) {
    if (lk) return u(lk);
    if (sec === "ich") {
      var sample = { RL: ["代表リスト", "Representative List"], USL: ["緊急保護リスト", "Urgent Safeguarding"], BSP: ["優良事例レジスター", "Good Practices"] }[fid];
      return sample ? sample[L() === "ja" ? 0 : 1] : fid;
    }
    return fid;
  }
  function matches(sec, it) {
    var st = state[sec];
    if (st.f !== "all" && filterVal(sec, it) !== st.f) return false;
    var q = st.q.trim().toLowerCase();
    if (!q) return true;
    var hay = Object.keys(it.name || {}).map(function (k) { return it.name[k]; }).join(" ");
    if (sec === "ich") hay += " " + it.countries.map(function (c) { return c.en + " " + (c.ja || ""); }).join(" ") + " " + it.listJa + " " + it.listEn;
    if (sec === "mus") hay += " " + txd(it.city) + " " + (it.city.en || "") + " " + txd(it.country) + " " + (it.country.en || "");
    return hay.toLowerCase().indexOf(q) >= 0;
  }
  function sorted(sec, list) {
    var a = list.slice();
    if (sec === "ich") a.sort(function (x, y) { return (y.year - x.year) || (x.key < y.key ? -1 : 1); });
    if (sec === "mus") a.sort(function (x, y) { return (y.workCount - x.workCount) || (txd(x.name) < txd(y.name) ? -1 : 1); });
    return a;
  }

  function labelTabs() {
    $("collTabWorks").innerHTML = esc(u("tabWorks")) + '<span class="n">' + WORKS.length + "</span>";
    $("collTabIch").innerHTML = esc(u("tabIch")) + '<span class="n">' + ICH.length + "</span>";
    $("collTabMus").innerHTML = esc(u("tabMus")) + '<span class="n">' + MUS.length + "</span>";
    $("collTabWon").innerHTML = esc(u("tabWon")) + '<span class="n">' + WON.length + "</span>";
  }
  function markTabs() {
    [["collTabWorks", "works"], ["collTabIch", "ich"], ["collTabMus", "mus"], ["collTabWon", "won"]].forEach(function (p) {
      $(p[0]).classList.toggle("on", cur === p[1]);
    });
  }

  function renderColl() {
    var sec = cur, cfg = SECTIONS[sec], st = state[sec];
    collSearch.setAttribute("placeholder", u(cfg.searchKey));
    if (collSearch.value !== st.q) collSearch.value = st.q;
    collChips.innerHTML = "";
    cfg.filters.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "chip"; b.type = "button";
      b.setAttribute("aria-pressed", st.f === f[0] ? "true" : "false");
      b.textContent = filterChipLabel(sec, f[0], f[1]);
      b.addEventListener("click", function () { st.f = f[0]; st.shown = PAGE; renderColl(); });
      collChips.appendChild(b);
    });
    var list = sorted(sec, cfg.items.filter(function (it) { return matches(sec, it); }));
    collCount.textContent = list.length + " / " + cfg.items.length + " " + u("items");
    collWall.innerHTML = "";
    if (!list.length) {
      var p = document.createElement("p");
      p.className = "empty-note"; p.textContent = u("noHit");
      collWall.appendChild(p);
    }
    list.slice(0, st.shown).forEach(function (it) {
      var b = document.createElement("button");
      b.className = "tile"; b.type = "button";
      var img = document.createElement("div"); img.className = "tile-img";
      if (it.img) img.style.backgroundImage = "url(" + it.img + ")";
      var cap = document.createElement("div"); cap.className = "tile-cap";
      var tt = document.createElement("p"); tt.className = "tile-title"; tt.textContent = nameOf(sec, it);
      var tm = document.createElement("p"); tm.className = "tile-meta"; tm.textContent = metaOf(sec, it);
      cap.appendChild(tt); cap.appendChild(tm); b.appendChild(img); b.appendChild(cap);
      b.addEventListener("click", function () { openColl(sec, it.key, null); });
      collWall.appendChild(b);
    });
    collMore.hidden = list.length <= st.shown;
    collMore.textContent = u("more");
  }

  function switchTab(sec) {
    cur = sec;
    collStack = [];
    markTabs();
    if (sec === "works") {
      collView.hidden = true;
      worksBlocks.forEach(function (el) { el.classList.remove("coll-hide"); });
    } else {
      worksBlocks.forEach(function (el) { el.classList.add("coll-hide"); });
      collView.hidden = false;
      renderColl();
    }
  }

  /* ---------- detail (shared #detail overlay, ART classes) ---------- */
  function findItem(sec, key) {
    var arr = SECTIONS[sec].items;
    for (var i = 0; i < arr.length; i++) if (arr[i].key === key) return arr[i];
    return null;
  }
  function fact(label, value) {
    if (!value) return "";
    return '<div class="fact"><dt>' + esc(label) + "</dt><dd>" + value + "</dd></div>";
  }
  function workTileHtml(w) {
    return '<button class="rel" data-wkey="' + w.key + '"><div class="rel-img" style="background-image:url(' +
      w.img + ')"></div><p>' + esc(txd(w.title)) + "</p></button>";
  }
  function buildDetailHtml(sec, it) {
    var html = "";
    html += '<div class="d-hero"><img src="' + it.img + '" alt="' + esc(nameOf(sec, it)) + '"></div>';
    var creditExtra = "";
    if (sec === "ich" && it.url) creditExtra = ' · <a href="' + it.url + '" target="_blank" rel="noopener">UNESCO</a>';
    if (sec !== "ich" && it.qid) creditExtra = ' · Wikidata <a href="https://www.wikidata.org/wiki/' + it.qid + '" target="_blank" rel="noopener">' + it.qid + "</a>";
    html += '<div class="d-credit">' + u("imgCredit") + ": " + esc(it.credit || "") +
      (it.license ? " · " + esc(it.license) : "") + creditExtra + "</div>";
    html += '<div class="d-head"><h2 class="d-title">' + esc(nameOf(sec, it)) + '</h2><p class="d-artist">' + esc(metaOf(sec, it)) + "</p></div>";

    if (sec === "ich") {
      html += '<p class="d-sum">' + esc(txdj(it.summary)) + "</p>";
      if (it.domains && it.domains.length) {
        html += '<div class="coll-tags">' + it.domains.map(function (d) {
          return '<span class="tag">' + esc(txdj(d)) + "</span>";
        }).join("") + "</div>";
      }
      html += '<dl class="facts">'
        + fact(u("fList"), esc(L() === "ja" ? it.listJa : it.listEn))
        + fact(u("fYearInsc"), esc(it.year + (it.proclaimed ? " (" + it.proclaimed + ")" : "")))
        + fact(u("fCountry"), esc(it.countries.map(function (c) { return L() === "ja" ? (c.ja || c.en) : c.en; }).join(", ")))
        + fact(u("fCoord"), it.lat != null ? esc(it.lat.toFixed(4) + ", " + it.lon.toFixed(4)) : "")
        + "</dl>";
      if (L() === "ja" && it.descEn) {
        html += '<section class="lens-sec"><h3>' + u("descOfficial") + '</h3><p class="d-sum-en">' + esc(it.descEn) + "</p></section>";
      }
      html += '<section class="lens-sec"><h3>' + u("lensIch") + '</h3><div class="lens"><p>' + esc(txdj(it.lens)) + "</p></div></section>";
      html += '<div class="coll-act">'
        + (it.url ? '<a href="' + it.url + '" target="_blank" rel="noopener">' + u("official") + "</a>" : "")
        + (it.lat != null ? '<button type="button" data-globe="1">' + u("seeGlobe") + "</button>" : "")
        + "</div>";
    }
    if (sec === "mus") {
      html += '<p class="d-sum">' + esc(txdj(it.summary)) + "</p>";
      var tea = "";
      if (it.tea2023) tea = "#" + it.tea2023.rank + " · " + Number(it.tea2023.visitors).toLocaleString("en-US");
      html += '<dl class="facts">'
        + fact(u("fLocation"), esc(txd(it.city) + " · " + txd(it.country)))
        + fact(u("fOpened"), esc(it.year || ""))
        + fact(u("fWorksInArt"), it.workCount ? esc(it.workCount + "") : "")
        + fact(u("fTeaRank"), esc(tea))
        + fact(u("fCoord"), esc(it.lat.toFixed(4) + ", " + it.lon.toFixed(4)))
        + "</dl>";
      html += '<section class="lens-sec"><h3>' + u("lensMus") + '</h3><div class="lens"><p>' + esc(txdj(it.lens)) + "</p></div></section>";
      var ws = (it.works || []).map(function (wk) { return workByKey[wk]; }).filter(Boolean);
      if (ws.length) {
        html += '<section class="lens-sec"><h3>' + u("musWorksHead") + '</h3><div class="rel-row">';
        ws.forEach(function (w) { html += workTileHtml(w); });
        html += "</div></section>";
      }
      html += '<div class="coll-act"><button type="button" data-globe="1">' + u("seeGlobe") + "</button></div>";
    }
    if (sec === "won") {
      if (it.imgNote) html += '<div class="d-credit">' + esc(L() === "ja" ? (it.imgNoteJa || it.imgNote) : it.imgNote) + "</div>";
      html += '<p class="d-sum">' + esc(txdj(it.summary)) + "</p>";
      html += '<dl class="facts">'
        + fact(u("fSet"), esc(u(it.set === "ancient" ? "fAncient" : "fNew")))
        + fact(u("fStatus"), esc(u(it.status === "lost" ? "stLost" : "stExtant")))
        + fact(u("fHeritage"), it.heritageId ? esc((it.heritageName || "") + " (#" + it.heritageId + ")") : "")
        + fact(u("fCoord"), esc(it.lat.toFixed(4) + ", " + it.lon.toFixed(4)))
        + "</dl>";
      html += '<section class="lens-sec"><h3>' + u("lensWon") + '</h3><div class="lens"><p>' + esc(txdj(it.lens)) + "</p></div></section>";
      var ww = it.workKey ? workByKey[it.workKey] : null;
      if (ww) {
        html += '<section class="lens-sec"><h3>' + u("wonWorkHead") + '</h3><div class="rel-row">' + workTileHtml(ww) + "</div></section>";
      }
      html += '<div class="coll-act"><button type="button" data-globe="1">' + u("seeGlobe") + "</button></div>";
    }
    return html;
  }
  function renderCollDetail(sec, it) {
    collActive = true;
    var d = $("detail");
    $("detailIn").innerHTML = buildDetailHtml(sec, it);
    $("dZoomBtn").style.visibility = "hidden";
    $("dBack").style.visibility = (collStack.length > 1 || collReturnWork) ? "visible" : "hidden";
    d.hidden = false; d.scrollTop = 0;
    document.body.style.overflow = "hidden";
    $("detailIn").querySelectorAll("[data-wkey]").forEach(function (el) {
      el.addEventListener("click", function () { openWork(el.getAttribute("data-wkey")); });
    });
    $("detailIn").querySelectorAll("[data-globe]").forEach(function (el) {
      el.addEventListener("click", function () {
        resetColl();
        if (window.ART_closeDetail) window.ART_closeDetail();
        var g = document.querySelector(".globe-sec");
        if (g) g.scrollIntoView({ behavior: "smooth" });
      });
    });
  }
  function openColl(sec, key, fromWork) {
    if (sec === "ich" && !ichDetailMerged) { ensureIchDetail().then(function () { openCollNow(sec, key, fromWork); }); return; }
    openCollNow(sec, key, fromWork);
  }
  function openCollNow(sec, key, fromWork) {
    var it = findItem(sec, key);
    if (!it) return;
    if (fromWork) collReturnWork = fromWork;
    var top = collStack[collStack.length - 1];
    if (!top || top.sec !== sec || top.key !== key) collStack.push({ sec: sec, key: key });
    renderCollDetail(sec, it);
  }
  function openWork(wkey) {
    collActive = false;
    $("dZoomBtn").style.visibility = "";
    if (window.ART_openDetail) window.ART_openDetail(wkey, false);
  }
  function resetColl() {
    collActive = false;
    collStack = [];
    collReturnWork = null;
    $("dZoomBtn").style.visibility = "";
  }
  window.ART_openCollItem = function (sec, key, fromWork) {
    if (fromWork && window.ART_closeDetail) window.ART_closeDetail();
    switchTab(sec);
    openColl(sec, key, fromWork || null);
  };

  /* shared detail chrome: keep collection state in sync with app.js buttons */
  $("dBack").addEventListener("click", function () {
    if (!collActive) return;
    if (collStack.length > 1) {
      collStack.pop();
      var top = collStack[collStack.length - 1];
      renderCollDetail(top.sec, findItem(top.sec, top.key));
    } else if (collReturnWork) {
      var wk = collReturnWork;
      collReturnWork = null;
      collActive = false;
      $("dZoomBtn").style.visibility = "";
      if (window.ART_openDetail) window.ART_openDetail(wk, false);
    }
  });
  $("dClose").addEventListener("click", function () { if (collActive) resetColl(); });

  /* ---------- wiring ---------- */
  [["collTabWorks", "works"], ["collTabIch", "ich"], ["collTabMus", "mus"], ["collTabWon", "won"]].forEach(function (p) {
    $(p[0]).addEventListener("click", function () { switchTab(p[1]); });
  });
  collSearch.addEventListener("input", function () {
    if (cur === "works") return;
    state[cur].q = collSearch.value;
    state[cur].shown = PAGE;
    renderColl();
  });
  collMore.addEventListener("click", function () {
    if (cur === "works") return;
    state[cur].shown += PAGE;
    renderColl();
  });
  var langSel = $("langSel");
  if (langSel) langSel.addEventListener("change", function () {
    labelTabs();
    if (cur !== "works") renderColl();
    if (collActive) {
      var top = collStack[collStack.length - 1];
      if (top) renderCollDetail(top.sec, findItem(top.sec, top.key));
    }
  });

  labelTabs();
  markTabs();
})();
