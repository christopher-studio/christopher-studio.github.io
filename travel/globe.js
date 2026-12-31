/* TRAVEL 地球儀 — travel/globe.js (2026-12-26)
 * 旅カードの場所（12か国＋地域・行き先13＝25地点）を、正本地球
 * （earth-canonical.js＝共通3Dライブラリの宇宙グレード正本）の上で
 * 選べる全画面レイヤー。標準（2026-12-25 確定）:
 *  - 国・場所名の検索＋大陸グループ＋件数（初期はグループ見出しのみ）
 *  - 選ぶと地球が最短経路 (quaternion slerp) で滑らかに回って正面に着地
 *  - ズームは場所の広がり (span) に連動
 *  - 着地でリーダーラベル＋場所チップ、「旅カードを開く」で詳細に着地
 * 動きは LayerSpring (rAF＋ばね・慣性)、全画面は LayerFSGuard が所有。
 * three.min.js と地球テクスチャは ART 室のライブ実ファイルを使う
 * （テクスチャは正本 earth-blue-marble.jpg とバイト同一）。 */
(function () {
  'use strict';

  var TG = {
    ja: { find: '場所を探す', searchPh: '場所名で検索', open: '旅カードを開く', reset: '視点をリセット', hint: 'ドラッグで回転 ・ ピンチ／ホイールで拡大 ・ ピンをタップでも選べます', places: '地点', country: '国', loading: '地球を読み込み中…', nogl: 'この端末では3D地球儀を表示できませんでした。ARTの地球儀で開きます。' },
    en: { find: 'Find a place', searchPh: 'Search places', open: 'Open the travel card', reset: 'Reset view', hint: 'Drag to spin · pinch or scroll to zoom · tap a pin to select', places: 'places', country: 'Country', loading: 'Loading the Earth…', nogl: 'The 3D globe could not be shown on this device. Opening the ART globe instead.' },
    ko: { find: '장소 찾기', searchPh: '장소 이름으로 검색', open: '여행 카드 열기', reset: '시점 초기화', hint: '드래그로 회전 · 핀치/휠로 확대 · 핀을 눌러도 선택할 수 있습니다', places: '곳', country: '국가', loading: '지구를 불러오는 중…', nogl: '이 기기에서는 3D 지구본을 표시할 수 없습니다. ART 지구본으로 엽니다.' },
    es: { find: 'Buscar un lugar', searchPh: 'Buscar lugares', open: 'Abrir la tarjeta de viaje', reset: 'Restablecer vista', hint: 'Arrastra para girar · pellizca o usa la rueda para acercar · toca un pin para elegir', places: 'lugares', country: 'País', loading: 'Cargando la Tierra…', nogl: 'No se pudo mostrar el globo 3D en este dispositivo. Se abrirá el globo de ART.' },
    fr: { find: 'Trouver un lieu', searchPh: 'Rechercher un lieu', open: 'Ouvrir la carte de voyage', reset: 'Réinitialiser la vue', hint: 'Glisser pour tourner · pincer ou molette pour zoomer · touchez une épingle pour choisir', places: 'lieux', country: 'Pays', loading: 'Chargement de la Terre…', nogl: 'Le globe 3D n’a pas pu s’afficher sur cet appareil. Ouverture du globe ART.' },
    zh: { find: '找地方', searchPh: '搜索地点', open: '打开旅行卡', reset: '重置视角', hint: '拖动旋转 · 捏合或滚轮缩放 · 点按图钉也可选择', places: '个地点', country: '国家', loading: '正在加载地球…', nogl: '此设备无法显示3D地球仪。将改为打开ART地球仪。' },
    zht: { find: '找地方', searchPh: '搜尋地點', open: '打開旅行卡', reset: '重置視角', hint: '拖動旋轉 · 捏合或滾輪縮放 · 點按圖釘也可選擇', places: '個地點', country: '國家', loading: '正在載入地球…', nogl: '此裝置無法顯示3D地球儀。将改為打開ART地球儀。' },
    pt: { find: 'Encontrar um lugar', searchPh: 'Buscar lugares', open: 'Abrir o cartão de viagem', reset: 'Redefinir vista', hint: 'Arraste para girar · pinça ou roda para ampliar · toque num pin para escolher', places: 'lugares', country: 'País', loading: 'Carregando a Terra…', nogl: 'O globo 3D não pôde ser mostrado neste dispositivo. Abrindo o globo da ART.' },
    de: { find: 'Ort finden', searchPh: 'Orte suchen', open: 'Reisekarte öffnen', reset: 'Ansicht zurücksetzen', hint: 'Ziehen zum Drehen · Pinch oder Rad zum Zoomen · Pin antippen zum Auswählen', places: 'Orte', country: 'Land', loading: 'Erde wird geladen…', nogl: 'Der 3D-Globus konnte auf diesem Gerät nicht angezeigt werden. Der ART-Globus wird geöffnet.' },
    it: { find: 'Trova un luogo', searchPh: 'Cerca luoghi', open: 'Apri la carta di viaggio', reset: 'Reimposta vista', hint: 'Trascina per ruotare · pizzica o rotella per zoomare · tocca un pin per scegliere', places: 'luoghi', country: 'Paese', loading: 'Caricamento della Terra…', nogl: 'Il globo 3D non può essere mostrato su questo dispositivo. Si aprirà il globo di ART.' }
  };

  function lang() { return window.LANG || 'ja'; }
  function tg(k) { var d = TG[lang()] || TG.en; return d[k] || TG.en[k] || ''; }
  function loc(o) { if (!o) return ''; return o[lang()] || o.en || o.ja || ''; }
  function T() { return window.T ? window.T() : {}; }
  function places() { return window.TRAVEL_GLOBE_PLACES || []; }
  function contNames() { return (window.TRAVEL_DATA && window.TRAVEL_DATA.meta && window.TRAVEL_DATA.meta.contNames) || {}; }
  function contOrder() { return (window.TRAVEL_DATA && window.TRAVEL_DATA.meta && window.TRAVEL_DATA.meta.contOrder) || []; }

  /* ---------- DOM ---------- */
  var overlay = null, panel, listEl, searchEl, chipEl, labelEl, hintEl, loadEl, canvasWrap;
  function buildDom() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'tglobe';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="tg-canvas"></div>' +
      '<div class="tg-top"><span class="tg-title"></span><button type="button" class="tg-x" aria-label="Close">✕</button></div>' +
      '<div class="tg-label" hidden><span class="tg-label-name"></span><span class="tg-label-stem"></span></div>' +
      '<div class="tg-chip" hidden><div class="tg-chip-main"><div class="tg-chip-name"></div><div class="tg-chip-sub"></div></div>' +
      '<button type="button" class="tg-open"></button></div>' +
      '<div class="tg-panel"><div class="tg-panel-head"><span class="tg-panel-title"></span><span class="tg-panel-count"></span></div>' +
      '<input type="search" class="tg-search" autocomplete="off"><div class="tg-list"></div></div>' +
      '<div class="tg-foot"><button type="button" class="tg-reset"></button><span class="tg-hint"></span></div>' +
      '<div class="tg-load"></div>';
    document.body.appendChild(overlay);
    canvasWrap = overlay.querySelector('.tg-canvas');
    panel = overlay.querySelector('.tg-panel');
    listEl = overlay.querySelector('.tg-list');
    searchEl = overlay.querySelector('.tg-search');
    chipEl = overlay.querySelector('.tg-chip');
    labelEl = overlay.querySelector('.tg-label');
    hintEl = overlay.querySelector('.tg-hint');
    loadEl = overlay.querySelector('.tg-load');
    overlay.querySelector('.tg-x').addEventListener('click', close);
    overlay.querySelector('.tg-reset').addEventListener('click', function () { resetView(false); });
    overlay.querySelector('.tg-open').addEventListener('click', openCard);
    searchEl.addEventListener('input', function () { buildList(); });
  }

  var openGroups = {};
  function kindLabel(p) {
    var t = T();
    if (p.kind === 'country') return tg('country');
    if (p.kind === 'destination') return t.destB || 'Destination';
    return t.regB || 'Region';
  }
  function buildList() {
    var qv = searchEl.value.trim().toLowerCase();
    var all = places();
    listEl.innerHTML = '';
    contOrder().forEach(function (ck) {
      var inCont = all.filter(function (p) { return p.cont === ck; });
      if (!inCont.length) return;
      var shown = inCont.filter(function (p) {
        if (!qv) return true;
        for (var k in p.name) { if (p.name[k] && p.name[k].toLowerCase().indexOf(qv) >= 0) return true; }
        if (p.countryName) { for (var k2 in p.countryName) { if (p.countryName[k2] && p.countryName[k2].toLowerCase().indexOf(qv) >= 0) return true; } }
        return false;
      });
      if (qv && !shown.length) return;
      var gh = document.createElement('button');
      gh.type = 'button'; gh.className = 'tg-ghead';
      gh.innerHTML = '<span>' + esc(loc(contNames()[ck])) + '</span><span class="tg-gn">' + inCont.length + '</span><span class="tg-gchev">' + ((openGroups[ck] || qv) ? '▾' : '▸') + '</span>';
      gh.addEventListener('click', function () { openGroups[ck] = !openGroups[ck]; buildList(); });
      listEl.appendChild(gh);
      if (!openGroups[ck] && !qv) return;
      shown.forEach(function (p) {
        var row = document.createElement('button');
        row.type = 'button'; row.className = 'tg-row' + (selected && selected.id === p.id ? ' sel' : '');
        row.innerHTML = '<span class="tg-rname">' + esc(loc(p.name)) + '</span><span class="tg-rkind">' + esc(kindLabel(p)) + '</span>';
        row.addEventListener('click', function () { select(p, true); });
        listEl.appendChild(row);
      });
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }

  function refreshTexts() {
    overlay.querySelector('.tg-title').textContent = T().globe || 'Globe';
    overlay.querySelector('.tg-panel-title').textContent = tg('find');
    overlay.querySelector('.tg-panel-count').textContent = places().length + ' ' + tg('places');
    searchEl.placeholder = tg('searchPh');
    overlay.querySelector('.tg-open').textContent = tg('open');
    overlay.querySelector('.tg-reset').textContent = tg('reset');
    hintEl.textContent = tg('hint');
    loadEl.textContent = tg('loading');
  }

  /* ---------- three scene ---------- */
  var THREE = null, renderer, scene, camera, earth, pins = [], raycaster;
  var distSpring = null, DIST_MIN = 1.5, DIST_MAX = 4.4, DIST_HOME = 2.8;
  var raf = null, lastTs = 0, vel = { yaw: 0, pitch: 0 }, dragging = false, lastInteract = 0;
  var glide = null, selected = null, fsHandle = null, built = false;

  /* ---------- boot: verified multi-source loading ----------
   * 欠陥対策 (2026-12-26, 実機 iPad でフォールバック発火):
   * 起動の入力は全て「単一URL・無検証・即あきらめ」だったため、
   * three.min.js の断片配信 (SW キャッシュの保存コピー含む) や
   * 依存スクリプトの断片配信ひとつで即フォールバックになった。
   * 対策: (1) three は同一バイト (r147, md5 ac4679b1…) の複製が
   * /art/ /shared/ /universe/ にあるので、読み込み後に
   * THREE.WebGLRenderer の実在を検証し、ダメなら次の複製へ。
   * /shared/ は金の扉が実機で使っている実績のある経路。
   * (2) ページ読込時に欠けた依存 (LayerSpring 等) は動的に
   * 読み直してから判定する。(3) 失敗段階は lastError に残す。 */
  var bootState = 'idle', bootWaiters = [], bootError = null;
  function threeUsable() {
    return !!(window.THREE && window.THREE.WebGLRenderer && window.THREE.Scene && window.THREE.PerspectiveCamera);
  }
  function loadScriptOnce(src, timeoutMs) {
    return new Promise(function (resolve) {
      var done = false;
      var s = document.createElement('script');
      var timer = setTimeout(function () { finish(false); }, timeoutMs || 20000);
      function finish(ok) { if (done) return; done = true; clearTimeout(timer); resolve(ok); }
      s.src = src;
      s.onload = function () { finish(true); };
      s.onerror = function () { finish(false); };
      document.head.appendChild(s);
    });
  }
  var THREE_SOURCES = ['../shared/three.min.js'];
  function loadThreeVerified() {
    if (threeUsable()) return Promise.resolve(true);
    var chain = Promise.resolve(false);
    THREE_SOURCES.forEach(function (src) {
      chain = chain.then(function (ok) {
        if (ok || threeUsable()) return true;
        return loadScriptOnce(src).then(function () { return threeUsable(); });
      });
    });
    return chain.then(function (ok) { return ok || threeUsable(); });
  }
  var DEP_SOURCES = [
    { global: 'LayerSpring', src: 'spring.js' },
    { global: 'LayerFSGuard', src: 'fs-guard.js' },
    { global: 'buildCanonicalEarth', src: 'earth-canonical.js' },
    { global: 'TRAVEL_GLOBE_PLACES', src: 'globe-places.js' }
  ];
  function ensureDeps() {
    var missing = DEP_SOURCES.filter(function (d) { return !window[d.global]; });
    if (!missing.length) return Promise.resolve(true);
    var chain = Promise.resolve();
    missing.forEach(function (d) {
      chain = chain.then(function () { return loadScriptOnce(d.src); });
    });
    return chain.then(function () {
      return DEP_SOURCES.every(function (d) { return !!window[d.global]; });
    });
  }
  function ensureBoot(cb) {
    if (bootState === 'ready') { cb(true); return; }
    if (bootState === 'loading') { bootWaiters.push(cb); return; }
    bootState = 'loading';
    bootWaiters.push(cb);
    function settle(ok, stage) {
      bootState = ok ? 'ready' : 'idle';
      if (!ok) bootError = stage;
      var ws = bootWaiters; bootWaiters = [];
      ws.forEach(function (w) { w(ok); });
    }
    ensureDeps().then(function (depsOk) {
      if (!depsOk) { settle(false, 'deps'); return; }
      loadThreeVerified().then(function (threeOk) {
        if (!threeOk) { settle(false, 'three'); return; }
        settle(true);
      });
    });
  }

  function dotTexture(color, ring) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 96;
    var g = cv.getContext('2d');
    g.beginPath(); g.arc(48, 48, 30, 0, Math.PI * 2);
    g.fillStyle = color; g.fill();
    g.lineWidth = 7; g.strokeStyle = ring; g.stroke();
    g.beginPath(); g.arc(48, 48, 10, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill();
    var t = new THREE.CanvasTexture(cv);
    return t;
  }

  /* レンダラ生成の段階ラダー: 標準構成が正規の経路で、生成に失敗した
   * 場合だけ端末能力に合わせて段階を落とす (画質の既定は下げない)。
   * 併せて context lost 時は復帰を1回試みる。 */
  var rendererTier = 0;
  function makeRenderer() {
    var tiers = [
      { opts: { antialias: true, alpha: true }, pr: Math.min(window.devicePixelRatio || 1, 2) },
      { opts: { antialias: false, alpha: true }, pr: 1 },
      { opts: { antialias: false, alpha: false, powerPreference: 'low-power' }, pr: 1 }
    ];
    var lastErr = null;
    for (var i = 0; i < tiers.length; i++) {
      try {
        var r = new THREE.WebGLRenderer(tiers[i].opts);
        r.setPixelRatio(tiers[i].pr);
        rendererTier = i;
        r.domElement.addEventListener('webglcontextlost', function (ev) {
          ev.preventDefault();
          bootError = 'context-lost';
          try { r.forceContextRestore(); } catch (e) {}
        });
        return r;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('WebGL unavailable');
  }

  function buildScene() {
    if (built) return; built = true;
    THREE = window.THREE;
    renderer = makeRenderer();
    canvasWrap.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, DIST_HOME);
    earth = buildCanonicalEarth(THREE, 1, {
      textureUrl: '../art/img/earth-blue-marble.jpg',
      sunDirection: new THREE.Vector3(5, 2.2, 4)
    });
    scene.add(earth.group);
    addCanonicalEarthLights(THREE, scene, new THREE.Vector3(5, 2.2, 4), new THREE.Vector3(0, 0, 0));
    var texC = dotTexture('#C9973F', 'rgba(255,240,200,0.95)');
    var texR = dotTexture('#7fd4c1', 'rgba(230,255,248,0.9)');
    var texD = dotTexture('#ffb37f', 'rgba(255,240,225,0.9)');
    places().forEach(function (p) {
      var mat = new THREE.SpriteMaterial({ map: p.kind === 'country' ? texC : (p.kind === 'destination' ? texD : texR), transparent: true, depthTest: true });
      var sp = new THREE.Sprite(mat);
      var pos = earth.latLon(p.lat, p.lon, 1.025);
      sp.position.copy(pos);
      var s = p.kind === 'country' ? 0.085 : 0.068;
      sp.scale.set(s, s, 1);
      sp.userData.place = p; sp.userData.baseScale = s;
      earth.spin.add(sp);
      pins.push(sp);
    });
    raycaster = new THREE.Raycaster();
    distSpring = new LayerSpring.Spring(DIST_HOME, { stiffness: 55, damping: 15, mass: 1 });
    bindPointer(renderer.domElement);
    resize();
    window.addEventListener('resize', resize);
    resetView(true);
  }

  function resize() {
    if (!renderer) return;
    var w = canvasWrap.clientWidth || window.innerWidth, h = canvasWrap.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  /* ---------- interaction ---------- */
  var pointers = new Map(), pinchDist = 0, downAt = null, moved = 0;
  function bindPointer(el) {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) { dragging = true; moved = 0; downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; }
      if (pointers.size === 2) { var ps = Array.from(pointers.values()); pinchDist = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y); }
      glide = null; lastInteract = performance.now();
    });
    el.addEventListener('pointermove', function (e) {
      if (!pointers.has(e.pointerId)) return;
      var prev = pointers.get(e.pointerId);
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved += Math.abs(dx) + Math.abs(dy);
      lastInteract = performance.now();
      if (pointers.size === 1 && dragging) {
        var gain = 0.0052 * (distSpring.x / DIST_HOME);
        applyOrbit(dx * gain, dy * gain);
        vel.yaw = dx * gain; vel.pitch = dy * gain;
      } else if (pointers.size === 2) {
        var ps = Array.from(pointers.values());
        var nd = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        if (pinchDist > 0) setDistTarget(distSpring.target * (pinchDist / nd));
        pinchDist = nd;
      }
    });
    function up(e) {
      var wasTap = dragging && pointers.size === 1 && moved < 7 && downAt && (performance.now() - downAt.t) < 400;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (pointers.size === 0) {
        dragging = false;
        if (wasTap) tapAt(e.clientX, e.clientY);
      }
      lastInteract = performance.now();
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      setDistTarget(distSpring.target * Math.exp(e.deltaY * 0.0011));
      lastInteract = performance.now();
    }, { passive: false });
  }

  function applyOrbit(dYaw, dPitch) {
    var q = new THREE.Quaternion();
    var qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dYaw);
    var qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dPitch);
    q.multiply(qy).multiply(qx);
    earth.spin.quaternion.premultiply(q);
  }

  function setDistTarget(d) {
    distSpring.set(Math.max(DIST_MIN, Math.min(DIST_MAX, d)));
  }

  function distForSpan(spanDeg) {
    var rho = spanDeg * Math.PI / 180;
    var half = (camera.fov * Math.PI / 180) / 2 * 0.8;
    var d = 1 + Math.sin(rho) / Math.tan(half);
    return Math.max(2.05, Math.min(DIST_MAX, d));
  }

  function select(p, glideThere) {
    selected = p;
    pins.forEach(function (sp) {
      var isSel = sp.userData.place === p;
      sp.material.opacity = (!p || isSel) ? 1 : 0.32;
    });
    buildList();
    if (!p) { chipEl.hidden = true; labelEl.hidden = true; return; }
    if (glideThere) {
      var d = earth.latLon(p.lat, p.lon, 1).normalize();
      var toQ = new THREE.Quaternion().setFromUnitVectors(d, new THREE.Vector3(0, 0, 1));
      var fromQ = earth.spin.quaternion.clone();
      var ang = fromQ.angleTo(toQ);
      glide = { fromQ: fromQ, toQ: toQ, start: performance.now(), dur: Math.max(700, Math.min(1900, 700 + ang / Math.PI * 1200)) };
      setDistTarget(distForSpan(p.span));
      chipEl.hidden = true; labelEl.hidden = true;
    } else {
      showChip();
    }
    lastInteract = performance.now();
  }

  function showChip() {
    if (!selected) return;
    chipEl.querySelector('.tg-chip-name').textContent = loc(selected.name);
    var sub = kindLabel(selected);
    if (selected.countryName) sub += ' ・ ' + loc(selected.countryName);
    chipEl.querySelector('.tg-chip-sub').textContent = sub;
    chipEl.hidden = false;
  }

  function tapAt(cx, cy) {
    var rect = renderer.domElement.getBoundingClientRect();
    var nx = ((cx - rect.left) / rect.width) * 2 - 1;
    var ny = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
    var hits = raycaster.intersectObjects(pins.filter(function (sp) { return sp.material.opacity > 0.5; }));
    if (hits.length) select(hits[0].object.userData.place, true);
  }

  function resetView(instant) {
    select(null, false);
    var d = earth ? earth.latLon(18, 138, 1).normalize() : null;
    if (!d) return;
    var toQ = new THREE.Quaternion().setFromUnitVectors(d, new THREE.Vector3(0, 0, 1));
    if (instant) { earth.spin.quaternion.copy(toQ); distSpring.jump(DIST_HOME); }
    else {
      var fromQ = earth.spin.quaternion.clone();
      glide = { fromQ: fromQ, toQ: toQ, start: performance.now(), dur: 900 };
      setDistTarget(DIST_HOME);
    }
    vel.yaw = vel.pitch = 0;
  }

  function openCard() {
    if (!selected) return;
    var p = selected;
    close();
    if (p.rid && window.openRegion) window.openRegion(p.cc, p.rid);
    else if (window.toggleCountry) {
      window.toggleCountry(p.cc, true);
      var row = document.querySelector('#groups .crow[data-cc="' + p.cc + '"]');
      if (row) row.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------- loop ---------- */
  function loop(ts) {
    if (overlay.hidden) { raf = null; return; }
    raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;
    if (glide) {
      var t = (performance.now() - glide.start) / glide.dur;
      if (t >= 1) {
        earth.spin.quaternion.copy(glide.toQ);
        glide = null;
        if (selected) showChip();
      } else {
        var e = t * t * (3 - 2 * t);
        earth.spin.quaternion.slerpQuaternions(glide.fromQ, glide.toQ, e);
      }
    } else if (!dragging) {
      if (Math.abs(vel.yaw) > 0.00002 || Math.abs(vel.pitch) > 0.00002) {
        applyOrbit(vel.yaw, vel.pitch);
        var dec = Math.exp(-dt / 0.16);
        vel.yaw *= dec; vel.pitch *= dec;
      } else if (!selected && performance.now() - lastInteract > 4000) {
        applyOrbit(0.02 * dt, 0);
      }
    }
    distSpring.update(dt);
    camera.position.z = distSpring.x;
    camera.lookAt(0, 0, 0);
    var pf = distSpring.x / DIST_HOME;
    pins.forEach(function (sp) {
      var b = sp.userData.baseScale * pf * (selected && sp.userData.place === selected ? 1.7 : 1);
      sp.scale.set(b, b, 1);
    });
    updateLabel();
    renderer.render(scene, camera);
  }

  var tmpV = null;
  function updateLabel() {
    if (!selected || glide || chipEl.hidden) { labelEl.hidden = true; return; }
    var sp = pins.find(function (s) { return s.userData.place === selected; });
    if (!sp) { labelEl.hidden = true; return; }
    if (!tmpV) tmpV = new THREE.Vector3();
    sp.getWorldPosition(tmpV);
    var facing = tmpV.clone().normalize().z;
    if (facing < 0.28) { labelEl.hidden = true; return; }
    var proj = tmpV.clone().project(camera);
    var w = canvasWrap.clientWidth, h = canvasWrap.clientHeight;
    var x = (proj.x * 0.5 + 0.5) * w, y = (-proj.y * 0.5 + 0.5) * h;
    labelEl.querySelector('.tg-label-name').textContent = loc(selected.name);
    labelEl.style.left = x + 'px';
    labelEl.style.top = y + 'px';
    labelEl.hidden = false;
  }

  /* ---------- open / close ---------- */
  function open() {
    buildDom();
    refreshTexts();
    buildList();
    overlay.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (window.LayerFSGuard) fsHandle = LayerFSGuard.lock(overlay, { onReset: function () { resetView(false); } });
    loadEl.hidden = false;
    ensureBoot(function (ok) {
      if (!ok) { noGl(bootError || 'boot'); return; }
      try {
        buildScene();
      } catch (e) { noGl('scene'); return; }
      loadEl.hidden = true;
      resize();
      if (!raf) { lastTs = 0; raf = requestAnimationFrame(loop); }
    });
  }
  function noGl(stage) {
    bootError = stage || bootError || 'unknown';
    try { console.warn('[travel-globe] fallback:', bootError); } catch (e) {}
    loadEl.hidden = true;
    alert(tg('nogl'));
    close();
    location.href = '../art/';
  }
  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.documentElement.style.overflow = '';
    if (fsHandle) { fsHandle.unlock(); fsHandle = null; }
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  /* ---------- styles ---------- */
  var st = document.createElement('style');
  st.textContent =
    '#tglobe{position:fixed;inset:0;z-index:300;background:linear-gradient(180deg,#0D3641,#061A20);color:#F2ECDD;font-family:inherit}' +
    '#tglobe[hidden]{display:none}' +
    '.tg-canvas{position:absolute;inset:0}' +
    '.tg-canvas canvas{display:block}' +
    '.tg-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 6px;pointer-events:none}' +
    '.tg-title{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 16px);font-weight:800;letter-spacing:.06em;font-size:15px;text-shadow:0 1px 8px rgba(0,0,0,.5);white-space:nowrap}' +
    '.tg-x{pointer-events:auto;width:38px;height:38px;border-radius:50%;border:1px solid rgba(242,236,221,.35);background:rgba(6,26,32,.6);color:#F2ECDD;font-size:16px;cursor:pointer}' +
    '.tg-panel{position:absolute;top:64px;right:12px;width:min(300px,78vw);max-height:min(58vh,480px);display:flex;flex-direction:column;background:rgba(6,26,32,.82);border:1px solid rgba(201,151,63,.45);border-radius:14px;padding:10px;backdrop-filter:blur(6px)}' +
    '.tg-panel-head{display:flex;justify-content:space-between;align-items:baseline;margin:2px 2px 8px}' +
    '.tg-panel-title{font-weight:800;font-size:14px}' +
    '.tg-panel-count{font-size:11px;opacity:.75}' +
    '.tg-search{width:100%;box-sizing:border-box;border:1px solid rgba(242,236,221,.3);background:rgba(255,255,255,.06);color:#F2ECDD;border-radius:9px;padding:8px 10px;font-size:14px;margin-bottom:8px}' +
    '.tg-list{overflow-y:auto;-webkit-overflow-scrolling:touch}' +
    '.tg-ghead{display:flex;gap:8px;align-items:center;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid rgba(242,236,221,.12);color:#F2ECDD;font-size:13px;font-weight:700;padding:8px 4px;cursor:pointer}' +
    '.tg-gn{font-size:11px;opacity:.65;font-weight:400}' +
    '.tg-gchev{margin-left:auto;opacity:.7;font-size:11px}' +
    '.tg-row{display:flex;gap:8px;align-items:center;width:100%;text-align:left;background:none;border:none;color:#F2ECDD;font-size:13.5px;padding:8px 6px 8px 14px;cursor:pointer;border-radius:8px}' +
    '.tg-row:hover{background:rgba(255,255,255,.06)}' +
    '.tg-row.sel{background:rgba(201,151,63,.22)}' +
    '.tg-rkind{margin-left:auto;font-size:10.5px;border:1px solid rgba(242,236,221,.35);border-radius:999px;padding:1px 7px;opacity:.85;white-space:nowrap}' +
    '.tg-chip{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 64px);display:flex;gap:12px;align-items:center;background:rgba(6,26,32,.88);border:1px solid #C9973F;border-radius:14px;padding:10px 14px;max-width:calc(100vw - 24px);backdrop-filter:blur(6px)}' +
    '.tg-chip[hidden]{display:none}' +
    '.tg-chip-name{font-weight:800;font-size:16px}' +
    '.tg-chip-sub{font-size:11.5px;opacity:.8;margin-top:1px}' +
    '.tg-open{background:#C9973F;color:#061A20;border:none;font-weight:800;font-size:13.5px;border-radius:999px;padding:9px 14px;cursor:pointer;white-space:nowrap}' +
    '.tg-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;text-align:center;z-index:3}' +
    '.tg-label[hidden]{display:none}' +
    '.tg-label-name{display:inline-block;background:rgba(6,26,32,.85);border:1px solid rgba(201,151,63,.7);color:#F2ECDD;font-size:12.5px;font-weight:700;border-radius:8px;padding:3px 9px;white-space:nowrap}' +
    '.tg-label-stem{display:block;width:1.5px;height:26px;background:rgba(201,151,63,.8);margin:0 auto}' +
    '.tg-foot{position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);display:flex;gap:10px;align-items:center;max-width:calc(100vw - 24px)}' +
    '.tg-reset{border:1px solid rgba(242,236,221,.4);background:rgba(6,26,32,.65);color:#F2ECDD;border-radius:999px;padding:8px 13px;font-size:12.5px;cursor:pointer;white-space:nowrap}' +
    '.tg-hint{font-size:11px;opacity:.75;text-shadow:0 1px 6px rgba(0,0,0,.6)}' +
    '.tg-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;color:#F2ECDD;background:rgba(6,26,32,.4)}' +
    '.tg-load[hidden]{display:none}' +
    '@media (max-width:640px){.tg-panel{top:auto;bottom:0;right:0;left:0;width:auto;max-height:44vh;border-radius:16px 16px 0 0}.tg-chip{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 104px)}.tg-foot{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 54px)}}' +
    'button#globeLink{cursor:pointer;font:inherit}' +
    '#tglobe,#tglobe *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '#tglobe img{-webkit-user-drag:none}' +
    '#tglobe input,#tglobe textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}';
  document.head.appendChild(st);

  /* ---------- entry ---------- */
  function bind() {
    var btn = document.getElementById('globeLink');
    if (!btn) return;
    btn.removeAttribute('href');
    btn.addEventListener('click', function (e) { e.preventDefault(); open(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.TravelGlobe = { open: open, close: close, select: select, places: places };
  Object.defineProperty(window.TravelGlobe, 'lastError', { get: function () { return bootError; } });
  Object.defineProperty(window.TravelGlobe, 'rendererTier', { get: function () { return rendererTier; } });
})();
