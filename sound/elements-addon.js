/* SOUND room elements addon — SEPARATE file. Does not modify canonical SOUND code/data.
   Adds three always-visible sections inside the song/singer detail view:
     (1) cover / sampling lineage   (window.SOUND_LINEAGE,   data-lineage.js)
     (2) film / CM / media use       (window.SOUND_MEDIA_USE, data-media-use.js)
     (3) official live-info link     (window.SOUND_LIVE_LINKS, data-live-links.js)
   INTEGRATED version (2026-12-24): labels in all 10 languages (the L-table
   extension INTEGRATION.md prescribes); language follows the room —
   window.__SOUND_LANG__ if the host sets it, else localStorage
   'studio-lang' (the room's own LANG source), else <html lang>. Data text
   stays as recorded. Official-link survival was re-checked at integration:
   entry "127" (officialhigedandism.com) was removed from data-live-links.js
   because the domain now redirects to a parking placeholder; other
   unreachable-from-here official domains were kept (bot walls / network
   limits, death not provable) — see SUMMARY-INTEGRATION.md. */
(function () {
  'use strict';
  var L = {
    ja: { lineage: 'カバー・サンプリング系譜', media: '映画・CM使用', live: 'ライブ・コンサート公式情報',
          cover: 'カバー', sample: 'サンプリング', interpolation: '補間', remake: 'リメイク', adaptation: '翻案',
          original: '原曲', covered_by: 'カバーしたアーティスト', samples: 'サンプリング元', sampled_by: 'サンプリングした曲',
          film: '映画', cm: 'CM', anime: 'アニメ', drama: 'ドラマ', game: 'ゲーム', gameRef: 'GAMES 室でこの作品を見る', mediaGame: 'ゲーム使用・ゲーム音楽', source: '出典', official: '公式情報を見る',
          liveNote: '日程は公式ページで確認できます（本ページには日時を載せていません）。', filmRef: 'FILM 室の作品データと相互参照', animeRef: 'ANIME 室の作品データと相互参照' },
    en: { lineage: 'Cover & Sampling Lineage', media: 'Film & Commercial Use', live: 'Official Live / Concert Info',
          cover: 'Cover', sample: 'Sample', interpolation: 'Interpolation', remake: 'Remake', adaptation: 'Adaptation',
          original: 'Original', covered_by: 'Covered by', samples: 'Samples', sampled_by: 'Sampled by',
          film: 'Film', cm: 'Commercial', anime: 'Anime', drama: 'TV drama', game: 'Game', gameRef: 'View this work in the GAMES room', mediaGame: 'Game Use & Game Music', source: 'Source', official: 'Open official page',
          liveNote: 'Dates are listed on the official page only (no dates are stored here).', filmRef: 'Cross-referenced with the FILM room record', animeRef: 'Cross-referenced with the ANIME room record' },
    ko: { lineage: '커버·샘플링 계보', media: '영화·CM 사용', live: '라이브·콘서트 공식 정보',
          cover: '커버', sample: '샘플링', interpolation: '인터폴레이션', remake: '리메이크', adaptation: '번안',
          original: '원곡', covered_by: '커버한 아티스트', samples: '샘플링 원곡', sampled_by: '샘플링한 곡',
          film: '영화', cm: 'CM', anime: '애니메이션', drama: '드라마', source: '출처', official: '공식 페이지 보기',
          liveNote: '일정은 공식 페이지에서 확인할 수 있습니다(이 페이지에는 날짜를 싣지 않았습니다).', filmRef: 'FILM 방의 작품 데이터와 상호 참조', animeRef: 'ANIME 방의 작품 데이터와 상호 참조' },
    es: { lineage: 'Linaje de versiones y samples', media: 'Uso en cine y publicidad', live: 'Información oficial de conciertos',
          cover: 'Versión', sample: 'Sample', interpolation: 'Interpolación', remake: 'Remake', adaptation: 'Adaptación',
          original: 'Original', covered_by: 'Versionado por', samples: 'Samplea', sampled_by: 'Sampleado por',
          film: 'Cine', cm: 'Publicidad', anime: 'Anime', drama: 'Drama televisivo', source: 'Fuente', official: 'Abrir la página oficial',
          liveNote: 'Las fechas están solo en la página oficial (aquí no se guardan fechas).', filmRef: 'Referencia cruzada con el registro de la sala FILM', animeRef: 'Referencia cruzada con el registro de la sala ANIME' },
    fr: { lineage: 'Généalogie des reprises et samples', media: 'Utilisation au cinéma et en publicité', live: 'Infos officielles live / concerts',
          cover: 'Reprise', sample: 'Sample', interpolation: 'Interpolation', remake: 'Remake', adaptation: 'Adaptation',
          original: 'Original', covered_by: 'Repris par', samples: 'Sample', sampled_by: 'Samplé par',
          film: 'Film', cm: 'Publicité', anime: 'Anime', drama: 'Série TV', source: 'Source', official: 'Ouvrir la page officielle',
          liveNote: 'Les dates figurent uniquement sur la page officielle (aucune date n\'est stockée ici).', filmRef: 'Recoupé avec la fiche de la salle FILM', animeRef: 'Recoupé avec la fiche de la salle ANIME' },
    zh: { lineage: '翻唱与采样谱系', media: '影视与广告使用', live: '演出官方信息',
          cover: '翻唱', sample: '采样', interpolation: '插值采样', remake: '重制', adaptation: '改编',
          original: '原曲', covered_by: '翻唱者', samples: '采样来源', sampled_by: '采样曲目',
          film: '电影', cm: '广告', anime: '动画', drama: '电视剧', source: '来源', official: '查看官方页面',
          liveNote: '日期请见官方页面（本页不记录日期）。', filmRef: '与 FILM 房间的作品数据相互参照', animeRef: '与 ANIME 室的作品数据相互参照' },
    zht: { lineage: '翻唱與採樣譜系', media: '影視與廣告使用', live: '演出官方資訊',
          cover: '翻唱', sample: '採樣', interpolation: '插值採樣', remake: '重製', adaptation: '改編',
          original: '原曲', covered_by: '翻唱者', samples: '採樣來源', sampled_by: '採樣曲目',
          film: '電影', cm: '廣告', anime: '動畫', drama: '電視劇', source: '來源', official: '查看官方頁面',
          liveNote: '日期請見官方頁面（本頁不記錄日期）。', filmRef: '與 FILM 房間的作品數據相互參照', animeRef: '與 ANIME 室的作品資料相互參照' },
    pt: { lineage: 'Linhagem de covers e samples', media: 'Uso em cinema e publicidade', live: 'Informações oficiais de shows',
          cover: 'Cover', sample: 'Sample', interpolation: 'Interpolação', remake: 'Remake', adaptation: 'Adaptação',
          original: 'Original', covered_by: 'Cover por', samples: 'Sampleia', sampled_by: 'Sampleado por',
          film: 'Filme', cm: 'Publicidade', anime: 'Anime', drama: 'Drama de TV', source: 'Fonte', official: 'Abrir a página oficial',
          liveNote: 'As datas estão apenas na página oficial (nenhuma data é guardada aqui).', filmRef: 'Referência cruzada com o registro da sala FILM', animeRef: 'Referência cruzada com o registro da sala ANIME' },
    de: { lineage: 'Cover- & Sampling-Genealogie', media: 'Verwendung in Film & Werbung', live: 'Offizielle Live-/Konzertinfos',
          cover: 'Cover', sample: 'Sample', interpolation: 'Interpolation', remake: 'Remake', adaptation: 'Adaption',
          original: 'Original', covered_by: 'Gecovert von', samples: 'Samplet', sampled_by: 'Gesamplet von',
          film: 'Film', cm: 'Werbung', anime: 'Anime', drama: 'TV-Drama', source: 'Quelle', official: 'Offizielle Seite öffnen',
          liveNote: 'Termine stehen nur auf der offiziellen Seite (hier werden keine Daten gespeichert).', filmRef: 'Querverweis auf den Datensatz des FILM-Raums', animeRef: 'Querverweis auf den Datensatz im ANIME-Raum' },
    it: { lineage: 'Genealogia di cover e campionamenti', media: 'Uso in film e pubblicità', live: 'Info ufficiali live / concerti',
          cover: 'Cover', sample: 'Campionamento', interpolation: 'Interpolazione', remake: 'Remake', adaptation: 'Adattamento',
          original: 'Originale', covered_by: 'Cover di', samples: 'Campiona', sampled_by: 'Campionato da',
          film: 'Film', cm: 'Pubblicità', anime: 'Anime', drama: 'Drama TV', source: 'Fonte', official: 'Apri la pagina ufficiale',
          liveNote: 'Le date sono solo sulla pagina ufficiale (qui non sono memorizzate date).', filmRef: 'Riferimento incrociato con la scheda della sala FILM', animeRef: 'Riferimento incrociato con la scheda della sala ANIME' }
  };
  var GL = {
    ko: { game: '게임', gameRef: 'GAMES 방에서 이 작품 보기', mediaGame: '게임 사용·게임 음악' },
    es: { game: 'Videojuego', gameRef: 'Ver esta obra en la sala GAMES', mediaGame: 'Uso en videojuegos y música de juegos' },
    fr: { game: 'Jeu vidéo', gameRef: 'Voir cette œuvre dans la salle GAMES', mediaGame: 'Utilisation en jeu vidéo et musique de jeu' },
    zh: { game: '游戏', gameRef: '在 GAMES 室查看这部作品', mediaGame: '游戏使用与游戏音乐' },
    zht: { game: '遊戲', gameRef: '在 GAMES 室查看這部作品', mediaGame: '遊戲使用與遊戲音樂' },
    pt: { game: 'Videogame', gameRef: 'Ver esta obra na sala GAMES', mediaGame: 'Uso em videogames e música de jogos' },
    de: { game: 'Videospiel', gameRef: 'Dieses Werk im GAMES-Raum ansehen', mediaGame: 'Verwendung in Videospielen & Spielemusik' },
    it: { game: 'Videogioco', gameRef: 'Vedi quest\'opera nella sala GAMES', mediaGame: 'Uso nei videogiochi e musica di gioco' }
  };
  function lang() {
    var l = window.__SOUND_LANG__ || null;
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function t(k) { var l = lang(); return (L[l] && L[l][k]) || (GL[l] && GL[l][k]) || L.en[k] || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>\"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function section(cls, title, inner) {
    if (!inner) return '';
    return '<section class="snd-el snd-el-' + cls + '"><h3 class="snd-el-title">' + esc(title) + '</h3>' + inner + '</section>';
  }
  function lineageHTML(songId) {
    var rels = (window.SOUND_LINEAGE || {})[String(songId)];
    if (!rels || !rels.length) return '';
    var rows = rels.map(function (r) {
      var link = r.relatedSongId ? ' <span class="snd-el-xref">SOUND song #' + r.relatedSongId + '</span>' : '';
      return '<div class="snd-el-row"><span class="snd-el-badge">' + esc(t(r.type)) + ' / ' + esc(t(r.direction)) + '</span>' +
        '<div class="snd-el-main"><b>' + esc(r.title) + '</b> — ' + esc(r.artist) + (r.year ? ' (' + r.year + ')' : '') + link +
        (r.note ? '<p class="snd-el-note">' + esc(r.note) + '</p>' : '') +
        '<p class="snd-el-src">' + esc(t('source')) + ': <a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener">' + esc(r.source) + '</a></p></div></div>';
    }).join('');
    return section('lineage', t('lineage'), rows);
  }
  function mediaUseHTML(songId) {
    var rels = (window.SOUND_MEDIA_USE || {})[String(songId)];
    if (!rels || !rels.length) return '';
    var rows = rels.map(function (r) {
      var xref = r.gameId ? '<p class="snd-el-xref"><a class="snd-el-official" href="../games/?card=' + esc(r.gameId) + '">' + esc(t('gameRef')) + ' (' + esc(r.gameId) + ')</a></p>' : (r.filmTmdbId ? '<p class="snd-el-xref">' + esc(t('filmRef')) + ' (tmdb=' + r.filmTmdbId + ')</p>' : (r.animeTmdbId ? '<p class="snd-el-xref">' + esc(t('animeRef')) + ' (tmdb=' + r.animeTmdbId + ')</p>' : ''));
      return '<div class="snd-el-row"><span class="snd-el-badge">' + esc(t(r.kind)) + '</span>' +
        '<div class="snd-el-main"><b>' + esc(r.workJa || r.work) + '</b>' + (r.workJa && r.work !== r.workJa ? ' (' + esc(r.work) + ')' : '') + (r.year ? ' (' + r.year + ')' : '') +
        (r.note ? '<p class="snd-el-note">' + esc(r.note) + '</p>' : '') + xref +
        '<p class="snd-el-src">' + esc(t('source')) + ': <a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener">' + esc(r.source) + '</a></p></div></div>';
    }).join('');
    var onlyGame = rels.every(function (r) { return r.kind === 'game'; });
    return section('media', onlyGame ? t('mediaGame') : t('media'), rows);
  }
  function liveLinkHTML(singerId) {
    var rec = (window.SOUND_LIVE_LINKS || {})[String(singerId)];
    if (!rec) return '';
    var inner = '<p class="snd-el-note">' + esc(rec.kind) + ' — ' + esc(t('liveNote')) + '</p>' +
      '<p><a class="snd-el-official" href="' + esc(rec.url) + '" target="_blank" rel="noopener">' + esc(t('official')) + '</a></p>';
    return section('live', t('live'), inner);
  }
  /* Render all elements for a song detail (song id + its singer id). */
  function songDetailHTML(songId, singerId) {
    return lineageHTML(songId) + mediaUseHTML(songId) + (singerId ? liveLinkHTML(singerId) : '');
  }
  function singerDetailHTML(singerId) { return liveLinkHTML(singerId); }
  /* Optional auto-hook: if the host detail view exposes data-song-id / data-singer-id
     on an element with class .snd-el-slot, fill it. Hosts may instead call the
     render functions directly (see INTEGRATION.md). */
  function init(root) {
    (root || document).querySelectorAll('.snd-el-slot').forEach(function (el) {
      el.innerHTML = songDetailHTML(el.getAttribute('data-song-id'), el.getAttribute('data-singer-id'));
    });
  }
  window.SoundElements = { lineageHTML: lineageHTML, mediaUseHTML: mediaUseHTML, liveLinkHTML: liveLinkHTML, songDetailHTML: songDetailHTML, singerDetailHTML: singerDetailHTML, init: init };
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('DOMContentLoaded', function () { init(); });
})();

/* universe-deeplink receiver (2026-12-24): ?card=song-<N> opens that song's detail. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var m = /^song-(\d+)$/.exec(id);
  if (!m) return;
  var num = parseInt(m[1], 10), n = 0, t = setInterval(function () {
    n++;
    try {
      if (typeof openSong === 'function') { clearInterval(t); openSong(num); return; }
    } catch (e) {}
    if (n > 30) clearInterval(t);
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
  var ROOM = 'SOUND';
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
