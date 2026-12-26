/* HANDS elements addon — separate file, does not modify the existing page.
   Adds: (1) conversation examples (assemblies of dictionary entries, linked),
   (2) a fingerspelling practice mode (question -> reveal -> next),
   (3) similar-sign groups with the entries' own place/move texts side by side.
   INTEGRATED version (2026-12-24): UI labels in all 10 languages (registered
   into window.__STUDIO_DICT__ as hxEl* keys); language follows
   window.__studioLang() / localStorage 'studio-lang'; sign texts stay the
   canonical [EN, JA] pairs (index 1 for ja, index 0 otherwise — the canonical
   data carries no other languages). Auto-inserts the conversation and
   similar-sign sections into #view-dict and the practice into #view-finger,
   wires the practice to the host hand model (handSVG) via onQuestion, and
   bridges entry links to the host's own jump behaviour (clear search ->
   all-category chip -> __dictOpenCat -> #grid svg.sg-fig[data-en] card). */
(function () {
  "use strict";
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var L = {
    conv: { ja: "会話例文（辞書エントリの組み立て）", en: "Conversation examples (assembled from dictionary entries)", ko: "대화 예문(사전 항목 조합)", es: "Ejemplos de conversación (ensamblados con entradas del diccionario)", fr: "Exemples de conversation (assemblés à partir des entrées du dictionnaire)", zh: "对话例句（由词典条目组合）", zht: "對話例句（由詞典條目組合）", pt: "Exemplos de conversa (montados com verbetes do dicionário)", de: "Gesprächsbeispiele (aus Wörterbucheinträgen zusammengesetzt)", it: "Esempi di conversazione (assemblati dalle voci del dizionario)" },
    convNote: { ja: "各ターンは辞書エントリの組み立てです。新しい手話文法は主張していません。", en: "Each turn is an assembly of dictionary entries; no new sign-language grammar is asserted.", ko: "각 턴은 사전 항목의 조합입니다. 새로운 수화 문법을 주장하지 않습니다.", es: "Cada turno es un ensamblaje de entradas del diccionario; no se afirma ninguna gramática nueva de lengua de señas.", fr: "Chaque tour est un assemblage d'entrées du dictionnaire ; aucune nouvelle grammaire de la langue des signes n'est affirmée.", zh: "每个回合都是词典条目的组合；不主张任何新的手语语法。", zht: "每個回合都是詞典條目的組合；不主張任何新的手語文法。", pt: "Cada turno é uma montagem de verbetes do dicionário; nenhuma nova gramática de língua de sinais é afirmada.", de: "Jede Äußerung ist eine Zusammensetzung von Wörterbucheinträgen; es wird keine neue Gebärdensprachgrammatik behauptet.", it: "Ogni turno è un assemblaggio di voci del dizionario; non si afferma alcuna nuova grammatica della lingua dei segni." },
    practice: { ja: "指文字練習", en: "Fingerspelling practice", ko: "지문자 연습", es: "Práctica de alfabeto manual", fr: "Pratique de l'alphabet manuel", zh: "手指字母练习", zht: "手指字母練習", pt: "Prática do alfabeto manual", de: "Fingeralphabet-Übung", it: "Esercizi di alfabeto manuale" },
    show: { ja: "形を見る", en: "Show the shape", ko: "모양 보기", es: "Ver la forma", fr: "Voir la forme", zh: "查看形状", zht: "查看形狀", pt: "Ver a forma", de: "Form ansehen", it: "Mostra la forma" },
    next: { ja: "次の文字", en: "Next letter", ko: "다음 문자", es: "Letra siguiente", fr: "Lettre suivante", zh: "下一个字母", zht: "下一個字母", pt: "Próxima letra", de: "Nächster Buchstabe", it: "Lettera successiva" },
    similar: { ja: "似た形の見分け方", en: "Telling similar signs apart", ko: "비슷한 모양 구별하기", es: "Distinguir señas parecidas", fr: "Distinguer les signes semblables", zh: "区分相似的手势", zht: "區分相似的手勢", pt: "Distinguir sinais parecidos", de: "Ähnliche Zeichen unterscheiden", it: "Distinguere i segni simili" },
    turns: { ja: "ターン", en: "turns", ko: "턴", es: "turnos", fr: "échanges", zh: "回合", zht: "回合", pt: "turnos", de: "Äußerungen", it: "scambi" },
    signs: { ja: "件", en: "signs", ko: "개", es: "señas", fr: "signes", zh: "个", zht: "個", pt: "sinais", de: "Zeichen", it: "segni" },
    hand: { ja: "手の形", en: "Handshape", ko: "손 모양", es: "Forma de la mano", fr: "Configuration de la main", zh: "手形", zht: "手形", pt: "Forma da mão", de: "Handform", it: "Forma della mano" },
    place: { ja: "位置", en: "Place", ko: "위치", es: "Lugar", fr: "Emplacement", zh: "位置", zht: "位置", pt: "Local", de: "Ort", it: "Posizione" },
    move: { ja: "動き", en: "Movement", ko: "움직임", es: "Movimiento", fr: "Mouvement", zh: "动作", zht: "動作", pt: "Movimento", de: "Bewegung", it: "Movimento" }
  };
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === 'function') l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L.conv[l]) return l;
    var two = l.slice(0, 2);
    return L.conv[two] ? two : 'en';
  }
  function li() { return lang() === "ja" ? 1 : 0; } /* canonical pairs are [EN, JA] */
  function t(k) { return L[k][lang()] || L[k].en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function entryLink(idx, label) {
    return '<a href="#sign-' + idx + '" data-sign-index="' + idx + '" class="hx-entry-link">' + esc(label) + "</a>";
  }
  /* Canonical dictionary figure for one entry, drawn by the host page's
     own figureSVG (same bytes as the dictionary cards; never redrawn
     here). Returns "" when the entry or its figure is unavailable, so
     callers fall back to the plain text link. */
  function figOf(s) {
    if (!s || !s.fig || typeof window.figureSVG !== "function") return "";
    try { return window.figureSVG(s) || ""; } catch (e) { return ""; }
  }
  function figCell(idx, signs) {
    var s = signs[idx];
    if (!s) return "";
    var link = entryLink(idx, s.en + "（" + s.ja + "）");
    var fig = figOf(s);
    if (!fig) return link;
    return '<div class="hx-figcell" data-sign-index="' + idx + '"><div class="hx-fig">' + fig + '</div><div class="hx-figcap">' + link + "</div></div>";
  }
  /* Folded-index grammar (VOCAB wordbook standard): the top level is a
     list of folded rows — name + count + chevron — and opening a row
     shows the unit's full content in place. Nothing is removed. */
  function countLabel(n, key) {
    return lang() === "ja" ? n + t(key) : n + " " + t(key);
  }
  function foldRow(name, countText, bodyHtml) {
    return '<button type="button" class="hx-fold-head" aria-expanded="false">' +
      '<span class="hx-fold-name">' + esc(name) + "</span>" +
      '<span class="hx-fold-count">' + esc(countText) + "</span>" +
      '<span class="hx-fold-chev" aria-hidden="true"></span></button>' +
      '<div class="hx-fold-body" hidden>' + bodyHtml + "</div>";
  }
  function renderConversations(data, signs) {
    var turns = (data.dialogues || []).map(function (d) {
      var rows = d.turns.map(function (turn, ti) {
        var parts = turn.entryIndices.map(function (idx) { return figCell(idx, signs); }).filter(Boolean);
        var hasFig = parts.some(function (p) { return p.indexOf("hx-figcell") !== -1; });
        var inner = hasFig
          ? '<div class="hx-figs">' + parts.join('<div class="hx-arrow" aria-hidden="true">→</div>') + "</div>"
          : parts.join(" → ");
        return '<div class="hx-turn"><span class="hx-speaker">' + (ti % 2 === 0 ? "A" : "B") + "</span> " + inner + "</div>";
      }).join("");
      var scene = lang() === "ja" ? d.sceneJa : d.sceneEn;
      return '<div class="hx-dialogue hx-fold">' + foldRow(scene, countLabel(d.turns.length, "turns"), rows) + "</div>";
    }).join("");
    return '<section class="hx-addon hx-conv"><h4>' + esc(t("conv")) + '</h4><p class="hx-note">' + esc(t("convNote")) + "</p>" + turns + "</section>";
  }
  /* Fingerspelling practice state machine: question -> reveal -> next.
     Uses the canonical ALPHA finger-configuration {f, th, spread}; the host page
     renders the hand with its existing hand model via the onQuestion hook. */
  function createPractice(alpha, hooks) {
    var order = alpha.map(function (_, i) { return i; }), pos = 0, revealed = false;
    function current() { return alpha[order[pos % order.length]]; }
    function view() {
      var cur = current();
      if (hooks && hooks.onQuestion) hooks.onQuestion(cur, revealed);
      return { letter: revealed ? cur[0] : "?", description: revealed ? cur[2 + li()] : "", revealed: revealed };
    }
    return {
      view: view,
      reveal: function () { revealed = true; return view(); },
      next: function () { pos += 1; revealed = false; return view(); },
      shuffle: function (rng) { var r = rng || Math.random; for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var tmp = order[i]; order[i] = order[j]; order[j] = tmp; } pos = 0; revealed = false; return view(); }
    };
  }
  function renderPractice() {
    return '<section class="hx-addon hx-practice"><h4>' + esc(t("practice")) + '</h4>' +
      '<div class="hx-stage" data-hx-stage></div>' +
      '<div class="hx-letter" data-hx-letter>?</div><p class="hx-desc" data-hx-desc></p>' +
      '<button type="button" data-hx-reveal>' + esc(t("show")) + '</button> ' +
      '<button type="button" data-hx-next>' + esc(t("next")) + "</button></section>";
  }
  function renderSimilar(data, signs) {
    signs = signs || window.SIGNS || [];
    var groups = (data.groups || []).map(function (g) {
      var rows = g.members.map(function (m) {
        var fig = figOf(signs[m.index]);
        var figHtml = fig ? '<div class="hx-simfig" data-sign-index="' + m.index + '">' + fig + "</div>" : "";
        return "<tr><th>" + figHtml + entryLink(m.index, m.en + "（" + m.ja + "）") + "</th><td>" + esc(m.place[li()]) + "</td><td>" + esc(m.move[li()]) + "</td></tr>";
      }).join("");
      var table = '<table class="hx-table"><thead><tr><th></th><th>' + esc(t("place")) + "</th><th>" + esc(t("move")) + "</th></tr></thead><tbody>" + rows + "</tbody></table>";
      return '<div class="hx-group hx-fold">' + foldRow(t("hand") + ": " + g.sharedHandshapeEn, countLabel(g.members.length, "signs"), table) + "</div>";
    }).join("");
    return '<section class="hx-addon"><h4>' + esc(t("similar")) + "</h4>" + groups + "</section>";
  }
  window.HandsElementsAddon = { renderConversations: renderConversations, renderSimilar: renderSimilar, renderPractice: renderPractice, createPractice: createPractice };

  try {
    var D = window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    LANGS.forEach(function (lg) {
      var d = D[lg] = D[lg] || {};
      Object.keys(L).forEach(function (k) { d['hxEl' + k.charAt(0).toUpperCase() + k.slice(1)] = L[k][lg]; });
    });
  } catch (e) {}

  /* ---- auto-integration ---- */
  var BASE = './';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, ''); } catch (e) {}
  var DATA = null, builtKey = null, practice = null;

  function bridgeJump(idx) {
    var signs = window.SIGNS || [];
    var s = signs[idx];
    if (!s) return;
    if (typeof window.showView === 'function') window.showView('dict');
    var searchEl = document.getElementById('search');
    if (searchEl && searchEl.value) { searchEl.value = ''; searchEl.dispatchEvent(new Event('input', { bubbles: true })); }
    var chipsEl = document.getElementById('chips');
    if (chipsEl) { var allChip = chipsEl.querySelector('.chip'); if (allChip && !allChip.classList.contains('on')) allChip.click(); }
    if (typeof window.__dictOpenCat === 'function') window.__dictOpenCat(s.cat);
    setTimeout(function () {
      var svg = document.querySelector('#grid svg.sg-fig[data-en="' + (window.CSS && CSS.escape ? CSS.escape(s.en) : s.en) + '"]');
      var card = svg ? svg.closest('.sign') : null;
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('ts-hit');
        setTimeout(function () { card.classList.remove('ts-hit'); }, 2600);
      }
    }, 80);
  }

  function wirePractice(box) {
    var alpha = (typeof window.ALPHA !== 'undefined' && window.ALPHA) || (DATA.finger && DATA.finger.alpha) || null;
    if (!alpha || !box) return;
    var stage = box.querySelector('[data-hx-stage]');
    var letterEl = box.querySelector('[data-hx-letter]');
    var descEl = box.querySelector('[data-hx-desc]');
    practice = createPractice(alpha, {
      onQuestion: function (cur) {
        if (stage && typeof window.handSVG === 'function') {
          try { stage.innerHTML = window.handSVG(cur[1]); } catch (e) { stage.innerHTML = ''; }
        }
      }
    });
    function apply(v) { if (letterEl) letterEl.textContent = v.letter; if (descEl) descEl.textContent = v.description; }
    var rv = box.querySelector('[data-hx-reveal]');
    var nx = box.querySelector('[data-hx-next]');
    if (rv) rv.addEventListener('click', function () { apply(practice.reveal()); });
    if (nx) nx.addEventListener('click', function () { apply(practice.next()); });
    apply(practice.view());
  }

  function build() {
    if (!DATA) return;
    var key = lang();
    if (key === builtKey) return;
    builtKey = key;
    document.querySelectorAll('.hx-addon').forEach(function (x) { x.remove(); });
    var signs = window.SIGNS || [];
    var dict = document.getElementById('view-dict');
    if (dict && DATA.conv && DATA.similar) {
      var holder = document.createElement('div');
      holder.innerHTML = renderConversations(DATA.conv, signs) + renderSimilar(DATA.similar, signs);
      var foot = dict.querySelector('footer');
      while (holder.firstChild) dict.insertBefore(holder.firstChild, foot || null);
    }
    var finger = document.getElementById('view-finger');
    if (finger) {
      var h2 = document.createElement('div');
      h2.innerHTML = renderPractice();
      var ffoot = finger.querySelector('footer');
      var sec = h2.firstChild;
      if (sec) { finger.insertBefore(sec, ffoot || null); wirePractice(sec); }
    }
  }

  function boot() {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[data-sign-index]') : null;
      if (a) { e.preventDefault(); bridgeJump(parseInt(a.getAttribute('data-sign-index'), 10)); }
    });
    /* Tap a conversation / similar-sign figure to replay it from the
       start: flag the figure's host cell; the host page's sign-motion
       loop consumes data-restart (the same mechanism as the dictionary
       cards' playback controls). */
    document.addEventListener('click', function (e) {
      var f = e.target && e.target.closest ? e.target.closest('.hx-fig, .hx-simfig') : null;
      if (!f) return;
      var host = f.closest ? (f.closest('.hx-figcell') || f.closest('.hx-simfig')) : null;
      if (host) host.setAttribute('data-restart', '1');
    });
    /* Folded rows (conversations / similar-sign groups): the head button
       toggles its body in place. Delegated, so it survives rebuilds on
       language change. */
    document.addEventListener('click', function (e) {
      var head = e.target && e.target.closest ? e.target.closest('.hx-fold-head') : null;
      if (!head) return;
      var body = head.nextElementSibling;
      if (!body || !body.classList.contains('hx-fold-body')) return;
      var open = head.getAttribute('aria-expanded') === 'true';
      head.setAttribute('aria-expanded', open ? 'false' : 'true');
      body.hidden = open;
    });
    document.addEventListener('studio-lang-change', function () { builtKey = null; setTimeout(build, 60); });
    setInterval(function () { if (builtKey !== null && lang() !== builtKey) { builtKey = null; build(); } }, 900);
    Promise.all(['data-conversations.json', 'data-similar-signs.json', 'data-fingerspelling.json'].map(function (u) {
      return fetch(BASE + u).then(function (r) { return r.json(); }).catch(function () { return null; });
    })).then(function (d) {
      DATA = { conv: d[0], similar: d[1], finger: d[2] };
      build();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* universe-deeplink receiver (2026-12-24): ?card=<sign slug> reveals that sign
   in the dictionary. Mirrors the room's own jumpToSign flow. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  function slugOf(s, i) {
    return (String(s.en || ('sign-' + i)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || ('sign-' + i);
  }
  var n = 0, t = setInterval(function () {
    n++;
    try {
      var S = window.SIGNS;
      if (S && S.length) {
        var used = {}, found = -1;
        for (var i = 0; i < S.length; i++) {
          var sid = slugOf(S[i], i);
          if (used[sid]) sid = sid + '-' + i;
          used[sid] = 1;
          if (sid === id) { found = i; break; }
        }
        if (found < 0) { clearInterval(t); return; }
        clearInterval(t);
        var s = S[found];
        var tab = document.querySelector('.tab[data-view="dict"]');
        if (tab) tab.click();
        var chip = document.querySelector('.chip');
        if (chip) chip.click();
        if (typeof window.__dictOpenCat === 'function') window.__dictOpenCat(s.cat);
        setTimeout(function () {
          var svg = document.querySelector('#grid svg.sg-fig[data-en="' + s.en + '"]');
          var card = svg ? svg.closest('.sign') : null;
          if (card) {
            card.scrollIntoView({ block: 'center' });
            card.classList.add('ts-hit');
            setTimeout(function () { card.classList.remove('ts-hit'); }, 2600);
          }
        }, 250);
        return;
      }
    } catch (e) {}
    if (n > 30) clearInterval(t);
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
  var ROOM = 'HANDS';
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
