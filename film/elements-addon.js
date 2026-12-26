/* elements-addon.js — FILM 部屋別カード要素追加 (2026-12-23, 分離アドオン)
 * 統合版 (2026-12-24): 現行ライブの FILM ページ契約に合わせて接続方法を更新。
 * - 作品の特定: 詳細 DOM 内の .tmdb-note が出す "TMDB ID <n>" を一意アンカーにする
 *   (現行ページ本体は IIFE 内で currentDetail が非公開のため。あいまい照合はしない)。
 * - 言語: ホストの公開状態 window.__studioLang() / localStorage "studio-lang" に追随し、
 *   "studio-lang-change" イベントで再描画する。ラベルは全10言語を内蔵し、
 *   ホスト辞書 window.__STUDIO_DICT__ にも re* キーで登録する (辞書接続)。
 * - 描画先: #detail .detail-inner の末尾に常時表示の独立セクションを追加する。
 * - 既存デザインは変更しない (追加セクションは接頭辞 re- のクラスだけを使う)。
 */
(function () {
  "use strict";
  var BASE = (typeof window.FILM_ELEMENTS_BASE === "string")
    ? window.FILM_ELEMENTS_BASE
    : (function () {
        var s = document.currentScript;
        return s ? s.src.replace(/[^/]*$/, "") : "";
      })();

  var LABELS = {
    ja: { section: "作品のつながり", soundtrack: "サントラリンク（SOUND）", locations: "ロケ地",
      awards: "受賞歴", series: "続編・リメイク・シリーズ", sameDirector: "同じ監督の作品",
      sameCast: "同じ出演者の作品", seriesOf: "シリーズ", follows: "前作", followedBy: "続編",
      basedOn: "原典（原作・リメイク元）", source: "出典" },
    en: { section: "Connections", soundtrack: "Soundtrack link (SOUND)", locations: "Filming locations",
      awards: "Awards", series: "Sequels, remakes & series", sameDirector: "Also by this director",
      sameCast: "Also with this cast", seriesOf: "Series", follows: "Preceded by", followedBy: "Followed by",
      basedOn: "Based on", source: "Source" },
    ko: { section: "작품의 연결", soundtrack: "사운드트랙 링크 (SOUND)", locations: "촬영지",
      awards: "수상 이력", series: "속편·리메이크·시리즈", sameDirector: "같은 감독의 작품",
      sameCast: "같은 출연진의 작품", seriesOf: "시리즈", follows: "전작", followedBy: "속편",
      basedOn: "원전 (원작·리메이크 원작)", source: "출처" },
    es: { section: "Conexiones", soundtrack: "Banda sonora (SOUND)", locations: "Lugares de rodaje",
      awards: "Premios", series: "Secuelas, remakes y series", sameDirector: "También de este director",
      sameCast: "También con este reparto", seriesOf: "Serie", follows: "Precedida por", followedBy: "Continuada por",
      basedOn: "Basada en", source: "Fuente" },
    fr: { section: "Connexions", soundtrack: "Bande-son (SOUND)", locations: "Lieux de tournage",
      awards: "Récompenses", series: "Suites, remakes et séries", sameDirector: "Aussi de ce réalisateur",
      sameCast: "Aussi avec cette distribution", seriesOf: "Série", follows: "Précédée de", followedBy: "Suivie de",
      basedOn: "Adaptée de", source: "Source" },
    zh: { section: "作品关联", soundtrack: "原声链接 (SOUND)", locations: "取景地",
      awards: "获奖记录", series: "续集·重制·系列", sameDirector: "同一导演的作品",
      sameCast: "同一演员的作品", seriesOf: "系列", follows: "前作", followedBy: "续作",
      basedOn: "原典（原作·重制源）", source: "来源" },
    zht: { section: "作品關聯", soundtrack: "原聲連結 (SOUND)", locations: "取景地",
      awards: "獲獎記錄", series: "續集·重製·系列", sameDirector: "同一導演的作品",
      sameCast: "同一演員的作品", seriesOf: "系列", follows: "前作", followedBy: "續作",
      basedOn: "原典（原作·重製源）", source: "來源" },
    pt: { section: "Conexões", soundtrack: "Trilha sonora (SOUND)", locations: "Locais de filmagem",
      awards: "Prêmios", series: "Sequências, remakes e séries", sameDirector: "Também deste diretor",
      sameCast: "Também com este elenco", seriesOf: "Série", follows: "Precedida por", followedBy: "Seguida por",
      basedOn: "Baseada em", source: "Fonte" },
    de: { section: "Verbindungen", soundtrack: "Soundtrack-Link (SOUND)", locations: "Drehorte",
      awards: "Auszeichnungen", series: "Fortsetzungen, Remakes & Serien", sameDirector: "Auch von diesem Regisseur",
      sameCast: "Auch mit dieser Besetzung", seriesOf: "Reihe", follows: "Vorgänger", followedBy: "Nachfolger",
      basedOn: "Vorlage (Original & Remake-Vorlage)", source: "Quelle" },
    it: { section: "Collegamenti", soundtrack: "Colonna sonora (SOUND)", locations: "Luoghi delle riprese",
      awards: "Premi", series: "Sequel, remake e serie", sameDirector: "Anche di questo regista",
      sameCast: "Anche con questo cast", seriesOf: "Serie", follows: "Preceduto da", followedBy: "Seguito da",
      basedOn: "Opera originale (fonte del remake)", source: "Fonte" }
  };
  var HOSTKEY = { section: "reSection", soundtrack: "reSoundtrack", locations: "reLocations",
    awards: "reAwards", series: "reSeries", sameDirector: "reSameDirector", sameCast: "reSameCast",
    seriesOf: "reSeriesOf", follows: "reFollows", followedBy: "reFollowedBy", basedOn: "reBasedOn", source: "reSource" };
  /* ホスト辞書へ登録 (window.__STUDIO_DICT__: {key: {lang: text}}) */
  try {
    window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    Object.keys(HOSTKEY).forEach(function (k) {
      var entry = {};
      Object.keys(LABELS).forEach(function (l) { entry[l] = LABELS[l][k]; });
      window.__STUDIO_DICT__[HOSTKEY[k]] = entry;
    });
  } catch (e) {}

  function curLang() {
    try { if (typeof window.__studioLang === "function") { var l = window.__studioLang(); if (l) return l; } } catch (e) {}
    try { var s = localStorage.getItem("studio-lang"); if (s) return s; } catch (e) {}
    return document.documentElement.lang || "ja";
  }
  function t(k) {
    var L = LABELS[curLang()] || LABELS.en;
    return L[k] || LABELS.en[k] || k;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var cache = {};
  function load(name) {
    if (!cache[name]) {
      cache[name] = fetch(BASE + "data/" + name, { credentials: "same-origin" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return cache[name];
  }

  function filmTitle(f) {
    if (!f) return "";
    var L = curLang();
    if (f.titles && f.titles[L]) return f.titles[L];
    return L === "ja" ? (f.title_ja || f.title || f.original_title || "")
                      : (f.title || f.title_ja || f.original_title || "");
  }
  function filmByTmdb(tmdb) {
    var films = window.__CINEMA_FILMS__ || [];
    for (var i = 0; i < films.length; i++) if (films[i].tmdb === tmdb) return films[i];
    return null;
  }
  function currentTmdb(detail) {
    var note = detail.querySelector(".tmdb-note");
    if (!note) return null;
    var m = /TMDB ID\s+(\d+)/.exec(note.textContent || "");
    return m ? +m[1] : null;
  }

  var renderedFor = null;
  var renderSeq = 0;
  function render(tmdb) {
    var detail = document.getElementById("detail");
    if (!detail) return;
    var inner = detail.querySelector(".detail-inner");
    if (!inner) return;
    var mySeq = ++renderSeq;
    var lang = curLang();
    Promise.all([
      load("soundtrack-links.json"), load("filming-locations.json"),
      load("awards.json"), load("series-relations.json"), load("genealogy.json"),
      load("source-comics-links.json")
    ]).then(function (ds) {
      if (mySeq !== renderSeq) return; // superseded by a newer render
      // detail may have changed while loading
      var d2 = document.getElementById("detail");
      if (!d2 || currentTmdb(d2) !== tmdb) return;
      var inner2 = d2.querySelector(".detail-inner");
      if (!inner2) return;
      inner2.querySelectorAll(".re-film-elements").forEach(function (x) { x.remove(); });
      var cur = filmByTmdb(tmdb);
      var st = ds[0], loc = ds[1], aw = ds[2], ser = ds[3], gen = ds[4], scl = ds[5];
      var html = "";
      // (1) soundtrack
      if (st && st.links) {
        var mine = st.links.filter(function (l) { return l.filmTmdb === tmdb; });
        if (mine.length) {
          html += '<div class="re-block"><h4 data-i18n="reSoundtrack">' + esc(t("soundtrack")) + '</h4>' + mine.map(function (l) {
            return '<div class="re-row"><span class="re-song">' + esc(l.soundSongTitle) + '</span>' +
              (l.singer ? ' <span class="re-by">' + esc(l.singer) + '</span>' : '') +
              '<div class="re-note">' + esc(l.evidence || "") + '</div></div>';
          }).join("") + '</div>';
        }
      }
      // (2) locations (data carries ja/en names; ja uses nameJa, other languages nameEn — data-side design)
      var L = loc && loc[String(tmdb)];
      if (L && L.locations && L.locations.length) {
        html += '<div class="re-block"><h4 data-i18n="reLocations">' + esc(t("locations")) + '</h4><div class="re-chips">' +
          L.locations.map(function (x) {
            return '<span class="re-chip">' + esc(lang === "ja" ? (x.nameJa || x.nameEn) : (x.nameEn || x.nameJa)) + '</span>';
          }).join("") + '</div><div class="re-src">Wikidata P915</div></div>';
      }
      // (4) awards
      var A = aw && aw.films && aw.films[String(tmdb)];
      if (A && A.awards && A.awards.length) {
        html += '<div class="re-block"><h4 data-i18n="reAwards">' + esc(t("awards")) + '</h4>' +
          A.awards.map(function (a) {
            return '<div class="re-row"><span class="re-award">' +
              esc(lang === "ja" ? (a.awardJa || a.award) : a.award) + '</span></div>';
          }).join("") + '<div class="re-src">Wikidata P166</div></div>';
      }
      // (5) series relations
      var S = ser && ser[String(tmdb)];
      if (S) {
        var rows = "";
        if (S.series) rows += S.series.map(function (x) {
          return '<div class="re-row">' + esc(t("seriesOf")) + ': ' +
            esc(lang === "ja" ? (x.ja || x.en) : (x.en || x.ja)) + '</div>';
        }).join("");
        [["follows", "follows"], ["followedBy", "followedBy"], ["basedOn", "basedOn"]].forEach(function (pair) {
          if (S[pair[0]]) rows += S[pair[0]].map(function (x) {
            return '<div class="re-row">' + esc(t(pair[1])) + ': ' + esc(x.title) + '</div>';
          }).join("");
        });
        if (rows) html += '<div class="re-block"><h4 data-i18n="reSeries">' + esc(t("series")) + '</h4>' + rows +
          '<div class="re-src">Wikidata P179/P155/P156/P144</div></div>';
      }
      // (6) original comic (cross-room source link)
      var SC = scl && scl[String(tmdb)];
      if (SC) {
        var scName = lang === "ja" ? (SC.titleJa || SC.titleEn) : (SC.titleEn || SC.titleJa);
        html += '<div class="re-block"><h4>' + esc(t("basedOn")) + '</h4><div class="re-chips">' +
          '<a class="re-chip" href="../comics/?card=i' + SC.comicsI + '">' + esc(scName) + ' (COMICS)</a>' +
          '</div><div class="re-src">Kitsu / TMDB</div></div>';
      }
      // (3) genealogy neighbours (canonical fields on the film record + index)
      if (gen && cur) {
        var films = (window.__CINEMA_FILMS__ || []);
        var byId = {};
        films.forEach(function (f) { byId[f.tmdb] = f; });
        function neighbourBlock(map, people, labelKey) {
          var others = {};
          (people || []).forEach(function (p) {
            (map[p] || []).forEach(function (id) { if (id !== tmdb) others[id] = p; });
          });
          var ids = Object.keys(others).slice(0, 12);
          if (!ids.length) return "";
          return '<div class="re-block"><h4 data-i18n="' + HOSTKEY[labelKey] + '">' + esc(t(labelKey)) + '</h4><div class="re-chips">' +
            ids.map(function (id) {
              var f = byId[id];
              return '<span class="re-chip">' + esc(f ? filmTitle(f) : ("#" + id)) +
                ' <span class="re-by">(' + esc(others[id]) + ')</span></span>';
            }).join("") + '</div></div>';
        }
        html += neighbourBlock(gen.directors || {}, cur.directors, "sameDirector");
        html += neighbourBlock(gen.cast || {}, cur.cast, "sameCast");
      }
      renderedFor = tmdb + "|" + lang;
      if (!html) return;
      var sec = document.createElement("section");
      sec.className = "re-film-elements";
      sec.innerHTML = '<h3 class="re-h" data-i18n="reSection">' + esc(t("section")) + '</h3>' + html;
      inner2.appendChild(sec);
    });
  }

  function tick() {
    var detail = document.getElementById("detail");
    if (!detail) return;
    var open = detail.classList.contains("on") || detail.classList.contains("open");
    if (!open) { renderedFor = null; return; }
    var tmdb = currentTmdb(detail);
    if (tmdb == null) return;
    var key = tmdb + "|" + curLang();
    var existing = detail.querySelector(".re-film-elements");
    if (renderedFor === key && existing) return;
    render(tmdb);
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

/* universe-deeplink receiver (2026-12-24): ?film=<title>&y=<year> opens that
   film's detail. The room re-sorts its film array at runtime, so the film is
   identified by exact title + year (unique across the whole wall), then its
   poster-wall card is clicked. */
(function () {
  var qs = new URLSearchParams(location.search);
  var title = qs.get('film');
  if (!title) return;
  var year = qs.get('y');
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var F = window.__CINEMA_FILMS__;
      if (F && F.length) {
        var f = null;
        for (var i = 0; i < F.length; i++) {
          if (F[i].title === title && (year == null || String(F[i].year) === String(year))) { f = F[i]; break; }
        }
        if (!f) { clearInterval(t); return; }
        var tile = document.querySelector('.wcard[data-id="' + f.tmdb + '"] [data-act="open"]')
          || document.querySelector('[data-openid="' + f.tmdb + '"]');
        if (tile) { clearInterval(t); tile.click(); return; }
        if (n > 12) {
          var inp = document.getElementById('q');
          if (inp) {
            clearInterval(t);
            inp.value = f.title || '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            setTimeout(function () {
              var t2 = document.querySelector('.wcard[data-id="' + f.tmdb + '"] [data-act="open"]')
                || document.querySelector('[data-openid="' + f.tmdb + '"]');
              if (t2) t2.click();
            }, 900);
            return;
          }
        }
      }
    } catch (e) {}
    if (n > 30) clearInterval(t);
  }, 400);
})();

/* deeplink section scroll (2026-12-24): when a deeplink carries &sec=lens
   (e.g. from the questions entrance, whose answer comes from the film-studies
   viewpoint), scroll that section into view once, right after the detail
   opens. Later user scrolling is never touched. */
(function () {
  var sec = new URLSearchParams(location.search).get('sec');
  if (sec !== 'lens') return;
  function landOn(el) {
    var p = el, sc = null;
    while (p && p !== document.body) { var cs = getComputedStyle(p); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight) { sc = p; break; } p = p.parentElement; }
    var r = el.getBoundingClientRect();
    if (sc) sc.scrollTop += r.top - 12; else window.scrollBy(0, r.top - 12);
  }
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var el = document.getElementById('dSecLens');
      if (el) {
        /* The detail re-renders in stages right after it opens (layout
           shifts defeat an animated scroll), so set the scroll position
           directly and re-assert it during a short landing window until
           the section sits stably in view; then stop forever — later user
           scrolling is never touched. */
        var r = el.getBoundingClientRect();
        if (r.top >= -40 && r.top < innerHeight * 0.75 && r.bottom > 0 && n > 3) { clearInterval(t); return; }
        landOn(el);
      }
    } catch (e) {}
    if (n > 70) clearInterval(t);
  }, 400);
})();

/* lane-f pilot (2026-12-25, DC-E9 named return): load the shared
   LayerLanding helper and mount the named return button. Addition only —
   the deeplink receivers above are untouched. When the visitor arrived
   from another entrance (e.g. the questions entrance), the button reads
   "← <origin name>に戻る" and restores that page's state. The room-top
   fallback button ("← FILMのトップへ") was removed on 2026-12-25 at the
   owner's word (fallback: 'none'), so a direct open shows no button. */
(function () {
  if (window.__laneFReturn) return;
  window.__laneFReturn = true;
  var mounted = false;
  function mount() {
    if (mounted || !window.LayerLanding) return false;
    mounted = true;
    try {
      window.LayerLanding.mountReturn({ fallback: 'none' });
    } catch (e) {}
    return true;
  }
  if (window.LayerLanding) { mount(); return; }
  var s = document.createElement('script');
  s.src = new URL('../shared/landing.js', location.href).toString();
  s.onload = function () { mount(); };
  (document.head || document.documentElement).appendChild(s);
  var n = 0, t = setInterval(function () { if (mount() || ++n > 60) clearInterval(t); }, 300);
})();
