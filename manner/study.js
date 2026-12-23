/* ===== MANNER study adapter ===== */
window.STUDY_ADAPTER = {
  room: 'manner', prefix: 'manner',
  lang: function(){ try { return LANG; } catch (e) { return 'ja'; } },
  cats: function(){
    var D = window.MANNER_DATA || { rules: [] }, out = [], seen = {};
    D.rules.forEach(function(r){
      if (seen[r.scene]) return; seen[r.scene] = 1;
      var nm = '';
      try { nm = L(r, 'sceneName'); } catch (e) {}
      out.push({ k: 'sc' + r.scene, label: nm || ('Scene ' + r.scene) });
    });
    out.sort(function(a, b){ return parseInt(a.k.slice(2), 10) - parseInt(b.k.slice(2), 10); });
    return out;
  },
  items: function(){
    var D = window.MANNER_DATA || { rules: [] }, out = [];
    D.rules.forEach(function(r){
      out.push({ id: r.id, cat: 'sc' + r.scene, _scene: r.scene,
        name: function(){ try { return L(r, 'title'); } catch (e) { return r.title || r.id; } },
        textA: function(){ try { return L(r, 'conclusion'); } catch (e) { return r.conclusion || ''; } },
        textB: function(){ try { return L(r, 'sceneName'); } catch (e) { return r.sceneName || ''; } } });
    });
    return out;
  },
  dirs: [
    { id: 'm2c', q: 'name', a: 'textA', label: {ja:'作法 → その内容',en:'Manner → its rule',ko:'매너 → 내용',es:'Modales → su regla',fr:'Manière → sa règle',zh:'礼仪 → 内容',zht:'禮儀 → 內容',pt:'Maneira → sua regra',de:'Manier → ihre Regel',it:'Maniera → la sua regola'} },
    { id: 'c2s', q: 'textA', a: 'textB', label: {ja:'内容 → 場面',en:'Rule → its scene',ko:'내용 → 장면',es:'Regla → su escena',fr:'Règle → sa scène',zh:'内容 → 场景',zht:'內容 → 場景',pt:'Regra → sua cena',de:'Regel → ihre Szene',it:'Regola → la sua scena'} }
  ],
  qHint: function(item, dir){ return dir.id === 'm2c' ? item.textB() : null; },
  openItem: function(item){
    try {
      curTab = 'scenes'; sceneFilter = item._scene; subFilter = '';
      render();
      setTimeout(function(){
        var d = document.querySelector('details.rule[data-rid="' + item.id + '"]');
        if (d){ d.open = true; d.scrollIntoView({ block: 'center' }); }
      }, 90);
    } catch (e) {}
  },
  mount: function(api){
    try {
      var dict = window.__STUDIO_DICT__;
      if (dict && !dict.t_study) dict.t_study = {ja:'学ぶ',en:'Study',ko:'학습',es:'Estudiar',fr:'Étudier',zh:'学习',zht:'學習',pt:'Estudar',de:'Lernen',it:'Studia'};
    } catch (e) {}
    try {
      if (typeof VIEWS !== 'undefined' && !VIEWS.study){
        VIEWS.study = function(){ return '<div id="studyRoot"></div>'; };
        if (typeof render === 'function') render();
      }
    } catch (e) {}
    var main = document.getElementById('main');
    if (main && window.MutationObserver){
      new MutationObserver(function(){
        var r = document.getElementById('studyRoot');
        if (r){ api.attach(r); api.render(); }
      }).observe(main, { childList: true });
    }
  }
};

/* ===== STUDIO study system (quiz / learned / review) — shared core =====
   Mirrors the VOCAB study implementation (vocab-practical-2026-12-23):
   4-choice quiz, 10 questions per set, per-item correct records,
   learned flags + "not yet only" review, per-category progress.
   Progress lives in localStorage only. Adapter: window.STUDY_ADAPTER. */
(function(){
'use strict';
var A = window.STUDY_ADAPTER;
if (!A) return;
var LANGS = ['ja','en','ko','es','fr','zh','zht','pt','de','it'];
var S = {
  studyTab:{ja:'学ぶ',en:'Study',ko:'학습',es:'Estudiar',fr:'Étudier',zh:'学习',zht:'學習',pt:'Estudar',de:'Lernen',it:'Studia'},
  quizMode:{ja:'クイズ',en:'Quiz',ko:'퀴즈',es:'Cuestionario',fr:'Quiz',zh:'测验',zht:'測驗',pt:'Quiz',de:'Quiz',it:'Quiz'},
  quizDir:{ja:'出題の向き',en:'Direction',ko:'출제 방향',es:'Dirección',fr:'Direction',zh:'出题方向',zht:'出題方向',pt:'Direção',de:'Richtung',it:'Direzione'},
  category:{ja:'カテゴリ',en:'Category',ko:'카테고리',es:'Categoría',fr:'Catégorie',zh:'类别',zht:'類別',pt:'Categoria',de:'Kategorie',it:'Categoria'},
  allCats:{ja:'全カテゴリ',en:'All categories',ko:'전체 카테고리',es:'Todas las categorías',fr:'Toutes les catégories',zh:'全部类别',zht:'全部類別',pt:'Todas as categorias',de:'Alle Kategorien',it:'Tutte le categorie'},
  reviewOnly:{ja:'まだ分だけ',en:'Not-yet-learned only',ko:'아직 모르는 것만',es:'Solo los no aprendidos',fr:'Seulement les non appris',zh:'只看未学会的',zht:'只看未學會的',pt:'Somente os não aprendidos',de:'Nur die noch nicht gelernten',it:'Solo i non ancora imparati'},
  quizStart:{ja:'クイズを始める',en:'Start quiz',ko:'퀴즈 시작',es:'Empezar el cuestionario',fr:'Commencer le quiz',zh:'开始测验',zht:'開始測驗',pt:'Iniciar o quiz',de:'Quiz starten',it:'Inizia il quiz'},
  correct:{ja:'正解',en:'Correct',ko:'정답',es:'Correcto',fr:'Correct',zh:'答对了',zht:'答對了',pt:'Correto',de:'Richtig',it:'Corretto'},
  incorrect:{ja:'不正解',en:'Not quite',ko:'오답',es:'Incorrecto',fr:'Pas tout à fait',zh:'答错了',zht:'答錯了',pt:'Incorreto',de:'Nicht ganz',it:'Non esatto'},
  quizNext:{ja:'次の問題',en:'Next question',ko:'다음 문제',es:'Siguiente pregunta',fr:'Question suivante',zh:'下一题',zht:'下一題',pt:'Próxima pergunta',de:'Nächste Frage',it:'Prossima domanda'},
  quizScore:{ja:'結果',en:'Result',ko:'결과',es:'Resultado',fr:'Résultat',zh:'结果',zht:'結果',pt:'Resultado',de:'Ergebnis',it:'Risultato'},
  quizAgain:{ja:'もう一度',en:'Try again',ko:'다시 하기',es:'Otra vez',fr:'Encore une fois',zh:'再来一次',zht:'再來一次',pt:'De novo',de:'Nochmal',it:'Ancora una volta'},
  missedItems:{ja:'間違えた項目',en:'Items you missed',ko:'틀린 항목',es:'Elementos fallados',fr:'Éléments manqués',zh:'答错的项目',zht:'答錯的項目',pt:'Itens errados',de:'Falsche Einträge',it:'Elementi sbagliati'},
  noMissed:{ja:'全問正解です',en:'Perfect score',ko:'전부 정답입니다',es:'Puntuación perfecta',fr:'Sans faute',zh:'全部答对',zht:'全部答對',pt:'Pontuação perfeita',de:'Alles richtig',it:'Punteggio perfetto'},
  quizEmpty:{ja:'この条件で出題できる項目がありません',en:'No items match these settings',ko:'이 조건으로 출제할 항목이 없습니다',es:'No hay elementos para estos ajustes',fr:'Aucun élément pour ces réglages',zh:'没有符合条件的项目',zht:'沒有符合條件的項目',pt:'Sem itens para estas configurações',de:'Keine Einträge für diese Einstellungen',it:'Nessun elemento per queste impostazioni'},
  known:{ja:'覚えた',en:'Learned',ko:'외웠어요',es:'Aprendido',fr:'Appris',zh:'已学会',zht:'已學會',pt:'Aprendido',de:'Gelernt',it:'Imparato'},
  notYet:{ja:'まだ',en:'Not yet',ko:'아직',es:'Aún no',fr:'Pas encore',zh:'还没',zht:'還沒',pt:'Ainda não',de:'Noch nicht',it:'Non ancora'},
  markKnown:{ja:'覚えたにする',en:'Mark as learned',ko:'외운 것으로 표시',es:'Marcar como aprendido',fr:'Marquer comme appris',zh:'标记为已学会',zht:'標記為已學會',pt:'Marcar como aprendido',de:'Als gelernt markieren',it:'Segna come imparato'},
  questionOf:{ja:'問',en:'Question',ko:'문제',es:'Pregunta',fr:'Question',zh:'第',zht:'第',pt:'Pergunta',de:'Frage',it:'Domanda'},
  progress:{ja:'進み具合',en:'Progress',ko:'진행 상황',es:'Progreso',fr:'Progression',zh:'进度',zht:'進度',pt:'Progresso',de:'Fortschritt',it:'Progressi'},
  browse:{ja:'項目一覧',en:'Browse items',ko:'항목 목록',es:'Explorar elementos',fr:'Parcourir les éléments',zh:'项目列表',zht:'項目列表',pt:'Explorar itens',de:'Einträge ansehen',it:'Sfoglia gli elementi'}
};
function lang(){ try { var l = A.lang(); return LANGS.indexOf(l) >= 0 ? l : 'en'; } catch (e) { return 'en'; } }
function T(k){ var s = S[k]; return (s && (s[lang()] || s.en || s.ja)) || k; }
function DL(d){ return (d.label && (d.label[lang()] || d.label.en || d.label.ja)) || d.id; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function shuffle(a){ for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

/* ---------- persistent study state (on-device only) ---------- */
var known = {}, qstats = {};
try { known = JSON.parse(localStorage.getItem(A.prefix + '-known') || '{}') || {}; } catch (e) { known = {}; }
try { qstats = JSON.parse(localStorage.getItem(A.prefix + '-quiz') || '{}') || {}; } catch (e) { qstats = {}; }
function saveKnown(){ try { localStorage.setItem(A.prefix + '-known', JSON.stringify(known)); } catch (e) {} }
function reloadKnown(){ try { known = JSON.parse(localStorage.getItem(A.prefix + '-known') || '{}') || {}; } catch (e) {} }
function saveQstats(){ try { localStorage.setItem(A.prefix + '-quiz', JSON.stringify(qstats)); } catch (e) {} }
function isKnown(it){ return !!known[it.id]; }
function toggleKnown(it){ if (known[it.id]) delete known[it.id]; else known[it.id] = 1; saveKnown(); }

/* ---------- data (built lazily by the adapter, cached per render) ---------- */
var itemsCache = null, catsCache = null, byId = {};
function items(){ if (!itemsCache){ itemsCache = A.items() || []; byId = {}; itemsCache.forEach(function(it){ byId[it.id] = it; }); } return itemsCache; }
function cats(){ if (!catsCache) catsCache = A.cats() || []; return catsCache; }
function catLabel(k){ var cs = cats(); for (var i = 0; i < cs.length; i++) if (cs[i].k === k) return cs[i].label; return k; }
function inCat(it, k){ if (it.cats) return it.cats.indexOf(k) >= 0; return it.cat === k; }
function val(it, type){ return type === 'fig' ? null : (it[type] ? String(it[type]()) : ''); }
function figNode(it){ if (!it.fig) return null; var f = it.fig(); if (f == null) return null; if (typeof f === 'string'){ var d = document.createElement('div'); d.className = 'stq-figwrap'; d.innerHTML = f; return d; } var w = document.createElement('div'); w.className = 'stq-figwrap'; w.appendChild(f); return w; }
function answerKey(it, type){ return type === 'fig' ? 'fig:' + it.id : 'txt:' + String(val(it, type) || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
function eligible(it, dir){ if (dir.q === 'fig' || dir.a === 'fig'){ if (!it.fig) return false; } if (dir.q !== 'fig' && !val(it, dir.q)) return false; if (dir.a !== 'fig' && !val(it, dir.a)) return false; return true; }

/* ---------- quiz state ---------- */
var quiz = { list: [], idx: 0, score: 0, missed: [], dir: null, locked: false, cur: null, choices: [] };
var uiState = { cat: 'all', dir: null, reviewOnly: false, view: 'home' };
function curDir(){ var ds = A.dirs; for (var i = 0; i < ds.length; i++) if (ds[i].id === uiState.dir) return ds[i]; return ds[0]; }
function pool(){
  var d = curDir();
  return items().filter(function(it){
    if (uiState.cat !== 'all' && !inCat(it, uiState.cat)) return false;
    if (uiState.reviewOnly && isKnown(it)) return false;
    return eligible(it, d);
  });
}
function buildChoices(e, d){
  var want = answerKey(e, d.a);
  var sameCat = [], other = [];
  items().forEach(function(it){
    if (it.id === e.id || !eligible(it, d)) return;
    if (answerKey(it, d.a) === want) return;
    (it.cat === e.cat ? sameCat : other).push(it);
  });
  var picks = [], seen = { };
  seen[want] = 1;
  shuffle(sameCat); shuffle(other);
  [sameCat, other].forEach(function(list){
    list.forEach(function(it){
      if (picks.length >= 3) return;
      var k = answerKey(it, d.a);
      if (seen[k]) return;
      seen[k] = 1; picks.push(it);
    });
  });
  return shuffle(picks.concat([e]));
}

/* ---------- rendering ---------- */
var root = null;
function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function progressHTML(){
  var all = items(), totalK = 0;
  var wrap = el('div', 'stq-progress');
  wrap.appendChild(el('h3', 'stq-h', T('progress')));
  var tot = el('div', 'stq-prow stq-prow-total');
  tot.appendChild(el('span', 'stq-pname', T('allCats')));
  all.forEach(function(it){ if (isKnown(it)) totalK++; });
  tot.appendChild(el('span', 'stq-pnum', T('known') + ' ' + totalK + '/' + all.length));
  wrap.appendChild(tot);
  cats().forEach(function(c){
    var list = all.filter(function(it){ return inCat(it, c.k); });
    if (!list.length) return;
    var k = 0; list.forEach(function(it){ if (isKnown(it)) k++; });
    var row = el('div', 'stq-prow');
    row.appendChild(el('span', 'stq-pname', c.label));
    var bar = el('span', 'stq-pbar'); var fill = el('i', ''); fill.style.width = (list.length ? (100 * k / list.length) : 0) + '%'; bar.appendChild(fill); row.appendChild(bar);
    row.appendChild(el('span', 'stq-pnum', k + '/' + list.length));
    wrap.appendChild(row);
  });
  return wrap;
}
function renderHome(){
  reloadKnown();
  root.innerHTML = '';
  var home = el('div', 'stq-home');
  home.appendChild(progressHTML());
  /* quiz controls */
  var ctl = el('div', 'stq-controls');
  var r1 = el('label', 'stq-field'); r1.appendChild(el('span', 'stq-lab', T('category')));
  var sel = el('select', 'stq-sel'); sel.id = 'stqCatSel';
  var o = el('option', '', T('allCats')); o.value = 'all'; sel.appendChild(o);
  cats().forEach(function(c){ var oo = el('option', '', c.label); oo.value = c.k; sel.appendChild(oo); });
  sel.value = uiState.cat; r1.appendChild(sel); ctl.appendChild(r1);
  var r2 = el('label', 'stq-field'); r2.appendChild(el('span', 'stq-lab', T('quizDir')));
  var dsel = el('select', 'stq-sel'); dsel.id = 'stqDirSel';
  A.dirs.forEach(function(d){ var oo = el('option', '', DL(d)); oo.value = d.id; dsel.appendChild(oo); });
  dsel.value = curDir().id; r2.appendChild(dsel); ctl.appendChild(r2);
  var r3 = el('label', 'stq-check');
  var cb = el('input', ''); cb.type = 'checkbox'; cb.id = 'stqReviewOnly'; cb.checked = uiState.reviewOnly;
  r3.appendChild(cb); r3.appendChild(el('span', '', T('reviewOnly'))); ctl.appendChild(r3);
  var start = el('button', 'stq-btn stq-btn-main', T('quizStart')); start.type = 'button'; start.id = 'stqStart';
  ctl.appendChild(start);
  var empty = el('p', 'stq-empty', T('quizEmpty')); empty.id = 'stqEmpty'; empty.hidden = true; ctl.appendChild(empty);
  home.appendChild(ctl);
  /* item browser with learned toggles */
  var br = el('div', 'stq-browse');
  br.appendChild(el('h3', 'stq-h', T('browse')));
  cats().forEach(function(c){
    var list = items().filter(function(it){ return inCat(it, c.k); });
    if (!list.length) return;
    var det = document.createElement('details'); det.className = 'stq-cat';
    var sum = document.createElement('summary'); sum.className = 'stq-cat-sum';
    var k = 0; list.forEach(function(it){ if (isKnown(it)) k++; });
    sum.textContent = c.label + ' — ' + T('known') + ' ' + k + '/' + list.length;
    det.appendChild(sum);
    list.forEach(function(it){
      var row = el('div', 'stq-row');
      row.setAttribute('data-stq-open', it.id);
      var f = figNode(it);
      if (f){ f.classList.add('stq-thumb'); row.appendChild(f); }
      row.appendChild(el('span', 'stq-rname', it.name()));
      var tg = el('button', 'stq-toggle' + (isKnown(it) ? ' on' : ''), isKnown(it) ? '✓ ' + T('known') : T('notYet'));
      tg.type = 'button'; tg.setAttribute('data-stq-toggle', it.id);
      row.appendChild(tg);
      det.appendChild(row);
    });
    br.appendChild(det);
  });
  home.appendChild(br);
  root.appendChild(home);
  sel.addEventListener('change', function(){ uiState.cat = sel.value; });
  dsel.addEventListener('change', function(){ uiState.dir = dsel.value; });
  cb.addEventListener('change', function(){ uiState.reviewOnly = cb.checked; });
  start.addEventListener('click', startQuiz);
}
function startQuiz(){
  reloadKnown();
  var p = pool();
  if (p.length < 2){ var e = document.getElementById('stqEmpty'); if (e) e.hidden = false; return; }
  quiz.dir = curDir();
  quiz.list = shuffle(p.slice()).slice(0, 10);
  quiz.idx = 0; quiz.score = 0; quiz.missed = []; quiz.locked = false;
  uiState.view = 'quiz';
  renderQuiz();
}
function renderQuiz(){
  var e = quiz.list[quiz.idx];
  if (!e){ renderResult(); return; }
  quiz.cur = e; quiz.locked = false;
  quiz.choices = buildChoices(e, quiz.dir);
  root.innerHTML = '';
  var st = el('div', 'stq-stage');
  var meta = el('div', 'stq-meta');
  meta.appendChild(el('span', 'stq-catname', catLabel(e.cat)));
  meta.appendChild(el('span', 'stq-prog', T('questionOf') + ' ' + (quiz.idx + 1) + ' / ' + quiz.list.length));
  meta.appendChild(el('span', 'stq-live', T('correct') + ' ' + quiz.score));
  st.appendChild(meta);
  var q = el('div', 'stq-question');
  if (quiz.dir.q === 'fig'){ var f = figNode(e); if (f) q.appendChild(f); }
  else q.appendChild(el('div', 'stq-qtext', val(e, quiz.dir.q)));
  if (A.qHint) { var h = A.qHint(e, quiz.dir); if (h) q.appendChild(el('div', 'stq-qhint', h)); }
  st.appendChild(q);
  var ch = el('div', 'stq-choices' + (quiz.dir.a === 'fig' ? ' fig' : ''));
  quiz.choices.forEach(function(c){
    var b = el('button', 'stq-choice'); b.type = 'button';
    b.setAttribute('data-stq-choice', c.id);
    if (quiz.dir.a === 'fig'){ var cf = figNode(c); if (cf) b.appendChild(cf); }
    else b.appendChild(el('span', '', val(c, quiz.dir.a)));
    ch.appendChild(b);
  });
  st.appendChild(ch);
  var fb = el('p', 'stq-feedback'); fb.id = 'stqFeedback'; fb.hidden = true; st.appendChild(fb);
  var nx = el('button', 'stq-btn stq-btn-main', T('quizNext')); nx.type = 'button'; nx.id = 'stqNext'; nx.hidden = true;
  nx.addEventListener('click', function(){ quiz.idx++; renderQuiz(); });
  st.appendChild(nx);
  root.appendChild(st);
}
function answer(choiceId, btn){
  if (quiz.locked || !quiz.cur) return;
  quiz.locked = true;
  var e = quiz.cur, d = quiz.dir;
  var ok = choiceId === e.id;
  var st = qstats[e.id] || { c: 0, w: 0 };
  if (ok){ quiz.score++; st.c++; } else { quiz.missed.push(e); st.w++; }
  qstats[e.id] = st; saveQstats();
  root.querySelectorAll('.stq-choice').forEach(function(c){
    var cid = c.getAttribute('data-stq-choice');
    if (cid === e.id) c.classList.add('good');
    else if (c === btn) c.classList.add('bad');
    c.disabled = true;
  });
  var fb = document.getElementById('stqFeedback');
  if (fb){
    fb.hidden = false;
    fb.textContent = ok ? ('✓ ' + T('correct')) : (T('incorrect') + ' — ' + (d.a === 'fig' ? e.name() : val(e, d.a)));
    if (A.feedbackExtra){ var ex = A.feedbackExtra(e); if (ex){ var s = el('span', 'stq-fb-extra', ex); fb.appendChild(document.createElement('br')); fb.appendChild(s); } }
  }
  var nx = document.getElementById('stqNext');
  if (nx){ nx.hidden = false; nx.textContent = quiz.idx + 1 >= quiz.list.length ? T('quizScore') : T('quizNext'); }
  var live = root.querySelector('.stq-live'); if (live) live.textContent = T('correct') + ' ' + quiz.score;
}
function renderResult(){
  uiState.view = 'result';
  root.innerHTML = '';
  var r = el('div', 'stq-result');
  r.appendChild(el('h3', 'stq-h', T('quizScore')));
  r.appendChild(el('div', 'stq-score', quiz.score + ' / ' + quiz.list.length));
  if (quiz.missed.length){
    r.appendChild(el('h4', 'stq-h4', T('missedItems')));
    quiz.missed.forEach(function(it){
      var b = el('button', 'stq-missed'); b.type = 'button';
      b.setAttribute('data-stq-open', it.id);
      var f = figNode(it); if (f){ f.classList.add('stq-thumb'); b.appendChild(f); }
      b.appendChild(el('span', '', it.name()));
      b.appendChild(el('span', 'stq-missed-cat', catLabel(it.cat)));
      r.appendChild(b);
    });
  } else {
    r.appendChild(el('p', 'stq-perfect', T('noMissed')));
  }
  var again = el('button', 'stq-btn stq-btn-main', T('quizAgain')); again.type = 'button';
  again.addEventListener('click', function(){ uiState.view = 'home'; renderHome(); });
  r.appendChild(again);
  root.appendChild(r);
}
/* delegation for dynamically rendered rows */
document.addEventListener('click', function(ev){
  if (!root) return;
  var t = ev.target;
  var tog = t.closest ? t.closest('[data-stq-toggle]') : null;
  if (tog && root.contains(tog)){
    ev.preventDefault(); ev.stopPropagation();
    var it = byId[tog.getAttribute('data-stq-toggle')];
    if (it){ toggleKnown(it); renderHome(); }
    return;
  }
  var ch = t.closest ? t.closest('[data-stq-choice]') : null;
  if (ch && root.contains(ch)){ answer(ch.getAttribute('data-stq-choice'), ch); return; }
  var op = t.closest ? t.closest('[data-stq-open]') : null;
  if (op && root.contains(op)){
    var item = byId[op.getAttribute('data-stq-open')];
    if (item && A.openItem) A.openItem(item);
  }
});
/* ---------- public api for the adapter's mount code ---------- */
window.__STQ__ = {
  render: function(){ if (!root) return; itemsCache = null; catsCache = null; if (uiState.view === 'quiz') renderQuiz(); else if (uiState.view === 'result') renderResult(); else renderHome(); },
  attach: function(elx){ root = elx; },
  T: T, S: S
};
if (A.mount) A.mount(window.__STQ__);
})();
