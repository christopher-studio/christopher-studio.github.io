/* ART — Styles axis: "what they paint" (additive module; does not modify app.js/data.js)
   J-1 (2026-12-30, retro-wiring): applies the subject-migration axis learned
   in the #3484 art-history study (reel-check-dfrxk9z) to this room's style
   cards. The five movements line up as a migration of WHAT is painted:
   light -> emotion -> form -> dreams -> the everyday. Information layer
   only; the room's layout skeleton is untouched.
   Language rule follows the room convention (collections.js): body text is
   ja/en, other languages fall back to en; work titles come from ART_DATA. */
(function () {
  'use strict';

  var AXIS = [
    {
      axis: { ja: '光', en: 'Light' },
      style: { ja: '印象派', en: 'Impressionism' },
      verb: { ja: '光を描く', en: 'Paints light' },
      note: {
        ja: '色を混ぜずに並べ、目の中で光を混ぜる。描くのは物そのものではなく、物に当たる光。',
        en: 'Colours are laid side by side, unmixed, so the light mixes in the eye. The subject is not the thing itself but the light falling on it.'
      },
      keys: ['impression-sunrise', 'bar-folies', 'water-lilies']
    },
    {
      axis: { ja: '感情', en: 'Emotion' },
      style: { ja: '表現主義', en: 'Expressionism' },
      verb: { ja: '感情を描く', en: 'Paints emotion' },
      note: {
        ja: '見えた姿ではなく、内側で感じたものを描く。色と形は感情のために歪む。',
        en: 'It paints not how things look but how they feel from inside; colour and shape bend for the emotion.'
      },
      keys: ['the-scream']
    },
    {
      axis: { ja: '形式', en: 'Form' },
      style: { ja: 'キュビスム', en: 'Cubism' },
      verb: { ja: '形を描く — 壊して、組み直す', en: 'Paints form — breaks it apart and rebuilds it' },
      note: {
        ja: '対象を幾何学の部品に分解し、複数の視点から組み直す。この室の作例は未来派の彫刻で、運動する形を追ったもの。',
        en: 'The subject is taken apart into geometric pieces and rebuilt from several viewpoints at once. The work held here is a Futurist sculpture chasing form in motion.'
      },
      keys: ['unique-forms']
    },
    {
      axis: { ja: '夢', en: 'Dreams' },
      style: { ja: 'シュルレアリスム', en: 'Surrealism' },
      verb: { ja: '夢を描く', en: 'Paints dreams' },
      note: {
        ja: '意識の下にある夢と無意識を描く。ありえない組み合わせを、写実の筆で。',
        en: 'It paints dreams and the unconscious beneath awareness — impossible combinations rendered with a realist\u2019s brush.'
      },
      keys: []
    },
    {
      axis: { ja: '日常', en: 'The everyday' },
      style: { ja: 'ポップアート', en: 'Pop Art' },
      verb: { ja: '日常を描く', en: 'Paints the everyday' },
      note: {
        ja: 'スーパーの棚にある大量生産品そのものが題材になる。描く対象はついに日常へ降りてきた。',
        en: 'Mass-produced goods straight off the supermarket shelf become the subject. What gets painted has finally come down to the everyday.'
      },
      keys: ['campbells-soup']
    }
  ];

  var L10 = {
    heading: { ja: '様式 — 何を描くか', en: 'Styles — what they paint' },
    intro: {
      ja: '様式は、時代の名前である前に「何を描くか」の選択だ。美術史の5様式は、描く対象が 光 → 感情 → 形式 → 夢 → 日常 へ移っていく流れとして並べられる。',
      en: 'A style is, before it is the name of an era, a choice of what to paint. Five movements of art history line up as a migration of the subject: light \u2192 emotion \u2192 form \u2192 dreams \u2192 the everyday.'
    },
    empty: {
      ja: 'この室には、まだこの様式の収蔵作品がありません。',
      en: 'This room does not hold a work in this style yet.'
    }
  };

  function lang() {
    try { if (window.ART_getLang) return window.ART_getLang(); } catch (e) { }
    return 'ja';
  }
  function t(obj) {
    var L = lang();
    if (L === 'ja') return obj.ja || obj.en;
    return obj.en || obj.ja;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function workByKey(key) {
    var works = (window.ART_DATA && window.ART_DATA.works) || [];
    for (var i = 0; i < works.length; i++) if (works[i].key === key) return works[i];
    return null;
  }
  function workTitle(w) {
    var L = lang();
    return (w.title && (w.title[L] || w.title.en || w.title.ja)) || w.key;
  }

  var CSS = [
    '.styles-sec{margin:44px 0 0}',
    '.styles-sub{color:var(--cream-dim);font-size:13.5px;line-height:1.7;margin:8px 2px 0;max-width:720px}',
    '.styles-flow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:16px 2px 0;font-family:var(--serif)}',
    '.styles-flow .sf-word{font-size:17px;color:var(--cream);border:1px solid var(--line,#b9ae97);border-radius:999px;padding:4px 14px}',
    '.styles-flow .sf-arrow{color:#c19a3d;font-size:14px}',
    '.styles-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;margin-top:18px}',
    '.style-card{border:1px solid var(--line,#b9ae97);border-radius:10px;padding:16px 16px 14px;background:rgba(255,252,244,.35)}',
    '.style-card .sc-axis{font-family:var(--serif);font-size:30px;line-height:1.15;color:var(--ink,#2b2118)}',
    '.style-card .sc-style{font-size:13px;letter-spacing:.08em;color:#8a6d1f;margin-top:2px}',
    '.style-card .sc-verb{font-size:15.5px;font-weight:700;color:#a33b2e;margin-top:10px;line-height:1.5}',
    '.style-card .sc-note{font-size:13px;line-height:1.7;color:var(--ink-soft,#5c5142);margin-top:8px}',
    '.style-card .sc-works{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}',
    '.style-card .sc-work{border:1px solid var(--line,#b9ae97);border-radius:8px;background:none;padding:0;cursor:pointer;overflow:hidden;width:64px;text-align:center}',
    '.style-card .sc-work img{width:64px;height:48px;object-fit:cover;display:block}',
    '.style-card .sc-work span{display:block;font-size:9.5px;line-height:1.35;padding:3px 2px;color:var(--ink-soft,#5c5142)}',
    '.style-card .sc-empty{font-size:12px;color:var(--cream-dim);margin-top:12px}'
  ].join('\n');

  function build() {
    var sec = document.getElementById('stylesSec');
    if (!sec) return;
    var flow = AXIS.map(function (e) { return '<span class="sf-word">' + esc(t(e.axis)) + '</span>'; })
      .join('<span class="sf-arrow">\u2192</span>');
    var cards = AXIS.map(function (e) {
      var works = e.keys.map(function (k) {
        var w = workByKey(k);
        if (!w) return '';
        return '<button type="button" class="sc-work" data-key="' + esc(k) + '">' +
          '<img src="' + esc(w.img || '') + '" alt="" loading="lazy">' +
          '<span>' + esc(workTitle(w)) + '</span></button>';
      }).join('');
      var worksHtml = works
        ? '<div class="sc-works">' + works + '</div>'
        : '<p class="sc-empty">' + esc(t(L10.empty)) + '</p>';
      return '<article class="style-card">' +
        '<div class="sc-axis">' + esc(t(e.axis)) + '</div>' +
        '<div class="sc-style">' + esc(t(e.style)) + '</div>' +
        '<div class="sc-verb">' + esc(t(e.verb)) + '</div>' +
        '<p class="sc-note">' + esc(t(e.note)) + '</p>' +
        worksHtml +
        '</article>';
    }).join('');
    sec.innerHTML =
      '<div class="sec-head"><h2>' + esc(t(L10.heading)) + '</h2></div>' +
      '<p class="styles-sub">' + esc(t(L10.intro)) + '</p>' +
      '<div class="styles-flow" aria-hidden="true">' + flow + '</div>' +
      '<div class="styles-grid">' + cards + '</div>';
    var btns = sec.querySelectorAll('.sc-work');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var key = this.getAttribute('data-key');
        if (key && window.ART_openDetail) window.ART_openDetail(key);
      });
    }
  }

  function init() {
    var sec = document.getElementById('stylesSec');
    if (!sec) return;
    if (!document.getElementById('stylesAxisStyle')) {
      var st = document.createElement('style');
      st.id = 'stylesAxisStyle';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { setTimeout(build, 30); });
    // follow the study tab: this section belongs to the collection view
    var bS = document.getElementById('artTabStudy'), bM = document.getElementById('artTabMain');
    if (bS) bS.addEventListener('click', function () { sec.style.display = 'none'; });
    if (bM) bM.addEventListener('click', function () { sec.style.display = ''; });
    build();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
