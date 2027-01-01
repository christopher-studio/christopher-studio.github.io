/* PHOTOS — 今日の1枚 (daily spotlight, C-fill 2026-12-26).
   2026-12-31 (Ryuichi): the card shows the photo ONLY — the photo's
   title line and the description line under the photo were removed at
   his word (「写真の情報」全部いらない). Do not restore them. The card
   heading (今日の1枚 / Today's Photo) stays: it is the card's own
   label, not photo information.
   Same grammar as FILM 今日の一本 / BRAIN 今日の知識: one photo chosen
   deterministically by the local date seed, shown right after the hero
   wall, tap lands on that photo by clicking its own wall tile (which
   opens the room's lightbox). Pool = the published manifest photos that
   the hero wall actually renders as tiles (measured 68 of 224 on
   2026-12-26: the remaining photos live in per-genre widgets — fan /
   river / ring / film — with no shared landing path, so a tile click
   cannot reach them; see fill-c-batch2.md). No location / EXIF data is
   read or shown. Added file only. */
(function () {
  'use strict';
  var T = {
    head: { ja: '今日の1枚', en: "Today's Photo", ko: '오늘의 사진', es: 'La foto de hoy', fr: 'La photo du jour', zh: '今日照片', zht: '今日照片', pt: 'A foto de hoje', de: 'Foto des Tages', it: 'La foto di oggi' },
    sub: { ja: '日付で決まる今日の1枚です。タップするとその写真が開きます。', en: 'One photo chosen by the date. Tap to open it.', ko: '날짜로 정해지는 오늘의 사진 한 장. 누르면 그 사진이 열립니다.', es: 'Una foto elegida por la fecha. Toca para abrirla.', fr: 'Une photo choisie par la date. Touchez pour l’ouvrir.', zh: '由日期决定的一张照片。点按打开它。', zht: '由日期決定的一張照片。點按開啟它。', pt: 'Uma foto escolhida pela data. Toque para abri-la.', de: 'Ein Foto, gewählt nach dem Datum. Tippen öffnet es.', it: 'Una foto scelta dalla data. Tocca per aprirla.' }
  };
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  function lang() {
    var v = null;
    try { v = localStorage.getItem('studio-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  function seedIndex(n) {
    var d = new Date();
    var s = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var h = 2166136261;
    var str = 'photos:' + s;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function xs(p) { return p.file.replace('assets/', 'assets-xs-webp/').replace(/\.jpg$/i, '.webp'); }
  function base(p) { return p.file.split('/').pop().replace(/\.jpg$/i, ''); }
  /* Same display rule as the room's dispTag(). */
  function title(p) {
    var t = p.tag || '';
    if (!t || /^(img_\d+|photo[-_]?\d|dsc)/i.test(t) || t.indexOf('_') >= 0 || /\.(jpe?g|png|heic|webp)$/i.test(t)) return 'untitled-' + (p.g || 'frame');
    return t.replace(/-/g, ' ');
  }
  function tileSrc(t) {
    var img = t.querySelector('img');
    if (!img) return '';
    return img.getAttribute('data-dsrc') || img.getAttribute('src') || '';
  }
  function coveredPool() {
    var all = window.__PHOTOS__ || [];
    var byBase = {};
    all.forEach(function (p) { byBase[base(p)] = p; });
    var pool = [], seen = {};
    var tiles = document.querySelectorAll('.tile');
    for (var i = 0; i < tiles.length; i++) {
      var src = tileSrc(tiles[i]);
      var b = src.split('/').pop().replace(/\.webp$/i, '');
      if (byBase[b] && !seen[b]) { seen[b] = 1; pool.push(byBase[b]); }
    }
    return pool;
  }
  function findTile(p) {
    var b = base(p), tiles = document.querySelectorAll('.tile');
    for (var i = 0; i < tiles.length; i++) {
      if (tileSrc(tiles[i]).indexOf(b) >= 0) return tiles[i];
    }
    return null;
  }
  function build() {
    var hero = document.getElementById('wallSec');
    if (!hero || !hero.parentNode) return false;
    if (document.getElementById('dailySpotlight')) return true;
    var pool = coveredPool();
    if (!pool.length) return false;
    var L = lang();
    var p = pool[seedIndex(pool.length)];
    var el = document.createElement('section');
    el.id = 'dailySpotlight';
    el.setAttribute('aria-label', T.head[L]);
    el.style.cssText = 'margin:18px auto 4px;max-width:1060px;padding:16px;border:1px solid #2A1D1722;border-radius:14px;background:var(--paper,#FFF8EB);color:var(--ink,#2A1D17)';
    el.innerHTML =
      '<div style="font-size:11px;font-weight:800;letter-spacing:.14em;color:var(--ink-soft,#6B584C)">' + esc(T.head[L]) + '</div>' +
      '<button type="button" id="dsGo" aria-label="' + esc(T.head[L]) + '" style="display:block;width:100%;text-align:left;background:none;border:0;padding:10px 0 0;cursor:pointer;color:inherit;font:inherit">' +
      '<span style="display:block;position:relative;height:210px;border-radius:10px;overflow:hidden;background:#EDE3D0">' +
      '<img aria-hidden="true" src="' + esc(xs(p)) + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(18px);opacity:.55">' +
      '<img src="' + esc(xs(p)) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">' +
      '</span>' +
      '</button>';
    hero.parentNode.insertBefore(el, hero.nextSibling);
    document.getElementById('dsGo').addEventListener('click', function () {
      var tries = 0;
      (function go() {
        var t = findTile(p);
        if (t) { t.scrollIntoView({ block: 'center' }); setTimeout(function () { t.click(); }, 350); return; }
        if (++tries < 20) setTimeout(go, 300);
      })();
    });
    return true;
  }
  if (!build()) {
    var n = 0, t = setInterval(function () { if (build() || ++n > 60) clearInterval(t); }, 150);
  }
})();
