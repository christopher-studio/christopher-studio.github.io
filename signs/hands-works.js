/* HANDS works addon — separate file, does not modify the existing page.
   Pair 11 (HANDS ⇔ COMICS/ANIME): adds a "作品で見る手話 / Sign language
   in stories" section to #view-dict with verified deep links into the
   COMICS room (../comics/?card=i<n>) — and ANIME (../anime/?card=w<n>)
   when a work actually exists there. Data: hands-works-data.js
   (window.__HANDS_WORKS__). UI labels in all 10 languages, following the
   elements-addon.js convention (window.__studioLang() / studio-lang). */
(function () {
  "use strict";
  var DATA = window.__HANDS_WORKS__;
  if (!DATA || !DATA.works || !DATA.works.length) return;
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  var L = {
    head: { ja: "作品で見る手話", en: "Sign language in stories", ko: "작품으로 보는 수화", es: "La lengua de señas en las historias", fr: "La langue des signes dans les récits", zh: "在作品中看手语", zht: "在作品中看手語", pt: "Língua de sinais nas histórias", de: "Gebärdensprache in Geschichten", it: "La lingua dei segni nelle storie" },
    sub: { ja: "手話が物語の中心にある作品へのリンク（裏取り済み）", en: "Verified links to works where sign language is central to the story", ko: "수화가 이야기의 중심인 작품으로의 검증된 링크", es: "Enlaces verificados a obras donde la lengua de señas es central", fr: "Liens vérifiés vers des œuvres où la langue des signes est au centre du récit", zh: "手语位于故事中心的作品的已核实链接", zht: "手語位於故事中心的作品的已核實連結", pt: "Links verificados para obras onde a língua de sinais é central", de: "Geprüfte Links zu Werken, in denen Gebärdensprache im Mittelpunkt steht", it: "Collegamenti verificati a opere in cui la lingua dei segni è centrale" },
    comics: { ja: "COMICS の部屋で見る", en: "See it in the COMICS room", ko: "COMICS 방에서 보기", es: "Ver en la sala COMICS", fr: "Voir dans la salle COMICS", zh: "在 COMICS 房间看", zht: "在 COMICS 房間看", pt: "Ver na sala COMICS", de: "Im COMICS-Raum ansehen", it: "Vedi nella sala COMICS" },
    anime: { ja: "ANIME の部屋で見る", en: "See it in the ANIME room", ko: "ANIME 방에서 보기", es: "Ver en la sala ANIME", fr: "Voir dans la salle ANIME", zh: "在 ANIME 房间看", zht: "在 ANIME 房間看", pt: "Ver na sala ANIME", de: "Im ANIME-Raum ansehen", it: "Vedi nella sala ANIME" },
    ev: { ja: "裏取り", en: "Source", ko: "출처", es: "Fuente", fr: "Source", zh: "来源", zht: "來源", pt: "Fonte", de: "Quelle", it: "Fonte" }
  };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === "function") l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem("studio-lang"); } catch (e) {} }
    if (!l) l = document.documentElement.lang || "ja";
    l = String(l).toLowerCase();
    if (L.head[l]) return l;
    var two = l.slice(0, 2);
    return L.head[two] ? two : "en";
  }
  function t(k) { return L[k][lang()] || L[k].en; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  try {
    var D = window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    LANGS.forEach(function (lg) {
      var d = D[lg] = D[lg] || {};
      Object.keys(L).forEach(function (k) { d["hxWorks" + k.charAt(0).toUpperCase() + k.slice(1)] = L[k][lg]; });
    });
  } catch (e) {}

  var style = document.createElement("style");
  style.textContent =
    ".hw-addon{margin:26px 0;padding:18px;border:1px solid var(--line,#3a3f4a);border-radius:14px}" +
    ".hw-addon h4{margin:0 0 6px;font-size:1.05em;letter-spacing:.04em}" +
    ".hw-sub{margin:0 0 12px;opacity:.75;font-size:.9em}" +
    ".hw-item{margin:12px 0}" +
    ".hw-chip{display:inline-block;padding:9px 14px;border:1px solid var(--line,#3a3f4a);border-radius:999px;color:inherit;text-decoration:none;font-weight:600;margin:2px 6px 2px 0}" +
    ".hw-chip small{opacity:.65;font-weight:400;margin-left:8px}" +
    ".hw-chip:hover{border-color:var(--amber,#e8a33d)}" +
    ".hw-note{margin:7px 2px 3px;line-height:1.65;opacity:.92}" +
    ".hw-ev{margin:2px;font-size:.78em;opacity:.6}.hw-ev a{color:inherit}";
  (document.head || document.documentElement).appendChild(style);

  var builtKey = null;
  function build() {
    var key = lang();
    if (key === builtKey) return;
    var dict = document.getElementById("view-dict");
    if (!dict) return;
    builtKey = key;
    document.querySelectorAll(".hw-addon").forEach(function (x) { x.remove(); });
    var ja = key === "ja";
    var html = '<h4>' + esc(t("head")) + '</h4><p class="hw-sub">' + esc(t("sub")) + "</p>";
    DATA.works.forEach(function (w) {
      html += '<div class="hw-item"><div>' +
        '<span style="font-weight:700">' + esc(ja ? w.titleJa : w.titleEn) + "</span>" +
        "<small style=\"opacity:.65\"> " + esc(ja ? w.authorJa : w.authorEn) + " · " + w.year + "</small></div>" +
        '<p class="hw-note">' + esc(ja ? w.noteJa : w.noteEn) + "</p><div>";
      if (w.comicsI != null) html += '<a class="hw-chip" href="../comics/?card=i' + w.comicsI + '">' + esc(t("comics")) + "</a>";
      if (w.animeW != null) html += '<a class="hw-chip" href="../anime/?card=w' + w.animeW + '">' + esc(t("anime")) + "</a>";
      html += '</div><p class="hw-ev">' + esc(t("ev")) + ': <a href="' + esc(w.evidence) + '" target="_blank" rel="noopener">' +
        esc(String(w.evidence).replace(/^https?:\/\//, "").split("/")[0]) + "</a></p></div>";
    });
    var sec = document.createElement("section");
    sec.className = "hw-addon";
    sec.setAttribute("aria-label", t("head"));
    sec.innerHTML = html;
    var foot = dict.querySelector("footer");
    if (foot) dict.insertBefore(sec, foot); else dict.appendChild(sec);
  }
  function boot() { build(); setTimeout(build, 800); setTimeout(build, 2500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("hashchange", function () { builtKey = null; build(); });
})();
