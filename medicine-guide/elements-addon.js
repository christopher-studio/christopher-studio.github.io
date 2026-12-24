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
        if (f) { var s4 = section(t.forms); f.forms.forEach(function (fm) { var p4 = el('p', null, fm.form + ' — ' + (bl === 'ja' ? fm.ease_ja : fm.ease_en)); s4.appendChild(p4); }); srcLine(s4, f.source); container.appendChild(s4); } }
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
   ingredient's detail via the library tab's own detail buttons. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var clickedTab = false, n = 0, t = setInterval(function () {
    n++;
    try {
      var b = document.querySelector('[data-detail="' + id + '"]');
      if (b) { clearInterval(t); b.click(); return; }
      if (!clickedTab) {
        var tab = document.getElementById('tab-lib');
        if (tab) { clickedTab = true; tab.click(); }
      }
    } catch (e) {}
    if (n > 40) clearInterval(t);
  }, 400);
})();
