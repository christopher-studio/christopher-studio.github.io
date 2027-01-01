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

/* COSMOS (宇宙図鑑) — main app.
   Sky positions: astro.js (JPL approximate ephemeris, IAU precession, topocentric Moon),
   satellite.js SGP4 for artificial objects. Catalog: data-sky.js (Yale BSC / HYG). */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var LANGS=window.LANGS, I18N=window.I18N;
var lang=localStorage.getItem('cosmosLang')||'ja';
if(LANGS.indexOf(lang)<0) lang='ja';
function t(k){ var e=I18N[k]; if(!e) return k; return e[lang]||e.en||e.ja||k; }
function L(o){ if(!o) return ''; return o[lang]||(lang==='zht'? o.zh : undefined)||o.en||o.ja||o.zh||o.la||''; }
function fmt(k,vars){ var s=t(k); if(vars) for(var key in vars) s=s.replace('{'+key+'}',vars[key]); return s; }

/* ---------- data prep ---------- */
var SKY=window.SKY_DATA, CONTENT=window.COSMOS_CONTENT;
/* constellation dedupe (Serpens Caput/Cauda share one entry) + anchor fix.
   Source anchors mix RA-hours and RA-degrees; disambiguate against the
   centroid of the constellation's own line data. */
function mod360(x){ x=x%360; return x<0?x+360:x; }
function circDiff(a,b){ var d=Math.abs(mod360(a)-mod360(b)); return d>180?360-d:d; }
var constMap={}, constList=[];
(function(){
  var byAbbr={};
  SKY.consts.forEach(function(c){ (byAbbr[c.abbr]=byAbbr[c.abbr]||[]).push(c); });
  Object.keys(byAbbr).forEach(function(abbr){
    var arr=byAbbr[abbr], base=arr[0], merged=JSON.parse(JSON.stringify(base));
    if(arr.length>1){
      var mains={};
      arr.forEach(function(c){ c.main.forEach(function(m){ mains[m.desig+'|'+m.name]=m; }); });
      merged.main=Object.keys(mains).map(function(k){return mains[k];})
        .sort(function(a,b){return a.mag-b.mag;}).slice(0,3);
    }
    /* anchor disambiguation */
    var lines=SKY.lines[abbr]||[];
    var sx=0, sy=0, n=0;
    lines.forEach(function(seg){ seg.forEach(function(p){ var r=mod360(p[0])*Math.PI/180; sx+=Math.cos(r); sy+=Math.sin(r); n++; }); });
    var centroid=n? mod360(Math.atan2(sy,sx)*180/Math.PI) : mod360(merged.anchor[0]);
    var raw=merged.anchor[0];
    var cands=[mod360(raw), mod360(raw/15)];
    var pick=cands[0], best=1e9;
    cands.forEach(function(cd){ var d=circDiff(cd,centroid); if(d<best){best=d;pick=cd;} });
    merged.anchorRa=pick; merged.anchorDec=merged.anchor[1];
    var cc0=(window.CONST_CONTENT||{})[abbr];
    if(cc0 && cc0.pt) merged.names.pt=cc0.pt;
    constMap[abbr]=merged; constList.push(merged);
  });
  constList.sort(function(a,b){ return a.rank-b.rank; });
})();
var starsByCon={};
SKY.stars.forEach(function(s){ if(s[5]){ (starsByCon[s[5]]=starsByCon[s[5]]||[]).push(s); } });
var bodiesById={}, dsosById={}, satsById={};
CONTENT.bodies.forEach(function(b){ bodiesById[b.id]=b; });
CONTENT.dsos.forEach(function(d){ dsosById[d.id]=d; });
CONTENT.sats.forEach(function(s){ satsById[s.id]=s; });
var BODY_ORDER=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
var BODY_COLORS={sun:'#ffb347',moon:'#dfe6ee',mercury:'#b8a89a',venus:'#e8cf9f',mars:'#d1603a',jupiter:'#d8b48f',saturn:'#e3cf9e',uranus:'#9fe3e0',neptune:'#6f8dff',pluto:'#c9b8a6'};
var DSO_TYPES={s:'spiral',e:'elliptical',i:'irregular',gc:'globular',oc:'open',pn:'planetary',snr:'remnant',sfr:'nebula'};
var TYPE_NAMES={
 spiral:{ja:'渦巻銀河',en:'Spiral galaxy',ko:'나선 은하',es:'Galaxia espiral',fr:'Galaxie spirale',zh:'旋涡星系',zht:'旋渦星系',pt:'Galáxia espiral',de:'Spiralgalaxie',it:'Galassia a spirale'},
 elliptical:{ja:'楕円銀河',en:'Elliptical galaxy',ko:'타원 은하',es:'Galaxia elíptica',fr:'Galaxie elliptique',zh:'椭圆星系',zht:'橢圓星系',pt:'Galáxia elíptica',de:'Elliptische Galaxie',it:'Galassia ellittica'},
 irregular:{ja:'不規則銀河',en:'Irregular galaxy',ko:'불규칙 은하',es:'Galaxia irregular',fr:'Galaxie irrégulière',zh:'不规则星系',zht:'不規則星系',pt:'Galáxia irregular',de:'Irreguläre Galaxie',it:'Galassia irregolare'},
 globular:{ja:'球状星団',en:'Globular cluster',ko:'구상성단',es:'Cúmulo globular',fr:'Amas globulaire',zh:'球状星团',zht:'球狀星團',pt:'Aglomerado globular',de:'Kugelsternhaufen',it:'Ammasso globulare'},
 open:{ja:'散開星団',en:'Open cluster',ko:'산개성단',es:'Cúmulo abierto',fr:'Amas ouvert',zh:'疏散星团',zht:'疏散星團',pt:'Aglomerado aberto',de:'Offener Sternhaufen',it:'Ammasso aperto'},
 planetary:{ja:'惑星状星雲',en:'Planetary nebula',ko:'행성상성운',es:'Nebulosa planetaria',fr:'Nébuleuse planétaire',zh:'行星状星云',zht:'行星狀星雲',pt:'Nebulosa planetária',de:'Planetarischer Nebel',it:'Nebulosa planetaria'},
 remnant:{ja:'超新星残骸',en:'Supernova remnant',ko:'초신성 잔해',es:'Resto de supernova',fr:'Reste de supernova',zh:'超新星遗迹',zht:'超新星遺跡',pt:'Resto de supernova',de:'Supernovaüberrest',it:'Resto di supernova'},
 nebula:{ja:'星形成領域（星雲）',en:'Star-forming nebula',ko:'별 형성 성운',es:'Nebulosa de formación estelar',fr:'Nébuleuse de formation d’étoiles',zh:'恒星形成星云',zht:'恆星形成星雲',pt:'Nebulosa de formação de estrelas',de:'Sternentstehungsnebel',it:'Nebulosa di formazione stellare'},
 station:{ja:'宇宙ステーション',en:'Space station',ko:'우주정거장',es:'Estación espacial',fr:'Station spatiale',zh:'空间站',zht:'太空站',pt:'Estação espacial',de:'Raumstation',it:'Stazione spaziale'},
 telescope:{ja:'宇宙望遠鏡',en:'Space telescope',ko:'우주망원경',es:'Telescopio espacial',fr:'Télescope spatial',zh:'太空望远镜',zht:'太空望遠鏡',pt:'Telescópio espacial',de:'Weltraumteleskop',it:'Telescopio spaziale'},
 constellation:{ja:'衛星コンステレーション',en:'Satellite constellation',ko:'위성 콘스텔레이션',es:'Constelación de satélites',fr:'Constellation de satellites',zh:'卫星星座',zht:'衛星星座',pt:'Constelação de satélites',de:'Satellitenkonstellation',it:'Costellazione di satelliti'},
 'telescope-l2':{ja:'宇宙望遠鏡（L2）',en:'Space telescope (L2)',ko:'우주망원경 (L2)',es:'Telescopio espacial (L2)',fr:'Télescope spatial (L2)',zh:'太空望远镜（L2）',zht:'太空望遠鏡（L2）',pt:'Telescópio espacial (L2)',de:'Weltraumteleskop (L2)',it:'Telescopio spaziale (L2)'}
};
var WINDS={
 N:{ja:'北',en:'N',ko:'북',es:'N',fr:'N',zh:'北',zht:'北',pt:'N',de:'N',it:'N'},
 NE:{ja:'北東',en:'NE',ko:'북동',es:'NE',fr:'NE',zh:'东北',zht:'東北',pt:'NE',de:'NO',it:'NE'},
 E:{ja:'東',en:'E',ko:'동',es:'E',fr:'E',zh:'东',zht:'東',pt:'E',de:'O',it:'E'},
 SE:{ja:'南東',en:'SE',ko:'남동',es:'SE',fr:'SE',zh:'东南',zht:'東南',pt:'SE',de:'SO',it:'SE'},
 S:{ja:'南',en:'S',ko:'남',es:'S',fr:'S',zh:'南',zht:'南',pt:'S',de:'S',it:'S'},
 SW:{ja:'南西',en:'SW',ko:'남서',es:'SO',fr:'SO',zh:'西南',zht:'西南',pt:'SO',de:'SW',it:'SO'},
 W:{ja:'西',en:'W',ko:'서',es:'O',fr:'O',zh:'西',zht:'西',pt:'O',de:'W',it:'O'},
 NW:{ja:'北西',en:'NW',ko:'북서',es:'NO',fr:'NO',zh:'西北',zht:'西北',pt:'NO',de:'NW',it:'NO'}
};
function windName(az){ var keys=['N','NE','E','SE','S','SW','W','NW']; var k=keys[Math.round(mod360(az)/45)%8]; return WINDS[k][lang]||WINDS[k].en; }

/* ---------- observer location ---------- */
var OBS={lat:49.2827, lon:-123.1207, real:false};
function setLocNote(){ $('locNote').textContent = OBS.real? t('locUsing') : t('locDefault'); }
if(navigator.geolocation){
  navigator.geolocation.getCurrentPosition(function(p){
    OBS.lat=p.coords.latitude; OBS.lon=p.coords.longitude; OBS.real=true;
    setLocNote(); skyDirty=true; renderWall(); if(currentDetail) showDetail(currentDetail,false);
  }, function(){ setLocNote(); }, {timeout:8000, maximumAge:600000});
}
setLocNote();

/* ---------- i18n static ---------- */
function applyI18n(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i18n]').forEach(function(el){ el.textContent=t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(function(el){ el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
  document.title=t('appTitle')+' COSMOS';
}
var langSel=$('langSel');
LANGS.forEach(function(l){ var o=document.createElement('option'); o.value=l; o.textContent=window.LANG_NAMES[l]; langSel.appendChild(o); });
langSel.value=lang;
langSel.addEventListener('change', function(){
  lang=langSel.value; localStorage.setItem('cosmosLang', lang);
  applyI18n(); setLocNote(); renderWall(); skyDirty=true;
  if(lastSkyMsgKey && !skyMsg.hidden) skyMsg.textContent=t(lastSkyMsgKey);
  if(holdBtn) holdBtn.textContent=holdMode? t('holdUpStop') : t('holdUp');
  if(currentDetail) showDetail(currentDetail,false);
});

/* ---------- sky computation ---------- */
var A=window.ASTRO;
var starPos=new Float32Array(SKY.stars.length*2); /* alt, az per star */
var bodyPosCache={}, dsoPosCache={}, satPosCache={}, linePosCache={};
var skyDirty=true, lastCompute=0, lastSatCompute=0;
var sunAltNow=-90;
function computeSky(now){
  var i, s, p;
  for(i=0;i<SKY.stars.length;i++){
    s=SKY.stars[i];
    var pp=A.precess(mod360(s[1])/15, s[2], now);
    p=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    starPos[i*2]=p.alt; starPos[i*2+1]=p.az;
  }
  BODY_ORDER.forEach(function(id){
    var rp = id==='moon'? A.moonRaDec(now) : A.planetRaDec(id, now);
    var aa;
    if(id==='moon'){ var tp=A.moonTopo(rp, now, OBS.lat, OBS.lon); aa=A.altAz(tp.ra, tp.dec, now, OBS.lat, OBS.lon); }
    else aa=A.altAz(rp.ra, rp.dec, now, OBS.lat, OBS.lon);
    bodyPosCache[id]={alt:aa.alt, az:aa.az, ra:rp.ra, dec:rp.dec, dist:rp.dist, illum:rp.illum,
      elong:rp.elong, distKm:rp.distKm,
      mag:A.planetMag(id, now)};
  });
  sunAltNow=bodyPosCache.sun.alt;
  CONTENT.dsos.forEach(function(d){
    var pp=A.precess(d.ra/15, d.dec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    dsoPosCache[d.id]={alt:aa.alt, az:aa.az};
  });
  constList.forEach(function(c){
    var pp=A.precess(c.anchorRa/15, c.anchorDec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    c._alt=aa.alt; c._az=aa.az;
    /* figure-line points ride the same recompute cadence as the stars
       (they were re-precessed per point per frame in drawSky before
       2026-12-31 — the sky does not move measurably inside 20 s) */
    var segs=(SKY.lines||{})[c.abbr];
    if(segs){
      linePosCache[c.abbr]=segs.map(function(seg){
        return seg.map(function(p){
          var lp=A.precess(mod360(p[0])/15, p[1], now);
          var la=A.altAz(lp.ra, lp.dec, now, OBS.lat, OBS.lon);
          return [la.alt, la.az];
        });
      });
    }
  });
  /* Milky Way spine + dust: equatorial coords are fixed (galactic frame),
     only the alt-az changes, so it rides on the same recompute cadence */
  mwSpine.forEach(function(mp){
    var pp=A.precess(mp.ra/15, mp.dec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    mp.alt=aa.alt; mp.az=aa.az;
  });
  mwDust.forEach(function(mp){
    var pp=A.precess(mp.ra/15, mp.dec, now);
    var aa=A.altAz(pp.ra, pp.dec, now, OBS.lat, OBS.lon);
    mp.alt=aa.alt; mp.az=aa.az;
  });
  lastCompute=now.getTime();
}
function computeSats(now){
  if(!window.satellite) return;
  Object.keys(satRecs).forEach(function(id){
    var rec=satRecs[id]; if(!rec) return;
    try{
      var pv=satellite.propagate(rec, now);
      if(!pv || !pv.position) return;
      var gmst=satellite.gstime(now);
      var geo=satellite.eciToGeodetic(pv.position, gmst);
      var look=satellite.ecfToLookAngles(
        {latitude:OBS.lat*Math.PI/180, longitude:OBS.lon*Math.PI/180, height:0},
        satellite.eciToEcf(pv.position, gmst));
      satPosCache[id]={alt:look.elevation*180/Math.PI, az:look.azimuth*180/Math.PI,
        rangeKm:look.rangeSat, lat:geo.latitude*180/Math.PI, lon:geo.longitude*180/Math.PI,
        heightKm:geo.height};
    }catch(e){ /* stale TLE etc. */ }
  });
  lastSatCompute=now.getTime();
}

/* ---------- TLE handling ---------- */
var satRecs={}, tleState={live:false, date:(window.TLE_FALLBACK||{}).date||''};
function twolineToRec(l1,l2){ try{ return satellite.twoline2satrec(l1,l2); }catch(e){ return null; } }
function loadFallbackTLE(){
  var fb=window.TLE_FALLBACK; if(!fb) return;
  Object.keys(fb.sats).forEach(function(id){ var a=fb.sats[id]; satRecs[id]=twolineToRec(a[1],a[2]); });
  tleState.live=false; tleState.date=fb.date;
}
loadFallbackTLE();
function fetchTLE(){
  var ids={iss:25544, css:48274, hst:20580, starlink:44714};
  var done=0, total=Object.keys(ids).length;
  Object.keys(ids).forEach(function(id){
    var cat=ids[id];
    var finished=false;
    var finish=function(){ if(finished) return; finished=true; done++; if(done===total){ skyDirty=true; if(currentDetail) showDetail(currentDetail,false); } };
    var to=setTimeout(finish, 6000);
    fetch('https://tle.ivanstanojevic.me/api/tle/'+cat, {cache:'no-store'})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){
        clearTimeout(to);
        if(j && j.line1 && j.line2){ var rec=twolineToRec(j.line1, j.line2); if(rec){ satRecs[id]=rec; tleState.live=true; } }
        finish();
      })
      .catch(function(){
        /* second source: CelesTrak gp */
        fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR='+cat+'&FORMAT=TLE', {cache:'no-store'})
          .then(function(r){ if(!r.ok) throw 0; return r.text(); })
          .then(function(txt){
            clearTimeout(to);
            var ls=txt.split(/\r?\n/).filter(function(x){return x.trim();});
            for(var i=0;i+2<ls.length+1 && i<ls.length;i++){
              if(/^1 /.test(ls[i]) && /^2 /.test(ls[i+1]||'')){ var rec=twolineToRec(ls[i], ls[i+1]); if(rec){ satRecs[id]=rec; tleState.live=true; } break; }
            }
            finish();
          })
          .catch(function(){ clearTimeout(to); finish(); });
      });
  });
}

/* ---------- Milky Way (galactic plane, real geometry) ----------
   The band is the galactic equator converted from galactic coordinates
   (l, b) to equatorial J2000 with the standard rotation matrix, so it
   crosses the dome exactly where the real Milky Way runs tonight.
   Brightness follows the real profile: brilliant toward the galactic
   centre (Sagittarius), a second swell in Cygnus, faint at the anticentre. */
function galToEq(lDeg, bDeg){
  var l=lDeg*Math.PI/180, b=bDeg*Math.PI/180;
  var x=Math.cos(b)*Math.cos(l), y=Math.cos(b)*Math.sin(l), z=Math.sin(b);
  var ex=-0.0548755604*x + 0.4941094279*y - 0.8676661490*z;
  var ey=-0.8734370902*x - 0.4448296300*y - 0.1980763734*z;
  var ez=-0.4838350155*x + 0.7469822445*y + 0.4559837762*z;
  return [mod360(Math.atan2(ey, ex)*180/Math.PI), Math.asin(Math.max(-1, Math.min(1, ez)))*180/Math.PI];
}
function mwBright(l){
  function dCirc(a, b){ var d=Math.abs(a-b)%360; return d>180? 360-d : d; }
  var dc=dCirc(l, 0), dcy=dCirc(l, 80);
  return Math.min(1, 0.30 + 0.85*Math.exp(-(dc*dc)/(2*52*52)) + 0.34*Math.exp(-(dcy*dcy)/(2*26*26)));
}
var mwSpine=[], mwDust=[];
(function buildMilkyWay(){
  for(var l=0; l<360; l+=3){
    var eq=galToEq(l, 0);
    mwSpine.push({ra:eq[0], dec:eq[1], w:mwBright(l), alt:-90, az:0});
  }
  var s=1234567;
  function rnd(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }
  function gauss(){ var u=0, v=0; while(!u) u=rnd(); while(!v) v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v); }
  for(var i=0; i<750; i++){
    var l2=rnd()*360, b2=Math.max(-13, Math.min(13, gauss()*4.0));
    if(rnd()>mwBright(l2)) continue;              /* density follows the glow */
    var eq2=galToEq(l2, b2);
    mwDust.push({ra:eq2[0], dec:eq2[1], a:0.25+0.75*rnd(), alt:-90, az:0});
  }
})();
/* ground skyline: height above the horizon in degrees, a function of azimuth.
   Layered ridges + a per-cell tree line + a few building blocks, so the dome
   stands in a place instead of floating over a glowing ruler line. */
function silh(az){
  var hills=1.05 + 0.75*Math.sin(az*0.040+1.7) + 0.5*Math.sin(az*0.093+0.4) + 0.3*Math.sin(az*0.21+2.9);
  var cell=Math.floor(az/3), f=(az-cell*3)/3;
  function cellH(c){ var x=Math.sin(c*127.1)*43758.5453; return x-Math.floor(x); }
  var tree=(cellH(cell)*(1-f)+cellH(cell+1)*f)*1.5;
  var h=hills+tree;
  var blocks=[[38,52,3.9],[131,140,3.2],[205,214,4.3],[318,330,3.5]];
  for(var i=0;i<blocks.length;i++){ if(az>=blocks[i][0] && az<=blocks[i][1]) h=Math.max(h, blocks[i][2]); }
  return Math.max(0.35, Math.min(4.6, h));
}

/* ---------- sky rendering ---------- */
var canvas=$('skyCanvas'), ctx=canvas.getContext('2d');
var starGlowSprite=(function(){
  var cv=document.createElement('canvas'); cv.width=64; cv.height=64;
  var c=cv.getContext('2d');
  var rg=c.createRadialGradient(32,32,0,32,32,32);
  rg.addColorStop(0,'rgba(235,242,255,0.9)');
  rg.addColorStop(0.25,'rgba(200,218,255,0.38)');
  rg.addColorStop(1,'rgba(180,200,255,0)');
  c.fillStyle=rg; c.fillRect(0,0,64,64);
  return cv;
})();
var view={az:180, alt:28, fov:90};
var targetView={az:180, alt:28};
var holdMode=false, sensorOK=false;
var hitTargets=[];
function resizeCanvas(){
  var r=canvas.parentElement.getBoundingClientRect();
  var dpr=Math.min(window.devicePixelRatio||1, 2);
  canvas.width=Math.max(50, Math.round(r.width*dpr));
  canvas.height=Math.max(50, Math.round(r.height*dpr));
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', resizeCanvas);
/* keep --cosmos-vh equal to 1% of the *visible* viewport and re-fit the
   sky canvas whenever the visible size changes (rotation, mobile URL
   bar show/hide, fullscreen enter/exit): the fullscreen fallback
   frames in style.css size themselves from this variable */
function syncViewportVar(){
  var h=(window.visualViewport && window.visualViewport.height) || window.innerHeight;
  document.documentElement.style.setProperty('--cosmos-vh', (h*0.01)+'px');
  resizeCanvas();
}
if(window.visualViewport){
  window.visualViewport.addEventListener('resize', syncViewportVar);
}
window.addEventListener('orientationchange', syncViewportVar);
window.addEventListener('resize', syncViewportVar);
syncViewportVar();
function vec(alt, az){ var a=alt*Math.PI/180, z=az*Math.PI/180;
  return [Math.cos(a)*Math.sin(z), Math.cos(a)*Math.cos(z), Math.sin(a)]; }
function project(alt, az, basis){
  var p=vec(alt, az);
  var x=p[0]*basis.r[0]+p[1]*basis.r[1]+p[2]*basis.r[2];
  var y=p[0]*basis.u[0]+p[1]*basis.u[1]+p[2]*basis.u[2];
  var z=p[0]*basis.f[0]+p[1]*basis.f[1]+p[2]*basis.f[2];
  if(z<0.03) return null;
  return [basis.cx + x/z*basis.scale, basis.cy - y/z*basis.scale, z];
}
function drawSky(){
  /* rotation / resize follow-through: if the wrap's real size no
     longer matches the canvas backing store, re-fit before drawing
     (covers orientation changes no event reached us for) */
  (function(){
    var r=canvas.parentElement.getBoundingClientRect();
    var dpr=Math.min(window.devicePixelRatio||1, 2);
    if(Math.abs(canvas.width-Math.round(r.width*dpr))>1 || Math.abs(canvas.height-Math.round(r.height*dpr))>1) resizeCanvas();
  })();
  var W=canvas.width, H=canvas.height; if(!W) return;
  var now=new Date();
  if(skyDirty || now.getTime()-lastCompute>20000) computeSky(now);
  if(now.getTime()-lastSatCompute>600) computeSats(now);
  skyDirty=false;
  /* flick inertia + double-tap home tween (common map grammar,
     2026-12-23): inertia advances the target with the shared
     exp(-3.2 dt) decay; the home tween eases target + fov back to
     the opening view (az 180 / alt 28 / fov 90) */
  var nowMs=performance.now();
  var dtF=skyLastFrame? Math.min(0.05, (nowMs-skyLastFrame)/1000) : 0.016;
  skyLastFrame=nowMs;
  if(skyHome){
    var hp=Math.min(1, (nowMs-skyHome.t0)/skyHome.dur), he=hp*hp*(3-2*hp);
    targetView.az=mod360(skyHome.fAz+(skyHome.tAz-skyHome.fAz)*he);
    targetView.alt=skyHome.fAlt+(28-skyHome.fAlt)*he;
    view.fov=skyHome.fFov+(90-skyHome.fFov)*he;
    if(hp>=1) skyHome=null;
  } else if(skyVel && !drag && !holdMode){
    targetView.az=mod360(targetView.az + skyVel.az*dtF);
    targetView.alt=Math.max(-88, Math.min(88, targetView.alt + skyVel.alt*dtF));
    var dk=Math.exp(-3.2*dtF); skyVel.az*=dk; skyVel.alt*=dk;
    if(Math.hypot(skyVel.az, skyVel.alt)<3) skyVel=null;
  }
  /* smooth view toward target (sensor mode / inertia) */
  var daz=((targetView.az-view.az+540)%360)-180;
  view.az=mod360(view.az+daz*0.18);
  view.alt+=(targetView.alt-view.alt)*0.18;
  if(view.alt>89) view.alt=89; if(view.alt<-89) view.alt=-89;
  /* change-driven redraw (2026-12-31 speed overhaul): the painted sky is a
     pure function of (view, lastCompute, lastSatCompute, canvas size, gl3,
     lang). When none of those moved since the last painted frame, a repaint
     produces the identical frame — skip it and keep the rAF loop cheap.
     Satellite positions step every 600 ms and the sky every 20 s, so an
     idle view repaints at most ~1.7 times/s instead of 60 times/s. */
  var staticKey=view.az.toFixed(3)+'|'+view.alt.toFixed(3)+'|'+view.fov.toFixed(2)+'|'+lastCompute+'|'+W+'x'+H+'|'+lang;
  var satKey=staticKey+'|'+lastSatCompute+'|'+(gl3?1:0);
  if(satKey===drawSky._satKey){ requestAnimationFrame(drawSky); return; }
  var f=vec(view.alt, view.az);
  var r=[f[1], -f[0], 0]; var rl=Math.hypot(r[0],r[1]);
  if(rl<1e-4){ r=[1,0,0]; } else { r=[r[0]/rl, r[1]/rl, 0]; }
  var u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]];
  var basis={f:f, r:r, u:u, cx:W/2, cy:H/2, scale:(H/2)/Math.tan(view.fov*Math.PI/360)};
  if(!gl3 && drawSky._cache && drawSky._staticKey===staticKey){
    /* only satellite positions stepped since the last painted frame:
       repaint = cached static layer + satellites + cardinal points.
       The static layer (gradient, Milky Way, ground, stars, figures,
       DSOs, bodies) is by far the expensive part and is unchanged. */
    ctx.drawImage(drawSky._cache, 0, 0);
    hitTargets=drawSky._staticHits.slice();
    drawSatellites(basis, W, H);
    drawCardinals(basis, W, H);
    drawSky._satKey=satKey;
    requestAnimationFrame(drawSky);
    return;
  }
  /* background: a dome, not a backdrop — the shading is anchored to altitude
     (zenith / mid-sky / horizon projected at the view azimuth), so the colours
     travel with the view and the sky reads as a sphere around the observer */
  var dayF=Math.max(0, Math.min(1, (sunAltNow+12)/18)); /* 0 night .. 1 day-ish */
  function mixc(c1, c2, f){
    return 'rgb('+Math.round(c1[0]+(c2[0]-c1[0])*f)+','+Math.round(c1[1]+(c2[1]-c1[1])*f)+','+Math.round(c1[2]+(c2[2]-c1[2])*f)+')';
  }
  function scrY(altDeg){
    var pr=project(altDeg, view.az, basis);
    return pr? pr[1] : null;
  }
  var yZ=scrY(90), yM=scrY(38), yH=scrY(0);
  var pZ=yZ===null? -0.6 : Math.max(-1.5, Math.min(2.5, yZ/H));
  var pM=yM===null? (pZ+1)/2 : Math.max(-1.5, Math.min(2.5, yM/H));
  var pH=yH===null? 1.6 : Math.max(-1.5, Math.min(2.5, yH/H));
  var g=ctx.createLinearGradient(0, Math.min(pZ, pM, pH)*H, 0, Math.max(pZ, pM, pH)*H);
  var stops=[[pZ, mixc([1,2,10], [23,52,110], dayF)], [pM, mixc([5,9,28], [46,84,140], dayF)], [pH, mixc([13,20,40], [96,128,175], dayF)]];
  stops.sort(function(a, b){ return a[0]-b[0]; });
  var span=Math.max(0.001, stops[2][0]-stops[0][0]);
  stops.forEach(function(st){ g.addColorStop(Math.max(0, Math.min(1, (st[0]-stops[0][0])/span)), st[1]); });
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  var fadeSky=Math.max(0.18, 1-dayF*0.75);
  /* Milky Way: dust first, then the glowing spine over it */
  var di, dp2, da;
  for(di=0; di<mwDust.length; di++){
    dp2=mwDust[di]; if(dp2.alt<0) continue;
    var prd=project(dp2.alt, dp2.az, basis); if(!prd) continue;
    da=dp2.a * fadeSky * Math.min(1, (dp2.alt+2)/9) * 0.5;
    if(da<0.02) continue;
    ctx.beginPath(); ctx.arc(prd[0], prd[1], Math.max(0.8, W/620), 0, 6.2832);
    ctx.fillStyle='rgba(205,218,245,'+da.toFixed(3)+')'; ctx.fill();
  }
  ctx.lineCap='round'; ctx.lineJoin='round';
  /* one continuous path per run and pass: per-segment strokes bead where the
     round caps overlap, a single joined path keeps the glow even */
  for(var pass=0; pass<3; pass++){
    var lw=[W/13, W/26, W/60][pass], la=[0.05, 0.09, 0.16][pass];
    var runW=[], runMinAlt=99, runWSum=0, inRun=false;
    function flushRun(){
      if(runW.length>=2){
        var runA=la * (runWSum/runW.length) * fadeSky * Math.min(1, (runMinAlt+3)/10);
        if(runA>=0.008){
          ctx.beginPath();
          ctx.moveTo(runW[0][0], runW[0][1]);
          for(var ri=1; ri<runW.length; ri++) ctx.lineTo(runW[ri][0], runW[ri][1]);
          ctx.strokeStyle='rgba(196,210,240,'+runA.toFixed(3)+')'; ctx.lineWidth=lw; ctx.stroke();
        }
      }
      inRun=false; runW=[]; runMinAlt=99; runWSum=0;
    }
    for(di=0; di<mwSpine.length; di++){
      var m1=mwSpine[di];
      var q1=(m1.alt>=-2)? project(m1.alt, m1.az, basis) : null;
      if(!q1){ flushRun(); continue; }
      if(inRun && runW.length){
        var lp=runW[runW.length-1];
        if(Math.abs(q1[0]-lp[0])>W*0.75 || Math.abs(q1[1]-lp[1])>H*0.75) flushRun(); /* wrap seam */
      }
      runW.push([q1[0], q1[1]]);
      runWSum+=m1.w;
      if(m1.alt<runMinAlt) runMinAlt=m1.alt;
      inRun=true;
    }
    flushRun();
  }
  /* horizon glow: two soft bands hugging the horizon line */
  function horizonBand(altBot, altTop, col, alpha){
    /* per contiguous run, like the ground fills below: one joined
       polygon across the behind-camera gap would chord across the
       sky and paint a wedge of glow where no horizon is */
    var runs=[], run=[];
    for(var i=0; i<=360; i+=3){
      var pt=project(altTop, i, basis), pb=project(altBot, i, basis);
      if(pt && pb) run.push([pt, pb]);
      else if(run.length){ runs.push(run); run=[]; }
    }
    if(run.length) runs.push(run);
    ctx.fillStyle='rgba('+col+','+(alpha*(1-dayF*0.45)).toFixed(3)+')';
    runs.forEach(function(rn){
      if(rn.length<3) return;
      ctx.beginPath();
      ctx.moveTo(rn[0][0][0], rn[0][0][1]);
      for(var i=1;i<rn.length;i++) ctx.lineTo(rn[i][0][0], rn[i][0][1]);
      for(var j=rn.length-1;j>=0;j--) ctx.lineTo(rn[j][1][0], rn[j][1][1]);
      ctx.closePath(); ctx.fill();
    });
  }
  horizonBand(8, 24, '110,150,215', 0.10);
  horizonBand(0, 8, '130,170,225', 0.13);
  /* horizon fill (ground) + ground skyline silhouette.
     Both are filled PER CONTIGUOUS RUN of projectable azimuths:
     joining every projected point into one polygon connects the
     run in front of the viewer with the run behind the 0/360 seam
     by a straight chord, and that chord plus the bottom corners
     painted a black triangular wedge under the view (the
     2026-12-23 "road" defect, worst when facing north). Each run
     is closed straight down from its own endpoints instead, and
     both layers use one identical opaque ground colour, so below
     the horizon is a single uniform dark mass with no seam. */
  function groundRuns(altFn){
    var runs=[], run=[];
    for(var az=0; az<=360; az+=2){
      var p=project(altFn(az), az, basis);
      if(p) run.push(p);
      else if(run.length){ runs.push(run); run=[]; }
    }
    if(run.length) runs.push(run);
    return runs;
  }
  groundRuns(function(){ return 0; }).forEach(function(run){
    if(run.length<2) return;
    ctx.beginPath();
    ctx.moveTo(run[0][0], run[0][1]);
    for(var i=1;i<run.length;i++) ctx.lineTo(run[i][0], run[i][1]);
    ctx.strokeStyle='rgba(127,212,255,0.4)'; ctx.lineWidth=Math.max(1, W/500); ctx.stroke();
    ctx.lineTo(run[run.length-1][0], H+4);
    ctx.lineTo(run[0][0], H+4);
    ctx.closePath();
    ctx.fillStyle='rgb(3,3,8)'; ctx.fill();
  });
  groundRuns(silh).forEach(function(run){
    if(run.length<2) return;
    ctx.beginPath();
    ctx.moveTo(run[0][0], run[0][1]);
    for(var i=1;i<run.length;i++) ctx.lineTo(run[i][0], run[i][1]);
    ctx.lineTo(run[run.length-1][0], H+4);
    ctx.lineTo(run[0][0], H+4);
    ctx.closePath();
    ctx.fillStyle='rgb(3,3,8)'; ctx.fill();
  });
  hitTargets=[];
  var fade=Math.max(0.18, 1-dayF*0.75);
  var cwPx=canvas.clientWidth||W, dprS=W/cwPx;
  var fConst=Math.round(Math.max(11, Math.min(17, cwPx/30))*dprS);
  var fBody=Math.round(Math.max(11, Math.min(16, cwPx/32))*dprS);
  var fSmall=Math.round(Math.max(10, Math.min(13, cwPx/38))*dprS);
  var fCard=Math.round(Math.max(13, Math.min(19, cwPx/30))*dprS);
  /* stars */
  var i2, s2;
  for(i2=0;i2<SKY.stars.length;i2++){
    var alt=starPos[i2*2]; if(alt<-0.5) continue; /* below the skyline is ground, not sky */
    var pr=project(alt, starPos[i2*2+1], basis); if(!pr) continue;
    s2=SKY.stars[i2];
    var rad=Math.max(0.5, (3.1-0.5*s2[3]))*(W/700+0.55);
    var a=Math.max(0.06, Math.min(1, (1.15-0.16*s2[3]))) * fade * Math.min(1, (alt+3)/6);
    if(s2[3]<1.8){ /* bright stars get a soft glow halo, like the eye sees */
      var gs=rad*7;
      ctx.globalAlpha=Math.min(0.85, a*1.15);
      ctx.drawImage(starGlowSprite, pr[0]-gs/2, pr[1]-gs/2, gs, gs);
      ctx.globalAlpha=1;
    }
    ctx.beginPath(); ctx.arc(pr[0], pr[1], rad, 0, 6.2832);
    ctx.fillStyle='rgba(235,240,255,'+a.toFixed(3)+')'; ctx.fill();
  }
  /* constellation lines: only constellations whose anchor is up glow */
  constList.forEach(function(c){
    var lines=SKY.lines[c.abbr]; if(!lines) return;
    var up=c._alt>-6; if(!up) return;
    var strong=c._alt>0;
    ctx.strokeStyle=strong? 'rgba(232,179,75,0.55)' : 'rgba(232,179,75,0.13)';
    ctx.lineWidth=Math.max(1, W/640);
    lines.forEach(function(seg, segIdx){
      var cseg=(linePosCache[c.abbr]||[])[segIdx]; if(!cseg) return;
      ctx.beginPath(); var started=false, prevAlt=99, prevAz=0, prevPr=null;
      function crossPt(alt1, az1, alt2, az2){
        /* point where the segment crosses alt=-0.5 (the skyline cut).
           The interpolation factor of a true crossing always lies in
           [0,1]; guard the denominator WITHOUT flipping its sign.
           (The old Math.max(0.0001, alt1-alt2) replaced the negative
           denominator of every rising crossing — prev below, current
           above — with +0.0001, extrapolating the "crossing" thousands
           of degrees away; when that phantom point happened to project
           in front of the camera it was drawn as a long streak through
           the ground / across the sky. 2026-12-25 defect.) */
        var dAlt=alt1-alt2;
        var f=Math.abs(dAlt)<0.0001? 0 : (alt1+0.5)/dAlt;
        if(f<0) f=0; else if(f>1) f=1;
        var dAz=((az2-az1+540)%360)-180;
        var cAlt=alt1+(alt2-alt1)*f, cAz=az1+dAz*f;
        /* Structural guard (2026-12-31, DC-K13 recurrence): never stroke a
           computed crossing blindly. A true skyline crossing lies ON the
           cut, so its interpolated altitude must equal -0.5 (float error
           is ~1e-12 deg). Any interpolation regression — a sign-flipped
           denominator, an extrapolation — misses that by hundreds or
           thousands of degrees. Drop such a crossing (callers already
           treat null as "no crossing point") instead of drawing the
           phantom streak. Verified over the full view/time grid: the
           guard never fires on correct math, and it rejects every
           phantom the 2026-12-25 formula produced. */
        if(!isFinite(cAlt) || Math.abs(cAlt+0.5)>0.05) return null;
        return project(cAlt, cAz, basis);
      }
      cseg.forEach(function(cpt){
        var aa={alt:cpt[0], az:cpt[1]};
        var pr=project(aa.alt, aa.az, basis);
        if(!pr){ started=false; prevAlt=aa.alt; prevAz=aa.az; prevPr=null; return; }
        /* figure lines stop at the skyline instead of crossing the ground */
        if(aa.alt<-0.5 && prevAlt<-0.5){ started=false; }
        else if(aa.alt<-0.5 && started && prevPr){
          var cp=crossPt(prevAlt, prevAz, aa.alt, aa.az);
          if(cp) ctx.lineTo(cp[0], cp[1]);
          started=false;
        }
        else if(aa.alt>=-0.5 && prevAlt<-0.5 && prevPr){
          var cp2=crossPt(prevAlt, prevAz, aa.alt, aa.az);
          if(cp2){ ctx.moveTo(cp2[0], cp2[1]); ctx.lineTo(pr[0], pr[1]); started=true; }
          else { ctx.moveTo(pr[0], pr[1]); started=true; }
        }
        else if(!started){ ctx.moveTo(pr[0], pr[1]); started=true; }
        else ctx.lineTo(pr[0], pr[1]);
        prevAlt=aa.alt; prevAz=aa.az; prevPr=pr;
      });
      ctx.stroke();
    });
    if(strong){
      var ap=project(c._alt, c._az, basis);
      if(ap){
        ctx.font='600 '+fConst+'px sans-serif';
        ctx.fillStyle='rgba(255,217,122,0.92)';
        ctx.textAlign='center';
        ctx.fillText(L(c.names), ap[0], ap[1]-8);
        hitTargets.push({x:ap[0], y:ap[1], r:34, ref:{kind:'const', id:c.abbr}});
      }
    }
  });
  /* DSO markers (the ring glyph is the no-WebGL fallback; with the
     3D layer live the real model replaces it, label + hit stay) */
  CONTENT.dsos.forEach(function(d){
    var dp=dsoPosCache[d.id]; if(!dp || dp.alt<0) return;
    var pr=project(dp.alt, dp.az, basis); if(!pr) return;
    if(!gl3){
      ctx.beginPath(); ctx.arc(pr[0], pr[1], Math.max(3, W/160), 0, 6.2832);
      ctx.strokeStyle='rgba(160,220,255,0.75)'; ctx.lineWidth=1.2; ctx.stroke();
    }
    ctx.font=fSmall+'px sans-serif'; ctx.fillStyle='rgba(190,228,255,0.85)';
    ctx.textAlign='left';
    var dOff=gl3? Math.max(9, (H/2)*0.024/Math.tan(view.fov*Math.PI/360)) : 7;
    ctx.fillText(d.id==='Hyades'?'Mel 25':d.id, pr[0]+dOff, pr[1]+3);
    hitTargets.push({x:pr[0], y:pr[1], r:gl3? Math.max(24, dOff) : 22, ref:{kind:'dso', id:d.id}});
  });
  /* bodies */
  BODY_ORDER.forEach(function(id){
    var bp=bodyPosCache[id]; if(!bp || bp.alt<-1) return;
    var pr=project(bp.alt, bp.az, basis); if(!pr) return;
    var col=BODY_COLORS[id];
    var rad=id==='sun'? Math.max(10, W/38) : id==='moon'? Math.max(8, W/48) : Math.max(3.2, W/150);
    if(gl3){ /* 3D model replaces the disc; label + hit target below stay */
      ctx.font='600 '+fBody+'px sans-serif';
      ctx.fillStyle='rgba(240,244,255,0.95)'; ctx.textAlign='center';
      ctx.fillText(L(bodiesById[id].names), pr[0], pr[1]-Math.max(14, W/46)-6);
      hitTargets.push({x:pr[0], y:pr[1], r:Math.max(24, W/42), ref:{kind:'body', id:id}});
      return;
    }
    if(id==='sun'){
      var gg=ctx.createRadialGradient(pr[0],pr[1],0,pr[0],pr[1],rad*3.4);
      gg.addColorStop(0,'rgba(255,190,90,0.85)'); gg.addColorStop(1,'rgba(255,190,90,0)');
      ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(pr[0],pr[1],rad*3.4,0,6.2832); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(pr[0], pr[1], rad, 0, 6.2832); ctx.fillStyle=col; ctx.fill();
    if(id==='moon'){
      /* phase shadow: limb semicircle + terminator semi-ellipse
         (see moonShadowPath). Waxing is read from the geocentric
         ecliptic elongation in moonRaDec (0..180 deg = waxing,
         the lit limb is the western/right one for N observers);
         an RA-difference sign flips near full moon and must not
         be used for this. */
      moonShadowPath(ctx, pr[0], pr[1], rad, bp.illum||0, (bp.elong||0)<180);
      ctx.fillStyle='rgba(4,6,14,0.88)'; ctx.fill();
    }
    if(id==='saturn'){
      ctx.beginPath(); ctx.ellipse(pr[0], pr[1], rad*2.1, rad*0.62, -0.32, 0, 6.2832);
      ctx.strokeStyle='rgba(227,207,158,0.85)'; ctx.lineWidth=Math.max(1.2, rad*0.3); ctx.stroke();
    }
    ctx.font='600 '+fBody+'px sans-serif';
    ctx.fillStyle='rgba(240,244,255,0.95)'; ctx.textAlign='center';
    ctx.fillText(L(bodiesById[id].names), pr[0], pr[1]-rad-6);
    hitTargets.push({x:pr[0], y:pr[1], r:Math.max(20, rad+8), ref:{kind:'body', id:id}});
  });
  /* capture the static layer (everything above this point) so frames
     where only satellite positions stepped can repaint from the bitmap */
  if(!gl3){
    if(!drawSky._cache) drawSky._cache=document.createElement('canvas');
    if(drawSky._cache.width!==W || drawSky._cache.height!==H){ drawSky._cache.width=W; drawSky._cache.height=H; }
    var cctx=drawSky._cache.getContext('2d');
    cctx.clearRect(0, 0, W, H);
    cctx.drawImage(canvas, 0, 0);
    drawSky._staticKey=staticKey;
    drawSky._staticHits=hitTargets.slice();
  }
  drawSatellites(basis, W, H);
  drawCardinals(basis, W, H);
  drawSky._satKey=satKey;
  if(gl3) renderSky3D(basis);
  requestAnimationFrame(drawSky);
}
function drawSatellites(basis, W, H){
  var cwPxS=canvas.clientWidth||W, dprSS=W/cwPxS;
  var fSmallS=Math.round(Math.max(10, Math.min(13, cwPxS/38))*dprSS);
  Object.keys(satPosCache).forEach(function(id){
    if(id==='jwst') return;
    var sp=satPosCache[id]; if(!sp || sp.alt<0) return;
    var pr=project(sp.alt, sp.az, basis); if(!pr) return;
    if(!gl3){
      ctx.save(); ctx.translate(pr[0], pr[1]); ctx.rotate(0.6);
      ctx.fillStyle='rgba(160,255,200,0.95)';
      var sz=Math.max(3.5, W/170); ctx.fillRect(-sz, -sz*0.36, sz*2, sz*0.72);
      ctx.restore();
    }
    ctx.font=fSmallS+'px sans-serif'; ctx.fillStyle='rgba(190,255,215,0.9)';
    ctx.textAlign='left';
    var sOff=gl3? Math.max(10, (H/2)*0.030/Math.tan(view.fov*Math.PI/360)) : 8;
    ctx.fillText(satsById[id]? shortSatName(id): id, pr[0]+sOff, pr[1]+3);
    hitTargets.push({x:pr[0], y:pr[1], r:gl3? Math.max(24, sOff) : 20, ref:{kind:'sat', id:id}});
  });
}
function drawCardinals(basis, W, H){
  var cwPxC=canvas.clientWidth||W, dprSC=W/cwPxC;
  var fCardC=Math.round(Math.max(13, Math.min(19, cwPxC/30))*dprSC);
  ctx.font='700 '+fCardC+'px sans-serif'; ctx.textAlign='center';
  [['dirN',0],['dirE',90],['dirS',180],['dirW',270]].forEach(function(cd){
    var pr=project(7.5, cd[1], basis); if(!pr) return; /* floats above the skyline */
    ctx.fillStyle='rgba(127,212,255,0.95)';
    ctx.fillText(t(cd[0]), pr[0], Math.min(pr[1]-8, H-10));
  });
}
function shortSatName(id){ return {iss:'ISS', css:'CSS', hst:'Hubble', starlink:'Starlink'}[id]||id; }

/* ---------- sky interaction ----------
   MEDICINE-map grammar: drag looks around, pinch / wheel zooms,
   a tap selects the object and shows its information card, a tap
   on empty sky clears the selection. No selection ring. */
var drag=null, moved=0;
var skyPtrs={}, skyPinchD=0, skyPinchMid=null;
var skyVel=null, skyHome=null, dragVel={az:0, alt:0}, skyLastTap=null, skyLastFrame=0;
function ptrPos(e){ var r=canvas.getBoundingClientRect(); return [ (e.clientX-r.left), (e.clientY-r.top) ]; }
/* Angular offset (degrees) of a canvas point from the view centre
   at a given fov — the basis of focal pinch / wheel zoom: the world
   direction under the gesture centre stays under it (common map
   grammar, 2026-12-23). */
function skyAngOff(mx, my, fov){
  var sc=(canvas.clientHeight/2)/Math.tan(fov*Math.PI/360);
  return [ Math.atan((mx-canvas.clientWidth/2)/sc)*180/Math.PI,
           Math.atan((canvas.clientHeight/2-my)/sc)*180/Math.PI ];
}
function skyFocalShift(mx, my, fovOld, fovNew){
  if(fovOld===fovNew) return;
  var o=skyAngOff(mx, my, fovOld), n=skyAngOff(mx, my, fovNew);
  targetView.az=mod360(targetView.az + (o[0]-n[0]));
  targetView.alt=Math.max(-88, Math.min(88, targetView.alt + (o[1]-n[1])));
}
function resetSkyView(){
  var cur=targetView.az, dAz=((180-cur+540)%360)-180;
  skyHome={ t0:performance.now(), dur:600, fAz:cur, tAz:cur+dAz, fAlt:targetView.alt, fFov:view.fov };
  skyVel=null;
}
canvas.addEventListener('pointerdown', function(e){
  skyPtrs[e.pointerId]={x:e.clientX, y:e.clientY};
  skyVel=null; skyHome=null;
  var n=Object.keys(skyPtrs).length;
  if(n===2){
    var ps=Object.keys(skyPtrs).map(function(k){ return skyPtrs[k]; });
    skyPinchD=Math.hypot(ps[0].x-ps[1].x, ps[0].y-ps[1].y);
    skyPinchMid={x:(ps[0].x+ps[1].x)/2, y:(ps[0].y+ps[1].y)/2};
    moved=999; /* a pinch is never a tap */
  } else {
    drag={x:e.clientX, y:e.clientY, az:targetView.az, alt:targetView.alt, lx:e.clientX, ly:e.clientY, lt:performance.now()};
    dragVel={az:0, alt:0};
    moved=0;
  }
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', function(e){
  if(skyPtrs[e.pointerId]) skyPtrs[e.pointerId]={x:e.clientX, y:e.clientY};
  var n=Object.keys(skyPtrs).length;
  if(n===2){
    var ps=Object.keys(skyPtrs).map(function(k){ return skyPtrs[k]; });
    var d=Math.hypot(ps[0].x-ps[1].x, ps[0].y-ps[1].y);
    var nmid={x:(ps[0].x+ps[1].x)/2, y:(ps[0].y+ps[1].y)/2};
    if(!holdMode){
      var k2=view.fov/canvas.clientHeight;
      /* two-finger drag = pan: the midpoint's movement shifts the
         view with the same signs as a one-finger drag */
      if(skyPinchMid){
        targetView.az=mod360(targetView.az - (nmid.x-skyPinchMid.x)*k2);
        targetView.alt=Math.max(-88, Math.min(88, targetView.alt + (nmid.y-skyPinchMid.y)*k2));
      }
      if(skyPinchD>0 && d>0){
        var fovOld=view.fov;
        view.fov=Math.max(28, Math.min(110, view.fov*skyPinchD/d));
        var r=canvas.getBoundingClientRect();
        skyFocalShift(nmid.x-r.left, nmid.y-r.top, fovOld, view.fov);
      }
    }
    skyPinchD=d;
    skyPinchMid=nmid;
    return;
  }
  if(!drag) return;
  var dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  moved=Math.max(moved, Math.abs(dx)+Math.abs(dy));
  if(holdMode) return;
  var k=view.fov/canvas.clientHeight;
  /* grab grammar (common to every STUDIO 3D map, 2026-12-23): the
     sky follows the finger — dragging right pulls the scene right,
     so the view azimuth decreases (the projection puts a star's
     screen x at tan(starAz - viewAz); altitude already follows) */
  targetView.az=mod360(drag.az - dx*k);
  /* the downward range reaches -88 like the upward 88 (user, 2026-12-24):
     the old -15 floor dead-stopped a downward drag mid-sky */
  targetView.alt=Math.max(-88, Math.min(88, drag.alt + dy*k));
  /* flick velocity (deg/s), blended per move event */
  var nowT=performance.now(), dts=Math.max(1, nowT-drag.lt)/1000;
  var vAz=-((e.clientX-drag.lx)*k)/dts, vAl=((e.clientY-drag.ly)*k)/dts;
  dragVel.az=dragVel.az*0.6+vAz*0.4; dragVel.alt=dragVel.alt*0.6+vAl*0.4;
  drag.lx=e.clientX; drag.ly=e.clientY; drag.lt=nowT;
});
canvas.addEventListener('pointerup', function(e){
  delete skyPtrs[e.pointerId];
  if(Object.keys(skyPtrs).length<2){ skyPinchD=0; skyPinchMid=null; }
  if(drag && moved<8){
    /* double-tap = back to the default view (common map grammar,
       2026-12-23): a second tap within 320ms near the first resets
       instead of selecting */
    var nowT=e.timeStamp; /* event timeStamp, not handler time: on a busy main thread the
       handler can run hundreds of ms after the tap itself */
    if(skyLastTap && nowT-skyLastTap.t<320 && Math.hypot(e.clientX-skyLastTap.x, e.clientY-skyLastTap.y)<48){
      skyLastTap=null;
      resetSkyView();
      drag=null;
      return;
    }
    skyLastTap={t:nowT, x:e.clientX, y:e.clientY};
    var p=ptrPos(e), dpr=canvas.width/canvas.clientWidth;
    var px=p[0]*dpr, py=p[1]*dpr, best=null, bd=1e9;
    hitTargets.forEach(function(h){ var d=Math.hypot(h.x-px, h.y-py); if(d<h.r*dpr+10 && d<bd){ bd=d; best=h; } });
    if(best) selectSky(best.ref);
    else deselectSky();
  } else if(drag && !holdMode && (Math.abs(dragVel.az)>4 || Math.abs(dragVel.alt)>4)){
    /* flick: hand the drag's velocity to the inertia glide */
    skyVel={az:dragVel.az, alt:dragVel.alt};
  }
  drag=null;
});
canvas.addEventListener('wheel', function(e){
  e.preventDefault();
  var fovOld=view.fov;
  view.fov=Math.max(28, Math.min(110, view.fov + (e.deltaY>0? 5: -5)));
  var r=canvas.getBoundingClientRect();
  skyFocalShift(e.clientX-r.left, e.clientY-r.top, fovOld, view.fov);
}, {passive:false});
/* Touch: a gesture that starts on the sky belongs to the sky. Browsers that
   ignore touch-action would otherwise take the gesture over for page
   scrolling (and cancel the pointer stream), so cancel the native touch
   handling on the canvas itself. Pointer events (drag / tap) still fire. */
canvas.addEventListener('touchstart', function(e){ e.preventDefault(); }, {passive:false});
canvas.addEventListener('touchmove', function(e){ e.preventDefault(); }, {passive:false});
canvas.addEventListener('pointercancel', function(e){ drag=null; if(e && e.pointerId!=null) delete skyPtrs[e.pointerId]; skyPinchD=0; });

/* ---------- sky selection card ---------- */
var skySel=null;
var skyInfo=$('skyInfo'), skyInfoName=$('skyInfoName'), skyInfoMeta=$('skyInfoMeta');
function skyRefName(ref){
  if(ref.kind==='const') return L(constMap[ref.id].names);
  if(ref.kind==='body') return L(bodiesById[ref.id].names);
  if(ref.kind==='dso') return L(dsosById[ref.id].names);
  return L(satsById[ref.id].names);
}
function skyRefPos(ref){
  if(ref.kind==='const'){ var c=constMap[ref.id]; return {alt:c._alt, az:c._az}; }
  if(ref.kind==='body') return bodyPosCache[ref.id];
  if(ref.kind==='dso') return dsoPosCache[ref.id];
  return satPosCache[ref.id];
}
function selectSky(ref){
  skySel=ref;
  var pos=skyRefPos(ref)||{alt:0, az:0};
  skyInfoName.textContent=skyRefName(ref);
  var typeKey = ref.kind==='const'? 'shelfConst' : ref.kind==='dso'? 'shelfBodies' : ref.kind==='sat'? 'shelfSats' : 'shelfBodies';
  skyInfoMeta.textContent=t(typeKey)+' · '+t('altitude')+' '+(pos.alt!=null? pos.alt.toFixed(1):'—')+'° · '+t('direction')+' '+windName(pos.az||0);
  $('skyInfoDetail').textContent=t('details');
  skyInfo.hidden=false;
}
function deselectSky(){ skySel=null; skyInfo.hidden=true; }
$('skyInfoClose').addEventListener('click', deselectSky);
$('skyInfoDetail').addEventListener('click', function(){ if(skySel) openDetail(skySel); });

/* ---------- sky 3D layer (2026-12-23) ----------
   Bodies, DSOs and satellites as proper 3D models at their real
   alt/az (design memo: work/DESIGN-MEMO-sky3d.md). A WebGL canvas
   sits over the 2D sky canvas (pointer-events:none — every gesture
   still belongs to the 2D canvas and its handlers) and is driven
   from the same view state (view.az / view.alt / view.fov) with
   the same projection basis as project(), so models, stars,
   constellation lines and labels never drift apart. Sun and Moon
   use their true angular diameters; other objects use planetarium
   display sizes that preserve the real apparent-size ordering.
   If WebGL or three.js is unavailable the layer stays off and the
   2D markers drawn above remain — the sky never breaks. */
var gl3=null;
var skyGl=document.createElement('canvas'); skyGl.id='skyGl';
canvas.parentElement.insertBefore(skyGl, canvas.nextSibling);
function dir3w(alt, az){ var a=alt*Math.PI/180, z=az*Math.PI/180;
  return [Math.cos(a)*Math.sin(z), Math.sin(a), -Math.cos(a)*Math.cos(z)]; }
var R3=50;
function angR(deg){ return R3*Math.tan(deg*Math.PI/360); }
function loadThree(cb){
  if(window.THREE) return cb();
  var s=document.createElement('script'); s.src='../shared/three-r128.min.js';
  s.onload=cb; s.onerror=function(){}; document.head.appendChild(s);
}
function buildSky3D(){
  if(gl3 || !window.THREE) return;
  var renderer;
  try{ renderer=new THREE.WebGLRenderer({canvas:skyGl, antialias:true, alpha:true}); }
  catch(e){ return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  var scene=new THREE.Scene();
  var camera=new THREE.PerspectiveCamera(90, 1, 0.1, 400);
  scene.add(new THREE.AmbientLight(0x8899bb, 0.30));
  var sunLight=new THREE.DirectionalLight(0xffffff, 1.25);
  scene.add(sunLight); scene.add(sunLight.target);
  var moonLight=new THREE.DirectionalLight(0xffffff, 1.6);
  scene.add(moonLight);
  var tl=new THREE.TextureLoader();
  /* ---- 3D quality pass (2026-12-24 standing rule): procedural
     environment reflections so metals read by reflection, not by
     colour, plus code-generated surface textures (no new files). ---- */
  function qSeed(seed){ var sd=seed>>>0; return function(){ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; }; }
  var ENV_TEX=null;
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
    var esph=new THREE.Mesh(new THREE.SphereGeometry(50,32,16), new THREE.MeshBasicMaterial({map:etx, side:THREE.BackSide}));
    es.add(esph);
    var pm=new THREE.PMREMGenerator(renderer);
    ENV_TEX=pm.fromScene(es, 0.04).texture;
    pm.dispose();
  }catch(e){ ENV_TEX=null; }
  function grainCanvas(w,h,base,stops,seed){
    var cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    var c=cv.getContext('2d'), rnd=qSeed(seed);
    c.fillStyle=base; c.fillRect(0,0,w,h);
    for(var i=0;i<stops;i++){
      var x=rnd()*w, y=rnd()*h, r=6+rnd()*46;
      var g2=c.createRadialGradient(x,y,0,x,y,r);
      var tone=rnd()<0.5? '255,246,230' : '70,52,38';
      g2.addColorStop(0,'rgba('+tone+','+(0.05+rnd()*0.10).toFixed(3)+')');
      g2.addColorStop(1,'rgba('+tone+',0)');
      c.fillStyle=g2; c.beginPath(); c.arc(x,y,r,0,6.2832); c.fill();
    }
    return cv;
  }
  function panelCanvas(){
    var cv=document.createElement('canvas'); cv.width=256; cv.height=256;
    var c=cv.getContext('2d');
    c.fillStyle='#2c5f9e'; c.fillRect(0,0,256,256);
    var rnd=qSeed(71);
    for(var y=0;y<8;y++) for(var x=0;x<4;x++){
      var px=x*64, py=y*32, l=0.92+rnd()*0.16;
      c.fillStyle='rgb('+Math.round(44*l)+','+Math.round(95*l)+','+Math.round(158*l)+')';
      c.fillRect(px+2,py+2,60,28);
      c.fillStyle='rgba(255,255,255,0.10)'; c.fillRect(px+2,py+2,60,5);
    }
    c.strokeStyle='rgba(8,18,36,0.85)'; c.lineWidth=2;
    for(var gx=0;gx<=4;gx++){ c.beginPath(); c.moveTo(gx*64,0); c.lineTo(gx*64,256); c.stroke(); }
    for(var gy=0;gy<=8;gy++){ c.beginPath(); c.moveTo(0,gy*32); c.lineTo(256,gy*32); c.stroke(); }
    return cv;
  }
  var PANEL_TEX=null;
  function stdMat(file, extra){
    var ex=Object.assign({}, extra||{});
    var proc=ex.proc; delete ex.proc;
    var m=new THREE.MeshStandardMaterial(Object.assign({roughness:0.95, metalness:0}, ex));
    if(ENV_TEX){ m.envMap=ENV_TEX; m.envMapIntensity=0.30; }
    if(proc){
      var pcv = proc==='venus'
        ? (function(){ var cv=grainCanvas(512,256,'#e8cf9f',90,41); var c=cv.getContext('2d');
            c.globalAlpha=0.16; c.strokeStyle='#fff3d6'; c.lineWidth=7;
            for(var i=0;i<26;i++){ c.beginPath(); c.moveTo(-20, 10+i*10);
              c.bezierCurveTo(140, 26+i*10, 340, -6+i*10, 532, 14+i*10); c.stroke(); }
            c.globalAlpha=1; return cv; })()
        : grainCanvas(512,256,'#c9b8a6',130,97);
      var ptx=new THREE.CanvasTexture(pcv);
      m.map=ptx; m.bumpMap=ptx; m.bumpScale=proc==='venus'? 0.008 : 0.03; m.needsUpdate=true;
    }
    if(file) tl.load(file, function(tx){ m.map=tx;
      if(!m.userData.noSelfBump && !m.bumpMap){ m.bumpMap=tx; m.bumpScale=0.015; }
      m.needsUpdate=true; });
    return m;
  }
  function sph(r, mat){ return new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), mat); }
  function tiltGrp(tiltDeg, inner){
    var g=new THREE.Group(), tg=new THREE.Group();
    if(tiltDeg) tg.rotation.z=tiltDeg*Math.PI/180;
    tg.add(inner); g.add(tg); g.userData.tiltG=tg; return g;
  }
  function ringSky(rIn, rOut, stops, opacity){
    var W=1024, cv=document.createElement('canvas'); cv.width=W; cv.height=32;
    var c=cv.getContext('2d'), img=c.createImageData(W,32);
    var rrnd=qSeed(1234);
    for(var x=0;x<W;x++){
      var f=x/(W-1), a=0, cr=205, cg=192, cb=160;
      for(var i=0;i<stops.length;i++){ var s=stops[i]; if(f>=s[0]&&f<=s[1]){ a=s[2]; if(s[3]){ cr=s[3][0]; cg=s[3][1]; cb=s[3][2]; } } }
      var grain=0.86+rrnd()*0.28; /* fine radial grain, code-generated */
      for(var y=0;y<32;y++){ var o=(y*W+x)*4; img.data[o]=Math.min(255,cr*grain); img.data[o+1]=Math.min(255,cg*grain); img.data[o+2]=Math.min(255,cb*grain); img.data[o+3]=Math.round(a*255*Math.min(1,grain+0.06)); }
    }
    c.putImageData(img,0,0);
    var geo=new THREE.RingGeometry(rIn, rOut, 128, 1);
    var posA=geo.attributes.position, uvA=geo.attributes.uv, v=new THREE.Vector3();
    for(var j=0;j<posA.count;j++){ v.fromBufferAttribute(posA,j); uvA.setXY(j, (v.length()-rIn)/(rOut-rIn), 1); }
    var rtx=new THREE.CanvasTexture(cv);
    var mesh=new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map:rtx, bumpMap:rtx, bumpScale:0.6,
      roughness:0.9, metalness:0.0, envMap:ENV_TEX||undefined, envMapIntensity:0.25,
      side:THREE.DoubleSide, transparent:true, opacity:opacity==null?1:opacity, depthWrite:false}));
    mesh.rotation.x=-Math.PI/2;
    return mesh;
  }
  var objs={};
  function addBody(id, obj, baseR){ obj.userData.baseR=baseR; objs['body-'+id]=obj; scene.add(obj); }
  /* Sun: basic material (it is the light source) at true angular size */
  addBody('sun', sph(angR(0.533), new THREE.MeshBasicMaterial({})), angR(0.533));
  tl.load('tex/sun.jpg', function(tx){ objs['body-sun'].material.map=tx; objs['body-sun'].material.needsUpdate=true; });
  /* Moon: LOLA height bump, lit by its own sun-direction light (real phase) */
  var moonMat=stdMat('tex/moon.jpg'); moonMat.userData.noSelfBump=true;
  tl.load('tex/moon-height.jpg', function(tx){ moonMat.bumpMap=tx; moonMat.bumpScale=0.02; moonMat.needsUpdate=true; });
  var moonMesh=sph(angR(0.52), moonMat); moonMesh.rotation.y=-Math.PI/2;
  addBody('moon', tiltGrp(6.68, moonMesh), angR(0.52));
  moonLight.target=objs['body-moon'];
  addBody('mercury', tiltGrp(0.03, sph(angR(1.3), stdMat('tex/mercury.jpg'))), angR(1.3));
  addBody('venus', tiltGrp(177.4, sph(angR(2.3), stdMat(null, {color:0xffffff, roughness:0.65, proc:'venus'}))), angR(2.3));
  addBody('mars', tiltGrp(25.19, sph(angR(1.7), stdMat('tex/mars.jpg'))), angR(1.7));
  addBody('jupiter', tiltGrp(3.13, sph(angR(2.7), stdMat('tex/jupiter.jpg'))), angR(2.7));
  var satGrp=tiltGrp(26.73, sph(angR(2.3), stdMat('tex/saturn.jpg')));
  satGrp.userData.tiltG.add(ringSky(angR(2.3)*1.11, angR(2.3)*2.33,
    [[0,0.10,0.10],[0.10,0.30,0.35],[0.30,0.62,0.92],[0.62,0.70,0.06],[0.70,0.97,0.72],[0.97,1,0.25]]));
  addBody('saturn', satGrp, angR(2.3));
  var uraGrp=tiltGrp(97.77, sph(angR(1.4), stdMat('tex/uranus.jpg')));
  uraGrp.userData.tiltG.add(ringSky(angR(1.4)*1.6, angR(1.4)*2.0, [[0,1,0.4,[180,230,230]]], 0.5));
  addBody('uranus', uraGrp, angR(1.4));
  addBody('neptune', tiltGrp(28.32, sph(angR(1.35), stdMat('tex/neptune.jpg'))), angR(1.35));
  addBody('pluto', sph(angR(1.0), stdMat(null, {color:0xffffff, proc:'pluto'})), angR(1.0));
  /* ---- DSO point volumes (DSP inclinations for the named objects) ---- */
  var DSP_INCL={M31:77, M33:54, M51:22, M81:59, M104:84, LMC:35};
  function seeded(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
  function dsoObj(d){
    var rnd=seeded(d.id.split('').reduce(function(a,c){ return a+c.charCodeAt(0); }, 7));
    function gauss(){ var u=0,v=0; while(!u)u=rnd(); while(!v)v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
    var pts=[], cols=[];
    function push(x,y,z,col){ pts.push(x,y,z); cols.push(col[0],col[1],col[2]); }
    var i, n=700;
    if(d.type==='s'){
      for(i=0;i<n;i++){
        var t=Math.pow(rnd(),0.8), arm=i%2, th=arm*Math.PI + t*3.0 + gauss()*0.16, r=0.14+t*0.86;
        var col=rnd()<0.06? [1,0.55,0.62] : rnd()<0.55? [0.74,0.84,1] : [0.95,0.88,0.74];
        push(Math.cos(th)*r, Math.sin(th)*r, gauss()*0.035, col);
      }
    } else if(d.type==='e' || d.type==='gc'){
      for(i=0;i<n;i++){
        var rr=Math.pow(rnd(), d.type==='gc'? 2.4: 2.0), th2=rnd()*6.283, ph=Math.acos(2*rnd()-1);
        push(rr*Math.sin(ph)*Math.cos(th2), rr*Math.sin(ph)*Math.sin(th2), rr*Math.cos(ph)*0.8, [1,0.9,0.74]);
      }
    } else if(d.type==='pn'){
      for(i=0;i<n;i++){
        var th3=rnd()*6.283, rr2=0.72+gauss()*0.10;
        push(Math.cos(th3)*rr2, Math.sin(th3)*rr2, gauss()*0.10, [0.55,0.95,0.82]);
      }
      push(0,0,0,[1,1,1]);
    } else if(d.type==='oc'){
      for(i=0;i<380;i++){
        var th4=rnd()*6.283, ph4=Math.acos(2*rnd()-1), rr3=Math.pow(rnd(),1.5)*0.95;
        push(rr3*Math.sin(ph4)*Math.cos(th4), rr3*Math.cos(ph4), rr3*Math.sin(ph4)*Math.sin(th4),
          rnd()<0.4? [1,0.9,0.7] : [0.78,0.87,1]);
      }
    } else { /* snr / sfr: clumpy cloud */
      var cl=[[0,0,0,0.4],[-0.5,-0.1,0.1,0.3],[0.5,-0.15,-0.1,0.32],[0.05,0.3,-0.15,0.24]];
      for(i=0;i<n;i++){
        var cc=cl[Math.floor(rnd()*cl.length)];
        push(cc[0]+gauss()*cc[3], cc[1]+gauss()*cc[3]*0.75, cc[2]+gauss()*cc[3]*0.7,
          d.type==='snr'? [0.75,0.8,1] : rnd()<0.5? [0.62,0.97,0.9] : [0.95,0.6,0.5]);
      }
    }
    var g=new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cols), 3));
    var p=new THREE.Points(g, new THREE.PointsMaterial({size:0.055, vertexColors:true, transparent:true,
      opacity:0.95, depthWrite:false, blending:THREE.AdditiveBlending, sizeAttenuation:true}));
    var holder=new THREE.Group(); holder.add(p);
    var target=angR(d.id==='M45'? 3.4 : 2.6);
    holder.scale.setScalar(target);
    if(DSP_INCL[d.id]) holder.rotation.x=DSP_INCL[d.id]*Math.PI/180;
    return holder;
  }
  CONTENT.dsos.forEach(function(d){ var o=dsoObj(d); objs['dso-'+d.id]=o; scene.add(o); });
  /* ---- satellites: dimension-built models (detail viewer's GLBs
     are the reference shapes; sky copies are built from the same
     published dimensions so the sky stays light) ---- */
  function bm(col, rough, metal){
    var m=new THREE.MeshStandardMaterial({color:col, roughness:rough, metalness:metal});
    if(ENV_TEX){ m.envMap=ENV_TEX; m.envMapIntensity=metal>0.3? 1.0 : 0.55; }
    return m;
  }
  function bx(w,h,dep,mat,x,y,z){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,dep), mat); m.position.set(x||0,y||0,z||0); return m; }
  function cy(rt,rb,h,mat,x,y,z,axis){ var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,48), mat);
    m.position.set(x||0,y||0,z||0); if(axis==='x') m.rotation.z=Math.PI/2; if(axis==='z') m.rotation.x=Math.PI/2; return m; }
  function satObj(id){
    if(!PANEL_TEX){ PANEL_TEX=new THREE.CanvasTexture(panelCanvas()); }
    var g=new THREE.Group(), body=bm(0xc9cfda,0.5,0.55), panel=bm(0xffffff,0.45,0.35), gold=bm(0xc9962e,0.4,0.6);
    panel.map=PANEL_TEX; panel.bumpMap=PANEL_TEX; panel.bumpScale=0.02; panel.needsUpdate=true;
    if(id==='iss'){ /* 109 m truss, 73 m panel span, module cluster */
      g.add(bx(109,2.2,2.2,body,0,0,0));
      [-40,-24,24,40].forEach(function(x){ g.add(bx(15,0.6,9,panel,x,0,6)); g.add(bx(15,0.6,9,panel,x,0,-6)); });
      g.add(cy(2.1,2.1,24,body,0,0,0,'z'));
      g.add(cy(1.8,1.8,10,gold,-4,0,8,'z'));
    } else if(id==='hst'){ /* 13.2 m long, 4.2 m diameter */
      g.add(cy(2.1,2.1,13.2,body,0,0,0,'x'));
      g.add(bx(0.4,5.6,2.8,panel,-1,0,4.6)); g.add(bx(0.4,5.6,2.8,panel,-1,0,-4.6));
      g.children[1].rotation.x=0.5; g.children[2].rotation.x=-0.5;
    } else if(id==='jwst'){ /* 6.5 m segmented mirror + 21 m sunshield */
      var mir=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.3,0.4,6), gold); mir.rotation.x=Math.PI/2; g.add(mir);
      g.add(bx(14,0.3,8,bm(0xd8dce8,0.6,0.3),0,-2.6,-1.5));
    } else if(id==='css'){
      g.add(cy(2.1,2.1,13,body,0,0,0,'x'));
      g.add(cy(1.65,1.65,9.5,body,-11,0,0,'x')); g.add(cy(1.65,1.65,9.5,body,11,0,0,'x'));
      g.add(bx(17,0.3,5.5,panel,0,0,-6)); g.add(bx(17,0.3,5.5,panel,0,0,13));
      g.add(cy(1.5,1.5,7,body,0,0,7,'z'));
    } else { /* starlink: flat bus + single long panel */
      g.add(bx(4.5,0.8,2.8,body,0,0,0));
      g.add(bx(5,13,0.25,panel,0,7.5,0));
    }
    var box=new THREE.Box3().setFromObject(g), size=box.getSize(new THREE.Vector3());
    var s=angR(3.6)/(Math.max(size.x,size.y,size.z)||1);
    g.scale.setScalar(s);
    var holder=new THREE.Group(); holder.add(g);
    return holder;
  }
  ['iss','css','hst','starlink','jwst'].forEach(function(id){ var o=satObj(id); objs['sat-'+id]=o; scene.add(o); });
  gl3={renderer:renderer, scene:scene, camera:camera, objs:objs, sunLight:sunLight, moonLight:moonLight};
}
function renderSky3D(){
  if(!gl3) return;
  var wrap=canvas.parentElement.getBoundingClientRect();
  if(wrap.width<10 || wrap.bottom<0 || wrap.top>window.innerHeight) return;
  if(skyGl.width!==canvas.width || skyGl.height!==canvas.height){
    skyGl.width=canvas.width; skyGl.height=canvas.height;
    gl3.renderer.setSize(canvas.width, canvas.height, false);
  }
  var f=vec(view.alt, view.az);
  var r=[f[1], -f[0], 0]; var rl=Math.hypot(r[0], r[1]);
  if(rl<1e-4){ r=[1,0,0]; } else { r=[r[0]/rl, r[1]/rl, 0]; }
  var u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]];
  function Mv(v){ return new THREE.Vector3(v[0], v[2], -v[1]); }
  var m=new THREE.Matrix4().makeBasis(Mv(r), Mv(u), Mv([-f[0], -f[1], -f[2]]));
  gl3.camera.quaternion.setFromRotationMatrix(m);
  gl3.camera.position.set(0,0,0);
  gl3.camera.fov=view.fov; gl3.camera.aspect=canvas.width/Math.max(1,canvas.height);
  gl3.camera.updateProjectionMatrix();
  function place(key, pos){
    var o=gl3.objs[key]; if(!o) return;
    var vis=pos && pos.alt>0.3;
    o.visible=!!vis;
    if(vis){ var d=dir3w(pos.alt, pos.az); o.position.set(d[0]*R3, d[1]*R3, d[2]*R3); }
  }
  BODY_ORDER.forEach(function(id){
    place('body-'+id, bodyPosCache[id]);
    var o=gl3.objs['body-'+id], bp=bodyPosCache[id];
    if(o && bp && (id==='sun' || id==='moon')){
      var rk=id==='sun'? 696000 : 1737.4;
      var dk=(id==='moon' && bp.distKm)? bp.distKm : bp.dist*149597870.7;
      if(dk>0) o.scale.setScalar((R3*Math.tan(Math.atan(rk/dk)))/o.userData.baseR);
    }
  });
  CONTENT.dsos.forEach(function(d){ place('dso-'+d.id, dsoPosCache[d.id]); });
  Object.keys(satPosCache).forEach(function(id){ place('sat-'+id, satPosCache[id]); });
  var sp=bodyPosCache.sun;
  if(sp){ var sd=dir3w(sp.alt, sp.az); gl3.sunLight.position.set(sd[0]*120, sd[1]*120, sd[2]*120); }
  var mp=bodyPosCache.moon, mo=gl3.objs['body-moon'];
  if(mp && mo && sp){
    var sd2=dir3w(sp.alt, sp.az);
    gl3.moonLight.position.set(mo.position.x+sd2[0]*60, mo.position.y+sd2[1]*60, mo.position.z+sd2[2]*60);
  }
  gl3.renderer.render(gl3.scene, gl3.camera);
}
setTimeout(function(){ loadThree(buildSky3D); }, 1500);
window.__SKY3D__={
  ready: function(){ return !!gl3; },
  visibleCount: function(){ if(!gl3) return 0; var n=0;
    Object.keys(gl3.objs).forEach(function(k){ if(gl3.objs[k].visible) n++; }); return n; },
  centerOn: function(ref){
    var pos=skyRefPos(ref); if(!pos) return false;
    targetView.az=pos.az; targetView.alt=Math.max(-10, Math.min(88, pos.alt));
    view.az=targetView.az; view.alt=targetView.alt;
    return true;
  },
  project: function(ref){
    var pos=skyRefPos(ref); if(!pos) return null;
    var f=vec(view.alt, view.az);
    var r=[f[1], -f[0], 0]; var rl=Math.hypot(r[0], r[1]);
    if(rl<1e-4){ r=[1,0,0]; } else { r=[r[0]/rl, r[1]/rl, 0]; }
    var u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]];
    var basis={f:f, r:r, u:u, cx:canvas.width/2, cy:canvas.height/2, scale:(canvas.height/2)/Math.tan(view.fov*Math.PI/360)};
    var pr=project(pos.alt, pos.az, basis); if(!pr) return null;
    var dpr=canvas.width/canvas.clientWidth;
    return {x:pr[0]/dpr, y:pr[1]/dpr};
  },
  selected: function(){ return skySel; },
  deselect: function(){ deselectSky(); },
  fov: function(){ return view.fov; },
  viewState: function(){ return {az: view.az, alt: view.alt, hold: holdMode}; }
};

/* ---------- hold-up (sensor) mode ---------- */
var holdBtn=$('holdBtn'), skyMsg=$('skyMsg');
var lastOrientAt=0, orientWatch=null;
var lastSkyMsgKey=null, skyMsgTimer=null;
function showSkyMsg(key){
  lastSkyMsgKey=key; skyMsg.textContent=t(key); skyMsg.hidden=false;
  if(skyMsgTimer) clearTimeout(skyMsgTimer);
  skyMsgTimer=setTimeout(hideSkyMsg, 9000);
}
function hideSkyMsg(){ skyMsg.hidden=true; lastSkyMsgKey=null; if(skyMsgTimer) clearTimeout(skyMsgTimer); }
function onOrient(e){
  var az=null, alt=null;
  if(typeof e.webkitCompassHeading==='number' && !isNaN(e.webkitCompassHeading)){
    az=e.webkitCompassHeading;
  }
  if(e.alpha!=null){
    /* build direction the back of the phone faces, W3C earth frame (x east, y north, z up) */
    var a=e.alpha*Math.PI/180, b=(e.beta||0)*Math.PI/180, g=(e.gamma||0)*Math.PI/180;
    /* R = Rz(a) Rx(b) Ry(g); view dir = R * (0,0,-1) */
    var cb=Math.cos(b), sb=Math.sin(b), cg=Math.cos(g), sg=Math.sin(g), ca=Math.cos(a), sa=Math.sin(a);
    /* Ry(g)*(0,0,-1) = (-sg*? ) compute stepwise */
    var v=[-sg*0 + 0, 0, -1]; /* placeholder replaced below */
    v=[ Math.sin(g)*1*0 - Math.cos(g)*0, 0, 0];
    /* do it with explicit matrices */
    var Ry=[[cg,0,sg],[0,1,0],[-sg,0,cg]];
    var Rx=[[1,0,0],[0,cb,-sb],[0,sb,cb]];
    var Rz=[[ca,-sa,0],[sa,ca,0],[0,0,1]];
    function mv(M,x){ return [M[0][0]*x[0]+M[0][1]*x[1]+M[0][2]*x[2], M[1][0]*x[0]+M[1][1]*x[1]+M[1][2]*x[2], M[2][0]*x[0]+M[2][1]*x[1]+M[2][2]*x[2]]; }
    var dir=mv(Rz, mv(Rx, mv(Ry, [0,0,-1])));
    if(az===null) az=mod360(Math.atan2(dir[0], dir[1])*180/Math.PI);
    alt=Math.asin(Math.max(-1, Math.min(1, dir[2])))*180/Math.PI;
    /* screen orientation compensation for azimuth when landscape */
    var so=(screen.orientation && screen.orientation.angle) || window.orientation || 0;
    if(so===90 || so===-90){ /* landscape: fall back to beta/gamma blend */
      alt=Math.asin(Math.max(-1,Math.min(1,dir[2])))*180/Math.PI;
    }
  }
  if(az===null || alt===null) return;
  lastOrientAt=Date.now();
  targetView.az=az; targetView.alt=Math.max(-10, Math.min(89, alt));
}
function startHold(){
  function begin(){
    window.addEventListener('deviceorientation', onOrient, true);
    holdMode=true; sensorOK=false; lastOrientAt=0;
    holdBtn.textContent=t('holdUpStop'); holdBtn.classList.add('active');
    orientWatch=setTimeout(function(){
      if(!lastOrientAt){ stopHold(); showSkyMsg('sensorFallback'); }
    }, 1800);
  }
  hideSkyMsg();
  if(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function'){
    showSkyMsg('sensorAsk');
    DeviceOrientationEvent.requestPermission().then(function(res){
      if(res==='granted'){ hideSkyMsg(); begin(); }
      else { showSkyMsg('sensorFallback'); }
    }).catch(function(){ showSkyMsg('sensorFallback'); });
  } else if(typeof DeviceOrientationEvent!=='undefined'){
    begin();
  } else {
    showSkyMsg('sensorFallback');
  }
}
function stopHold(){
  window.removeEventListener('deviceorientation', onOrient, true);
  holdMode=false;
  if(orientWatch) clearTimeout(orientWatch);
  holdBtn.textContent=t('holdUp'); holdBtn.classList.remove('active');
}
holdBtn.addEventListener('click', function(){ if(holdMode) { stopHold(); hideSkyMsg(); } else startHold(); });

/* ---------- sky fullscreen, two-tier (2026-12-23) ----------
   Native Fullscreen API on #skyWrap first; devices without element
   fullscreen (iPhone Safari, in-app WebViews) get the fixed fallback
   frame (.cosmos-fs-fallback, the MEDICINE pattern) with a history
   entry pushed on entry so the device back button leaves it too.
   The detail and viewer overlays are siblings of #skyWrap in the
   page DOM, so while the sky is fullscreen they are adopted into
   #skyWrap (otherwise a tap on a sky target would open the detail
   behind the fullscreen layer / fallback frame); on exit they
   return to their exact original places, so normal-mode behaviour
   is unchanged. Hold-up (sensor) mode is untouched: it only reads
   targetView, which fullscreen never modifies. */
var skyWrap=$('skyWrap'), skyFsBtn=$('skyFsBtn'), skyFsCloseBtn=$('skyFsClose');
var skyFsFallback=false, skyFsHistArmed=false, skyFsSelfPop=false;
function skyFsNativeEl(){ return document.fullscreenElement || document.webkitFullscreenElement || null; }
function skyFsOn(){ return skyFsNativeEl()===skyWrap || skyFsFallback; }
/* ---------- fullscreen route selection (2026-12-23, swipe-exit fix) ----------
   Two defects, one rule: the route is chosen by the environment and
   the result is judged by measurement, never by API success alone.
   (1) iOS / iPadOS Safari exits native fullscreen on a downward
   swipe from the top edge — a browser gesture no page code can
   suppress — and that swipe is this view's main drag. On Apple
   touch devices the fallback frame is therefore taken from the
   start. Detection is capability-based, not UA-based: iPadOS 13+
   sends a desktop Mac UA, but its platform is MacIntel WITH
   multi-touch, while a real Mac reports maxTouchPoints 0.
   (2) In-app WebViews can resolve requestFullscreen (and even fire
   fullscreenchange) while the element never actually fills the
   viewport; the state then claims fullscreen over an embedded view
   and the button offers "exit" for a fullscreen that is not there
   (user report, 2026-12-23). After entry the element is measured:
   if it does not cover the visible viewport, the native route is
   treated as failed and the fallback frame takes over, so the
   state drawn by syncSkyFsUI always matches reality. */
function skyFsTouchIOS(){
  var p=navigator.platform||'', ua=navigator.userAgent||'';
  if(/iP(hone|ad|od)/.test(p)||/iP(hone|ad|od)/.test(ua)) return true;
  return p==='MacIntel' && (navigator.maxTouchPoints||0)>1;
}
function skyFsCoversVp(el){
  if(!el) return false;
  var r=el.getBoundingClientRect();
  var vv=window.visualViewport;
  var W=vv?vv.width:window.innerWidth, H=vv?vv.height:window.innerHeight;
  return r.width>=W-8 && r.height>=H-8 && Math.abs(r.left)<=8 && Math.abs(r.top)<=8;
}
function skyFsDisplayFull(){ try{ return !window.matchMedia || window.matchMedia('(display-mode: fullscreen)').matches; }catch(e){ return true; } }
var skyFsRealT=null;
function skyFsArmReality(){
  if(skyFsRealT) return;
  skyFsRealT=setTimeout(function(){
    skyFsRealT=null;
    if(skyFsFallback) return;
    if(skyFsNativeEl()===skyWrap && !(skyFsCoversVp(skyWrap) && skyFsDisplayFull())){
      try{ if(document.exitFullscreen) document.exitFullscreen(); else if(document.webkitExitFullscreen) document.webkitExitFullscreen(); }catch(e){}
      enterSkyFsFallback();
    }
  }, 700);
}
var fsAdoptHomes=null;
function fsAdoptOverlays(){
  if(fsAdoptHomes) return;
  var d=$('detailOverlay');
  fsAdoptHomes={ d:{el:d, parent:d.parentNode, next:d.nextSibling} };
  skyWrap.appendChild(d);
  /* the embedded viewer stage lives inside the detail, so it rides
     along with this single adoption */
}
function fsReleaseOverlays(){
  if(!fsAdoptHomes) return;
  var homes=fsAdoptHomes;
  /* if a descendant of the detail (the embedded viewer stage) is
     the fullscreen element, moving the detail would disturb it —
     leave the adoption in place until that fullscreen ends */
  var nel=skyFsNativeEl();
  if(nel && homes.d.el.contains(nel)) return;
  fsAdoptHomes=null;
  var h=homes.d;
  if(h.el.parentNode!==h.parent){
    if(h.next && h.next.parentNode===h.parent) h.parent.insertBefore(h.el, h.next);
    else h.parent.appendChild(h.el);
  }
}
/* DC-F4 guard wiring (2026-12-25): while this surface is fullscreen,
   LayerFSGuard owns all gestures (touch-action:none, iOS gesture
   suppression, overscroll/viewport lock, double-tap full reset).
   fsgOv records any document overflow the surface itself restored
   (fallback frames manage it too) so unlock never fights it. */
var fsgH = null, fsgFb = false, fsgOv = { h: null, b: null };
function fsgSync() {
  var on = skyFsOn();
  if (on) {
    if (!fsgH && window.LayerFSGuard) { fsgH = window.LayerFSGuard.lock(skyWrap, { onReset: function () { resetSkyView(); } }); fsgFb = skyFsFallback; fsgOv = { h: null, b: null }; }
    else if (fsgH) {
      if (skyFsFallback) fsgFb = true;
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
function syncSkyFsUI(){
  /* another surface (the viewer) took over fullscreen: leave the
     adoption and this surface's state exactly as they are */
  var nel=skyFsNativeEl();
  if(nel && nel!==skyWrap && !skyFsFallback) return;
  var on=skyFsOn();
  if(on && skyFsNativeEl()===skyWrap) skyFsArmReality();
  skyWrap.classList.toggle('cosmos-fs-on', on);
  if(skyFsBtn) skyFsBtn.hidden=on;
  if(skyFsCloseBtn) skyFsCloseBtn.hidden=!on;
  if(on) fsAdoptOverlays(); else fsReleaseOverlays();
  resizeCanvas();
  fsgSync();
}
function enterSkyFsFallback(){
  if(skyFsFallback) return;
  fsAdoptOverlays();
  skyFsFallback=true;
  skyWrap.classList.add('cosmos-fs-fallback');
  document.body.style.overflow='hidden';
  try{ history.pushState({cosmosSkyFs:true}, ''); skyFsHistArmed=true; }catch(e){}
  syncSkyFsUI();
}
function enterSkyFs(){
  if(skyFsOn()) return;
  fsAdoptOverlays();
  if(skyFsTouchIOS()){ enterSkyFsFallback(); return; }
  var p=null;
  try{
    if(skyWrap.requestFullscreen) p=skyWrap.requestFullscreen();
    else if(skyWrap.webkitRequestFullscreen) p=skyWrap.webkitRequestFullscreen();
  }catch(e){ p=null; }
  if(p && p.catch) p.catch(function(){ enterSkyFsFallback(); });
  else if(!skyWrap.requestFullscreen && !skyWrap.webkitRequestFullscreen) enterSkyFsFallback();
  setTimeout(syncSkyFsUI, 400);
  skyFsArmReality();
}
function exitSkyFs(){
  if(skyFsNativeEl()===skyWrap){
    if(document.exitFullscreen) document.exitFullscreen();
    else if(document.webkitExitFullscreen) document.webkitExitFullscreen();
  } else if(skyFsFallback){
    skyFsFallback=false;
    skyWrap.classList.remove('cosmos-fs-fallback');
    if(!detailStack.length) document.body.style.overflow='';
    if(skyFsHistArmed){ skyFsHistArmed=false; skyFsSelfPop=true; try{ history.back(); }catch(e){} }
    syncSkyFsUI();
  }
}
if(skyFsBtn) skyFsBtn.addEventListener('click', enterSkyFs);
if(skyFsCloseBtn) skyFsCloseBtn.addEventListener('click', exitSkyFs);
document.addEventListener('fullscreenchange', syncSkyFsUI);
document.addEventListener('webkitfullscreenchange', syncSkyFsUI);
window.addEventListener('popstate', function(){
  if(skyFsSelfPop){ skyFsSelfPop=false; return; }
  if(skyFsFallback){
    skyFsFallback=false; skyFsHistArmed=false;
    skyWrap.classList.remove('cosmos-fs-fallback');
    if(!detailStack.length) document.body.style.overflow='';
    syncSkyFsUI();
  }
});
window.addEventListener('resize', function(){ if(skyFsOn()) resizeCanvas(); });
window.addEventListener('orientationchange', function(){ if(skyFsOn()) resizeCanvas(); });

/* ---------- moon phase shadow (terminator geometry) ----------
   The dark part of the Moon is NOT an offset circle: at 99%
   illumination an offset disc still covers nearly the whole face
   (the 2026-12-23 black-moon defect). The true shadow region is
   bounded by the dark-side limb semicircle and the terminator
   semi-ellipse, whose semi-axis is |2k-1| * r for illuminated
   fraction k: at k=1 the ellipse meets the limb (no shadow), at
   k=0.5 it is the diameter (half moon), at k=0 it meets the lit
   limb (whole face dark). waxing=true when the lit side is the
   right (western) limb; callers derive it from moonRaDec's
   geocentric ecliptic elongation (0..180 deg = waxing). */
function moonShadowPath(c, cx, cy, r, k, waxing){
  k=Math.max(0, Math.min(1, k));
  var rx=Math.abs(2*k-1)*r;
  c.beginPath();
  if(waxing){
    c.arc(cx, cy, r, -Math.PI/2, Math.PI/2, true);
    if(k<0.5) c.ellipse(cx, cy, rx, r, 0, Math.PI/2, -Math.PI/2, true);
    else c.ellipse(cx, cy, rx, r, 0, Math.PI/2, Math.PI*1.5, false);
  } else {
    c.arc(cx, cy, r, -Math.PI/2, Math.PI/2, false);
    if(k<0.5) c.ellipse(cx, cy, rx, r, 0, Math.PI/2, Math.PI*1.5, false);
    else c.ellipse(cx, cy, rx, r, 0, Math.PI/2, -Math.PI/2, true);
  }
  c.closePath();
}

/* ---------- star plates (tiles & detail) ---------- */
var plateRedraws=[];
var plateImages={};
function plateImg(key){
  /* pre-renders of the real 3D models (captured from the detail
     viewer itself; see SECTION.md). Returns the image only when
     fully loaded; plates draw their procedural fallback until
     then and re-draw in place when the render arrives. */
  if(!plateImages[key]){
    var im=new Image();
    im.onload=function(){ plateRedraws.slice().forEach(function(f){ f(); }); };
    im.onerror=function(){ im.__failed=true; };
    im.src='plates3d/'+key+'.jpg';
    plateImages[key]=im;
  }
  var im2=plateImages[key];
  return (im2.complete && im2.naturalWidth>0 && !im2.__failed)? im2 : null;
}
var PLATE_MOON_R=0.446, PLATE_MOON_CX=0.505; /* moon disc radius / centre-x as fractions of the plate, measured on the full-moon capture (2D bbox scan, verify/moon_radius.json) */
function makePlate(draw, size){
  var cv=document.createElement('canvas'); cv.width=size||220; cv.height=size||220;
  function render(){
    var c=cv.getContext('2d');
    var g=c.createRadialGradient(cv.width/2, cv.height/2, 8, cv.width/2, cv.height/2, cv.width/1.3);
    g.addColorStop(0,'#0a1030'); g.addColorStop(1,'#04060f');
    c.fillStyle=g; c.fillRect(0,0,cv.width,cv.height);
    draw(c, cv.width);
  }
  render();
  plateRedraws.push(render);
  return cv;
}
function plateConst(abbr){
  var c=constMap[abbr]; if(!c) return makePlate(function(){});
  var stars=(starsByCon[abbr]||[]).slice();
  var lines=SKY.lines[abbr]||[];
  var ras=[], decs=[];
  lines.forEach(function(seg){ seg.forEach(function(p){ ras.push(mod360(p[0])); decs.push(p[1]); }); });
  stars.forEach(function(s){ ras.push(mod360(s[1])); decs.push(s[2]); });
  if(!ras.length) ras=[c.anchorRa], decs=[c.anchorDec];
  /* unwrap RA around anchor */
  function uw(r){ var d=r-c.anchorRa; while(d>180)d-=360; while(d<-180)d+=360; return d; }
  var xs=ras.map(function(r){ return uw(r)*Math.cos(c.anchorDec*Math.PI/180); });
  var minX=Math.min.apply(null,xs), maxX=Math.max.apply(null,xs);
  var minY=Math.min.apply(null,decs), maxY=Math.max.apply(null,decs);
  var span=Math.max(maxX-minX, maxY-minY, 4);
  return makePlate(function(g, S){
    var pad=S*0.1, sc=(S-2*pad)/span;
    function XY(r, d){ return [pad+(uw(r)*Math.cos(c.anchorDec*Math.PI/180)-minX)*sc, S-(pad+(d-minY)*sc)]; }
    g.strokeStyle='rgba(232,179,75,0.75)'; g.lineWidth=Math.max(1, S/160);
    lines.forEach(function(seg){ g.beginPath(); seg.forEach(function(p,i){ var xy=XY(p[0],p[1]); i?g.lineTo(xy[0],xy[1]):g.moveTo(xy[0],xy[1]); }); g.stroke(); });
    stars.forEach(function(s){
      var xy=XY(s[1], s[2]); var r=Math.max(0.7, (3.4-0.55*s[3]))*S/220;
      g.beginPath(); g.arc(xy[0], xy[1], r, 0, 6.2832); g.fillStyle='rgba(240,245,255,0.95)'; g.fill();
    });
    /* faint background stars */
    for(var i=0;i<26;i++){ var x=((i*67)%S), y=((i*97)%S); g.fillStyle='rgba(200,215,255,0.25)'; g.fillRect(x,y,1.3,1.3); }
  });
}
function plateDSO(d){
  return makePlate(function(g, S){
    var pim=plateImg('dso-'+d.id.replace(/[^A-Za-z0-9]/g,'_'));
    if(pim){ g.drawImage(pim,0,0,S,S); return; }
    var cx=S/2, cy=S/2;
    for(var i=0;i<70;i++){
      var x=((i*53+d.ra*7)%S), y=((i*89+d.dec*5)%S);
      g.fillStyle='rgba(210,225,255,'+(0.12+((i*29)%50)/90)+')';
      var r=0.6+((i*13)%16)/9; g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill();
    }
    var col={s:'#cfd8ff',e:'#ffe1b0',i:'#cfd8ff',gc:'#ffe9c0',oc:'#bcd8ff',pn:'#a8ffd8',snr:'#ffb0a0',sfr:'#a8e6ff'}[d.type]||'#dfe8ff';
    var gg=g.createRadialGradient(cx,cy,1,cx,cy,S*0.2);
    gg.addColorStop(0,col); gg.addColorStop(1,'rgba(0,0,0,0)');
    g.globalAlpha=0.85; g.fillStyle=gg;
    g.beginPath(); g.arc(cx,cy,S*0.2,0,6.2832); g.fill(); g.globalAlpha=1;
    g.strokeStyle='rgba(160,220,255,0.9)'; g.lineWidth=1.4;
    g.beginPath(); g.arc(cx,cy,S*0.055,0,6.2832); g.stroke();
  });
}
function plateBody(id){
  var col=BODY_COLORS[id];
  return makePlate(function(g, S){
    var pim=plateImg('body-'+id);
    if(pim){
      g.drawImage(pim,0,0,S,S);
      if(id==='moon'){
        /* the capture is the full disc; today's real phase is laid
           over it with the terminator geometry (waxing from the
           ecliptic elongation, see moonShadowPath) */
        var mm2=A.moonRaDec(new Date());
        moonShadowPath(g, S*PLATE_MOON_CX, S/2, S*PLATE_MOON_R, mm2.illum, (mm2.elong||0)<180);
        g.fillStyle='rgba(5,7,16,0.92)'; g.fill();
      }
      return;
    }
    for(var i=0;i<40;i++){ g.fillStyle='rgba(210,225,255,'+(0.1+((i*31)%40)/110)+')'; g.fillRect((i*61)%S,(i*83)%S,1.4,1.4); }
    var cx=S/2, cy=S/2, r=S*0.26;
    if(id==='sun'){
      var gg=g.createRadialGradient(cx,cy,2,cx,cy,r*2.6);
      gg.addColorStop(0,'rgba(255,200,100,0.95)'); gg.addColorStop(0.35,'rgba(255,170,60,0.5)'); gg.addColorStop(1,'rgba(255,150,40,0)');
      g.fillStyle=gg; g.beginPath(); g.arc(cx,cy,r*2.6,0,6.2832); g.fill();
    }
    var rg=g.createRadialGradient(cx-r*0.4, cy-r*0.4, r*0.15, cx, cy, r);
    rg.addColorStop(0,'#ffffff'); rg.addColorStop(0.25,col); rg.addColorStop(1,'#141428');
    g.fillStyle=rg; g.beginPath(); g.arc(cx,cy,r,0,6.2832); g.fill();
    if(id==='moon'){
      var mm=A.moonRaDec(new Date());
      moonShadowPath(g, cx, cy, r, mm.illum, (mm.elong||0)<180);
      g.fillStyle='rgba(5,7,16,0.9)'; g.fill();
    }
    if(id==='saturn'){
      g.beginPath(); g.ellipse(cx, cy, r*1.9, r*0.55, -0.32, 0, 6.2832);
      g.strokeStyle='rgba(227,207,158,0.9)'; g.lineWidth=r*0.22; g.stroke();
    }
    if(id==='jupiter'){
      g.save(); g.beginPath(); g.arc(cx,cy,r,0,6.2832); g.clip();
      g.fillStyle='rgba(160,90,50,0.35)';
      [-0.45,-0.1,0.3].forEach(function(o){ g.fillRect(cx-r, cy+o*r, r*2, r*0.16); });
      g.fillStyle='rgba(200,80,50,0.55)';
      g.beginPath(); g.ellipse(cx+r*0.3, cy+r*0.28, r*0.24, r*0.13, 0, 0, 6.2832); g.fill();
      g.restore();
    }
  });
}
function plateSat(id){
  return makePlate(function(g, S){
    var pim=plateImg('sat-'+id);
    if(pim){ g.drawImage(pim,0,0,S,S); return; }
    for(var i=0;i<44;i++){ g.fillStyle='rgba(210,225,255,'+(0.1+((i*37)%40)/110)+')'; g.fillRect((i*59)%S,(i*91)%S,1.4,1.4); }
    g.strokeStyle='rgba(127,212,255,0.4)'; g.lineWidth=1.2;
    g.beginPath(); g.ellipse(S/2, S*1.28, S*0.62, S*0.5, 0, Math.PI*1.15, Math.PI*1.85); g.stroke();
    g.save(); g.translate(S/2, S*0.42);
    g.fillStyle='#cfd8ea'; g.strokeStyle='#8fa3c8'; g.lineWidth=1.4;
    if(id==='hst' || id==='jwst'){
      if(id==='jwst'){
        g.fillStyle='#e8b34b';
        g.beginPath(); g.moveTo(0,-S*0.1);
        for(var k=0;k<6;k++){ var an=k*Math.PI/3; g.lineTo(Math.cos(an)*S*0.09, Math.sin(an)*S*0.09); }
        g.closePath(); g.fill();
        g.fillStyle='rgba(220,225,240,0.9)';
        g.beginPath(); g.moveTo(-S*0.2, S*0.16); g.lineTo(S*0.2, S*0.16); g.lineTo(0, S*0.02); g.closePath(); g.fill();
      } else {
        g.fillRect(-S*0.05, -S*0.14, S*0.1, S*0.28);
        g.fillStyle='#7fa8d8'; g.fillRect(-S*0.3, -S*0.045, S*0.2, S*0.09); g.fillRect(S*0.1, -S*0.045, S*0.2, S*0.09);
      }
    } else if(id==='starlink'){
      g.fillRect(-S*0.045, -S*0.07, S*0.09, S*0.14);
      g.fillStyle='#7fa8d8'; g.fillRect(-S*0.05, -S*0.3, S*0.1, S*0.22);
    } else {
      g.fillRect(-S*0.16, -S*0.035, S*0.32, S*0.07);
      g.fillRect(-S*0.03, -S*0.1, S*0.06, S*0.2);
      g.fillStyle='#7fa8d8';
      g.fillRect(-S*0.34, -S*0.06, S*0.15, S*0.12); g.fillRect(S*0.19, -S*0.06, S*0.15, S*0.12);
      g.fillStyle='#e8b34b'; g.fillRect(-S*0.03, S*0.1, S*0.06, S*0.07);
    }
    g.restore();
  });
}

/* ---------- wall ---------- */
var shelf='const', query='', visOnly=false;
document.querySelectorAll('.shelf-tab').forEach(function(b){
  b.addEventListener('click', function(){
    shelf=b.getAttribute('data-shelf');
    document.querySelectorAll('.shelf-tab').forEach(function(x){ x.classList.toggle('active', x===b); });
    renderWall();
  });
});
$('searchBox').addEventListener('input', function(){ query=this.value.trim().toLowerCase(); renderWall(); });
$('visFilter').addEventListener('click', function(){
  visOnly=!visOnly; this.setAttribute('aria-pressed', visOnly?'true':'false'); renderWall();
});
function nameMatches(names, extra){
  if(!query) return true;
  var hay=[extra||''];
  Object.keys(names||{}).forEach(function(k){ hay.push(names[k]); });
  return hay.join(' ').toLowerCase().indexOf(query)>=0;
}
function tileEl(plate, name, meta, ref, dim, visNow){
  var b=document.createElement('button'); b.className='tile'+(dim?' dim':'');
  plate.className='plate'; b.appendChild(plate);
  var body=document.createElement('span'); body.className='tile-body';
  var n=document.createElement('span'); n.className='tile-name'; n.textContent=name;
  var m=document.createElement('span'); m.className='tile-meta'; m.textContent=meta;
  body.appendChild(n); body.appendChild(m);
  if(visNow){ var v=document.createElement('span'); v.className='vis-dot'; v.textContent=t('visibleNow'); body.appendChild(v); }
  b.appendChild(body);
  b.addEventListener('click', function(){ openDetail(ref); });
  return b;
}
function renderWall(){
  var wall=$('wall'); wall.innerHTML='';
  var now=new Date();
  if(now.getTime()-lastCompute>20000 || skyDirty) computeSky(now);
  var count=0;
  if(shelf==='const'){
    constList.forEach(function(c){
      if(!nameMatches(c.names, c.abbr+' '+c.gen)) return;
      var vis=c._alt>0;
      if(visOnly && !vis) return;
      var meta=fmt('rankOf',{n:c.rank})+' · '+c.area+' '+t('sqDeg');
      wall.appendChild(tileEl(plateConst(c.abbr), L(c.names), meta, {kind:'const', id:c.abbr}, !vis, vis));
      count++;
    });
  } else if(shelf==='bodies'){
    BODY_ORDER.forEach(function(id){
      var b=bodiesById[id];
      if(!nameMatches(b.names, id)) return;
      var bp=bodyPosCache[id]; var vis=bp && bp.alt>0;
      if(visOnly && !vis) return;
      var meta = id==='moon'? t('moonPhase') : (b.data.periodDays? b.data.periodDays+' '+t('days') : '');
      wall.appendChild(tileEl(plateBody(id), L(b.names), meta, {kind:'body', id:id}, !vis, vis));
      count++;
    });
    CONTENT.dsos.forEach(function(d){
      if(!nameMatches(d.names, d.id+' '+d.desig)) return;
      var dp=dsoPosCache[d.id]; var vis=dp && dp.alt>0;
      if(visOnly && !vis) return;
      var meta=L(TYPE_NAMES[DSO_TYPES[d.type]]) + ' · ' + t('magnitude') + ' ' + d.mag;
      wall.appendChild(tileEl(plateDSO(d), L(d.names), meta, {kind:'dso', id:d.id}, !vis, vis));
      count++;
    });
  } else {
    CONTENT.sats.forEach(function(s){
      if(!nameMatches(s.names, s.id)) return;
      var sp=satPosCache[s.id]; var vis=sp && sp.alt>0;
      if(visOnly && !vis && s.id!=='jwst') return;
      var meta=L(TYPE_NAMES[s.kind]) + (s.data.altKm? ' · ' + s.data.altKm + ' ' + t('km') : '');
      wall.appendChild(tileEl(plateSat(s.id), L(s.names), meta, {kind:'sat', id:s.id}, s.id==='jwst'? false: !vis, vis));
      count++;
    });
  }
  $('noResults').hidden=count>0;
}

/* ---------- detail ---------- */
var detailStack=[], currentDetail=null;
function openDetail(ref){ detailStack.push(ref); showDetail(ref, true); }
function showDetail(ref, pushed){
  currentDetail=ref;
  var overlay=$('detailOverlay'); overlay.hidden=false;
  document.body.style.overflow='hidden';
  $('detailBack').hidden=detailStack.length<=1;
  parkViewer(); /* the stage must leave the old hero before it is wiped */
  var body=$('detailBody'); body.innerHTML=''; body.scrollTop=0;
  var now=new Date();
  if(now.getTime()-lastCompute>15000) computeSky(now);
  computeSats(now);
  if(ref.kind==='const') buildConstDetail(body, constMap[ref.id], now);
  else if(ref.kind==='body') buildBodyDetail(body, bodiesById[ref.id], now);
  else if(ref.kind==='dso') buildDSODetail(body, dsosById[ref.id], now);
  else if(ref.kind==='sat') buildSatDetail(body, satsById[ref.id], now);
  $('overlayTitle').textContent=detailTitle(ref);
  embedDetail3D(body);
}
function detailTitle(ref){
  if(ref.kind==='const') return L(constMap[ref.id].names);
  if(ref.kind==='body') return L(bodiesById[ref.id].names);
  if(ref.kind==='dso') return L(dsosById[ref.id].names);
  return L(satsById[ref.id].names);
}
$('detailBack').addEventListener('click', function(){
  detailStack.pop();
  var prev=detailStack[detailStack.length-1];
  if(prev) showDetail(prev, false); else closeDetail();
});
$('detailClose').addEventListener('click', closeDetail);
function closeDetail(){
  parkViewer();
  detailStack=[]; currentDetail=null;
  $('detailOverlay').hidden=true;
  if(!skyFsFallback) document.body.style.overflow='';
}
function el(tag, cls, text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
function factRow(table, k, v){ var tr=el('tr'); tr.appendChild(el('th','',k)); tr.appendChild(el('td','',v)); table.appendChild(tr); }
function sec(titleKey, text){
  var s=el('section','detail-sec'); s.appendChild(el('h3','',t(titleKey)));
  s.appendChild(el('p','',text)); return s;
}
function heroWith(plate, name, table){
  var wrap=el('div','detail-hero');
  plate.className='plate-lg'; wrap.appendChild(plate);
  var f=el('div','detail-facts'); f.appendChild(el('h2','',name)); f.appendChild(table);
  wrap.appendChild(f); return wrap;
}
function timeFmt(d){ if(!d) return '—'; return new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit'}).format(d); }
function tonightBlock(getRaDec, h0){
  var now=new Date();
  var cur=getRaDec(now);
  var aa=A.altAz(cur.ra, cur.dec, now, OBS.lat, OBS.lon);
  var rs=A.riseSet(getRaDec, now, OBS.lat, OBS.lon, h0||0);
  var s=el('section','detail-sec'); s.appendChild(el('h3','',t('tonight')));
  var tbl=el('table','fact-table');
  factRow(tbl, t('altitude'), aa.alt.toFixed(1)+'° · '+ (aa.alt>0? t('alwaysUp'): t('belowNow')));
  factRow(tbl, t('direction'), windName(aa.az)+' ('+Math.round(aa.az)+'°)');
  if(rs.neverSets) factRow(tbl, t('rise')+' / '+t('set'), t('circumpolar'));
  else if(rs.neverRises) factRow(tbl, t('rise')+' / '+t('set'), t('notVisibleTonight'));
  else {
    if(rs.rise) factRow(tbl, t('rise'), timeFmt(rs.rise));
    if(rs.transit) factRow(tbl, t('culmination'), timeFmt(rs.transit)+' · '+rs.maxAlt.toFixed(0)+'°');
    if(rs.set) factRow(tbl, t('set'), timeFmt(rs.set));
  }
  s.appendChild(tbl); return s;
}
function fixedRaDec(raH, dec){ return function(){ return {ra:raH, dec:dec}; }; }
function actionRow(buttons){
  var r=el('div','action-row');
  buttons.forEach(function(b){ r.appendChild(b); }); return r;
}
var viewerLoading=null;
function ensureViewer(cb){
  if(window.CosmosViewer) return cb();
  if(viewerLoading) return viewerLoading.push(cb);
  viewerLoading=[cb];
  var files=['../shared/three-r128.min.js','../shared/gltf-loader.js','draco-loader.js','viewer3d.js'], i=0;
  (function next(){
    if(i>=files.length){ var cbs=viewerLoading; viewerLoading=null; cbs.forEach(function(f){ f(); }); return; }
    if(i===1 && !window.THREE){
      /* three.js itself failed to load (offline etc.): stop the
         chain — the loaders would throw "THREE is not defined"
         and the detail simply keeps its plate fallback */
      var cbs2=viewerLoading; viewerLoading=null; cbs2.forEach(function(f){ f(); }); return;
    }
    var s=document.createElement('script'); s.src=files[i++]; s.onload=next;
    s.onerror=next; document.head.appendChild(s);
  })();
}
/* ---------- embedded 3D in the detail hero (2026-12-23) ----------
   Every object with a 3D model gets the interactive viewer embedded
   in the hero slot at the top of its detail (the old separate
   "View in 3D" screen and its button are gone). The plate stays
   visible inside the slot until the viewer renders, and remains as
   the fallback if the viewer libraries cannot load. */
function heroWith3D(plate, name, table, ref, note){
  var wrap=el('div','detail-hero');
  var slot=el('div','embed-slot');
  plate.className='plate-lg'; slot.appendChild(plate);
  wrap.appendChild(slot);
  var f=el('div','detail-facts'); f.appendChild(el('h2','',name)); f.appendChild(table);
  wrap.appendChild(f);
  wrap.__embedRef=ref; wrap.__embedNote=note||'';
  return wrap;
}
function parkViewer(){
  if(window.CosmosViewer) window.CosmosViewer.close();
}
function embedDetail3D(body){
  var slot=body.querySelector('.embed-slot');
  if(!slot) return;
  var hero=slot.parentElement;
  var ref=hero.__embedRef, note=hero.__embedNote;
  if(!ref) return;
  ensureViewer(function(){
    if(!window.CosmosViewer) return;
    if(!currentDetail || currentDetail.kind!==ref.kind || currentDetail.id!==ref.id) return;
    if(!document.body.contains(slot)) return;
    window.CosmosViewer.embed(slot, ref, detailTitle(ref), note);
  });
}
function buildConstDetail(body, c, now){
  var tbl=el('table','fact-table');
  factRow(tbl, t('area'), c.area+' '+t('sqDeg')+' · '+fmt('rankOf',{n:c.rank}));
  var anchorPP=A.precess(c.anchorRa/15, c.anchorDec, now);
  factRow(tbl, t('season'), bestSeason(anchorPP.ra)+' '+t('seasonNote'));
  var hero=heroWith3D(plateConst(c.abbr), L(c.names), tbl, {kind:'const', id:c.abbr});
  body.appendChild(hero);
  body.appendChild(tonightBlock(fixedRaDec(anchorPP.ra, anchorPP.dec), 0));
  /* main stars */
  var s=el('section','detail-sec'); s.appendChild(el('h3','',t('mainStars')));
  var st=el('table','star-list');
  var head=el('tr'); [t('starName'), t('magnitude'), t('distance')].forEach(function(h){ head.appendChild(el('th','',h)); });
  st.appendChild(head);
  c.main.forEach(function(m){
    var tr=el('tr');
    tr.appendChild(el('td','', (m.name? m.name+' ' : '')+'('+m.desig+')'));
    tr.appendChild(el('td','', m.mag.toFixed(2)));
    tr.appendChild(el('td','', m.dist? (Math.round(m.dist)+' '+t('lightYears')) : '—'));
    st.appendChild(tr);
  });
  s.appendChild(st); body.appendChild(s);
  var cc=window.CONST_CONTENT[c.abbr];
  if(cc){
    body.appendChild(sec('myth', L(cc.myth)));
    var vsec=sec('astroView', L(cc.view)); body.appendChild(vsec);
    /* in-constellation DSO links */
    var rel=CONTENT.dsos.filter(function(d){ return d.con===c.abbr; });
    if(rel.length){
      var rs2=el('section','detail-sec'); rs2.appendChild(el('h3','',t('shelfBodies')));
      rel.forEach(function(d){
        var chip=el('button','link-chip', L(d.names));
        chip.addEventListener('click', function(){ openDetail({kind:'dso', id:d.id}); });
        rs2.appendChild(chip);
      });
      body.appendChild(rs2);
    }
  }
}
function bestSeason(raH){
  /* month of midnight culmination */
  var mIdx=Math.round((((raH+24-12)%24)/2 + 2.6))%12; /* rough: RA 0h -> late Mar */
  var d=new Date(2026, mIdx, 15);
  return new Intl.DateTimeFormat(lang, {month:'long'}).format(d);
}
function buildBodyDetail(body, b, now){
  var tbl=el('table','fact-table');
  var bp=bodyPosCache[b.id];
  if(bp){ factRow(tbl, t('magnitude'), bp.mag.toFixed(1)); factRow(tbl, t('distance'), b.id==='moon'? Math.round(bp.dist*149597870.7)+' '+t('km') : bp.dist.toFixed(2)+' '+t('au')); }
  if(b.data.radiusKm) factRow(tbl, t('radius'), b.data.radiusKm.toLocaleString()+' '+t('km'));
  if(b.data.distAU) factRow(tbl, t('distSun'), b.data.distAU+' '+t('au'));
  if(b.data.periodDays) factRow(tbl, t('periodDays'), b.data.periodDays+' '+t('days'));
  if(b.data.moons!=null) factRow(tbl, t('moons'), ''+b.data.moons);
  if(b.id==='moon' && bp){ factRow(tbl, t('illum'), Math.round((bp.illum||0)*100)+'%'); }
  body.appendChild(heroWith3D(plateBody(b.id), L(b.names), tbl, {kind:'body', id:b.id}));
  body.appendChild(tonightBlock(function(d){
    if(b.id==='moon'){ var mm=A.moonRaDec(d); var tp=A.moonTopo(mm, d, OBS.lat, OBS.lon); return tp; }
    return A.planetRaDec(b.id, d);
  }, b.id==='sun'? -0.833 : 0));
  body.appendChild(sec('fact', L(b.fact)));
  body.appendChild(sec('astroView', L(b.view)));
}
function buildDSODetail(body, d, now){
  var tbl=el('table','fact-table');
  factRow(tbl, t('typeLabel'), L(TYPE_NAMES[DSO_TYPES[d.type]]));
  factRow(tbl, t('magnitude'), ''+d.mag);
  factRow(tbl, t('distance'), d.distLy.toLocaleString()+' '+t('lightYears'));
  var cc=constMap[d.con];
  if(cc) factRow(tbl, t('inConst'), L(cc.names));
  body.appendChild(heroWith3D(plateDSO(d), L(d.names), tbl, {kind:'dso', id:d.id}, 'schema'));
  var pp=A.precess(d.ra/15, d.dec, now);
  body.appendChild(tonightBlock(fixedRaDec(pp.ra, pp.dec), 0));
  body.appendChild(sec('fact', L(d.note)));
  body.appendChild(sec('astroView', L(d.view)));
  var row=[];
  if(cc){
    var chip=el('button','action-btn secondary', L(cc.names));
    chip.addEventListener('click', function(){ openDetail({kind:'const', id:d.con}); });
    row.push(chip);
  }
  if(row.length) body.appendChild(actionRow(row));
}
function satPasses(id, now){
  var rec=satRecs[id]; if(!rec || !window.satellite) return [];
  var start=new Date(now.getTime()-30*60000);
  var end=new Date(now.getTime()+24*3600*1000);
  var passes=[], cur=null;
  var step=20000;
  for(var tm=start.getTime(); tm<=end.getTime(); tm+=step){
    var d=new Date(tm);
    var pv=satellite.propagate(rec, d); if(!pv || !pv.position) continue;
    var gmst=satellite.gstime(d);
    var look=satellite.ecfToLookAngles(
      {latitude:OBS.lat*Math.PI/180, longitude:OBS.lon*Math.PI/180, height:0},
      satellite.eciToEcf(pv.position, gmst));
    var alt=look.elevation*180/Math.PI, az=look.azimuth*180/Math.PI;
    if(alt>0){
      if(!cur) cur={start:d, maxAlt:alt, maxAz:az, maxTime:d, azStart:az};
      if(alt>cur.maxAlt){ cur.maxAlt=alt; cur.maxAz=az; cur.maxTime=d; }
      cur.end=d; cur.azEnd=az;
    } else if(cur){ passes.push(cur); cur=null; }
  }
  if(cur) passes.push(cur);
  /* keep passes that reach >10 deg and occur in darkness with the satellite sunlit */
  return passes.filter(function(p){
    if(p.maxAlt<10) return false;
    var sp=A.sunRaDec(p.maxTime); var saa=A.altAz(sp.ra, sp.dec, p.maxTime, OBS.lat, OBS.lon);
    if(saa.alt>-1) return false;
    var pv=satellite.propagate(rec, p.maxTime); if(!pv || !pv.position) return false;
    var sun=A.sunRaDec(p.maxTime);
    var sd=[Math.cos(sun.dec*Math.PI/180)*Math.cos(sun.ra*Math.PI/12), Math.cos(sun.dec*Math.PI/180)*Math.sin(sun.ra*Math.PI/12), Math.sin(sun.dec*Math.PI/180)];
    var pos=[pv.position.x, pv.position.y, pv.position.z];
    var pl=Math.hypot(pos[0],pos[1],pos[2]);
    var dot=(pos[0]*sd[0]+pos[1]*sd[1]+pos[2]*sd[2]);
    var thresh=-Math.sqrt(Math.max(0, pl*pl-6371*6371));
    return dot>thresh;
  }).slice(0,6);
}
function buildSatDetail(body, s, now){
  var tbl=el('table','fact-table');
  factRow(tbl, t('typeLabel'), L(TYPE_NAMES[s.kind]));
  if(s.id==='jwst'){
    factRow(tbl, t('distance'), '1,500,000 '+t('km')+' (L2)');
  } else if(s.data.altKm) factRow(tbl, t('orbitAlt'), '~'+s.data.altKm+' '+t('km'));
  if(s.data.periodMin) factRow(tbl, t('orbitPeriod'), s.data.periodMin+' '+t('minutes'));
  if(s.data.launched) factRow(tbl, t('launched'), s.data.launched);
  var sp=satPosCache[s.id];
  if(sp && s.id!=='jwst') factRow(tbl, t('altitude'), sp.alt.toFixed(1)+'° · '+(sp.alt>0? t('alwaysUp'): t('belowNow')));
  var note2=(s.id==='css'||s.id==='starlink')? 'schema':'';
  body.appendChild(heroWith3D(plateSat(s.id), L(s.names), tbl, {kind:'sat', id:s.id}, note2));
  if(s.id==='jwst'){
    body.appendChild(sec('tonight', t('notInSky')));
  } else {
    var ps=el('section','detail-sec'); ps.appendChild(el('h3','',t('passesTitle')));
    var passes=satPasses(s.id, now);
    if(!passes.length) ps.appendChild(el('p','',t('noPass')));
    else {
      var ul=el('ul','pass-list');
      passes.forEach(function(p){
        var li=el('li','', timeFmt(p.start)+' → '+timeFmt(p.end)+' · '+
          fmt('passFromTo',{a:windName(p.azStart), b:windName(p.azEnd)})+' · '+
          t('maxAlt')+' '+Math.round(p.maxAlt)+'°');
        ul.appendChild(li);
      });
      ps.appendChild(ul);
    }
    var note=el('p','tle-note', tleState.live? t('tleLive') : fmt('tleBundled',{d:tleState.date}));
    ps.appendChild(note);
    body.appendChild(ps);
  }
  body.appendChild(sec('fact', L(s.fact)));
  body.appendChild(sec('spaceView', L(s.view)));
}

/* ---------- constellation content (merged at build) ---------- */
window.CONST_CONTENT=window.CONST_CONTENT||{};

/* ---------- boot ---------- */
applyI18n();
resizeCanvas();
computeSky(new Date());
computeSats(new Date());
renderWall();
fetchTLE();
requestAnimationFrame(drawSky);
setInterval(function(){ skyDirty=true; }, 30000);
setInterval(function(){
  var n=new Date();
  $('skyClock').textContent=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',weekday:'short',month:'short',day:'numeric'}).format(n);
}, 1000);
})();
