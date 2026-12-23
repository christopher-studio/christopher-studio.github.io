/* ============================================================
   STUDIO DUAL — PHOTOS (photo-wall) room adapter (companion snippet).
   Registers this room's content resolver with the dual core
   (studio-dual.js, loaded from the portal root — the same
   shared-file pattern as film-dual.js). Generated 2026-12-23
   for the all-pages rollout of dual-language mode (method B:
   press-and-hold to peek at the learning language).

   DATA ACCESS (read-only; no room internals are modified)
   See custom code below. Base is the live index.html;
   the true-fullscreen lane's deliverable for this page
   is photo-exhibit.js only, which this lane does not
   touch, so the two stack in any order.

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
var HARVEST = [];        /* globals whose data the walker pairs */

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


/* PHOTOS keeps static labels for all languages in
   __PW_STATICS_ALL__[lang], but the per-photo texts (quotes /
   titles / contests / tags) live in per-language files:
   only Japanese is embedded (__PW_I18N_ALL__.ja); other
   languages load from i18n/pw-i18n-<lang>.js when the page
   language is switched. This adapter fetches the learn
   language's file as text and parses the JSON payload
   WITHOUT executing it, then parallel-walks both trees.
   Registration waits for the fetch (max ~1.2s).
   __STUDIO_DICT__ (28 keys) is built into the core. */
var pwCache = {};
function parsePw(text, lang){
  if (!text) return null;
  var i = text.indexOf('__PW_I18N_ALL__["' + lang + '"]');
  if (i < 0) i = text.indexOf("__PW_I18N_ALL__");
  if (i < 0) return null;
  var a = text.indexOf("{", i), b = text.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try{ return JSON.parse(text.slice(a, b + 1)); }catch(e){ return null; }
}
function fetchPw(lang, done){
  if (!lang || lang === "ja" || pwCache[lang]){ done(); return; }
  var fin = false;
  function finOnce(){ if (!fin){ fin = true; done(); } }
  setTimeout(finOnce, 1200);
  fetch("i18n/pw-i18n-" + lang + ".js").then(function(r){ return r.text(); }).then(function(t){
    pwCache[lang] = parsePw(t, lang); finOnce();
  }).catch(finOnce);
}
function dualCfg(){
  try{
    var s = JSON.parse(localStorage.getItem("studio-custom-v1") || "null");
    var d = (s && typeof s === "object" && s.v === 1 && s.dual) || {};
    return { enabled: d.enabled === true,
             learn: (LANGS.indexOf(d.learn) >= 0) ? d.learn : null };
  }catch(e){ return { enabled: false, learn: null }; }
}
function primaryOfPage(){
  try{
    if (typeof window.__studioLang === "function"){
      var l = window.__studioLang();
      if (LANGS.indexOf(l) >= 0) return l;
    }
  }catch(e){}
  var v = null;
  try{ v = localStorage.getItem("studio-lang"); }catch(e){}
  return LANGS.indexOf(v) >= 0 ? v : "ja";
}
function customBoot(boot){
  var c = dualCfg();
  if (c.enabled && c.learn && c.learn !== primaryOfPage()) fetchPw(c.learn, boot);
  else boot();
  document.addEventListener("studio-custom-change", function(){
    var n = dualCfg();
    if (n.enabled && n.learn && !pwCache[n.learn]) fetchPw(n.learn, function(){});
  });
}
function customPairs(ctx, out){
  var A = G("__PW_I18N_ALL__");
  var P = A && A[ctx.primary];
  var L = pwCache[ctx.learn] || (A && A[ctx.learn]);
  if (P && L) parallelWalk(P, L, out);
  var S = G("__PW_STATICS_ALL__");
  if (S && S[ctx.primary] && S[ctx.learn])
    parallelWalk(S[ctx.primary], S[ctx.learn], out);
}


var adapter = {
  room: "photo-wall",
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
