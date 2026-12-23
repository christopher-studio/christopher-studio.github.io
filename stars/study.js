/* ===== COSMOS (stars) study adapter =====
   The app itself is IIFE-wrapped, so this adapter works from the public
   data globals (window.SKY_DATA / window.COSMOS_CONTENT / window.I18N)
   and draws its own chart plates from the same catalog data. */
window.STUDY_ADAPTER = {
  room: 'stars', prefix: 'cosmos',
  lang: function(){ try { return localStorage.getItem('cosmosLang') || 'ja'; } catch (e) { return 'ja'; } },
  _L: function(o){
    if (!o) return '';
    var L = this.lang();
    return o[L] || (L === 'zht' ? o.zh : undefined) || o.en || o.ja || o.zh || o.la || '';
  },
  _ui: function(k, fb){
    var L = this.lang(), d = (window.I18N || {})[k];
    return (d && (d[L] || d.en || d.ja)) || fb;
  },
  cats: function(){
    var L = this.lang();
    return [
      { k: 'const', label: this._ui('shelfConst', 'Constellations') },
      { k: 'body', label: this._ui('shelfBodies', 'Bodies') },
      { k: 'dso', label: {ja:'深宇宙天体',en:'Deep-sky objects',ko:'심우주 천체',es:'Objetos de cielo profundo',fr:'Objets du ciel profond',zh:'深空天体',zht:'深空天體',pt:'Objetos de céu profundo',de:'Deep-Sky-Objekte',it:'Oggetti del cielo profondo'}[L] || 'Deep-sky objects' },
      { k: 'sat', label: this._ui('shelfSats', 'Satellites') }
    ];
  },
  _plate: function(draw){
    var cv = document.createElement('canvas'); cv.width = 220; cv.height = 220;
    var g = cv.getContext('2d');
    var gr = g.createRadialGradient(110, 110, 8, 110, 110, 155);
    gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#04060f');
    g.fillStyle = gr; g.fillRect(0, 0, 220, 220);
    try { draw(g); } catch (e) {}
    return cv;
  },
  _constFig: function(abbr){
    var SKY = window.SKY_DATA || { stars: [], lines: {} };
    var lines = SKY.lines[abbr] || [];
    var stars = SKY.stars.filter(function(s){ return s[5] === abbr; });
    var self = this;
    return this._plate(function(g){
      var ras = [], decs = [];
      lines.forEach(function(seg){ seg.forEach(function(p){ ras.push(p[0]); decs.push(p[1]); }); });
      stars.forEach(function(s){ ras.push(s[1]); decs.push(s[2]); });
      if (!ras.length) return;
      var sx = 0, sy = 0;
      ras.forEach(function(r){ var a = r * Math.PI / 180; sx += Math.cos(a); sy += Math.sin(a); });
      var cen = Math.atan2(sy, sx) * 180 / Math.PI;
      function uw(r){ var d = r - cen; while (d > 180) d -= 360; while (d < -180) d += 360; return d; }
      var xs = ras.map(function(r){ return uw(r); });
      var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
      var minY = Math.min.apply(null, decs), maxY = Math.max.apply(null, decs);
      var span = Math.max(maxX - minX, maxY - minY, 4), S = 220, pad = S * 0.1, sc = (S - 2 * pad) / span;
      var cosD = Math.cos(((minY + maxY) / 2) * Math.PI / 180);
      function XY(r, d){ return [pad + (uw(r) * cosD - minX * cosD) * sc, S - (pad + (d - minY) * sc)]; }
      g.strokeStyle = 'rgba(232,179,75,0.75)'; g.lineWidth = 1.4;
      lines.forEach(function(seg){ g.beginPath(); seg.forEach(function(p, i){ var xy = XY(p[0], p[1]); i ? g.lineTo(xy[0], xy[1]) : g.moveTo(xy[0], xy[1]); }); g.stroke(); });
      stars.forEach(function(s){
        var xy = XY(s[1], s[2]); var r = Math.max(0.7, (3.4 - 0.55 * s[3])) * S / 220;
        g.beginPath(); g.arc(xy[0], xy[1], r, 0, 6.2832); g.fillStyle = 'rgba(240,245,255,0.95)'; g.fill();
      });
      for (var i = 0; i < 26; i++){ var x = ((i * 67) % S), y = ((i * 97) % S); g.fillStyle = 'rgba(200,215,255,0.25)'; g.fillRect(x, y, 1.3, 1.3); }
    });
  },
  _bodyFig: function(id){
    var COLORS = {sun:'#ffb347',moon:'#dfe6ee',mercury:'#b8a89a',venus:'#e8cf9f',mars:'#d1603a',jupiter:'#d8b48f',saturn:'#e3cf9e',uranus:'#9fe3e0',neptune:'#6f8dff',pluto:'#c9b8a6'};
    var col = COLORS[id] || '#cfd8ff';
    return this._plate(function(g){
      var cx = 110, cy = 110;
      if (id === 'sun'){
        var gr = g.createRadialGradient(cx, cy, 8, cx, cy, 95);
        gr.addColorStop(0, 'rgba(255,200,90,0.95)'); gr.addColorStop(0.45, 'rgba(255,160,60,0.55)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 220, 220);
      }
      if (id === 'saturn'){
        g.save(); g.translate(cx, cy); g.rotate(-0.32);
        g.strokeStyle = 'rgba(227,207,158,0.85)'; g.lineWidth = 7;
        g.beginPath(); g.ellipse(0, 0, 88, 26, 0, 0, 6.2832); g.stroke(); g.restore();
      }
      var rg = g.createRadialGradient(cx - 22, cy - 22, 8, cx, cy, 62);
      rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.25, col); rg.addColorStop(1, '#20264d');
      g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, 56, 0, 6.2832); g.fill();
      if (id === 'jupiter'){
        g.save(); g.beginPath(); g.arc(cx, cy, 56, 0, 6.2832); g.clip();
        g.fillStyle = 'rgba(160,110,70,0.5)';
        [-26, -6, 16, 34].forEach(function(dy){ g.fillRect(cx - 60, cy + dy, 120, 7); });
        g.fillStyle = 'rgba(200,90,50,0.65)'; g.beginPath(); g.ellipse(cx + 18, cy + 14, 13, 7, 0, 0, 6.2832); g.fill();
        g.restore();
      }
      if (id === 'moon'){
        g.fillStyle = 'rgba(120,128,140,0.5)';
        [[-14, -8, 9], [16, 10, 7], [2, 24, 5], [-24, 18, 5]].forEach(function(c){
          g.beginPath(); g.arc(cx + c[0], cy + c[1], c[2], 0, 6.2832); g.fill();
        });
      }
      if (id === 'saturn'){
        g.save(); g.translate(cx, cy); g.rotate(-0.32);
        g.strokeStyle = 'rgba(227,207,158,0.95)'; g.lineWidth = 5;
        g.beginPath(); g.ellipse(0, 0, 88, 26, 0, 0, Math.PI); g.stroke(); g.restore();
      }
    });
  },
  _dsoFig: function(d){
    var self = this;
    return this._plate(function(g){
      var cx = 110, cy = 110, i, a, r;
      function speck(n, alpha){ g.fillStyle = 'rgba(230,238,255,' + alpha + ')'; for (i = 0; i < n; i++){ var x = (i * 89 + 37) % 220, y = (i * 61 + 53) % 220; g.fillRect(x, y, 1.4, 1.4); } }
      if (d.type === 's' || d.type === 'e' || d.type === 'i'){
        var gr = g.createRadialGradient(cx, cy, 2, cx, cy, 70);
        gr.addColorStop(0, 'rgba(240,244,255,0.9)'); gr.addColorStop(0.4, 'rgba(170,190,240,0.45)'); gr.addColorStop(1, 'rgba(140,160,220,0)');
        g.save(); g.translate(cx, cy); g.rotate(-0.5); g.scale(1, d.type === 's' ? 0.55 : 0.8); g.translate(-cx, -cy);
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 70, 0, 6.2832); g.fill(); g.restore();
        if (d.type === 's'){ g.strokeStyle = 'rgba(220,230,255,0.55)'; g.lineWidth = 3;
          for (var arm = 0; arm < 2; arm++){ g.beginPath(); for (var t2 = 0; t2 <= 2.6; t2 += 0.25){ r = 8 + t2 * 22; a = arm * Math.PI + t2 * 1.25 - 0.5; var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.55; t2 === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } }
      } else if (d.type === 'gc' || d.type === 'oc'){
        var n = d.type === 'gc' ? 260 : 70;
        for (i = 0; i < n; i++){ a = (i * 2.39996); r = d.type === 'gc' ? Math.sqrt((i * 7919) % 100) / 100 * 62 : ((i * 104729) % 100) / 100 * 78;
          g.fillStyle = 'rgba(235,240,255,' + (0.35 + ((i * 31) % 60) / 100) + ')';
          g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, 1 + ((i * 7) % 10) / 6, 0, 6.2832); g.fill(); }
      } else if (d.type === 'pn'){
        g.strokeStyle = 'rgba(140,230,200,0.8)'; g.lineWidth = 9;
        g.beginPath(); g.arc(cx, cy, 42, 0, 6.2832); g.stroke();
        g.fillStyle = 'rgba(240,245,255,0.95)'; g.beginPath(); g.arc(cx, cy, 3.4, 0, 6.2832); g.fill();
      } else {
        g.strokeStyle = 'rgba(200,170,255,0.4)'; g.lineWidth = 5;
        for (i = 0; i < 5; i++){ g.beginPath(); g.arc(cx + (i - 2) * 16, cy + ((i * 37) % 40) - 20, 16 + (i * 13) % 22, i, i + 3.6); g.stroke(); }
        var gr2 = g.createRadialGradient(cx, cy, 2, cx, cy, 74);
        gr2.addColorStop(0, 'rgba(190,170,255,0.35)'); gr2.addColorStop(1, 'rgba(190,170,255,0)');
        g.fillStyle = gr2; g.fillRect(0, 0, 220, 220);
      }
      speck(18, 0.35);
    });
  },
  _satFig: function(s){
    return this._plate(function(g){
      var cx = 110, cy = 110;
      g.fillStyle = 'rgba(235,240,255,0.5)';
      for (var i = 0; i < 22; i++){ g.fillRect((i * 83 + 21) % 220, (i * 59 + 41) % 220, 1.4, 1.4); }
      g.fillStyle = '#7fd4ff';
      g.fillRect(cx - 62, cy - 10, 34, 20); g.fillRect(cx + 28, cy - 10, 34, 20);
      g.fillStyle = '#e8b34b'; g.fillRect(cx - 13, cy - 16, 26, 32);
      g.fillStyle = '#eef1ff'; g.fillRect(cx - 2, cy - 34, 4, 18);
      if (s.kind === 'station'){ g.fillRect(cx - 40, cy - 6, 18, 12); g.fillRect(cx + 22, cy - 6, 18, 12); g.fillStyle = '#7fd4ff'; g.fillRect(cx - 84, cy - 8, 20, 16); g.fillRect(cx + 64, cy - 8, 20, 16); }
      if (s.kind === 'telescope' || s.kind === 'observatory'){ g.beginPath(); g.arc(cx, cy + 34, 15, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = '#eef1ff'; g.lineWidth = 3; g.stroke(); }
    });
  },
  items: function(){
    var self = this, out = [];
    var SKY = window.SKY_DATA || { consts: [], lines: {}, stars: [] };
    var CC = window.CONST_CONTENT || {};
    var seen = {};
    SKY.consts.forEach(function(c){
      if (seen[c.abbr]) return; seen[c.abbr] = 1;
      var names = {}; for (var k in c.names) names[k] = c.names[k];
      if (CC[c.abbr] && CC[c.abbr].pt) names.pt = CC[c.abbr].pt;
      var cached = null, made = false;
      out.push({ id: 'c:' + c.abbr, cat: 'const', _kind: 'const', _oid: c.abbr, _names: names,
        name: function(){ return self._L(names); },
        fig: function(){ if (!made){ made = true; cached = self._constFig(c.abbr); } return cached; } });
    });
    var CONTENT = window.COSMOS_CONTENT || { bodies: [], dsos: [], sats: [] };
    var ORDER = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
    ORDER.forEach(function(id){
      var b = null;
      CONTENT.bodies.forEach(function(x){ if (x.kind === id) b = x; });
      if (!b) return;
      var cached = null, made = false;
      out.push({ id: 'b:' + id, cat: 'body', _kind: 'body', _oid: id, _names: b.names,
        name: function(){ return self._L(b.names); },
        fig: function(){ if (!made){ made = true; cached = self._bodyFig(id); } return cached; } });
    });
    CONTENT.dsos.forEach(function(d){
      var cached = null, made = false;
      out.push({ id: 'd:' + d.id, cat: 'dso', _kind: 'dso', _oid: d.id, _names: d.names,
        name: function(){ return self._L(d.names); },
        fig: function(){ if (!made){ made = true; cached = self._dsoFig(d); } return cached; } });
    });
    CONTENT.sats.forEach(function(s){
      var cached = null, made = false;
      out.push({ id: 's:' + s.id, cat: 'sat', _kind: 'sat', _oid: s.id, _names: s.names,
        name: function(){ return self._L(s.names); },
        fig: function(){ if (!made){ made = true; cached = self._satFig(s); } return cached; } });
    });
    return out;
  },
  dirs: [
    { id: 'fig2name', q: 'fig', a: 'name', label: {ja:'星図 → 名前',en:'Chart → name',ko:'성도 → 이름',es:'Carta → nombre',fr:'Carte → nom',zh:'星图 → 名称',zht:'星圖 → 名稱',pt:'Carta → nome',de:'Karte → Name',it:'Carta → nome'} },
    { id: 'name2fig', q: 'name', a: 'fig', label: {ja:'名前 → 星図',en:'Name → chart',ko:'이름 → 성도',es:'Nombre → carta',fr:'Nom → carte',zh:'名称 → 星图',zht:'名稱 → 星圖',pt:'Nome → carta',de:'Name → Karte',it:'Nome → carta'} }
  ],
  openItem: function(item){
    if (window.__STQ_openStar) window.__STQ_openStar(item);
  },
  mount: function(api){
    var sec = document.getElementById('studyView');
    if (sec) api.attach(sec);
    var nav = document.querySelector('.shelf-tabs');
    var btn = document.querySelector('.shelf-tab[data-shelf="study"]');
    if (btn) btn.textContent = api.T('studyTab');
    var wall = document.getElementById('wall'), ctl = document.querySelector('.controls'), noRes = document.getElementById('noResults');
    function enter(){
      document.querySelectorAll('.shelf-tab').forEach(function(x){ x.classList.toggle('active', x === btn); });
      if (wall) wall.style.display = 'none';
      if (ctl) ctl.style.display = 'none';
      if (noRes) noRes.hidden = true;
      if (sec) sec.hidden = false;
      api.render();
    }
    function exit(){
      if (sec) sec.hidden = true;
      if (wall) wall.style.display = '';
      if (ctl) ctl.style.display = '';
    }
    window.__STQ_openStar = function(item){
      exit();
      var shelfBtn = document.querySelector('.shelf-tab[data-shelf="' + (item._kind === 'dso' ? 'bodies' : item._kind === 'const' ? 'const' : item._kind === 'sat' ? 'sats' : 'bodies') + '"]');
      if (shelfBtn) shelfBtn.click();
      var target = item.name();
      setTimeout(function(){
        var tiles = document.querySelectorAll('#wall .tile');
        tiles.forEach(function(tl){
          var n = tl.querySelector('.tile-name');
          if (n && n.textContent === target) tl.click();
        });
      }, 120);
    };
    var ls = document.getElementById('langSel');
    if (ls) ls.addEventListener('change', function(){ setTimeout(function(){ api.render(); }, 80); });
    if (nav && btn){
      nav.addEventListener('click', function(ev){
        var t = ev.target.closest ? ev.target.closest('.shelf-tab') : null;
        if (!t) return;
        if (t === btn){ ev.preventDefault(); ev.stopPropagation(); enter(); }
        else exit();
      }, true);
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
