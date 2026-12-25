/* ART — World Heritage collection (additive module; does not modify app.js/data.js/museum.js)
   Data: window.HERITAGE_DATA from whc-data.js (renamed from heritage-data.js to avoid collision with the ART globe heritage-data.js) (UNESCO DataHub master + Wikidata labels).
   Grammar mirrors the main wall: tiles -> detail overlay, chip filters (not sticky), facts grid, lens section. */
(function () {
  'use strict';
  var DATA = window.HERITAGE_DATA || [];
  /* perf lane 2 (2026-12-25): detail-only fields (descriptions, lenses,
     facts) live in whc-detail-*.js, fetched in the background after load
     and merged into DATA in place; openDetail waits for the merge. */
  var WHC_DETAIL_CHUNKS = 3, whcDetailPromise = null, whcDetailMerged = false;
  function mergeWhcDetail() {
    var byId = {};
    (window.WHC_DETAIL_PARTS || []).forEach(function (p) { for (var k in p) byId[k] = p[k]; });
    DATA.forEach(function (r) {
      var dd = byId[String(r.id)];
      if (dd) for (var k in dd) r[k] = dd[k];
    });
    whcDetailMerged = true;
  }
  function ensureWhcDetail() {
    if (whcDetailMerged) return Promise.resolve();
    if (!whcDetailPromise) {
      whcDetailPromise = new Promise(function (res) {
        var left = WHC_DETAIL_CHUNKS;
        if (!left) { mergeWhcDetail(); res(); return; }
        for (var i = 1; i <= WHC_DETAIL_CHUNKS; i++) {
          var sc = document.createElement('script');
          sc.src = 'whc-detail-' + i + '.js';
          sc.onload = sc.onerror = function () { if (--left === 0) { mergeWhcDetail(); res(); } };
          document.head.appendChild(sc);
        }
      });
    }
    return whcDetailPromise;
  }

  /* perf lane 2 (2026-12-25): wall tile backgrounds load only when the tile
     approaches the viewport (was: every tile fetched its full image at
     page load, ~68MB across the walls). Fallback without IO: set at once. */
  var bgObs = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        var el = e.target;
        el.style.backgroundImage = 'url(' + el.getAttribute('data-bg') + ')';
        el.removeAttribute('data-bg');
        bgObs.unobserve(el);
      }
    });
  }, { rootMargin: '900px 0px' }) : null;
  function lazyBgEl(el) {
    if (!bgObs) {
      el.style.backgroundImage = 'url(' + el.getAttribute('data-bg') + ')';
      el.removeAttribute('data-bg');
      return;
    }
    bgObs.observe(el);
  }

  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var STR = {
    ja: {
      title: '世界遺産', sub: 'ユネスコ世界遺産リスト全件 — 登録年・基準・国・分類の実データと、文化財・保存学の視点で読む。',
      searchPh: '遺産名・国名で検索', grpRegion: '地域', grpCat: '分類', grpState: '状態', grpSort: '並び順',
      all: 'すべて', dangerOnly: '危機遺産のみ', count: function (n, t) { return n + ' 件 / 全 ' + t + ' 件'; },
      sortNew: '登録年（新しい順）', sortOld: '登録年（古い順）', sortName: '名前順',
      fCountry: '国', fRegion: '地域', fYear: '登録年', fCat: '分類', fCriteria: '登録基準',
      fArea: '登録面積', fComp: '構成資産', fCoord: '座標', ha: 'ha', sites: '件',
      danger: '危機遺産リスト掲載', dangerSince: '年から危機遺産リストに掲載',
      lensTitle: '文化財・保存学の視点', officialDesc: 'ユネスコ公式の概要',
      descNote: '公式概要は英語（ユネスコ世界遺産センター）。日本語の概要は上の要約を参照。',
      unescoPage: 'ユネスコ公式ページ', wikidata: 'Wikidata', related: '同じ地域の遺産',
      back: '← 戻る', close: '閉じる', zoomOpen: '大きく見る', zoomHint: 'ピンチ / ホイールで拡大、ドラッグで移動',
      noPhoto: '写真未取得', credit: '写真', trans: '国境を越える遺産', serial: 'シリアル遺産（連続遺産）',
      empty: '条件に合う遺産がありません。検索語や絞り込みを変えてみてください。', more: 'もっと見る', eraUnit: '年'
    },
    en: {
      title: 'World Heritage', sub: 'The complete UNESCO World Heritage List — real inscription data (year, criteria, country, category) read through conservation and heritage studies.',
      searchPh: 'Search by site or country name', grpRegion: 'Region', grpCat: 'Category', grpState: 'Status', grpSort: 'Sort',
      all: 'All', dangerOnly: 'In Danger only', count: function (n, t) { return n + ' of ' + t + ' properties'; },
      sortNew: 'Year (newest first)', sortOld: 'Year (oldest first)', sortName: 'Name',
      fCountry: 'Country', fRegion: 'Region', fYear: 'Inscribed', fCat: 'Category', fCriteria: 'Criteria',
      fArea: 'Area', fComp: 'Components', fCoord: 'Coordinates', ha: 'ha', sites: '',
      danger: 'On the List of World Heritage in Danger', dangerSince: 'On the Danger List since ',
      lensTitle: 'Conservation & Heritage Studies Viewpoint', officialDesc: 'UNESCO official summary',
      descNote: '', unescoPage: 'UNESCO official page', wikidata: 'Wikidata', related: 'More from this region',
      back: '← Back', close: 'Close', zoomOpen: 'Enlarge', zoomHint: 'Pinch / scroll to zoom, drag to pan',
      noPhoto: 'No photo yet', credit: 'Photo', trans: 'Transboundary property', serial: 'Serial property',
      empty: 'No properties match these filters. Try a different search word or change the filters.', more: 'Show more', eraUnit: ''
    }
  };
  var REGION_JA = { africa: 'アフリカ', arab: 'アラブ諸国', asia: 'アジア・太平洋', europe: 'ヨーロッパ・北米', latin: 'ラテンアメリカ・カリブ海' };
  var REGION_EN = { africa: 'Africa', arab: 'Arab States', asia: 'Asia and the Pacific', europe: 'Europe and North America', latin: 'Latin America and the Caribbean' };
  var CAT_JA = { cultural: '文化遺産', natural: '自然遺産', mixed: '複合遺産' };
  var CAT_EN = { cultural: 'Cultural', natural: 'Natural', mixed: 'Mixed' };

  function lang() {
    var l = 'ja';
    try { l = localStorage.getItem('art-lang') || 'ja'; } catch (e) {}
    return LANGS.indexOf(l) >= 0 ? l : 'ja';
  }
  function ui() { return STR[lang() === 'ja' ? 'ja' : 'en']; }
  function nameOf(r) {
    var l = lang();
    return r.name[l] || r.name.en || '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var state = { q: '', region: 'all', cat: 'all', danger: false, sort: 'new', shown: 120 };
  var histStack = [];

  var sec, wallEl, countEl, searchEl;
  function build() {
    sec = document.getElementById('heritageSec');
    if (!sec) return;
    wallEl = document.getElementById('hWall');
    countEl = document.getElementById('hCount');
    searchEl = document.getElementById('hSearch');
    var S = ui();
    document.getElementById('hBack').textContent = S.back;
    document.getElementById('hClose').textContent = S.close;
    document.getElementById('hZoomBtn').textContent = S.zoomOpen;
    document.getElementById('hZoomClose').textContent = S.close;
    document.getElementById('hZoomHint').textContent = S.zoomHint;
    document.getElementById('hTitle').textContent = S.title;
    document.getElementById('hSub').textContent = S.sub;
    searchEl.placeholder = S.searchPh;
    document.getElementById('hGrpRegion').textContent = S.grpRegion;
    document.getElementById('hGrpCat').textContent = S.grpCat;
    document.getElementById('hGrpState').textContent = S.grpState;
    document.getElementById('hGrpSort').textContent = S.grpSort;
    buildChips('hRegionChips', [['all', S.all]].concat(Object.keys(REGION_JA).map(function (k) {
      return [k, lang() === 'ja' ? REGION_JA[k] : REGION_EN[k]];
    })), 'region');
    buildChips('hCatChips', [['all', S.all], ['cultural', lang() === 'ja' ? CAT_JA.cultural : CAT_EN.cultural],
      ['natural', lang() === 'ja' ? CAT_JA.natural : CAT_EN.natural], ['mixed', lang() === 'ja' ? CAT_JA.mixed : CAT_EN.mixed]], 'cat');
    buildChips('hSortChips', [['new', S.sortNew], ['old', S.sortOld], ['name', S.sortName]], 'sort');
    var dBtn = document.getElementById('hDangerChip');
    dBtn.textContent = S.dangerOnly;
    dBtn.setAttribute('aria-pressed', state.danger ? 'true' : 'false');
    dBtn.onclick = function () { state.danger = !state.danger; state.shown = 120; dBtn.setAttribute('aria-pressed', state.danger ? 'true' : 'false'); render(); };
    searchEl.value = state.q;
    searchEl.oninput = function () { state.q = searchEl.value.trim().toLowerCase(); state.shown = 120; render(); };
    render();
  }
  function buildChips(id, items, key) {
    var box = document.getElementById(id);
    box.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = it[1];
      b.setAttribute('aria-pressed', state[key] === it[0] ? 'true' : 'false');
      b.onclick = function () { state[key] = it[0]; state.shown = 120; build(); };
      box.appendChild(b);
    });
  }
  function filtered() {
    var q = state.q;
    var out = DATA.filter(function (r) {
      if (state.region !== 'all' && r.region !== state.region) return false;
      if (state.cat !== 'all' && r.cat !== state.cat) return false;
      if (state.danger && !r.danger) return false;
      if (q) {
        var hay = '';
        LANGS.forEach(function (l) { hay += ' ' + (r.name[l] || ''); });
        r.countries.forEach(function (c) { hay += ' ' + c.ja + ' ' + c.en; });
        if (hay.toLowerCase().indexOf(q) < 0) return false;
      }
      return true;
    });
    if (state.sort === 'new') out.sort(function (a, b) { return b.year - a.year || a.id - b.id; });
    else if (state.sort === 'old') out.sort(function (a, b) { return a.year - b.year || a.id - b.id; });
    else out.sort(function (a, b) { return nameOf(a).localeCompare(nameOf(b), lang()); });
    return out;
  }
  function tileHTML(r) {
    var S = ui();
    var meta = (lang() === 'ja' ? r.countries.map(function (c) { return c.ja; }).join('、') : r.countries.map(function (c) { return c.en; }).join(', ')) +
      ' · ' + r.year + S.eraUnit + ' · ' + (lang() === 'ja' ? CAT_JA[r.cat] : CAT_EN[r.cat]) + (r.danger ? ' · ' + S.danger : '');
    var img = r.img
      ? '<div class="tile-img" data-bg="' + esc(r.img) + '" role="img" aria-label="' + esc(nameOf(r)) + '"></div>'
      : '<div class="tile-img h-nophoto"><span>' + esc(nameOf(r).slice(0, 1)) + '</span><em>' + esc(S.noPhoto) + '</em></div>';
    return img + '<div class="tile-cap"><p class="tile-title">' + esc(nameOf(r)) + '</p><p class="tile-meta">' + esc(meta) + '</p></div>';
  }
  function render() {
    var S = ui();
    var list = filtered();
    countEl.textContent = S.count(list.length, DATA.length);
    var show = list.slice(0, state.shown);
    wallEl.innerHTML = '';
    if (!show.length) {
      wallEl.innerHTML = '<p class="empty-note">' + esc(S.empty) + '</p>';
      return;
    }
    show.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tile'; b.innerHTML = tileHTML(r);
      b.onclick = function () { openDetail(r, false); };
      wallEl.appendChild(b);
      var timg = b.querySelector('[data-bg]');
      if (timg) lazyBgEl(timg);
    });
    if (list.length > state.shown) {
      var more = document.createElement('button');
      more.type = 'button'; more.className = 'h-more'; more.textContent = S.more + ' (' + (list.length - state.shown) + ')';
      more.onclick = function () { state.shown += 240; render(); };
      wallEl.appendChild(more);
    }
  }

  /* ---------- detail ---------- */
  var detailEl, detailIn, current = null;
  function fact(dt, dd) { return '<div class="fact"><dt>' + esc(dt) + '</dt><dd>' + dd + '</dd></div>'; }
  function detailHTML(r) {
    var S = ui(), ja = lang() === 'ja';
    var name = nameOf(r);
    var sub = (lang() !== 'en' && r.name.en && r.name.en !== name) ? '<p class="d-artist">' + esc(r.name.en) + '</p>' : '';
    var sum = ja ? r.sumJa : (r.descEn || r.sumJa);
    var h = '';
    if (r.img) {
      h += '<div class="d-hero"><img id="hHeroImg" src="' + esc(r.img) + '" alt="' + esc(name) + '"></div>';
      h += '<p class="d-credit">' + esc(S.credit) + ': ' + esc(r.credit || 'Wikimedia Commons') + (r.license ? ' · ' + esc(r.license) : '') + '</p>';
    } else {
      h += '<div class="d-hero h-nophoto-hero"><span>' + esc(name.slice(0, 1)) + '</span><em>' + esc(S.noPhoto) + '</em></div>';
    }
    h += '<div class="d-head"><h2 class="d-title">' + esc(name) + '</h2>' + sub + '</div>';
    if (r.danger) h += '<p class="h-danger">' + esc(S.danger) + (r.dangerYear ? ' — ' + esc(S.dangerSince) + r.dangerYear : '') + '</p>';
    h += '<p class="d-sum">' + esc(sum) + '</p>';
    var crit = r.criteria.length ? r.criteria.map(function (c) { return '(' + c + ')'; }).join(' ') : '—';
    var area = r.areaHa ? (Number(r.areaHa).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' ' + S.ha) : '—';
    var comp = r.components > 1 ? (r.components + (ja ? ' ' + S.sites : ' components')) : '—';
    var coord = (r.lat != null) ? (Math.abs(r.lat).toFixed(4) + '° ' + (r.lat >= 0 ? 'N' : 'S') + ', ' + Math.abs(r.lon).toFixed(4) + '° ' + (r.lon >= 0 ? 'E' : 'W')) : '—';
    h += '<dl class="facts">' +
      fact(S.fCountry, esc(r.countries.map(function (c) { return ja ? c.ja : c.en; }).join(ja ? '、' : ', ')) + (r.transboundary ? ' · ' + esc(S.trans) : '')) +
      fact(S.fRegion, esc(ja ? REGION_JA[r.region] : REGION_EN[r.region])) +
      fact(S.fYear, r.year + (r.secondaryYears && String(r.secondaryYears) !== String(r.year) ? ' / ' + esc(String(r.secondaryYears)) : '')) +
      fact(S.fCat, esc(ja ? CAT_JA[r.cat] : CAT_EN[r.cat]) + (r.components > 1 ? ' · ' + esc(S.serial) : '')) +
      fact(S.fCriteria, esc(crit)) +
      fact(S.fArea, esc(area)) +
      fact(S.fComp, esc(comp)) +
      fact(S.fCoord, esc(coord)) +
      '</dl>';
    var lens = ja ? r.lensJa : (r.lensEn || r.lensJa);
    h += '<section class="lens-sec"><h3>' + esc(S.lensTitle) + '</h3><div class="lens"><p>' + esc(lens) + '</p></div></section>';
    var off = '';
    if (!ja && r.descEn && r.descEn !== sum) off = r.descEn;
    if (lang() === 'es' && r.descEs) off = r.descEs;
    if (lang() === 'fr' && r.descFr) off = r.descFr;
    if (lang() === 'zh' && r.descZh) off = r.descZh;
    if (ja && r.descEn) off = r.descEn;
    if (off) {
      h += '<section class="lens-sec"><h3>' + esc(S.officialDesc) + '</h3><div class="lens"><p>' + esc(off) + '</p>' +
        (ja ? '<p class="h-note">' + esc(S.descNote) + '</p>' : '') + '</div></section>';
    }
    h += '<p class="h-links"><a href="https://whc.unesco.org/en/list/' + r.id + '" target="_blank" rel="noopener">' + esc(S.unescoPage) + '</a>' +
      (r.qid ? ' · <a href="https://www.wikidata.org/wiki/' + esc(r.qid) + '" target="_blank" rel="noopener">' + esc(S.wikidata) + '</a>' : '') + '</p>';
    var rel = DATA.filter(function (x) { return x.region === r.region && x.id !== r.id; })
      .sort(function (a, b) { return Math.abs(a.year - r.year) - Math.abs(b.year - r.year); }).slice(0, 8);
    if (rel.length) {
      h += '<section class="lens-sec"><h3>' + esc(S.related) + '</h3><div class="rel-row">';
      rel.forEach(function (x) {
        h += '<button type="button" class="rel" data-rel="' + x.id + '">' +
          (x.img ? '<div class="rel-img" style="background-image:url(' + esc(x.img) + ')"></div>' : '<div class="rel-img h-nophoto"><span>' + esc(nameOf(x).slice(0, 1)) + '</span></div>') +
          '<p>' + esc(nameOf(x)) + '</p></button>';
      });
      h += '</div></section>';
    }
    return h;
  }
  function openDetail(r, push) {
    if (!whcDetailMerged) { ensureWhcDetail().then(function () { openDetailNow(r, push); }); return; }
    openDetailNow(r, push);
  }
  function openDetailNow(r, push) {
    if (current && push !== true) histStack.push(current);
    current = r;
    detailIn.innerHTML = detailHTML(r);
    detailEl.hidden = false;
    detailEl.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.getElementById('hBack').style.visibility = histStack.length ? 'visible' : 'hidden';
    var hero = document.getElementById('hHeroImg');
    if (hero) hero.onclick = function () { openZoom(r); };
    detailIn.querySelectorAll('[data-rel]').forEach(function (el) {
      el.onclick = function () {
        var t = DATA.find(function (x) { return x.id === Number(el.getAttribute('data-rel')); });
        if (t) openDetail(t, false);
      };
    });
  }
  function closeDetail() {
    detailEl.hidden = true; current = null; histStack = [];
    document.body.style.overflow = '';
  }
  function backDetail() {
    var prev = histStack.pop();
    if (prev) { current = null; openDetail(prev, true); }
    document.getElementById('hBack').style.visibility = histStack.length ? 'visible' : 'hidden';
  }

  /* ---------- zoom ---------- */
  var zoomEl, zoomImg, zScale = 1, zX = 0, zY = 0;
  function applyZ() { zoomImg.style.transform = 'translate(-50%,-50%) translate(' + zX + 'px,' + zY + 'px) scale(' + zScale + ')'; }
  function openZoom(r) {
    if (!r.img) return;
    document.getElementById('hZoomTitle').textContent = nameOf(r);
    zoomImg.src = r.img; zScale = 1; zX = 0; zY = 0; applyZ();
    zoomEl.hidden = false;
  }
  function initZoom() {
    var stage = document.getElementById('hZoomStage');
    var pts = {};
    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      zScale = Math.min(6, Math.max(1, zScale * (e.deltaY < 0 ? 1.15 : 0.87))); applyZ();
    }, { passive: false });
    stage.addEventListener('pointerdown', function (e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      var p = pts[e.pointerId];
      if (Object.keys(pts).length === 1) { zX += e.clientX - p.x; zY += e.clientY - p.y; }
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 2) {
        var arr = Object.values(pts);
        var d = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
        if (stage._pd) { zScale = Math.min(6, Math.max(1, zScale * d / stage._pd)); }
        stage._pd = d;
      }
      applyZ();
    });
    function up(e) { delete pts[e.pointerId]; if (!Object.keys(pts).length) stage._pd = null; }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    document.getElementById('hZoomClose').onclick = function () { zoomEl.hidden = true; };
  }

  function init() {
    detailEl = document.getElementById('hDetail');
    detailIn = document.getElementById('hDetailIn');
    zoomEl = document.getElementById('hZoom');
    zoomImg = document.getElementById('hZoomImg');
    if (!detailEl) return;
    document.getElementById('hClose').onclick = closeDetail;
    document.getElementById('hBack').onclick = backDetail;
    document.getElementById('hZoomBtn').onclick = function () { if (current) openZoom(current); };
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { setTimeout(function () { build(); if (current) openDetail(current, true); }, 30); });
    // follow the study tab: the heritage section belongs to the collection view
    var bS = document.getElementById('artTabStudy'), bM = document.getElementById('artTabMain');
    if (bS) bS.addEventListener('click', function () { sec.style.display = 'none'; });
    if (bM) bM.addEventListener('click', function () { sec.style.display = ''; });
    initZoom();
    build();
    if (document.readyState === 'complete') setTimeout(ensureWhcDetail, 1500);
    else window.addEventListener('load', function () { setTimeout(ensureWhcDetail, 1500); });
  }
  /* universe-deeplink hook (2026-12-24): open a heritage detail by UNESCO id. */
  window.ART_openHeritage = function (id) {
    var r = DATA.find(function (x) { return String(x.id) === String(id); });
    if (!r) return false;
    openDetail(r);
    return true;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
