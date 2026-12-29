/* SOCIOLOGY LENS (soc) addon — TOBACCO. Separate file; appends one
   .tob-addon-section (same grammar as elements-addon.js) into #dbody
   for records that have a soc entry in soc-lens-data.js
   (window.__SOC_LENS__). Current id is read from the detail's report
   button data-rpt ("TOBACCO | <id> | <title>"), the same anchor the
   room's own elements addon uses. */
(function () {
  'use strict';
  var HEAD = { ja: "社会学の視点", en: "A Sociology Lens", ko: "사회학의 시점", zh: "社会学的视角", zht: "社會學的視角", es: "Una mirada sociológica", fr: "Un regard sociologique", de: "Ein soziologischer Blick", pt: "Um olhar sociológico", it: "Uno sguardo sociologico" };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function currentId() {
    var btn = document.querySelector('#dbody .studio-rpt-btn');
    if (!btn) return null;
    var raw = btn.getAttribute('data-rpt');
    if (!raw) return null;
    try {
      var parts = decodeURIComponent(raw).split(' | ');
      if (parts.length >= 2 && parts[0] === 'TOBACCO' && parts[1]) return parts[1];
    } catch (e) {}
    return null;
  }
  var renderedKey = null;
  function ensure() {
    var D = window.__SOC_LENS__; if (!D) return;
    var det = document.getElementById('detail');
    var db = document.getElementById('dbody');
    if (!det || !db || !det.classList.contains('open')) { renderedKey = null; return; }
    var id = currentId(); if (!id) return;
    var lg = lang();
    var key = id + '|' + lg;
    var existing = db.querySelector('.tob-soc-section');
    if (existing && key === renderedKey) return;
    db.querySelectorAll('.tob-soc-section').forEach(function (x) { x.remove(); });
    renderedKey = key;
    var e = D[id]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var sec = document.createElement('section');
    sec.className = 'tob-addon-section tob-soc-section';
    sec.innerHTML = '<h3 class="tob-addon-title">' + esc(HEAD[lg]) + '</h3><p>' + esc(txt) + '</p>';
    db.appendChild(sec);
  }
  function boot() {
    var db = document.getElementById('dbody');
    if (db && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(db, { childList: true });
    document.addEventListener('click', function () { setTimeout(ensure, 60); }, true);
    document.addEventListener('studio-lang-change', function () { renderedKey = null; setTimeout(ensure, 60); });
    setInterval(ensure, 700);
    ensure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
