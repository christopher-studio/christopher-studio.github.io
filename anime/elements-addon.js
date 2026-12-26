/* elements-addon.js — ANIME 部屋別カード要素追加 (2026-12-23, 分離アドオン)
 * 正本 app.js / index.html には触れない。統合方法は INTEGRATION.md を参照。
 * 動作: #modal-body に作品詳細が描画されたら、正本のグローバル MCUR ({kind:"work", id:"w123"})
 * を読み、data/ の JSON から該当作品の要素を詳細末尾の常時表示セクションとして追加する。
 * 声優名・制作会社名のタップは、正本の openWork / openStudio があればそれを使って辿れる。
 * 言語: 正本のグローバル LANG を参照。ラベルは全10言語を内蔵し、ホスト辞書
 * window.__STUDIO_DICT__ へ re* キーで登録する (辞書接続)。言語切替時は
 * studio-lang-change と LANG 値の変化を検知して再描画する (統合版 2026-12-24)。
 */
(function () {
  "use strict";
  var BASE = (typeof window.ANIME_ELEMENTS_BASE === "string")
    ? window.ANIME_ELEMENTS_BASE
    : (function () {
        var s = document.currentScript;
        return s ? s.src.replace(/[^/]*$/, "") : "";
      })();

  var LABELS = {
    ja: {
      section: "作品のつながり", source: "原作", voice: "声優（他の出演作）", studio: "制作会社",
      seichi: "聖地・舞台", theme: "主題歌リンク（SOUND）", founded: "設立", hq: "所在地", works: "収録作品"
    },
    en: {
      section: "Connections", source: "Original work", voice: "Voice cast (other works)", studio: "Studio",
      seichi: "Real-world setting", theme: "Theme song link (SOUND)", founded: "Founded", hq: "HQ", works: "works in atlas"
    },
    ko: {
      section: "작품의 연결", source: "원작", voice: "성우 (다른 출연작)", studio: "제작사",
      seichi: "성지·배경지", theme: "주제가 링크 (SOUND)", founded: "설립", hq: "소재지", works: "수록 작품"
    },
    es: {
      section: "Conexiones", source: "Obra original", voice: "Reparto de voces (otros trabajos)", studio: "Estudio",
      seichi: "Escenario real", theme: "Tema musical (SOUND)", founded: "Fundación", hq: "Sede", works: "obras en el atlas"
    },
    fr: {
      section: "Connexions", source: "Œuvre originale", voice: "Voix (autres rôles)", studio: "Studio",
      seichi: "Lieu réel", theme: "Chanson thème (SOUND)", founded: "Fondation", hq: "Siège", works: "œuvres dans l'atlas"
    },
    zh: {
      section: "作品关联", source: "原作", voice: "声优（其他出演作品）", studio: "制作公司",
      seichi: "圣地·舞台", theme: "主题歌链接 (SOUND)", founded: "设立", hq: "所在地", works: "收录作品"
    },
    zht: {
      section: "作品關聯", source: "原作", voice: "聲優（其他出演作品）", studio: "製作公司",
      seichi: "聖地·舞台", theme: "主題歌連結 (SOUND)", founded: "設立", hq: "所在地", works: "收錄作品"
    },
    pt: {
      section: "Conexões", source: "Obra original", voice: "Vozes (outros trabalhos)", studio: "Estúdio",
      seichi: "Cenário real", theme: "Música tema (SOUND)", founded: "Fundação", hq: "Sede", works: "obras no atlas"
    },
    de: {
      section: "Verbindungen", source: "Originalwerk", voice: "Synchronsprecher (weitere Werke)", studio: "Studio",
      seichi: "Realer Schauplatz", theme: "Titelsong-Link (SOUND)", founded: "Gründung", hq: "Sitz", works: "Werke im Atlas"
    },
    it: {
      section: "Collegamenti", source: "Opera originale", voice: "Doppiatori (altri lavori)", studio: "Studio",
      seichi: "Ambientazione reale", theme: "Sigla (SOUND)", founded: "Fondazione", hq: "Sede", works: "opere nell'atlante"
    }
  };
  var HOSTKEY = { section: "reSection", source: "reSource", voice: "reVoice", studio: "reStudio",
    seichi: "reSeichi", theme: "reTheme", founded: "reFounded", hq: "reHq", works: "reWorks" };
  /* ホスト辞書へ登録 (window.__STUDIO_DICT__: {key: {lang: text}}) */
  try {
    window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    Object.keys(HOSTKEY).forEach(function (k) {
      var entry = {};
      Object.keys(LABELS).forEach(function (l) { entry[l] = LABELS[l][k]; });
      window.__STUDIO_DICT__[HOSTKEY[k]] = entry;
    });
  } catch (e) {}
  function lang() {
    var L = (typeof LANG !== "undefined" && LANG) ||
            (typeof window.__studioLang === "function" ? window.__studioLang() : "") || "ja";
    return L || "ja";
  }
  function t(k) { var D = LABELS[lang()] || LABELS.en; return D[k] || LABELS.en[k] || k; }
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

  function workTitle(wid) {
    var W = window.ANIME_WORKS || [];
    for (var i = 0; i < W.length; i++) {
      if (W[i].id === wid) {
        var L = lang();
        return (W[i].title && (W[i].title[L] || W[i].title.en || W[i].title.ja)) || wid;
      }
    }
    return wid;
  }

  var renderSeq = 0;
  function render(wid) {
    var body = document.getElementById("modal-body");
    if (!body) return;
    var mySeq = ++renderSeq;
    Promise.all([
      load("source-links.json"), load("voice-actors.json"), load("studio-index.json"),
      load("seichi.json"), load("theme-song-links.json"), load("comics-source-map.json")
    ]).then(function (ds) {
      if (mySeq !== renderSeq) return; /* superseded by a newer render */
      var cur = (typeof MCUR !== "undefined" && MCUR) ? MCUR : window.MCUR;
      if (!cur || cur.kind !== "work" || cur.id !== wid) return;
      body.querySelectorAll(".re-anime-elements").forEach(function (x) { x.remove(); });
      var src = ds[0], va = ds[1], studios = ds[2], seichi = ds[3], theme = ds[4], cmap = ds[5];
      var W = (window.ANIME_WORKS || []).filter(function (w) { return w.id === wid; })[0];
      var html = "";
      // (1) original work
      var S = src && src[wid];
      if (S && S.sources && S.sources.length) {
        html += '<div class="re-block"><h4>' + esc(t("source")) + '</h4>' + S.sources.map(function (a) {
          var alt = a.sourceTitleAlt || {};
          var name = lang() === "ja" ? (alt.ja_jp || a.sourceTitle || alt.en_jp || "")
                                     : (a.sourceTitle || alt.en_jp || alt.ja_jp || "");
          var medium = lang() === "ja" ? (a.mediumJa || a.medium || "") : (a.medium || a.mediumJa || "");
          return '<div class="re-row"><span class="re-chip">' + esc(medium) + '</span> ' +
            esc(name) + '</div>';
        }).join("") + (function () {
          var cm = cmap && cmap[wid];
          if (!cm || !cm.length) return "";
          return '<div class="re-row">' + cm.map(function (e) {
            var nm = lang() === "ja" ? (e.titleJa || e.titleEn) : (e.titleEn || e.titleJa);
            return '<a class="re-chip re-link" href="../comics/?card=i' + e.i + '">' + esc(nm) + ' (COMICS)</a>';
          }).join(" ") + '</div>';
        })() + '<div class="re-src">Kitsu</div></div>';
      }
      // (2) voice actors -> other works
      if (va && va.index && va.perWork && va.perWork[wid]) {
        var rows = "";
        va.perWork[wid].forEach(function (name) {
          var others = (va.index[name] || []).filter(function (x) { return x !== wid; });
          if (!others.length) return;
          rows += '<div class="re-row"><span class="re-va">' + esc(name) + '</span> ' +
            others.slice(0, 8).map(function (oid) {
              return '<button type="button" class="re-chip re-link" data-wid="' + esc(oid) + '">' +
                esc(workTitle(oid)) + '</button>';
            }).join(" ") + '</div>';
        });
        if (rows) html += '<div class="re-block"><h4>' + esc(t("voice")) + '</h4>' + rows + '</div>';
      }
      // (3) studio index info
      if (studios && studios.index && W && W.studio) {
        var names = String(W.studio).split(/[、,]/).map(function (s) { return s.trim(); }).filter(Boolean);
        var srows = "";
        names.forEach(function (n) {
          var e = studios.index[n];
          if (!e) return;
          var meta = [];
          if (e.founded) meta.push(t("founded") + " " + e.founded);
          if (e.hq) meta.push(t("hq") + " " + (e.hq[lang()] || e.hq.en || e.hq.ja || ""));
          meta.push(e.count + " " + t("works"));
          srows += '<div class="re-row"><button type="button" class="re-chip re-link" data-studio="' +
            esc(n) + '">' + esc(n) + '</button> <span class="re-by">' + esc(meta.join(" · ")) + '</span></div>';
        });
        if (srows) html += '<div class="re-block"><h4>' + esc(t("studio")) + '</h4>' + srows + '</div>';
      }
      // (4) seichi
      var P = seichi && seichi[wid];
      if (P && P.locations && P.locations.length) {
        html += '<div class="re-block"><h4>' + esc(t("seichi")) + '</h4><div class="re-chips">' +
          P.locations.map(function (x) {
            return '<span class="re-chip">' + esc(lang() === "ja" ? (x.nameJa || x.nameEn) : (x.nameEn || x.nameJa)) + '</span>';
          }).join("") + '</div><div class="re-src">Wikidata P840</div></div>';
      }
      // (5) theme song links to SOUND
      if (theme && theme.links) {
        var mine = theme.links.filter(function (l) { return l.workId === wid; });
        if (mine.length) {
          html += '<div class="re-block"><h4>' + esc(t("theme")) + '</h4>' + mine.map(function (l) {
            return '<div class="re-row"><span class="re-song">' + esc(l.anime_song_title) + '</span> ' +
              '<span class="re-by">' + esc(l.artist || "") + '</span>' +
              ' <span class="re-by">→ SOUND: ' + esc(l.sound_song_title) + ' / ' + esc(l.sound_singer || "") + '</span></div>';
          }).join("") + '</div>';
        }
      }
      if (!html) return;
      var sec = document.createElement("section");
      sec.className = "re-anime-elements";
      sec.innerHTML = '<h3 class="re-h">' + esc(t("section")) + '</h3>' + html;
      body.appendChild(sec);
      sec.querySelectorAll("[data-wid]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (typeof openWork === "function") openWork(b.getAttribute("data-wid"));
        });
      });
      sec.querySelectorAll("[data-studio]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (typeof openStudio === "function") openStudio(b.getAttribute("data-studio"));
        });
      });
    });
  }

  var lastId = null;
  function tick() {
    var cur = (typeof MCUR !== "undefined" && MCUR) ? MCUR : window.MCUR;
    var modal = document.getElementById("modal");
    if (cur && cur.kind === "work" && modal && modal.classList.contains("open")) {
      var key = cur.id + "|" + lang();
      var existing = document.querySelector("#modal-body .re-anime-elements");
      if (key !== lastId || !existing) { lastId = key; render(cur.id); }
    } else {
      lastId = null;
    }
  }
  var mo = new MutationObserver(function () { tick(); });
  function arm() {
    var body = document.getElementById("modal-body");
    if (body) mo.observe(body, { childList: true, subtree: true });
    document.addEventListener("studio-lang-change", function () { lastId = null; tick(); });
    /* 安全網: ページ側の言語切替がモーダル再描画を伴わない場合でも追随する */
    setInterval(tick, 700);
    tick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();

/* universe-deeplink receiver (2026-12-24): ?card=<work id> opens that work's detail. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var n = 0, t = setInterval(function () {
    n++;
    try {
      if (typeof openWork === 'function') { clearInterval(t); openWork(id); return; }
    } catch (e) {}
    if (n > 30) clearInterval(t);
  }, 400);
})();

/* deeplink section scroll (2026-12-24): when a deeplink carries &sec=view
   (e.g. from the questions entrance, whose answer comes from the
   anime-studies viewpoint), scroll that section into view once, right after
   the detail opens. Later user scrolling is never touched. */
(function () {
  var sec = new URLSearchParams(location.search).get('sec');
  if (sec !== 'view') return;
    function landOn(el) {
    var p = el, sc = null;
    while (p && p !== document.body) { var cs = getComputedStyle(p); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight) { sc = p; break; } p = p.parentElement; }
    var r = el.getBoundingClientRect();
    if (sc) sc.scrollTop += r.top - 12; else window.scrollBy(0, r.top - 12);
  }
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var el = document.querySelector('#modal.open .view-sec');
      if (el) {
        /* re-assert during the short landing window until the section sits
           stably in view (the detail is still settling right after it
           opens); then stop forever — later user scrolling is untouched */
        var r = el.getBoundingClientRect();
        if (r.top >= -40 && r.top < innerHeight * 0.75 && r.bottom > 0 && n > 3) { clearInterval(t); return; }
        landOn(el);
      }
    } catch (e) {}
    if (n > 70) clearInterval(t);
  }, 400);
})();

/* ============================================================
 * LayerLanding named-return (DC-E9 rollout, 2026-12-25 lane-g)
 * On a deep-link landing (a record address in the URL), mount the
 * named return button from the shared helper: with an origin
 * token it reads "← <origin>に戻る" and restores the origin
 * page's state. Without an origin token no button is mounted:
 * the room-top fallback was removed (owner decision, 2026-12-25).
 * Normal visits (no address in the URL) get no button either.
 * ============================================================ */
(function () {
  var ROOM = 'ANIME';
  function mount() {
    if (!window.LayerLanding) return;
    if (document.querySelector('.ll-back')) return;
    try {
      var a = window.LayerLanding.parse();
      if (a.card || a.sec || a.ret || a.from) {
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
