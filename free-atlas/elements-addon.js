/* FREE ATLAS elements addon (separated file, 2026-12-23)
   Adds two always-visible sections inside the entry detail view:
   1) The real place — photo (Wikimedia Commons) + how to get there
   2) Another version of the story — sourced alternate accounts
   Data: place-photos.json / versions.json next to this script, or pre-injected
   as window.FREE_ATLAS_ELEMENTS = {places:{}, versions:{}}.
   The room's settled eerie design is untouched: this file only appends one
   <section> node and inherits the page's own colours and type.
   INTEGRATED version (2026-12-24): UI labels in all 10 languages; language
   follows the room (window.__studioLang() / localStorage 'studio-lang' /
   <html lang>). Body data stays ja/en as held in the data files (the design
   in INTEGRATION.md: other languages show the en text). Canonical source
   confirmed at integration: data-jaen.json (86 records) — data-core.json
   holds 0 records. Auto-attach: entry cards carry the host's own unique
   anchor id="rec-<entry id>"; the shim attaches into each card's .detail. */
(function () {
  'use strict';
  var L = {
    ja: { place: '現地 — 実物写真と行き方', versions: '言い伝えの別バージョン', access: '行き方', photo: '写真', source: '出典', va: '版 A', vb: '版 B', diff: 'どこが違うか' },
    en: { place: 'The real place — photo & how to get there', versions: 'Another version of the story', access: 'Getting there', photo: 'Photo', source: 'Source', va: 'Version A', vb: 'Version B', diff: 'Where they differ' },
    ko: { place: '현지 — 실제 사진과 가는 법', versions: '이야기의 다른 버전', access: '가는 법', photo: '사진', source: '출처', va: '버전 A', vb: '버전 B', diff: '어디가 다른가' },
    es: { place: 'El lugar real — foto y cómo llegar', versions: 'Otra versión de la historia', access: 'Cómo llegar', photo: 'Foto', source: 'Fuente', va: 'Versión A', vb: 'Versión B', diff: 'En qué difieren' },
    fr: { place: 'Le lieu réel — photo et comment y aller', versions: 'Une autre version de l\'histoire', access: 'Comment y aller', photo: 'Photo', source: 'Source', va: 'Version A', vb: 'Version B', diff: 'Où elles diffèrent' },
    zh: { place: '实地 — 实物照片与前往方式', versions: '传说的另一个版本', access: '前往方式', photo: '照片', source: '来源', va: '版本 A', vb: '版本 B', diff: '有何不同' },
    zht: { place: '實地 — 實物照片與前往方式', versions: '傳說的另一個版本', access: '前往方式', photo: '照片', source: '來源', va: '版本 A', vb: '版本 B', diff: '有何不同' },
    pt: { place: 'O lugar real — foto e como chegar', versions: 'Outra versão da história', access: 'Como chegar', photo: 'Foto', source: 'Fonte', va: 'Versão A', vb: 'Versão B', diff: 'Onde diferem' },
    de: { place: 'Der echte Ort — Foto & Anreise', versions: 'Eine andere Version der Geschichte', access: 'Anreise', photo: 'Foto', source: 'Quelle', va: 'Version A', vb: 'Version B', diff: 'Wo sie sich unterscheiden' },
    it: { place: 'Il luogo reale — foto e come arrivare', versions: "Un'altra versione della storia", access: 'Come arrivare', photo: 'Foto', source: 'Fonte', va: 'Versione A', vb: 'Versione B', diff: 'Dove differiscono' }
  };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.getAttribute('lang') || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function bodyLang() { var l = lang(); return l === 'ja' ? 'ja' : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function placeHTML(id, data, lg) {
    var d = data && data.places && data.places[id]; if (!d) return '';
    var t = L[lg];
    var bl = bodyLang();
    return '<div class="fa-block"><h4 class="fa-h">' + esc(t.place) + '</h4>' +
      '<figure class="fa-fig"><img src="' + esc(d.photo.thumb) + '" alt="' + esc(d.place.name_en) + '" loading="lazy">' +
      '<figcaption>' + esc(t.photo) + ': <a href="' + esc(d.photo.file_page) + '" target="_blank" rel="noopener">' +
      esc(d.photo.source_name) + '</a> (' + esc(d.photo.license) + (d.photo.artist ? ', ' + esc(d.photo.artist) : '') + ')</figcaption></figure>' +
      '<p class="fa-place">' + esc(bl === 'ja' ? d.place.name_ja : d.place.name_en) + ' — ' + esc(bl === 'ja' ? d.place.location_ja : d.place.location_en) + '</p>' +
      '<p class="fa-access"><span class="fa-k">' + esc(t.access) + '</span>: ' + esc(d.access[bl] || d.access.en) + '</p>' +
      '<p class="fa-src">' + esc(t.source) + ': <a href="' + esc(d.access.source.url) + '" target="_blank" rel="noopener">' + esc(d.access.source.name) + '</a></p></div>';
  }
  function versionsHTML(id, data, lg) {
    var d = data && data.versions && data.versions[id]; if (!d) return '';
    var t = L[lg];
    var bl = bodyLang();
    return '<div class="fa-block"><h4 class="fa-h">' + esc(t.versions) + ' — ' + esc(d.title[bl] || d.title.en) + '</h4>' +
      '<p class="fa-ver"><span class="fa-k">' + esc(t.va) + '</span>: ' + esc(d.version_a[bl] || d.version_a.en) + '</p>' +
      '<p class="fa-ver"><span class="fa-k">' + esc(t.vb) + '</span>: ' + esc(d.version_b[bl] || d.version_b.en) + '</p>' +
      '<p class="fa-ver"><span class="fa-k">' + esc(t.diff) + '</span>: ' + esc(bl === 'ja' ? (d.difference.ja || d.difference.en) : (d.difference.en || d.difference.ja)) + '</p>' +
      '<p class="fa-src">' + esc(t.source) + ': ' + d.sources.map(function (s) { return esc((s.b ? s.b + ' — ' : '') + (s.n || '')); }).join(' / ') + '</p></div>';
  }
  function sectionHTML(id, data, lg) {
    var inner = placeHTML(id, data, lg) + versionsHTML(id, data, lg);
    if (!inner) return '';
    return '<section class="fa-elements" data-fa-id="' + esc(id) + '" data-fa-lang="' + esc(lg) + '">' + inner + '</section>';
  }
  function attach(container, id, data) {
    if (!container) return;
    var lg = lang();
    var existing = container.querySelector('.fa-elements');
    if (existing) {
      if (existing.getAttribute('data-fa-lang') === lg && existing.getAttribute('data-fa-id') === id) return;
      existing.remove();
    }
    var html = sectionHTML(id, data, lg);
    if (!html) return;
    var wrap = document.createElement('div'); wrap.innerHTML = html;
    container.appendChild(wrap.firstChild);
  }
  var api = { sectionHTML: sectionHTML, placeHTML: placeHTML, versionsHTML: versionsHTML, attach: attach };
  if (typeof window !== 'undefined') window.FreeAtlasElementsAddon = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  var BASE = './';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, ''); } catch (e) {}
  var data = window.FREE_ATLAS_ELEMENTS || null;
  function ready() {
    if (data) return Promise.resolve(data);
    return Promise.all([
      fetch(BASE + 'place-photos.json').then(function (r) { return r.json(); }).catch(function () { return {}; }),
      fetch(BASE + 'versions.json').then(function (r) { return r.json(); }).catch(function () { return {}; })
    ]).then(function (v) { data = { places: v[0], versions: v[1] }; return data; });
  }
  function scan() {
    ready().then(function (d) {
      document.querySelectorAll('[id^="rec-"]').forEach(function (card) {
        var det = card.querySelector('.detail');
        if (det) attach(det, card.id.slice(4), d);
      });
    });
  }
  new MutationObserver(function () { scan(); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
  document.addEventListener('studio-lang-change', function () { setTimeout(scan, 60); });
  setInterval(scan, 1500);
})();

/* universe-deeplink receiver (2026-12-24): ?card=<record id> expands that record.
   Mirrors the room's own openById DOM effects (fresh load = default filters). */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var el = document.getElementById('rec-' + id) || document.getElementById('disc-' + id);
      if (el) {
        clearInterval(t);
        var kind = el.id.indexOf('disc-') === 0 ? 'disc' : 'rec';
        var det = el.querySelector(kind === 'disc' ? '.disc-detail' : '.detail');
        if (det && det.hidden) {
          det.hidden = false;
          el.classList.add('open');
          var fb = el.querySelector('.face');
          if (fb) fb.setAttribute('aria-expanded', 'true');
        }
        setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 60);
        return;
      }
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
  var ROOM = 'FREE ATLAS';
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
