/* GAMES cross-room links addon (pairs 03/04/05, 2026-12-26) — separate file;
 * the room itself is never rebuilt. Adds cross-room chip sections to a game's
 * opened detail sheet:
 *   ANIME  (pair-03 confirmed 4)  -> ../anime/?card=w<n>
 *   COMICS (pair-04 confirmed 6)  -> ../comics/?card=i<n>   (work/franchise scope shown)
 *   SOUND  (pair-05: confirmed 2 + addition candidates 55, all resolved to the
 *           SOUND-side game-music records published by the SOUND lane
 *           (songs 270-324) -> ../sound/?card=song-<N>; any future entry without
 *           a published song id renders as a text chip, never a dead link)
 * Identification is by unique ID anchors only: the current game is read from
 * the sheet's hero image path (img/<game-id>.jpg — the same anchor the
 * fictiontech-addon uses), never from title matching.
 * Data: cross-links-data.js (window.GAMES_CROSS_LINKS), generated mechanically
 * from cross-room-links-2026-12-26/work/pair-03/04/05.json. */
(function () {
  "use strict";
  var DATA_URL = "cross-links-data.js";
  var loading = false, pending = [];
  function lang() {
    try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function ja() { return lang() === "ja"; }
  function DATA() { return window.GAMES_CROSS_LINKS || null; }
  function ensureData(cb) {
    if (DATA()) { cb(); return; }
    pending.push(cb);
    if (loading) return;
    loading = true;
    var s = document.createElement("script");
    s.src = DATA_URL; s.async = false;
    s.onload = function () { loading = false; var q = pending; pending = []; q.forEach(function (f) { f(); }); };
    s.onerror = function () { loading = false; pending = []; };
    document.head.appendChild(s);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var L = {
    animeH: { ja: "アニメ (ANIME)", en: "Anime (ANIME)" },
    comicsH: { ja: "漫画 (COMICS)", en: "Comics (COMICS)" },
    soundH: { ja: "ゲーム音楽 (SOUND)", en: "Game music (SOUND)" },
    scopeWork: { ja: "作品級", en: "work-level" },
    scopeFranchise: { ja: "シリーズ級", en: "franchise-level" },
    mangaFromGame: { ja: "ゲーム原作の漫画化", en: "manga adaptation of the game" },
    gameFromManga: { ja: "原作コミック", en: "original comic" },
    animeAdapt: { ja: "アニメ化", en: "anime adaptation" },
    repNote: { ja: "同シリーズのANIME収録{n}件の代表エントリ", en: "representative of {n} ANIME entries for this series" },
    licensed: { ja: "作中で使われた既存曲", en: "licensed song used in-game" },
    adaptation: { ja: "ゲームスコアへの主題編曲", en: "theme adaptation in the game score" },
    soundPending: { ja: "SOUND側のゲーム音楽レコードは新設中です。公開され次第、このチップがリンクになります。", en: "The SOUND-side game-music records are being created; these chips become links once they are published." },
    src: { ja: "出典", en: "Source" }
  };
  function t(k) { var d = L[k]; return d ? (ja() ? d.ja : d.en) : k; }

  function chipLink(href, label, tag) {
    return '<a class="memelink" href="' + esc(href) + '">' + esc(label) + (tag ? ' · ' + esc(tag) : '') + "</a>";
  }
  function chipText(label, tag) {
    return '<span class="memelink">' + esc(label) + (tag ? ' · ' + esc(tag) : '') + "</span>";
  }
  function scopeTag(scope) { return scope === "work" ? t("scopeWork") : t("scopeFranchise"); }

  function section(heading, inner) {
    return '<section class="blk gx-links"><h3>' + esc(heading) + "</h3><div>" + inner + "</div></section>";
  }
  function srcLine(url) {
    if (!url) return "";
    return '<p style="font-size:.78em;opacity:.55;margin:2px 0 8px">' + esc(t("src")) + ': <a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url) + "</a></p>";
  }

  function render(sheet, gid) {
    if (sheet.querySelector(".gx-links")) return;
    var rec = DATA()[gid];
    if (!rec) return;
    var body = sheet.querySelector(".body");
    if (!body) return;
    var html = "";
    if (rec.anime && rec.anime.length) {
      var a = rec.anime.map(function (it) {
        var tag = t("animeAdapt") + " · " + scopeTag(it.scope);
        var s = chipLink(it.href, it.title, tag);
        if (it.relatedCount > 1) s += '<p style="font-size:.82em;opacity:.7;margin:2px 0 6px">' + esc(t("repNote").replace("{n}", it.relatedCount)) + "</p>";
        s += srcLine(it.evidence);
        return s;
      }).join("");
      html += section(t("animeH"), a);
    }
    if (rec.comics && rec.comics.length) {
      var c = rec.comics.map(function (it) {
        var dir = it.direction === "manga-to-game" ? t("gameFromManga") : t("mangaFromGame");
        var s = chipLink(it.href, it.title, dir + " · " + scopeTag(it.scope));
        s += srcLine(it.evidence);
        return s;
      }).join("");
      html += section(t("comicsH"), c);
    }
    if (rec.sound && rec.sound.length) {
      var hasPending = false;
      var sd = rec.sound.map(function (it) {
        var composer = it.composerJa ? (ja() ? it.composerJa : (it.composerEn || it.composerJa)) : null;
        if (it.href) {
          var label = it.track + (composer ? " — " + composer : "");
          var tag = "SOUND";
          if (it.status === "confirmed") tag += " · " + (it.useType && it.useType.indexOf("adaptation") >= 0 ? t("adaptation") : t("licensed"));
          var s = chipLink(it.href, label, tag);
          s += srcLine(it.evidence);
          return s;
        }
        hasPending = true;
        var label2 = it.track + (composer ? " — " + composer : "") + (it.trackYear ? " (" + it.trackYear + ")" : "");
        var s2 = chipText(label2, "SOUND");
        s2 += srcLine(it.evidence);
        return s2;
      }).join("");
      if (hasPending) sd += '<p style="font-size:.82em;opacity:.7;margin:4px 0 0">' + esc(t("soundPending")) + "</p>";
      html += section(t("soundH"), sd);
    }
    if (!html) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = html;
    while (wrap.firstChild) body.appendChild(wrap.firstChild);
  }

  function scan() {
    var sheet = document.getElementById("sheet");
    if (!sheet || sheet.querySelector(".gx-links")) return;
    var img = sheet.querySelector(".hero img");
    if (!img) return;
    var m = /img\/(g\d+)\.jpg/.exec(img.getAttribute("src") || "");
    if (!m) return;
    var gid = m[1];
    ensureData(function () { if (DATA() && DATA()[gid]) render(sheet, gid); });
  }
  function boot() {
    var sheet = document.getElementById("sheet");
    if (sheet && window.MutationObserver) new MutationObserver(function () { setTimeout(scan, 30); }).observe(sheet, { childList: true, subtree: true });
    document.addEventListener("click", function () { setTimeout(scan, 80); }, true);
    setInterval(scan, 900);
    scan();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
