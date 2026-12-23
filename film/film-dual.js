/* ============================================================
   STUDIO DUAL — FILM room adapter (companion snippet).
   Registers FILM's content resolver with the dual core
   (studio-dual.js, loaded from the portal root — the same
   shared-file pattern as the service worker / sw.js).
   The core path can be overridden before this script runs:
     window.StudioDualCoreBase = "../";   // default

   DATA ACCESS (read-only; no film internals are modified)
   FILM's app script is a closure, so its FILMS / UI / LANG /
   currentDetail are NOT reachable. What the page does expose
   is its data layer: window.__CINEMA_FILMS__ — the record
   array the app itself renders from (the app merges the
   lens / props / enrich side data into these very objects at
   load, so they carry every field by the time anyone reads).
   The open detail's record is identified by its poster URL
   (unique per record), falling back to a title match.

   What it maps (FILM's own fallback rules, re-run for the
   learning language):
     - card titles (.ct) and detail titles (.d-title):
       titles{lang} with dispTitle()'s fallback chain.
     - card/detail subtitles (.ct2 / .d-title2): subTitle().
     - detail body text: exact-match against the open film's
       per-language fields — overviews (overviewFor),
       synopsis (synopsisFor), memo / lens / props / nema /
       later (the <name>_i18n[LANG] || f.<name> family).
       Title pairs are offered for every source language, so
       the match works whatever FILM's title language (TLANG)
       is set to.
   KNOWN LIMIT: FILM's UI dictionary (UI[lang][key]) lives in
   the app closure and cannot be read from outside, so FILM's
   own UI labels do not take part in the pairs path. Shared
   chrome strings still switch through the core's built-in
   __STUDIO_DICT__ handling. If FILM ever exposes its UI dict
   (e.g. window.__CINEMA_UI__), the pairs() below picks it up
   automatically. Anything that does not match exactly is
   left alone, silently — the core's contract.
   ============================================================ */
(function(){
"use strict";
var BASE = (typeof window.StudioDualCoreBase === "string")
  ? window.StudioDualCoreBase : "../";
var LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];

function G(name){
  try{ return (typeof window[name] !== "undefined") ? window[name] : undefined; }
  catch(e){ return undefined; }
}
function records(){ return G("__CINEMA_FILMS__") || null; }
function filmById(id){
  var all = records();
  if (!all) return null;
  for (var i = 0; i < all.length; i++)
    if (all[i].tmdb === id) return all[i];
  return null;
}

/* ---- FILM's own render rules, re-run for an arbitrary lang ---- */
function dispTitleL(f, L){
  var ts = f.titles || {};
  return ts[L] || (L === "ja" ? (f.title_ja || f.title) : f.title) ||
         f.original_title || "";
}
function subTitleL(f, L){
  var d = dispTitleL(f, L);
  if (f.original_title && f.original_title !== d) return f.original_title;
  if (f.title && f.title !== d) return f.title;
  return "";
}
function overviewL(f, L){
  var ov = f.overviews || {};
  if (ov[L]) return ov[L];
  if (L === "ja") return f.overview_ja || f.overview_en || "";
  return f.overview_en || f.overview_ja || "";
}
function synopsisL(f, L){
  var si = f.synopsis_i18n || {};
  if (si[L]) return si[L];
  if (L === "ja" && f.synopsis_ja) return f.synopsis_ja;
  return overviewL(f, L);
}
/* FILM's scalar-field family: <name>_i18n[LANG] || f.<name> || ""
   (memoFor / lensFor / propsFor / nemaFor / laterFor share it) */
function scalarL(f, mapName, scalarName, L){
  var m = f[mapName] || {};
  return m[L] || f[scalarName] || "";
}
/* primary->learn pairs for every long text field of one record.
   Titles are paired from EVERY source language (FILM's title
   language TLANG is independent of the UI language). */
function fieldPairs(f, ctx){
  var out = [];
  function add(p, l){ if (p && l && p !== l) out.push([p, l]); }
  LANGS.forEach(function(X){
    if (X === ctx.learn) return;
    add(dispTitleL(f, X), dispTitleL(f, ctx.learn));
    add(subTitleL(f, X), subTitleL(f, ctx.learn));
  });
  add(overviewL(f, ctx.primary), overviewL(f, ctx.learn));
  add(synopsisL(f, ctx.primary), synopsisL(f, ctx.learn));
  ["memo", "lens", "props", "nema", "later"].forEach(function(nm){
    add(scalarL(f, nm + "_i18n", nm, ctx.primary),
        scalarL(f, nm + "_i18n", nm, ctx.learn));
  });
  return out;
}
function matchField(f, el, ctx){
  if (!f || !el || el.nodeType !== 1) return null;
  var txt = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (!txt) return null;
  var pairs = fieldPairs(f, ctx);
  for (var i = 0; i < pairs.length; i++){
    if (pairs[i][0].replace(/\s+/g, " ").trim() === txt) return pairs[i][1];
  }
  return null;
}
/* the open detail's record: poster URL first (unique), then title */
function detailRecord(det, ctx){
  var all = records();
  if (!all) return null;
  var img = det.querySelector(".d-poster img, .d-poster");
  var src = img ? (img.getAttribute("src") || img.getAttribute("href") || "") : "";
  var i, f;
  if (src){
    for (i = 0; i < all.length; i++)
      if (all[i].poster && src.indexOf(all[i].poster) >= 0) return all[i];
  }
  var dt = det.querySelector(".d-title");
  if (dt){
    var txt = (dt.textContent || "").replace(/\s+/g, " ").trim();
    if (txt){
      for (i = 0; i < all.length; i++){
        f = all[i];
        for (var x = 0; x < LANGS.length; x++)
          if (dispTitleL(f, LANGS[x]).replace(/\s+/g, " ").trim() === txt) return f;
      }
    }
  }
  return null;
}

var adapter = {
  room: "film",
  pairs: function(ctx){
    /* FILM's UI dict is closure-private (see header). Pick it
       up only if the page ever exposes it. */
    var UI = G("UI") || G("__CINEMA_UI__");
    if (!UI || !UI[ctx.primary] || !UI[ctx.learn]) return [];
    var out = [], src = UI[ctx.primary], dst = UI[ctx.learn];
    for (var k in src){
      if (typeof src[k] === "string" && typeof dst[k] === "string" &&
          src[k] && dst[k] && src[k] !== dst[k]) out.push([src[k], dst[k]]);
    }
    return out;
  },
  resolve: function(el, ctx){
    if (!el || el.nodeType !== 1 || !el.closest) return null;
    /* card title / subtitle (wall cards are poster-only) */
    var card = el.closest("article.card, article.wcard");
    if (card){
      var f = filmById(+card.getAttribute("data-id"));
      if (!f) return null;
      if (el.classList.contains("ct")){
        var lt = dispTitleL(f, ctx.learn);
        return (lt && lt !== el.textContent) ? lt : null;
      }
      if (el.classList.contains("ct2")){
        var st = subTitleL(f, ctx.learn);
        return (st && st !== el.textContent) ? st : null;
      }
      return matchField(f, el, ctx);
    }
    /* detail view: the open record is the scope */
    var det = el.closest("#detail");
    if (det){
      var cur = detailRecord(det, ctx);
      if (!cur) return null;
      if (el.classList.contains("d-title")){
        var dt = dispTitleL(cur, ctx.learn);
        return (dt && dt !== el.textContent) ? dt : null;
      }
      if (el.classList.contains("d-title2")){
        var dt2 = subTitleL(cur, ctx.learn);
        return (dt2 && dt2 !== el.textContent) ? dt2 : null;
      }
      return matchField(cur, el, ctx);
    }
    return null;
  }
};

function register(){
  if (window.StudioDual && typeof window.StudioDual.register === "function"){
    window.StudioDual.register(adapter);
    return true;
  }
  return false;
}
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
})();
