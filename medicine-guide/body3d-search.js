/* body3d-search.js — 部位探し (body search) full-3D viewer, stage 2.
 * Surface regions tiled from real data: BodyParts3D (DBCLS, CC BY 4.0) for
 * the male body, HuBMAP HRA Visible Human Female (CC BY 4.0) for the female
 * body, and a published-anthropometry proportion warp of the male data for
 * the child body. Region boundaries follow skeletal landmarks measured on
 * the source data. Runs standalone (body3d-search.html) or embedded in the
 * MEDICINE guide via postMessage ({ns:'b3s'}). */
(function () {
  'use strict';
  var DATA = window.BODY3D_SEARCHDATA || { regions: [], subs: {}, regSyms: {}, subParent: {}, symNames: {} };
  var PACK_FOR = { adult: 'male', male: 'male', female: 'female', child: 'child' };
  var ZOOM_PARENTS = { headface: ['head', 'face'], hand: ['hand:R', 'hand:L'], abdomen: ['abdomen'], foot: ['foot:R', 'foot:L'] };
  /* core-data SUB_PARENT values are parent REGION ids, not zoom ids */
  var PARENT2ZOOM = { face: 'headface', hand: 'hand', abdomen: 'abdomen', foot: 'foot' };
  var ORGAN_COLORS = {
    brain: 0xd9a1b6, heart: 0xc0392b, lung_right: 0x7fb2d9, lung_left: 0x7fb2d9, lungs: 0x7fb2d9,
    liver: 0x8e4432, stomach: 0xe0a458, pancreas: 0xe8c97a, spleen: 0x7d3c5e,
    kidney_right: 0x9e3d34, kidney_left: 0x9e3d34, urinary_bladder: 0xe3c878,
    colon: 0xb08954, small_bowel: 0xd9a066, trachea: 0xbcd3dd, esophagus: 0xd9b08c,
    gallbladder: 0x5e8f4e, prostate: 0xc9a0a8, uterus: 0xd4657a, ovary_left: 0xe08ca0,
    ovary_right: 0xe08ca0, fallopian_left: 0xe0a0b0, fallopian_right: 0xe0a0b0, spinal_cord: 0xe6d28a
  };
  var UI = {
    hint: { ja: 'ドラッグで回転／ピンチ・ホイールで拡大／部位をタップで選択', en: 'Drag to rotate / pinch or scroll to zoom / tap a part to select', ko: '드래그로 회전 / 핀치·휠로 확대 / 부위를 탭하여 선택', es: 'Arrastra para girar / pellizca o desplaza para acercar / toca una parte', fr: 'Glisser pour pivoter / pincer ou défiler pour zoomer / toucher une partie', zh: '拖动旋转／捏合或滚轮缩放／点按部位选择', zht: '拖動旋轉／捏合或滾輪縮放／點按部位選擇', pt: 'Arraste para girar / pinça ou rolagem para ampliar / toque numa parte', de: 'Ziehen zum Drehen / Pinch oder Scrollen zum Zoomen / Teil antippen', it: 'Trascina per ruotare / pizzica o scorri per zoomare / tocca una parte' },
    reset: { ja: '視点を戻す', en: 'Reset view', ko: '시점 초기화', es: 'Restablecer vista', fr: 'Réinitialiser la vue', zh: '重置视角', zht: '重置視角', pt: 'Redefinir vista', de: 'Ansicht zurücksetzen', it: 'Reimposta vista' },
    fs: { ja: '全画面', en: 'Fullscreen', ko: '전체 화면', es: 'Pantalla completa', fr: 'Plein écran', zh: '全屏', zht: '全螢幕', pt: 'Tela cheia', de: 'Vollbild', it: 'Schermo intero' },
    fsExit: { ja: '全画面を終了', en: 'Exit fullscreen', ko: '전체 화면 종료', es: 'Salir de pantalla completa', fr: 'Quitter le plein écran', zh: '退出全屏', zht: '退出全螢幕', pt: 'Sair da tela cheia', de: 'Vollbild beenden', it: 'Esci da schermo intero' },
    loading: { ja: '3Dモデルを読み込んでいます…', en: 'Loading the 3D model…', ko: '3D 모델을 불러오는 중…', es: 'Cargando el modelo 3D…', fr: 'Chargement du modèle 3D…', zh: '正在加载3D模型…', zht: '正在載入3D模型…', pt: 'Carregando o modelo 3D…', de: '3D-Modell wird geladen…', it: 'Caricamento del modello 3D…' },
    title: { ja: '部位探し 3D', en: 'Find by body part — 3D', ko: '부위로 찾기 3D', es: 'Buscar por parte del cuerpo 3D', fr: 'Recherche par partie du corps 3D', zh: '按部位查找 3D', zht: '按部位查找 3D', pt: 'Buscar por parte do corpo 3D', de: 'Nach Körperteil suchen 3D', it: 'Cerca per parte del corpo 3D' },
    lead: { ja: '体の表面を実データの3Dモデルで表示します。部位をタップすると、その部位の症状候補がガイド側に表示されます。子どもモデルは公表された小児人体計測の比率で成人データから作った比率モデルです。', en: 'The body surface as a real-data 3D model. Tap a part to see its symptom candidates in the guide. The child model is a proportion model warped from the adult data using published child anthropometry.', ko: '실제 데이터 3D 모델로 본 신체 표면입니다. 부위를 탭하면 가이드에 증상 후보가 표시됩니다. 어린이 모델은 공表된 아동 인체측정 비율로 성인 데이터에서 만든 비율 모델입니다.', es: 'La superficie corporal como modelo 3D de datos reales. Toca una parte para ver sus síntomas en la guía. El modelo infantil es un modelo de proporciones derivado de los datos adultos con antropometría infantil publicada.', fr: 'La surface du corps en modèle 3D issu de données réelles. Touchez une partie pour voir ses symptômes dans le guide. Le modèle enfant est un modèle de proportions dérivé des données adultes selon l’anthropométrie infantile publiée.', zh: '以真实数据3D模型显示体表。点按部位即可在指南中查看其症状候选。儿童模型是依据已发表的儿童人体测量比例、由成人数据变换而成的比例模型。', zht: '以真實數據3D模型顯示體表。點按部位即可在指南中查看其症狀候選。兒童模型是依據已發表的兒童人體測量比例、由成人數據變換而成的比例模型。', pt: 'A superfície do corpo como modelo 3D de dados reais. Toque numa parte para ver os sintomas no guia. O modelo infantil é um modelo de proporções derivado dos dados adultos com antropometria infantil publicada.', de: 'Die Körperoberfläche als 3D-Modell aus echten Daten. Tippen Sie ein Teil an, um seine Symptome im Ratgeber zu sehen. Das Kindermodell ist ein Proportionsmodell, das aus den Erwachsenendaten mit veröffentlichter Kinderanthropometrie abgeleitet wurde.', it: 'La superficie corporea come modello 3D da dati reali. Tocca una parte per vedere i suoi sintomi nella guida. Il modello bambino è un modello di proporzioni derivato dai dati adulti con antropometria infantile pubblicata.' },
    back: { ja: '← お薬ガイドに戻る', en: '← Back to the medicine guide', ko: '← 의약품 가이드로 돌아가기', es: '← Volver a la guía de medicamentos', fr: '← Retour au guide des médicaments', zh: '← 返回药品指南', zht: '← 返回藥品指南', pt: '← Voltar ao guia de medicamentos', de: '← Zurück zum Medikamentenratgeber', it: '← Torna alla guida ai farmaci' },
    src: { ja: 'データ出典：男性＝BodyParts3D（生命科学統合データベースセンター DBCLS、CC BY 4.0）の体表面を骨格ランドマークで部位分割／女性＝HuBMAP Human Reference Atlas の Visible Human Female（CC BY 4.0）／子ども＝公表小児人体計測の比率モデル。部位の境界は目安です。', en: 'Sources: male = body surface from BodyParts3D (DBCLS, CC BY 4.0), segmented by skeletal landmarks / female = Visible Human Female from the HuBMAP Human Reference Atlas (CC BY 4.0) / child = proportion model from published child anthropometry. Region borders are approximate.', ko: '출처: 남성 = BodyParts3D(DBCLS, CC BY 4.0) 체표면을 골격 랜드마크로 분할 / 여성 = HuBMAP Human Reference Atlas의 Visible Human Female(CC BY 4.0) / 어린이 = 공表된 아동 인체측정 비율 모델. 부위 경계는 대략적인 기준입니다.', es: 'Fuentes: hombre = superficie corporal de BodyParts3D (DBCLS, CC BY 4.0), segmentada por puntos óseos / mujer = Visible Human Female del HuBMAP Human Reference Atlas (CC BY 4.0) / niño = modelo de proporciones de antropometría infantil publicada. Los bordes son aproximados.', fr: 'Sources : homme = surface corporelle BodyParts3D (DBCLS, CC BY 4.0), segmentée par repères osseux / femme = Visible Human Female du HuBMAP Human Reference Atlas (CC BY 4.0) / enfant = modèle de proportions selon l’anthropométrie infantile publiée. Les bordures sont approximatives.', zh: '数据来源：男性＝BodyParts3D（DBCLS，CC BY 4.0）体表按骨骼标志分割／女性＝HuBMAP Human Reference Atlas 的 Visible Human Female（CC BY 4.0）／儿童＝依据已发表儿童人体测量比例的模型。部位边界为大致划分。', zht: '數據來源：男性＝BodyParts3D（DBCLS，CC BY 4.0）體表按骨骼標誌分割／女性＝HuBMAP Human Reference Atlas 的 Visible Human Female（CC BY 4.0）／兒童＝依據已發表兒童人體測量比例的模型。部位邊界為大致劃分。', pt: 'Fontes: homem = superfície corporal do BodyParts3D (DBCLS, CC BY 4.0), segmentada por marcos ósseos / mulher = Visible Human Female do HuBMAP Human Reference Atlas (CC BY 4.0) / criança = modelo de proporções da antropometria infantil publicada. As bordas são aproximadas.', de: 'Quellen: Mann = Körperoberfläche aus BodyParts3D (DBCLS, CC BY 4.0), nach Skelett-Landmarken segmentiert / Frau = Visible Human Female aus dem HuBMAP Human Reference Atlas (CC BY 4.0) / Kind = Proportionsmodell aus veröffentlichter Kinderanthropometrie. Bereichsgrenzen sind Näherungen.', it: 'Fonti: uomo = superficie corporea da BodyParts3D (DBCLS, CC BY 4.0), segmentata per punti di riferimento scheletrici / donna = Visible Human Female dello HuBMAP Human Reference Atlas (CC BY 4.0) / bambino = modello di proporzioni da antropometria infantile pubblicata. I confini sono approssimativi.' }
  };

  var state = { model: 'adult', view: 'front', sel: [], zoom: null, inside: false, lang: 'ja', embed: false };
  var app = document.getElementById('app');
  var renderer, scene, camera, group = null, curPackName = null, loadEl = null, nameEl = null;
  var regionMeshes = {}, subMeshes = {}, organMeshes = {}, packBB = null;
  var cam = { theta: 0, phi: 1.22, dist: 3400, tx: 0, ty: 860, tz: 0 };
  var camAnim = null, lastInteract = 0, booted = false, readySent = false;

  function pick(o) { return (o && (o[state.lang] || o.en || o.ja)) || ''; }
  function regionName(key) {
    var base = key, side = '';
    var m = /:(R|L)$/.exec(key);
    if (m) { base = key.slice(0, -2); side = m[1]; }
    for (var i = 0; i < DATA.regions.length; i++) if (DATA.regions[i].id === base) {
      var nm = pick(DATA.regions[i].names || DATA.regions[i]);
      if (side) nm += state.lang === 'ja' ? (side === 'R' ? '（右）' : '（左）') : (side === 'R' ? ' (R)' : ' (L)');
      return nm;
    }
    var subs = DATA.subs || {};
    for (var z in subs) for (var j = 0; j < subs[z].length; j++) if (subs[z][j].id === base) {
      var sn = pick(subs[z][j].names || subs[z][j]);
      if (side) sn += state.lang === 'ja' ? (side === 'R' ? '（右）' : '（左）') : (side === 'R' ? ' (R)' : ' (L)');
      return sn;
    }
    return key;
  }

  /* ---------- geometry ---------- */
  function octDecode(nb) {
    var n = nb.length / 2, out = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var x = nb[i * 2] / 127 - 1, z = nb[i * 2 + 1] / 127 - 1;
      var y = 1 - Math.abs(x) - Math.abs(z), ox = x, oz = z;
      if (y < 0) { x = (1 - Math.abs(oz)) * (ox < 0 ? -1 : 1); z = (1 - Math.abs(ox)) * (oz < 0 ? -1 : 1); }
      var l = Math.sqrt(x * x + y * y + z * z) || 1;
      out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l;
    }
    return out;
  }
  function b64bytes(b64) {
    var bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  function buildGeometry(p) {
    var o = p.o, s = p.s;
    var pq = new Uint16Array(b64bytes(p.p).buffer);
    var pos = new Float32Array(p.nv * 3);
    for (var i = 0; i < p.nv; i++) {
      pos[i * 3] = o[0] + pq[i * 3] * s;
      pos[i * 3 + 1] = o[1] + pq[i * 3 + 1] * s;
      pos[i * 3 + 2] = o[2] + pq[i * 3 + 2] * s;
    }
    var idxBytes = b64bytes(p.i);
    var idx = p.i32 ? new Uint32Array(idxBytes.buffer) : new Uint16Array(idxBytes.buffer);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(octDecode(b64bytes(p.n)), 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  /* ---------- materials ---------- */
  function matBase() { return new THREE.MeshStandardMaterial({ color: 0xd9c3ae, roughness: 0.85, metalness: 0.0, flatShading: true }); }
  function matSubBase() { return new THREE.MeshStandardMaterial({ color: 0xc7a184, roughness: 0.85, metalness: 0.0, flatShading: true, polygonOffset: true, polygonOffsetFactor: -2 }); }
  function matSel() { return new THREE.MeshStandardMaterial({ color: 0xffb02e, roughness: 0.6, metalness: 0.0, flatShading: true, emissive: 0x3a2200 }); }
  function matParent() { return new THREE.MeshStandardMaterial({ color: 0xe9b96a, roughness: 0.7, metalness: 0.0, flatShading: true }); }
  var M_BASE = null, M_SUB = null, M_SEL = null, M_PARENT = null;

  function loadPack(name) {
    return new Promise(function (resolve, reject) {
      if (window.BODY3D_SEARCH && window.BODY3D_SEARCH[name]) return resolve(window.BODY3D_SEARCH[name]);
      var sc = document.createElement('script');
      sc.src = 'https://christopher-studio-assets.pages.dev/medicine-guide/body3d-assets/body3d-search-' + name + '.js';
      sc.onload = function () { resolve(window.BODY3D_SEARCH[name]); };
      sc.onerror = function () { reject(new Error('pack load failed: ' + name)); };
      document.head.appendChild(sc);
    });
  }

  function disposeGroup() {
    if (!group) return;
    group.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
    scene.remove(group);
    group = null; regionMeshes = {}; subMeshes = {}; organMeshes = {};
  }

  function buildModel(pack) {
    disposeGroup();
    group = new THREE.Group();
    var k, mesh;
    for (k in pack.regions) {
      mesh = new THREE.Mesh(buildGeometry(pack.regions[k]), M_BASE);
      mesh.userData = { kind: 'region', key: k };
      group.add(mesh); regionMeshes[k] = mesh;
    }
    for (k in pack.subs) {
      mesh = new THREE.Mesh(buildGeometry(pack.subs[k]), M_SUB);
      mesh.userData = { kind: 'sub', key: k };
      mesh.visible = false;
      group.add(mesh); subMeshes[k] = mesh;
    }
    for (k in pack.organs) {
      var om = new THREE.MeshStandardMaterial({ color: ORGAN_COLORS[k] || 0xcccccc, roughness: 0.5, metalness: 0.05, flatShading: true });
      mesh = new THREE.Mesh(buildGeometry(pack.organs[k]), om);
      mesh.userData = { kind: 'organ', key: k };
      mesh.visible = false;
      group.add(mesh); organMeshes[k] = mesh;
    }
    scene.add(group);
    var box = new THREE.Box3().setFromObject(group);
    packBB = box;
  }

  function meshBox(meshes) {
    var box = new THREE.Box3(), tmp = new THREE.Box3(), any = false;
    meshes.forEach(function (m) { if (!m) return; tmp.setFromObject(m); if (!any) { box.copy(tmp); any = true; } else box.union(tmp); });
    return any ? box : null;
  }
  function frameFor(box, pad) {
    if (!box) return null;
    var c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    var t = Math.tan((camera.fov * Math.PI / 180) / 2);
    var dh = (sz.y * 0.5) / t, dw = (sz.x * 0.5) / (t * Math.max(0.4, camera.aspect)), dd = (sz.z * 0.5) / t;
    return { tx: c.x, ty: c.y, tz: c.z, dist: Math.max(160, Math.max(dh, dw, dd) * (pad || 1.3)) };
  }

  function desiredFrame() {
    var theta = state.view === 'back' ? Math.PI : 0, phi = 1.22, f = null;
    if (state.zoom) {
      var parents = ZOOM_PARENTS[state.zoom] || [];
      var selSub = state.sel.filter(function (k) { return subMeshes[k]; });
      if (state.zoom === 'hand' || state.zoom === 'foot') {
        var side = selSub.length ? (/:L$/.test(selSub[0]) ? 'L' : 'R') : 'R';
        var base = state.zoom === 'hand' ? 'hand:' : 'foot:';
        f = frameFor(meshBox([regionMeshes[base + side]]), 1.5);
      } else {
        f = frameFor(meshBox(parents.map(function (k) { return regionMeshes[k]; })), 1.45);
      }
      phi = state.zoom === 'headface' ? 1.32 : 1.15;
      if (state.zoom === 'foot') phi = 0.95;
    } else if (state.sel.length) {
      var ms = state.sel.map(function (k) { return regionMeshes[k] || subMeshes[k]; }).filter(Boolean);
      f = frameFor(meshBox(ms), 1.5);
      if (!f) f = frameFor(packBB, 1.22);
    } else {
      f = frameFor(packBB, 1.22);
    }
    if (!f) f = { tx: 0, ty: 860, tz: 0, dist: 3400 };
    f.theta = theta; f.phi = phi;
    return f;
  }

  function flyTo(f, instant) {
    if (instant) { cam.theta = f.theta; cam.phi = f.phi; cam.dist = f.dist; cam.tx = f.tx; cam.ty = f.ty; cam.tz = f.tz; camAnim = null; return; }
    camAnim = { t: 0, from: { theta: cam.theta, phi: cam.phi, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz }, to: f };
  }

  function applyVisuals() {
    var selSet = {};
    state.sel.forEach(function (k) { selSet[k] = true; });
    var parentOfSel = {};
    state.sel.forEach(function (k) {
      var p = DATA.subParent && DATA.subParent[k.replace(/:(R|L)$/, '')];
      var zid = p && PARENT2ZOOM[p];
      if (zid) (ZOOM_PARENTS[zid] || []).forEach(function (rk) { parentOfSel[rk] = true; });
      var base = k.replace(/:(R|L)$/, '');
      if (regionMeshes[k]) return;
      if (subMeshes[k]) { /* sub selected: mark its region parent softly */ }
      if (base && regionMeshes[base]) parentOfSel[base] = true;
    });
    var hasSel = state.sel.length > 0;
    Object.keys(regionMeshes).forEach(function (k) {
      var m = regionMeshes[k];
      if (selSet[k]) m.material = M_SEL;
      else if (parentOfSel[k]) m.material = M_PARENT;
      else m.material = M_BASE;
      if (state.inside) {
        m.material = m.material.clone();
        m.material.transparent = true; m.material.opacity = selSet[k] ? 0.6 : 0.16; m.material.depthWrite = false;
      } else if (hasSel && !selSet[k] && !parentOfSel[k]) {
        m.material = m.material.clone();
        m.material.transparent = true; m.material.opacity = 0.35;
      }
    });
    Object.keys(subMeshes).forEach(function (k) {
      var m = subMeshes[k];
      var base = k.replace(/:(R|L)$/, '');
      var zp = DATA.subParent && DATA.subParent[base];
      m.visible = !!selSet[k] || (state.zoom && zp && PARENT2ZOOM[zp] === state.zoom);
      m.material = selSet[k] ? M_SEL : M_SUB;
      if (state.inside) m.visible = false;
    });
    Object.keys(organMeshes).forEach(function (k) { organMeshes[k].visible = state.inside; });
    if (nameEl) {
      if (hasSel) {
        nameEl.style.display = 'block';
        nameEl.textContent = state.sel.map(regionName).join(state.lang === 'ja' ? '、' : ', ');
      } else nameEl.style.display = 'none';
    }
  }

  function applyState(instant) {
    var packName = PACK_FOR[state.model] || 'male';
    var need = packName !== curPackName;
    if (need) {
      if (loadEl) loadEl.style.display = 'flex';
      loadPack(packName).then(function (pack) {
        curPackName = packName;
        buildModel(pack);
        if (loadEl) loadEl.style.display = 'none';
        applyVisuals();
        flyTo(desiredFrame(), instant);
        if (!readySent) { readySent = true; post({ type: 'ready' }); }
      }).catch(function (e) {
        if (loadEl) loadEl.textContent = String(e && e.message || e);
      });
    } else {
      applyVisuals();
      flyTo(desiredFrame(), instant);
    }
  }

  function post(msg) {
    msg.ns = 'b3s';
    try { window.parent.postMessage(msg, '*'); } catch (e) {}
  }

  /* ---------- boot / interaction ---------- */
  function boot(opts) {
    opts = opts || {};
    state.embed = !!opts.embed;
    state.model = opts.model || 'adult';
    state.view = opts.view || 'front';
    state.sel = opts.sel || [];
    state.zoom = opts.zoom || null;
    state.inside = !!opts.inside;
    try { state.lang = localStorage.getItem('studio-lang') || 'ja'; } catch (e) {}
    if (opts.lang) state.lang = opts.lang;

    var titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = pick(UI.title);
    var leadEl = document.getElementById('pageLead');
    if (leadEl) leadEl.textContent = pick(UI.lead);
    var backEl = document.getElementById('backLink');
    if (backEl) backEl.textContent = pick(UI.back);
    var srcEl = document.getElementById('srcLine');
    if (srcEl) srcEl.textContent = pick(UI.src);

    app.innerHTML =
      '<div class="b3s-stage" id="b3sStage">' +
      '<div class="b3s-name" id="b3sName"></div>' +
      '<div class="b3s-tools">' +
      '<button type="button" class="b3s-tool" id="b3sReset"></button>' +
      '<button type="button" class="b3s-tool" id="b3sfs"></button>' +
      '<button type="button" class="b3s-tool b3s-fsonly" id="b3sfsExit"></button>' +
      '</div>' +
      '<div class="b3s-load" id="b3sLoad"></div>' +
      '<div class="b3s-hint" id="b3sHint"></div>' +
      '</div>';
    document.getElementById('b3sReset').textContent = pick(UI.reset);
    document.getElementById('b3sfs').textContent = pick(UI.fs);
    document.getElementById('b3sfsExit').textContent = pick(UI.fsExit);
    document.getElementById('b3sHint').textContent = pick(UI.hint);
    document.getElementById('b3sLoad').textContent = pick(UI.loading);
    loadEl = document.getElementById('b3sLoad');
    nameEl = document.getElementById('b3sName');
    var stage = document.getElementById('b3sStage');

    M_BASE = matBase(); M_SUB = matSubBase(); M_SEL = matSel(); M_PARENT = matParent();
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var canvas = renderer.domElement;
    canvas.className = 'b3s-canvas';
    stage.insertBefore(canvas, stage.firstChild);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 1, 30000);
    scene.add(new THREE.HemisphereLight(0xdfeaf2, 0x1a2226, 0.95));
    var key = new THREE.DirectionalLight(0xffffff, 0.85); key.position.set(2.2, 3, 2.6); scene.add(key);
    var rim = new THREE.DirectionalLight(0x88aaff, 0.35); rim.position.set(-2.5, 1.2, -2.4); scene.add(rim);

    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(stage);
    resize();

    /* orbit input */
    var pointers = new Map(), dragDist = 0, pinchD = 0, downAt = 0, downX = 0, downY = 0;
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragDist = 0; downAt = performance.now(); downX = e.clientX; downY = e.clientY;
      lastInteract = performance.now(); camAnim = null;
      if (pointers.size === 2) {
        var p = Array.from(pointers.values());
        pinchD = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!pointers.has(e.pointerId)) return;
      var prev = pointers.get(e.pointerId);
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      lastInteract = performance.now();
      if (pointers.size === 1) {
        dragDist += Math.abs(dx) + Math.abs(dy);
        cam.theta -= dx * 0.008;
        cam.phi = Math.min(2.9, Math.max(0.25, cam.phi - dy * 0.006));
      } else if (pointers.size === 2) {
        var p = Array.from(pointers.values());
        var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        if (pinchD > 0) cam.dist = Math.min(9000, Math.max(120, cam.dist * (pinchD / d)));
        pinchD = d;
      }
    });
    function endPointer(e) {
      var wasTap = pointers.size === 1 && dragDist < 7 && performance.now() - downAt < 450;
      pointers.delete(e.pointerId);
      if (wasTap) handleTap(e);
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', function (e) { pointers.delete(e.pointerId); });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      lastInteract = performance.now(); camAnim = null;
      cam.dist = Math.min(9000, Math.max(120, cam.dist * (e.deltaY > 0 ? 1.12 : 0.89)));
    }, { passive: false });
    canvas.addEventListener('dblclick', function () { flyTo(desiredFrame(), false); });

    var ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    function handleTap(e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      var targets = [];
      Object.keys(subMeshes).forEach(function (k) { if (subMeshes[k].visible) targets.push(subMeshes[k]); });
      Object.keys(regionMeshes).forEach(function (k) { targets.push(regionMeshes[k]); });
      var hits = ray.intersectObjects(targets, false);
      if (hits.length) post({ type: 'tap', key: hits[0].object.userData.key });
    }

    document.getElementById('b3sReset').addEventListener('click', function () { flyTo(desiredFrame(), false); });

    /* fullscreen (stage-1 pattern: fixed layer + LayerFSGuard) */
    var cardEl = document.getElementById('viewerCard');
    var fsLayer = document.getElementById('fsLayer');
    var guard = null, inFs = false;
    function enterFs() {
      if (inFs) return; inFs = true;
      fsLayer.classList.add('open'); fsLayer.setAttribute('aria-hidden', 'false');
      fsLayer.appendChild(cardEl); cardEl.classList.add('infs');
      if (window.LayerFSGuard) guard = window.LayerFSGuard.lock(fsLayer, { onReset: function () { flyTo(desiredFrame(), false); } });
      try { if (fsLayer.requestFullscreen) fsLayer.requestFullscreen().catch(function () {}); } catch (e) {}
      setTimeout(resize, 60);
    }
    function exitFs() {
      if (!inFs) return; inFs = false;
      if (guard) { guard.unlock(); guard = null; }
      fsLayer.classList.remove('open'); fsLayer.setAttribute('aria-hidden', 'true');
      document.getElementById('fsHome').appendChild(cardEl); cardEl.classList.remove('infs');
      try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
      setTimeout(resize, 60);
    }
    document.getElementById('b3sfs').addEventListener('click', enterFs);
    document.getElementById('b3sfsExit').addEventListener('click', exitFs);
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && inFs) exitFs(); });

    window.addEventListener('message', function (ev) {
      var d = ev.data;
      if (!d || d.ns !== 'b3s' || d.type !== 'set') return;
      if (d.model) state.model = d.model;
      if (d.view) state.view = d.view;
      if (Array.isArray(d.sel)) state.sel = d.sel;
      if ('zoom' in d) state.zoom = d.zoom;
      if ('inside' in d) state.inside = !!d.inside;
      if (d.lang) {
        state.lang = d.lang;
        document.getElementById('b3sReset').textContent = pick(UI.reset);
        document.getElementById('b3sfs').textContent = pick(UI.fs);
        document.getElementById('b3sfsExit').textContent = pick(UI.fsExit);
        document.getElementById('b3sHint').textContent = pick(UI.hint);
      }
      applyState(false);
    });

    var lastT = performance.now();
    (function animate() {
      requestAnimationFrame(animate);
      var now = performance.now();
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      if (camAnim) {
        camAnim.t += dt / 0.75;
        var t = Math.min(1, camAnim.t), e2 = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var a = camAnim.from, b = camAnim.to;
        var dth = b.theta - a.theta;
        while (dth > Math.PI) dth -= Math.PI * 2;
        while (dth < -Math.PI) dth += Math.PI * 2;
        cam.theta = a.theta + dth * e2;
        cam.phi = a.phi + (b.phi - a.phi) * e2;
        cam.dist = a.dist + (b.dist - a.dist) * e2;
        cam.tx = a.tx + (b.tx - a.tx) * e2;
        cam.ty = a.ty + (b.ty - a.ty) * e2;
        cam.tz = a.tz + (b.tz - a.tz) * e2;
        if (t >= 1) camAnim = null;
      } else if (!state.sel.length && !state.zoom && now - lastInteract > 9000 && pointers.size === 0) {
        cam.theta += dt * (Math.PI * 2 / 36);
      }
      var sp = Math.sin(cam.phi), x = cam.tx + cam.dist * sp * Math.sin(cam.theta);
      var y = cam.ty + cam.dist * Math.cos(cam.phi);
      var z = cam.tz + cam.dist * sp * Math.cos(cam.theta);
      camera.position.set(x, y, z);
      camera.lookAt(cam.tx, cam.ty, cam.tz);
      renderer.render(scene, camera);
    })();

    booted = true;
    applyState(true);
  }

  window.BODY3D_SEARCH_APP = { boot: boot };
  window.__b3s = {
    counts: function () {
      var tris = 0;
      Object.keys(regionMeshes).forEach(function (k) { tris += regionMeshes[k].geometry.index.count / 3; });
      return { pack: curPackName, regions: Object.keys(regionMeshes).length, subs: Object.keys(subMeshes).length, organs: Object.keys(organMeshes).length, regionTris: tris };
    },
    state: function () { return { model: state.model, view: state.view, sel: state.sel.slice(), zoom: state.zoom, inside: state.inside, booted: booted, ready: readySent }; },
    debug: function () { return { subsVisible: Object.keys(subMeshes).filter(function (k) { return subMeshes[k].visible; }), subParent: DATA.subParent || null }; }
  };
})();
