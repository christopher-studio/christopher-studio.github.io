/* SOCIOLOGY LENS (soc) addon — STUDY (Focus Study). Separate file;
   appends a soc block inside .readitem[data-iid] entries of the read
   view (#readBody) for items that have a soc entry in
   soc-lens-data.js (window.__SOC_LENS__, key = item id).
   Block grammar follows the read view: h4 + p.rbody.
   Language follows the room's current language (window.__studyLang
   if exposed, else localStorage 'studio-lang' / <html lang>). */
(function () {
  'use strict';
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
  function lang() {
    var l = null;
    try { if (typeof window.__studyLang === 'function') l = window.__studyLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('study-lang') || localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ensureAll() {
    var D = window.__SOC_LENS__; if (!D) return;
    var host = document.getElementById('readBody');
    if (!host) return;
    var lg = lang();
    host.querySelectorAll('.readitem[data-iid]').forEach(function (item) {
      var id = item.getAttribute('data-iid');
      var existing = item.querySelector('.soc-blk');
      if (existing) {
        if (existing.getAttribute('data-soc-lang') === lg) return;
        existing.remove();
      }
      var e = D[id]; if (!e) return;
      var txt = e[lg] || e.en || e.ja; if (!txt) return;
      var div = document.createElement('div');
      div.className = 'soc-blk';
      div.setAttribute('data-soc-lang', lg);
      div.innerHTML = '<h4>' + esc(HEAD[lg]) + '</h4><p class="rbody">' + esc(txt) + '</p>';
      item.appendChild(div);
    });
  }
  function boot() {
    var host = document.getElementById('readBody');
    if (host && window.MutationObserver) new MutationObserver(function () { setTimeout(ensureAll, 40); }).observe(host, { childList: true, subtree: true });
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(ensureAll, 60); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('click', function () { setTimeout(ensureAll, 80); }, true);
    setInterval(ensureAll, 1200);
    ensureAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
