/* SOCIOLOGY LENS (soc) addon — ART. Separate file; appends one
   div.lens (same grammar as the room's existing lens sections) into
   the existing section.lens-sec of the detail view (#detailIn) —
   or creates the section if the work has none — for works with a
   soc entry in soc-lens-data.js (window.__SOC_LENS__, key = work key).
   Language follows the room: localStorage 'studio-lang' / <html lang>. */
(function () {
  'use strict';
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
  var lastKey = null;
  function lang() {
    var l = null;
    try { l = localStorage.getItem('art-lang') || localStorage.getItem('studio-lang'); } catch (e) {}
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-key]') : null;
    if (t) { lastKey = t.getAttribute('data-key'); setTimeout(ensure, 80); }
  }, true);
  /* Wall tiles carry no key attribute; resolve the open work from the
     detail title (.d-title) against ART_DATA titles in any language. */
  var titleMap = null;
  function resolveKey(host) {
    var el = host.querySelector('.d-title');
    if (!el) return null;
    var title = el.textContent.trim();
    if (!titleMap) {
      titleMap = {};
      var W = (window.ART_DATA && window.ART_DATA.works) || [];
      W.forEach(function (w) {
        var t = w.title;
        if (typeof t === 'string') titleMap[t] = w.key;
        else if (t) Object.keys(t).forEach(function (k) { titleMap[t[k]] = w.key; });
      });
    }
    return titleMap[title] || null;
  }
  function ensure() {
    var D = window.__SOC_LENS__; if (!D) return;
    var host = document.getElementById('detailIn');
    if (!host) return;
    var rk = resolveKey(host);
    if (rk) lastKey = rk;
    if (!lastKey) return;
    var lg = lang();
    var existing = host.querySelector('.lens.soc-lens');
    if (existing) {
      if (existing.getAttribute('data-soc-key') === lastKey && existing.getAttribute('data-soc-lang') === lg) return;
      existing.remove();
    }
    var e = D[lastKey]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var div = document.createElement('div');
    div.className = 'lens soc-lens';
    div.setAttribute('data-soc-key', lastKey);
    div.setAttribute('data-soc-lang', lg);
    div.innerHTML = '<h4>' + esc(HEAD[lg]) + '</h4><p>' + esc(txt) + '</p>';
    var sec = host.querySelector('section.lens-sec');
    if (sec) sec.appendChild(div);
    else {
      var s = document.createElement('section');
      s.className = 'lens-sec';
      s.innerHTML = '<h3>' + esc(HEAD[lg]) + '</h3>';
      s.appendChild(div);
      host.appendChild(s);
    }
  }
  function boot() {
    var host = document.getElementById('detailIn');
    if (host && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(host, { childList: true, subtree: true });
    setInterval(ensure, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
