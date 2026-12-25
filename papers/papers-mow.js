/* papers-mow.js — Memory of the World (世界の記憶) section inside PAPERS.
   Added 2026-12-23. Data: papers-mow-data.js (window.__MOW__) and
   papers-mow-details.js (window.__MOW_D__, lazy-loaded on first open).
   The papers shelf (163 cards) is untouched: this module only toggles
   visibility of the papers sections while the MoW section is active. */
(function () {
  "use strict";
  var DATA = window.__MOW__ || [];
  var state = { q: "", region: "all", sort: "new", open: null };
  var detailsLoaded = false, detailsLoading = false;
  var wallSort = null;

  var REGIONS = [
    ["all", "すべて"], ["eu", "ヨーロッパ・北米"], ["ap", "アジア太平洋"],
    ["lac", "ラテンアメリカ・カリブ"], ["af", "アフリカ"], ["ar", "アラブ諸国"], ["intl", "国際機関"]
  ];
  var REGION_JA = { eu: "ヨーロッパ・北米", ap: "アジア太平洋", lac: "ラテンアメリカ・カリブ", af: "アフリカ", ar: "アラブ諸国", intl: "国際機関" };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* PAPERS ruby notation: 漢字《かんじ》 -> <ruby> (same convention as index.html jaRich) */
  function jaRich(s) {
    return esc(s).replace(/([^\s《]{1,12})《([^》]+)》/g, "<ruby>$1<rt>$2</rt></ruby>");
  }
  function titleOf(e) { return e.jaTitle || e.name; }
  function metaLine(e) {
    var parts = [];
    if (e.countries && e.countries.length) parts.push(e.countries.join("・"));
    if (e.custodians && e.custodians.length) parts.push(e.custodians[0]);
    parts.push(e.year + "年登録");
    return parts.join(" · ");
  }
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = DATA.filter(function (e) {
      if (state.region !== "all" && e.region !== state.region) return false;
      if (!q) return true;
      var hay = (e.name + " " + (e.jaTitle || "") + " " + (e.countries || []).join(" ") +
        " " + (e.custodians || []).join(" ") + " " + e.year).toLowerCase();
      return hay.indexOf(q) >= 0;
    }).sort(function (a, b) {
      if (state.sort === "new") return (b.year - a.year) || a.name.localeCompare(b.name);
      if (state.sort === "old") return (a.year - b.year) || a.name.localeCompare(b.name);
      return titleOf(a).localeCompare(titleOf(b), "ja");
    });
    return wallSort ? wallSort.sort(list) : list;
  }
  function renderChips() {
    $("mow-regions").innerHTML = REGIONS.map(function (r) {
      var n = r[0] === "all" ? DATA.length : DATA.filter(function (e) { return e.region === r[0]; }).length;
      if (r[0] !== "all" && !n) return "";
      return '<button type="button" class="chip" data-mow-region="' + r[0] + '" aria-pressed="' +
        (state.region === r[0]) + '">' + esc(r[1]) + " (" + n + ")</button>";
    }).join("");
    Array.prototype.forEach.call($("mow-regions").querySelectorAll("[data-mow-region]"), function (b) {
      b.addEventListener("click", function () {
        state.region = b.getAttribute("data-mow-region"); renderChips(); renderList();
      });
    });
    $("mow-sort").innerHTML = [["new", "登録年：新しい順"], ["old", "登録年：古い順"], ["name", "名前順"]].map(function (p) {
      return '<button type="button" class="chip" data-mow-sort="' + p[0] + '" aria-pressed="' +
        (state.sort === p[0]) + '">' + p[1] + "</button>";
    }).join("");
    Array.prototype.forEach.call($("mow-sort").querySelectorAll("[data-mow-sort]"), function (b) {
      b.addEventListener("click", function () {
        state.sort = b.getAttribute("data-mow-sort"); renderChips(); renderList();
      });
    });
  }
  function renderList() {
    var list = filtered();
    $("mow-hits").textContent = (state.q.trim() || state.region !== "all")
      ? list.length + "件が見つかりました" : "";
    $("mow-list").innerHTML = list.map(function (e) {
      return '<button type="button" class="mow-card" data-mow-open="' + esc(e.slug) + '">' +
        (e.img ? '<span class="mow-plate afit"><img src="img/mow/' + esc(e.slug) + '.webp" alt="" loading="lazy" onerror="this.parentNode.style.display=\'none\'"></span>' : "") +
        '<p class="lead">' + jaRich(e.oneLine) + "</p>" +
        "<h3>" + esc(titleOf(e)) + "</h3>" +
        (e.jaTitle ? '<p class="orig">' + esc(e.name) + "</p>" : "") +
        '<p class="meta">' + esc(metaLine(e)) + "</p>" +
        '<span class="mow-badges"><span class="mow-badge">世界の記憶</span>' +
        '<span class="mow-badge reg">' + esc(REGION_JA[e.region] || "") + "</span>" +
        '<span class="mow-badge year">' + e.year + "年</span></span>" +
        "</button>";
    }).join("");
    Array.prototype.forEach.call($("mow-list").querySelectorAll("[data-mow-open]"), function (b) {
      b.addEventListener("click", function () { openEntry(b.getAttribute("data-mow-open")); });
    });
  }
  /* PosterSort (shared component, 2026-12-25): user-chosen display order
     for the plate shelf (.mow-shelf). Display-side only \u2014 the shelf's own
     sort chips (state.sort: new/old/name) run first inside filtered() and
     the PosterSort choice, when not "default", is applied last (stable),
     so "default" reproduces the pre-component order exactly. */
  function ensureWallSort() {
    if (wallSort || !window.PosterSort) return wallSort;
    wallSort = PosterSort.mount({
      room: "papers-mow",
      lang: function () { try { return localStorage.getItem("studio-lang") || "ja"; } catch (e) { return "ja"; } },
      options: [
        { id: "default" },
        { id: "year-desc", key: function (e) { return e.year; }, type: "num", dir: -1 },
        { id: "year-asc", key: function (e) { return e.year; }, type: "num", dir: 1 },
        { id: "title", key: function (e) { return titleOf(e); }, type: "str" }
      ],
      onChange: function () { renderList(); }
    });
    var bar = document.createElement("div");
    bar.className = "psort-bar";
    bar.appendChild(wallSort.el);
    var shelf = $("mow-list");
    if (shelf && shelf.parentNode) shelf.parentNode.insertBefore(bar, shelf);
    return wallSort;
  }
  function ensureDetails(cb) {
    if (detailsLoaded) return cb();
    if (detailsLoading) { setTimeout(function () { ensureDetails(cb); }, 300); return; }
    detailsLoading = true;
    var s = document.createElement("script");
    s.src = "papers-mow-details.js";
    s.onload = function () { detailsLoaded = true; cb(); };
    s.onerror = function () { detailsLoaded = true; cb(); };
    document.head.appendChild(s);
  }
  function openEntry(slug) {
    ensureDetails(function () {
      var e = null;
      DATA.forEach(function (x) { if (x.slug === slug) e = x; });
      if (!e) return;
      var d = (window.__MOW_D__ || {})[slug] || {};
      state.open = slug;
      var facts = "";
      facts += "<dt>登録名（公式）</dt><dd>" + esc(e.name) + "</dd>";
      if (e.jaTitle) facts += "<dt>日本語名</dt><dd>" + esc(e.jaTitle) + "</dd>";
      if (e.countries && e.countries.length) facts += "<dt>国・地域</dt><dd>" + esc(e.countries.join("、")) + "</dd>";
      if (e.custodians && e.custodians.length) facts += "<dt>所蔵機関</dt><dd>" + esc(e.custodians.join("、")) + "</dd>";
      facts += "<dt>登録年</dt><dd>" + e.year + "年</dd>";
      facts += "<dt>地域区分</dt><dd>" + esc(REGION_JA[e.region] || "") + "</dd>";
      var html =
        '<div class="mow-badges"><span class="mow-badge">世界の記憶</span>' +
        '<span class="mow-badge reg">' + esc(REGION_JA[e.region] || "") + "</span>" +
        '<span class="mow-badge year">' + e.year + "年登録</span></div>" +
        (e.img ? '<span class="mow-detail-plate"><img src="img/mow/' + esc(e.slug) + '.webp" alt="" onerror="this.parentNode.style.display=\'none\'"></span>' : "") +
        "<h2>" + esc(titleOf(e)) + "</h2>" +
        (e.jaTitle ? '<p class="orig">' + esc(e.name) + "</p>" : "") +
        '<div class="mow-facts"><dl>' + facts + "</dl></div>" +
        '<div class="mow-sec"><h3>やさしいまとめ</h3><p>' + jaRich(d.easy || e.oneLine) + "</p></div>" +
        '<div class="mow-sec"><h3>文書遺産の視点</h3><p>' + jaRich(d.view || "") + "</p></div>" +
        (d.desc ? '<div class="mow-sec"><h3>ユネスコ公式の説明（英語）</h3><p class="mow-desc">' + esc(d.desc) + "</p></div>" : "") +
        '<p class="mow-src">出典：UNESCO「Memory of the World International Register」（世界の記憶 国際登録）公式エントリ ' +
        '<a href="' + esc(e.unesco) + '" target="_blank" rel="noopener">' + esc(e.unesco) + "</a>" +
        (e.wiki ? '<br>関連：<a href="' + esc(e.wiki) + '" target="_blank" rel="noopener">Wikipedia</a>' : "") +
        "</p>";
      $("mow-detail").innerHTML = html;
      $("view-home").hidden = true;
      $("view-mow-detail").hidden = false;
      window.scrollTo(0, 0);
    });
  }
  function closeEntry() {
    state.open = null;
    $("view-mow-detail").hidden = true;
    $("view-home").hidden = false;
    window.scrollTo(0, 0);
  }
  function setMode(mow) {
    $("view-home").classList.toggle("mow-on", mow);
    $("view-mow").hidden = !mow;
    $("colbtn-papers").setAttribute("aria-pressed", String(!mow));
    $("colbtn-mow").setAttribute("aria-pressed", String(mow));
    if (mow) { renderChips(); renderList(); }
    window.scrollTo(0, 0);
  }
  function init() {
    if (!$("view-mow")) return;
    $("mow-count").textContent = "世界の記憶 " + DATA.length + "件";
    ensureWallSort();
    $("colbtn-mow-n").textContent = "ユネスコ「世界の記憶」国際登録 全" + DATA.length + "件";
    $("colbtn-papers").addEventListener("click", function () { setMode(false); });
    $("colbtn-mow").addEventListener("click", function () { setMode(true); });
    $("mow-q").addEventListener("input", function () { state.q = this.value; renderList(); });
    $("btn-mow-back").addEventListener("click", closeEntry);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
