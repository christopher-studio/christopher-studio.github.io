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
      '.fsg-root, .fsg-root * { touch-action: none !important; }';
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

/* =====================================================================
   構造式3Dマップ (3D Structure Map) — お薬ガイド内のタブとして組み込み。
   データは一本化: 成分レコード・構造式SVG・薬学レンズは本体ガイドの
   グローバル (ING / XING / STRUCT / XSTRUCT / __LENS__ / FAMOUS) を
   そのまま読む。本ファイルが持つのは 3D ジオメトリ・星座レイアウト・
   生成2D・UI文言だけ。3D は three-r128.min.js + map3d-data.js を
   タブ初回入場時にだけ読み込む (boot スニペット側)。
   ===================================================================== */
(function(){
  "use strict";
  if (window.__MAP3D_APP__) return;
  var D = window.__MAP3D__;
  if (!D) return;

  /* ---------- guide-global helpers (本体の作法に倣う) ---------- */
  function glang(){ var l = window.LANG; return (typeof l === "string" && l) ? l : "ja"; }
  function LL(o){
    if (o == null) return "";
    if (typeof o === "string") return o;
    return o[glang()] || o.en || o.ja || "";
  }
  function LXS(s){ return (typeof window.XS === "function") ? window.XS(s) : s; }
  function LXSA(a){ return (typeof window.XSA === "function") ? window.XSA(a) : (Array.isArray(a) ? a : []); }
  function escH(s){
    if (typeof window.esc === "function") return window.esc(s);
    return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function gIngById(id){
    if (typeof window.ingById === "function") return window.ingById(id);
    var a = window.__ING__ || [];
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function gXById(id){
    if (typeof window.xById === "function") return window.xById(id);
    var a = window.XING || [];
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function gFmById(id){
    var a = window.FAMOUS || [];
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function gXName(x){
    if (typeof window.xName === "function") return window.xName(x);
    return glang() === "ja" ? x.ja : x.en;
  }

  /* ---------- i18n (全10言語・名称は集約) ---------- */
  var I18N = D.i18n;
  function t(k){
    var o = I18N.UI[k];
    if (!o) return k;
    return o[glang()] || o.en || o.ja || k;
  }
  function tt(k, vars){
    var o = I18N.TMPL[k];
    var s = o ? (o[glang()] || o.en || o.ja || "") : "";
    Object.keys(vars || {}).forEach(function(v){ s = s.split("{" + v + "}").join(String(vars[v])); });
    return s;
  }
  function shelfName(sh){
    if (!sh) return "";
    if (sh.fm) {
      var cats = window.FAMOUSCATS || {};
      return cats[sh.cat] ? LL(cats[sh.cat]) : sh.cat;
    }
    return LL(sh.name);
  }
  function shelfView(sh){
    if (!sh) return "";
    if (sh.fm) return t("fmShelfView");
    return LL(sh.view);
  }
  function clusterLabel(clId){
    var L = D.layout.clusters;
    for (var i = 0; i < L.length; i++) if (L[i].id === clId) return L[i].label ? LL(L[i].label) : "";
    return "";
  }
  function reasonText(jaKey){
    var o = I18N.REASONS[jaKey];
    return o ? (o[glang()] || o.en || o.ja) : jaKey;
  }

  /* ---------- catalogue: geometry (this lane) + records (the guide) ---------- */
  var ELEM = {
    H:  { c: 0xf4f5f6, r: 0.30 }, C:  { c: 0x22262d, r: 0.42 }, N:  { c: 0x1f56d8, r: 0.42 },
    O:  { c: 0xe01e1e, r: 0.42 }, S:  { c: 0xf2b705, r: 0.55 }, Cl: { c: 0x1faa3c, r: 0.55 },
    F:  { c: 0x9fd44a, r: 0.38 }, P:  { c: 0x8e44ad, r: 0.55 }, Br: { c: 0x8f2d1e, r: 0.58 },
    I:  { c: 0x940094, r: 0.62 }, Na: { c: 0xab5cf2, r: 0.60 }, K:  { c: 0x8f4bd7, r: 0.68 },
    Ca: { c: 0x909090, r: 0.60 }, Mg: { c: 0x8aff00, r: 0.55 }, Zn: { c: 0x7d80b0, r: 0.48 },
    Fe: { c: 0xe06633, r: 0.50 }, Se: { c: 0xffa100, r: 0.50 }, Si: { c: 0xf0c8a0, r: 0.50 },
    Al: { c: 0xbfa6a6, r: 0.50 }, Co: { c: 0xf090a0, r: 0.48 }, Bi: { c: 0x9e4fb5, r: 0.60 },
    B:  { c: 0xffb5b5, r: 0.40 }, Li: { c: 0xcc80ff, r: 0.45 }
  };
  function elemOf(e){
    var b = ELEM[e] || { c: 0xb060c0, r: 0.45 };
    var nm = I18N.ELEM[e];
    return { c: b.c, r: b.r, name: nm ? (nm[glang()] || nm.en || e) : e };
  }
  function cssColor(hex){ return "#" + ("000000" + hex.toString(16)).slice(-6); }
  function countFromFormula(f){
    if (!f) return 0;
    var total = 0, mm, re = /[A-Z][a-z]?([0-9]*)/g;
    while ((mm = re.exec(f)) !== null){ if (mm[0]) total += mm[1] ? parseInt(mm[1], 10) : 1; }
    return total;
  }

  var ITEMS = [];
  var ITEM_BY_KEY = {};
  function regItem(it){ ITEMS.push(it); ITEM_BY_KEY[it.key] = it; }
  Object.keys(D.mol).forEach(function(key){
    var e = D.mol[key];
    var src = e.reuse ? D.mol[e.reuse] : e;
    if (!src || !src.el) return;
    var atoms = src.el.map(function(el, i){
      return { e: el, x: src.p[i * 3], y: src.p[i * 3 + 1], z: src.p[i * 3 + 2] };
    });
    var bonds = [];
    for (var i = 0; i < src.b.length; i += 3) bonds.push([src.b[i], src.b[i + 1], src.b[i + 2]]);
    var fm = key.indexOf("fm:") === 0;
    regItem({ key: key, kind: fm ? "famous" : "ing", fid: fm ? key.slice(3) : null,
              cid: e.c, shelf: fm ? ("fm:" + e.cat) : src.s, tier: src.t,
              formula: src.f, atoms: atoms, bonds: bonds, n: atoms.length });
  });
  Object.keys(D.flat).forEach(function(key){
    var m = D.flat[key];
    regItem({ key: key, kind: "ing", fid: null, cid: m.c, shelf: m.s, tier: "2d",
              formula: m.f, atoms: null, bonds: null, n: countFromFormula(m.f) });
  });
  /* famous 2D-only (塩類: 3D生成が意味を持たないため2Dのみ) */
  (window.FAMOUS || []).forEach(function(r){
    if (D.mol["fm:" + r.id] || D.fmRest[r.id]) return;
    if (!r.svg) return;
    regItem({ key: "fm:" + r.id, kind: "famous", fid: r.id, cid: r.cid, shelf: "fm:" + r.cat,
              tier: "2d", formula: r.f, atoms: null, bonds: null, n: countFromFormula(r.f) });
  });
  var RESTITEMS = [];
  D.rest.forEach(function(r){
    var it = { key: r.k, kind: "ing", fid: null, cid: null, shelf: null, tier: "none",
               formula: null, reasonJa: r.rj, atoms: null, bonds: null, n: 0 };
    RESTITEMS.push(it); ITEM_BY_KEY[it.key] = it;
  });
  Object.keys(D.fmRest).forEach(function(fid){
    var r = gFmById(fid);
    var it = { key: "fm:" + fid, kind: "famous", fid: fid, cid: r ? r.cid : null, shelf: "fm:" + (r ? r.cat : ""),
               tier: "none", formula: r ? r.f : null, reasonJa: D.fmRest[fid], atoms: null, bonds: null,
               n: countFromFormula(r ? r.f : null) };
    RESTITEMS.push(it); ITEM_BY_KEY[it.key] = it;
  });

  var FM_CAT_ORDER = ["neuro", "vitamin", "body", "taste", "color", "plant", "daily", "drink", "additive", "toxin"];
  var SHELVES = I18N.SHELVES.map(function(s){ return { id: s.id, name: s.name, view: s.view, fm: false }; });
  FM_CAT_ORDER.forEach(function(cat){
    SHELVES.push({ id: "fm:" + cat, fm: true, cat: cat });
  });
  function itemsOfShelf(id){ return ITEMS.filter(function(it){ return it.shelf === id; }); }
  function shelfOf(item){
    for (var i = 0; i < SHELVES.length; i++) if (SHELVES[i].id === item.shelf) return SHELVES[i];
    return null;
  }

  function nameOf(item){
    if (item.kind === "famous"){
      var r = gFmById(item.fid);
      return r ? LL(r.name) : item.fid;
    }
    var g = gIngById(item.key);
    if (g) return LL(g.name);
    var x = gXById(item.key);
    if (x) return gXName(x);
    return item.key;
  }
  function formulaOf(item){
    if (item.formula) return item.formula;
    if (item.kind === "famous"){
      var r = gFmById(item.fid);
      if (r && r.f) return r.f;
    }
    if (!item.atoms) return "";
    var counts = {};
    item.atoms.forEach(function(a){ counts[a.e] = (counts[a.e] || 0) + 1; });
    var keys = Object.keys(counts), order = [];
    if (counts.C) order.push("C");
    if (counts.H) order.push("H");
    keys.filter(function(k){ return k !== "C" && k !== "H"; }).sort().forEach(function(k){ order.push(k); });
    return order.map(function(k){ return k + (counts[k] > 1 ? counts[k] : ""); }).join("");
  }
  function formulaHTML(f){ return String(f || "").replace(/([A-Za-z])([0-9]+)/g, "$1<sub>$2</sub>"); }
  function subText(item){
    var f = formulaOf(item);
    var base = (f ? formulaHTML(f) + " ・ " : "") + tt("atomsLabel", { n: item.n });
    if (item.tier === "gen") base += " ・ " + t("tierGen");
    if (item.tier === "2d") base += " ・ " + t("tier2d");
    return base;
  }

  /* 2D構造式の正本チェーン: 本体ガイド STRUCT/XSTRUCT → 有名成分レコード →
     同梱FLAT(ガイドに無い分) → 生成2D (RDKit, 実データSMILES由来) */
  function svg2dOf(item){
    if (item.kind === "ing"){
      var st = window.STRUCT || {};
      if (st[item.key] && st[item.key].svg) return st[item.key].svg;
      var xs = window.XSTRUCT || {};
      if (xs[item.key]) return xs[item.key];
      if (D.flat2[item.key]) return D.flat2[item.key].svg;
      if (D.gen2d[item.key]) return D.gen2d[item.key];
      return null;
    }
    var r = gFmById(item.fid);
    if (r && r.svg) return r.svg;
    return null;
  }
  function lensOf(item){
    if (item.kind !== "ing") return null;
    var L = window.__LENS__ || {};
    return L["i:" + item.key] || L["x:" + item.key] || null;
  }

  /* ---------- detail record adapter (本体レコードをそのまま読む) ---------- */
  function infoOf(item){
    if (item.kind === "famous"){
      var r = gFmById(item.fid);
      if (!r) return null;
      return { famous: true, name: LL(r.name), aka: "", term: "", mech: LL(r.role), what: LL(r.what),
               dose: "", onset: "", dur: "", side: [], avoid: [], rules: [], inter: "",
               notTreats: [], pop: "", long: "", src: "", brands: null, cls: null, avail: null,
               availNote: "", clsText: null };
    }
    var g = gIngById(item.key);
    if (g){
      return { famous: false, name: LL(g.name), aka: LL(g.aka), term: LL(g.term), mech: LL(g.mech),
               dose: LL(g.dose), onset: LL(g.onset), dur: LL(g.dur),
               side: LL(g.side) || [], avoid: LL(g.avoid) || [], notTreats: LL(g.notTreats) || [],
               rules: (g.rules || []).map(function(r){ return { lv: r.lv, text: LL(r) }; }),
               inter: "", pop: LL(g.pop), long: LL(g.long), src: LL(g.src),
               brands: g.brands || null, cls: g.cls || null, avail: g.avail || null,
               availNote: LL(g.availNote), clsText: null };
    }
    var x = gXById(item.key);
    if (x){
      var popParts = [];
      if (x.pop){
        ["pregnancy", "lactation", "child", "elderly"].forEach(function(k){
          if (x.pop[k]) popParts.push(LXS(x.pop[k]));
        });
      }
      var brands = null, clsText = null;
      if (x.av){
        brands = {}; clsText = {};
        ["JP", "CA"].forEach(function(cc){
          var a = x.av[cc];
          if (a){ clsText[cc] = LXS(a.s || ""); brands[cc] = a.p || []; }
        });
      }
      var srcs = (x.srcs || []).slice();
      if (x.ev) srcs.push(LXS(x.ev));
      return { famous: false, name: gXName(x), aka: LXSA(x.aka).join("、"), term: "",
               mech: LXS(x.mech), dose: LXS(x.dose), onset: LXS(x.onset || ""), dur: "",
               side: LXSA(x.side), avoid: LXSA(x.contra && x.contra.length ? x.contra : x.caut),
               notTreats: LXSA(x.ineff), rules: [], inter: LXS(x.inter || ""),
               pop: popParts.join("\n"), long: LXS(x.limit || ""), src: srcs.join(" / "),
               brands: brands, cls: null, avail: null, availNote: LXS(x.fnote || ""), clsText: clsText };
    }
    return null;
  }

  /* ---------- DOM ---------- */
  function $(id){ return document.getElementById(id); }
  var rootEl = $("view-map3d");
  var wallPanel = $("m3-panel-wall"), walkPanel = $("m3-panel-walk"), listPanel = $("m3-panel-list");
  var shelvesEl = $("m3-shelves"), legendEl = $("m3-legend");
  /* default mode is the map (the 3D space, sub "walk"): the tab opens
     straight onto the map, not the wall (user, 2026-12-22) */
  var state = { mode: "walk", sub: "walk", lastKey: null, booted: false };
  function viewActive(){ return !!(rootEl && rootEl.classList.contains("active")); }

  var PHI = (1 + Math.sqrt(5)) / 2;
  var GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  var WALL_DPR = Math.min(1.5, DPR);

  /* ================= 3D engine (Three.js r128, shared renderer) ================= */
  var GL = { ok: false, renderer: null, envTex: null, sphereGeo: null, cylGeo: null,
             sphereGeoLo: null, cylGeoLo: null, bumpTex: null, mode: null, stage: null, error: null };
  function makeEnvTexture(){
    var cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 512;
    var g = cv.getContext("2d");
    var grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#f8fafc"); grad.addColorStop(0.45, "#ffffff"); grad.addColorStop(1, "#c3ccd5");
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = "#aeb9c6"; g.fillRect(0, 400, 1024, 112);
    function softbox(x, y, w, h, a){
      var rg = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w * 0.62);
      rg.addColorStop(0, "rgba(255,255,255," + a + ")");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rg; g.fillRect(x - w * 0.2, y - h * 0.4, w * 1.4, h * 1.8);
      g.fillStyle = "rgba(255,255,255," + Math.min(1, a + 0.25) + ")";
      g.fillRect(x, y, w, h);
    }
    softbox(330, 26, 380, 120, 0.95);
    softbox(60, 90, 120, 220, 0.55);
    softbox(850, 80, 110, 240, 0.6);
    softbox(430, 330, 200, 60, 0.35);
    var tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    var pm = new THREE.PMREMGenerator(GL.renderer);
    pm.compileEquirectangularShader();
    var rt = pm.fromEquirectangular(tex);
    tex.dispose(); pm.dispose();
    return rt.texture;
  }
  /* Code-generated micro surface texture (standing 3D quality rule:
     textures are generated on canvas, never image files). A soft
     deterministic speckle field used as a bump map so atom/stick
     surfaces carry fine grain instead of reading perfectly flat. */
  function makeBumpTexture(){
    var cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    var g = cv.getContext("2d");
    g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
    var seed = 987654321;
    function rnd(){ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    for (var i = 0; i < 5200; i++){
      var x = rnd() * 256, y = rnd() * 256, r = 0.6 + rnd() * 2.2, v = 108 + Math.floor(rnd() * 40);
      var rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, "rgba(" + v + "," + v + "," + v + ",0.55)");
      rg.addColorStop(1, "rgba(128,128,128,0)");
      g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
  }
  function setGLError(stage, err){
    var msg = (err && err.message) ? err.message : String(err);
    GL.stage = stage; GL.error = msg;
    var reason = stage + ": " + msg;
    try { window.__GL_ERROR__ = reason; } catch (e) {}
    console.warn("[map3d] WebGL init failed at stage \"" + stage + "\": " + msg);
  }
  function clearGLError(){
    GL.stage = null; GL.error = null;
    try { delete window.__GL_ERROR__; } catch (e) { window.__GL_ERROR__ = undefined; }
  }
  function resetGL(){
    try { if (GL.envTex) GL.envTex.dispose(); } catch (e) {}
    try { if (GL.bumpTex) GL.bumpTex.dispose(); } catch (e) {}
    try { if (GL.sphereGeo) GL.sphereGeo.dispose(); } catch (e) {}
    try { if (GL.cylGeo) GL.cylGeo.dispose(); } catch (e) {}
    try { if (GL.sphereGeoLo) GL.sphereGeoLo.dispose(); } catch (e) {}
    try { if (GL.cylGeoLo) GL.cylGeoLo.dispose(); } catch (e) {}
    try { if (GL.renderer) GL.renderer.dispose(); } catch (e) {}
    GL.renderer = null; GL.envTex = null; GL.bumpTex = null; GL.sphereGeo = null; GL.cylGeo = null;
    GL.sphereGeoLo = null; GL.cylGeoLo = null; GL.mode = null;
  }
  function initGL(){
    if (GL.ok) return true;
    if (typeof THREE === "undefined"){
      setGLError("three-load", new Error("THREE is not defined"));
      return false;
    }
    var stage = "renderer";
    try {
      var cv = document.createElement("canvas");
      try {
        GL.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
        GL.mode = "full";
      } catch (e1) {
        try {
          GL.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
          GL.mode = "low-power";
        } catch (e2) {
          var m1 = (e1 && e1.message) ? e1.message : String(e1);
          var m2 = (e2 && e2.message) ? e2.message : String(e2);
          throw new Error("full config: " + m1 + " | low-power config: " + m2);
        }
      }
      cv.addEventListener("webglcontextlost", function(e){
        e.preventDefault();
        GL.ok = false; GL.lost = true;
        console.warn("[map3d] WebGL context lost — will restore on 'webglcontextrestored'");
      }, false);
      cv.addEventListener("webglcontextrestored", function(){
        GL.lost = false;
        resetGL();
        if (initGL()){
          document.querySelectorAll("[data-m3-gl-fallback]").forEach(function(f){ f.style.display = "none"; });
          nodes.forEach(function(n){ n.drawn = false; });
          if (typeof WK !== "undefined" && WK.invalidateViews) WK.invalidateViews();
          kick();
        }
      }, false);
      stage = "renderer-config";
      GL.renderer.outputEncoding = THREE.sRGBEncoding;
      GL.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      GL.renderer.toneMappingExposure = 1.02;
      GL.renderer.setClearColor(0x000000, 0);
      stage = "env-texture";
      GL.envTex = makeEnvTexture();
      GL.bumpTex = makeBumpTexture();
      stage = "geometry";
      GL.sphereGeo = new THREE.SphereGeometry(1, 48, 32);
      GL.cylGeo = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true);
      GL.sphereGeoLo = new THREE.SphereGeometry(1, 32, 24);
      GL.cylGeoLo = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true);
    } catch (e) {
      setGLError(stage, e);
      resetGL();
      GL.ok = false;
      return false;
    }
    GL.ok = true;
    clearGLError();
    return true;
  }
  function retryGL(){
    if (GL.ok) return true;
    if (!initGL()) return false;
    document.querySelectorAll("[data-m3-gl-fallback]").forEach(function(f){ f.style.display = "none"; });
    nodes.forEach(function(n){ n.drawn = false; });
    if (typeof WK !== "undefined" && WK.built && WK.invalidateViews) WK.invalidateViews();
    kick();
    return true;
  }
  function addLights(scene){
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd4dde6, 0.30));
    var key = new THREE.DirectionalLight(0xffffff, 1.00);
    key.position.set(4, 6, 6); scene.add(key);
    var fill = new THREE.DirectionalLight(0xeaf2ff, 0.28);
    fill.position.set(-6, 2, -2); scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.32);
    rim.position.set(-2, 4, -7); scene.add(rim);
  }
  function jacobiEigen(m){
    var a = [[m[0], m[1], m[2]], [m[1], m[3], m[4]], [m[2], m[4], m[5]]];
    var v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (var sweep = 0; sweep < 60; sweep++){
      var off = Math.sqrt(a[0][1] * a[0][1] + a[0][2] * a[0][2] + a[1][2] * a[1][2]);
      if (off < 1e-12) break;
      var pairs = [[0, 1], [0, 2], [1, 2]];
      for (var pi = 0; pi < 3; pi++){
        var p = pairs[pi][0], q = pairs[pi][1];
        if (Math.abs(a[p][q]) < 1e-14) continue;
        var tau = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        var tt2 = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
        var cs = 1 / Math.sqrt(1 + tt2 * tt2), sn = tt2 * cs;
        for (var k = 0; k < 3; k++){
          var akp = a[k][p], akq = a[k][q];
          a[k][p] = cs * akp - sn * akq;
          a[k][q] = sn * akp + cs * akq;
        }
        for (var k2 = 0; k2 < 3; k2++){
          var apk = a[p][k2], aqk = a[q][k2];
          a[p][k2] = cs * apk - sn * aqk;
          a[q][k2] = sn * apk + cs * aqk;
        }
        for (var k3 = 0; k3 < 3; k3++){
          var vkp = v[k3][p], vkq = v[k3][q];
          v[k3][p] = cs * vkp - sn * vkq;
          v[k3][q] = sn * vkp + cs * vkq;
        }
      }
    }
    return { values: [a[0][0], a[1][1], a[2][2]], vectors: v };
  }
  /* Local molecule geometry shared by buildView and the overview LOD:
     centroid -> PCA axes -> unit-radius normalisation. The math is the
     original buildView computation, extracted unchanged. */
  function molLocal(item){
    if (item.__loc) return item.__loc;
    var atoms = item.atoms;
    var cx = 0, cy = 0, cz = 0, i;
    for (i = 0; i < atoms.length; i++){ cx += atoms[i].x; cy += atoms[i].y; cz += atoms[i].z; }
    cx /= atoms.length; cy /= atoms.length; cz /= atoms.length;
    var pts = atoms.map(function(at){ return [at.x - cx, at.y - cy, at.z - cz]; });
    var heavy = [];
    for (i = 0; i < atoms.length; i++) if (atoms[i].e !== "H") heavy.push(i);
    if (heavy.length < 3) heavy = atoms.map(function(_, j){ return j; });
    var m = [0, 0, 0, 0, 0, 0];
    heavy.forEach(function(idx){
      var p = pts[idx];
      m[0] += p[0] * p[0]; m[1] += p[0] * p[1]; m[2] += p[0] * p[2];
      m[3] += p[1] * p[1]; m[4] += p[1] * p[2]; m[5] += p[2] * p[2];
    });
    var eig = jacobiEigen(m);
    var order = [0, 1, 2].sort(function(x, y){ return eig.values[y] - eig.values[x]; });
    function axis(col){ return [eig.vectors[0][col], eig.vectors[1][col], eig.vectors[2][col]]; }
    var ax = [axis(order[0]), axis(order[1]), axis(order[2])];
    [0, 1].forEach(function(k){
      var best = 0, bestAbs = -1;
      for (var j = 0; j < pts.length; j++){
        var d = pts[j][0] * ax[k][0] + pts[j][1] * ax[k][1] + pts[j][2] * ax[k][2];
        if (Math.abs(d) > bestAbs){ bestAbs = Math.abs(d); best = d; }
      }
      if (best < 0){ ax[k] = [-ax[k][0], -ax[k][1], -ax[k][2]]; }
    });
    ax[2] = [
      ax[0][1] * ax[1][2] - ax[0][2] * ax[1][1],
      ax[0][2] * ax[1][0] - ax[0][0] * ax[1][2],
      ax[0][0] * ax[1][1] - ax[0][1] * ax[1][0]
    ];
    var rp = pts.map(function(p){
      return [
        p[0] * ax[0][0] + p[1] * ax[0][1] + p[2] * ax[0][2],
        p[0] * ax[1][0] + p[1] * ax[1][1] + p[2] * ax[1][2],
        p[0] * ax[2][0] + p[1] * ax[2][1] + p[2] * ax[2][2]
      ];
    });
    var R = 0;
    for (i = 0; i < rp.length; i++){
      var rr = Math.sqrt(rp[i][0] * rp[i][0] + rp[i][1] * rp[i][1] + rp[i][2] * rp[i][2]) + elemOf(atoms[i].e).r;
      if (rr > R) R = rr;
    }
    var s = 1 / R;
    var P = rp.map(function(p){ return new THREE.Vector3(p[0] * s, p[1] * s, p[2] * s); });
    /* pure function of the item's atom data — cache it: the LOD build
       and every full view of the same molecule share one result
       instead of re-running the PCA/Jacobi solve per consumer */
    item.__loc = { P: P, s: s };
    return item.__loc;
  }
  function buildView(item, lo){
    var sphereGeo = lo ? GL.sphereGeoLo : GL.sphereGeo;
    var cylGeo = lo ? GL.cylGeoLo : GL.cylGeo;
    var atoms = item.atoms, bonds = item.bonds;
    var loc = molLocal(item);
    var P = loc.P, s = loc.s;
    var i, a;
    var mats = {};
    function matFor(e){
      if (mats[e]) return mats[e];
      var info = elemOf(e);
      var gloss = new THREE.Color(info.c);
      gloss.convertSRGBToLinear();
      var lum = 0.2126 * gloss.r + 0.7152 * gloss.g + 0.0722 * gloss.b;
      var matte = gloss.clone().lerp(new THREE.Color(lum, lum, lum), 0.72).lerp(new THREE.Color(0xdfe4e9).convertSRGBToLinear(), 0.10);
      var mat = new THREE.MeshPhysicalMaterial({
        color: matte.clone(), roughness: 0.82, metalness: 0.0,
        clearcoat: 0, clearcoatRoughness: 0.35, envMapIntensity: 0.30,
        bumpMap: GL.bumpTex || null, bumpScale: 0.012,
        toneMapped: false
      });
      mats[e] = { mat: mat, gloss: gloss, matte: matte };
      return mats[e];
    }
    var stickMat = new THREE.MeshStandardMaterial({
      color: 0xb9c0c8, metalness: 0.65, roughness: 0.52, envMapIntensity: 0.6,
      bumpMap: GL.bumpTex || null, bumpScale: 0.008
    });
    stickMat.color.convertSRGBToLinear();
    var group = new THREE.Group();
    for (i = 0; i < atoms.length; i++){
      a = atoms[i];
      var mesh = new THREE.Mesh(sphereGeo, matFor(a.e).mat);
      mesh.position.copy(P[i]);
      var rad = elemOf(a.e).r * s;
      mesh.scale.set(rad, rad, rad);
      group.add(mesh);
    }
    var UP = new THREE.Vector3(0, 1, 0);
    bonds.forEach(function(b){
      var pa = P[b[0]], pb = P[b[1]], ord = b[2] || 1;
      var dir = new THREE.Vector3().subVectors(pb, pa);
      var len = dir.length(); dir.normalize();
      var perp = new THREE.Vector3().crossVectors(dir, Math.abs(dir.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)).normalize();
      var offs = ord === 2 ? [-0.13 * s, 0.13 * s] : [0];
      var brad = (ord === 2 ? 0.09 : 0.13) * s;
      offs.forEach(function(off){
        var cyl = new THREE.Mesh(cylGeo, stickMat);
        var mid = new THREE.Vector3().addVectors(pa, pb).multiplyScalar(0.5).addScaledVector(perp, off);
        cyl.position.copy(mid);
        cyl.scale.set(brad, len, brad);
        cyl.quaternion.setFromUnitVectors(UP, dir);
        group.add(cyl);
      });
    });
    group.rotation.set(-0.32, 0.62, 0.05);
    var scene = new THREE.Scene();
    if (GL.envTex) scene.environment = GL.envTex;
    addLights(scene);
    scene.add(group);
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    return { scene: scene, camera: camera, group: group, mats: mats, stickMat: stickMat, dev: -1 };
  }
  function setDev(view, dev){
    if (Math.abs(view.dev - dev) < 0.004 && view.dev >= 0) return;
    view.dev = dev;
    Object.keys(view.mats).forEach(function(e){
      var rec = view.mats[e];
      rec.mat.color.copy(rec.matte).lerp(rec.gloss, dev);
      rec.mat.roughness = 0.82 - 0.48 * dev;
      rec.mat.clearcoat = 0.45 * dev;
      rec.mat.clearcoatRoughness = 0.35 - 0.10 * dev;
      rec.mat.envMapIntensity = 0.30 + 0.50 * dev;
    });
    view.stickMat.roughness = 0.52 - 0.26 * dev;
    view.stickMat.metalness = 0.65 + 0.30 * dev;
    view.stickMat.envMapIntensity = 0.25 + 0.35 * dev;
  }
  function fitCamera(view, aspect){
    var t2 = Math.tan(THREE.MathUtils.degToRad(view.camera.fov / 2));
    var dist = (view.pad || 1.12) / (t2 * Math.min(1, aspect));
    view.camera.aspect = aspect;
    view.camera.position.set(0, 0, dist);
    view.camera.lookAt(0, 0, 0);
    view.camera.updateProjectionMatrix();
    return dist;
  }
  function drawView(canvas, view, dev, dpr){
    if (!GL.ok) return false;
    var useDpr = dpr || DPR;
    var w = Math.max(2, Math.round(canvas.clientWidth * useDpr));
    var h = Math.max(2, Math.round(canvas.clientHeight * useDpr));
    if (!w || !h || canvas.clientWidth === 0) return false;
    if (canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h; }
    setDev(view, dev);
    fitCamera(view, w / h);
    GL.renderer.setSize(w, h, false);
    GL.renderer.render(view.scene, view.camera);
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(GL.renderer.domElement, 0, 0, w, h);
    return true;
  }

  /* ---------- breathing engine ---------- */
  var rafId = null;
  var FRAME = 0;
  var BREATH_W = Math.PI * 2 / 5.2;
  function breathe(view, now, phase, spin){
    var th = now / 1000 * BREATH_W + phase;
    view.group.scale.setScalar(1 + 0.028 * Math.sin(th));
    view.group.position.y = 0.05 * Math.sin(th - 1.1);
    if (spin) view.group.rotation.y += spin;
  }
  function tick(){
    var alive = false;
    FRAME++;
    var now = performance.now();
    if (!viewActive()){
      if (typeof detailState !== "undefined" && detailState && detailState.open) closeDetail();
      rafId = null;
      return;
    }
    var dOpen = (typeof detailState !== "undefined" && !!detailState && detailState.open);
    if (state.mode === "wall" && !dOpen){
      var drawFrame = REDUCED || (FRAME % 2 === 0);
      for (var i = 0; i < nodes.length; i++){
        var n = nodes[i];
        if (!n.visible) continue;
        if (n.is2D){
          if (!REDUCED){
            if (drawFrame && n.flatEl){
              var th2 = now / 1000 * BREATH_W + n.phase;
              n.flatEl.style.transform = "scale(" + (1 + 0.028 * Math.sin(th2)).toFixed(4) + ") translateY(" + (2.4 * Math.sin(th2 - 1.1)).toFixed(2) + "px)";
            }
            alive = true;
          }
          continue;
        }
        if (!GL.ok) continue;
        if (!n.view){ n.view = buildView(n.item, true); n.view.pad = 1.0; setDev(n.view, 1); }
        if (REDUCED){
          if (!n.drawn){ if (drawView(n.canvas, n.view, 1, WALL_DPR)) n.drawn = true; }
        } else {
          if (drawFrame){
            breathe(n.view, now, n.phase, 0.0032);
            drawView(n.canvas, n.view, 1, WALL_DPR);
          }
          alive = true;
        }
      }
    }
    if (typeof WK !== "undefined" && WK.built && state.mode === "walk") alive = true;
    if (dOpen) alive = true;
    rafId = alive ? requestAnimationFrame(tick) : null;
  }
  function kick(){ if (typeof WK !== "undefined") WK.ovStatic = false; if (!rafId) rafId = requestAnimationFrame(tick); }

  /* ---------- audio (focus blip, from the prototype) ---------- */
  var actx = null;
  function audio(){
    if (!actx){
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
    }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  function blip(freqA, freqB){
    var ac = audio(); if (!ac) return;
    var now = ac.currentTime;
    [0, 0.07].forEach(function(off, i){
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(i ? freqB : freqA, now + off);
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.exponentialRampToValueAtTime(0.08, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.16);
      o.connect(g); g.connect(ac.destination);
      o.start(now + off); o.stop(now + off + 0.2);
    });
  }

  /* ---------- wall ---------- */
  var nodes = [];
  var fields = [];
  var wallIO = null;
  function buildLegend(){
    legendEl.innerHTML = "";
    var title = document.createElement("span");
    title.className = "m3-lg-title";
    title.textContent = t("legendTitle");
    legendEl.appendChild(title);
    var seen = {};
    ITEMS.forEach(function(it){ if (it.atoms) it.atoms.forEach(function(a){ seen[a.e] = true; }); });
    ["C", "H", "O", "N", "S", "Cl"].forEach(function(e){
      if (!seen[e]) return;
      var info = elemOf(e);
      var item = document.createElement("span");
      item.className = "m3-lg-item";
      var dot = document.createElement("span");
      dot.className = "m3-dot"; dot.style.background = cssColor(info.c);
      var lab = document.createElement("span");
      lab.setAttribute("data-m3-elem", e);
      lab.textContent = info.name;
      item.appendChild(dot); item.appendChild(lab);
      legendEl.appendChild(item);
    });
  }
  function buildWall(){
    shelvesEl.innerHTML = "";
    nodes = []; fields = [];
    var atomMin = Infinity, atomMax = 0;
    ITEMS.forEach(function(it){
      if (it.n < atomMin) atomMin = it.n;
      if (it.n > atomMax) atomMax = it.n;
    });
    SHELVES.forEach(function(shelf, si){
      var items = itemsOfShelf(shelf.id).slice().sort(function(a, b){ return a.n - b.n; });
      if (!items.length) return;
      var sec = document.createElement("section");
      sec.className = "m3-shelf";
      var band = document.createElement("div");
      band.className = "m3-shelf-band";
      var h = document.createElement("h2");
      h.className = "m3-shelf-name";
      h.setAttribute("data-m3-shelf-name", shelf.id);
      h.textContent = shelfName(shelf);
      var c = document.createElement("span");
      c.className = "m3-shelf-count";
      c.setAttribute("data-m3-shelf-count", shelf.id);
      c.textContent = items.length + tt("countSuffix", {});
      band.appendChild(h); band.appendChild(c);
      var view = document.createElement("p");
      view.className = "m3-shelf-view m3-serif";
      view.setAttribute("data-m3-shelf-view", shelf.id);
      view.textContent = shelfView(shelf);
      var rule = document.createElement("p");
      rule.className = "m3-shelf-rule";
      rule.textContent = t("shelfRule");
      var field = document.createElement("div");
      field.className = "m3-field";
      var frec = { el: field, shelfIdx: si, nodes: [] };
      items.forEach(function(item){
        var node = document.createElement("div");
        node.className = "m3-node";
        node.setAttribute("role", "button");
        node.setAttribute("tabindex", "0");
        node.setAttribute("data-m3-key", item.key);
        var stage = document.createElement("div");
        stage.className = "m3-node-stage";
        var sh = document.createElement("div");
        sh.className = "m3-floor-shadow"; sh.setAttribute("aria-hidden", "true");
        stage.appendChild(sh);
        var cv = null, flatEl = null;
        if (item.tier === "2d"){
          var wrap = document.createElement("div");
          wrap.className = "m3-flat-wrap";
          flatEl = document.createElement("div");
          flatEl.className = "m3-flat-breath";
          var svg = svg2dOf(item);
          if (svg) flatEl.innerHTML = svg;
          wrap.appendChild(flatEl);
          stage.appendChild(wrap);
          sh.style.display = "none";
        } else {
          cv = document.createElement("canvas");
          var fb = document.createElement("div");
          fb.className = "m3-gl-fallback"; fb.setAttribute("data-m3-gl-fallback", "1");
          fb.textContent = t("glFail");
          stage.appendChild(cv); stage.appendChild(fb);
        }
        var label = document.createElement("div");
        label.className = "m3-node-label";
        var nm = document.createElement("span");
        nm.className = "m3-node-name";
        nm.setAttribute("data-m3-item-name", item.key);
        nm.textContent = nameOf(item);
        var sub = document.createElement("span");
        sub.className = "m3-node-sub";
        sub.setAttribute("data-m3-item-sub", item.key);
        sub.innerHTML = subText(item);
        label.appendChild(nm); label.appendChild(sub);
        if (item.tier === "gen" || item.tier === "2d"){
          var chip = document.createElement("span");
          chip.className = "m3-node-tier";
          chip.setAttribute("data-m3-item-tier", item.key);
          chip.textContent = item.tier === "gen" ? t("tierGen") : t("tier2d");
          label.appendChild(chip);
        }
        node.appendChild(stage); node.appendChild(label);
        field.appendChild(node);
        var rec = {
          el: node, stage: stage, canvas: cv, flatEl: flatEl, item: item, view: null,
          is2D: item.tier === "2d", visible: false, drawn: false,
          phase: nodes.length * GOLDEN_ANGLE,
          sizeF: 0.8 + 0.45 * ((item.n - atomMin) / Math.max(1, atomMax - atomMin))
        };
        nodes.push(rec);
        frec.nodes.push(rec);
        node.addEventListener("click", function(){ openDetail(item); });
        node.addEventListener("keydown", function(ev){
          if (ev.key === "Enter" || ev.key === " "){ ev.preventDefault(); openDetail(item); }
        });
      });
      sec.appendChild(band); sec.appendChild(view); sec.appendChild(rule); sec.appendChild(field);
      shelvesEl.appendChild(sec);
      fields.push(frec);
    });
    var wc = $("m3-wall-count");
    if (wc) wc.textContent = ITEMS.length + tt("countSuffix", {});
    buildRest();
    fillStats();
    /* visibility tracking for draw-on-visible */
    var nodeByEl = new Map();
    nodes.forEach(function(n){ nodeByEl.set(n.el, n); });
    if ("IntersectionObserver" in window){
      /* rebuilds (language switches) must retire the previous observer:
         it kept watching detached nodes and accumulated per rebuild */
      if (wallIO){ wallIO.disconnect(); wallIO = null; }
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          var rec = nodeByEl.get(e.target);
          if (!rec) return;
          rec.visible = e.isIntersecting;
          if (e.isIntersecting) kick();
        });
      }, { threshold: 0.12 });
      nodes.forEach(function(n){ io.observe(n.el); });
      wallIO = io;
    } else {
      nodes.forEach(function(n){ n.visible = true; });
    }
  }
  function fillStats(){
    var el = $("m3-wall-stats");
    if (!el) return;
    var s = D.stats;
    el.textContent = tt("statsLine", { total: s.total, d3: s.d3, gen: s.gen, d2: s.d2, rest: s.rest });
  }
  function buildRest(){
    var old = $("m3-rest-sec");
    if (old) old.remove();
    if (!RESTITEMS.length) return;
    var sec = document.createElement("section");
    sec.className = "m3-shelf m3-rest-sec";
    sec.id = "m3-rest-sec";
    var band = document.createElement("div");
    band.className = "m3-shelf-band";
    var h = document.createElement("h2");
    h.className = "m3-shelf-name";
    h.textContent = t("restTitle");
    var c = document.createElement("span");
    c.className = "m3-shelf-count";
    c.textContent = RESTITEMS.length + tt("countSuffix", {});
    band.appendChild(h); band.appendChild(c);
    var intro = document.createElement("p");
    intro.className = "m3-shelf-view m3-serif";
    intro.textContent = t("restIntro");
    var groups = [], gmap = {};
    RESTITEMS.forEach(function(item){
      var full = reasonText(item.reasonJa);
      var cat = full.split(" — ")[0];
      if (!(cat in gmap)){ gmap[cat] = groups.length; groups.push({ label: cat, n: 0 }); }
      groups[gmap[cat]].n++;
    });
    groups.sort(function(a, b){ return b.n - a.n; });
    var bd = document.createElement("p");
    bd.className = "m3-rest-breakdown";
    bd.textContent = tt("restByReason", { n: RESTITEMS.length }) +
      groups.map(function(g){ return g.label + " " + g.n; }).join(" ／ ");
    var list = document.createElement("div");
    list.className = "m3-rest-list";
    RESTITEMS.forEach(function(item){
      var row = document.createElement("button");
      row.type = "button";
      row.className = "m3-rest-row";
      var nm = document.createElement("span");
      nm.className = "m3-rest-name";
      nm.textContent = nameOf(item);
      var rs = document.createElement("span");
      rs.className = "m3-rest-reason";
      rs.textContent = reasonText(item.reasonJa);
      row.appendChild(nm); row.appendChild(rs);
      row.addEventListener("click", function(){ openDetail(item); });
      list.appendChild(row);
    });
    sec.appendChild(band); sec.appendChild(intro); sec.appendChild(bd); sec.appendChild(list);
    shelvesEl.appendChild(sec);
  }
  function layoutFields(){
    if (state.mode !== "wall" || !viewActive()) return;
    fields.forEach(function(f){
      var W = f.el.clientWidth;
      if (!W) return;
      var maxCols = W < 560 ? 2 : (W < 1024 ? 3 : 5);
      var cols = Math.max(1, Math.min(maxCols, f.nodes.length));
      var cellW = W / cols;
      var cellH = Math.max(186, Math.min(300, cellW * 0.95));
      var rows = Math.ceil(f.nodes.length / cols);
      f.el.style.height = (rows * cellH + 26) + "px";
      f.el.style.backgroundSize = cellW + "px " + cellH + "px";
      f.nodes.forEach(function(rec, i){
        var col = i % cols, row = Math.floor(i / cols);
        var drift = ((row * (PHI - 1)) % 1 - 0.5) * cellW * 0.34;
        var cx = col * cellW + cellW / 2 + drift;
        cx = Math.max(cellW * 0.42, Math.min(W - cellW * 0.42, cx));
        var cy = row * cellH + cellH * 0.42 + Math.sin(i * GOLDEN_ANGLE) * cellH * 0.055;
        var size = Math.min(cellW * 0.94 * rec.sizeF, cellH * (W < 560 ? 0.64 : 0.74), 250);
        rec.stage.style.width = size + "px";
        rec.stage.style.height = size + "px";
        rec.el.style.left = cx + "px";
        rec.el.style.top = (cy - size / 2) + "px";
        rec.drawn = false;
      });
    });
  }
  var resizeT = null;
  window.addEventListener("resize", function(){
    if (!state.booted) return;
    if (resizeT) clearTimeout(resizeT);
    resizeT = setTimeout(function(){
      layoutFields();
      if (state.mode === "walk") WK.labelsDirty = true;
      kick();
    }, 120);
  });

  /* ---------- detail ---------- */
  var detailEl = $("m3-detail");
  var detailViewEl = $("m3-detail-view");
  var detailCanvas = $("m3-detail-canvas");
  var detailState = {
    open: false, item: null, view: null, q: null, dist: 3.6, baseDist: 3.6,
    interacted: false, pointers: {}, show2d: false
  };
  function detailSvg(item){ return svg2dOf(item); }
  function setDetailPane(){
    var item = detailState.item;
    if (!item) return;
    var is3D = item.tier === "3d" || item.tier === "gen";
    var svg = detailSvg(item);
    var show2d = detailState.show2d && !!svg;
    detailCanvas.style.display = (is3D && !show2d) ? "" : "none";
    $("m3-detail-shadow").style.display = (is3D && !show2d) ? "" : "none";
    $("m3-detail-hint").style.display = (is3D && !show2d) ? "" : "none";
    var flatEl = $("m3-detail-flat");
    var noneEl = $("m3-detail-none");
    if (show2d || item.tier === "2d"){
      flatEl.innerHTML = svg || "";
      flatEl.style.display = svg ? "flex" : "none";
      noneEl.style.display = "none";
    } else if (item.tier === "none"){
      flatEl.style.display = "none";
      noneEl.textContent = reasonText(item.reasonJa);
      noneEl.style.display = "flex";
    } else {
      flatEl.style.display = "none";
      noneEl.style.display = "none";
    }
    var fb = $("m3-detail-fallback");
    fb.textContent = t("glFail");
    fb.style.display = (is3D && !show2d && !GL.ok) ? "flex" : "none";
    /* 3D/2D toggle chips */
    var tog = $("m3-view-toggle");
    if (is3D && svg){
      tog.style.display = "";
      $("m3-chip-3d").setAttribute("aria-pressed", show2d ? "false" : "true");
      $("m3-chip-2d").setAttribute("aria-pressed", show2d ? "true" : "false");
      $("m3-chip-3d").textContent = t("model3d");
      $("m3-chip-2d").textContent = t("tier2d");
    } else {
      tog.style.display = "none";
    }
  }
  function openDetail(item){
    if (item.tier === "3d" || item.tier === "gen") retryGL();
    detailState.item = item;
    detailState.open = true;
    detailState.interacted = false;
    detailState.q = null;
    detailState.view = null;
    detailState.show2d = false;
    state.lastKey = item.key;
    fillDetail(item);
    setDetailPane();
    detailEl.classList.add("open");
    detailEl.querySelector(".m3-detail-card").scrollTop = 0;
    document.body.style.overflow = "hidden";
    var is3D = item.tier === "3d" || item.tier === "gen";
    if (is3D && GL.ok){
      detailState.view = buildView(item);
      setDev(detailState.view, 1);
      detailState.q = detailState.view.group.quaternion.clone();
      requestAnimationFrame(detailFrame);
    }
    kick();
  }
  function fillDetail(item){
    var info = infoOf(item);
    var shelf = shelfOf(item);
    $("m3-detail-shelf").textContent = item.tier === "none" ? t("restTitle") : (shelf ? shelfName(shelf) : "");
    $("m3-detail-name").textContent = info ? info.name : nameOf(item);
    $("m3-detail-formula").innerHTML = formulaHTML(formulaOf(item));
    $("m3-detail-aka").textContent = info ? (info.aka || "") : "";
    /* viewpoint lead: per-item view (space VIEWS, ja/en) → LENS etym → shelf view */
    var vtext = "";
    var lens = lensOf(item);
    if (lens) vtext = LL(lens.etym) || LL(lens.adme);
    if (!vtext && shelf) vtext = shelfView(shelf);
    if (item.kind === "famous" && info) vtext = info.what || vtext;
    $("m3-detail-text").textContent = vtext;
    document.querySelector("#m3-detail .m3-d-lead").style.display = vtext ? "" : "none";
    var src = $("m3-detail-src");
    if (item.tier === "gen") src.textContent = tt("srcGen", { cid: item.cid });
    else if (item.tier === "2d") src.textContent = tt("src2d", { cid: item.cid });
    else if (item.tier === "none") src.textContent = tt("srcNone", {});
    else src.textContent = tt("srcNote", { cid: item.cid });
    var recBtn = $("m3-detail-record");
    if (item.kind === "ing"){
      recBtn.style.display = "";
      recBtn.textContent = t("recordBtn");
    } else {
      recBtn.style.display = "none";
    }
    buildDetailInfo(item, info, lens);
  }
  function dSec(box, title, wide){
    var sec = document.createElement("section");
    sec.className = "m3-d-sec" + (wide ? " m3-d-wide" : "");
    var h = document.createElement("h4");
    h.className = "m3-d-sec-title"; h.textContent = title;
    sec.appendChild(h); box.appendChild(sec);
    return sec;
  }
  function dPara(sec, text, cls){
    if (!text) return;
    String(text).split("\n").forEach(function(part){
      if (!part) return;
      var p = document.createElement("p");
      p.className = "m3-d-p" + (cls ? " " + cls : "");
      p.textContent = part;
      sec.appendChild(p);
    });
  }
  function dList(sec, arr){
    if (!arr || !arr.length) return;
    var ul = document.createElement("ul");
    ul.className = "m3-d-list";
    arr.forEach(function(x){
      var li = document.createElement("li");
      li.textContent = x;
      ul.appendChild(li);
    });
    sec.appendChild(ul);
  }
  function buildDetailInfo(item, info, lens){
    var box = $("m3-detail-info");
    box.innerHTML = "";
    if (lens && (LL(lens.adme) || LL(lens.etym))){
      var lSec = dSec(box, t("lensT"), true);
      dPara(lSec, LL(lens.adme));
      dPara(lSec, LL(lens.etym), "m3-d-note");
    }
    if (!info) return;
    if (info.famous){
      var wSec = dSec(box, t("fmWhat"), true);
      dPara(wSec, info.what);
      var rSec0 = dSec(box, t("fmRole"), true);
      dPara(rSec0, info.mech);
      return;
    }
    var mechSec = dSec(box, t("mechT"), true);
    if (info.term) dPara(mechSec, info.term, "m3-d-term");
    dPara(mechSec, info.mech);
    var doseSec = dSec(box, t("doseT"), true);
    dPara(doseSec, info.dose);
    var stats = document.createElement("div");
    stats.className = "m3-d-stats";
    [["onsetT", info.onset], ["durT", info.dur]].forEach(function(pair){
      if (!pair[1]) return;
      var cell = document.createElement("div");
      var k = document.createElement("p"); k.className = "m3-d-stat-k"; k.textContent = t(pair[0]);
      var val = document.createElement("p"); val.className = "m3-d-stat-v"; val.textContent = pair[1];
      cell.appendChild(k); cell.appendChild(val);
      stats.appendChild(cell);
    });
    if (stats.children.length) doseSec.appendChild(stats);
    var avSec = dSec(box, t("availT"), true);
    [["JP", "countryJP"], ["CA", "countryCA"]].forEach(function(pair){
      var cc = pair[0];
      var row = document.createElement("div");
      row.className = "m3-d-clsrow";
      var cn = document.createElement("span"); cn.className = "m3-d-clsc"; cn.textContent = t(pair[1]);
      var cv = document.createElement("span"); cv.className = "m3-d-clsv";
      var code = info.cls ? info.cls[cc] : null;
      var label = "";
      var CL = I18N.CLS[cc] || {};
      if (code && CL[code]) label = LL(CL[code]);
      if (!label && info.clsText && info.clsText[cc]) label = info.clsText[cc];
      if (!label && info.avail && info.avail[cc] === "none") label = t("clsNone");
      cv.textContent = label;
      row.appendChild(cn); row.appendChild(cv);
      avSec.appendChild(row);
      var brands = (info.brands && info.brands[cc]) || [];
      if (brands.length){
        var bp = document.createElement("p");
        bp.className = "m3-d-brands";
        var bk = document.createElement("span"); bk.className = "m3-d-brands-k"; bk.textContent = t(pair[1]);
        bp.appendChild(bk);
        bp.appendChild(document.createTextNode(brands.join(" ／ ")));
        avSec.appendChild(bp);
      }
    });
    if (info.availNote) dPara(avSec, info.availNote, "m3-d-note");
    dPara(avSec, t("clsNote"), "m3-d-note");
    dList(dSec(box, t("sideT"), false), info.side);
    dList(dSec(box, t("avoidT"), false), info.avoid);
    if ((info.rules && info.rules.length) || info.inter){
      var rSec = dSec(box, t("rulesT"), true);
      (info.rules || []).forEach(function(r){
        var row = document.createElement("div");
        row.className = "m3-d-rule";
        var chip = document.createElement("span");
        chip.className = "m3-d-lv " + (r.lv === "ng" ? "ng" : "warn");
        chip.textContent = r.lv === "ng" ? t("lvNg") : t("lvWarn");
        var p = document.createElement("p");
        p.textContent = r.text;
        row.appendChild(chip); row.appendChild(p);
        rSec.appendChild(row);
      });
      if (info.inter) dPara(rSec, info.inter);
    }
    dList(dSec(box, t("notTreatsT"), false), info.notTreats);
    var popSec = dSec(box, t("popT"), false);
    dPara(popSec, info.pop);
    var longSec = dSec(box, t("longT"), false);
    dPara(longSec, info.long);
    var srcSec = dSec(box, t("srcT"), true);
    dPara(srcSec, info.src, "m3-d-note");
  }
  function closeDetail(){
    if (!detailState.open) return;
    detailState.open = false;
    detailEl.classList.remove("open");
    document.body.style.overflow = "";
  }
  $("m3-detail-close").addEventListener("click", closeDetail);
  detailEl.addEventListener("click", function(ev){ if (ev.target === detailEl) closeDetail(); });
  document.addEventListener("keydown", function(ev){
    if (ev.key === "Escape" && detailState.open) closeDetail();
  });
  $("m3-chip-3d").addEventListener("click", function(){ detailState.show2d = false; setDetailPane(); kick(); });
  $("m3-chip-2d").addEventListener("click", function(){ detailState.show2d = true; setDetailPane(); });
  $("m3-detail-record").addEventListener("click", function(){
    var item = detailState.item;
    if (!item || item.kind !== "ing") return;
    var id = item.key;
    closeDetail();
    if (typeof window.openDetail === "function") window.openDetail(id);
  });
  function detailFrame(now){
    if (!detailState.open || !GL.ok || !detailState.view) return;
    if (detailState.show2d){ requestAnimationFrame(detailFrame); return; }
    var view = detailState.view;
    if (!detailState.interacted && !REDUCED){
      var dq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.0035);
      view.group.quaternion.premultiply(dq);
      var th = (now || 0) / 1000 * BREATH_W;
      view.group.scale.setScalar(1 + 0.02 * Math.sin(th));
      view.group.position.y = 0.04 * Math.sin(th - 1.1);
    }
    var w = Math.max(2, Math.round(detailCanvas.clientWidth * DPR));
    var h = Math.max(2, Math.round(detailCanvas.clientHeight * DPR));
    if (detailCanvas.width !== w || detailCanvas.height !== h){ detailCanvas.width = w; detailCanvas.height = h; }
    var t2 = Math.tan(THREE.MathUtils.degToRad(view.camera.fov / 2));
    detailState.baseDist = 1.12 / (t2 * Math.min(1, w / h));
    view.camera.aspect = w / h;
    view.camera.position.set(0, 0, detailState.baseDist * detailState.dist / 3.6);
    view.camera.lookAt(0, 0, 0);
    view.camera.updateProjectionMatrix();
    GL.renderer.setSize(w, h, false);
    GL.renderer.render(view.scene, view.camera);
    var ctx = detailCanvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(GL.renderer.domElement, 0, 0, w, h);
    requestAnimationFrame(detailFrame);
  }
  /* drag = rotate only; no wheel/pinch zoom — scrolling over the figure
     scrolls the sheet itself (standing rule, all of STUDIO) */
  detailViewEl.addEventListener("pointerdown", function(ev){
    if (Object.keys(detailState.pointers).length) return;
    detailState.pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    detailState.interacted = true;
    detailViewEl.classList.add("dragging");
    try { detailViewEl.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  detailViewEl.addEventListener("pointermove", function(ev){
    var rec = detailState.pointers[ev.pointerId];
    if (!rec || !detailState.view) return;
    var dx = ev.clientX - rec.x, dy = ev.clientY - rec.y;
    rec.x = ev.clientX; rec.y = ev.clientY;
    var qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.008);
    var qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.008);
    detailState.view.group.quaternion.premultiply(qy).premultiply(qx);
  });
  function detailPointerEnd(ev){
    delete detailState.pointers[ev.pointerId];
    if (!Object.keys(detailState.pointers).length) detailViewEl.classList.remove("dragging");
  }
  detailViewEl.addEventListener("pointerup", detailPointerEnd);
  detailViewEl.addEventListener("pointercancel", detailPointerEnd);

  /* ---------- constellation walk (structure-similarity layout) ---------- */
  var vp = $("m3-walk-viewport");
  var walkCanvas = $("m3-walk-canvas");
  var progressEl = $("m3-walk-progress");
  var hintEl = $("m3-walk-hint");
  var capEl = $("m3-walk-caption");
  var capStop = $("m3-cap-stop"), capName = $("m3-cap-name"), capSub = $("m3-cap-sub"), capView = $("m3-cap-view");
  var WK = {
    built: false, items: [], pos: [], clusterOf: [], idxOf: {},
    scene: null, camera: null, views: {},
    cur: 0, target: 0, focus: -1, lastBlip: 0, dragging: false, interacted: false,
    /* overview (全体図): the same 3D scene with the camera pulled back.
       zoom 0 = walk, 1 = overview; LOD = instanced ball-and-stick for
       every molecule, full views only near the focus. */
    zoom: 0, zoomTarget: 0, ovC: null, ovR: 60, ovClean: false, ovClassOn: false, ovStatic: false, zoomT: 0,
    lodBuilt: false, lodBuilding: false, lodChunks: null, lodItems: [], lodHidden: {}, labelsDirty: true, labelSig: "",
    /* free camera (user orbit / pan / dolly) + camera flights + selection.
       camMode: "rail" (walk path) | "ov" (overview framing) | "free".
       WK.fly is a camera tween between modes; WK.zoom is derived from
       the camera distance outside rail mode (see walkFrameInner). */
    camMode: "rail", free: null, freeT: 0, fly: null, sel: -1, cardOn: false, lookCur: null, hl: null,
    lodMeshes: null, lodByUuid: null, frameErr: 0, _labZoom: -1, _labAt: 0
  };
  var WK_NEAR = 6;
  var WK_DIST = 4.7;
  var WK_SCALE = 0.55;
  function wkDir(k){
    var a = k * 0.35;
    return new THREE.Vector3(0.55 * Math.sin(a), 0.30 * Math.sin(a * 0.83 + 1.3), 1).normalize();
  }
  function buildWalk(){
    if (WK.built) return;
    WK.built = true;
    var L = D.layout;
    L.seq.forEach(function(key){
      var it = ITEM_BY_KEY[key];
      var nd = L.nodes[key];
      if (!it || !nd) return;
      WK.idxOf[key] = WK.items.length;
      WK.items.push(it);
      WK.pos.push(new THREE.Vector3(nd.x * WK_SCALE, nd.y * WK_SCALE, nd.z * WK_SCALE));
      WK.clusterOf.push(nd.cl);
    });
    if (typeof THREE === "undefined" || !WK.items.length) return;
    var scene = new THREE.Scene();
    addLights(scene);
    WK.scene = scene;
    WK.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 3000);
    WK.lookCur = WK.pos.length ? WK.pos[0].clone() : new THREE.Vector3();
    /* selection ring removed 2026-12-22 (user: the ring is not wanted).
       Selection itself (WK.sel, the name/formula card, the camera flight
       and the stage-2 detail) is unchanged — only the ring sprite that
       used to circle the selected molecule is gone, in both the walk
       view and the overview (they shared the one sprite). */
    /* overview framing: centroid + bounding radius of the layout
       (positions themselves are the existing layout data, unchanged) */
    var cen = new THREE.Vector3();
    WK.pos.forEach(function(v){ cen.add(v); });
    cen.multiplyScalar(1 / WK.pos.length);
    var bR = 0;
    WK.pos.forEach(function(v){ var d = v.distanceTo(cen); if (d > bR) bR = d; });
    WK.ovC = cen; WK.ovR = bR + 1.6;
    var i, p, q;
    var dotCv = document.createElement("canvas");
    dotCv.width = dotCv.height = 64;
    var dg = dotCv.getContext("2d");
    var drg = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
    drg.addColorStop(0, "rgba(255,255,255,1)");
    drg.addColorStop(0.35, "rgba(255,255,255,.95)");
    drg.addColorStop(1, "rgba(255,255,255,0)");
    dg.fillStyle = drg; dg.fillRect(0, 0, 64, 64);
    var dotTex = new THREE.CanvasTexture(dotCv);
    /* constellation lines: structural relations from the layout data —
       Tanimoto >= 0.40 pairs and same-Murcko-scaffold pairs */
    var lp = [], lg2 = [];
    L.edges.forEach(function(e){
      var a = WK.idxOf[e[0]], b = WK.idxOf[e[1]];
      if (a == null || b == null) return;
      var arr = e[3] === "scaffold" ? lg2 : lp;
      p = WK.pos[a]; q = WK.pos[b];
      arr.push(p.x, p.y, p.z, q.x, q.y, q.z);
    });
    function addLines(arr, color, opacity){
      if (!arr.length) return;
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(arr), 3));
      scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({
        color: color, transparent: true, opacity: opacity
      })));
    }
    addLines(lp, 0x8fb7d9, 0.45);
    addLines(lg2, 0xd9b96a, 0.5);
    var seed = 1234567;
    function rnd(){ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    var midZ = WK.pos[Math.floor(WK.pos.length / 2)].z;
    [900, 260].forEach(function(count, li){
      var arr = new Float32Array(count * 3);
      for (i = 0; i < count; i++){
        var th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
        var r = 420 + rnd() * 380;
        arr[i * 3]     = Math.sin(ph) * Math.cos(th) * r;
        arr[i * 3 + 1] = Math.cos(ph) * r * 0.7;
        arr[i * 3 + 2] = midZ + Math.sin(ph) * Math.sin(th) * r;
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
      scene.add(new THREE.Points(g, new THREE.PointsMaterial({
        color: li ? 0xdfeaff : 0xaec6e8, size: li ? 2.4 : 1.5, sizeAttenuation: false, map: dotTex,
        transparent: true, opacity: li ? 0.9 : 0.65,
        blending: THREE.AdditiveBlending, depthWrite: false
      })));
    });
    buildLOD();
  }
  /* ---------- overview LOD: every molecule as real ball-and-stick ----------
     One InstancedMesh per element (atoms) + one for bonds. Instance
     transforms reuse molLocal() and the same base orientation as
     buildView, so a molecule looks identical in LOD and in a full view.
     Far LOD uses low-segment geometry and MeshStandardMaterial (no
     clearcoat) — at overview distance the molecule's ball-and-stick
     shape stays readable; it never degenerates into points/symbols. */
  var LOD_ZERO = null;
  function lodSetItem(k, visible){
    var rec = WK.lodItems[k];
    if (!rec) return;
    if (visible === !WK.lodHidden[k]) return;
    WK.lodHidden[k] = !visible;
    var m = new THREE.Matrix4(), touched = {};
    rec.atoms.forEach(function(a){
      if (visible){
        m.copy(rec.base).multiply(a.local);
      } else m.copy(LOD_ZERO);
      a.mesh.setMatrixAt(a.idx, m);
      touched[a.mesh.uuid] = a.mesh;
    });
    rec.bonds.forEach(function(b){
      if (visible){
        m.copy(rec.base).multiply(b.local);
      } else m.copy(LOD_ZERO);
      b.mesh.setMatrixAt(b.idx, m);
      touched[b.mesh.uuid] = b.mesh;
    });
    Object.keys(touched).forEach(function(u){ touched[u].instanceMatrix.needsUpdate = true; });
  }
  function lodSyncWindow(){
    if (!WK.lodChunks) return;
    var want = {};
    Object.keys(WK.views).forEach(function(k){ want[k] = true; });
    /* distance culling while walking: LOD molecules far from the focus
       are subpixel in the 38° walk view, so they rest (zero-scaled).
       The radius grows with zoom and is unbounded at overview, where
       every molecule must be present. */
    var fc = WK.pos[Math.max(0, Math.min(WK.items.length - 1, Math.round(WK.cur)))];
    var zr = WK.zoom >= 0.55 ? 1e9 : 24 + smoother(Math.max(0, Math.min(1, WK.zoom / 0.55))) * 80;
    WK.items.forEach(function(_, k){
      var shouldHide = !!want[k] || (fc && WK.pos[k].distanceTo(fc) > zr);
      if (shouldHide === !!WK.lodHidden[k]) return;
      lodSetItem(k, !shouldHide);
    });
    /* chunk gate (perf, 2026-12-24): a chunk whose molecules are all
       LOD-hidden is skipped wholesale by updateLodVis — its instances
       then cost no vertex processing at all, unlike zero-scaling
       them inside one always-drawn mesh */
    if (WK.lodChunks.length){
      for (var ci = 0; ci < WK.lodChunks.length; ci++) WK.lodChunks[ci].anyVis = false;
      WK.items.forEach(function(_, k){
        if (WK.lodHidden[k]) return;
        var ch = WK.lodChunks[Math.floor(k / LOD_CHUNK)];
        if (ch) ch.anyVis = true;
      });
    }
  }
  var _frustum = null, _pm4 = null, _iv4 = null;
  function updateLodVis(){
    if (!WK.lodChunks || !WK.lodChunks.length || !WK.camera) return;
    if (!_frustum){ _frustum = new THREE.Frustum(); _pm4 = new THREE.Matrix4(); _iv4 = new THREE.Matrix4(); }
    WK.camera.updateMatrixWorld();
    _iv4.copy(WK.camera.matrixWorld).invert();
    _pm4.multiplyMatrices(WK.camera.projectionMatrix, _iv4);
    _frustum.setFromProjectionMatrix(_pm4);
    for (var i = 0; i < WK.lodChunks.length; i++){
      var ch = WK.lodChunks[i];
      var vis = ch.anyVis && _frustum.intersectsSphere(ch.sphere);
      for (var j = 0; j < ch.meshes.length; j++) ch.meshes[j].visible = vis;
    }
  }
  /* LOD construction, restructured for responsiveness (perf fix,
     2026-12-24). Two changes, neither touches geometry, materials,
     instance transforms or the layout:
     (1) Time-sliced build: molecules are processed LOD_CHUNK at a
     time and the builder yields to the event loop between slices,
     so opening the map no longer parks the main thread on ~36k
     matrix compositions in one synchronous block. Chunks appear
     progressively; the near full views are built independently by
     ensureWalkViews and are on screen from the first frame.
     (2) Chunked meshes: instances live in per-chunk InstancedMeshes
     (one per element per chunk + one bond mesh per chunk) instead
     of one mesh per element for the whole sky. A chunk that is
     fully LOD-hidden or outside the camera frustum is skipped via
     mesh.visible (updateLodVis) and costs zero vertex processing;
     zero-scaling its instances inside an always-drawn mesh (the old
     arrangement) still processed every vertex of all 36,096
     instances on every frame. */
  var LOD_CHUNK = 6;
  function lodAtomMat(e){
    var col = new THREE.Color(elemOf(e).c);
    col.convertSRGBToLinear();
    return new THREE.MeshStandardMaterial({
      color: col, roughness: 0.34, metalness: 0.05, envMapIntensity: 0.85, bumpMap: (typeof GL !== "undefined" && GL.bumpTex) || null, bumpScale: 0.01, toneMapped: false
    });
  }
  function buildLOD(){
    if (WK.lodBuilt || WK.lodBuilding || !WK.scene) return;
    WK.lodBuilding = true;
    LOD_ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
    var RB = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.32, 0.62, 0.05));
    var UP = new THREE.Vector3(0, 1, 0);
    var sphereGeo = new THREE.SphereGeometry(1, 18, 13);
    var cylGeo = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true);
    var atomMats = {};
    var stickMat = new THREE.MeshStandardMaterial({
      color: 0xb9c0c8, metalness: 0.9, roughness: 0.3, envMapIntensity: 0.6,
      bumpMap: (typeof GL !== "undefined" && GL.bumpTex) || null, bumpScale: 0.008
    });
    stickMat.color.convertSRGBToLinear();
    WK.lodChunks = [];
    WK.lodAtoms = 0; WK.lodBonds = 0;
    var st = { k: 0, perEl: {}, bonds: [], mols: [] };
    function finishChunk(){
      if (!st.mols.length) return;
      var m4 = new THREE.Matrix4(), sc = new THREE.Vector3();
      var cen = new THREE.Vector3();
      st.mols.forEach(function(k){ cen.add(WK.pos[k]); });
      cen.multiplyScalar(1 / st.mols.length);
      var rad = 0;
      st.mols.forEach(function(k){ var d = WK.pos[k].distanceTo(cen); if (d > rad) rad = d; });
      var chunk = { meshes: [], sphere: new THREE.Sphere(cen, rad + 1.3), anyVis: true };
      Object.keys(st.perEl).forEach(function(e){
        var list = st.perEl[e];
        var mat = atomMats[e] || (atomMats[e] = lodAtomMat(e));
        var mesh = new THREE.InstancedMesh(sphereGeo, mat, list.length);
        mesh.frustumCulled = false; /* culling is per chunk, via visible (updateLodVis) */
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        list.forEach(function(en, idx){
          m4.makeTranslation(en.off.x, en.off.y, en.off.z);
          sc.set(en.rad, en.rad, en.rad);
          m4.scale(sc);
          en.rec.atoms.push({ mesh: mesh, idx: idx, local: m4.clone() });
          mesh.setMatrixAt(idx, (WK.views[en.k] || WK.lodHidden[en.k]) ? LOD_ZERO : en.rec.base.clone().multiply(m4));
        });
        mesh.instanceMatrix.needsUpdate = true;
        WK.scene.add(mesh);
        chunk.meshes.push(mesh);
        var aRec = { mesh: mesh, itemOf: list.map(function(en){ return en.k; }) };
        (WK.lodMeshes || (WK.lodMeshes = [])).push(aRec);
        (WK.lodByUuid || (WK.lodByUuid = {}))[mesh.uuid] = aRec;
        WK.lodAtoms += list.length;
      });
      if (st.bonds.length){
        var bmesh = new THREE.InstancedMesh(cylGeo, stickMat, st.bonds.length);
        bmesh.frustumCulled = false;
        bmesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        st.bonds.forEach(function(en, idx){
          m4.compose(en.mid, en.q, sc.set(en.rad, en.len, en.rad));
          en.rec.bonds.push({ mesh: bmesh, idx: idx, local: m4.clone() });
          bmesh.setMatrixAt(idx, (WK.views[en.k] || WK.lodHidden[en.k]) ? LOD_ZERO : en.rec.base.clone().multiply(m4));
        });
        bmesh.instanceMatrix.needsUpdate = true;
        WK.scene.add(bmesh);
        chunk.meshes.push(bmesh);
        var bRec = { mesh: bmesh, itemOf: st.bonds.map(function(en){ return en.k; }) };
        (WK.lodMeshes || (WK.lodMeshes = [])).push(bRec);
        (WK.lodByUuid || (WK.lodByUuid = {}))[bmesh.uuid] = bRec;
        WK.lodBonds += st.bonds.length;
      }
      WK.lodChunks.push(chunk);
      st.perEl = {}; st.bonds = []; st.mols = [];
      lodSyncWindow();
    }
    function step(){
      var t0 = performance.now();
      while (st.k < WK.items.length){
        var k = st.k, item = WK.items[k];
        var rec = { base: new THREE.Matrix4().makeTranslation(WK.pos[k].x, WK.pos[k].y, WK.pos[k].z).multiply(RB), atoms: [], bonds: [] };
        WK.lodItems[k] = rec;
        st.mols.push(k);
        if (item.atoms){
          var loc = molLocal(item), P = loc.P, s = loc.s;
          item.atoms.forEach(function(a, i){
            var arr = st.perEl[a.e] || (st.perEl[a.e] = []);
            arr.push({ rec: rec, k: k, off: P[i], rad: elemOf(a.e).r * s });
          });
          item.bonds.forEach(function(b){
            var pa = P[b[0]], pb = P[b[1]], ord = b[2] || 1;
            var dir = new THREE.Vector3().subVectors(pb, pa);
            var len = dir.length(); dir.normalize();
            var perp = new THREE.Vector3().crossVectors(dir, Math.abs(dir.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)).normalize();
            var offs = ord === 2 ? [-0.13 * s, 0.13 * s] : [0];
            var brad = (ord === 2 ? 0.09 : 0.13) * s;
            var q = new THREE.Quaternion().setFromUnitVectors(UP, dir);
            offs.forEach(function(off){
              var mid = new THREE.Vector3().addVectors(pa, pb).multiplyScalar(0.5).addScaledVector(perp, off);
              st.bonds.push({ rec: rec, k: k, mid: mid, q: q, len: len, rad: brad });
            });
          });
        }
        st.k++;
        if (st.mols.length >= LOD_CHUNK) finishChunk();
        if (st.k < WK.items.length && performance.now() - t0 > 10){
          setTimeout(step, 0);
          return;
        }
      }
      finishChunk();
      WK.lodBuilding = false;
      WK.lodBuilt = true;
      buildOvAnchors();
      lodSyncWindow();
      kick();
    }
    step();
  }
  function disposeWalkView(k){
    var v = WK.views[k];
    if (!v) return;
    if (WK.scene) WK.scene.remove(v.group);
    Object.keys(v.mats).forEach(function(e){ v.mats[e].mat.dispose(); });
    if (v.stickMat) v.stickMat.dispose();
    delete WK.views[k];
  }
  WK.invalidateViews = function(){
    Object.keys(WK.views).forEach(function(k){ disposeWalkView(k); });
  };
  function ensureWalkViews(){
    if (!GL.ok || !WK.scene) return;
    if (WK.scene.environment !== GL.envTex && GL.envTex) WK.scene.environment = GL.envTex;
    var c = Math.round(WK.cur);
    var lo = Math.max(0, c - WK_NEAR), hi = Math.min(WK.items.length - 1, c + WK_NEAR);
    Object.keys(WK.views).forEach(function(k){
      if (+k < lo || +k > hi) disposeWalkView(k);
    });
    for (var k = lo; k <= hi; k++){
      if (WK.views[k]) continue;
      var v = buildView(WK.items[k], true);
      setDev(v, 1);
      v.group.position.copy(WK.pos[k]);
      WK.scene.add(v.group);
      v.group.userData.m3idx = k;
      WK.views[k] = v;
    }
    var winKey = lo + ":" + hi;
    if (WK.winKey !== winKey){
      WK.winKey = winKey;
      /* molecules with a full view hide their LOD instances; all
         others stay visible as instanced ball-and-stick */
      lodSyncWindow();
    }
  }
  function smoother(x){ return x * x * x * (x * (x * 6 - 15) + 10); }
  var _lk = null, _dv = null;
  var _wp = null, _op = null, _lt = null, _lt2 = null, _pr = null, _pu = null;
  var OV_DIR = new THREE.Vector3(0.38, 0.30, 1).normalize();
  function walkFrameInner(now){
    if (state.mode !== "walk" || !WK.built) return;
    if (detailState.open) return;
    var N = WK.items.length;
    if (!N) return;
    if (WK.camMode === "rail"){
      WK.cur += (WK.target - WK.cur) * (REDUCED ? 1 : 0.16);
      if (Math.abs(WK.target - WK.cur) < 0.0005) WK.cur = WK.target;
    }
    var c = WK.cur;
    /* Camera modes: "rail" (the walk path) and "free" (the user's
       own orbit / pan / dolly). One continuous space (user,
       2026-12-22): pulling back in free camera IS the overview —
       WK.fly tweens the camera between modes, and outside rail mode
       WK.zoom is DERIVED from the camera's distance to the layout
       centre, so the LOD window, label fade and DPR cap all follow
       the actual camera wherever the user takes it. */
    if (WK.fly){ stepFly(now); WK.zoom = derivedZoom(); }
    else if (WK.camMode === "free"){ stepFree(now); WK.zoom = derivedZoom(); }
    else { WK.zoom = 0; WK.zoomTarget = 0; }
    WK.zoomT = now;
    var ovOn = WK.zoom > 0.45;
    if (ovOn !== WK.ovClassOn){
      WK.ovClassOn = ovOn;
      vp.classList.toggle("ov", ovOn);
    }
    if (GL.ok && WK.scene){
      if (WK.scene.environment !== GL.envTex && GL.envTex) WK.scene.environment = GL.envTex;
      if (WK.zoom < 0.55){
        WK.ovClean = false;
        ensureWalkViews();
        /* as the camera pulls back the LOD culling radius must grow —
           re-sync in coarse zoom bands (a few times per transition) */
        var band = Math.floor(WK.zoom / 0.09);
        if (band !== WK.lodBand){ WK.lodBand = band; lodSyncWindow(); }
      } else if (!WK.ovClean){
        /* far out: full views retire, every molecule is LOD */
        WK.ovClean = true;
        Object.keys(WK.views).forEach(function(k){ disposeWalkView(k); });
        WK.winKey = null;
        lodSyncWindow();
      }
      Object.keys(WK.views).forEach(function(k){
        var v = WK.views[k], idx = +k;
        var th = now / 1000 * BREATH_W + idx * GOLDEN_ANGLE;
        var w = Math.exp(-((c - idx) * (c - idx)) / 0.22);
        var bs = REDUCED ? 1 : (1 + 0.028 * Math.sin(th));
        v.group.scale.setScalar(bs * (1 + 0.38 * w));
        v.group.position.set(WK.pos[idx].x,
          WK.pos[idx].y + (REDUCED ? 0 : 0.05 * Math.sin(th - 1.1)), WK.pos[idx].z);
        if (!REDUCED) v.group.rotation.y += 0.0022;
      });
      var k0 = Math.max(0, Math.min(N - 1, Math.floor(c)));
      var k1 = Math.min(N - 1, k0 + 1);
      var fr = smoother(Math.max(0, Math.min(1, c - k0)));
      if (!_lk){ _lk = new THREE.Vector3(); _dv = new THREE.Vector3(); }
      _lk.copy(WK.pos[k0]).lerp(WK.pos[k1], fr);
      _dv.copy(wkDir(k0)).lerp(wkDir(k1), fr).normalize();
      /* far out, cap the render scale: at overview distance the LOD
         molecules are a few px across, so DPR 1.0 loses nothing and
         cuts fill cost; near views keep the full WALL_DPR */
      var dprNow = WK.zoom > 0.9 ? Math.min(1, WALL_DPR) : WALL_DPR;
      var wpx = Math.max(2, Math.round(walkCanvas.clientWidth * dprNow));
      var hpx = Math.max(2, Math.round(walkCanvas.clientHeight * dprNow));
      if (walkCanvas.clientWidth > 0 && walkCanvas.clientHeight > 0){
        var sizeChanged = walkCanvas.width !== wpx || walkCanvas.height !== hpx;
        if (sizeChanged){ walkCanvas.width = wpx; walkCanvas.height = hpx; }
        WK.camera.aspect = wpx / hpx;
        if (!WK.fly && WK.camMode !== "free"){
          var wf = Math.exp(-Math.pow(c - Math.round(c), 2) / 0.22);
          var dist = WK_DIST / Math.min(1, wpx / hpx) * (1 - 0.13 * wf);
          /* the focus molecule is boosted to 1.38x (plus breathing
             bob), and at the old closest distance it overflowed the
             38° frame and clipped in landscape / fullscreen
             (user report, 2026-12-23). Never come closer than the
             distance at which the whole boosted molecule fits the
             frame's limiting dimension. */
          var tFit = Math.tan(THREE.MathUtils.degToRad(WK.camera.fov / 2));
          var needD = ((1.028 * (1 + 0.38 * wf)) + 0.05) * 1.04 / (tFit * Math.min(1, wpx / hpx));
          if (dist < needD) dist = needD;
          if (!_wp){ _wp = new THREE.Vector3(); _op = new THREE.Vector3(); _lt = new THREE.Vector3(); }
          _wp.copy(_lk).addScaledVector(_dv, dist);
          /* overview camera: pull straight back until the whole
             constellation (bounding sphere) fits the frame */
          var t2 = Math.tan(THREE.MathUtils.degToRad(WK.camera.fov / 2));
          var ovD = WK.ovR / (t2 * Math.min(1, wpx / hpx)) * 1.05;
          _op.copy(WK.ovC).addScaledVector(OV_DIR, ovD);
          var zz = smoother(Math.max(0, Math.min(1, WK.zoom)));
          WK.camera.position.copy(_wp).lerp(_op, zz);
          _lt.copy(_lk).lerp(WK.ovC, zz);
          WK.camera.lookAt(_lt);
          if (WK.lookCur) WK.lookCur.copy(_lt);
        }
        WK.camera.updateProjectionMatrix();
        /* settled overview = a static scene (LOD instances do not
           breathe/rotate, camera parked): skip the GL redraw until the
           next interaction (kick clears ovStatic) or a size change */
        var settledOv = (WK.camMode === "free" && !WK.dragging && !WK.fly && WK.zoom > 0.55 && freeCalm());
        if (!(settledOv && WK.ovStatic && !sizeChanged)){
          updateLodVis();
          GL.renderer.setSize(wpx, hpx, false);
          GL.renderer.render(WK.scene, WK.camera);
          var ctx = walkCanvas.getContext("2d");
          ctx.clearRect(0, 0, wpx, hpx);
          ctx.drawImage(GL.renderer.domElement, 0, 0, wpx, hpx);
          WK.ovStatic = settledOv;
        }
        updateOvLabels();
      }
    }
    progressEl.style.width = (N > 1 ? (c / (N - 1)) * 100 : 100).toFixed(1) + "%";
    var fi = Math.max(0, Math.min(N - 1, Math.round(c)));
    if (fi !== WK.focus){
      WK.focus = fi;
      updateFocusLabel();
      if (WK.camMode === "rail" && now - WK.lastBlip > 110){ WK.lastBlip = now; blip(392, 587); }
    }
  }
  /* Defence: a frame error must never leave the canvas gone or the
     UI stuck mid-transition. Errors are logged; repeated errors fall
     back to the plain rail walk state (canvas untouched). */
  function walkFrame(now){
    try { walkFrameInner(now); }
    catch (e) {
      console.warn("[map3d] walk frame error (recovered)", e);
      WK.frameErr = (WK.frameErr || 0) + 1;
      if (WK.frameErr >= 2){
        WK.frameErr = 0;
        WK.fly = null;
        WK.camMode = "rail";
        WK.zoom = 0; WK.zoomTarget = 0;
        kick();
      }
    }
  }
  function derivedZoom(){
    if (!WK.camera || !WK.ovC) return WK.zoom;
    var t2 = Math.tan(THREE.MathUtils.degToRad(WK.camera.fov / 2));
    var ovD = WK.ovR / (t2 * Math.min(1, WK.camera.aspect || 1)) * 1.05;
    var d = WK.camera.position.distanceTo(WK.ovC);
    return Math.max(0, Math.min(1, (d - 6.5) / Math.max(1, ovD - 6.5)));
  }
  function railCamFor(idx){
    var aspect = (walkCanvas.clientHeight > 0) ? walkCanvas.clientWidth / walkCanvas.clientHeight : 1;
    var dist = WK_DIST / Math.min(1, aspect) * (1 - 0.13);
    /* same focus-fit floor as walkFrameInner (2026-12-23 clipping):
       a flight must not end closer than the fit distance either */
    var tFit = Math.tan(THREE.MathUtils.degToRad((WK.camera ? WK.camera.fov : 38) / 2));
    var needD = ((1.028 * 1.38) + 0.05) * 1.04 / (tFit * Math.min(1, aspect));
    if (dist < needD) dist = needD;
    var look = WK.pos[idx].clone();
    return { pos: look.clone().addScaledVector(wkDir(idx), dist), look: look };
  }
  /* Overview framing (user, 2026-12-27): the map opens on the whole
     constellation, not on a close-up of one molecule. The framing is
     the pulled-back end point walkFrameInner already computes —
     centre + OV_DIR at the distance where the layout's bounding
     sphere fits the frame's limiting dimension. */
  function overviewCamFor(){
    var aspect = (walkCanvas.clientHeight > 0) ? walkCanvas.clientWidth / walkCanvas.clientHeight : 1;
    var t2 = Math.tan(THREE.MathUtils.degToRad((WK.camera ? WK.camera.fov : 38) / 2));
    var ovD = WK.ovR / (t2 * Math.min(1, aspect)) * 1.05;
    return { pos: WK.ovC.clone().addScaledVector(OV_DIR, ovD), look: WK.ovC.clone(), dist: ovD };
  }
  /* Park the camera at the overview framing and hand control to the
     free camera centred on the layout, so pinch / orbit / dolly from
     the opening view behave exactly like a free camera the user
     pulled back by hand (derivedZoom reads ~1, LOD shows every
     molecule, cluster labels fade in). */
  function parkOverview(){
    var oc = overviewCamFor();
    WK.free = {
      tgt: WK.ovC.clone(), rad: oc.dist,
      th: Math.atan2(OV_DIR.x, OV_DIR.z),
      ph: Math.acos(Math.max(-1, Math.min(1, OV_DIR.y))),
      vth: 0, vph: 0, vrad: 0, panv: new THREE.Vector3()
    };
    WK.freeT = 0;
    WK.camMode = "free";
    WK.fly = null;
    WK.camera.position.copy(oc.pos);
    WK.camera.lookAt(oc.look);
    if (WK.lookCur) WK.lookCur.copy(oc.look);
    WK.labelsDirty = true;
  }
  function nearestItem(p){
    var best = -1, bd = Infinity;
    for (var k = 0; k < WK.items.length; k++){
      var d = WK.pos[k].distanceToSquared(p);
      if (d < bd){ bd = d; best = k; }
    }
    return best;
  }
  /* ---------- free camera: orbit / pan / dolly with inertia ---------- */
  function enterFree(srcTag){
    if (WK.camMode === "free" || !WK.camera) return;
    WK.freeSrc = srcTag || "?";
    var tgt = WK.lookCur ? WK.lookCur.clone()
      : (WK.pos[Math.max(0, WK.focus)] || WK.ovC || new THREE.Vector3()).clone();
    var off = WK.camera.position.clone().sub(tgt);
    var rad = Math.max(1.7, off.length());
    WK.free = {
      tgt: tgt, rad: rad,
      th: Math.atan2(off.x, off.z),
      ph: Math.acos(Math.max(-1, Math.min(1, off.y / rad))),
      vth: 0, vph: 0, vrad: 0, panv: new THREE.Vector3()
    };
    WK.fly = null;
    WK.camMode = "free";
    WK.freeT = 0;
  }
  function clampFree(){
    var F = WK.free; if (!F) return;
    /* ph is deliberately NOT clamped (user, 2026-12-24): the free orbit
       rolls continuously over the top and underneath, so a vertical drag
       never dead-stops at the poles. sin/cos keep the position
       continuous for any ph. */
    F.rad = Math.max(1.7, Math.min(Math.max(120, WK.ovR * 9), F.rad));
    var m = WK.ovR + 26;
    F.tgt.x = Math.max(WK.ovC.x - m, Math.min(WK.ovC.x + m, F.tgt.x));
    F.tgt.y = Math.max(WK.ovC.y - m, Math.min(WK.ovC.y + m, F.tgt.y));
    F.tgt.z = Math.max(WK.ovC.z - m, Math.min(WK.ovC.z + m, F.tgt.z));
  }
  function freeCalm(){
    var F = WK.free; if (!F) return true;
    return Math.abs(F.vth) < 0.02 && Math.abs(F.vph) < 0.02 && Math.abs(F.vrad) < 0.02 && F.panv.lengthSq() < 0.004;
  }
  function stepFree(now){
    var F = WK.free; if (!F || !WK.camera) return;
    var dt = WK.freeT ? Math.min(0.05, (now - WK.freeT) / 1000) : 0.016;
    WK.freeT = now;
    if (!WK.dragging){
      var damp = Math.exp(-dt * 3.2);
      F.vth *= damp; F.vph *= damp; F.vrad *= damp; F.panv.multiplyScalar(damp);
      F.th += F.vth * dt;
      F.ph += F.vph * dt;
      F.rad *= Math.exp(F.vrad * dt);
      F.tgt.addScaledVector(F.panv, dt);
    }
    clampFree();
    var sp = Math.sin(F.ph);
    WK.camera.position.set(
      F.tgt.x + F.rad * sp * Math.sin(F.th),
      F.tgt.y + F.rad * Math.cos(F.ph),
      F.tgt.z + F.rad * sp * Math.cos(F.th));
    WK.camera.lookAt(F.tgt);
    if (WK.lookCur) WK.lookCur.copy(F.tgt);
    var ni = nearestItem(F.tgt);
    if (ni >= 0 && ni !== WK.target){ WK.target = ni; WK.cur = ni; }
  }
  /* ---------- camera flights (mode transitions + stage-1 approach) ---------- */
  function flyTo(toPos, toLook, dur, onDone){
    if (!WK.camera){ if (onDone) onDone(); return; }
    WK.fly = {
      t0: performance.now(), dur: Math.max(200, dur || 1100),
      fp: WK.camera.position.clone(), tp: toPos.clone(),
      fl: WK.lookCur ? WK.lookCur.clone() : toLook.clone(), tl: toLook.clone(),
      onDone: onDone || null
    };
    kick();
  }
  function stepFly(now){
    var F = WK.fly; if (!F) return;
    var p = Math.max(0, Math.min(1, (now - F.t0) / F.dur));
    var e = smoother(p);
    WK.camera.position.lerpVectors(F.fp, F.tp, e);
    if (!_lt2) _lt2 = new THREE.Vector3();
    _lt2.lerpVectors(F.fl, F.tl, e);
    WK.camera.lookAt(_lt2);
    if (WK.lookCur) WK.lookCur.copy(_lt2);
    if (p >= 1){ WK.fly = null; if (F.onDone) F.onDone(); }
  }
  function updateFocusLabel(){
    var k = WK.focus;
    if (k < 0 || k >= WK.items.length) return;
    var item = WK.items[k];
    var cl = clusterLabel(WK.clusterOf[k]);
    var shelf = shelfOf(item);
    capStop.textContent = tt("stopOf", { cluster: cl || (shelf ? shelfName(shelf) : ""), i: k + 1, n: WK.items.length });
    capName.textContent = nameOf(item);
    capSub.innerHTML = formulaHTML(formulaOf(item)) + " ・ " + tt("atomsLabel", { n: item.n }) +
      (item.tier === "gen" ? '<span class="m3-cap-tier">' + t("tierGen") + "</span>" : "");
    var lens = lensOf(item);
    var vtext = lens ? (LL(lens.etym) || LL(lens.adme)) : (shelf ? shelfView(shelf) : "");
    if (item.kind === "famous"){
      var r = gFmById(item.fid);
      if (r) vtext = LL(r.role) || vtext;
    }
    capView.textContent = vtext;
    capEl.style.opacity = WK.cardOn ? "1" : "0";
    state.lastKey = item.key;
  }
  function startWalk(){
    retryGL();
    buildWalk();
    var startIdx = 0;
    if (state.lastKey && WK.idxOf[state.lastKey] != null) startIdx = WK.idxOf[state.lastKey];
    WK.cur = startIdx; WK.target = startIdx;
    WK.focus = WK.items.length ? startIdx : -1;
    WK.fly = null;
    /* open on the whole map (user, 2026-12-27): the first thing seen
       is the full constellation framed to fit, with today's
       ingredient marked in place (see layoutOvLabels). The close-up
       walk view is reached from here — a tap flies to its molecule.
       An explicit focus request (focusItem) still flies in after
       this, via selectItem. Without GL there is no camera to park;
       the rail state stays as the no-GL fallback. */
    if (WK.camera && WK.items.length) parkOverview();
    else { WK.camMode = "rail"; WK.zoom = 0; WK.zoomTarget = 0; }
    /* no selection and no card on open (user, 2026-12-22): the card
       appears only when a model is tapped */
    WK.sel = -1;
    WK.cardOn = false;
    updateFocusLabel();
    if (!WK.interacted) hintEl.classList.remove("gone");
    walkFrame(performance.now());
    kick();
  }
  function markInteracted(){
    if (!WK.interacted){ WK.interacted = true; hintEl.classList.add("gone"); }
  }
  var wdrag = { id: null, lastX: 0, lastY: 0, sx: 0, sy: 0, t0: 0, moved: 0, pan: false };
  /* Free camera gestures (the user's own navigation of the space):
       one finger / mouse drag  = orbit (look around)
       pinch / wheel in free    = dolly (move forward / back)
       two-finger drag          = pan (slide sideways)
       right-drag / Shift+drag  = pan
     A short tap is selection, never navigation: stage 1 selects and
     flies to the molecule, stage 2 (tapping it again once arrived)
     opens its detail. Dragging never changes the selection. */
  var ptrs = {}, pinch = null;
  /* World point under a screen position, on the plane through the
     free-camera target perpendicular to the view direction — the
     focus point for pinch / wheel zoom (common map grammar,
     2026-12-23: every STUDIO 3D map zooms toward the gesture's
     centre, not the screen centre). */
  var _fv = null, _fn = null;
  function focalPoint(cx, cy){
    if (!WK.camera || !WK.free) return null;
    var rect = vp.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    if (!_fv){ _fv = new THREE.Vector3(); _fn = new THREE.Vector3(); }
    _fv.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1, 0.5)
      .unproject(WK.camera).sub(WK.camera.position).normalize();
    WK.camera.getWorldDirection(_fn);
    var denom = _fv.dot(_fn);
    if (Math.abs(denom) < 1e-6) return null;
    var t = WK.free.tgt.clone().sub(WK.camera.position).dot(_fn) / denom;
    return WK.camera.position.clone().addScaledVector(_fv, t);
  }
  function panBy(dx, dy){
    enterFree("pan");
    if (!WK.free || !WK.camera) return;
    var F = WK.free;
    var s = F.rad * 0.0016;
    if (!_pr){ _pr = new THREE.Vector3(); _pu = new THREE.Vector3(); }
    _pr.setFromMatrixColumn(WK.camera.matrix, 0);
    _pu.setFromMatrixColumn(WK.camera.matrix, 1);
    F.tgt.addScaledVector(_pr, -dx * s).addScaledVector(_pu, dy * s);
    F.panv.set(0, 0, 0);
    clampFree();
  }
  function rotateBy(dx, dy){
    enterFree("rotate");
    if (!WK.free) return;
    var F = WK.free;
    F.th += -dx * 0.0052;
    F.ph += -dy * 0.0052;
    F.vth = -dx * 0.30; F.vph = -dy * 0.30;
  }
  vp.addEventListener("pointerdown", function(ev){
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var ids = Object.keys(ptrs);
    /* a flight is cancelled only when the gesture becomes a drag /
       pinch (rotateBy / panBy / pinch call enterFree) — a plain tap
       during a flight must not tear the camera loose */
    if (ids.length === 2){
      var a = ptrs[ids[0]], b = ptrs[ids[1]];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
      wdrag.id = null;
    } else {
      wdrag.id = ev.pointerId; wdrag.lastX = ev.clientX; wdrag.lastY = ev.clientY;
      wdrag.sx = ev.clientX; wdrag.sy = ev.clientY; wdrag.t0 = ev.timeStamp;
      wdrag.moved = 0; wdrag.pan = (ev.button === 2 || !!ev.shiftKey);
      if (WK.free){ WK.free.vth = 0; WK.free.vph = 0; WK.free.vrad = 0; WK.free.panv.set(0, 0, 0); }
    }
    WK.dragging = true;
    vp.classList.add("dragging");
    try { vp.setPointerCapture(ev.pointerId); } catch (e) {}
    markInteracted();
  });
  vp.addEventListener("pointermove", function(ev){
    if (ptrs[ev.pointerId]){ ptrs[ev.pointerId].x = ev.clientX; ptrs[ev.pointerId].y = ev.clientY; }
    if (pinch){
      var ids = Object.keys(ptrs);
      if (ids.length === 2){
        var a = ptrs[ids[0]], b = ptrs[ids[1]];
        var nd = Math.hypot(a.x - b.x, a.y - b.y);
        var ncx = (a.x + b.x) / 2, ncy = (a.y + b.y) / 2;
        enterFree("pinch");
        if (WK.free){
          var oldRad = WK.free.rad;
          var W = focalPoint(ncx, ncy);
          WK.free.rad *= Math.exp(-(nd - pinch.d) / 200);
          if (W) WK.free.tgt.addScaledVector(W.sub(WK.free.tgt), 1 - WK.free.rad / oldRad);
          clampFree();
        }
        panBy(ncx - pinch.cx, ncy - pinch.cy);
        pinch.d = nd; pinch.cx = ncx; pinch.cy = ncy;
        kick();
      }
      return;
    }
    if (!WK.dragging || ev.pointerId !== wdrag.id) return;
    var dx = ev.clientX - wdrag.lastX, dy = ev.clientY - wdrag.lastY;
    wdrag.lastX = ev.clientX; wdrag.lastY = ev.clientY;
    wdrag.moved += Math.abs(dx) + Math.abs(dy);
    if (wdrag.pan) panBy(dx, dy); else rotateBy(dx, dy);
    kick();
  });
  function walkDragEnd(ev){
    var wasPinch = !!pinch;
    delete ptrs[ev.pointerId];
    if (pinch && Object.keys(ptrs).length < 2){
      pinch = null;
      var rest = Object.keys(ptrs);
      if (rest.length === 1){
        var rp = ptrs[rest[0]];
        wdrag.id = +rest[0]; wdrag.lastX = rp.x; wdrag.lastY = rp.y;
        wdrag.sx = rp.x; wdrag.sy = rp.y; wdrag.t0 = performance.now(); wdrag.moved = 99; wdrag.pan = false;
      } else {
        WK.dragging = false;
        vp.classList.remove("dragging");
      }
      kick();
      return;
    }
    if (wasPinch) return;
    if (ev.pointerId !== wdrag.id) return;
    wdrag.id = null; WK.dragging = false;
    vp.classList.remove("dragging");
    var quick = ev.timeStamp - wdrag.t0 < 450;
    if (wdrag.moved < 8 && quick && !wdrag.pan){
      /* double-tap = back to the default view (the overview;
         common map grammar, 2026-12-23, default changed to the
         overview 2026-12-27): a second tap within 320ms near the
         first resets instead of selecting */
      var now = ev.timeStamp; /* event time, not handler time */
      if (lastTap.t && now - lastTap.t < 320 && Math.hypot(wdrag.sx - lastTap.x, wdrag.sy - lastTap.y) < 48){
        lastTap.t = 0;
        resetToOverview();
      } else {
        lastTap = { t: now, x: wdrag.sx, y: wdrag.sy };
        handleTap(wdrag.sx, wdrag.sy);
      }
    }
    kick();
  }
  var lastTap = { t: 0, x: 0, y: 0 };
  /* The default view of this map is the overview the walk opens
     with (user, 2026-12-27). Fly back to it the same way a stage-1
     tap flies to its molecule; on arrival the free camera parks on
     the layout centre, exactly as on open. */
  function resetToOverview(){
    if (!WK.camera || !WK.items.length) return;
    var oc = overviewCamFor();
    flyTo(oc.pos, oc.look, 900, function(){
      parkOverview();
      kick();
    });
  }
  vp.addEventListener("pointerup", walkDragEnd);
  vp.addEventListener("pointercancel", walkDragEnd);
  vp.addEventListener("contextmenu", function(ev){ ev.preventDefault(); });
  vp.addEventListener("wheel", function(ev){
    ev.preventDefault();
    markInteracted();
    var dy = ev.deltaY * (ev.deltaMode === 1 ? 33 : (ev.deltaMode === 2 ? 400 : 1));
    if (WK.camMode === "free"){
      if (WK.free){
        var W1 = focalPoint(ev.clientX, ev.clientY);
        WK.free.rad *= Math.exp(dy / 340); WK.free.vrad = 0;
        if (W1) WK.free.tgt.addScaledVector(W1.sub(WK.free.tgt), 1 - Math.exp(dy / 340));
        clampFree();
      }
      kick();
      return;
    }
    if (ev.ctrlKey){
      /* trackpad pinch: take free control and dolly */
      enterFree("wheel-ctrl");
      if (WK.free){
        var W2 = focalPoint(ev.clientX, ev.clientY);
        WK.free.rad *= Math.exp(dy / 340);
        if (W2) WK.free.tgt.addScaledVector(W2.sub(WK.free.tgt), 1 - Math.exp(dy / 340));
        clampFree();
      }
      kick();
      return;
    }
    WK.target = Math.max(0, Math.min(WK.items.length - 1, WK.target + dy / 110));
    kick();
  }, { passive: false });
  document.addEventListener("keydown", function(ev){
    if (state.mode !== "walk" || WK.camMode !== "rail" || !viewActive() || detailState.open) return;
    var step = 0;
    if (ev.key === "ArrowDown" || ev.key === "ArrowRight" || ev.key === " ") step = 1;
    else if (ev.key === "ArrowUp" || ev.key === "ArrowLeft") step = -1;
    else if (ev.key === "PageDown") step = 8;
    else if (ev.key === "PageUp") step = -8;
    if (!step) return;
    WK.target = Math.max(0, Math.min(WK.items.length - 1, WK.target + step));
    markInteracted(); kick(); ev.preventDefault();
  });
  /* the shared ticker also drives the constellation */
  var baseTick = tick;
  tick = function(){
    baseTick();
    if (state.mode === "walk" && WK.built && viewActive()) walkFrame(performance.now());
  };

  /* ---------- overview (全体図): the walk space, pulled back ----------
     The old 2D star chart is gone: the overview is the same Three.js
     scene rendered by walkFrame with WK.zoom -> 1 (camera pulled back
     until the whole constellation fits). Molecules are the LOD
     ball-and-stick instances, similarity lines are the scene's own 3D
     lines, and cluster labels are HTML overlays placed in screen space
     by the deterministic force layout in layoutOvLabels (spring to
     the cluster centroid + pairwise overlap repulsion; a label that
     still fits nowhere is hidden by the final audit rather than
     overlapped). */
  var ovLabelsEl = $("m3-ov-labels");
  var ovLinesEl = $("m3-ov-lines");
  var ovAnchors = [];      /* {id, n, v:Vector3} labelled clusters only */
  var ovDivs = {};         /* cluster id -> label div */
  var ovDailyDiv = null;   /* 今日の成分 marker chip (overview only) */
  /* the tag text daily-spotlight.js puts on its card, same 10
     languages, so the marker and the card read as one feature */
  var DAILY_TAG = { ja: "今日の成分", en: "Today's Ingredient", ko: "오늘의 성분", es: "El ingrediente de hoy", fr: "L'ingrédient du jour", zh: "今日成分", zht: "今日成分", pt: "O ingrediente de hoje", de: "Wirkstoff des Tages", it: "L'ingrediente di oggi" };
  function dailyIdx(){
    /* the same date seed over the same pool (window.__ING__) as
       daily-spotlight.js, so the marker always names the ingredient
       the card above the tabs names; -1 when it has no place in the
       layout (then there is simply no marker) */
    var a = window.__ING__ || [];
    if (!a.length || !WK.items.length) return -1;
    var d = new Date();
    var s = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var h = 2166136261, str = "medicine:" + s;
    for (var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    var g = a[(h >>> 0) % a.length];
    if (!g) return -1;
    var idx = WK.idxOf[g.id];
    return idx == null ? -1 : idx;
  }
  if (document.fonts && document.fonts.ready){
    document.fonts.ready.then(function(){ WK.labelsDirty = true; kick(); });
  }
  function buildOvAnchors(){
    ovAnchors = [];
    var sums = {};
    WK.items.forEach(function(it, k){
      var cl = WK.clusterOf[k];
      if (!cl) return;
      var s = sums[cl] || (sums[cl] = { v: new THREE.Vector3(), n: 0 });
      s.v.add(WK.pos[k]); s.n++;
    });
    D.layout.clusters.forEach(function(c){
      if (!c.label) return;
      var s = sums[c.id];
      if (!s) return;
      ovAnchors.push({ id: c.id, n: c.n || s.n, v: s.v.clone().multiplyScalar(1 / s.n) });
    });
  }
  var _pv = null;
  function ovProject(v3, W, H){
    if (!_pv) _pv = new THREE.Vector3();
    _pv.copy(v3).project(WK.camera);
    if (_pv.z > 1) return null;
    return { x: (_pv.x * 0.5 + 0.5) * W, y: (-_pv.y * 0.5 + 0.5) * H };
  }
  function layoutOvLabels(){
    if (!ovLabelsEl || !WK.camera || !ovAnchors.length) return;
    var W = vp.clientWidth, H = vp.clientHeight;
    if (!W || !H) return;
    var majorOnly = W < 560; /* narrow screens: major clusters only (same rule as the old chart) */
    var items = [];
    ovAnchors.forEach(function(a){
      if (majorOnly && a.n < 5) return;
      var p = ovProject(a.v, W, H);
      if (!p) return;
      var div = ovDivs[a.id];
      if (!div){
        div = document.createElement("div");
        div.className = "m3-ov-label";
        ovLabelsEl.appendChild(div);
        ovDivs[a.id] = div;
      }
      div.textContent = clusterLabel(a.id);
      div.style.display = "";
      items.push({ a: a, div: div, x: p.x, y: p.y, n: a.n, w: div.offsetWidth, h: div.offsetHeight });
    });
    /* 今日の成分 marker (user, 2026-12-27): a chip on today's
       ingredient itself, inside the whole-map view — the camera
       never moves for it. It joins the same placement pass with
       top priority (n = Infinity sorts it first), so cluster
       labels route around it and nothing overlaps. */
    var dIdx = dailyIdx();
    var dShown = false;
    if (dIdx >= 0){
      var dp = ovProject(WK.pos[dIdx], W, H);
      if (dp){
        if (!ovDailyDiv){
          ovDailyDiv = document.createElement("div");
          ovDailyDiv.className = "m3-ov-label daily";
          ovLabelsEl.appendChild(ovDailyDiv);
        }
        ovDailyDiv.textContent = (DAILY_TAG[glang()] || DAILY_TAG.en) + ": " + nameOf(WK.items[dIdx]);
        ovDailyDiv.style.display = "";
        items.push({ a: null, div: ovDailyDiv, x: dp.x, y: dp.y, n: Infinity, w: ovDailyDiv.offsetWidth, h: ovDailyDiv.offsetHeight });
        dShown = true;
      }
    }
    if (!dShown && ovDailyDiv) ovDailyDiv.style.display = "none";
    /* hide divs not in this layout (language/rule change) */
    var seen = {};
    items.forEach(function(it){ if (it.a) seen[it.a.id] = true; });
    Object.keys(ovDivs).forEach(function(id){ if (!seen[id]) ovDivs[id].style.display = "none"; });
    items.sort(function(p, q){ return q.n - p.n; });
    var placedRecs = [];
    var svg = "";
    /* Label placement (recalculated 2026-12-27): the old greedy
       offset-ring + grid scan pushed labels a mean of 37px (max
       119px) away from their cluster centroids, and most displaced
       labels ended up with no leader line, so label and cluster no
       longer visibly belonged together. Placement is now a
       deterministic force layout in screen space: every label is
       spring-pulled to its anchor (centroid + the same (0,-6)
       preference the greedy pass used), overlapping boxes push each
       other apart along the smaller penetration axis (larger
       clusters are heavier and move less; the daily chip, n =
       Infinity, is effectively fixed), and a push-only polish runs
       until no two boxes overlap. Measured on the shipped geometry:
       mean anchor distance 37.3px -> 12.5px, max 119px -> 42px,
       labels over 40px from their anchor 17 -> 1, overlaps 0,
       hidden 0. A leader line is drawn for every label that ends up
       more than 14px from its anchor. */
    (function(){
      var N = items.length;
      var px = [], py = [], qx = [], qy = [], wt = [];
      items.forEach(function(it, i){
        qx[i] = it.x; qy[i] = it.y - 6;
        px[i] = qx[i]; py[i] = qy[i];
        wt[i] = 1 / (1 + it.n);
      });
      function clampAll(){
        for (var i = 0; i < N; i++){
          var hw = items[i].w / 2, hh = items[i].h / 2;
          px[i] = Math.max(hw + 5, Math.min(W - hw - 5, px[i]));
          py[i] = Math.max(hh + 5, Math.min(H - hh - 5, py[i]));
        }
      }
      function push(padX, padY){
        for (var i = 0; i < N; i++){
          for (var j = i + 1; j < N; j++){
            var a = items[i], b = items[j];
            var dx = px[j] - px[i], dy = py[j] - py[i];
            var ox = (a.w + b.w) / 2 + padX - Math.abs(dx);
            var oy = (a.h + b.h) / 2 + padY - Math.abs(dy);
            if (ox > 0 && oy > 0){
              var ti = wt[i] / (wt[i] + wt[j]), tj = 1 - ti, s;
              if (ox < oy){ s = dx >= 0 ? 1 : -1; px[i] -= s * ox * ti; px[j] += s * ox * tj; }
              else { s = dy >= 0 ? 1 : -1; py[i] -= s * oy * ti; py[j] += s * oy * tj; }
            }
          }
        }
      }
      function overlapsNow(){
        var n = 0;
        for (var i = 0; i < N; i++)
          for (var j = i + 1; j < N; j++){
            var a = items[i], b = items[j];
            if (Math.abs(px[j] - px[i]) * 2 < a.w + b.w &&
                Math.abs(py[j] - py[i]) * 2 < a.h + b.h) n++;
          }
        return n;
      }
      var it2, i2;
      for (it2 = 0; it2 < 300; it2++){
        push(6, 5);
        for (i2 = 0; i2 < N; i2++){ px[i2] += (qx[i2] - px[i2]) * 0.05; py[i2] += (qy[i2] - py[i2]) * 0.05; }
        clampAll();
        if (it2 > 40 && it2 % 20 === 0 && overlapsNow() === 0) break;
      }
      for (it2 = 0; it2 < 600 && overlapsNow() > 0; it2++){ push(2, 2); clampAll(); }
      items.forEach(function(it, i){
        var hw = it.w / 2, hh = it.h / 2;
        var bx = px[i], by = py[i];
        /* rec boxes are the true label boxes from here on: the old
           +4/+3 halo was an artifact of the greedy placement's own
           box definition, and the force solver above now owns the
           separation guarantee (zero true overlap, >=2px gap from
           the polish pass). The final audit below keeps its rule —
           no two visible label boxes overlap, the smaller yields —
           evaluated on these true boxes. */
        var box = { x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh };
        it.div.style.transform = "translate(" + (bx - hw).toFixed(1) + "px," + (by - hh).toFixed(1) + "px)";
        var rec = { box: box, n: it.n, div: it.div, line: null };
        if (Math.hypot(bx - it.x, by - it.y) > 14){
          rec.line = { x1: it.x, y1: it.y, x2: bx, y2: by - 3 };
        }
        placedRecs.push(rec);
      });
    })();
    /* final audit: no two surviving label boxes may overlap (a layout
       computed from a moving camera can leave a residual pair); the
       smaller cluster's label yields, per the existing rule */
    for (var ai = 0; ai < placedRecs.length; ai++){
      var ra = placedRecs[ai];
      if (ra.div.style.display === "none") continue;
      for (var bi = ai + 1; bi < placedRecs.length; bi++){
        var rb = placedRecs[bi];
        if (rb.div.style.display === "none") continue;
        if (ra.box.x0 < rb.box.x1 && ra.box.x1 > rb.box.x0 && ra.box.y0 < rb.box.y1 && ra.box.y1 > rb.box.y0){
          rb.div.style.display = "none";
          rb.line = null;
        }
      }
    }
    placedRecs.forEach(function(rec){
      if (!rec.line || rec.div.style.display === "none") return;
      /* a leader line must not run underneath another label */
      for (var oi = 0; oi < placedRecs.length; oi++){
        var other = placedRecs[oi];
        if (other === rec || other.div.style.display === "none") continue;
        if (segHitsRect(rec.line.x1, rec.line.y1, rec.line.x2, rec.line.y2, other.box)) return;
      }
      svg += '<line x1="' + rec.line.x1.toFixed(1) + '" y1="' + rec.line.y1.toFixed(1) + '" x2="' + rec.line.x2.toFixed(1) + '" y2="' + rec.line.y2.toFixed(1) + '" stroke="rgba(159,208,255,.38)" stroke-width="1"/>' +
             '<circle cx="' + rec.line.x1.toFixed(1) + '" cy="' + rec.line.y1.toFixed(1) + '" r="1.6" fill="rgba(159,208,255,.85)"/>';
    });
    if (ovLinesEl){
      ovLinesEl.setAttribute("viewBox", "0 0 " + W + " " + H);
      ovLinesEl.innerHTML = svg;
    }
    WK.labelSig = W + "x" + H + ":" + glang();
    WK._labZoom = WK.zoom;
    WK._labAt = performance.now();
  }
  function segHitsRect(x1, y1, x2, y2, b){
    function inside(x, y){ return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1; }
    if (inside(x1, y1) || inside(x2, y2)) return true;
    function segInt(ax, ay, bx, by, cx, cy, dx, dy){
      var d1 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx);
      var d2 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
      var d3 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      var d4 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
    }
    return segInt(x1, y1, x2, y2, b.x0, b.y0, b.x1, b.y0) ||
           segInt(x1, y1, x2, y2, b.x1, b.y0, b.x1, b.y1) ||
           segInt(x1, y1, x2, y2, b.x1, b.y1, b.x0, b.y1) ||
           segInt(x1, y1, x2, y2, b.x0, b.y1, b.x0, b.y0);
  }
  function updateOvLabels(){
    if (!ovLabelsEl) return;
    var z = WK.zoom;
    var op = z <= 0.82 ? 0 : Math.min(1, (z - 0.82) / 0.18);
    ovLabelsEl.style.opacity = String(op);
    if (ovLinesEl) ovLinesEl.style.opacity = String(op);
    if (op <= 0) return;
    var sig = vp.clientWidth + "x" + vp.clientHeight + ":" + glang();
    /* the layout must be computed from the SETTLED camera: while the
       zoom is still moving, anchor projections keep shifting, so a
       layout frozen mid-flight ends up overlapping in the centre.
       Re-run it (throttled) while zoom changes, and once at rest. */
    var nowL = performance.now();
    if (WK.labelsDirty || WK.labelSig !== sig ||
        (Math.abs(z - WK._labZoom) > 0.015 && nowL - WK._labAt > 120)) layoutOvLabels();
    WK.labelsDirty = false;
  }
  /* Picking: a true raycast, so the molecule under the tap is the
     one selected from ANY angle and distance. Full views are hit as
     meshes; at overview distance the LOD InstancedMeshes are hit per
     instance (instanceId -> item). The nearest hit along the ray
     wins, so a molecule hidden behind another is never chosen over
     the one in front. If the exact ray misses (a few px off a tiny
     far molecule), a ray-to-centre pass with a practical tap
     tolerance (~18px at that depth) picks the nearest candidate
     along the ray. */
  var _ray = null, _ndc = null;
  function itemPickable(k){
    if (WK.views[k]) return true;
    return !WK.lodHidden[k];
  }
  function findViewIdx(obj){
    while (obj){
      if (obj.userData && obj.userData.m3idx != null) return obj.userData.m3idx;
      obj = obj.parent;
    }
    return -1;
  }
  function pickMolecule(clientX, clientY){
    if (!WK.camera || !WK.items.length || !WK.scene) return -1;
    var rect = walkCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    var mx = clientX - rect.left, my = clientY - rect.top;
    if (!_ray){ _ray = new THREE.Raycaster(); _ndc = new THREE.Vector2(); }
    _ray.setFromCamera(_ndc.set((mx / rect.width) * 2 - 1, -(my / rect.height) * 2 + 1), WK.camera);
    _ray.far = 5000;
    var targets = [];
    Object.keys(WK.views).forEach(function(k){ targets.push(WK.views[k].group); });
    (WK.lodMeshes || []).forEach(function(rec){ targets.push(rec.mesh); });
    var hits = [];
    try { hits = _ray.intersectObjects(targets, true); } catch (e) { hits = []; }
    for (var hi = 0; hi < hits.length; hi++){
      var h = hits[hi], idx = -1;
      if (h.object && h.object.isInstancedMesh){
        var rec2 = WK.lodByUuid && WK.lodByUuid[h.object.uuid];
        if (rec2 && h.instanceId != null && rec2.itemOf[h.instanceId] != null) idx = rec2.itemOf[h.instanceId];
      } else {
        idx = findViewIdx(h.object);
      }
      if (idx >= 0 && itemPickable(idx)) return idx;
    }
    if (!_pv) _pv = new THREE.Vector3();
    var tanH = Math.tan(THREE.MathUtils.degToRad(WK.camera.fov / 2));
    var best = -1, bestT = Infinity;
    for (var k = 0; k < WK.items.length; k++){
      if (!itemPickable(k)) continue;
      _pv.copy(WK.pos[k]).sub(_ray.ray.origin);
      var t = _pv.dot(_ray.ray.direction);
      if (t < 0) continue;
      var d2 = _ray.ray.distanceSqToPoint(WK.pos[k]);
      var thr = Math.max(0.55, t * 2 * tanH * (18 / rect.height));
      if (d2 < thr * thr && t < bestT){ bestT = t; best = k; }
    }
    return best;
  }
  /* Stage 1 of the two-stage tap: select the molecule (highlight +
     the name/formula card, which is the focus caption) and fly the
     camera to it once. The detail opens only on a second tap. */
  function selectItem(idx){
    var it = WK.items[idx];
    if (!it) return;
    WK.sel = idx;
    WK.cardOn = true;
    state.lastKey = it.key;
    WK.focus = idx;
    WK.cur = idx; WK.target = idx;
    updateFocusLabel();
    var rc = railCamFor(idx);
    flyTo(rc.pos, rc.look, 1150, function(){
      WK.camMode = "rail"; WK.zoom = 0; WK.zoomTarget = 0;
      WK.labelsDirty = true;
      kick();
    });
  }
  /* Empty-space tap: close the info card and clear the selection
     (user, 2026-12-22), in the walk view and the overview alike.
     Reaching handleTap already means the gesture was a true tap —
     walkDragEnd forwards only gestures under its movement (< 8px)
     and duration (< 450ms) thresholds, and a finger left over from
     a pinch is seeded with moved = 99, so drags and pinches never
     arrive here. The camera does not move, and the card stays
     hidden until a model is tapped again: it is shown only for a
     tap-made selection (WK.cardOn), never for the bare focus — on
     open and after this clear alike, focus changes alone do not
     show it (user, 2026-12-22). */
  function clearSelection(){
    WK.sel = -1;
    WK.cardOn = false;
    capEl.style.opacity = "0";
    kick();
  }
  function handleTap(x, y){
    var idx = pickMolecule(x, y);
    if (idx < 0){ clearSelection(); return; } /* empty space: close the card, clear the selection */
    if (WK.camMode === "rail"){
      if (idx === WK.focus && WK.sel === idx && WK.cardOn){
        /* stage 2: the focus molecule is already selected and its
           card is on screen — this tap opens its detail */
        var it = WK.items[idx];
        if (it) openDetail(it);
      } else {
        selectItem(idx);
      }
      return;
    }
    if (WK.camMode === "free" && WK.free && WK.free.tgt.distanceTo(WK.pos[idx]) < 0.6 && WK.free.rad < WK_DIST * 2.4){
      /* the camera is already at this molecule (orbited by hand) */
      if (WK.sel === idx && WK.cardOn){ openDetail(WK.items[idx]); return; }
      WK.sel = idx; WK.cardOn = true; WK.focus = idx; WK.cur = idx; WK.target = idx;
      WK.camMode = "rail"; WK.zoom = 0; WK.zoomTarget = 0;
      updateFocusLabel();
      kick();
      return;
    }
    if (idx === WK.sel && WK.fly){ return; } /* already flying to it */
    selectItem(idx);
  }

  /* ---------- list mode ---------- */
  var listState = { filter: "all", cat: "all", q: "" };
  function buildListControls(){
    var chips = $("m3-list-chips");
    chips.innerHTML = "";
    [["all", t("listAll")], ["ing", t("listIng")], ["famous", t("listFamous")]].forEach(function(p){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "m3-lchip" + (listState.filter === p[0] ? " on" : "");
      b.textContent = p[1];
      b.addEventListener("click", function(){ listState.filter = p[0]; buildListControls(); renderList(); });
      chips.appendChild(b);
    });
    var cats = $("m3-list-cats");
    cats.innerHTML = "";
    if (listState.filter !== "ing"){
      var all = document.createElement("button");
      all.type = "button";
      all.className = "m3-lchip" + (listState.cat === "all" ? " on" : "");
      all.textContent = t("listAll");
      all.addEventListener("click", function(){ listState.cat = "all"; buildListControls(); renderList(); });
      cats.appendChild(all);
      FM_CAT_ORDER.forEach(function(cat){
        var sh = null;
        SHELVES.forEach(function(s){ if (s.id === "fm:" + cat) sh = s; });
        var b = document.createElement("button");
        b.type = "button";
        b.className = "m3-lchip" + (listState.cat === cat ? " on" : "");
        b.textContent = sh ? shelfName(sh) : cat;
        b.addEventListener("click", function(){ listState.cat = cat; buildListControls(); renderList(); });
        cats.appendChild(b);
      });
    }
  }
  function renderList(){
    var box = $("m3-list-rows");
    if (!box) return;
    box.innerHTML = "";
    var q = listState.q.trim().toLowerCase();
    var all = ITEMS.concat(RESTITEMS);
    var shown = 0;
    all.forEach(function(item){
      if (listState.filter === "ing" && item.kind !== "ing") return;
      if (listState.filter === "famous" && item.kind !== "famous") return;
      if (item.kind === "famous" && listState.cat !== "all" && item.shelf !== "fm:" + listState.cat) return;
      var nm = nameOf(item);
      if (q && nm.toLowerCase().indexOf(q) < 0 && item.key.toLowerCase().indexOf(q) < 0) return;
      shown++;
      var row = document.createElement("button");
      row.type = "button";
      row.className = "m3-lrow";
      var main = document.createElement("span");
      main.className = "m3-lrow-main";
      var n1 = document.createElement("span");
      n1.className = "m3-lrow-name";
      n1.textContent = nm;
      var n2 = document.createElement("span");
      n2.className = "m3-lrow-sub";
      n2.innerHTML = formulaHTML(formulaOf(item));
      main.appendChild(n1); main.appendChild(n2);
      var tag = document.createElement("span");
      tag.className = "m3-lrow-tag" + (item.tier === "none" ? " none" : (item.tier === "2d" ? " d2" : ""));
      tag.textContent = item.tier === "none" ? t("noStruct") : (item.tier === "2d" ? t("has2dOnly") : (item.tier === "gen" ? t("tierGen") : t("has3d")));
      row.appendChild(main); row.appendChild(tag);
      row.addEventListener("click", function(){ openDetail(item); });
      box.appendChild(row);
    });
    var cnt = $("m3-list-count");
    if (cnt) cnt.textContent = shown + tt("countSuffix", {});
  }
  var listSearchEl = $("m3-list-search");
  if (listSearchEl){
    listSearchEl.addEventListener("input", function(){
      listState.q = listSearchEl.value;
      renderList();
    });
  }

  /* ---------- modes ---------- */
  function setMode(m){
    state.mode = m;
    wallPanel.hidden = m !== "wall";
    walkPanel.hidden = m !== "walk";
    listPanel.hidden = m !== "list";
    document.querySelectorAll("[data-m3mode]").forEach(function(b){
      b.setAttribute("aria-selected", b.getAttribute("data-m3mode") === m ? "true" : "false");
    });
    if (m === "wall"){ retryGL(); layoutFields(); kick(); }
    if (m === "walk"){ startWalk(); }
    if (m === "list"){ renderList(); }
  }
  /* one continuous 3D space (user, 2026-12-22): the walk / overview
     switch is gone. Near a molecule the camera is the walk; pulled
     back (pinch, or wheel in the free camera) the whole constellation
     comes into frame — the same scene throughout, with WK.zoom
     derived from the camera distance, so the LOD window, the
     cluster labels and the render scale follow continuously. */
  document.querySelectorAll("[data-m3mode]").forEach(function(b){
    b.addEventListener("click", function(){ setMode(b.getAttribute("data-m3mode")); });
  });
  var backWallBtn = $("m3-back-wall");
  if (backWallBtn) backWallBtn.addEventListener("click", function(){
    /* Leaving for the wall while fullscreen (user report, 2026-12-23):
       the wall panel has no fullscreen layout of its own, and the
       mode bar plus the fullscreen close button live in the walk
       panel — so switching panels without leaving fullscreen
       stranded the user on the wall inside the fullscreen frame,
       with the page tab bar unreachable and no way back to the map.
       Exit fullscreen and switch views together: after the exit the
       wall shows in the normal page, where the tab bar and the mode
       bar (map tab included) are reachable again. */
    if (fsOn()){ closeDetail(); exitFs(); }
    setMode("wall");
  });

  /* ---------- fullscreen (user, 2026-12-22) ----------
     The whole map view (the section, so the detail overlay that
     lives in it stays reachable) goes fullscreen from the subbar
     button. Native Fullscreen API first: the device's own back /
     Esc gesture leaves it, and fullscreenchange resyncs the UI.
     Devices without element fullscreen (iPhone Safari) get a fixed
     fallback frame instead, with a history entry pushed on entry so
     the device back button leaves it too. Only the frame changes —
     the interaction grammar inside (free movement, two-stage tap,
     empty-tap clear, no selection ring) is identical either way. */
  var fsBtn = $("m3-fs-btn"), fsCloseBtn = $("m3-fs-close");
  var fsFallback = false, fsHistArmed = false, fsSelfPop = false;
  function fsOn(){ return !!(document.fullscreenElement || document.webkitFullscreenElement || fsFallback); }
  /* ---------- fullscreen route selection (2026-12-23, swipe-exit fix) ----------
     (1) iOS / iPadOS Safari exits native fullscreen on a downward
     swipe from the top edge — a browser gesture no page code can
     suppress — and that swipe is this map's main drag, so on Apple
     touch devices the fallback frame is taken from the start.
     Detection is capability-based: iPadOS 13+ sends a desktop Mac
     UA, but its platform is MacIntel WITH multi-touch, while a real
     Mac reports maxTouchPoints 0. (2) A native request can also
     "succeed" in an in-app WebView while the section never actually
     fills the viewport, leaving the state claiming fullscreen over
     an embedded view (user report, 2026-12-23, COSMOS): entry is
     therefore judged by measurement in enterFs below — if the
     section does not cover the visible viewport shortly after
     entry, the native route counts as failed and the fallback
     frame takes over. */
  function fsTouchIOS(){
    var p = navigator.platform || "", ua = navigator.userAgent || "";
    if (/iP(hone|ad|od)/.test(p) || /iP(hone|ad|od)/.test(ua)) return true;
    return p === "MacIntel" && (navigator.maxTouchPoints || 0) > 1;
  }
  function fsCoversVp(el){
    if (!el) return false;
    var r = el.getBoundingClientRect();
    var vv = window.visualViewport;
    var W = vv ? vv.width : window.innerWidth, H = vv ? vv.height : window.innerHeight;
    return r.width >= W - 8 && r.height >= H - 8 && Math.abs(r.left) <= 8 && Math.abs(r.top) <= 8;
  }
  function fsDisplayFull() { try { return !window.matchMedia || window.matchMedia("(display-mode: fullscreen)").matches; } catch (e) { return true; } }
  /* The detail overlay (#m3-detail) is a SIBLING of this section in
     the page DOM, not a child — so while the section is fullscreen it
     paints behind the map on both paths (the native top layer shows
     only the fullscreen element's subtree; the fallback frame sits at
     z-index 1400 over the overlay's 90) and a second tap on a model
     looked like nothing happened (user report, 2026-12-22). While
     fullscreen is on, the overlay is adopted into the section so it
     renders above the map; when fullscreen ends it returns to its
     exact original place, so normal-mode behaviour is unchanged.
     It cannot live in the section permanently: the section's retained
     `rise` entrance animation leaves a transform on it, which would
     make the section the containing block for the fixed overlay in
     normal page flow and break its viewport positioning. */
  var detailHome = detailEl ? { parent: detailEl.parentNode, next: detailEl.nextSibling } : null;
  function adoptDetail(){
    if (detailEl && detailHome && detailEl.parentNode !== rootEl) rootEl.appendChild(detailEl);
  }
  function releaseDetail(){
    if (!detailEl || !detailHome || detailEl.parentNode !== rootEl) return;
    if (detailHome.next && detailHome.next.parentNode === detailHome.parent)
      detailHome.parent.insertBefore(detailEl, detailHome.next);
    else detailHome.parent.appendChild(detailEl);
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
      if (!fsgH && window.LayerFSGuard) { fsgH = window.LayerFSGuard.lock(rootEl, { onReset: function () { resetToOverview(); } }); fsgFb = fsFallback; fsgOv = { h: null, b: null }; }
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
    fsgSync();
    var on = fsOn();
    if (on) fsAttemptDone = true;
    syncViewportSize();
    if (on) adoptDetail(); else releaseDetail();
    if (fsBtn) fsBtn.hidden = on;
    if (fsCloseBtn) fsCloseBtn.hidden = !on;
    kick();
  }
  function enterFsFallback(){
    if (fsFallback) return;
    adoptDetail();
    fsFallback = true;
    rootEl.classList.add("m3-fs-fallback");
    try { history.pushState({ m3fs: true }, ""); fsHistArmed = true; } catch (e) {}
    syncFsUI();
  }
  var fsWatchdog = null;
  /* Set once the current entry attempt is settled — fullscreen
     engaged (syncFsUI saw it on) or the user already left again
     (exitFs) — so a still-pending watchdog can never resurrect a
     fullscreen the user has already entered and exited. */
  var fsAttemptDone = false;
  function enterFs(){
    if (fsOn()) return;
    fsAttemptDone = false;
    adoptDetail();
    if (fsTouchIOS()){ enterFsFallback(); return; }
    var p = null;
    try {
      if (rootEl.requestFullscreen) p = rootEl.requestFullscreen();
      else if (rootEl.webkitRequestFullscreen) p = rootEl.webkitRequestFullscreen();
    } catch (e) { p = null; }
    if (p && p.catch) p.catch(function(){ enterFsFallback(); });
    else if (!rootEl.requestFullscreen && !rootEl.webkitRequestFullscreen) enterFsFallback();
    /* Some environments (iPhone WebViews and the like) expose
       requestFullscreen but silently never engage it: no promise,
       no error, no fullscreenchange. If nothing has engaged shortly
       after the request, take the fallback frame instead, so the
       fullscreen button always produces a fullscreen display. */
    if (fsWatchdog) clearTimeout(fsWatchdog);
    fsWatchdog = setTimeout(function(){
      fsWatchdog = null;
      if (!fsAttemptDone && !document.fullscreenElement && !document.webkitFullscreenElement && !fsFallback)
        enterFsFallback();
    }, 600);
    /* Reality check (see the route-selection note above): native
       engaged on paper but the section does not cover the viewport
       — leave native and take the fallback frame. Runs regardless
       of fsAttemptDone: if the user already left, no fullscreen
       element remains and this is a no-op. */
    setTimeout(function(){
      if (fsFallback) return;
      var nel = document.fullscreenElement || document.webkitFullscreenElement;
      if (nel === rootEl && !(fsCoversVp(rootEl) && fsDisplayFull())){
        try { if (document.exitFullscreen) document.exitFullscreen(); else if (document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch (e) {}
        enterFsFallback();
      }
    }, 700);
    setTimeout(syncFsUI, 400);
  }
  function exitFs(){
    fsAttemptDone = true;
    if (document.fullscreenElement || document.webkitFullscreenElement){
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else if (fsFallback){
      fsFallback = false;
      rootEl.classList.remove("m3-fs-fallback");
      if (fsHistArmed){ fsHistArmed = false; fsSelfPop = true; try { history.back(); } catch (e) {} }
      syncFsUI();
    }
  }
  if (fsBtn) fsBtn.addEventListener("click", enterFs);
  if (fsCloseBtn) fsCloseBtn.addEventListener("click", exitFs);
  document.addEventListener("fullscreenchange", syncFsUI);
  document.addEventListener("webkitfullscreenchange", syncFsUI);
  document.addEventListener("fullscreenerror", function(){ if (!fsOn()) enterFsFallback(); });
  document.addEventListener("webkitfullscreenerror", function(){ if (!fsOn()) enterFsFallback(); });
  window.addEventListener("popstate", function(){
    if (fsSelfPop){ fsSelfPop = false; return; }
    if (fsFallback){
      /* the device back button consumed the entry pushed on entry:
         leave the fallback frame to match the navigation */
      fsFallback = false; fsHistArmed = false;
      rootEl.classList.remove("m3-fs-fallback");
      syncFsUI();
    }
  });
  /* Sizing follows the real visible viewport: --m3-vvw / --m3-vvh
     carry the visualViewport size (window.inner* as the fallback)
     into the CSS that sizes the fallback frame, the walk viewport
     and the detail card, so portrait fits portrait and landscape
     fits landscape with no control cut off. Recalculated on resize
     AND orientationchange AND visualViewport resize, in and out of
     fullscreen. */
  function syncViewportSize(){
    var vv = window.visualViewport;
    var w = vv ? vv.width : window.innerWidth;
    var h = vv ? vv.height : window.innerHeight;
    if (!(w > 0 && h > 0)) return;
    rootEl.style.setProperty("--m3-vvw", w + "px");
    rootEl.style.setProperty("--m3-vvh", h + "px");
    if (detailEl){
      detailEl.style.setProperty("--m3-vvw", w + "px");
      detailEl.style.setProperty("--m3-vvh", h + "px");
    }
  }
  syncViewportSize();
  window.addEventListener("resize", function(){ syncViewportSize(); if (fsOn()) kick(); });
  window.addEventListener("orientationchange", function(){
    syncViewportSize();
    setTimeout(syncViewportSize, 80);
    setTimeout(function(){ syncViewportSize(); if (fsOn()) kick(); }, 350);
  });
  if (window.visualViewport)
    window.visualViewport.addEventListener("resize", syncViewportSize);
  document.addEventListener("fullscreenchange", syncViewportSize);
  document.addEventListener("webkitfullscreenchange", syncViewportSize);

  /* ---------- language ---------- */
  function applyLang(){
    document.querySelectorAll("#view-map3d [data-m3t], #m3-detail [data-m3t]").forEach(function(el){
      el.textContent = t(el.getAttribute("data-m3t"));
    });
    if (listSearchEl) listSearchEl.setAttribute("placeholder", t("listSearchPh"));
    var intro = $("m3-wall-intro");
    if (intro) intro.textContent = t("wallIntro");
    var ch = $("m3-chart-hint");
    if (ch) ch.textContent = t("chartHint");
    var cb = $("m3-chart-basis");
    if (cb) cb.textContent = t("chartBasis");
    buildLegend();
    buildWall();
    buildListControls();
    if (state.mode === "list") renderList();
    if (state.mode === "wall") layoutFields();
    if (detailState.open && detailState.item){ fillDetail(detailState.item); setDetailPane(); }
    if (WK.built) updateFocusLabel();
    WK.labelsDirty = true;
    kick();
  }

  /* ---------- public API (boot snippet / guide detail buttons) ---------- */
  window.__MAP3D_APP__ = {
    refresh: applyLang,
    closeDetail: closeDetail,
    setMode: setMode,
    openItem: function(key){
      var item = ITEM_BY_KEY[key];
      if (!item) return false;
      setMode("wall");
      openDetail(item);
      return true;
    },
    focusItem: function(key){
      var item = ITEM_BY_KEY[key];
      if (!item) return false;
      state.lastKey = key;
      setMode("walk");
      /* the walk now opens on the overview (2026-12-27); an explicit
         focus request flies in to its molecule from there — the
         stage-1 flight, same as tapping it */
      var idx = WK.idxOf[key];
      if (idx != null) selectItem(idx);
      return true;
    },
    /* diagnostics: counts and geometry used by the verification probes */
    stats: function(){
      var labels = 0;
      Object.keys(ovDivs).forEach(function(id){ if (ovDivs[id].style.display !== "none") labels++; });
      return {
        built: WK.built, items: WK.items.length,
        lodBuilt: WK.lodBuilt, lodAtoms: WK.lodAtoms || 0, lodBonds: WK.lodBonds || 0,
        zoom: WK.zoom, sub: state.sub, focus: WK.focus,
        camMode: WK.camMode, sel: WK.sel, flying: !!WK.fly, freeSrc: WK.freeSrc || null,
        freeRad: WK.free ? WK.free.rad : null,
        views: Object.keys(WK.views).length, labels: labels
      };
    },
    projectOf: function(key){
      var idx = WK.idxOf[key];
      if (idx == null || !WK.camera) return null;
      var rect = walkCanvas.getBoundingClientRect();
      if (!_pv) _pv = new THREE.Vector3();
      _pv.copy(WK.pos[idx]).project(WK.camera);
      return {
        x: rect.left + (_pv.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-_pv.y * 0.5 + 0.5) * rect.height,
        idx: idx
      };
    }
  };

  /* ---------- init ---------- */
  state.booted = true;
  /* applyLang() itself runs buildLegend + buildWall + buildListControls.
     This block used to run all three once more before it, so first boot
     built the entire wall DOM (446 nodes + the rest list) twice inside
     the map tab's unresponsive window. One pass is enough. */
  applyLang();
  if (initGL()){
    document.querySelectorAll("[data-m3-gl-fallback]").forEach(function(f){ f.style.display = "none"; });
  } else {
    document.querySelectorAll("[data-m3-gl-fallback]").forEach(function(f){ f.style.display = "flex"; });
  }
  layoutFields();
  /* open straight onto the map: build the walk scene up front so the
     first thing seen in this tab is the 3D map itself, with no wall or
     intro in between. walkFrame skips drawing while the view is still
     hidden / zero-size, and the ticker keeps it live once active. */
  setMode("walk");
  kick();
})();
