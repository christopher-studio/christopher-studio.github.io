/* ==== DC-F4 fullscreen guard: LayerFSGuard inline expansion (layer-library/guard/fullscreen-guard.js v1.0.0, 2026-12-25) ==== */
if (!window.LayerFSGuard) {
/* LayerFSGuard — 全画面ガード（欠陥クラス DC-F4 の共通実装）
 *
 * 目的：全画面系が2本指操作でズレて復帰不能になる欠陥（ブラウザ側ピンチズーム／
 * スクロールとの競合、カメラの無制限化、部分リセット）を、全画面面で共通に防ぐ。
 *
 * 合格条件（DC-F4）：
 *  (1) 全画面中はページがジェスチャを完全所有する
 *      （touch-action:none、iOS の gesture イベント抑止、はみ出しスクロール遮断、
 *        全画面面に限った viewport ズーム無効化）。
 *  (2) アプリ側カメラ（移動・拡大・回転）は範囲制限され、対象が画面外へ消えない。
 *  (3) 視点リセットは位置・拡大・回転の全部を既定に戻す1操作。
 *      ダブルタップでのリセットも共通作法とする。
 *
 * 使い方（依存なし・素の JS）：
 *   var h = LayerFSGuard.lock(stageEl, { onReset: resetView });
 *   ... 全画面を抜けたら h.unlock();
 *   常時全画面の面（1画面ゲーム等）は読み込み直後に lock してよい。
 *
 * カメラを持つ面は自前のカメラ状態を clampCam で制限すること：
 *   cam = LayerFSGuard.clampCam(cam, { minZoom:.5, maxZoom:3,
 *          panX: LayerFSGuard.panLimit(vw, cw, cam.zoom, 40), ... });
 * リセットは「既定値オブジェクトを丸ごと代入し直す」形にし、回転だけ等の
 * 部分リセットにしないこと（部分リセットは DC-F4 の欠陥そのもの）。
 *
 * 注意：このファイル内に script 終了タグの文字列を書かないこと
 * （ページへインライン展開したときパーサが壊れる。motion/spring.js と同じ作法）。
 */
window.LayerFSGuard = (function () {
  'use strict';

  var STYLE_ID = 'fsg-style-v1';
  var VERSION = '1.0.0';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      'html.fsg-on, html.fsg-on body { overscroll-behavior: none !important; }' +
      '.fsg-root, .fsg-root * { touch-action: none !important; }' +
      /* v1.1 (2026-12-30): inside a fullscreen layer, drags and long
         presses are camera controls, never text gestures — suppress
         text selection and the iOS long-press callout at the root.
         Form fields keep normal text behaviour. */
      '.fsg-root, .fsg-root * { -webkit-user-select: none !important; user-select: none !important; -webkit-touch-callout: none !important; }' +
      '.fsg-root img { -webkit-user-drag: none !important; }' +
      '.fsg-root input, .fsg-root textarea { -webkit-user-select: text !important; user-select: text !important; -webkit-touch-callout: default !important; }';
    (document.head || document.documentElement).appendChild(st);
  }

  function viewportMeta() {
    return document.querySelector('meta[name="viewport"]');
  }

  /* ---- カメラ制限ヘルパー -------------------------------------------- */
  // cam: {x, y, zoom, rot}（rot は度。使わない面は省略可）
  // lim: {minZoom, maxZoom, panX, panY, rotMin, rotMax}
  //      panX/panY は数値（そのズームでの許容パン量）。rotMin/rotMax が
  //      両方 null の面は回転を制限しない（ただしリセットは既定へ戻す）。
  function clampCam(cam, lim) {
    var out = { x: cam.x || 0, y: cam.y || 0, zoom: cam.zoom == null ? 1 : cam.zoom };
    if (cam.rot != null) out.rot = cam.rot;
    lim = lim || {};
    if (lim.minZoom != null) out.zoom = Math.max(lim.minZoom, out.zoom);
    if (lim.maxZoom != null) out.zoom = Math.min(lim.maxZoom, out.zoom);
    if (lim.panX != null) out.x = Math.max(-lim.panX, Math.min(lim.panX, out.x));
    if (lim.panY != null) out.y = Math.max(-lim.panY, Math.min(lim.panY, out.y));
    if (out.rot != null && lim.rotMin != null && lim.rotMax != null) {
      out.rot = Math.max(lim.rotMin, Math.min(lim.rotMax, out.rot));
    }
    return out;
  }

  // コンテンツが画面外へ消えないパン上限：
  // 表示幅 view、コンテンツ幅 content（ズーム前）、現在ズーム zoom、余白 margin。
  // コンテンツの方が小さい場合は margin だけ動ける（中央寄せの遊び）。
  function panLimit(view, content, zoom, margin) {
    var over = (content * (zoom || 1) - view) / 2;
    return Math.max(0, over) + (margin || 0);
  }

  /* ---- ロック本体 ------------------------------------------------------ */
  function lock(root, opts) {
    opts = opts || {};
    injectStyle();
    var doc = document, rootEl = doc.documentElement;
    var breaches = [];           // visualViewport の異常検知ログ（検証用）
    var saved = {
      meta: null, metaExisted: false,
      htmlOverflow: rootEl.style.overflow,
      bodyOverflow: doc.body ? doc.body.style.overflow : ''
    };
    var meta = viewportMeta();
    if (meta) {
      saved.meta = meta.getAttribute('content');
      saved.metaExisted = true;
      var c = saved.meta || '';
      if (!/maximum-scale/.test(c)) {
        meta.setAttribute('content', c + (c ? ', ' : '') + 'maximum-scale=1.0, user-scalable=no');
      }
    }
    rootEl.classList.add('fsg-on');
    if (root) root.classList.add('fsg-root');
    // lockScroll:false は「ページ自体のスクロールが正当な面」（1画面に収まらない
    // ゲーム画面等）用。その場合もジェスチャ所有と viewport ロックは効く。
    if (opts.lockScroll !== false) {
      rootEl.style.overflow = 'hidden';
      if (doc.body) doc.body.style.overflow = 'hidden';
    }

    function onGesture(e) { e.preventDefault(); }
    function onTouchMove(e) {
      // 2本指以上の移動はページ側（アプリのカメラ）が所有する。
      // ブラウザ／WebView 側のズーム・スクロールへ渡さない。
      if (e.touches && e.touches.length >= 2) e.preventDefault();
    }
    function onWheel(e) {
      // デスクトップのトラックパッドピンチは ctrl+wheel で来る
      if (e.ctrlKey) e.preventDefault();
    }
    function onVV() {
      var vv = window.visualViewport;
      if (vv && vv.scale > 1.05) {
        breaches.push({ t: Date.now(), scale: vv.scale, offX: vv.offsetLeft, offY: vv.offsetTop });
        try { window.scrollTo(0, 0); } catch (err) {}
        if (opts.onBreach) opts.onBreach(vv);
      }
    }
    doc.addEventListener('gesturestart', onGesture, false);
    doc.addEventListener('gesturechange', onGesture, false);
    doc.addEventListener('gestureend', onGesture, false);
    doc.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    doc.addEventListener('wheel', onWheel, { passive: false, capture: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onVV);

    // ダブルタップでリセット（操作系の上のタップは除く）
    var lastTap = null;
    function isControl(t) {
      return !!(t && t.closest && t.closest('button, a, input, select, textarea, [data-fsg-keep]'));
    }
    function onTouchEnd(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (e.touches && e.touches.length > 0) return; // まだ指が残っている
      var t = e.target;
      if (!root || !root.contains(t) || isControl(t)) { lastTap = null; return; }
      var now = Date.now();
      if (lastTap && now - lastTap < 320) {
        lastTap = null;
        opts.onReset('doubletap');
      } else {
        lastTap = now;
      }
    }
    function onDblClick(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (!root || !root.contains(e.target) || isControl(e.target)) return;
      opts.onReset('dblclick');
    }
    if (root) {
      root.addEventListener('touchend', onTouchEnd, false);
      root.addEventListener('dblclick', onDblClick, false);
    }

    var unlocked = false;
    return {
      version: VERSION,
      breaches: breaches,
      reset: function (src) { if (opts.onReset) opts.onReset(src || 'api'); },
      unlock: function () {
        if (unlocked) return;
        unlocked = true;
        doc.removeEventListener('gesturestart', onGesture, false);
        doc.removeEventListener('gesturechange', onGesture, false);
        doc.removeEventListener('gestureend', onGesture, false);
        doc.removeEventListener('touchmove', onTouchMove, { capture: true });
        doc.removeEventListener('wheel', onWheel, { capture: true });
        if (window.visualViewport) window.visualViewport.removeEventListener('resize', onVV);
        if (root) {
          root.removeEventListener('touchend', onTouchEnd, false);
          root.removeEventListener('dblclick', onDblClick, false);
          root.classList.remove('fsg-root');
        }
        rootEl.classList.remove('fsg-on');
        rootEl.style.overflow = saved.htmlOverflow;
        if (doc.body) doc.body.style.overflow = saved.bodyOverflow;
        var m = viewportMeta();
        if (m && saved.metaExisted) m.setAttribute('content', saved.meta);
      }
    };
  }

  return { lock: lock, clampCam: clampCam, panLimit: panLimit, version: VERSION };
})();

}
/* ==== end LayerFSGuard ==== */

/* COSMOS fullscreen 3D viewer.
   Grammar follows the MEDICINE structure 3D map: drag to rotate, pinch to zoom,
   inertia, fullscreen dedicated surface (page scroll is never hijacked).
   Models (proper-3D pass, 2026-12-22):
   - NASA official GLB: venus / pluto / iss / hubble / jwst (unchanged).
   - Space Radar (MIT) GLB built from published dimensions: tiangong / starlink
     (replaces the procedural schematics; the schematics remain as load-failure fallback).
   - Planets & Moon: real textures + real height data (NASA LOLA displacement for the
     Moon, MOLA-derived bump for Mars, MESSENGER-derived bump for Mercury),
     real axial tilts, Saturn/Uranus rings built from published ring radii,
     fresnel atmosphere shells where the body has an atmosphere.
   - Deep-sky: volumetric point models whose parameters (inclination, bulge
     fraction, arm structure, concentration) come from the real object.
   - Constellations: stars placed at their real relative distances
     (HYG Database v4.1), so the figure is a true 3D structure. */
(function(){
"use strict";
var home=document.getElementById('viewerHome');
var stage=document.getElementById('viewerStage');
var canvas=document.getElementById('viewerCanvas');
var viewerActive=false;
var titleEl=document.getElementById('viewerTitle');
var loadEl=document.getElementById('viewerLoading');
var noteEl=document.getElementById('viewerNote');
var renderer=null, scene=null, camera=null, current=null, raf=0;
var rot={x:0.35, y:0.6}, vel={x:0, y:0.0035}, dist=5.2, targetDist=5.2, fitDist=5.2;
var pointers={}, pinchD=0, pinchMid=null, dragging=false, lastX=0, lastY=0;
/* Common map grammar additions (2026-12-23): camTgt is the view
   centre offset that two-finger pan and focal pinch / wheel zoom
   move (the camera looks at it instead of the bare origin);
   openRot is the rotation open() started from, for double-tap
   reset. */
var camTgt={x:0, y:0}, openRot={x:0.35, y:0.6}, resetting=false;
var downTap=null, lastTapV=null;
function focalPointV(cx, cy){
  /* world point under a canvas position, on the z=camTgt plane */
  var r=canvas.getBoundingClientRect();
  if(!r.width || !r.height || !camera) return null;
  var t=Math.tan(camera.fov*Math.PI/360);
  var nx=((cx-r.left)/r.width)*2-1, ny=-(((cy-r.top)/r.height)*2-1);
  return { x: camTgt.x + nx*dist*t*camera.aspect, y: camTgt.y + ny*dist*t };
}
function focalShiftV(factor, cx, cy){
  var W=focalPointV(cx, cy);
  if(!W) return;
  camTgt.x += (W.x-camTgt.x)*(1-factor);
  camTgt.y += (W.y-camTgt.y)*(1-factor);
  clampCamTgtV();
}
function panV(dx, dy){
  var t=Math.tan(camera.fov*Math.PI/360);
  var wpp=2*dist*t/Math.max(1, canvas.clientHeight);
  camTgt.x -= dx*wpp;
  camTgt.y += dy*wpp;
  clampCamTgtV();
}

function clampCamTgtV(){
  /* DC-F4 (2) fix (2026-12-25): keep the view centre within one frame of
     the model centre, so pan / focal shift can never lose the object. */
  if(!camera) return;
  var t=Math.tan(camera.fov*Math.PI/360);
  var ly=dist*t, lx=ly*(camera.aspect||1);
  camTgt.x=Math.max(-lx, Math.min(lx, camTgt.x));
  camTgt.y=Math.max(-ly, Math.min(ly, camTgt.y));
}
function resetViewer(){
  resetting=true;
  vel.x=0; vel.y=0;
  targetDist=fitDist;
}
var ptMats=[]; /* shader point materials needing the pixel-scale uniform */
var I18N=window.I18N;
function lang(){ return localStorage.getItem('cosmosLang')||'ja'; }
function t(k){ var e=I18N[k]; if(!e) return k; return e[lang()]||e.en||e.ja||k; }

function initThree(){
  if(renderer) return true;
  if(typeof THREE==='undefined') return false;
  renderer=new THREE.WebGLRenderer({canvas:canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x02030a);
  camera=new THREE.PerspectiveCamera(46, 1, 0.1, 200);
  /* starfield backdrop */
  var n=900, pos=new Float32Array(n*3);
  for(var i=0;i<n;i++){
    var r=60, th=Math.random()*Math.PI*2, ph=Math.acos(2*Math.random()-1);
    pos[i*3]=r*Math.sin(ph)*Math.cos(th); pos[i*3+1]=r*Math.cos(ph); pos[i*3+2]=r*Math.sin(ph)*Math.sin(th);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({color:0xaFC4ff, size:0.55, sizeAttenuation:true, transparent:true, opacity:0.75})));
  /* lower ambient than before: a clear terminator is what makes a sphere read as a solid */
  scene.add(new THREE.AmbientLight(0x8899bb, 0.27));
  return true;
}
function resize(){
  if(!renderer) return;
  if(!canvas.clientWidth || !canvas.clientHeight) return;
  var w=canvas.clientWidth, h=canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect=w/h; camera.updateProjectionMatrix();
  fitDist=4.35/Math.min(1, camera.aspect);
  updatePtScale();
}
function updatePtScale(){
  if(!renderer) return;
  var dbH=renderer.domElement.height||600;
  var s=dbH/(2*Math.tan(camera.fov*Math.PI/360));
  for(var i=0;i<ptMats.length;i++) ptMats[i].uniforms.uScale.value=s;
}
/* ---- 3D quality pass (2026-12-24): procedural environment for
   reflections + code-generated solar-cell panel texture ---- */
var ENV_RT=null, PANEL_TX=null;
function qSeedV(seed){ var sd=seed>>>0; return function(){ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; }; }
function envTexture(){
  if(ENV_RT) return ENV_RT;
  if(!renderer || typeof THREE==='undefined') return null;
  try{
    var es=new THREE.Scene();
    var ecv=document.createElement('canvas'); ecv.width=512; ecv.height=256;
    var ec=ecv.getContext('2d');
    var egr=ec.createLinearGradient(0,0,0,256);
    egr.addColorStop(0,'#26314d'); egr.addColorStop(0.52,'#0a0e1c'); egr.addColorStop(0.58,'#3d4c6e'); egr.addColorStop(1,'#05070f');
    ec.fillStyle=egr; ec.fillRect(0,0,512,256);
    ec.fillStyle='rgba(255,244,214,0.95)'; ec.fillRect(60,52,150,44);
    ec.fillStyle='rgba(170,205,255,0.85)'; ec.fillRect(300,40,120,30);
    ec.fillStyle='rgba(255,255,255,0.55)'; ec.fillRect(190,120,90,18);
    var etx=new THREE.CanvasTexture(ecv);
    es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16), new THREE.MeshBasicMaterial({map:etx, side:THREE.BackSide})));
    var pm=new THREE.PMREMGenerator(renderer);
    ENV_RT=pm.fromScene(es, 0.04).texture;
    pm.dispose();
  }catch(e){ ENV_RT=null; }
  return ENV_RT;
}
function panelTextureV(){
  if(PANEL_TX) return PANEL_TX;
  var cv=document.createElement('canvas'); cv.width=256; cv.height=256;
  var c=cv.getContext('2d');
  c.fillStyle='#2c5f9e'; c.fillRect(0,0,256,256);
  var rnd=qSeedV(71);
  for(var y=0;y<8;y++) for(var x=0;x<4;x++){
    var px=x*64, py=y*32, l=0.92+rnd()*0.16;
    c.fillStyle='rgb('+Math.round(44*l)+','+Math.round(95*l)+','+Math.round(158*l)+')';
    c.fillRect(px+2,py+2,60,28);
    c.fillStyle='rgba(255,255,255,0.10)'; c.fillRect(px+2,py+2,60,5);
  }
  c.strokeStyle='rgba(8,18,36,0.85)'; c.lineWidth=2;
  for(var gx=0;gx<=4;gx++){ c.beginPath(); c.moveTo(gx*64,0); c.lineTo(gx*64,256); c.stroke(); }
  for(var gy=0;gy<=8;gy++){ c.beginPath(); c.moveTo(0,gy*32); c.lineTo(256,gy*32); c.stroke(); }
  PANEL_TX=new THREE.CanvasTexture(cv);
  return PANEL_TX;
}
function applyEnv(root){
  var env=envTexture(); if(!env || !root) return;
  root.traverse(function(o){
    if(o.isMesh && o.material && o.material.isMeshStandardMaterial){
      o.material.envMap=env;
      o.material.envMapIntensity=o.material.metalness>0.3? 0.95 : 0.35;
      o.material.needsUpdate=true;
    }
  });
}
function sunLight(dir){
  var l=new THREE.DirectionalLight(0xffffff, 1.5);
  l.position.copy(dir||new THREE.Vector3(4,1.6,3.2));
  return l;
}
/* ---- fresnel atmosphere shell (additive, back side) ---- */
function atmoShell(radius, hex, strength, power){
  var mat=new THREE.ShaderMaterial({
    uniforms:{ c:{value:new THREE.Color(hex)}, s:{value:strength}, p:{value:power||3.2} },
    vertexShader:"varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader:"uniform vec3 c; uniform float s; uniform float p; varying vec3 vN;"+
      "void main(){ float i=pow(max(0.0, 0.68 - dot(vN, vec3(0.0,0.0,1.0))), p)*s; gl_FragColor=vec4(c,1.0)*i; }",
    blending:THREE.AdditiveBlending, side:THREE.BackSide, transparent:true, depthWrite:false
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), mat);
}
/* ---- textured sphere with real height data / tilt / atmosphere ---- */
function texSphere(texFile, opts){
  opts=opts||{};
  var grp=new THREE.Group();          /* outer: receives the light */
  var tiltG=new THREE.Group();        /* inner: axial tilt */
  if(opts.tilt) tiltG.rotation.z=opts.tilt*Math.PI/180;
  grp.add(tiltG);
  var seg=opts.seg||[96,64];
  var mat=new THREE.MeshStandardMaterial({roughness:opts.rough!=null?opts.rough:0.95, metalness:0.0});
  var env0=envTexture(); if(env0){ mat.envMap=env0; mat.envMapIntensity=0.30; }
  if(opts.emissive){ mat.emissive=new THREE.Color(0xffffff); mat.emissiveIntensity=0.9; }
  var mesh=new THREE.Mesh(new THREE.SphereGeometry(1.55, seg[0], seg[1]), mat);
  tiltG.add(mesh);
  grp.userData.tiltG=tiltG;
  var tl=new THREE.TextureLoader();
  tl.load(texFile, function(tx){
    mat.map=tx; if(opts.emissive){ mat.emissiveMap=tx; } mat.needsUpdate=true;
    if(opts.selfBump){ mat.bumpMap=tx; mat.bumpScale=opts.selfBump; mat.needsUpdate=true; }
  });
  if(opts.bump) tl.load(opts.bump, function(tx){ mat.bumpMap=tx; mat.bumpScale=opts.bumpScale||0.5; mat.needsUpdate=true; });
  if(opts.disp) tl.load(opts.disp, function(tx){
    /* height data goes in as a bump map (fragment-level, full texture resolution).
       Vertex displacement at this texture/segment ratio aliases into spikes —
       verified on the Moon render, 2026-12-22. */
    mat.bumpMap=tx; mat.bumpScale=opts.dispScale; mat.needsUpdate=true;
  });
  if(opts.meshRotY) mesh.rotation.y=opts.meshRotY;
  if(opts.atmo) tiltG.add(atmoShell(1.55*opts.atmo.r, opts.atmo.color, opts.atmo.s, opts.atmo.p));
  if(opts.lightDir) grp.userData.light=sunLight(opts.lightDir); else grp.userData.light=sunLight();
  grp.add(grp.userData.light);
  return grp;
}
/* ---- rings from published radial structure ----
   Profile rows: [innerRs, outerRs, alpha, [r,g,b]] in planet radii, drawn on canvas. */
function ringTexture(profile, rMin, rMax){
  var W=1024, cv=document.createElement('canvas'); cv.width=W; cv.height=32;
  var c=cv.getContext('2d');
  var img=c.createImageData(W,32);
  var rrnd=qSeedV(1234);
  for(var x=0;x<W;x++){
    var rs=rMin+(x/(W-1))*(rMax-rMin), a=0, cr=200, cg=186, cb=158;
    for(var i=0;i<profile.length;i++){
      var p=profile[i];
      if(rs>=p[0]&&rs<=p[1]){ a=p[2]; if(p[3]){ cr=p[3][0]; cg=p[3][1]; cb=p[3][2]; } }
    }
    var grain=0.86+rrnd()*0.28; /* fine radial grain, code-generated */
    for(var y=0;y<32;y++){ var o=(y*W+x)*4; img.data[o]=Math.min(255,cr*grain); img.data[o+1]=Math.min(255,cg*grain); img.data[o+2]=Math.min(255,cb*grain); img.data[o+3]=Math.round(a*255*Math.min(1,grain+0.06)); }
  }
  c.putImageData(img,0,0);
  return new THREE.CanvasTexture(cv);
}
function ringMesh(profile, rMin, rMax){
  var geo=new THREE.RingGeometry(1.55*rMin, 1.55*rMax, 180, 1);
  var posA=geo.attributes.position, uvA=geo.attributes.uv, v=new THREE.Vector3();
  for(var i=0;i<posA.count;i++){
    v.fromBufferAttribute(posA,i);
    uvA.setXY(i, (v.length()/1.55 - rMin)/(rMax-rMin), 1);
  }
  var rtx2=ringTexture(profile, rMin, rMax);
  var m=new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map:rtx2, bumpMap:rtx2, bumpScale:0.6,
    roughness:0.9, metalness:0.0, side:THREE.DoubleSide, transparent:true, depthWrite:false}));
  var envR=envTexture(); if(envR){ m.material.envMap=envR; m.material.envMapIntensity=0.25; }
  m.rotation.x=-Math.PI/2;
  return m;
}
/* Saturn ring structure (radii in Saturn radii, published values):
   D 1.110-1.239 faint · C 1.239-1.527 dusky · B 1.527-1.951 bright ·
   Cassini division 1.951-2.025 near-empty · A 2.025-2.270 (Encke gap 2.214) · F 2.324 hairline */
var SATURN_RINGS=[
  [1.110,1.239,0.07,[168,158,140]],
  [1.239,1.527,0.30,[172,160,138]],
  [1.527,1.640,0.85,[206,192,158]],
  [1.640,1.760,0.95,[216,204,172]],
  [1.760,1.951,0.88,[210,196,162]],
  [1.951,2.025,0.05,[150,140,120]],
  [2.025,2.140,0.70,[198,186,154]],
  [2.140,2.211,0.74,[198,186,154]],
  [2.211,2.217,0.08,[150,140,120]],
  [2.217,2.270,0.70,[196,184,152]],
  [2.320,2.328,0.28,[210,200,170]]
];
/* Uranus rings: narrow dark rings, epsilon (1.961-2.000 Rs) the brightest */
var URANUS_RINGS=[
  [1.634,1.640,0.06],[1.714,1.720,0.10],[1.742,1.748,0.10],[1.766,1.772,0.10],
  [1.796,1.803,0.08],[1.843,1.850,0.08],[1.858,1.864,0.06],[1.861,1.868,0.16],
  [1.887,1.894,0.20],[1.952,1.958,0.10],[1.961,2.000,0.55,[214,236,238]]
];
var dracoLoader=null;
function gltfLoader(){
  var loader=new THREE.GLTFLoader();
  if(THREE.DRACOLoader){
    if(!dracoLoader){
      dracoLoader=new THREE.DRACOLoader();
      dracoLoader.setDecoderPath('draco/');
      dracoLoader.setDecoderConfig({type:'wasm'});
    }
    loader.setDRACOLoader(dracoLoader);
  }
  return loader;
}
function loadGLB(file, fallbackFn){
  var grp=new THREE.Group();
  grp.userData.light=sunLight(new THREE.Vector3(4,2.2,3.4)); grp.add(grp.userData.light);
  loadEl.style.display='flex';
  gltfLoader().load(file, function(gltf){
    var obj=gltf.scene;
    var box=new THREE.Box3().setFromObject(obj);
    var size=box.getSize(new THREE.Vector3());
    var center=box.getCenter(new THREE.Vector3());
    var maxDim=Math.max(size.x, size.y, size.z)||1;
    var s=3.1/maxDim;
    obj.scale.setScalar(s);
    obj.position.sub(center.multiplyScalar(s));
    applyEnv(obj);
    grp.add(obj);
    loadEl.style.display='none';
    if(current===grp) refitView();
  }, undefined, function(){
    loadEl.style.display='none';
    if(fallbackFn){ var f=fallbackFn(); if(f) grp.add(f); }
  });
  return grp;
}
/* ---- procedural satellites (fallback only, if a GLB fails to load) ---- */
function panelMat(){ var m=new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.45, metalness:0.35});
  var pt=panelTextureV(); m.map=pt; m.bumpMap=pt; m.bumpScale=0.02;
  var e1=envTexture(); if(e1){ m.envMap=e1; m.envMapIntensity=0.7; } return m; }
function bodyMat(){ var m=new THREE.MeshStandardMaterial({color:0xc9cfda, roughness:0.5, metalness:0.55});
  var e2=envTexture(); if(e2){ m.envMap=e2; m.envMapIntensity=1.0; } return m; }
function goldMat(){ var m=new THREE.MeshStandardMaterial({color:0xc9962e, roughness:0.4, metalness:0.6});
  var e3=envTexture(); if(e3){ m.envMap=e3; m.envMapIntensity=1.0; } return m; }
function box(w,h,d,mat,x,y,z){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat); m.position.set(x||0,y||0,z||0); return m; }
function cyl(rt,rb,h,mat,x,y,z,rz){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,48), mat);
  m.position.set(x||0,y||0,z||0); if(rz) m.rotation.z=rz; return m;
}
function tiangongModel(){
  var g=new THREE.Group();
  var bm=bodyMat(), pm=panelMat();
  g.add(cyl(0.42,0.42,2.6,bm,0,0,0,Math.PI/2));
  g.add(cyl(0.33,0.33,1.9,bm,-2.2,0,0,Math.PI/2));
  g.add(cyl(0.33,0.33,1.9,bm,2.2,0,0,Math.PI/2));
  g.add(cyl(0.3,0.3,1.5,bm,0,0,1.4,0));
  g.children[g.children.length-1].rotation.x=Math.PI/2;
  var w1=box(3.4,0.06,1.1,pm,0,0,-1.15); g.add(w1);
  var w2=box(3.4,0.06,1.1,pm,0,0,2.6); g.add(w2);
  g.add(box(0.5,0.5,0.4,goldMat(),0,0.45,0));
  g.userData.light=sunLight(new THREE.Vector3(4,2,3)); g.add(g.userData.light);
  return g;
}
function starlinkModel(){
  var g=new THREE.Group();
  g.add(box(0.9,0.16,0.55,bodyMat(),0,0,0));
  g.add(box(0.95,2.6,0.05,panelMat(),0,1.5,0));
  g.add(box(0.2,0.2,0.2,goldMat(),0,-0.2,0));
  g.userData.light=sunLight(new THREE.Vector3(4,2,3)); g.add(g.userData.light);
  return g;
}
/* ---- volumetric shader points (per-point size / colour / alpha) ---- */
function seededRand(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function gauss(rnd){ var u=0,v=0; while(!u)u=rnd(); while(!v)v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function volPoints(pts, cols, sizes, alphas){
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts),3));
  g.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(cols),3));
  g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(sizes),1));
  g.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(alphas),1));
  var mat=new THREE.ShaderMaterial({
    uniforms:{ uScale:{value:1000} },
    vertexShader:"attribute vec3 aColor; attribute float aSize; attribute float aAlpha;"+
      "uniform float uScale; varying vec3 vC; varying float vA;"+
      "void main(){ vC=aColor; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);"+
      " gl_PointSize=aSize*uScale/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }",
    fragmentShader:"varying vec3 vC; varying float vA;"+
      "void main(){ vec2 q=gl_PointCoord-vec2(0.5); float d=length(q);"+
      " float a=smoothstep(0.5,0.06,d)*vA; if(a<0.004) discard; gl_FragColor=vec4(vC,a); }",
    blending:THREE.AdditiveBlending, depthWrite:false, transparent:true
  });
  ptMats.push(mat);
  updatePtScale();
  return new THREE.Points(g, mat);
}
function Pusher(){ this.p=[]; this.c=[]; this.s=[]; this.a=[]; }
Pusher.prototype.push=function(x,y,z,col,size,alpha){
  this.p.push(x,y,z); this.c.push(col[0],col[1],col[2]); this.s.push(size); this.a.push(alpha);
};
Pusher.prototype.build=function(){ return volPoints(this.p, this.c, this.s, this.a); };

/* ---- deep-sky volumetric models; parameters are the real object's ----
   incl = disk inclination (deg, 0 face-on, 90 edge-on) · bulge = bulge light fraction */
var DSP={
  M31:  {kind:'spiral', incl:77, bulge:0.30, arms:2, wind:3.1, floc:0.25, n:13000},
  M33:  {kind:'spiral', incl:54, bulge:0.08, arms:2, wind:2.4, floc:0.75, n:12000},
  M51:  {kind:'spiral', incl:22, bulge:0.22, arms:2, wind:3.6, floc:0.10, n:13000},
  M81:  {kind:'spiral', incl:59, bulge:0.38, arms:2, wind:2.9, floc:0.20, n:12000},
  M104: {kind:'spiral', incl:84, bulge:0.62, arms:2, wind:2.6, floc:0.15, n:13000, dustLane:true},
  M87:  {kind:'elliptical', flat:0.12, n:11000, jet:true},
  LMC:  {kind:'barred', incl:35, n:11000},
  SMC:  {kind:'irregular', n:9000},
  M13:  {kind:'globular', conc:2.4, n:9000},
  'NGC 5139': {kind:'globular', conc:1.7, n:10000},
  'NGC 104':  {kind:'globular', conc:2.9, n:9000},
  M45:   {kind:'open', subtype:'pleiades', n:2600},
  M44:   {kind:'open', subtype:'loose', n:1400},
  'NGC 869': {kind:'open', subtype:'double', n:2200},
  'Mel 25':  {kind:'open', subtype:'hyades', n:900},
  M57:   {kind:'pnRing', n:8000},
  M27:   {kind:'pnLobes', n:8000},
  M1:    {kind:'snr', n:9000},
  M42:   {kind:'orion', n:11000},
  M8:    {kind:'lagoon', n:9000}
};
function spiralModel(P, rnd){
  var B=new Pusher(), i, n=P.n;
  var nB=Math.floor(n*P.bulge), nD=n-nB;
  for(i=0;i<nB;i++){ /* de Vaucouleurs-like bulge: strongly centre-weighted */
    var rb=Math.pow(rnd(),2.6)*0.52, th=rnd()*6.283, ph=Math.acos(2*rnd()-1);
    B.push(rb*Math.sin(ph)*Math.cos(th), rb*Math.sin(ph)*Math.sin(th), rb*Math.cos(ph)*0.62,
      [1.0,0.88,0.70], 0.020+rnd()*0.016, 0.75);
  }
  for(i=0;i<nD;i++){
    var t=Math.pow(rnd(),0.8);                    /* 0 centre .. 1 rim */
    var arm=(P.floc>0.5&&rnd()<P.floc)? Math.floor(rnd()*5) : (i%P.arms);
    var th2=arm*(6.283/Math.max(2,P.arms)) + t*P.wind + gauss(rnd)*(0.05+0.30*t*P.floc+0.06*t);
    var r=0.14+t*1.30;
    var x=Math.cos(th2)*r+gauss(rnd)*0.03, y=Math.sin(th2)*r+gauss(rnd)*0.03;
    var z=gauss(rnd)*(0.016+0.028*Math.exp(-r*1.1));
    var col, sz=0.016+rnd()*0.014, al=0.8;
    var u=rnd();
    if(u<0.07){ col=[1.0,0.55,0.62]; sz=0.034; }              /* HII knots on the arms */
    else if(u<0.55){ col=[0.74,0.84,1.0]; }                    /* young blue disk */
    else { col=[0.95,0.88,0.74]; }                             /* older disk stars */
    if(P.dustLane && Math.abs(z)<0.030 && r>0.55 && r<1.35){ col=[0.45,0.36,0.26]; al=0.35; }
    B.push(x,y,z,col,sz,al);
  }
  var nH=Math.floor(n*0.05); /* sparse stellar halo */
  for(i=0;i<nH;i++){ var rh=Math.pow(rnd(),1.4)*1.5, th3=rnd()*6.283, ph2=Math.acos(2*rnd()-1);
    B.push(rh*Math.sin(ph2)*Math.cos(th3), rh*Math.cos(ph2), rh*Math.sin(ph2)*Math.sin(th3), [0.9,0.85,0.75], 0.014, 0.35); }
  var g=new THREE.Group(); g.add(B.build());
  /* the disk is built facing the camera (normal +Z), so the astronomical
     inclination applies directly, and the viewer's turntable rotation
     swings the disk through its edge-on profile */
  g.rotation.x=(P.incl||0)*Math.PI/180;
  return g;
}
function ellipticalModel(P, rnd){
  var B=new Pusher(), i;
  for(i=0;i<P.n;i++){
    var r=Math.pow(rnd(),2.2)*1.25, th=rnd()*6.283, ph=Math.acos(2*rnd()-1);
    B.push(r*Math.sin(ph)*Math.cos(th), r*Math.sin(ph)*Math.sin(th), r*Math.cos(ph)*(1-P.flat),
      [1.0,0.90,0.74], 0.018+rnd()*0.014, 0.75);
  }
  if(P.jet){ /* M87's relativistic jet: one-sided, blue-white, knotted */
    for(i=0;i<800;i++){
      var jt=Math.pow(rnd(),1.3)*1.55+0.06;
      B.push(jt+gauss(rnd)*0.03, gauss(rnd)*0.028+jt*0.10, gauss(rnd)*0.028,
        [0.72,0.84,1.0], 0.020+rnd()*0.02, 0.85);
    }
  }
  var g=new THREE.Group(); g.add(B.build()); g.rotation.z=0.5; return g;
}
function barredModel(P, rnd){ /* LMC: off-centre bar + one dominant arm */
  var B=new Pusher(), i;
  for(i=0;i<P.n*0.34;i++){ var bx=(rnd()-0.5)*1.5, by=gauss(rnd)*0.16, bz=gauss(rnd)*0.07;
    B.push(bx,by,bz,[1.0,0.9,0.72],0.018+rnd()*0.014,0.8); }
  for(i=0;i<P.n*0.66;i++){
    var t=Math.pow(rnd(),0.85), th=0.6+t*2.6+gauss(rnd)*0.22, r=0.35+t*1.15;
    var col=rnd()<0.5?[0.74,0.84,1.0]:[0.95,0.88,0.74]; var sz=0.016+rnd()*0.014;
    if(rnd()<0.08){ col=[1.0,0.55,0.62]; sz=0.034; }
    B.push(Math.cos(th)*r, Math.sin(th)*r, gauss(rnd)*0.05, col, sz, 0.8);
  }
  var g=new THREE.Group(); g.add(B.build()); g.rotation.x=P.incl*Math.PI/180; return g;
}
function irregularModel(P, rnd){ /* SMC: clumpy, famously elongated along the line of sight */
  var B=new Pusher(), i;
  var clumps=[[0,0,0,0.55],[0.5,0.15,0.5,0.3],[-0.45,-0.1,-0.6,0.32],[0.15,0,1.0,0.26],[-0.1,0.05,-1.05,0.24]];
  for(i=0;i<P.n;i++){
    var c=clumps[Math.floor(rnd()*clumps.length)];
    var col=rnd()<0.55?[0.78,0.86,1.0]:[0.95,0.9,0.76]; var sz=0.016+rnd()*0.014;
    if(rnd()<0.06){ col=[1.0,0.55,0.62]; sz=0.032; }
    B.push(c[0]+gauss(rnd)*c[3]*0.6, c[1]+gauss(rnd)*c[3]*0.45, c[2]+gauss(rnd)*c[3]*0.75, col, sz, 0.8);
  }
  var g=new THREE.Group(); g.add(B.build()); g.rotation.x=0.35; return g;
}
function globularModel(P, rnd){
  var B=new Pusher(), i;
  for(i=0;i<P.n;i++){
    var r=1.35*Math.pow(rnd(), P.conc), th=rnd()*6.283, ph=Math.acos(2*rnd()-1);
    var col=[1.0,0.93,0.78], sz=0.016+rnd()*0.013, al=0.8;
    var u=rnd();
    if(u<0.03){ col=[0.72,0.85,1.0]; }                        /* blue stragglers */
    else if(u<0.07){ col=[1.0,0.72,0.45]; sz=0.034; }          /* red giants */
    B.push(r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph), r*Math.sin(ph)*Math.sin(th), col, sz, al);
  }
  var g=new THREE.Group(); g.add(B.build()); return g;
}
function openModel(P, rnd){
  var B=new Pusher(), i;
  if(P.subtype==='pleiades'){
    var bright=[[-0.5,0.1,0.1],[0.35,0.3,-0.15],[0.05,-0.25,0.3],[-0.15,0.45,-0.3],[0.6,-0.1,0.2],[-0.65,-0.3,-0.2],[0.15,0.05,0.55]];
    bright.forEach(function(bp){ B.push(bp[0],bp[1],bp[2],[0.82,0.90,1.0],0.085,1.0); });
    for(i=0;i<700;i++){ var th=rnd()*6.283, ph=Math.acos(2*rnd()-1), r=Math.pow(rnd(),1.5)*1.15;
      B.push(r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph)*0.8, r*Math.sin(ph)*Math.sin(th), [0.78,0.87,1.0], 0.02+rnd()*0.016, 0.75); }
    for(i=0;i<1800;i++){ var th2=rnd()*6.283, ph2=Math.acos(2*rnd()-1), r2=0.35+Math.pow(rnd(),1.6)*1.15;
      B.push(r2*Math.sin(ph2)*Math.cos(th2), r2*Math.cos(ph2)*0.75, r2*Math.sin(ph2)*Math.sin(th2), [0.55,0.70,1.0], 0.10+rnd()*0.10, 0.05+rnd()*0.05); } /* reflection nebulosity */
  } else if(P.subtype==='double'){
    [[-0.55,0,0],[0.55,0.05,0.1]].forEach(function(cc){
      for(var j=0;j<P.n/2;j++){ var th=rnd()*6.283, ph=Math.acos(2*rnd()-1), r=Math.pow(rnd(),1.9)*0.72;
        B.push(cc[0]+r*Math.sin(ph)*Math.cos(th), cc[1]+r*Math.cos(ph), cc[2]+r*Math.sin(ph)*Math.sin(th),
          rnd()<0.6?[0.78,0.87,1.0]:[1.0,0.9,0.74], 0.018+rnd()*0.015, 0.8); }
    });
  } else if(P.subtype==='hyades'){
    for(i=0;i<P.n;i++){ var side=rnd()<0.5?-1:1, tt=rnd();
      B.push(side*tt*0.95+gauss(rnd)*0.13, tt*0.62+gauss(rnd)*0.13, gauss(rnd)*0.35,
        rnd()<0.22?[1.0,0.78,0.52]:[0.95,0.92,0.85], 0.022+rnd()*0.016, 0.85); }
  } else {
    for(i=0;i<P.n;i++){ var cx=(rnd()-0.5)*0.5, th=rnd()*6.283, ph=Math.acos(2*rnd()-1), r=Math.pow(rnd(),1.5)*1.1;
      B.push(cx+r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph)*0.8, r*Math.sin(ph)*Math.sin(th),
        rnd()<0.35?[1.0,0.9,0.7]:[0.78,0.87,1.0], 0.02+rnd()*0.015, 0.8); }
  }
  var g=new THREE.Group(); g.add(B.build()); return g;
}
function pnRingModel(P, rnd){ /* M57: torus shell + cavity fill + halo + central white dwarf */
  var B=new Pusher(), i;
  for(i=0;i<P.n*0.72;i++){
    var th=rnd()*6.283, tube=gauss(rnd)*0.17;
    var rr=1.0+gauss(rnd)*0.10;
    var x=Math.cos(th)*rr, y=Math.sin(th)*rr, z=tube;
    var col=(Math.abs(z)>0.16||rr>1.12)? [0.95,0.55,0.45] : [0.55,0.95,0.82];
    B.push(x,y,z,col,0.02+rnd()*0.014,0.8);
  }
  for(i=0;i<P.n*0.16;i++){ var th2=rnd()*6.283, r2=Math.pow(rnd(),0.6)*0.8;
    B.push(Math.cos(th2)*r2, Math.sin(th2)*r2, gauss(rnd)*0.07, [0.55,0.95,0.82], 0.018, 0.4); }
  for(i=0;i<P.n*0.12;i++){ var th3=rnd()*6.283, ph3=Math.acos(2*rnd()-1), r3=1.35+rnd()*0.5;
    B.push(r3*Math.sin(ph3)*Math.cos(th3), r3*Math.cos(ph3), r3*Math.sin(ph3)*Math.sin(th3), [0.9,0.6,0.5], 0.02, 0.3); }
  B.push(0,0,0,[1,1,1],0.075,1.0);
  var g=new THREE.Group(); g.add(B.build()); g.rotation.x=0.6; return g;
}
function pnLobesModel(P, rnd){ /* M27: two lobes pinched at the waist */
  var B=new Pusher(), i;
  for(i=0;i<P.n;i++){
    var side=rnd()<0.5?-1:1, cx=side*0.55;
    var th=rnd()*6.283, ph=Math.acos(2*rnd()-1), r=Math.pow(rnd(),1.35)*0.78;
    var x=cx+r*Math.sin(ph)*Math.cos(th), y=r*Math.cos(ph)*0.82, z=r*Math.sin(ph)*Math.sin(th);
    if(Math.abs(x)<0.30 && Math.hypot(y,z)>0.42) continue;    /* the pinch */
    var edge=r>0.55;
    B.push(x,y,z, edge?[0.95,0.58,0.45]:[0.58,0.95,0.84], 0.02+rnd()*0.014, 0.8);
  }
  B.push(0,0,0,[1,1,1],0.07,1.0);
  var g=new THREE.Group(); g.add(B.build()); g.rotation.z=0.45; g.rotation.x=0.3; return g;
}
function snrModel(P, rnd){ /* M1: filamentary ellipsoid + central pulsar */
  var B=new Pusher(), i, placed=0, guard=0;
  while(placed<P.n && guard++<P.n*30){
    var th=rnd()*6.283, ph=Math.acos(2*rnd()-1), r=0.55+Math.pow(rnd(),1.3)*0.85;
    var x=r*Math.sin(ph)*Math.cos(th)*1.25, y=r*Math.cos(ph)*0.92, z=r*Math.sin(ph)*Math.sin(th)*0.95;
    var fil=Math.abs(Math.sin(6*x+3*y)*Math.sin(5*y+2*z)*Math.sin(4*z+5*x));
    if(rnd()>0.25+fil*0.95) continue;                          /* keep the web, drop the fog */
    B.push(x,y,z, rnd()<0.45?[0.62,0.82,1.0]:[1.0,0.72,0.55], 0.018+rnd()*0.014, 0.8);
    placed++;
  }
  B.push(0,0,0,[0.85,0.92,1.0],0.08,1.0);
  var g=new THREE.Group(); g.add(B.build()); g.rotation.z=0.4; return g;
}
function sfrModel(P, rnd, lagoon){
  var B=new Pusher(), i;
  var clumps= lagoon? [[-0.55,0,0,0.5],[0.55,0.05,0.1,0.48],[0.18,0.05,0,0.16]]
                    : [[0,0,0,0.34],[-0.75,-0.18,0.1,0.4],[0.7,-0.22,-0.1,0.42],[0.1,0.42,-0.2,0.3],[-0.3,-0.5,0.25,0.3],[0.45,0.3,0.3,0.26]];
  for(i=0;i<P.n;i++){
    var c=clumps[Math.floor(Math.pow(rnd(),1.6)*clumps.length)];
    var x=c[0]+gauss(rnd)*c[3], y=c[1]+gauss(rnd)*c[3]*0.72, z=c[2]+gauss(rnd)*c[3]*0.7;
    if(lagoon && Math.abs(x)<0.10 && rnd()<0.85) continue;     /* the dark lane */
    var core=Math.hypot(x,y,z)<0.4;
    var col, sz=0.02+rnd()*0.02, al=0.55;
    if(lagoon){ col=core?[1.0,0.85,0.7]:[1.0,0.60,0.55]; }
    else { col=core?[0.62,0.97,0.90]:[0.88,0.55,0.42]; }
    if(rnd()<0.012){ col=[1,1,1]; sz=0.055; al=1.0; }          /* embedded young stars */
    B.push(x,y,z,col,sz,al);
  }
  if(!lagoon){ /* the Trapezium */
    [[0,0,0],[0.05,0.03,0.02],[-0.04,0.02,-0.03],[0.02,-0.04,0.04]].forEach(function(tp){
      B.push(tp[0],tp[1],tp[2],[1,1,1],0.07,1.0); });
    for(i=0;i<500;i++){ var bx=(rnd()-0.5)*1.5;                 /* the Bar */
      B.push(bx,-0.30+gauss(rnd)*0.045,gauss(rnd)*0.06,[0.7,0.95,0.88],0.02,0.6); }
  }
  var g=new THREE.Group(); g.add(B.build()); return g;
}
function dsoModel(d){
  var P=DSP[d.id]||{kind:d.type, n:6000};
  var rnd=seededRand(d.id.split('').reduce(function(a,c){return a+c.charCodeAt(0);},7));
  switch(P.kind){
    case 'spiral': return spiralModel(P, rnd);
    case 'elliptical': return ellipticalModel(P, rnd);
    case 'barred': return barredModel(P, rnd);
    case 'irregular': return irregularModel(P, rnd);
    case 'globular': return globularModel(P, rnd);
    case 'open': return openModel(P, rnd);
    case 'pnRing': return pnRingModel(P, rnd);
    case 'pnLobes': return pnLobesModel(P, rnd);
    case 'snr': return snrModel(P, rnd);
    case 'orion': return sfrModel(P, rnd, false);
    case 'lagoon': return sfrModel(P, rnd, true);
  }
  /* fallbacks for any unlisted type */
  if(d.type==='s') return spiralModel({incl:55, bulge:0.25, arms:2, wind:3.0, floc:0.3, n:9000}, rnd);
  if(d.type==='gc') return globularModel({conc:2.2, n:8000}, rnd);
  if(d.type==='oc') return openModel({subtype:'loose', n:1400}, rnd);
  if(d.type==='pn') return pnRingModel({n:7000}, rnd);
  if(d.type==='snr') return snrModel({n:8000}, rnd);
  return sfrModel({n:8000}, rnd, false);
}
/* ---- constellations at their real relative distances (HYG v4.1) ---- */
var constDistLoading=null;
function ensureConstDist(cb){
  if(window.CONST_DIST){ cb(true); return; }
  if(constDistLoading){ constDistLoading.push(cb); return; }
  constDistLoading=[cb];
  var sc=document.createElement('script');
  sc.src='const-dist.js';
  sc.onload=function(){ var cbs=constDistLoading; constDistLoading=null; cbs.forEach(function(f){ f(true); }); };
  sc.onerror=function(){ var cbs=constDistLoading; constDistLoading=null; cbs.forEach(function(f){ f(false); }); };
  document.head.appendChild(sc);
}
function ciColor(ci){
  if(ci==null) return [0.92,0.94,1.0];
  var stops=[[-0.3,[0.65,0.76,1.0]],[0.0,[0.82,0.88,1.0]],[0.35,[1.0,0.98,0.94]],[0.65,[1.0,0.93,0.78]],[1.0,[1.0,0.83,0.58]],[1.6,[1.0,0.68,0.42]]];
  for(var i=1;i<stops.length;i++){
    if(ci<=stops[i][0]){
      var a=stops[i-1], b=stops[i], f=(ci-a[0])/(b[0]-a[0]);
      return [a[1][0]+(b[1][0]-a[1][0])*f, a[1][1]+(b[1][1]-a[1][1])*f, a[1][2]+(b[1][2]-a[1][2])*f];
    }
  }
  return [1.0,0.62,0.38];
}
function constModel(abbr){
  var stars=(window.SKY_DATA.stars||[]).filter(function(s){ return s[5]===abbr; });
  var grp=new THREE.Group();
  if(!stars.length) return grp;
  var CD=window.CONST_DIST||{};
  var withD=[], med=60;
  stars.forEach(function(s){ var e=CD[s[0]]; if(e&&e[0]>0) withD.push(e[0]); });
  if(withD.length){ withD.sort(function(a,b){return a-b;}); med=withD[Math.floor(withD.length/2)]; }
  function distOf(s){ var e=CD[s[0]]; return (e&&e[0]>0)? e[0] : med; }
  var logs=stars.map(function(s){ return Math.log10(Math.max(2, distOf(s))); });
  var sortedLogs=logs.slice().sort(function(a,b){return a-b;});
  var lmed=sortedLogs[Math.floor(sortedLogs.length/2)];
  function dirV(raDeg, decDeg){
    var ra=raDeg*Math.PI/180, dec=decDeg*Math.PI/180;
    return new THREE.Vector3(Math.cos(dec)*Math.cos(ra), Math.sin(dec), Math.cos(dec)*Math.sin(ra));
  }
  var raw=[], centroid=new THREE.Vector3();
  stars.forEach(function(s, idx){
    /* compressed true depth: radius 2.0 + 0.9 per decade around the median
       distance. Full log-range mapping (0.85..3.15) tore the familiar figure
       apart from any viewpoint; compressed, the figure stays recognisable
       while rotation still reveals which stars are truly near or far. */
    var r=2.0+0.9*(logs[idx]-lmed);
    var p=dirV(s[1], s[2]).multiplyScalar(r);
    raw.push(p); centroid.add(p);
  });
  centroid.divideScalar(stars.length);
  var B=new Pusher();
  var posByKey={};
  stars.forEach(function(s, idx){
    var p=raw[idx].clone().sub(centroid);
    posByKey[s[1].toFixed(2)+','+s[2].toFixed(2)]=p;
    var e=CD[s[0]];
    var sz=Math.max(0.030, 0.115-0.016*s[3]);
    B.push(p.x, p.y, p.z, ciColor(e? e[1] : null), sz, 1.0);
  });
  grp.add(B.build());
  var lines=window.SKY_DATA.lines[abbr]||[];
  var lpts=[];
  function findPt(rd){
    var key=rd[0].toFixed(2)+','+rd[1].toFixed(2);
    if(posByKey[key]) return posByKey[key];
    var best=null, bd=1e9;
    stars.forEach(function(s, idx){
      var dra=((s[1]-rd[0]+540)%360)-180, dde=s[2]-rd[1];
      var dd=dra*dra+dde*dde; if(dd<bd){ bd=dd; best=raw[idx].clone().sub(centroid); }
    });
    return bd<4? best : null;
  }
  lines.forEach(function(seg){
    for(var i=0;i+1<seg.length;i++){
      var a=findPt(seg[i]), b=findPt(seg[i+1]);
      if(a&&b) lpts.push(a.x,a.y,a.z, b.x,b.y,b.z);
    }
  });
  if(lpts.length){
    var lg=new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lpts),3));
    grp.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color:0xe8b34b, transparent:true, opacity:0.55})));
  }
  /* orient so the first view is the Earth view. The points are mirrored in x
     (the sky seen from inside has RA increasing to the left), so the view
     basis is built from the mirrored centroid: +Z back toward the observer,
     +Y toward celestial north. */
  var holder=new THREE.Group();
  var inner=new THREE.Group();
  inner.scale.x=-1;
  inner.add(grp);
  holder.add(inner);
  var fwdM=centroid.clone(); fwdM.x*=-1;
  var zA=fwdM.normalize().negate();
  var yA=new THREE.Vector3(0,1,0).sub(zA.clone().multiplyScalar(zA.y)).normalize();
  var xA=new THREE.Vector3().crossVectors(yA, zA);
  var m=new THREE.Matrix4().makeBasis(xA, yA, zA);
  holder.quaternion.setFromRotationMatrix(m);
  return holder;
}
function normalizeGroup(g, targetR){
  var box=new THREE.Box3().setFromObject(g);
  var sphere=box.getBoundingSphere(new THREE.Sphere());
  if(sphere.radius>0.01){
    var s=targetR/sphere.radius;
    var holder=new THREE.Group();
    g.position.sub(sphere.center);
    holder.add(g);
    holder.scale.setScalar(s);
    return holder;
  }
  return g;
}
function buildObject(ref){
  var A=window.ASTRO;
  loadEl.style.display='none';
  if(ref.kind==='body'){
    var id=ref.id;
    if(id==='venus'){
      var vg=loadGLB('https://christopher-studio-assets.pages.dev/stars/glb/venus.glb');
      vg.add(atmoShell(1.66, 0xe8cc85, 0.55, 3.0));
      return vg;
    }
    if(id==='pluto') return loadGLB('https://christopher-studio-assets.pages.dev/stars/glb/pluto.glb');
    if(id==='sun') return texSphere('tex/sun.jpg', {emissive:true, selfBump:0.25, atmo:{r:1.22, color:0xff8f3d, s:0.85, p:2.6}});
    if(id==='moon'){
      var now=new Date(), mm=A.moonRaDec(now), sr=A.sunRaDec(now);
      var phaseA=Math.acos(Math.max(-1,Math.min(1, 2*(mm.illum||0)-1)));
      var elong=((sr.ra-mm.ra+36)%24)-12;
      var pa=Math.atan2(Math.sin(elong*Math.PI/12), 0.4);
      var lx=Math.sin(pa)*Math.sin(phaseA), ly=Math.cos(pa)*Math.sin(phaseA), lz=Math.cos(phaseA);
      /* LOLA elevation (NASA SVS CGI Moon Kit, ldem_3_8bit) as bump shading.
         meshRotY -90deg: three.js puts the texture centre at +X; rotating the
         mesh brings the familiar near side (and the phase terminator) to face
         the viewer, as the phase light direction assumes. */
      return texSphere('tex/moon.jpg', {lightDir:new THREE.Vector3(lx*5, ly*5, lz*5+0.6),
        disp:'tex/moon-height.jpg', dispScale:0.30, meshRotY:-Math.PI/2, tilt:6.68});
    }
    /* Mercury: the community "bump" file for Mercury is a crater-density map,
       not elevation — as bump it shreds the surface (verified on renders).
       The MESSENGER mosaic's own shading carries the relief instead. */
    if(id==='mercury') return texSphere('tex/mercury.jpg', {selfBump:0.12, tilt:0.03});
    if(id==='mars') return texSphere('tex/mars.jpg', {bump:'tex/mars-bump.jpg', bumpScale:0.45, tilt:25.19,
      atmo:{r:1.045, color:0xc96f42, s:0.30, p:3.6}});
    if(id==='jupiter') return texSphere('tex/jupiter.jpg', {selfBump:0.012, tilt:3.13,
      atmo:{r:1.05, color:0xd8b98a, s:0.22, p:3.6}});
    if(id==='saturn'){
      /* light placed above the ring plane so the rings are sunlit, not edge-dark */
      var g=texSphere('tex/saturn.jpg', {tilt:26.73, lightDir:new THREE.Vector3(3.2, 3.4, 2.4)});
      g.userData.tiltG.add(ringMesh(SATURN_RINGS, 1.110, 2.328));
      return g;
    }
    if(id==='uranus'){
      var ug=texSphere('tex/uranus.jpg', {tilt:97.77, atmo:{r:1.05, color:0x9fe3dd, s:0.35, p:3.4}});
      ug.userData.tiltG.add(ringMesh(URANUS_RINGS, 1.60, 2.01));
      return ug;
    }
    if(id==='neptune') return texSphere('tex/neptune.jpg', {tilt:28.32,
      atmo:{r:1.05, color:0x5f7dff, s:0.45, p:3.4}});
  }
  if(ref.kind==='sat'){
    if(ref.id==='iss') return loadGLB('https://christopher-studio-assets.pages.dev/stars/glb/iss.glb');
    if(ref.id==='hst') return loadGLB('https://christopher-studio-assets.pages.dev/stars/glb/hubble.glb');
    if(ref.id==='jwst') return loadGLB('https://christopher-studio-assets.pages.dev/stars/glb/jwst.glb');
    if(ref.id==='css') return loadGLB('https://christopher-studio-assets.pages.dev/stars/glb/tiangong.glb', tiangongModel);
    if(ref.id==='starlink') return loadGLB('https://christopher-studio-assets.pages.dev/stars/glb/starlink.glb', starlinkModel);
  }
  if(ref.kind==='dso'){
    var d=(window.COSMOS_CONTENT.dsos||[]).filter(function(x){return x.id===ref.id;})[0];
    if(d) return normalizeGroup(dsoModel(d), 2.0);
  }
  if(ref.kind==='const'){
    return normalizeGroup(constModel(ref.id), 2.0);
  }
  return new THREE.Group();
}
/* frame the whole object (Saturn's rings included), not just the globe.
   Radius from the true geometry bounding spheres: an AABB-derived sphere
   would inflate a globe by sqrt(3) and frame everything too far away. */
function refitView(){
  if(!current || !camera) return;
  current.updateMatrixWorld(true);
  var radius=0;
  current.traverse(function(o){
    if(o.isMesh || o.isPoints || o.isLineSegments){
      var g=o.geometry;
      if(!g.boundingSphere) g.computeBoundingSphere();
      var c=g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
      radius=Math.max(radius, c.length()+g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis());
    }
  });
  if(!(radius>0)) return;
  var need=radius/(Math.tan(camera.fov*Math.PI/360)*Math.min(1, camera.aspect))*1.04;
  targetDist=Math.max(fitDist, need);
  dist=targetDist;
}
function disposeGroup(g){
  g.traverse(function(o){
    if(o.geometry) o.geometry.dispose();
    if(o.material){
      var ms=Array.isArray(o.material)? o.material : [o.material];
      ms.forEach(function(mm){ for(var k in mm){ var v=mm[k]; if(v&&v.isTexture) v.dispose(); } mm.dispose(); });
    }
  });
}
function clearCurrent(){
  if(current){ scene.remove(current); disposeGroup(current); current=null; }
  ptMats=[];
}
function animate(){
  raf=requestAnimationFrame(animate);
  if(!renderer || !viewerActive) return;
  resize();
  if(!dragging){ rot.y+=vel.y; rot.x+=vel.x; vel.x*=0.948; vel.y=vel.y*0.948+0.0035*0.052; }
  if(resetting && !dragging){
    rot.x+=(openRot.x-rot.x)*0.16; rot.y+=(openRot.y-rot.y)*0.16;
    camTgt.x+=(0-camTgt.x)*0.16; camTgt.y+=(0-camTgt.y)*0.16;
    if(Math.abs(openRot.x-rot.x)<0.002 && Math.abs(openRot.y-rot.y)<0.002 && Math.hypot(camTgt.x, camTgt.y)<0.005) resetting=false;
  }
  dist+=(targetDist-dist)*0.12;
  clampCamTgtV();
  if(current){ current.rotation.y=rot.y; current.rotation.x=rot.x; }
  camera.position.set(camTgt.x, camTgt.y, dist);
  camera.lookAt(camTgt.x, camTgt.y, 0);
  renderer.render(scene, camera);
}
/* pointer controls: drag rotate w/ inertia, pinch zoom, wheel zoom */
function pList(){ return Object.keys(pointers).map(function(k){ return pointers[k]; }); }
canvas.addEventListener('pointerdown', function(e){
  pointers[e.pointerId]={x:e.clientX, y:e.clientY};
  dragging=true; resetting=false; lastX=e.clientX; lastY=e.clientY;
  var ps=pList();
  if(ps.length===2){ pinchD=Math.hypot(ps[0].x-ps[1].x, ps[0].y-ps[1].y); pinchMid={x:(ps[0].x+ps[1].x)/2, y:(ps[0].y+ps[1].y)/2}; downTap=null; }
  else downTap={x:e.clientX, y:e.clientY, t:e.timeStamp, moved:0};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', function(e){
  if(!pointers[e.pointerId]) return;
  pointers[e.pointerId]={x:e.clientX, y:e.clientY};
  if(downTap) downTap.moved=Math.max(downTap.moved, Math.hypot(e.clientX-downTap.x, e.clientY-downTap.y));
  var ps=pList();
  if(ps.length===2){
    var d=Math.hypot(ps[0].x-ps[1].x, ps[0].y-ps[1].y);
    var nmid={x:(ps[0].x+ps[1].x)/2, y:(ps[0].y+ps[1].y)/2};
    if(pinchD>0 && fsOn()){
      var oldTD=targetDist;
      targetDist=Math.max(fitDist*0.5, Math.min(fitDist*2.4, targetDist*pinchD/Math.max(20,d)));
      /* focal pinch + two-finger pan (common map grammar,
         2026-12-23): zoom toward the pinch centre; the midpoint's
         own movement pans the view */
      if(targetDist!==oldTD) focalShiftV(targetDist/oldTD, nmid.x, nmid.y);
      if(pinchMid) panV(nmid.x-pinchMid.x, nmid.y-pinchMid.y);
    }
    pinchD=d;
    pinchMid=nmid;
  } else if(dragging){
    var dx=e.clientX-lastX, dy=e.clientY-lastY;
    lastX=e.clientX; lastY=e.clientY;
    if(fsOn()){
      rot.y+=dx*0.0052; rot.x+=dy*0.0052;
      /* rot.x is deliberately NOT clamped (user, 2026-12-24): the model
         can be rolled right over, so a vertical drag never dead-stops
         just short of the pole */
      vel.y=dx*0.0052; vel.x=dy*0.0052;
    } else {
      /* embedded: horizontal drag rotates; vertical swipes belong
         to the detail page's scroll (canvas is touch-action:pan-y) */
      rot.y+=dx*0.0052;
      vel.y=dx*0.0052; vel.x=0;
    }
  }
});
function pEnd(e){
  delete pointers[e.pointerId];
  if(!pList().length){
    dragging=false;
    /* double-tap = back to the opening view (common map grammar,
       2026-12-23) */
    if(downTap && downTap.moved<8 && e.timeStamp-downTap.t<450){
      var nowT=e.timeStamp;
      if(lastTapV && nowT-lastTapV.t<320 && Math.hypot(e.clientX-lastTapV.x, e.clientY-lastTapV.y)<48){
        lastTapV=null;
        resetViewer();
      } else lastTapV={t:nowT, x:e.clientX, y:e.clientY};
    }
    downTap=null;
  }
  pinchD=0; pinchMid=null;
}
canvas.addEventListener('pointerup', pEnd);
canvas.addEventListener('pointercancel', pEnd);
canvas.addEventListener('wheel', function(e){
  if(!fsOn()) return; /* embedded: the wheel scrolls the detail page */
  e.preventDefault();
  var oldTD=targetDist;
  targetDist=Math.max(fitDist*0.5, Math.min(fitDist*2.4, targetDist + (e.deltaY>0? 0.5: -0.5)));
  if(targetDist!==oldTD) focalShiftV(targetDist/oldTD, e.clientX, e.clientY);
}, {passive:false});

/* ---------- embedded viewer + fullscreen, two-tier (2026-12-23) ----------
   The viewer stage is embedded at the top of the detail (the old
   separate "View in 3D" screen is gone). Its own button takes the
   STAGE fullscreen: Native Fullscreen API first; devices without
   element fullscreen (iPhone Safari, in-app WebViews) get the fixed
   fallback frame (.cosmos-fs-fallback, the MEDICINE pattern) sized
   to the visible viewport (100dvh / --cosmos-vh, kept in sync by
   app.js), with a history entry so the device back button leaves
   fullscreen too. resize() runs every animation frame from the
   canvas's real client size, so rotation / resize / fullscreen
   changes re-fit the 3D view continuously.
   Scroll grammar (detail rule): embedded, the canvas is
   touch-action:pan-y — a one-finger vertical swipe scrolls the
   detail page and only the horizontal drag component rotates;
   wheel zoom is disabled. In fullscreen the canvas takes every
   gesture (full drag rotate, pinch zoom, wheel zoom). */
var fsBtn=document.getElementById('stageFsBtn');
var fsCloseBtn=document.getElementById('stageFsClose');
var fsFallback=false, fsHistArmed=false, fsSelfPop=false;
function fsNativeEl(){ return document.fullscreenElement || document.webkitFullscreenElement || null; }
function fsOn(){ return fsNativeEl()===stage || fsFallback; }
/* ---------- fullscreen route selection (2026-12-23, swipe-exit fix) ----------
   Same rule as the sky view in app.js: (1) on iOS / iPadOS touch
   devices the native route is never taken — Safari's top-edge
   downward-swipe exit gesture would fight this view's drag — so the
   fallback frame is used from the start (capability detection:
   iPadOS sends a MacIntel platform WITH multi-touch, a real Mac
   reports maxTouchPoints 0); (2) a native request that "succeeds"
   in an in-app WebView while the stage never actually fills the
   viewport is judged a failure by measurement and the fallback
   frame takes over, so the state drawn by syncFsUI always matches
   reality. */
function fsTouchIOS(){
  var p=navigator.platform||'', ua=navigator.userAgent||'';
  if(/iP(hone|ad|od)/.test(p)||/iP(hone|ad|od)/.test(ua)) return true;
  return p==='MacIntel' && (navigator.maxTouchPoints||0)>1;
}
function fsCoversVp(el){
  if(!el) return false;
  var r=el.getBoundingClientRect();
  var vv=window.visualViewport;
  var W=vv?vv.width:window.innerWidth, H=vv?vv.height:window.innerHeight;
  return r.width>=W-8 && r.height>=H-8 && Math.abs(r.left)<=8 && Math.abs(r.top)<=8;
}
function fsDisplayFull(){ try{ return !window.matchMedia || window.matchMedia('(display-mode: fullscreen)').matches; }catch(e){ return true; } }
var fsRealT=null;
function fsArmReality(){
  if(fsRealT) return;
  fsRealT=setTimeout(function(){
    fsRealT=null;
    if(fsFallback) return;
    if(fsNativeEl()===stage && !(fsCoversVp(stage) && fsDisplayFull())){
      try{ if(document.exitFullscreen) document.exitFullscreen(); else if(document.webkitExitFullscreen) document.webkitExitFullscreen(); }catch(e){}
      enterFsFallback();
    }
  }, 700);
}
/* DC-F4 guard wiring (2026-12-25): while this surface is fullscreen,
   LayerFSGuard owns all gestures (touch-action:none, iOS gesture
   suppression, overscroll/viewport lock, double-tap full reset).
   fsgOv records any document overflow the surface itself restored
   (fallback frames manage it too) so unlock never fights it. */
var fsgH = null, fsgFb = false, fsgOv = { h: null, b: null };
function fsgSync() {
  var on = fsOn();
  if (on) {
    if (!fsgH && window.LayerFSGuard) { fsgH = window.LayerFSGuard.lock(stage, { onReset: function () { resetViewer(); } }); fsgFb = fsFallback; fsgOv = { h: null, b: null }; }
    else if (fsgH) {
      if (fsFallback) fsgFb = true;
      var co = document.documentElement.style.overflow, cb = document.body ? document.body.style.overflow : '';
      if (co !== 'hidden') fsgOv.h = co;
      if (cb !== 'hidden') fsgOv.b = cb;
    }
  } else if (fsgH) {
    var h = fsgH; fsgH = null;
    var ph = document.documentElement.style.overflow, pb = document.body ? document.body.style.overflow : '';
    if (ph !== 'hidden') fsgOv.h = ph;
    if (pb !== 'hidden') fsgOv.b = pb;
    h.unlock();
    if (fsgOv.h != null) document.documentElement.style.overflow = fsgOv.h;
    if (fsgOv.b != null && document.body) document.body.style.overflow = fsgOv.b;
    fsgFb = false; fsgOv = { h: null, b: null };
  }
}
function syncFsUI(){
  /* another surface (the sky) is the fullscreen element: leave this
     surface's state exactly as it is */
  var nel=fsNativeEl();
  if(nel && nel!==stage && !fsFallback) return;
  var on=fsOn();
  if(on && fsNativeEl()===stage) fsArmReality();
  stage.classList.toggle('cosmos-fs-on', on);
  if(fsBtn) fsBtn.hidden=on;
  if(fsCloseBtn) fsCloseBtn.hidden=!on;
  resize();
  fsgSync();
}
function enterFsFallback(){
  if(fsFallback) return;
  fsFallback=true;
  stage.classList.add('cosmos-fs-fallback');
  try{ history.pushState({cosmosViewerFs:true}, ''); fsHistArmed=true; }catch(e){}
  syncFsUI();
}
function enterFs(){
  if(fsOn()) return;
  if(fsTouchIOS()){ enterFsFallback(); return; }
  var p=null;
  try{
    if(stage.requestFullscreen) p=stage.requestFullscreen();
    else if(stage.webkitRequestFullscreen) p=stage.webkitRequestFullscreen();
  }catch(e){ p=null; }
  if(p && p.catch) p.catch(function(){ enterFsFallback(); });
  else if(!stage.requestFullscreen && !stage.webkitRequestFullscreen) enterFsFallback();
  setTimeout(syncFsUI, 400);
  fsArmReality();
}
function exitFs(){
  if(fsNativeEl()===stage){
    if(document.exitFullscreen) document.exitFullscreen();
    else if(document.webkitExitFullscreen) document.webkitExitFullscreen();
  } else if(fsFallback){
    fsFallback=false;
    stage.classList.remove('cosmos-fs-fallback');
    if(fsHistArmed){ fsHistArmed=false; fsSelfPop=true; try{ history.back(); }catch(e){} }
    syncFsUI();
  }
}
if(fsBtn) fsBtn.addEventListener('click', enterFs);
if(fsCloseBtn) fsCloseBtn.addEventListener('click', exitFs);
document.addEventListener('fullscreenchange', syncFsUI);
document.addEventListener('webkitfullscreenchange', syncFsUI);
window.addEventListener('popstate', function(){
  if(fsSelfPop){ fsSelfPop=false; return; }
  if(fsFallback){
    fsFallback=false; fsHistArmed=false;
    stage.classList.remove('cosmos-fs-fallback');
    syncFsUI();
  }
});
window.addEventListener('resize', function(){ if(fsOn()) resize(); });
window.addEventListener('orientationchange', function(){ if(fsOn()) resize(); });
if(window.visualViewport) window.visualViewport.addEventListener('resize', function(){ if(fsOn()) resize(); });

window.CosmosViewer={
  open: function(ref, title, note, container){
    if(!initThree()){ return; }
    if(container && stage.parentNode!==container) container.appendChild(stage);
    viewerActive=true;
    if(titleEl) titleEl.textContent=title||'';
    /* tiangong/starlink are real dimension-built models now, and the deep-sky /
       constellation models are built from the real objects' data: all take the
       plain model note. The schematic note survives only for legacy refs. */
    var realModel = ref.kind!=='sat' || ref.id==='css' || ref.id==='starlink';
    noteEl.textContent = (note==='schema' && !realModel)? t('schemaNote') : t('modelNote');
    clearCurrent();
    /* constellations start exactly on the Earth view (their holder carries the
       orientation); the slow idle spin then reveals the true depth */
    rot=(ref.kind==='const')? {x:0, y:0} : {x:0.35, y:0.6};
    openRot={x:rot.x, y:rot.y};
    camTgt={x:0, y:0}; resetting=false;
    vel={x:0, y:(ref.kind==='const')? 0.0005 : 0.0035};
    function place(){
      current=buildObject(ref);
      scene.add(current);
      resize();
      dist=fitDist; targetDist=fitDist;
      refitView();
      cancelAnimationFrame(raf); animate();
    }
    if(ref.kind==='const' && !window.CONST_DIST){
      loadEl.style.display='flex';
      ensureConstDist(function(){ loadEl.style.display='none'; place(); });
    } else place();
  },
  close: function(){
    if(fsOn()) exitFs();
    viewerActive=false;
    cancelAnimationFrame(raf);
    clearCurrent();
    if(home && stage.parentNode!==home) home.appendChild(stage);
  },
  embed: function(container, ref, title, note){ this.open(ref, title, note, container); },
  isFullscreen: function(){ return fsOn(); }
};
})();
