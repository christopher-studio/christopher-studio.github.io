/* TOBACCO screen-links addon (pair-08, 2026-12-26) — separate file; the room
 * itself is never rebuilt. Adds an "in anime" chip section to a brand's detail
 * when that exact brand is verified as a character's brand in an ANIME work.
 * Identification is by unique ID anchors only: TOBACCO brand id (this file's
 * keys), ANIME = w-number (deep link ../anime/?card=<w>). Every link carries
 * its evidence URL. Canonical record:
 * cross-room-links-2026-12-26/work/pair-08.json */
(function () {
  "use strict";
  var LINKS = {
    "marlboro": [
      { room: "anime", w: "w6", titleJa: "ルパン三世", titleEn: "Lupin the 3rd", year: 1971,
        noteJa: "次元大介の愛用銘柄の一つ（マルボロ・レッド）。トレードマークの折れ曲がったタバコとともに描かれる。",
        noteEn: "One of Daisuke Jigen's preferred brands (Marlboro Red), smoked with his trademark bent cigarettes.",
        evidence: "https://en.wikipedia.org/wiki/Daisuke_Jigen" },
      { room: "anime", w: "w723", titleJa: "ルパン三世 PART5", titleEn: "Lupin the 3rd Part V", year: 2018,
        noteJa: "PART5でも次元大介の銘柄はマルボロ・レッドとされる。",
        noteEn: "Jigen's brand is again Marlboro Reds in Part 5.",
        evidence: "https://lupin.fandom.com/wiki/Daisuke_Jigen" }
    ],
    "pall-mall": [
      { room: "anime", w: "w6", titleJa: "ルパン三世", titleEn: "Lupin the 3rd", year: 1971,
        noteJa: "次元大介の愛用銘柄の一つ（ポールモール・フィルター・ロング）。",
        noteEn: "One of Daisuke Jigen's preferred brands (Pall Mall Filter Longs).",
        evidence: "https://en.wikipedia.org/wiki/Daisuke_Jigen" }
    ],
    "gitanes": [
      { room: "anime", w: "w6", titleJa: "ルパン三世", titleEn: "Lupin the 3rd", year: 1971,
        noteJa: "ルパン三世本人の愛用銘柄はフランスのジタンと設定されている。",
        noteEn: "Lupin III's own preferred cigarette is the French brand Gitanes.",
        evidence: "https://myanimelist.net/character/1044/" }
    ]
  };
  window.TB_SCREEN_LINKS = LINKS;

  var L = {
    ja: { sec: "アニメに登場", anime: "アニメ", src: "出典" },
    en: { sec: "In anime", anime: "ANIME", src: "Source" },
    ko: { sec: "애니메이션에 등장", anime: "애니메이션", src: "출처" },
    es: { sec: "En anime", anime: "Anime", src: "Fuente" },
    fr: { sec: "En anime", anime: "Anime", src: "Source" },
    zh: { sec: "在动画中登场", anime: "动画", src: "出处" },
    zht: { sec: "在動畫中登場", anime: "動畫", src: "出處" },
    pt: { sec: "No anime", anime: "Anime", src: "Fonte" },
    de: { sec: "In Anime", anime: "Anime", src: "Quelle" },
    it: { sec: "Negli anime", anime: "Anime", src: "Fonte" }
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
    ".tb-screen{margin-top:16px;padding-top:12px;border-top:1px solid rgba(128,128,128,.35)}",
    ".tb-screen h4{margin:0 0 8px;font-size:1.02em}",
    ".tb-screen .tbs-row{display:flex;flex-wrap:wrap;gap:8px}",
    ".tb-screen a.tbs-chip{display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border:1px solid rgba(128,128,128,.5);border-radius:999px;text-decoration:none;color:inherit;font-weight:700;font-size:.92em}",
    ".tb-screen a.tbs-chip .tbs-room{font-size:.78em;letter-spacing:.08em;opacity:.75}",
    ".tb-screen .tbs-note{margin:8px 0 0;font-size:.88em;line-height:1.6;opacity:.85}",
    ".tb-screen .tbs-src{margin:4px 0 0;font-size:.75em;opacity:.55}",
    ".tb-screen .tbs-src a{color:inherit}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  /* Same current-brand detection as elements-addon.js: the detail's report
   * button carries data-rpt "TOBACCO | <brand id> | <title>". */
  function currentBrandId() {
    var btn = document.querySelector("#dbody .studio-rpt-btn");
    if (!btn) return null;
    var raw = btn.getAttribute("data-rpt");
    if (!raw) return null;
    try {
      var parts = decodeURIComponent(raw).split(" | ");
      if (parts.length >= 2 && parts[0] === "TOBACCO" && parts[1]) return parts[1];
    } catch (e) {}
    return null;
  }
  var renderedKey = null;
  function ensure() {
    var det = document.getElementById("detail");
    var db = document.getElementById("dbody");
    if (!det || !db || !det.classList.contains("open")) { renderedKey = null; return; }
    var id = currentBrandId();
    if (!id) return;
    var key = id + "|" + lang();
    if (key === renderedKey) return;
    db.querySelectorAll(".tb-screen").forEach(function (x) { x.remove(); });
    var items = LINKS[id];
    renderedKey = key;
    if (!items || !items.length) return;
    var ja = lang() === "ja";
    var chips = items.map(function (it) {
      return '<a class="tbs-chip" href="../anime/?card=' + esc(it.w) + '"><span class="tbs-room">' + esc(t("anime")) + "</span>" + esc(ja ? it.titleJa : it.titleEn) + " (" + it.year + ")</a>";
    }).join("");
    var notes = items.map(function (it) {
      return '<p class="tbs-note">' + esc(ja ? it.noteJa : it.noteEn) + '</p><p class="tbs-src">' + esc(t("src")) + ': <a href="' + esc(it.evidence) + '" target="_blank" rel="noopener">' + esc(it.evidence) + "</a></p>";
    }).join("");
    var sec = document.createElement("div");
    sec.className = "tb-screen";
    sec.innerHTML = "<h4>" + esc(t("sec")) + '</h4><div class="tbs-row">' + chips + "</div>" + notes;
    db.appendChild(sec);
  }
  function boot() {
    var db = document.getElementById("dbody");
    if (db && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(db, { childList: true });
    document.addEventListener("click", function () { setTimeout(ensure, 60); }, true);
    document.addEventListener("studio-lang-change", function () { renderedKey = null; setTimeout(ensure, 60); });
    setInterval(ensure, 700);
    ensure();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
