/* ============================================================
   STUDIO DUAL — HANDS (signs) room adapter (companion snippet).
   Registers this room's content resolver with the dual core
   (studio-dual.js, loaded from the portal root — the same
   shared-file pattern as film-dual.js). Generated 2026-12-23
   for the all-pages rollout of dual-language mode (method B:
   press-and-hold to peek at the learning language).

   DATA ACCESS (read-only; no room internals are modified)
   window.SIGNS records: en / ja are plain fields and the
   descriptive fields (hand / place / move / cap / lens /
   origin ...) are [en, ja] string pairs — hence
   PAIR_ORDER ["en","ja"]; only an en<->ja peek can pair
   them. WORLD_* data uses suffixed fields (nameEn /
   introJa / usersKo ...) and WORLD_UI is a dict of
   per-language objects. __STUDIO_DICT__ (68 keys) is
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
var PAIR_ORDER = ["en","ja"];   /* e.g. ["ja","en"]: [ja,en] text pairs */
var HARVEST = ["SIGNS", "WORLD_LANGS", "WORLD_FAMILIES", "WORLD_COMPARE", "WORLD_UI", "CATS", "VCATS"];        /* globals whose data the walker pairs */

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


/* HANDS translates its sign descriptions at the data level:
   the base records carry [en, ja] pairs, and for the other
   eight languages the page lazy-loads signs-i18n-<lang>.js
   tables (window.__SIGNS_I18N__[lang] = {signs: [...], ...})
   and rewrites the records in place to [translated, ''].
   Consequences for pairing, all honoured below:
   - the sign names are plain en / ja fields and never mutate
     -> paired directly for a ja<->en peek;
   - the descriptive fields (hand / place / move / ...) can
     pair toward a table language from the same table file,
     fetched and parsed (never executed) like SOUND's overlays;
   - toward en from a ja page (and toward ja from a table-
     language page) the originals have been consumed by the
     page's own rewrite, so those peeks stay unswitched. In ja
     mode the English line is rendered beside the Japanese one
     anyway, so nothing is lost there. */
var TABLE_LANGS = ["ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
var signTables = {};
function parseSignTable(text, lang){
  if (!text) return null;
  var i = text.indexOf('__SIGNS_I18N__["' + lang + '"]');
  if (i < 0) i = text.indexOf("__SIGNS_I18N__");
  if (i < 0) return null;
  var a = text.indexOf("{", i), b = text.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try{ return JSON.parse(text.slice(a, b + 1)); }catch(e){ return null; }
}
function fetchSignTable(lang, done){
  if (TABLE_LANGS.indexOf(lang) < 0 || signTables[lang]){ done(); return; }
  var fin = false;
  function finOnce(){ if (!fin){ fin = true; done(); } }
  setTimeout(finOnce, 1200);
  fetch("signs-i18n-" + lang + ".js").then(function(r){ return r.text(); }).then(function(t){
    signTables[lang] = parseSignTable(t, lang); finOnce();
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
function customBoot(boot){
  var c = dualCfg();
  if (c.enabled && c.learn && TABLE_LANGS.indexOf(c.learn) >= 0)
    fetchSignTable(c.learn, boot);
  else boot();
  document.addEventListener("studio-custom-change", function(){
    var n = dualCfg();
    if (n.enabled && n.learn && TABLE_LANGS.indexOf(n.learn) >= 0 &&
        !signTables[n.learn]) fetchSignTable(n.learn, function(){});
  });
}
var SIGN_FIELDS = ["hand", "place", "move", "cap", "lens", "origin", "deaf", "note"];
function customPairs(ctx, out){
  var S = G("SIGNS");
  if (!S) return;
  var tbl = signTables[ctx.learn];
  var jaEn = (ctx.primary === "ja" && ctx.learn === "en") ||
             (ctx.primary === "en" && ctx.learn === "ja");
  S.forEach(function(s, i){
    if (!s) return;
    if (jaEn){
      addPair(out, ctx.primary === "ja" ? s.ja : s.en,
                   ctx.learn === "ja" ? s.ja : s.en);
    }
    var tr = tbl && tbl.signs && tbl.signs[i];
    if (tr) SIGN_FIELDS.forEach(function(f){
      var cur = s[f];
      var p = Array.isArray(cur) ? cur[0] : null;
      if (typeof p === "string" && typeof tr[f] === "string")
        addPair(out, p, tr[f]);
    });
  });
}


var adapter = {
  room: "signs",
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
