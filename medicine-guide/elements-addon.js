/* MEDICINE elements addon (separate file; does not modify the guide itself).
   Injects always-visible independent sections into the ingredient detail view:
   discovery story / generic & price (JP) / LASA alert / dosage forms.
   Data: discovery-stories.json, generic-price-jp.json, lasa-alerts.json, dosage-forms.json
   INTEGRATED version (2026-12-24): UI labels in all 10 languages; language
   follows the guide (window.__MED_LANG__ if present, else
   window.__studioLang() / localStorage 'studio-lang' / <html lang>). Body
   texts use the data's ja/en fields (ja for ja UI, en otherwise — the
   INTEGRATION.md design; no Japanese body text leaks into other languages).
   The generics & price section is Japan-only by design (country-dependent
   information): it renders only while the guide's #countrySel is JP, and
   re-renders when the country changes. Auto-render: the shim watches
   #detailBody and reads the ingredient id from the host's own report button
   (data-rpt "MEDICINE | <id> | <title>") — a unique ID anchor. */
(function () {
  'use strict';
  var L = {
    ja: { discovery: '発見・開発の物語', generic: 'ジェネリックと価格の違い（日本）', lasa: '似た名前の薬アラート', forms: '剤形の違いと飲みやすさ', source: '出典', originator: '先発品' },
    en: { discovery: 'Discovery & development story', generic: 'Generics & price differences (Japan)', lasa: 'Look-alike / sound-alike name alert', forms: 'Dosage forms & ease of use', source: 'Source', originator: 'Originator' },
    ko: { discovery: '발견·개발 이야기', generic: '제네릭과 가격 차이(일본)', lasa: '이름이 비슷한 약 알림', forms: '제형의 차이와 복용 편의성', source: '출처', originator: '오리지널 의약품' },
    es: { discovery: 'Historia del descubrimiento y desarrollo', generic: 'Genéricos y diferencias de precio (Japón)', lasa: 'Alerta de nombres parecidos', forms: 'Formas farmacéuticas y facilidad de uso', source: 'Fuente', originator: 'Original' },
    fr: { discovery: 'Histoire de la découverte et du développement', generic: 'Génériques et différences de prix (Japon)', lasa: 'Alerte aux noms ressemblants', forms: 'Formes galéniques et facilité d\'usage', source: 'Source', originator: 'Original' },
    zh: { discovery: '发现与开发的故事', generic: '仿制药与价格差异（日本）', lasa: '名称相似药品警示', forms: '剂型差异与服用便利性', source: '来源', originator: '原研药' },
    zht: { discovery: '發現與開發的故事', generic: '學名藥與價格差異（日本）', lasa: '名稱相似藥品警示', forms: '劑型差異與服用便利性', source: '來源', originator: '原廠藥' },
    pt: { discovery: 'História da descoberta e do desenvolvimento', generic: 'Genéricos e diferenças de preço (Japão)', lasa: 'Alerta de nomes parecidos', forms: 'Formas farmacêuticas e facilidade de uso', source: 'Fonte', originator: 'Original' },
    de: { discovery: 'Geschichte der Entdeckung und Entwicklung', generic: 'Generika und Preisunterschiede (Japan)', lasa: 'Warnung vor ähnlich klingenden Namen', forms: 'Darreichungsformen und Anwendung', source: 'Quelle', originator: 'Originalpräparat' },
    it: { discovery: 'Storia della scoperta e dello sviluppo', generic: 'Generici e differenze di prezzo (Giappone)', lasa: 'Avviso sui nomi simili', forms: 'Forme farmaceutiche e facilità d\'uso', source: 'Fonte', originator: 'Originale' }
  };
  function lang() {
    var l = window.__MED_LANG__ || null;
    if (!l) { try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {} }
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function bodyLang() { return lang() === 'ja' ? 'ja' : 'en'; }
  function country() {
    var sel = document.getElementById('countrySel');
    return sel ? sel.value : 'JP';
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function section(title) { var s = el('section', 'med-addon-section'); s.appendChild(el('h3', 'med-addon-title', title)); return s; }
  function srcLine(parent, s) { if (!s) return; var p = el('p', 'med-addon-src'); var a = el('a', null, s.title); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; p.appendChild(el('span', null, L[lang()].source + ': ')); p.appendChild(a); parent.appendChild(p); }

  window.MedicineElements = {
    data: {},
    loaded: false,
    loading: null,
    load: function (base) {
      var self = this;
      if (this.loading) return this.loading;
      var files = { discovery: 'discovery-stories.json', generic: 'generic-price-jp.json', lasa: 'lasa-alerts.json', forms: 'dosage-forms.json' };
      this.loading = Promise.all(Object.keys(files).map(function (k) {
        return fetch(base + files[k]).then(function (r) { return r.json(); }).then(function (j) { self.data[k] = j; }).catch(function () { self.data[k] = null; });
      })).then(function () { self.loaded = true; });
      return this.loading;
    },
    render: function (ingredientId, container) {
      var lg = lang(), bl = bodyLang(), t = L[lg], d = this.data; if (!container) return;
      container.querySelectorAll('.med-addon-section').forEach(function (n) { n.remove(); });
      if (d.discovery) { var r = (d.discovery.records || []).find(function (x) { return x.id === ingredientId; });
        if (r) { var s = section(t.discovery + ' (' + r.year + ')'); s.appendChild(el('p', null, bl === 'ja' ? r.story_ja : r.story_en)); srcLine(s, r.source); container.appendChild(s); } }
      if (d.generic && country() === 'JP') { var g = (d.generic.records || []).find(function (x) { return x.id === ingredientId; });
        if (g) { var s2 = section(t.generic); s2.appendChild(el('p', null, t.originator + ': ' + g.originator_brand)); s2.appendChild(el('p', null, bl === 'ja' ? g.note_ja : g.note_en)); (g.sources || []).forEach(function (x) { srcLine(s2, x); }); container.appendChild(s2); } }
      if (d.lasa) { var p = (d.lasa.records || []).find(function (x) { return x.pair.indexOf(ingredientId) >= 0; });
        if (p) { var s3 = section(t.lasa); s3.appendChild(el('p', null, bl === 'ja' ? p.label_ja : p.label_en)); s3.appendChild(el('p', null, bl === 'ja' ? p.note_ja : p.note_en)); (p.sources || []).forEach(function (x) { srcLine(s3, x); }); container.appendChild(s3); } }
      if (d.forms) { var f = (d.forms.records || []).find(function (x) { return x.id === ingredientId; });
        if (f) { var s4 = section(t.forms); f.forms.forEach(function (fm) { var p4 = el('p', null, fm.form + ' — ' + (bl === 'ja' ? fm.ease_ja : fm.ease_en)); s4.appendChild(p4); var fi = (window.__ILLUS__ && window.__ILLUS__.form) ? window.__ILLUS__.form[fm.form] : null; if (fi) { var im4 = el('img', 'illusart'); im4.loading = 'lazy'; im4.alt = ''; im4.src = 'illus-art/' + fi + '.webp'; s4.appendChild(im4); } }); srcLine(s4, f.source); container.appendChild(s4); } }
    }
  };

  /* ---- auto-integration shim ---- */
  var BASE = './';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, ''); } catch (e) {}
  var renderedKey = null;
  function currentId() {
    var btn = document.querySelector('#detailBody .studio-rpt-btn');
    if (!btn) return null;
    var raw = btn.getAttribute('data-rpt');
    if (!raw) return null;
    try {
      var parts = decodeURIComponent(raw).split(' | ');
      if (parts.length >= 2 && parts[0] === 'MEDICINE' && parts[1]) return parts[1].indexOf('famous-') === 0 ? parts[1].slice(7) : parts[1];
    } catch (e) {}
    return null;
  }
  function ensure() {
    var overlay = document.getElementById('detailOverlay');
    var db = document.getElementById('detailBody');
    if (!overlay || !db || overlay.hidden) { renderedKey = null; return; }
    var id = currentId();
    if (!id) return;
    var key = id + '|' + lang() + '|' + country();
    if (key === renderedKey) return;
    window.MedicineElements.load(BASE).then(function () {
      if (currentId() !== id) return;
      var body = document.getElementById('detailBody');
      if (!body) return;
      window.MedicineElements.render(id, body);
      renderedKey = key;
    });
  }
  function boot() {
    var db = document.getElementById('detailBody');
    if (db && window.MutationObserver) new MutationObserver(function () { setTimeout(ensure, 30); }).observe(db, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(ensure, 60); }, true);
    document.addEventListener('change', function (e) { if (e.target && e.target.id === 'countrySel') { renderedKey = null; setTimeout(ensure, 60); } }, true);
    document.addEventListener('studio-lang-change', function () { renderedKey = null; setTimeout(ensure, 60); });
    setInterval(ensure, 800);
    ensure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* universe-deeplink receiver (2026-12-24): ?card=<ingredient id> opens that
   ingredient's detail via the library tab's own detail buttons.
   Supplement ids (2026-12-24 deeplink-verify fix): records that live in the
   supplements tab render as <details data-supp-id> cards, not [data-detail]
   buttons — those links used to open nothing. Route to the supp card
   instead: activate the supp tab, open the card, scroll it into view.
   When the link carries &sec=why (questions entrance, supplement questions),
   the supp route wins even for the 5 ids listed as both ingredient and
   supplement; otherwise the ingredient route wins. */
(function () {
  var params = new URLSearchParams(location.search);
  var id = params.get('card');
  if (!id) return;
  var suppFirst = params.get('sec') === 'why';
  var clickedLib = false, clickedSupp = false, n = 0, t = setInterval(function () {
    n++;
    try {
      var b = document.querySelector('[data-detail="' + id + '"]');
      var sd = document.querySelector('details[data-supp-id="' + id + '"]');
      function openSupp(d) {
        clearInterval(t);
        d.open = true;
        setTimeout(function () { try { d.scrollIntoView({ block: 'start' }); } catch (e) {} }, 150);
      }
      if (suppFirst) {
        if (sd && clickedSupp) { openSupp(sd); return; }
        if (sd && !clickedSupp) { var st1 = document.getElementById('tab-supp'); if (st1) { clickedSupp = true; st1.click(); } return; }
        if (!sd && !clickedSupp) { var st2 = document.getElementById('tab-supp'); if (st2) { clickedSupp = true; st2.click(); } }
        if (!sd && b && n > 10) { clearInterval(t); b.click(); return; }
      } else {
        if (b) { clearInterval(t); b.click(); return; }
        if (sd && clickedSupp) { openSupp(sd); return; }
        if (sd && !clickedSupp) { var st3 = document.getElementById('tab-supp'); if (st3) { clickedSupp = true; st3.click(); } return; }
        if (!clickedLib && !sd && n > 6) { var tab = document.getElementById('tab-lib'); if (tab) { clickedLib = true; tab.click(); } }
        if (!clickedSupp && n > 14) { var st4 = document.getElementById('tab-supp'); if (st4) { clickedSupp = true; st4.click(); } }
      }
    } catch (e) {}
    if (n > 40) clearInterval(t);
  }, 400);
})();

/* deeplink section scroll (2026-12-24): &sec=mech opens the mechanism fold
   (#d-mech) and scrolls to it once; &sec=why scrolls to the first
   substantive block (the "why" text) inside the opened supplement card.
   Later user scrolling is never touched. */
(function () {
  var params = new URLSearchParams(location.search);
  var sec = params.get('sec'), id = params.get('card');
  if (!sec || !id) return;
    function landOn(el) {
    var p = el, sc = null;
    while (p && p !== document.body) { var cs = getComputedStyle(p); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight) { sc = p; break; } p = p.parentElement; }
    var r = el.getBoundingClientRect();
    if (sc) sc.scrollTop += r.top - 12; else window.scrollBy(0, r.top - 12);
  }
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var el = null;
      if (sec === 'mech') {
        var d = document.getElementById('d-mech');
        if (d) { if (d.tagName === 'DETAILS' && !d.open) d.open = true; el = d; }
      } else if (sec === 'why') {
        var sd = document.querySelector('details[data-supp-id="' + id + '"]');
        if (sd && sd.open) {
          var blocks = sd.querySelectorAll('.st-body > *');
          for (var i = 0; i < blocks.length; i++) {
            if ((blocks[i].textContent || '').replace(/\s+/g, '').length >= 40) { el = blocks[i]; break; }
          }
          if (!el) el = sd.querySelector('summary');
        }
      }
      if (el) {
        /* re-assert during the short landing window until the section sits
           stably in view; then stop forever — later user scrolling is
           never touched */
        var r = el.getBoundingClientRect();
        if (r.top >= -40 && r.top < innerHeight * 0.75 && r.bottom > 0 && n > 3) { clearInterval(t); return; }
        landOn(el);
      }
    } catch (e) {}
    if (n > 70) clearInterval(t);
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
  var ROOM = 'MEDICINE';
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
