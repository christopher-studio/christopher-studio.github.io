/* COCKTAILS screen-links addon (pair-08, 2026-12-26) — separate file; the room
 * itself is never rebuilt. Adds a "in film & anime" chip section to a drink's
 * opened card when the drink is verified as the face of a FILM / ANIME work.
 * Identification is by unique ID anchors only: COCKTAILS drink id (this file's
 * keys, resolved against the room's own DRINKS data), FILM = TMDB id
 * (deep link ../film/#a=<tmdb in base36, as the FILM app encodes it>), ANIME = w-number (deep link
 * ../anime/?card=<w>). Every link carries its evidence URL.
 * Canonical record: cross-room-links-2026-12-26/work/pair-08.json */
(function () {
  "use strict";
  var LINKS = {
    "vesper": [
      { room: "film", tmdb: 36557, titleJa: "007／カジノ・ロワイヤル", titleEn: "Casino Royale", year: 2006,
        noteJa: "ボンドがレシピを口述して生まれた一杯。ヴェスパー・リンドにちなんで名づけられた。",
        noteEn: "Bond dictates the recipe at the poker table and names it after Vesper Lynd.",
        evidence: "https://en.wikipedia.org/wiki/Vesper_(cocktail)" }
    ],
    "black-russian": [
      { room: "film", tmdb: 115, titleJa: "ビッグ・リボウスキ", titleEn: "The Big Lebowski", year: 1998,
        noteJa: "バリエーションのホワイト・ルシアンが主人公デュードの愛飲酒として全編に登場する。",
        noteEn: "Its variation, the White Russian, is the Dude's signature drink throughout the film.",
        evidence: "https://en.wikipedia.org/wiki/White_Russian_(cocktail)" }
    ],
    "manhattan": [
      { room: "film", tmdb: 239, titleJa: "お熱いのがお好き", titleEn: "Some Like It Hot", year: 1959,
        noteJa: "シュガー（マリリン・モンロー）が列車の寝台で湯たんぽをシェイカー代わりにマンハッタンを作る名場面。",
        noteEn: "Sugar (Marilyn Monroe) mixes Manhattans in a hot-water bottle in the famous train-berth scene.",
        evidence: "https://www.wineenthusiast.com/recipes/cocktail-recipes/whiskey-cocktails/manhattan-vs-old-fashioned/" },
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第3話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 3.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "grasshopper": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第1話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 1.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "cosmopolitan": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第1話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 1.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "gin-fizz": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第3話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 3.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "dry-martini": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第4話「マティーニの顔」に登場するカクテルの一つ。",
        noteEn: "Featured in episode 4, 'The Face of the Martini'.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "moscow-mule": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第4話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 4.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "alexander": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第6話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 6.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "bamboo": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第6話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 6.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "singapore-sling": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第7話にサヴォイスタイルで登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 7 (Savoy style).",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "kir": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第7話にバリエーションのキール・ロワイヤルが登場。",
        noteEn: "Its variation, the Kir Royal, is featured in episode 7.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "caipirinha": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第9話に登場するカクテルの一つ。",
        noteEn: "One of the cocktails featured in episode 9.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ],
    "caesar": [
      { room: "anime", w: "w391", titleJa: "バーテンダー 神のグラス", titleEn: "BARTENDER Glass of God", year: 2024,
        noteJa: "第9話にブラッディ・シーザー（シーザーのバリエーション）が登場。",
        noteEn: "The Bloody Caesar, a variation of the Caesar, is featured in episode 9.",
        evidence: "https://nekota-liquor.com/bartender-kaminoglass-cocktail/" }
    ]
  };
  window.CK_SCREEN_LINKS = LINKS;

  var L = {
    ja: { sec: "映画・アニメに登場", film: "映画", anime: "アニメ", src: "出典" },
    en: { sec: "In film & anime", film: "FILM", anime: "ANIME", src: "Source" },
    ko: { sec: "영화·애니메이션에 등장", film: "영화", anime: "애니메이션", src: "출처" },
    es: { sec: "En cine y anime", film: "Cine", anime: "Anime", src: "Fuente" },
    fr: { sec: "Au cinéma et en anime", film: "Cinéma", anime: "Anime", src: "Source" },
    zh: { sec: "在电影与动画中登场", film: "电影", anime: "动画", src: "出处" },
    zht: { sec: "在電影與動畫中登場", film: "電影", anime: "動畫", src: "出處" },
    pt: { sec: "No cinema e no anime", film: "Cinema", anime: "Anime", src: "Fonte" },
    de: { sec: "In Film & Anime", film: "Film", anime: "Anime", src: "Quelle" },
    it: { sec: "In film e anime", film: "Film", anime: "Anime", src: "Fonte" }
  };
  function lang() {
    var Lg = "";
    try { Lg = (typeof window.__studioLang === "function" ? window.__studioLang() : "") || localStorage.getItem("studio-lang") || ""; } catch (e) {}
    return L[Lg] ? Lg : "ja";
  }
  function t(k) { var d = L[lang()]; return d[k] || L.en[k] || k; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var CSS = [
    ".ck-screen{margin-top:14px;padding-top:12px;border-top:1px solid rgba(128,128,128,.35)}",
    ".ck-screen h4{margin:0 0 8px;font-size:1em}",
    ".ck-screen .cks-row{display:flex;flex-wrap:wrap;gap:8px}",
    ".ck-screen a.cks-chip{display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border:1px solid rgba(128,128,128,.5);border-radius:999px;text-decoration:none;color:inherit;font-weight:700;font-size:.92em}",
    ".ck-screen a.cks-chip .cks-room{font-size:.78em;letter-spacing:.08em;opacity:.75}",
    ".ck-screen .cks-note{margin:8px 0 0;font-size:.88em;line-height:1.6;opacity:.85}",
    ".ck-screen .cks-src{margin:4px 0 0;font-size:.75em;opacity:.55}",
    ".ck-screen .cks-src a{color:inherit}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  function drinks() {
    try { return (typeof DRINKS !== "undefined" && DRINKS) || null; } catch (e) { return null; }
  }
  /* The opened card carries the drink's name in its <h3> (and the English
   * original in .oname when localised). Resolve it back to the drink's unique
   * id through the room's own DRINKS data — exact name match only. */
  function drinkIdForCard(card) {
    var ds = drinks(); if (!ds) return null;
    var h = card.querySelector("h3");
    var on = card.querySelector(".oname");
    var names = [];
    if (h) names.push(h.textContent.trim());
    if (on) names.push(on.textContent.trim());
    for (var i = 0; i < ds.length; i++) {
      var d = ds[i];
      if (names.indexOf(d.name) >= 0 || (d._nameEn && names.indexOf(d._nameEn) >= 0)) return d.id;
    }
    return null;
  }
  function hrefFor(it) {
    return it.room === "film" ? "../film/#a=" + it.tmdb.toString(36) : "../anime/?card=" + it.w;
  }
  function renderInto(card) {
    if (!card || card.querySelector(".ck-screen")) return;
    var drinkId = drinkIdForCard(card);
    if (!drinkId) return;
    var items = LINKS[drinkId]; if (!items || !items.length) return;
    var ja = lang() === "ja";
    var chips = items.map(function (it) {
      return '<a class="cks-chip" href="' + esc(hrefFor(it)) + '"><span class="cks-room">' + esc(it.room === "film" ? t("film") : t("anime")) + "</span>" + esc(ja ? it.titleJa : it.titleEn) + " (" + it.year + ")</a>";
    }).join("");
    var notes = items.map(function (it) {
      return '<p class="cks-note">' + esc(ja ? it.noteJa : it.noteEn) + '</p><p class="cks-src">' + esc(t("src")) + ': <a href="' + esc(it.evidence) + '" target="_blank" rel="noopener">' + esc(it.evidence) + "</a></p>";
    }).join("");
    var sec = document.createElement("div");
    sec.className = "ck-screen";
    sec.setAttribute("data-drink", drinkId);
    sec.innerHTML = "<h4>" + esc(t("sec")) + '</h4><div class="cks-row">' + chips + "</div>" + notes;
    card.appendChild(sec);
  }
  function scan() {
    document.querySelectorAll(".cardwrap .card, #coll-card .card").forEach(renderInto);
  }
  function boot() {
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(scan, 30); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", function () { setTimeout(scan, 80); }, true);
    document.addEventListener("studio-lang-change", function () {
      document.querySelectorAll(".ck-screen").forEach(function (x) { x.remove(); });
      setTimeout(scan, 80);
    });
    setInterval(scan, 800);
    scan();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
