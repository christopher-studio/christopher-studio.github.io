/* film-links-addon.js — ART ⇔ FILM/ANIME cross-room links (pair-07, 2026-12-26)
 * Data: window.ART_SCREEN_LINKS (film-links-data.js), keyed by ART work key.
 * Rendering follows the ART room's own detail grammar (.lens-sec section +
 * .lens card). The detail view (app.js openDetail) carries no work key in the
 * DOM, so the current work is identified by matching the rendered .d-title
 * against ART_DATA titles in every language (titles are unique per work).
 * Deep links land with the target detail open: FILM ../film/#a=<base36 TMDB>
 * (the film room's own address code, see addrCodeOf there), ANIME
 * ../anime/?card=<w-number> (received by anime/elements-addon.js). */
(function () {
  "use strict";
  var LINKS = window.ART_SCREEN_LINKS || {};
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  var UI = {
    secTitle: { ja: "映像作品の中のこの作品", en: "This work on screen", ko: "영상 작품 속 이 작품", es: "Esta obra en pantalla", fr: "Cette œuvre à l'écran", zh: "影像作品中的这件作品", zht: "影像作品中的這件作品", pt: "Esta obra na tela", de: "Dieses Werk auf der Leinwand", it: "Quest'opera sullo schermo" },
    secNote: { ja: "この作品が登場する、または構図・モチーフのモデルになった映像作品へのリンク。各リンクに出典を併記する。", en: "Links to films and anime in which this work appears, or whose imagery it modelled. Each link carries its source.", ko: "이 작품이 등장하거나 구도·모티프의 모델이 된 영상 작품으로의 링크. 각 링크에 출처를 병기한다.", es: "Enlaces a películas y anime en los que aparece esta obra, o cuya imagen modeló. Cada enlace lleva su fuente.", fr: "Liens vers les films et anime où cette œuvre apparaît, ou dont elle a modelé l'image. Chaque lien porte sa source.", zh: "链接到这件作品登场、或成为其构图·母题模型的影像作品。每条链接均附出处。", zht: "連結到這件作品登場、或成為其構圖·母題模型的影像作品。每條連結均附出處。", pt: "Links para filmes e anime em que esta obra aparece, ou cuja imagem ela modelou. Cada link traz sua fonte.", de: "Links zu Filmen und Anime, in denen dieses Werk erscheint oder deren Bildsprache es geprägt hat. Jeder Link trägt seine Quelle.", it: "Link a film e anime in cui quest'opera appare, o la cui immagine ha modellato. Ogni link riporta la sua fonte." },
    appears: { ja: "劇中に登場", en: "Appears in", ko: "작품에 등장", es: "Aparece en", fr: "Apparaît dans", zh: "在片中登场", zht: "在片中登場", pt: "Aparece em", de: "Kommt vor in", it: "Compare in" },
    model: { ja: "モデル・着想源", en: "Model / inspiration for", ko: "모델·착상원", es: "Modelo / inspiración de", fr: "Modèle / inspiration de", zh: "模型·灵感来源", zht: "模型·靈感來源", pt: "Modelo / inspiração de", de: "Vorbild / Inspiration für", it: "Modello / ispirazione per" },
    source: { ja: "出典", en: "Source", ko: "출처", es: "Fuente", fr: "Source", zh: "出处", zht: "出處", pt: "Fonte", de: "Quelle", it: "Fonte" }
  };
  function lang() {
    var l = "ja";
    try { l = localStorage.getItem("art-lang") || "ja"; } catch (e) {}
    return LANGS.indexOf(l) >= 0 ? l : "ja";
  }
  function t(d) { var l = lang(); return (d && (d[l] || d.en || d.ja)) || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

  var style = document.createElement("style");
  style.textContent =
    ".afl-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}" +
    ".afl-chip{display:inline-block;padding:8px 14px;border:1px solid var(--gilt);border-radius:999px;" +
    "background:var(--card);color:var(--ink);font-family:var(--serif);font-weight:700;font-size:13.5px;text-decoration:none}" +
    ".afl-chip:hover{border-color:var(--acc,#b98a2f)}" +
    ".afl-chip .afl-room{font-size:10.5px;letter-spacing:.14em;opacity:.75;margin-right:7px}" +
    ".afl-note{font-size:13px;line-height:1.8;color:var(--cream-dim,#cfc4a5);margin:8px 0 0}" +
    ".afl-src{font-size:11.5px;margin:3px 0 0;opacity:.8}";
  document.head.appendChild(style);

  function currentWorkKey() {
    var titleEl = document.querySelector("#detailIn .d-title");
    if (!titleEl) return null;
    var tx = titleEl.textContent.trim();
    var works = (window.ART_DATA && window.ART_DATA.works) || [];
    for (var i = 0; i < works.length; i++) {
      var td = works[i].title || {};
      for (var j = 0; j < LANGS.length; j++) {
        if (td[LANGS[j]] && td[LANGS[j]].trim() === tx) return works[i].key;
      }
    }
    return null;
  }

  function enhance() {
    var host = document.getElementById("detailIn");
    if (!host || host.querySelector(".afl-sec")) return;
    var key = currentWorkKey();
    if (!key || !LINKS[key]) return;
    var sec = document.createElement("section");
    sec.className = "lens-sec afl-sec";
    var html = "<h3>" + esc(t(UI.secTitle)) + "</h3><p class=\"lens-note\">" + esc(t(UI.secNote)) + "</p>";
    LINKS[key].forEach(function (lk) {
      html += '<div class="lens"><h4>' + esc(t(lk.type === "model" ? UI.model : UI.appears)) + "</h4>" +
        '<div class="afl-row"><a class="afl-chip" href="' + esc(lk.href) + '"><span class="afl-room">' +
        (lk.room === "film" ? "FILM" : "ANIME") + "</span>" + esc(t(lk.title)) + "</a></div>" +
        (lk.note ? '<p class="afl-note">' + esc(t(lk.note)) + "</p>" : "") +
        '<p class="afl-src">' + esc(t(UI.source)) + ': <a href="' + esc(lk.source) + '" target="_blank" rel="noopener">' +
        esc(lk.source.replace(/^https?:\/\//, "").split("/")[0]) + "</a></p></div>";
    });
    sec.innerHTML = html;
    host.appendChild(sec);
  }

  var host = document.getElementById("detailIn");
  if (host) {
    new MutationObserver(function () { enhance(); }).observe(host, { childList: true });
  }
  document.addEventListener("DOMContentLoaded", enhance);
  enhance();
})();
