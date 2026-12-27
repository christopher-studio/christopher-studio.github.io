/* ============================================================
   STUDIO DUAL — BRAIN room adapter (companion snippet).
   Registers this room's content resolver with the dual core
   (studio-dual.js, loaded from the portal root — the same
   shared-file pattern as film-dual.js). Generated 2026-12-23
   for the all-pages rollout of dual-language mode (method B:
   press-and-hold to peek at the learning language).

   DATA ACCESS (read-only; no room internals are modified)
   See custom code below for the topic pairing.
   __genreI18n and __NOBEL_CARDS__ are walked for
   per-language objects. __STUDIO_DICT__ (6 keys) is
   built into the core.

   Every swapped string comes from the room's own language
   data, re-rendered for the learning language with the room's
   own fallback rules. Anything that cannot be resolved
   exactly is left alone, silently — the core's contract.
   ============================================================ */
(function(){
"use strict";
var BASE = (typeof window.StudioDualCoreBase === "string")
  ? window.StudioDualCoreBase : "../";
var LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];
var CAP = {ja:"Ja",en:"En",ko:"Ko",es:"Es",fr:"Fr",zh:"Zh",zht:"Zht",pt:"Pt",de:"De",it:"It"};
var PAIR_ORDER = null;   /* e.g. ["ja","en"]: [ja,en] text pairs */
var HARVEST = ["__genreI18n", "__NOBEL_CARDS__"];        /* globals whose data the walker pairs */

function G(name){
  try{ var v = window[name]; if (v !== undefined) return v; }catch(e){}
  try{ return (0, eval)(name); }catch(e){ return undefined; }
}
function isLangObj(v){
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  var ks = Object.keys(v);
  if (ks.length < 2) return false;
  for (var i = 0; i < ks.length; i++) if (LANGS.indexOf(ks[i]) < 0) return false;
  return typeof v.ja === "string" || typeof v.en === "string";
}
function ltVal(o, L){
  if (!o) return "";
  return o[L] || o.en || o.ja || "";
}
function sufVal(o, f, L){
  if (L === "ja") return o[f] || o[f + "Ja"] || o[f + "En"] || "";
  var c = CAP[L];
  return (c && o[f + c]) || o[f + "En"] || o[f] || o[f + "Ja"] || "";
}
function addPair(out, p, l){
  if (typeof p === "string" && typeof l === "string" && p && l && p !== l)
    out.push([p, l]);
}
function isPairArr(v){
  return Array.isArray(v) && v.length === 2 &&
         typeof v[0] === "string" && typeof v[1] === "string";
}
/* Recursive pairing walker. Recognises, anywhere inside the
   room's data: per-language objects ({ja,en,...}), suffixed
   field families (title / titleEn / titleKo ...), records that
   carry one string field per language code, and [langA, langB]
   string pairs (PAIR_ORDER rooms only). Plain single-language
   strings are never paired — no data, no swap. */
function walk(v, ctx, out, depth){
  if (v == null || depth > 4) return;
  if (typeof v === "string" || typeof v !== "object") return;
  if (Array.isArray(v)){
    if (isPairArr(v) && !/^[MLQCZ][-\d\s.,]/.test(v[0])){
      /* (the guard keeps SVG path-data pairs, which some rooms
          store as [right, left] string pairs, out of the map) */
      if (PAIR_ORDER){
        var pi = PAIR_ORDER.indexOf(ctx.primary),
            li = PAIR_ORDER.indexOf(ctx.learn);
        if (pi >= 0 && li >= 0) addPair(out, v[pi], v[li]);
      }
      return;
    }
    for (var i = 0; i < v.length; i++) walk(v[i], ctx, out, depth + 1);
    return;
  }
  if (isLangObj(v)){ addPair(out, ltVal(v, ctx.primary), ltVal(v, ctx.learn)); return; }
  var langFields = 0, k, val;
  for (k in v) if (typeof v[k] === "string" && LANGS.indexOf(k) >= 0) langFields++;
  if (langFields >= 3) addPair(out, v[ctx.primary] || "", v[ctx.learn] || "");
  /* suffix families: a base counts when the record carries the
     base string itself (the ja form, e.g. MANNER title) or at
     least two suffixed variants (e.g. HANDS nameEn + nameJa,
     where no bare base key exists) */
  var fam = {};
  for (k in v){
    if (typeof v[k] !== "string") continue;
    for (var L in CAP){
      var suf = CAP[L];
      if (k.length > suf.length && k.slice(-suf.length) === suf){
        var b = k.slice(0, -suf.length);
        fam[b] = (fam[b] || 0) + 1;
      }
    }
  }
  for (var b in fam){
    if (fam[b] >= 2 || typeof v[b] === "string")
      addPair(out, sufVal(v, b, ctx.primary), sufVal(v, b, ctx.learn));
  }
  for (k in v){
    val = v[k];
    if (val && typeof val === "object") walk(val, ctx, out, depth + 1);
  }
}
function harvestPairs(ctx){
  var out = [];
  HARVEST.forEach(function(name){
    var v = G(name);
    if (v && typeof v === "object") walk(v, ctx, out, 0);
  });
  return out;
}
/* Parallel walk of two same-shaped datasets (one per language):
   pairs corresponding strings — by id for record arrays, by
   key/index otherwise. Used by rooms that keep a complete
   dataset per language. */
function parallelWalk(a, b, out){
  if (a == null || b == null) return;
  if (typeof a === "string" && typeof b === "string"){ addPair(out, a, b); return; }
  if (Array.isArray(a) && Array.isArray(b)){
    var hasId = b.length > 0 && b[0] && typeof b[0] === "object" && "id" in b[0];
    var byId = {};
    if (hasId) b.forEach(function(x){
      if (x && typeof x === "object") byId[x.id] = x;
    });
    a.forEach(function(x, i){
      var y = (hasId && x && typeof x === "object") ? byId[x.id] : b[i];
      parallelWalk(x, y, out);
    });
    return;
  }
  if (typeof a === "object" && typeof b === "object"){
    Object.keys(a).forEach(function(k){
      if (k in b) parallelWalk(a[k], b[k], out);
    });
  }
}


/* BRAIN topics carry Japanese on the topic records themselves
   (__LIBRARY__.topics[i].t / .b); the other languages live in
   the parallel array __LIBRARY_I18N__ (same order), each entry
   {lang: [title, body]}. Only languages actually present in
   that array pair — in practice English; anything else stays
   unswitched, silently. */
function customPairs(ctx, out){
  var LIB = G("__LIBRARY__"), I18N = G("__LIBRARY_I18N__");
  if (!LIB || !LIB.topics) return;
  var topics = LIB.topics;
  function ent(i, L){
    var e = I18N && I18N[i];
    return (e && e[L]) ? e[L] : null;
  }
  topics.forEach(function(t, i){
    if (!t) return;
    var jaT = t.t || "", jaB = t.b || "";
    if (ctx.primary === "ja"){
      var e = ent(i, ctx.learn);
      if (e){ addPair(out, jaT, e[0]); addPair(out, jaB, e[1]); }
    } else if (ctx.learn === "ja"){
      var p = ent(i, ctx.primary);
      if (p){ addPair(out, p[0], jaT); addPair(out, p[1], jaB); }
    } else {
      var a = ent(i, ctx.primary), b = ent(i, ctx.learn);
      if (a && b){ addPair(out, a[0], b[0]); addPair(out, a[1], b[1]); }
    }
  });
}
/* BRAIN loads its i18n chunks asynchronously (measured: the
   __LIBRARY_I18N__ array lands ~6-8s after page open, and a
   newly chosen language's chunk can land later still). The
   core's register() invalidates its pair cache by design, so
   this adapter registers immediately and re-registers whenever
   the array appears or grows — pairs are complete from the
   moment the page's own data is. */
function customBoot(boot){
  boot();
  var seen = 0;
  function reBoot(){ if (window.StudioDual) boot(); }
  /* speed round2 (2026-12-26): topic bodies now arrive per genre on
     demand; ONLY when dual mode is actually enabled (the stored
     studio-custom-v1 config says so) pull them all in once and
     re-register so body pairs are complete, exactly as with i18n. */
  var dualOn = false;
  try {
    var dc = JSON.parse(localStorage.getItem("studio-custom-v1") || "{}");
    dualOn = !!(dc.dual && dc.dual.enabled && dc.dual.learn);
  } catch (e) {}
  if (dualOn && window.__libEnsureAllBodies && window.__libBodiesReady && !window.__libBodiesReady()){
    window.__libEnsureAllBodies(function(){ reBoot(); });
  }
  var t0 = Date.now();
  var iv = setInterval(function(){
    var I = G("__LIBRARY_I18N__");
    var n = (I && I.length) || 0;
    if (n > seen){ seen = n; reBoot(); }
    if (Date.now() - t0 > 30000) clearInterval(iv);
  }, 500);
  document.addEventListener("studio-custom-change", function(){
    var t1 = Date.now();
    var iv2 = setInterval(function(){
      var I = G("__LIBRARY_I18N__");
      var n = (I && I.length) || 0;
      if (n > seen){ seen = n; reBoot(); clearInterval(iv2); }
      if (Date.now() - t1 > 8000) clearInterval(iv2);
    }, 500);
  });
}


var adapter = {
  room: "brain",
  pairs: function(ctx){
    var out = harvestPairs(ctx);
    if (typeof customPairs === "function"){
      try{ customPairs(ctx, out); }catch(e){}
    }
    return out;
  }
};

function register(){
  if (window.StudioDual && typeof window.StudioDual.register === "function"){
    window.StudioDual.register(adapter);
    return true;
  }
  return false;
}
function boot(){
  if (!register()){
    var s = document.createElement("script");
    s.src = BASE + "studio-dual.js";
    s.onload = function(){ register(); };
    document.head.appendChild(s);
    var c = document.createElement("link");
    c.rel = "stylesheet";
    c.href = BASE + "studio-dual.css";
    document.head.appendChild(c);
  }
}
if (typeof customBoot === "function") customBoot(boot); else boot();
})();
