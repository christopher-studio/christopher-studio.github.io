/* ECOLOGY LENS (ecol) addon — TRAVEL. Separate file; appends one
   fold row (the room's own grammar: .srow > button.head + .sbody)
   into the .cdetail of .crow[data-cc] for countries with a ecol
   entry in ecol-lens-data.js (window.__ECOL_LENS__, key = country
   code). The appended row carries its own toggle listener because
   the room binds toggles at build time; a MutationObserver re-adds
   the row after the room rebuilds a detail (language change).
   Language follows the room: localStorage 'studio-lang'. */
(function () {
  'use strict';
  var HEAD = { ja: "生態学の視点", en: "An Ecology Lens", ko: "생태학의 시점", zh: "生态学视角", zht: "生態學視角", es: "Una mirada ecológica", fr: "Un regard écologique", de: "Ein ökologischer Blick", pt: "Um olhar ecológico", it: "Uno sguardo ecologico" };
  function lang() {
    var l = null;
    try { l = localStorage.getItem('studio-lang'); } catch (e) {}
    if (!l) { var sel = document.getElementById('langSel'); if (sel && sel.value) l = sel.value; }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEAD[l]) return l;
    var two = l.slice(0, 2);
    return HEAD[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ensureRow(row) {
    var D = window.__ECOL_LENS__; if (!D) return;
    var cc = row.getAttribute('data-cc');
    var det = row.querySelector('.cdetail');
    if (!det || !det.dataset.built) return;
    var lg = lang();
    var existing = det.querySelector('.ecol-row');
    if (existing) {
      if (existing.getAttribute('data-ecol-lang') === lg) return;
      existing.remove();
    }
    var e = D[cc]; if (!e) return;
    var txt = e[lg] || e.en || e.ja; if (!txt) return;
    var div = document.createElement('div');
    div.className = 'srow ecol-row';
    div.setAttribute('data-sec', 'ecol');
    div.setAttribute('data-ecol-lang', lg);
    div.innerHTML = '<button type="button" class="head"><span class="nm">' + esc(HEAD[lg]) + '</span><span class="chev">▶</span></button>' +
      '<div class="sbody" hidden><p>' + esc(txt) + '</p></div>';
    var head = div.querySelector('.head');
    var body = div.querySelector('.sbody');
    head.addEventListener('click', function () {
      var open = div.classList.toggle('open');
      body.hidden = !open;
    });
    det.appendChild(div);
  }
  function ensureAll() {
    document.querySelectorAll('.crow[data-cc]').forEach(ensureRow);
  }
  function boot() {
    var groups = document.getElementById('groups') || document.body;
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(ensureAll, 60); }).observe(groups, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(ensureAll, 120); }, true);
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { setTimeout(ensureAll, 200); });
    setInterval(ensureAll, 1500);
    ensureAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
