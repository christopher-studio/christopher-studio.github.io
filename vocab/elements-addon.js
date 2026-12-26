/* VOCAB elements addon (separated file, 2026-12-23)
   Adds three always-visible sections inside the word detail view:
   1) Etymology story  2) Confusable-word contrast  3) My example memo (localStorage)
   Data: etymology.json / confusables.json in the same folder (loaded via fetch,
   or pre-injected as window.VOCAB_ELEMENTS = {etymology:{}, confusables:[]}).
   Existing design is untouched: this file only appends one <section> node.
   INTEGRATED version (2026-12-24): UI labels in all 10 languages; language
   follows localStorage 'vocab-lang' then <html lang> (full code, zht-aware);
   the section rebuilds if the language changes while a detail is open.
   Etymology body stays the cited English Wiktionary text (source shown);
   contrast text is held in ja/en in the data (ja for ja UI, en otherwise) —
   both per the lane's INTEGRATION.md data design. */
(function () {
  'use strict';
  var MEMO_KEY = 'vocab-mymemo-v1'; /* { "<sid>|<group>": {text, updated} } — separate from vocab-known / vocab-quiz / vocab-lang / vocab-learn */
  var L = {
    ja: { etym: '語源の物語', conf: '似た単語との使い分け', memo: '自分の例文メモ', memoPh: 'この単語を使った自分の例文を書く…', save: '保存', saved: '保存しました', source: '出典', partner: '相手の単語' },
    en: { etym: 'Etymology story', conf: 'Word to watch: usage contrast', memo: 'My example memo', memoPh: 'Write your own example sentence with this word…', save: 'Save', saved: 'Saved', source: 'Source', partner: 'Paired word' },
    ko: { etym: '어원 이야기', conf: '비슷한 단어와의 구별', memo: '나만의 예문 메모', memoPh: '이 단어를 사용한 나만의 예문을 쓰기…', save: '저장', saved: '저장했습니다', source: '출처', partner: '짝 단어' },
    es: { etym: 'Historia etimológica', conf: 'Palabra a vigilar: contraste de uso', memo: 'Mi memo de ejemplo', memoPh: 'Escribe tu propia frase de ejemplo con esta palabra…', save: 'Guardar', saved: 'Guardado', source: 'Fuente', partner: 'Palabra emparejada' },
    fr: { etym: 'Histoire étymologique', conf: "Mot à surveiller : contraste d'usage", memo: "Mon mémo d'exemple", memoPh: 'Écrivez votre propre phrase d\'exemple avec ce mot…', save: 'Enregistrer', saved: 'Enregistré', source: 'Source', partner: 'Mot associé' },
    zh: { etym: '词源故事', conf: '易混词：用法对比', memo: '我的例句备忘', memoPh: '写一句你自己用这个词造的例句…', save: '保存', saved: '已保存', source: '来源', partner: '配对词' },
    zht: { etym: '詞源故事', conf: '易混詞：用法對比', memo: '我的例句備忘', memoPh: '寫一句你自己用這個詞造的例句…', save: '儲存', saved: '已儲存', source: '來源', partner: '配對詞' },
    pt: { etym: 'História etimológica', conf: 'Palavra a observar: contraste de uso', memo: 'Meu memorando de exemplo', memoPh: 'Escreva sua própria frase de exemplo com esta palavra…', save: 'Salvar', saved: 'Salvo', source: 'Fonte', partner: 'Palavra pareada' },
    de: { etym: 'Etymologie-Geschichte', conf: 'Achtung, Verwechslungsgefahr: Gebrauchsunterschied', memo: 'Meine Beispielnotiz', memoPh: 'Schreibe deinen eigenen Beispielsatz mit diesem Wort…', save: 'Speichern', saved: 'Gespeichert', source: 'Quelle', partner: 'Partnerwort' },
    it: { etym: 'Storia etimologica', conf: "Parola da attenzione: contrasto d'uso", memo: 'Il mio promemoria di esempio', memoPh: 'Scrivi la tua frase di esempio con questa parola…', save: 'Salva', saved: 'Salvato', source: 'Fonte', partner: 'Parola abbinata' }
  };
  function lang() {
    var l = null;
    try { l = localStorage.getItem('vocab-lang'); } catch (e) {}
    if (!l) l = document.documentElement.getAttribute('lang') || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function loadMemo() { try { return JSON.parse(localStorage.getItem(MEMO_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveMemo(key, text) {
    var all = loadMemo();
    if (text) all[key] = { text: text, updated: new Date().toISOString() }; else delete all[key];
    try { localStorage.setItem(MEMO_KEY, JSON.stringify(all)); } catch (e) {}
  }
  function etymologyHTML(key, data, lg) {
    var d = data && data.etymology && data.etymology[key]; if (!d) return '';
    var t = L[lg];
    return '<div class="vx-block"><h4 class="vx-h">' + esc(t.etym) + '</h4>' +
      '<p class="vx-story">' + esc(d.story_en) + '</p>' +
      '<p class="vx-src">' + esc(t.source) + ': <a href="' + esc(d.source.url) + '" target="_blank" rel="noopener">' +
      esc(d.source.name) + ' — ' + esc(d.source.page) + '</a> (' + esc(d.source.license) + ')</p></div>';
  }
  function confusableHTML(key, data, lg) {
    var t = L[lg]; var list = (data && data.confusables) || []; var out = '';
    list.forEach(function (p) {
      var ka = p.a.sid + '|' + p.a.group, kb = p.b.sid + '|' + p.b.group, other = null;
      if (ka === key) other = p.b; else if (kb === key) other = p.a; else return;
      out += '<div class="vx-block"><h4 class="vx-h">' + esc(t.conf) + '</h4>' +
        '<p class="vx-partner">' + esc(t.partner) + ': ' + esc(other.name_en) + (other.name_ja ? '（' + esc(other.name_ja) + '）' : '') + '</p>' +
        '<p class="vx-story">' + esc(p.contrast[lg] || p.contrast.en) + '</p>' +
        '<p class="vx-src">' + esc(t.source) + ': ' + esc(p.source.name) + '</p></div>';
    });
    return out;
  }
  function memoHTML(key, lg) {
    var t = L[lg]; var cur = (loadMemo()[key] || {}).text || '';
    return '<div class="vx-block"><h4 class="vx-h">' + esc(t.memo) + '</h4>' +
      '<textarea class="vx-memo" data-vx-memo="' + esc(key) + '" rows="2" placeholder="' + esc(t.memoPh) + '">' + esc(cur) + '</textarea>' +
      '<button type="button" class="vx-save" data-vx-save="' + esc(key) + '">' + esc(t.save) + '</button>' +
      '<span class="vx-saved" hidden>' + esc(t.saved) + '</span></div>';
  }
  function sectionHTML(key, data, lg) {
    var inner = etymologyHTML(key, data, lg) + confusableHTML(key, data, lg) + memoHTML(key, lg);
    return '<section class="vx-elements" data-vx-key="' + esc(key) + '">' + inner + '</section>';
  }
  function bindMemo(root) {
    if (root.__vxMemoBound) return;
    root.__vxMemoBound = true;
    root.addEventListener('click', function (ev) {
      var btn = ev.target.closest && ev.target.closest('[data-vx-save]'); if (!btn) return;
      var key = btn.getAttribute('data-vx-save');
      var ta = root.querySelector('textarea[data-vx-memo="' + key + '"]');
      if (ta) { saveMemo(key, ta.value.trim()); var s = btn.parentNode.querySelector('.vx-saved'); if (s) { s.hidden = false; setTimeout(function () { s.hidden = true; }, 1600); } }
    });
  }
  function attach(container, key, data) {
    if (!container) return;
    var existing = container.querySelector('.vx-elements');
    if (existing) {
      if (existing.getAttribute('data-vx-key') === key && existing.getAttribute('data-vx-lang') === lang()) return;
      existing.remove();
    }
    var lg = lang();
    var wrap = document.createElement('div');
    wrap.innerHTML = sectionHTML(key, data, lg);
    var sec = wrap.firstChild;
    sec.setAttribute('data-vx-lang', lg);
    container.appendChild(sec);
    bindMemo(container);
  }
  var api = { sectionHTML: sectionHTML, etymologyHTML: etymologyHTML, confusableHTML: confusableHTML, memoHTML: memoHTML, attach: attach, MEMO_KEY: MEMO_KEY };
  if (typeof window !== 'undefined') window.VocabElementsAddon = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  /* Auto mode: fetch the two JSON files sitting next to this script, then watch
     for a detail view carrying data-vocab-sid / data-vocab-group attributes. */
  var data = window.VOCAB_ELEMENTS || null;
  function ready() {
    if (data) return Promise.resolve(data);
    return Promise.all([
      fetch('etymology.json').then(function (r) { return r.json(); }).catch(function () { return {}; }),
      fetch('confusables.json').then(function (r) { return r.json(); }).catch(function () { return []; })
    ]).then(function (v) { data = { etymology: v[0], confusables: v[1] }; return data; });
  }
  function scan() {
    var el = document.querySelector('[data-vocab-sid]');
    if (!el) return;
    var key = el.getAttribute('data-vocab-sid') + '|' + (el.getAttribute('data-vocab-group') || '');
    ready().then(function (d) { attach(el, key, d); });
  }
  new MutationObserver(function () { scan(); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
  /* Language changed while a detail is open: rebuild the section in the new
     language (attach() itself decides whether anything changed). */
  var lastLang = lang();
  setInterval(function () {
    var now = lang();
    if (now !== lastLang) { lastLang = now; scan(); }
  }, 900);
})();

/* universe-deeplink receiver (2026-12-24): ?card=<room>:<sid>[#n] opens that
   word's detail. Resolves the entry in VOCAB_DATA, then uses the room's own
   search + tile (genre-section route as fallback). */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var hi = id.indexOf('#'), base = hi >= 0 ? id.slice(0, hi) : id;
  var nth = hi >= 0 ? (parseInt(id.slice(hi + 1), 10) || 1) : 1;
  var ci = base.indexOf(':');
  if (ci < 0) return;
  var r = base.slice(0, ci), sid = base.slice(ci + 1);
  var n = 0, stage = 0, t = setInterval(function () {
    n++;
    try {
      var D = window.VOCAB_DATA;
      if (!D) { if (n > 40) clearInterval(t); return; }
      var matches = D.filter(function (e) { return e.r === r && e.sid === sid; });
      var e = matches[nth - 1] || matches[0];
      if (!e) { clearInterval(t); return; }
      var tile = document.querySelector('[data-vid="' + e.vid + '"]');
      if (tile) { clearInterval(t); tile.click(); return; }
      if (stage === 0) {
        stage = 1;
        var inp = document.getElementById('search');
        if (inp) {
          inp.value = (e.n && (e.n.ja || e.n.en)) || sid;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } else if (stage === 1 && n > 8) {
        stage = 2;
        var head = document.querySelector('#sec-' + e.g + ' .sec-head');
        if (head) head.click();
      } else if (stage === 2) {
        var sec = document.getElementById('sec-' + e.g);
        var more = sec ? sec.querySelector('.morebtn') : null;
        if (more && !more.hidden) more.click();
      }
    } catch (err) {}
    if (n > 50) clearInterval(t);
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
  var ROOM = 'VOCAB';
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
