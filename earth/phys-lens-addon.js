/* PHYSICS LENS (phys) addon — EARTH. Separate file; appends one
   section.blk (the room's own block grammar, built exactly like its
   blk()) into #d-blocks of the detail view, for records with a phys
   entry in phys-lens-data.js (window.__PHYS_LENS__).
   The open record is resolved by matching #d-title against
   EARTH_DATA record titles. Language follows the room's #langSel. */
(function () {
  'use strict';
  var HEAD = { ja: "物理学の視点", en: "A Physics Lens", ko: "물리학의 시점", zh: "物理学视角", zht: "物理學視角", es: "Una mirada física", fr: "Un regard de la physique", de: "Ein physikalischer Blick", pt: "Um olhar físico", it: "Uno sguardo fisico" };
  function lang() {
    var l = null;
    var sel = document.getElementById('langSel');
    if (sel && sel.value) l = sel.value;
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  var titleMap = null;
  function resolveId() {
    var el = document.getElementById('d-title');
    if (!el) return null;
    var title = el.textContent.trim();
    if (!title) return null;
    if (!titleMap) {
      titleMap = {};
      var R = (window.EARTH_DATA && window.EARTH_DATA.records) || [];
      R.forEach(function (r) {
        var t = r.title;
        if (typeof t === 'string') titleMap[t] = r.id;
        else if (t) Object.keys(t).forEach(function (k) { titleMap[t[k]] = r.id; });
      });
    }
    return titleMap[title] || null;
  }
  function ensure() {
    var D = window.__PHYS_LENS__; if (!D) return;
    var blocks = document.getElementById('d-blocks');
    if (!blocks) return;
    var id = resolveId();
    var lg = lang();
    var existing = blocks.querySelector('.phys-blk');
    if (existing) {
      if (existing.getAttribute('data-phys-id') === id && existing.getAttribute('data-phys-lang') === lg) return;
      existing.remove();
    }
    if (!id) return;
    var e = D[id]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var s = document.createElement('section');
    s.className = 'blk phys-blk';
    s.setAttribute('data-phys-id', id);
    s.setAttribute('data-phys-lang', lg);
    var h = document.createElement('h3'); h.textContent = HEAD[lg];
    var p = document.createElement('p'); p.textContent = txt;
    s.appendChild(h); s.appendChild(p);
    blocks.appendChild(s);
  }
  function boot() {
    var blocks = document.getElementById('d-blocks');
    if (blocks && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(blocks, { childList: true });
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { setTimeout(ensure, 60); });
    setInterval(ensure, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
