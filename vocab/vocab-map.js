/* VOCAB 3D MAP — word-starfield over the harvested VOCAB data.
   Layout is fully data-driven and deterministic (see RECORD.md):
   - 21 districts = the 21 genres, ordered by source-room relations, packed greedily.
   - Distance from a district centre = number of recorded languages (10 = core, 1 = rim).
   - Height = the entry's category (field "s") level inside its genre.
   Grammar mirrors MEDICINE's structure map: overview first, walk mode, two-stage tap,
   empty-tap deselect, no selection ring, fullscreen, basis line always visible.
   Loaded lazily, only when the map is opened. */
(function(){
'use strict';
if (!window.THREE || !window.VOCAB_DATA) return;

var LANGS = window.VOCAB_LANGS;
var UI = {
  overview:{ja:'全体図',en:'Overview',ko:'전체도',es:'Vista general',fr:"Vue d'ensemble",zh:'全景',zht:'全景',pt:'Vista geral',de:'Übersicht',it:'Panoramica'},
  walk:{ja:'歩く',en:'Walk',ko:'걷기',es:'Caminar',fr:'Marcher',zh:'步行',zht:'步行',pt:'Caminhar',de:'Gehen',it:'Cammina'},
  full:{ja:'全画面',en:'Fullscreen',ko:'전체 화면',es:'Pantalla completa',fr:'Plein écran',zh:'全屏',zht:'全螢幕',pt:'Tela cheia',de:'Vollbild',it:'Schermo intero'},
  fullExit:{ja:'全画面を終了',en:'Exit fullscreen',ko:'전체 화면 종료',es:'Salir de pantalla completa',fr:'Quitter le plein écran',zh:'退出全屏',zht:'退出全螢幕',pt:'Sair da tela cheia',de:'Vollbild beenden',it:'Esci da schermo intero'},
  close:{ja:'閉じる',en:'Close',ko:'닫기',es:'Cerrar',fr:'Fermer',zh:'关闭',zht:'關閉',pt:'Fechar',de:'Schließen',it:'Chiudi'},
  pair:{ja:'言語ペア',en:'Language pair',ko:'언어 쌍',es:'Par de idiomas',fr:'Paire de langues',zh:'语言对',zht:'語言對',pt:'Par de línguas',de:'Sprachpaar',it:'Coppia di lingue'},
  pairAll:{ja:'すべて',en:'All',ko:'전체',es:'Todos',fr:'Tous',zh:'全部',zht:'全部',pt:'Todas',de:'Alle',it:'Tutte'},
  detail:{ja:'詳細',en:'Details',ko:'상세',es:'Detalles',fr:'Détails',zh:'详情',zht:'詳情',pt:'Detalhes',de:'Details',it:'Dettagli'},
  loading:{ja:'読み込み中…',en:'Loading…',ko:'불러오는 중…',es:'Cargando…',fr:'Chargement…',zh:'加载中…',zht:'載入中…',pt:'Carregando…',de:'Lädt…',it:'Caricamento…'},
  hint:{ja:'ドラッグで移動 · タップで単語を選ぶ',en:'Drag to move · tap a word to select',ko:'드래그로 이동 · 단어를 탭하여 선택',es:'Arrastra para moverte · toca una palabra',fr:'Glissez pour bouger · touchez un mot',zh:'拖动移动 · 点按单词选择',zht:'拖動移動 · 點按單詞選擇',pt:'Arraste para mover · toque numa palavra',de:'Ziehen zum Bewegen · Wort antippen',it:'Trascina per muoverti · tocca una parola'},
  langsSuffix:{ja:'言語',en:'languages',ko:'개 언어',es:'idiomas',fr:'langues',zh:'种语言',zht:'種語言',pt:'línguas',de:'Sprachen',it:'lingue'},
  basis:{ja:'配置の根拠 — 区画はジャンル（出典の部屋の関係順）／中心からの距離は収録言語数（多いほど中心）／高さはジャンル内の分類',
    en:'Layout basis — Districts are genres (ordered by how the source rooms relate) / Distance from the centre = number of languages recorded (more = closer in) / Height = category within the genre',
    ko:'배치 근거 — 구역은 장르(출처 방들의 관계 순) / 중심에서의 거리는 수록 언어 수(많을수록 중심) / 높이는 장르 내 분류',
    es:'Base de la disposición — Los distritos son géneros (ordenados por la relación entre las salas de origen) / La distancia al centro = número de idiomas registrados (más = más cerca) / La altura = la categoría dentro del género',
    fr:'Base de la disposition — Les districts sont les genres (ordonnés selon les liens entre les salles sources) / La distance au centre = le nombre de langues enregistrées (plus il y en a, plus c\u2019est central) / La hauteur = la catégorie dans le genre',
    zh:'布局依据 — 分区为类别（按来源房间的关联顺序）／离中心距离＝收录语言数（越多越靠中心）／高度＝类别内的分类',
    zht:'佈局依據 — 分區為類別（按來源房間的關聯順序）／離中心距離＝收錄語言數（越多越靠中心）／高度＝類別內的分類',
    pt:'Base da disposição — Os distritos são géneros (ordenados pela relação entre as salas de origem) / A distância ao centro = número de línguas registadas (mais = mais perto do centro) / A altura = a categoria dentro do género',
    de:'Grundlage der Anordnung — Bezirke sind Genres (geordnet nach den Beziehungen der Herkunftsräume) / Abstand zur Mitte = Zahl der erfassten Sprachen (mehr = näher zur Mitte) / Höhe = Kategorie innerhalb des Genres',
    it:'Base della disposizione — I distretti sono generi (ordinati secondo le relazioni tra le stanze di origine) / La distanza dal centro = numero di lingue registrate (più sono, più è centrale) / L\u2019altezza = la categoria nel genere'}
};
function curLang(){
  var l = localStorage.getItem('vocab-lang') || 'ja';
  return LANGS.indexOf(l) >= 0 ? l : 'ja';
}
function curLearn(){
  var l = localStorage.getItem('vocab-learn') || 'en';
  return LANGS.indexOf(l) >= 0 ? l : 'en';
}
function T(k){ var s = UI[k]; var l = curLang(); return (s && (s[l] || s.en)) || k; }

/* ---------------- deterministic layout ---------------- */
var GENRE_ORDER = ['brain','papers','free-atlas',
  'film','anime','anime-song','sound-singer','sound-song',
  'cocktails','medicine-ing','medicine-sym','medicine-supp','tobacco',
  'hands-sign','hands-world','hands-phrase','manner',
  'cosmos-const','cosmos-body','cosmos-dso','cosmos-sat'];
var GN = {};
window.VOCAB_GENRES.forEach(function(g){ GN[g.k] = g; });
var DATA = window.VOCAB_DATA;
function langCount(e){ var c = 0; for (var k in e.n) if (e.n[k]) c++; return c; }
function hash01(str){
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = (h * 0x01000193) >>> 0; }
  return (h >>> 0) / 4294967296;
}
function vidNum(vid){ var n = parseInt(String(vid).replace(/\D/g, ''), 10); return isNaN(n) ? 0 : n; }

/* group entries per genre, in data order */
var byGenre = {};
GENRE_ORDER.forEach(function(k){ byGenre[k] = []; });
DATA.forEach(function(e){ if (byGenre[e.g]) byGenre[e.g].push(e); });

/* height levels: distinct "s" values per genre, ordered by frequency desc, then string asc */
var heightInfo = {};   // genre -> {levels: Map value->level, k, maxH}
GENRE_ORDER.forEach(function(k){
  var cnt = {};
  byGenre[k].forEach(function(e){ var v = (e.s == null ? '' : String(e.s)); cnt[v] = (cnt[v] || 0) + 1; });
  var vals = Object.keys(cnt).sort(function(a, b){
    if (cnt[b] !== cnt[a]) return cnt[b] - cnt[a];
    return a < b ? -1 : (a > b ? 1 : 0);
  });
  var lv = {};
  vals.forEach(function(v, i){ lv[v] = i; });
  var kk = vals.length;
  heightInfo[k] = { levels: lv, k: kk, maxH: kk <= 1 ? 0 : Math.min(26, 2.5 * kk) };
});
function heightFor(e){
  var hi = heightInfo[e.g]; if (!hi || hi.k <= 1) return 0;
  var v = (e.s == null ? '' : String(e.s));
  var L = hi.levels[v]; if (L == null) return 0;
  return (L / (hi.k - 1)) * hi.maxH;
}

/* district radii + greedy deterministic packing (largest first) */
var districts = GENRE_ORDER.map(function(k){
  return { k: k, n: byGenre[k].length, r: 14 + Math.sqrt(byGenre[k].length) * 5.2, cx: 0, cz: 0 };
});
(function pack(){
  var sorted = districts.slice().sort(function(a, b){ return b.r - a.r; });
  var placed = [];
  sorted.forEach(function(d, di){
    if (di === 0){ placed.push(d); return; }
    var best = null, scales = [1.0, 1.12, 1.25, 1.4];
    for (var si = 0; si < scales.length && !best; si++){
      for (var j = 0; j < placed.length; j++){
        for (var ai = 0; ai < 48; ai++){
          var a = ai / 48 * Math.PI * 2;
          var dist = (placed[j].r + d.r + 10) * scales[si];
          var x = placed[j].cx + Math.cos(a) * dist;
          var z = placed[j].cz + Math.sin(a) * dist;
          var ok = true;
          for (var q = 0; q < placed.length; q++){
            var dx = x - placed[q].cx, dz = z - placed[q].cz;
            if (Math.sqrt(dx * dx + dz * dz) < (placed[q].r + d.r) * 0.8 + 6){ ok = false; break; }
          }
          if (!ok) continue;
          var score = Math.sqrt(x * x + z * z);
          if (!best || score < best.score) best = { x: x, z: z, score: score };
        }
      }
    }
    if (!best){
      var rr = 0;
      placed.forEach(function(p){ rr = Math.max(rr, Math.sqrt(p.cx * p.cx + p.cz * p.cz) + p.r); });
      var ga = di * 2.399963229728653;
      best = { x: Math.cos(ga) * (rr + d.r + 20), z: Math.sin(ga) * (rr + d.r + 20) };
    }
    d.cx = best.x; d.cz = best.z; placed.push(d);
  });
})();
/* recentre: shift all district centres so the whole map's bounding centre is the origin */
(function recentre(){
  var minX = 1e18, maxX = -1e18, minZ = 1e18, maxZ = -1e18;
  districts.forEach(function(d){
    minX = Math.min(minX, d.cx - d.r); maxX = Math.max(maxX, d.cx + d.r);
    minZ = Math.min(minZ, d.cz - d.r); maxZ = Math.max(maxZ, d.cz + d.r);
  });
  var ox = (minX + maxX) / 2, oz = (minZ + maxZ) / 2;
  districts.forEach(function(d){ d.cx -= ox; d.cz -= oz; });
})();
var distByKey = {};
districts.forEach(function(d){ distByKey[d.k] = d; });
var MAP_R = 0;
districts.forEach(function(d){ MAP_R = Math.max(MAP_R, Math.sqrt(d.cx * d.cx + d.cz * d.cz) + d.r); });

/* entry positions: radius band by language count, golden-angle spread, hash within band */
var POS = new Float32Array(DATA.length * 3);
var META = new Array(DATA.length);
DATA.forEach(function(e, idx){
  var d = distByKey[e.g];
  META[idx] = { vid: e.vid, g: e.g, c: langCount(e), s: (e.s == null ? '' : String(e.s)) };
});
GENRE_ORDER.forEach(function(k){
  var d = distByKey[k];
  var list = byGenre[k].map(function(e){ return DATA.indexOf(e); });
  list.sort(function(a, b){
    if (META[b].c !== META[a].c) return META[b].c - META[a].c;
    return vidNum(META[a].vid) - vidNum(META[b].vid);
  });
  list.forEach(function(idx, i){
    var e = DATA[idx], c = META[idx].c;
    var bandLo = (10 - c) / 10, bandHi = (11 - c) / 10;
    var frac = bandLo + hash01(e.vid + '#r') * (bandHi - bandLo);
    var rad = d.r * frac;
    var ang = i * 2.399963229728653 + hash01(e.vid) * 0.9;
    POS[idx * 3]     = d.cx + Math.cos(ang) * rad;
    POS[idx * 3 + 1] = heightFor(e);
    POS[idx * 3 + 2] = d.cz + Math.sin(ang) * rad;
  });
});

/* ---------------- DOM ---------------- */
var root = document.getElementById('mapView');
root.innerHTML =
  '<div class="vm-stage"></div>' +
  '<div class="vm-top">' +
    '<div class="vm-seg" role="tablist">' +
      '<button class="vm-btn vm-on" data-vm="over"></button>' +
      '<button class="vm-btn" data-vm="walk"></button>' +
    '</div>' +
    '<div class="vm-topright">' +
      '<button class="vm-btn" data-vm="full"></button>' +
      '<button class="vm-btn" data-vm="close"></button>' +
    '</div>' +
  '</div>' +
  '<div class="vm-pair"><span class="vm-pairlab"></span><span class="vm-pairsel"><select class="vm-sel" id="vmPairA"></select><select class="vm-sel" id="vmPairB"></select></span><span class="vm-paircount"></span></div>' +
  '<div class="vm-hint"></div>' +
  '<div class="vm-basis"></div>' +
  '<div class="vm-card" hidden>' +
    '<button class="vm-cardx" aria-label="×">×</button>' +
    '<div class="vm-cgenre"></div>' +
    '<div class="vm-cword"></div>' +
    '<div class="vm-clearn"></div>' +
    '<div class="vm-cmeta"></div>' +
    '<button class="vm-cdetail"></button>' +
  '</div>' +
  '<div class="vm-loading"></div>';
var $ = function(sel){ return root.querySelector(sel); };
var stageEl = $('.vm-stage'), cardEl = $('.vm-card');

/* ---------------- three.js scene ---------------- */
var renderer, scene, camera, points, glowSprite, rafId = null, built = false;
var baseColor = new Float32Array(DATA.length * 3);
var baseSize = new Float32Array(DATA.length);
var pairA = null, pairB = null, pairActive = false;
function hexRGB(hex){
  var n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
function buildScene(){
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  stageEl.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0B1026);
  scene.fog = new THREE.Fog(0x0B1026, MAP_R * 1.6, MAP_R * 5.6);
  camera = new THREE.PerspectiveCamera(58, 1, 0.5, MAP_R * 9);
  over.dist = fitDist();

  var geo = new THREE.BufferGeometry();
  var colors = new Float32Array(DATA.length * 3);
  var alphas = new Float32Array(DATA.length);
  var sizes = new Float32Array(DATA.length);
  DATA.forEach(function(e, i){
    var g = GN[e.g], rgb = hexRGB(g.c || '#FFFFFF');
    var c = META[i].c, mix = 0.05 + 0.38 * (c / 10);
    baseColor[i * 3]     = rgb[0] + (1 - rgb[0]) * mix;
    baseColor[i * 3 + 1] = rgb[1] + (1 - rgb[1]) * mix;
    baseColor[i * 3 + 2] = rgb[2] + (1 - rgb[2]) * mix;
    colors[i * 3] = baseColor[i * 3]; colors[i * 3 + 1] = baseColor[i * 3 + 1]; colors[i * 3 + 2] = baseColor[i * 3 + 2];
    alphas[i] = 0.42 + 0.45 * (c / 10);
    baseSize[i] = 7 + c * 1.1;
    sizes[i] = baseSize[i];
  });
  geo.setAttribute('position', new THREE.BufferAttribute(POS, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  var mat = new THREE.ShaderMaterial({
    uniforms: { uPR: { value: Math.min(window.devicePixelRatio || 1, 2) } },
    vertexShader: [
      'attribute vec3 aColor; attribute float aAlpha; attribute float aSize;',
      'varying vec3 vColor; varying float vAlpha; uniform float uPR;',
      'void main(){ vColor = aColor; vAlpha = aAlpha;',
      ' vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      ' float ps = aSize * uPR * (340.0 / -mv.z);',
      ' gl_PointSize = clamp(ps, 1.5 * uPR, 90.0 * uPR);',
      ' gl_Position = projectionMatrix * mv; }'
    ].join('\n'),
    fragmentShader: [
      'varying vec3 vColor; varying float vAlpha;',
      'void main(){ vec2 uv = gl_PointCoord - vec2(0.5); float d = length(uv);',
      ' float a = smoothstep(0.5, 0.06, d) * vAlpha; if (a < 0.012) discard;',
      ' gl_FragColor = vec4(vColor, a); }'
    ].join('\n'),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  /* ground disc */
  var disc = new THREE.Mesh(
    new THREE.CircleGeometry(MAP_R * 1.12, 72),
    new THREE.MeshBasicMaterial({ color: 0x0E1434, transparent: true, opacity: 0.85 })
  );
  disc.rotation.x = -Math.PI / 2; disc.position.y = -0.6;
  scene.add(disc);

  /* district territory discs, rings + labels */
  districts.forEach(function(d){
    var g = GN[d.k];
    var terr = new THREE.Mesh(
      new THREE.CircleGeometry(d.r, 48),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(g.c), transparent: true, opacity: 0.055, depthWrite: false })
    );
    terr.rotation.x = -Math.PI / 2; terr.position.set(d.cx, 0.12, d.cz);
    scene.add(terr);
    var pts = [];
    for (var i = 0; i <= 96; i++){
      var a = i / 96 * Math.PI * 2;
      pts.push(new THREE.Vector3(d.cx + Math.cos(a) * d.r, 0.3, d.cz + Math.sin(a) * d.r));
    }
    var ring = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: new THREE.Color(g.c), transparent: true, opacity: 0.5 })
    );
    scene.add(ring);
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    var cx2 = cv.getContext('2d');
    cx2.font = '700 44px sans-serif'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
    cx2.shadowColor = 'rgba(0,0,0,0.9)'; cx2.shadowBlur = 10;
    cx2.fillStyle = '#F2ECDC';
    cx2.fillText((g.n[curLang()] || g.n.en || d.k), 256, 44);
    cx2.font = '400 32px sans-serif'; cx2.fillStyle = 'rgba(242,236,220,0.75)';
    cx2.fillText(d.n.toLocaleString() + ' ' + (window.VOCAB_UI.wordsUnit[curLang()] || 'words'), 256, 92);
    var tex = new THREE.CanvasTexture(cv);
    var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    var w = Math.max(70, Math.min(230, d.r * 1.05));
    spr.scale.set(w, w / 4, 1);
    spr.position.set(d.cx, heightInfo[d.k].maxH + 30, d.cz);
    spr.name = 'label-' + d.k;
    scene.add(spr);
  });

  /* selection glow (soft sprite, not a ring) */
  var gc = document.createElement('canvas'); gc.width = gc.height = 128;
  var g2 = gc.getContext('2d');
  var grad = g2.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,214,110,0.95)');
  grad.addColorStop(0.35, 'rgba(255,190,80,0.45)');
  grad.addColorStop(1, 'rgba(255,190,80,0)');
  g2.fillStyle = grad; g2.fillRect(0, 0, 128, 128);
  glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glowSprite.visible = false;
  scene.add(glowSprite);

  built = true;
  resize();
}

/* ---------------- camera control (overview orbit / walk, with inertia) ---------------- */
var viewMode = 'over';
function fitDist(){
  var w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
  var aspect = Math.max(0.3, w / h);
  var t = Math.tan((58 / 2) * Math.PI / 180);
  var dH = MAP_R / (t * aspect), dV = MAP_R / t;
  return Math.max(dH * 0.62, dV * 0.72) * 1.06;
}
var over = { theta: 0.7, phi: 0.55, dist: 1200, tx: 0, ty: 0, tz: 0, vTheta: 0, vPhi: 0, vDist: 0 };
var walk = { x: 0, z: MAP_R * 0.92, heading: 0, pitch: 0.02, y: 15, vF: 0, vTurn: 0 };
var tweens = [];
function tween(obj, prop, to, dur, done){
  tweens = tweens.filter(function(t){ return !(t.obj === obj && t.prop === prop); });
  tweens.push({ obj: obj, prop: prop, from: obj[prop], to: to, t: 0, dur: dur, done: done });
}
function stepTweens(dt){
  for (var i = tweens.length - 1; i >= 0; i--){
    var t = tweens[i]; t.t += dt;
    var f = Math.min(1, t.t / t.dur), e = 1 - Math.pow(1 - f, 3);
    t.obj[t.prop] = t.from + (t.to - t.from) * e;
    if (f >= 1){ tweens.splice(i, 1); if (t.done) t.done(); }
  }
}
function applyCamera(){
  if (viewMode === 'over'){
    var sp = Math.sin(over.phi), y = Math.cos(over.phi);
    camera.position.set(
      over.tx + over.dist * sp * Math.sin(over.theta),
      over.ty + over.dist * y,
      over.tz + over.dist * sp * Math.cos(over.theta));
    camera.lookAt(over.tx, over.ty, over.tz);
  } else {
    camera.position.set(walk.x, walk.y, walk.z);
    var look = new THREE.Vector3(
      walk.x - Math.sin(walk.heading) * Math.cos(walk.pitch),
      walk.y + Math.sin(walk.pitch) * 60,
      walk.z - Math.cos(walk.heading) * Math.cos(walk.pitch));
    camera.lookAt(look);
  }
}
function resize(){
  if (!renderer) return;
  if (fsFallback) fitFallbackFrame();
  var w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
/* Refit on every geometry signal (2026-12-23): window resize alone misses
   device rotation in some WebViews and the mobile browser chrome
   show/hide cycle, so orientationchange and visualViewport resize feed
   the same refit. The 3D canvas, the HUD (inset-anchored CSS) and the
   fallback frame all follow the real visible size. */
function refitSoon(){ resize(); setTimeout(resize, 60); setTimeout(resize, 300); }
window.addEventListener('resize', refitSoon);
window.addEventListener('orientationchange', refitSoon);
if (window.visualViewport) window.visualViewport.addEventListener('resize', refitSoon);
document.addEventListener('fullscreenchange', refitSoon);
document.addEventListener('webkitfullscreenchange', refitSoon);

/* Detail modal reparenting (fullscreen fix, same pattern as MEDICINE):
   #modalWrap is a sibling of #mapView in the page DOM, and app.js opens it
   there. While #mapView is the fullscreen element, only its subtree reaches
   the top layer, so the modal opened behind the map and could not be seen
   or tapped. While fullscreen is on, lend #modalWrap to #mapView; when
   fullscreen ends, put it back at its exact original parent + position.
   Safe for the modal's position:fixed CSS: measured in fullscreen,
   #mapView and its ancestors (body/html) all compute transform/filter/
   perspective to none, so the fixed containing block stays the viewport.
   Normal (non-fullscreen) DOM and behaviour are untouched. */
var modalWrapEl = document.getElementById('modalWrap');
var modalHome = null;   /* {parent, next} captured just before the first move */

/* Fullscreen, two paths (2026-12-23, same pattern as MEDICINE):
   1. native Fullscreen API (requestFullscreen / webkitRequestFullscreen);
   2. pseudo-fullscreen fallback for environments with no element
      fullscreen (iPhone Safari / in-app WebViews): the map is already a
      fixed inset-0 overlay, so the fallback pins it to the *visible*
      viewport (visualViewport / dvh sizing in vocab-map.css +
      fitFallbackFrame below), marks it .vm-fs-fallback, and arms a
      history entry so the device back button leaves it like native
      fullscreen. The z-index stays 1000 on purpose: the fixed STUDIO
      pill (#studioBtn, z-index 900) stays covered by the map on both
      paths, and #modalWrap (z-index 1200) — lent into the map root
      while either path is on — paints above the canvas.
   fsOn() is the single state every consumer (modal lending, the full
   button, closeMap) reads, so both paths behave identically. */
var fsFallback = false, fsHistArmed = false, fsSelfPop = false;
function fsNativeEl(){ return document.fullscreenElement || document.webkitFullscreenElement || null; }
function fsOn(){ return !!(fsNativeEl() || fsFallback); }
/* Route selection (2026-12-23, swipe-exit fix): (1) iOS / iPadOS
   Safari exits native fullscreen on a downward swipe from the top
   edge — a browser gesture no page code can suppress — and that
   swipe is this map's main drag, so on Apple touch devices the
   fallback frame is taken from the start. Detection is
   capability-based: iPadOS 13+ sends a desktop Mac UA, but its
   platform is MacIntel WITH multi-touch, while a real Mac reports
   maxTouchPoints 0. (2) A native request can also "succeed" in an
   in-app WebView while the map never actually fills the viewport,
   leaving the state claiming fullscreen over an embedded view
   (user report, 2026-12-23, COSMOS): entry is judged by measurement
   in enterFs below — if the map does not cover the visible viewport
   shortly after entry, the native route counts as failed and the
   fallback frame takes over, so fsOn() always matches reality. */
function fsTouchIOS(){
  var p = navigator.platform || '', ua = navigator.userAgent || '';
  if (/iP(hone|ad|od)/.test(p) || /iP(hone|ad|od)/.test(ua)) return true;
  return p === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
}
function fsCoversVp(el){
  if (!el) return false;
  var r = el.getBoundingClientRect();
  var vv = window.visualViewport;
  var W = vv ? vv.width : window.innerWidth, H = vv ? vv.height : window.innerHeight;
  return r.width >= W - 8 && r.height >= H - 8 && Math.abs(r.left) <= 8 && Math.abs(r.top) <= 8;
}
function fsDisplayFull(){ try{ return !window.matchMedia || window.matchMedia('(display-mode: fullscreen)').matches; }catch(e){ return true; } }
function fitFallbackFrame(){
  if (!fsFallback) return;
  var vv = window.visualViewport;
  if (vv){
    root.style.width = Math.round(vv.width) + 'px';
    root.style.height = Math.round(vv.height) + 'px';
  }
}
function syncModalHome(){
  if (!modalWrapEl) return;
  if (fsNativeEl() === root || fsFallback){
    if (modalWrapEl.parentNode !== root){
      if (!modalHome) modalHome = { parent: modalWrapEl.parentNode, next: modalWrapEl.nextSibling };
      root.appendChild(modalWrapEl);
    }
  } else if (modalHome && modalWrapEl.parentNode !== modalHome.parent){
    if (modalHome.next && modalHome.next.parentNode === modalHome.parent){
      modalHome.parent.insertBefore(modalWrapEl, modalHome.next);
    } else {
      modalHome.parent.appendChild(modalWrapEl);
    }
  }
}
document.addEventListener('fullscreenchange', syncModalHome);
document.addEventListener('webkitfullscreenchange', syncModalHome);
/* The full button's label is state display: it must read as the
   action it will actually perform, so it follows fsOn() on every
   transition (fallback enter/exit here, native transitions via the
   fullscreenchange listeners below). Measured 2026-12-23: the label
   stayed on the enter text while fullscreen was on. */
function syncFsBtn(){
  var b = root.querySelector('[data-vm="full"]');
  if (b) b.textContent = T(fsOn() ? 'fullExit' : 'full');
}
document.addEventListener('fullscreenchange', syncFsBtn);
document.addEventListener('webkitfullscreenchange', syncFsBtn);
function enterFsFallback(){
  if (fsFallback) return;
  fsFallback = true;
  root.classList.add('vm-fs-fallback');
  syncFsBtn();
  fitFallbackFrame();
  syncModalHome();
  try { history.pushState({ vmfs: true }, ''); fsHistArmed = true; } catch (e) {}
  refitSoon();
}
function exitFsFallback(fromPop){
  if (!fsFallback) return;
  fsFallback = false;
  root.classList.remove('vm-fs-fallback');
  syncFsBtn();
  root.style.width = ''; root.style.height = '';
  syncModalHome();
  if (fsHistArmed && !fromPop){
    fsHistArmed = false; fsSelfPop = true;
    try { history.back(); } catch (e) {}
  } else if (fromPop){ fsHistArmed = false; }
  refitSoon();
}
function enterFs(){
  if (fsOn()) return;
  if (fsTouchIOS()){ enterFsFallback(); return; }
  syncModalHome();
  var p = null;
  try {
    if (root.requestFullscreen) p = root.requestFullscreen();
    else if (root.webkitRequestFullscreen) p = root.webkitRequestFullscreen();
  } catch (e) { p = null; }
  if (p && p.catch) p.catch(function(){ enterFsFallback(); });
  else if (!root.requestFullscreen && !root.webkitRequestFullscreen) enterFsFallback();
  setTimeout(syncModalHome, 400);
  /* Reality check (see the route-selection note above): native
     engaged on paper but the map does not cover the viewport —
     leave native and take the fallback frame. */
  setTimeout(function(){
    if (fsFallback) return;
    if (fsNativeEl() === root && !(fsCoversVp(root) && fsDisplayFull())){
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      enterFsFallback();
    }
  }, 700);
}
function exitFs(){
  if (fsNativeEl()){
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  } else if (fsFallback){ exitFsFallback(false); }
}
window.addEventListener('popstate', function(){
  if (fsSelfPop){ fsSelfPop = false; return; }
  if (fsFallback) exitFsFallback(true);
});

/* pointer handling: drag = move (main), pinch = zoom/forward, tap = select */
var ptrs = {}, dragMoved = 0, downAt = 0, lastPinch = 0, lastPinchMid = null, lastTap = null;
/* Common map grammar helpers (2026-12-23, shared with the other
   STUDIO 3D maps): focal zoom — the world point under the gesture
   centre stays under it — and two-finger pan of the orbit target. */
var _fv = null, _fn = null;
function focalPointOver(cx, cy){
  if (!camera || !renderer) return null;
  var rect = renderer.domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  if (!_fv){ _fv = new THREE.Vector3(); _fn = new THREE.Vector3(); }
  _fv.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1, 0.5)
    .unproject(camera).sub(camera.position).normalize();
  camera.getWorldDirection(_fn);
  var denom = _fv.dot(_fn);
  if (Math.abs(denom) < 1e-6) return null;
  var t = new THREE.Vector3(over.tx, over.ty, over.tz).sub(camera.position).dot(_fn) / denom;
  return camera.position.clone().addScaledVector(_fv, t);
}
function clampTarget(){
  var m = MAP_R * 1.2, l = Math.hypot(over.tx, over.ty, over.tz);
  if (l > m){ over.tx *= m / l; over.ty *= m / l; over.tz *= m / l; }
}
function focalShiftOver(factor, cx, cy){
  var W = focalPointOver(cx, cy);
  if (!W) return;
  var k = 1 - factor;
  over.tx += (W.x - over.tx) * k; over.ty += (W.y - over.ty) * k; over.tz += (W.z - over.tz) * k;
  clampTarget();
}
function panOverBy(dx, dy){
  if (!camera) return;
  var right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
  var up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
  var f = over.dist * 0.0016;
  over.tx += (-dx * right.x + dy * up.x) * f;
  over.ty += (-dx * right.y + dy * up.y) * f;
  over.tz += (-dx * right.z + dy * up.z) * f;
  clampTarget();
}
function stagePos(ev){
  var r = renderer.domElement.getBoundingClientRect();
  return { x: ev.clientX - r.left, y: ev.clientY - r.top, w: r.width, h: r.height };
}
function bindPointer(){
  var el = renderer.domElement;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', function(ev){
    try { el.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic / already-released pointers */ }
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    if (Object.keys(ptrs).length === 1){ dragMoved = 0; downAt = ev.timeStamp; }
    if (Object.keys(ptrs).length === 2){
      var ps = Object.values(ptrs);
      lastPinch = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      lastPinchMid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
    }
  });
  el.addEventListener('pointermove', function(ev){
    if (!ptrs[ev.pointerId]) return;
    var prev = ptrs[ev.pointerId];
    var dx = ev.clientX - prev.x, dy = ev.clientY - prev.y;
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var n = Object.keys(ptrs).length;
    if (n === 2){
      var ps = Object.values(ptrs);
      var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      var dd = d - lastPinch; lastPinch = d;
      var mid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
      dragMoved += Math.abs(dd);
      if (viewMode === 'over'){
        var oldDist = over.dist;
        over.vDist = -dd * over.dist * 0.0035; over.dist = clampDist(over.dist * (1 - dd * 0.0035));
        /* focal pinch + two-finger pan (common map grammar,
           2026-12-23): zoom toward the pinch centre, and the
           midpoint's own movement pans the orbit target */
        if (over.dist !== oldDist) focalShiftOver(over.dist / oldDist, mid.x, mid.y);
        if (lastPinchMid) panOverBy(mid.x - lastPinchMid.x, mid.y - lastPinchMid.y);
      }
      else { walk.vF += dd * 0.3; }
      lastPinchMid = mid;
      return;
    }
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (viewMode === 'over'){
      over.theta -= dx * 0.0052; over.phi = clamp(over.phi - dy * 0.0052, 0.12, 1.45);
      over.vTheta = -dx * 0.0052 * 60; over.vPhi = -dy * 0.0052 * 60;
    } else {
      walk.heading -= dx * 0.0042; walk.vTurn = -dx * 0.0042 * 60;
      walk.vF += -dy * 0.55;
      walk.pitch = clamp(walk.pitch - dy * 0.0006, -0.35, 0.5);
    }
  });
  function endPtr(ev){
    var wasTap = Object.keys(ptrs).length === 1 && dragMoved < 8 && (ev.timeStamp - downAt) < 450;
    delete ptrs[ev.pointerId];
    if (wasTap){
      /* double-tap = reset to the default view (common map
         grammar, 2026-12-23) */
      var now = ev.timeStamp; /* event time, not handler time */
      if (lastTap && now - lastTap.t < 320 && Math.hypot(ev.clientX - lastTap.x, ev.clientY - lastTap.y) < 48){
        lastTap = null;
        resetView();
        return;
      }
      lastTap = { t: now, x: ev.clientX, y: ev.clientY };
      handleTap(ev);
    }
  }
  el.addEventListener('pointerup', endPtr);
  el.addEventListener('pointercancel', function(ev){ delete ptrs[ev.pointerId]; });
  el.addEventListener('wheel', function(ev){
    ev.preventDefault();
    if (viewMode === 'over'){
      var oldDist = over.dist;
      over.dist = clampDist(over.dist * (1 + ev.deltaY * 0.0011));
      if (over.dist !== oldDist) focalShiftOver(over.dist / oldDist, ev.clientX, ev.clientY);
    }
    else { walk.vF += -ev.deltaY * 0.3; }
  }, { passive: false });
}
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
function clampDist(d){ return clamp(d, 26, MAP_R * 4.6); }

/* Double-tap reset (common map grammar, 2026-12-23): ease back to
   the view the map opens with — over: theta 0.7 / phi 0.55 / dist
   1200 around the origin; walk: the entry point and heading. */
var OVER_HOME = { theta: 0.7, phi: 0.55, dist: 1200 };
function resetView(){
  if (viewMode === 'over'){
    over.vTheta = 0; over.vPhi = 0; over.vDist = 0;
    tween(over, 'theta', OVER_HOME.theta, 0.65);
    tween(over, 'phi', OVER_HOME.phi, 0.65);
    tween(over, 'dist', OVER_HOME.dist, 0.65);
    tween(over, 'tx', 0, 0.65); tween(over, 'ty', 0, 0.65); tween(over, 'tz', 0, 0.65);
  } else {
    walk.vF = 0; walk.vTurn = 0;
    tween(walk, 'x', 0, 0.65); tween(walk, 'z', MAP_R * 0.92, 0.65);
    tween(walk, 'heading', 0, 0.65); tween(walk, 'pitch', 0.02, 0.65);
  }
}

/* inertia + render loop */
var lastT = 0;
function animate(ts){
  rafId = requestAnimationFrame(animate);
  var dt = Math.min(0.05, lastT ? (ts - lastT) / 1000 : 0.016); lastT = ts;
  stepTweens(dt);
  var decay = Math.exp(-3.2 * dt);
  if (!Object.keys(ptrs).length){
    if (viewMode === 'over'){
      over.theta += over.vTheta * dt; over.phi = clamp(over.phi + over.vPhi * dt, 0.12, 1.45);
      over.dist = clampDist(over.dist + over.vDist * dt * 60);
      over.vTheta *= decay; over.vPhi *= decay; over.vDist *= decay;
    } else {
      walk.heading += walk.vTurn * dt; walk.vTurn *= decay;
    }
  }
  if (viewMode === 'walk'){
    walk.vF = clamp(walk.vF, -60, 60);
    var sp = walk.vF * dt * 14;
    walk.x += -Math.sin(walk.heading) * sp;
    walk.z += -Math.cos(walk.heading) * sp;
    walk.vF *= Math.exp(-2.6 * dt);
    var rr = Math.sqrt(walk.x * walk.x + walk.z * walk.z), maxR = MAP_R * 1.1;
    if (rr > maxR){ walk.x *= maxR / rr; walk.z *= maxR / rr; }
  }
  if (glowSprite && glowSprite.visible){
    var s = 26 + Math.sin(ts * 0.005) * 5;
    glowSprite.scale.set(s, s, 1);
  }
  applyCamera();
  renderer.render(scene, camera);
}

/* ---------------- picking + selection card ---------------- */
var selected = -1;
function nameFor(e, want){
  if (e.n[want]) return { t: e.n[want], l: want };
  var order = ['en','ja','ko','es','fr','zh','zht','pt','de','it'];
  for (var i = 0; i < order.length; i++) if (e.n[order[i]]) return { t: e.n[order[i]], l: order[i] };
  return { t: '', l: want };
}
function handleTap(ev){
  if (!renderer) return;
  var p = stagePos(ev), best = -1, bestD = 30;
  var v = new THREE.Vector3();
  for (var i = 0; i < DATA.length; i++){
    v.set(POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]).project(camera);
    if (v.z > 1 || v.z < -1) continue;
    var sx = (v.x * 0.5 + 0.5) * p.w, sy = (-v.y * 0.5 + 0.5) * p.h;
    var dd = Math.hypot(sx - p.x, sy - p.y);
    if (dd < bestD){ bestD = dd; best = i; }
  }
  if (best < 0){ deselect(); return; }
  if (best === selected){ openDetailFor(META[best].vid); return; }
  select(best);
}
function select(i){
  selected = i;
  var e = DATA[i], g = GN[e.g], lang = curLang(), learn = curLearn();
  var w = nameFor(e, lang), lw = e.n[learn];
  cardEl.querySelector('.vm-cgenre').textContent =
    (g.n[lang] || g.n.en) + ' · ' + (window.VOCAB_ROOM_NAMES[e.r] || e.r) + (e.s ? ' · ' + e.s : '');
  cardEl.querySelector('.vm-cword').textContent = w.t;
  cardEl.querySelector('.vm-clearn').textContent = (learn !== lang && lw)
    ? (window.VOCAB_LANG_NAMES[learn] + ': ' + lw) : '';
  var dots = LANGS.map(function(L){ return e.n[L] ? '●' : '○'; }).join(' ');
  cardEl.querySelector('.vm-cmeta').textContent =
    META[i].c + ' ' + T('langsSuffix') + '  ' + dots;
  cardEl.querySelector('.vm-cdetail').textContent = T('detail');
  cardEl.hidden = false;
  root.classList.add('vm-has-card');
  glowSprite.position.set(POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]);
  glowSprite.visible = true;
  /* camera approaches (grammar: first tap = move closer + card) */
  if (viewMode === 'over'){
    tween(over, 'tx', POS[i * 3], 0.7); tween(over, 'tz', POS[i * 3 + 2], 0.7);
    tween(over, 'ty', POS[i * 3 + 1], 0.7);
    tween(over, 'dist', Math.max(70, over.dist * 0.42), 0.7);
  } else {
    var dx = POS[i * 3] - walk.x, dz = POS[i * 3 + 2] - walk.z;
    var targetHeading = Math.atan2(-dx, -dz);
    tween(walk, 'heading', nearestAngle(walk.heading, targetHeading), 0.7);
  }
}
function nearestAngle(cur, target){
  while (target - cur > Math.PI) target -= Math.PI * 2;
  while (target - cur < -Math.PI) target += Math.PI * 2;
  return target;
}
function deselect(){
  selected = -1;
  cardEl.hidden = true;
  root.classList.remove('vm-has-card');
  if (glowSprite) glowSprite.visible = false;
}
function openDetailFor(vid){
  var b = document.createElement('button');
  b.setAttribute('data-vid', vid);
  b.style.display = 'none';
  document.body.appendChild(b);
  b.click();
  b.remove();
}
cardEl.querySelector('.vm-cdetail').addEventListener('click', function(){
  if (selected >= 0) openDetailFor(META[selected].vid);
});
cardEl.querySelector('.vm-cardx').addEventListener('click', deselect);

/* ---------------- language pair filter ---------------- */
function applyPair(){
  if (!built) return;
  var colAttr = points.geometry.getAttribute('aColor');
  var alAttr = points.geometry.getAttribute('aAlpha');
  var szAttr = points.geometry.getAttribute('aSize');
  var matchCount = 0;
  for (var i = 0; i < DATA.length; i++){
    var e = DATA[i];
    var match = !pairActive || (((!pairA || e.n[pairA]) && (!pairB || e.n[pairB])));
    if (!pairActive || match){
      colAttr.array[i * 3]     = pairActive ? 1.0 : baseColor[i * 3];
      colAttr.array[i * 3 + 1] = pairActive ? 0.78 : baseColor[i * 3 + 1];
      colAttr.array[i * 3 + 2] = pairActive ? 0.30 : baseColor[i * 3 + 2];
      alAttr.array[i] = pairActive ? 1.0 : 0.42 + 0.45 * (META[i].c / 10);
      szAttr.array[i] = baseSize[i] * (pairActive ? 1.35 : 1.0);
      if (pairActive) matchCount++;
    } else {
      colAttr.array[i * 3] = baseColor[i * 3]; colAttr.array[i * 3 + 1] = baseColor[i * 3 + 1]; colAttr.array[i * 3 + 2] = baseColor[i * 3 + 2];
      alAttr.array[i] = 0.07;
      szAttr.array[i] = baseSize[i] * 0.8;
    }
  }
  colAttr.needsUpdate = true; alAttr.needsUpdate = true; szAttr.needsUpdate = true;
  $('.vm-paircount').textContent = pairActive
    ? matchCount.toLocaleString() + ' ' + (window.VOCAB_UI.wordsUnit[curLang()] || 'words') : '';
}
function fillPairSel(sel, val){
  var html = '<option value="">' + T('pairAll') + '</option>';
  LANGS.forEach(function(L){
    html += '<option value="' + L + '"' + (L === val ? ' selected' : '') + '>' + window.VOCAB_LANG_NAMES[L] + '</option>';
  });
  sel.innerHTML = html;
}
function onPairChange(){
  var a = root.querySelector('#vmPairA').value, b = root.querySelector('#vmPairB').value;
  pairA = a || null; pairB = b || null;
  pairActive = !!(pairA || pairB);
  applyPair();
}

/* ---------------- HUD text + controls ---------------- */
function applyTexts(){
  root.querySelector('[data-vm="over"]').textContent = T('overview');
  root.querySelector('[data-vm="walk"]').textContent = T('walk');
  root.querySelector('[data-vm="full"]').textContent = T(fsOn() ? 'fullExit' : 'full');
  root.querySelector('[data-vm="close"]').textContent = T('close');
  $('.vm-pairlab').textContent = T('pair');
  $('.vm-hint').textContent = T('hint');
  $('.vm-basis').textContent = T('basis');
  $('.vm-loading').textContent = T('loading');
  fillPairSel(root.querySelector('#vmPairA'), pairA);
  fillPairSel(root.querySelector('#vmPairB'), pairB);
}
function setViewMode(m){
  viewMode = m;
  root.querySelector('[data-vm="over"]').classList.toggle('vm-on', m === 'over');
  root.querySelector('[data-vm="walk"]').classList.toggle('vm-on', m === 'walk');
  deselect();
  if (m === 'over'){
    tween(over, 'tx', 0, 0.8); tween(over, 'ty', 0, 0.8); tween(over, 'tz', 0, 0.8);
    tween(over, 'dist', fitDist(), 0.8);
  }
}
root.querySelector('[data-vm="over"]').addEventListener('click', function(){ setViewMode('over'); });
root.querySelector('[data-vm="walk"]').addEventListener('click', function(){ setViewMode('walk'); });
root.querySelector('[data-vm="full"]').addEventListener('click', function(){
  if (fsOn()) exitFs(); else enterFs();
});
root.querySelector('[data-vm="close"]').addEventListener('click', function(){
  if (window.VOCAB_MAP_LEAVE) window.VOCAB_MAP_LEAVE();
});
root.querySelector('#vmPairA').addEventListener('change', onPairChange);
root.querySelector('#vmPairB').addEventListener('change', onPairChange);
var langSelEl = document.getElementById('langSel');
if (langSelEl) langSelEl.addEventListener('change', function(){
  applyTexts();
  if (selected >= 0) select(selected);
  /* district label sprites keep the language they were built with; note in RECORD */
});

/* ---------------- open / close ---------------- */
var isOpen = false;
function openMap(){
  isOpen = true;
  if (!built){
    buildScene();
    bindPointer();
  }
  /* pair filter starts unset ("All"); it applies as soon as the user picks a pair */
  applyTexts();
  applyPair();
  $('.vm-loading').style.display = 'none';
  resize();
  applyCamera();
  if (!rafId) { lastT = 0; rafId = requestAnimationFrame(animate); }
}
function closeMap(){
  isOpen = false;
  if (rafId){ cancelAnimationFrame(rafId); rafId = null; }
  exitFs();
  deselect();
}
window.VOCAB_MAP = { open: openMap, close: closeMap };
window.VOCAB_MAP_READY = true;

/* debug/verification surface: the actual computed layout, read by the probe */
window.VOCAB_MAP_DEBUG = {
  positions: POS,
  meta: META,
  districts: districts.map(function(d){ return { k: d.k, cx: d.cx, cz: d.cz, r: d.r, n: d.n }; }),
  heightInfo: heightInfo,
  mapR: MAP_R,
  state: function(){
    return { viewMode: viewMode, selected: selected, pairActive: pairActive,
      fsFallback: fsFallback, fsNative: !!fsNativeEl(), fsOn: fsOn(),
      pairA: pairA, pairB: pairB, built: built, open: isOpen,
      camPos: camera ? [camera.position.x, camera.position.y, camera.position.z] : null,
      walk: { x: walk.x, z: walk.z, heading: walk.heading } };
  },
  selectVid: function(vid){
    for (var i = 0; i < META.length; i++) if (META[i].vid === vid){ select(i); return true; }
    return false;
  },
  setPair: function(a, b){
    root.querySelector('#vmPairA').value = a || '';
    root.querySelector('#vmPairB').value = b || '';
    onPairChange();
  },
  goldCount: function(){
    if (!built || !pairActive) return -1;
    var n = 0;
    for (var i = 0; i < DATA.length; i++){
      var e = DATA[i];
      if ((!pairA || e.n[pairA]) && (!pairB || e.n[pairB])) n++;
    }
    return n;
  },
  screenPos: function(i){
    if (!camera || !renderer) return null;
    var r = renderer.domElement.getBoundingClientRect();
    var v = new THREE.Vector3(POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]).project(camera);
    return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height, behind: v.z > 1 || v.z < -1 };
  },
  attrAt: function(i){
    if (!built) return null;
    var g = points.geometry;
    return {
      color: [g.getAttribute('aColor').array[i * 3], g.getAttribute('aColor').array[i * 3 + 1], g.getAttribute('aColor').array[i * 3 + 2]],
      alpha: g.getAttribute('aAlpha').array[i],
      size: g.getAttribute('aSize').array[i]
    };
  },
  setView: function(m){ setViewMode(m); }
};
})();
