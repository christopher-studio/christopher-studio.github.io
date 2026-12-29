/* STARS sociology lens addon — SEPARATE file. Does not modify canonical STARS code/data.
   Adds a "Sociology Lens" section inside the constellation detail view.
   Follows the elements-addon auto-integration shim: it watches #detailBody and
   keys on the host's own .detail-hero.__embedRef ({kind:'const', id:abbr}) —
   a unique ID anchor, no title matching. Section grammar reuses the room's
   .detail-sec / h3 / p structure. Data: window.__STARS_SOC__ (soc-lens-data.js). */
(function () {
  'use strict';
  var HEADING = {
    ja: '社会学の視点', en: 'A Sociology Lens', ko: '사회학의 시점', zh: '社会学的视角', zht: '社會學的視角',
    es: 'Una mirada sociológica', fr: 'Un regard sociologique', de: 'Ein soziologischer Blick',
    pt: 'Um olhar sociológico', it: 'Uno sguardo sociologico'
  };
  function lang() {
    var sel = document.getElementById('langSel');
    var l = (sel && sel.value) || window.STARS_ELEMENTS_LANG || document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEADING[l]) return l;
    var two = l.slice(0, 2);
    return HEADING[two] ? two : 'en';
  }
  var renderedKey = null;
  function ensure() {
    var overlay = document.getElementById('detailOverlay');
    var body = document.getElementById('detailBody');
    if (!overlay || !body || overlay.hidden) { renderedKey = null; return; }
    var hero = body.querySelector('.detail-hero');
    var ref = hero && hero.__embedRef;
    if (!ref || ref.kind !== 'const') return;
    var l = lang();
    var key = ref.id + '|' + l;
    if (key === renderedKey) return;
    var rec = (window.__STARS_SOC__ || {})[ref.id];
    renderedKey = key;
    if (!rec) return;
    var text = rec[l] || rec.en || rec.ja || '';
    if (!text) return;
    var sec = document.createElement('section');
    sec.className = 'detail-sec stars-soc';
    var h = document.createElement('h3'); h.textContent = HEADING[l] || HEADING.en;
    var p = document.createElement('p'); p.textContent = text;
    sec.appendChild(h); sec.appendChild(p);
    body.appendChild(sec);
  }
  function boot() {
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { renderedKey = null; setTimeout(ensure, 80); });
    var body = document.getElementById('detailBody');
    if (body && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(body, { childList: true });
    document.addEventListener('click', function () { setTimeout(ensure, 80); }, true);
    document.addEventListener('studio-lang-change', function () { renderedKey = null; setTimeout(ensure, 30); });
    setInterval(ensure, 800);
    ensure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
