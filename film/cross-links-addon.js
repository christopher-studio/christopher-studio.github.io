/* cross-links-addon.js — FILM ⇔ other rooms chips (cross-room programme, 2026-12-26)
 * Reverse-direction chips for pairs 02/06/07/08/09/10: on a FILM detail,
 * adds one section with chips into the ANIME / TRAVEL / ART / COCKTAILS /
 * LAW / CIV / PAPERS rooms. Data: data/cross-room-links.json, keyed by the
 * film's TMDB id (signed: TV series are negative, as in FILMS itself).
 * Canonical records: ~/workspace/cross-room-links-2026-12-26/work/pair-*.json
 * — identification is by ID anchors only; no pairing is inferred here.
 * Follows film/elements-addon.js conventions (detail watch, language
 * follow, own prefixed classes, existing design untouched). The detail's
 * .tmdb-note prints Math.abs(tmdb), so a series entry is recognised by
 * its "TV SERIES" marker and re-signed before the data lookup. */
(function () {
  "use strict";
  var BASE = (function () {
    var s = document.currentScript;
    return s ? s.src.replace(/[^/]*$/, "") : "";
  })();

  var SECTION = {
    ja: "他の部屋で見る", en: "In other rooms", ko: "다른 방에서 보기",
    es: "En otras salas", fr: "Dans d'autres salles", zh: "在其他房间查看",
    zht: "在其他房間查看", pt: "Em outras salas", de: "In anderen Räumen",
    it: "In altre sale"
  };
  var HEADS = {
    ANIME:     { ja: "アニメの部屋にも収録", en: "Also in the ANIME room" },
    TRAVEL:    { ja: "舞台の国・地域（TRAVEL）", en: "The setting in the TRAVEL room" },
    ART:       { ja: "登場・参照される美術作品（ART）", en: "Artworks in or behind this film (ART)" },
    COCKTAILS: { ja: "劇中のカクテル（COCKTAILS）", en: "Cocktails in this film (COCKTAILS)" },
    LAW:       { ja: "題材になった法と裁判（LAW）", en: "The law behind it (LAW)" },
    CIV:       { ja: "題材になった技術と機械（CIV）", en: "The technology behind it (CIV)" },
    PAPERS:    { ja: "もとになった論文（PAPERS）", en: "The paper behind it (PAPERS)" }
  };
  var SRC = { ja: "出典", en: "Source" };
  var ORDER = ["ANIME", "TRAVEL", "ART", "COCKTAILS", "LAW", "CIV", "PAPERS"];

  var style = document.createElement("style");
  style.textContent =
    ".xr-film-links{margin-top:26px}" +
    ".xr-h{font-family:\"IBM Plex Mono\",monospace;font-size:10.5px;letter-spacing:.28em;color:var(--dim);margin-bottom:8px}" +
    ".xr-block{margin-top:16px}" +
    ".xr-block h4{font-size:13px;font-weight:700;color:var(--bone);margin-bottom:8px}" +
    ".xr-chips{display:flex;flex-wrap:wrap;gap:8px}" +
    ".xr-chip{display:inline-block;border:1.5px solid var(--edge);padding:8px 14px;border-radius:999px;color:var(--bone);font-size:13px;text-decoration:none}" +
    ".xr-chip:hover{border-color:var(--amber);color:var(--amber)}" +
    ".xr-chip .xr-room{font-size:10.5px;letter-spacing:.14em;color:var(--dim);margin-left:7px}" +
    ".xr-note{font-size:12.5px;line-height:1.8;color:var(--dim);margin-top:7px}" +
    ".xr-note a{color:inherit;text-decoration:underline dotted;text-underline-offset:3px}";
  (document.head || document.documentElement).appendChild(style);

  function curLang() {
    try { if (typeof window.__studioLang === "function") { var l = window.__studioLang(); if (l) return l; } } catch (e) {}
    try { var s = localStorage.getItem("studio-lang"); if (s) return s; } catch (e) {}
    return document.documentElement.lang || "ja";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var dataP = null;
  function load() {
    if (!dataP) {
      dataP = fetch(BASE + "data/cross-room-links.json", { credentials: "same-origin" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return dataP;
  }

  /* Signed TMDB id of the open detail, or null. The note prints the
   * absolute value; series entries carry the "TV SERIES" marker. */
  function currentTmdb(detail, data) {
    var note = detail.querySelector(".tmdb-note");
    if (!note) return null;
    var m = /TMDB ID\s+(\d+)/.exec(note.textContent || "");
    if (!m) return null;
    var abs = +m[1];
    if (/TV SERIES/.test(note.textContent || "") && data && data["-" + abs]) return -abs;
    return abs;
  }

  var renderedFor = null;
  var renderSeq = 0;
  function render(tmdbKey) {
    var detail = document.getElementById("detail");
    if (!detail) return;
    var mySeq = ++renderSeq;
    var lang = curLang();
    var ja = lang === "ja";
    load().then(function (data) {
      if (mySeq !== renderSeq || !data) return;
      var chips = data[tmdbKey];
      if (!chips || !chips.length) return;
      var d2 = document.getElementById("detail");
      if (!d2 || currentTmdb(d2, data) !== +tmdbKey) return;
      var inner = d2.querySelector(".detail-inner");
      if (!inner) return;
      inner.querySelectorAll(".xr-film-links").forEach(function (x) { x.remove(); });
      var byRoom = {};
      chips.forEach(function (c) { (byRoom[c.room] = byRoom[c.room] || []).push(c); });
      var html = "";
      ORDER.forEach(function (room) {
        var list = byRoom[room];
        if (!list || !list.length) return;
        var head = HEADS[room] ? (ja ? HEADS[room].ja : HEADS[room].en) : room;
        html += '<div class="xr-block"><h4>' + esc(head) + '</h4><div class="xr-chips">' +
          list.map(function (c) {
            return '<a class="xr-chip" href="' + esc(c.href) + '">' +
              esc(ja ? (c.labelJa || c.labelEn) : (c.labelEn || c.labelJa)) +
              '<span class="xr-room">' + esc(room) + '</span></a>';
          }).join("") + '</div>';
        list.forEach(function (c) {
          var note = ja ? c.noteJa : c.noteEn;
          if (!note) return;
          html += '<div class="xr-note">' + esc(note);
          if (c.source) {
            html += ' <span>(' + esc(ja ? SRC.ja : SRC.en) + ': <a href="' + esc(c.source) +
              '" target="_blank" rel="noopener">' +
              esc(String(c.source).replace(/^https?:\/\//, "").split("/")[0]) + '</a>)</span>';
          }
          html += '</div>';
        });
        html += '</div>';
      });
      if (!html) return;
      var sec = document.createElement("section");
      sec.className = "xr-film-links";
      sec.innerHTML = '<h3 class="xr-h">' + esc(SECTION[lang] || SECTION.en) + '</h3>' + html;
      inner.appendChild(sec);
      renderedFor = tmdbKey + "|" + lang;
    });
  }

  function tick() {
    var detail = document.getElementById("detail");
    if (!detail) return;
    var open = detail.classList.contains("on") || detail.classList.contains("open");
    if (!open) { renderedFor = null; return; }
    load().then(function (data) {
      if (!data) return;
      var tmdb = currentTmdb(detail, data);
      if (tmdb == null) return;
      var key = String(tmdb) + "|" + curLang();
      if (renderedFor === key && detail.querySelector(".xr-film-links")) return;
      render(String(tmdb));
    });
  }
  var mo = new MutationObserver(function () { tick(); });
  function arm() {
    var detail = document.getElementById("detail");
    if (detail) mo.observe(detail, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    document.addEventListener("studio-lang-change", function () { renderedFor = null; tick(); });
    tick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();
