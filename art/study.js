/* ===== ART study adapter =====
   The app is IIFE-wrapped; it exposes window.ART_openDetail / ART_getLang.
   Era/region label tables below are exact copies of the app's own data. */
window.STUDY_ADAPTER = {
  room: 'art', prefix: 'art',
  ERAS: [
    ["ancient", -99999, 499, { ja: "古代〜5世紀", en: "Ancient – 5th c.", ko: "고대~5세기", es: "Antigüedad – s. V", fr: "Antiquité – Ve s.", zh: "古代—5世纪", zht: "古代—5世紀", pt: "Antiguidade – s. V", de: "Antike – 5. Jh.", it: "Antichità – V sec." }],
    ["medieval", 500, 1399, { ja: "中世 6–14世紀", en: "Medieval 6th–14th c.", ko: "중세 6~14세기", es: "Medieval s. VI–XIV", fr: "Médiéval VIe–XIVe s.", zh: "中世纪 6—14世纪", zht: "中世紀 6—14世紀", pt: "Medieval séc. VI–XIV", de: "Mittelalter 6.–14. Jh.", it: "Medioevo VI–XIV sec." }],
    ["renaissance", 1400, 1599, { ja: "ルネサンス 15–16世紀", en: "Renaissance 15th–16th c.", ko: "르네상스 15~16세기", es: "Renacimiento s. XV–XVI", fr: "Renaissance XVe–XVIe s.", zh: "文艺复兴 15—16世纪", zht: "文藝復興 15—16世紀", pt: "Renascimento séc. XV–XVI", de: "Renaissance 15.–16. Jh.", it: "Rinascimento XV–XVI sec." }],
    ["earlymodern", 1600, 1799, { ja: "近世 17–18世紀", en: "17th–18th c.", ko: "17~18세기", es: "s. XVII–XVIII", fr: "XVIIe–XVIIIe s.", zh: "17—18世纪", zht: "17—18世紀", pt: "Séc. XVII–XVIII", de: "17.–18. Jh.", it: "XVII–XVIII sec." }],
    ["c19", 1800, 1899, { ja: "19世紀", en: "19th century", ko: "19세기", es: "Siglo XIX", fr: "XIXe siècle", zh: "19世纪", zht: "19世紀", pt: "Século XIX", de: "19. Jahrhundert", it: "XIX secolo" }],
    ["c20", 1900, 1969, { ja: "20世紀前半", en: "1900–1969", ko: "1900~1969년", es: "1900–1969", fr: "1900–1969", zh: "1900—1969年", zht: "1900—1969年", pt: "1900–1969", de: "1900–1969", it: "1900–1969" }],
    ["contemporary", 1970, 2100, { ja: "現代 1970–", en: "Contemporary 1970–", ko: "현대 1970~", es: "Contemporáneo 1970–", fr: "Contemporain 1970–", zh: "当代 1970—", zht: "當代 1970—", pt: "Contemporâneo 1970–", de: "Gegenwart 1970–", it: "Contemporaneo 1970–" }]
  ],
  REGIONS: {
    europe: { ja: "ヨーロッパ", en: "Europe", ko: "유럽", es: "Europa", fr: "Europe", zh: "欧洲", zht: "歐洲", pt: "Europa", de: "Europa", it: "Europa" },
    asia: { ja: "アジア", en: "Asia", ko: "아시아", es: "Asia", fr: "Asie", zh: "亚洲", zht: "亞洲", pt: "Ásia", de: "Asien", it: "Asia" },
    africa: { ja: "アフリカ", en: "Africa", ko: "아프리카", es: "África", fr: "Afrique", zh: "非洲", zht: "非洲", pt: "África", de: "Afrika", it: "Africa" },
    americas: { ja: "アメリカ大陸", en: "Americas", ko: "아메리카", es: "América", fr: "Amériques", zh: "美洲", zht: "美洲", pt: "Américas", de: "Amerika", it: "Americhe" },
    oceania: { ja: "オセアニア", en: "Oceania", ko: "오세아니아", es: "Oceanía", fr: "Océanie", zh: "大洋洲", zht: "大洋洲", pt: "Oceania", de: "Ozeanien", it: "Oceania" },
    space: { ja: "宇宙", en: "Space", ko: "우주", es: "Espacio", fr: "Espace", zh: "太空", zht: "太空", pt: "Espaço", de: "Weltraum", it: "Spazio" }
  },
  lang: function(){ try { return window.ART_getLang(); } catch (e) { try { return localStorage.getItem('art-lang') || 'ja'; } catch (e2) { return 'ja'; } } },
  _eraOf: function(y){ for (var i = 0; i < this.ERAS.length; i++){ if (y >= this.ERAS[i][1] && y <= this.ERAS[i][2]) return this.ERAS[i][0]; } return 'ancient'; },
  cats: function(){
    var L = this.lang(), out = [], self = this;
    var eraW = {ja:'時代',en:'Era',ko:'시대',es:'Época',fr:'Époque',zh:'时代',zht:'時代',pt:'Era',de:'Epoche',it:'Epoca'}[L] || 'Era';
    var regW = {ja:'地域',en:'Region',ko:'지역',es:'Región',fr:'Région',zh:'地区',zht:'地區',pt:'Região',de:'Region',it:'Regione'}[L] || 'Region';
    var typeW = {ja:'種別',en:'Type',ko:'종류',es:'Tipo',fr:'Type',zh:'类别',zht:'類別',pt:'Tipo',de:'Art',it:'Tipo'}[L] || 'Type';
    this.ERAS.forEach(function(e){ out.push({ k: 'era:' + e[0], label: eraW + '：' + (e[3][L] || e[3].en || e[3].ja) }); });
    Object.keys(this.REGIONS).forEach(function(k){ out.push({ k: 'region:' + k, label: regW + '：' + (self.REGIONS[k][L] || self.REGIONS[k].en || self.REGIONS[k].ja) }); });
    var TYPES = {
      painting: {ja:'絵画',en:'Painting',ko:'회화',es:'Pintura',fr:'Peinture',zh:'绘画',zht:'繪畫',pt:'Pintura',de:'Malerei',it:'Pittura'},
      sculpture: {ja:'彫刻',en:'Sculpture',ko:'조각',es:'Escultura',fr:'Sculpture',zh:'雕塑',zht:'雕塑',pt:'Escultura',de:'Skulptur',it:'Scultura'},
      architecture: {ja:'建築',en:'Architecture',ko:'건축',es:'Arquitectura',fr:'Architecture',zh:'建筑',zht:'建築',pt:'Arquitetura',de:'Architektur',it:'Architettura'},
      craft: {ja:'工芸',en:'Craft',ko:'공예',es:'Artesanía',fr:'Artisanat',zh:'工艺',zht:'工藝',pt:'Artesanato',de:'Kunsthandwerk',it:'Artigianato'},
      photography: {ja:'写真',en:'Photography',ko:'사진',es:'Fotografía',fr:'Photographie',zh:'摄影',zht:'攝影',pt:'Fotografia',de:'Fotografie',it:'Fotografia'},
      print: {ja:'版画',en:'Print',ko:'판화',es:'Grabado',fr:'Gravure',zh:'版画',zht:'版畫',pt:'Gravura',de:'Druckgrafik',it:'Stampa'}
    };
    Object.keys(TYPES).forEach(function(k){ out.push({ k: 'type:' + k, label: typeW + '：' + (TYPES[k][L] || TYPES[k].en) }); });
    return out;
  },
  items: function(){
    var L = this.lang(), out = [], self = this;
    var works = (window.ART_DATA && window.ART_DATA.works) || [];
    works.forEach(function(w){
      var era = self._eraOf(w.year);
      var title = (w.title && (w.title[L] || w.title.en || w.title.ja)) || w.key;
      var artist = (w.artist && (w.artist[L] || w.artist.en || w.artist.ja)) || '';
      out.push({ id: w.key, cat: 'era:' + era,
        cats: ['era:' + era, 'region:' + w.region, 'type:' + w.cat],
        name: function(){ return title; },
        textA: function(){ return artist; },
        textB: function(){ return artist ? title + ' — ' + artist : title; },
        fig: function(){ return '<img src="' + w.img + '" alt="" loading="lazy">'; } });
    });
    return out;
  },
  dirs: [
    { id: 'work2title', q: 'fig', a: 'textB', label: {ja:'作品 → タイトル・作者',en:'Work → title & artist',ko:'작품 → 제목·작가',es:'Obra → título y artista',fr:'Œuvre → titre et artiste',zh:'作品 → 标题·作者',zht:'作品 → 標題·作者',pt:'Obra → título e artista',de:'Werk → Titel & Künstler',it:'Opera → titolo e artista'} },
    { id: 'artist2work', q: 'textA', a: 'fig', label: {ja:'作者 → 作品',en:'Artist → work',ko:'작가 → 작품',es:'Artista → obra',fr:'Artiste → œuvre',zh:'作者 → 作品',zht:'作者 → 作品',pt:'Artista → obra',de:'Künstler → Werk',it:'Artista → opera'} }
  ],
  openItem: function(item){
    try { if (typeof window.ART_openDetail === 'function') window.ART_openDetail(item.id); } catch (e) {}
  },
  mount: function(api){
    var sec = document.getElementById('studyView');
    if (sec) api.attach(sec);
    var bMain = document.getElementById('artTabMain'), bStudy = document.getElementById('artTabStudy');
    var L = this.lang();
    if (bMain) bMain.textContent = {ja:'コレクション',en:'Collection',ko:'컬렉션',es:'Colección',fr:'Collection',zh:'收藏',zht:'收藏',pt:'Coleção',de:'Sammlung',it:'Collezione'}[L] || 'Collection';
    if (bStudy) bStudy.textContent = api.T('studyTab');
    var hideEls = [];
    ['todaySec', 'wall'].forEach(function(id){ var e = document.getElementById(id); if (e) hideEls.push(e); });
    ['museum-entry', 'controls', 'map-sec'].forEach(function(cls){ var e = document.querySelector('.' + cls); if (e) hideEls.push(e); });
    function enter(){
      hideEls.forEach(function(e){ e.classList.add('stq-hide'); });
      if (sec) sec.hidden = false;
      if (bMain) bMain.classList.remove('on');
      if (bStudy) bStudy.classList.add('on');
      api.render();
      window.scrollTo(0, 0);
    }
    function exit(){
      hideEls.forEach(function(e){ e.classList.remove('stq-hide'); });
      if (sec) sec.hidden = true;
      if (bMain) bMain.classList.add('on');
      if (bStudy) bStudy.classList.remove('on');
    }
    if (bStudy) bStudy.addEventListener('click', enter);
    if (bMain) bMain.addEventListener('click', exit);
    var ls = document.getElementById('langSel');
    if (ls) ls.addEventListener('change', function(){ setTimeout(function(){
      var L2 = (window.ART_getLang && window.ART_getLang()) || 'ja';
      if (bMain) bMain.textContent = {ja:'コレクション',en:'Collection',ko:'컬렉션',es:'Colección',fr:'Collection',zh:'收藏',zht:'收藏',pt:'Coleção',de:'Sammlung',it:'Collezione'}[L2] || 'Collection';
      if (bStudy) bStudy.textContent = api.T('studyTab');
      api.render();
    }, 60); });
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
