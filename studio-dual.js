/* ============================================================
   STUDIO DUAL — dual-language study mode, method B
   (press-and-hold to peek at the learning language).
   Approved by Ryuichi, 2026-12-22 (方式B：長押しで切り替わる).

   BEHAVIOUR
     Normally the page shows the primary language only; the
     settled design is untouched. While the reader presses and
     holds a text block, that block alone switches to the
     learning language; releasing restores the primary text
     exactly. Nothing is translated on the fly and nothing is
     machine-generated: every swapped string comes from the
     page's own 10-language data (the shared chrome dictionary
     window.__STUDIO_DICT__, the room's own UI dictionary, or
     the room's content records via a room adapter). A block
     whose learning-language string cannot be found simply
     does not switch — silently, never a guessed fallback.

   SETTINGS (shared convention store, owned by the customize
   module on the portal; this file only reads it):
     localStorage "studio-custom-v1" -> "dual":
       { "enabled": true|false, "learn": null|langCode }
     The primary language is the page's current language
     (window.__studioLang() / localStorage "studio-lang").
     If learn is unset or equals the primary language, the
     mode is inert.

   CONFLICT RULES (settled specs win)
     - Portal cards (.doors a.card): long-press belongs to the
       customize edit mode (550ms). Dual NEVER claims a press
       inside a portal card.
     - While the portal edit mode is active (body.scz-editing)
       dual is fully inert.
     - The customize settings section (.scz-settings) is not
       dual-pressable (it is the control panel for this mode).
     - Form controls (input/textarea/select) are never claimed.
     - A press that turns into a scroll (>10px move) is
       cancelled before anything changes; this layer never
       preventDefault()s a move, so it can never steal a scroll.
     - A release after a successful swap has its click
       swallowed, so holding a card title never opens it.

   ROOM ADAPTER CONTRACT (same shape as film-defaults.js:
   a small per-room snippet registers one adapter object)
     window.StudioDual.register({
       room: "film",
       // optional: exact-match UI pairs for THIS room, as
       // [[primaryText, learnText], ...] for the given pair.
       pairs: function(ctx){ return [...]; },
       // optional: content resolver. Called for the pressed
       // element and each ancestor (innermost first). Return
       // the learning-language string for that element, or
       // null to pass. ctx = {primary, learn}.
       resolve: function(el, ctx){ return null; }
     });
   Resolution order for a pressed block:
     1. data-i18n element + window.__STUDIO_DICT__ (built-in,
        works on every page that carries the shared chrome;
        swaps text nodes exactly the way the chrome itself
        distributes a language over the element's own nodes).
     2. Adapter resolve() (room content records).
     3. Exact-match pairs (built-in chrome dictionary +
        portal "T" table + every adapter's pairs()).
   Plain-text swaps require the block to contain text nodes
   only; richer blocks are left alone unless path 1 applies.

   This file is idempotent and safe to load on any page:
   with the mode OFF (the default) it installs no listeners
   and changes nothing.

   2026-12-23 real-device fix: on iOS/WebKit the native text
   selection could win the long-press (selection handles
   appeared, no language switch). Defence is now layered:
   (1) studio-dual.css pre-arms user-select:none +
   touch-callout:none on text elements while the mode is ON,
   before any touch; (2) a live press marks the target's
   whole ancestor chain .scz-dual-press; (3) selectstart is
   preventDefault()ed while a press is live.
   ============================================================ */
(function(){
"use strict";
if (window.StudioDual && window.StudioDual.v === 1) return;

var KEY = "studio-custom-v1";
var LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];
var HOLD_MS = 380;      /* edit mode on the portal is 550ms and
                           owns its own targets; 380ms makes the
                           peek feel immediate everywhere else */
var MOVE_TOL = 10;      /* px of travel before a press is a scroll */
var MAX_TEXT = 6000;    /* blocks longer than this are containers,
                           not text blocks */

var adapters = [];

function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function cfg(){
  try{
    var s = JSON.parse(lsGet(KEY) || "null");
    var d = (s && typeof s === "object" && s.v === 1 && s.dual) || {};
    return { enabled: d.enabled === true,
             learn: (LANGS.indexOf(d.learn) >= 0) ? d.learn : null };
  }catch(e){ return { enabled:false, learn:null }; }
}
function primaryLang(){
  try{
    if (typeof window.__studioLang === "function"){
      var l = window.__studioLang();
      if (LANGS.indexOf(l) >= 0) return l;
    }
  }catch(e){}
  var v = lsGet("studio-lang");
  if (LANGS.indexOf(v) >= 0) return v;
  var dl = (document.documentElement.getAttribute("lang") || "").toLowerCase();
  if (dl.indexOf("zh") === 0) return (dl.indexOf("hant") >= 0 || dl.indexOf("-tw") >= 0 || dl.indexOf("-hk") >= 0) ? "zht" : "zh";
  if (LANGS.indexOf(dl.slice(0,2)) >= 0) return dl.slice(0,2);
  return "ja";
}
function active(){
  var c = cfg();
  if (!c.enabled || !c.learn) return null;
  var p = primaryLang();
  if (c.learn === p) return null;
  if (document.body && document.body.classList.contains("scz-editing")) return null;
  return { primary:p, learn:c.learn };
}

/* ---------------- text-node helpers (chrome-compatible) -------- */
function primaryNodes(el){
  var out = [];
  Array.prototype.forEach.call(el.childNodes, function(n){
    if (n.nodeType === 3) out.push(n);
    else if (n.nodeType === 1 && !n.hasAttribute("lang") &&
             !n.hasAttribute("data-i18n") && !n.hasAttribute("data-ja2"))
      out.push.apply(out, primaryNodes(n));
  });
  return out;
}
function isPlainText(el){
  var ok = true;
  Array.prototype.forEach.call(el.childNodes, function(n){
    if (n.nodeType !== 3) ok = false;
  });
  return ok;
}
function blockText(el){
  var s = (el.textContent || "").replace(/\s+/g, " ").trim();
  return s;
}

/* ---------------- swap state ---------------- */
var press = null;      /* {id, x, y, block, timer, swapped, restore} */
var suppressUntil = 0, suppressBlock = null;

function restorePress(){
  if (!press) return;
  if (press.timer){ clearTimeout(press.timer); press.timer = null; }
  if (press.swapped && press.restore){
    try{ press.restore(); }catch(e){}
  }
  if (press.block){
    press.block.classList.remove("scz-dual-show");
    press.block.classList.remove("scz-dual-press");
    press.block.removeAttribute("lang");
  }
  if (press.chain) press.chain.forEach(function(n){
    if (n && n.classList) n.classList.remove("scz-dual-press");
  });
  if (press.pressedEl) press.pressedEl.classList.remove("scz-dual-press");
  press = null;
}
function endPress(){
  var wasSwapped = !!(press && press.swapped);
  var blk = press && press.block;
  restorePress();
  if (wasSwapped && blk){
    suppressUntil = Date.now() + 600;
    suppressBlock = blk;
  }
}

/* ---------------- resolution ---------------- */
function chromeEntry(el){
  var key = el.getAttribute && el.getAttribute("data-i18n");
  if (!key) return null;
  var D = window.__STUDIO_DICT__;
  if (!D || !D[key]) return null;
  return { key:key, entry:D[key], rich: el.hasAttribute("data-i18n-rich") };
}
/* Returns a restore function after swapping el, or null. */
function swapChrome(el, ce, ctx){
  var entry = ce.entry, learnText = entry[ctx.learn];
  if (typeof learnText !== "string" || !learnText) return null;
  if (ce.rich){
    /* the chrome restores the designed HTML verbatim for ja/en
       and uses the plain dictionary text for other languages;
       mirror that: if both languages take the verbatim path
       there is nothing to switch. */
    var primaryVerbatim = (ctx.primary === "ja" || ctx.primary === "en");
    var learnVerbatim = (ctx.learn === "ja" || ctx.learn === "en");
    if (primaryVerbatim && learnVerbatim) return null;
    if (learnVerbatim) return null; /* cannot reconstruct the
                                       designed HTML from here */
    var origHTML = el.innerHTML;
    if (el.textContent === learnText) return null;
    el.textContent = learnText;
    return function(){ el.innerHTML = origHTML; };
  }
  var nodes = primaryNodes(el);
  if (!nodes.length) return null;
  var saved = nodes.map(function(n){ return n.nodeValue; });
  var orns = Array.prototype.slice.call(el.querySelectorAll('[lang="ja"],[data-ja2]'));
  var ornSaved = orns.map(function(x){ return x.style.display; });
  var joined = saved.join("");
  if (joined === learnText) return null;
  nodes.forEach(function(n, i){ n.nodeValue = (i === 0) ? learnText : ""; });
  if (ctx.learn !== "ja") orns.forEach(function(x){ x.style.display = "none"; });
  return function(){
    nodes.forEach(function(n, i){ if (saved[i] !== undefined) n.nodeValue = saved[i]; });
    orns.forEach(function(x, i){ x.style.display = ornSaved[i] || ""; });
  };
}
var pairCache = { sig:"", map:null };
function pairsMap(ctx){
  var sig = ctx.primary + ">" + ctx.learn + "|" + adapters.length;
  if (pairCache.sig === sig && pairCache.map) return pairCache.map;
  var map = {}, ambiguous = {};
  function add(p, l){
    if (typeof p !== "string" || typeof l !== "string" || !p || !l || p === l) return;
    var key = p.replace(/\s+/g, " ").trim();   /* keys are stored
      whitespace-normalized, matching blockText() at lookup time */
    if (!key || ambiguous[key]) return;
    if (map[key] !== undefined && map[key] !== l){ delete map[key]; ambiguous[key] = 1; return; }
    map[key] = l;
  }
  var D = window.__STUDIO_DICT__;
  if (D) for (var k in D){ var e = D[k]; if (e) add(e[ctx.primary], e[ctx.learn]); }
  var T = window.T;
  if (T && typeof T === "object")
    for (var k2 in T){ var e2 = T[k2]; if (e2) add(e2[ctx.primary], e2[ctx.learn]); }
  adapters.forEach(function(a){
    if (typeof a.pairs !== "function") return;
    var ps = [];
    try{ ps = a.pairs(ctx) || []; }catch(e){}
    ps.forEach(function(pr){ if (pr) add(pr[0], pr[1]); });
  });
  pairCache = { sig:sig, map:map };
  return map;
}
/* One candidate element: chrome path, then adapters (walking
   up from the candidate), then the pairs path on the candidate
   itself. Returns true when something switched. */
function tryCandidate(el, ctx){
  /* 1. chrome data-i18n path (element or nearest marked ancestor) */
  var n = el;
  while (n && n !== document.body){
    var ce = chromeEntry(n);
    if (ce){
      var r = swapChrome(n, ce, ctx);
      if (r){ press.block = n; press.restore = r; return true; }
      break; /* one marked scope per candidate; if it cannot
                switch, looser paths for this candidate still run */
    }
    n = n.parentElement;
  }
  /* 2. adapter content resolvers, innermost first */
  n = el;
  while (n && n !== document.body){
    for (var i = 0; i < adapters.length; i++){
      var a = adapters[i];
      if (typeof a.resolve !== "function") continue;
      var txt = null;
      try{ txt = a.resolve(n, ctx); }catch(e){}
      if (typeof txt === "string" && txt){
        if (!isPlainText(n)) continue;
        var cur = n.textContent;
        if (cur === txt) continue;
        if (cur.replace(/\s+/g, " ").trim().length > MAX_TEXT) continue;
        (function(node, orig, next){
          node.textContent = next;
          press.restore = function(){ node.textContent = orig; };
        })(n, cur, txt);
        press.block = n;
        return true;
      }
    }
    n = n.parentElement;
  }
  /* 3. exact-match pairs on the candidate itself */
  if (isPlainText(el)){
    var bt = blockText(el);
    if (bt && bt.length <= MAX_TEXT){
      var map = pairsMap(ctx);
      var lt = map[bt];
      if (lt && lt !== el.textContent){
        var orig2 = el.textContent;
        el.textContent = lt;
        press.block = el;
        press.restore = function(){ el.textContent = orig2; };
        return true;
      }
    }
  }
  return false;
}
/* Resolution works on a candidate list, in priority order:
   the elements actually under the finger at swap time first
   (the hit stack — layout may have shifted since pointerdown,
   and a press beside a marked child still lands on the
   container), then the pointerdown target itself. */
function trySwap(el, ctx){
  var seen = [], cands = [];
  function push(c){
    if (c && c.nodeType === 1 && seen.indexOf(c) < 0 && !excluded(c)){
      seen.push(c); cands.push(c);
    }
  }
  if (press){
    var stack = [];
    try{ stack = document.elementsFromPoint(press.x, press.y) || []; }catch(e){}
    /* a marked block whose box contains the press point comes
       first: an inline data-i18n element can wrap across lines,
       and a press in the gap between its line fragments lands
       on the parent even though it is inside the block's box */
    for (var si = 0; si < Math.min(stack.length, 4); si++){
      var host = stack[si];
      if (!host.querySelectorAll) continue;
      var marked = host.querySelectorAll("[data-i18n]");
      for (var mi = 0; mi < marked.length; mi++){
        var r = marked[mi].getBoundingClientRect();
        if (press.x >= r.left && press.x <= r.right &&
            press.y >= r.top && press.y <= r.bottom) push(marked[mi]);
      }
    }
    stack.forEach(push);
  }
  push(el);
  for (var i = 0; i < cands.length; i++){
    if (tryCandidate(cands[i], ctx)) return true;
  }
  return false;
}

/* ---------------- press handling ---------------- */
function excluded(target){
  if (!target || target.nodeType !== 1) return true;
  if (target.closest("input, textarea, select")) return true;
  if (target.closest(".scz-settings")) return true;   /* control panel */
  if (target.closest(".doors a.card")) return true;   /* portal cards:
                                                         edit mode owns
                                                         their long-press */
  if (target.closest(".scz-badge, .scz-editbar")) return true;
  return false;
}
function onDown(e){
  if (press) return;
  if (e.button !== undefined && e.button > 0) return; /* primary button / touch */
  var ctx = active();
  if (!ctx) return;
  if (excluded(e.target)) return;
  var el = e.target;
  press = { id: e.pointerId, x: e.clientX, y: e.clientY,
            pressedEl: el, block: null, swapped: false, restore: null,
            timer: null, chain: [] };
  /* suppress the iOS callout / selection for this press from
     the start: mark the pressed element AND its ancestor
     chain. WebKit may consult any element above the touched
     text when it decides selectability, so every link of the
     chain carries the suppression for the duration of the
     press. (The mode-on CSS pre-arm in studio-dual.css is the
     primary defence; this chain covers elements outside its
     selector list. Added 2026-12-23 for the real-device
     defect where the native selection won the long-press.) */
  var cn = el;
  while (cn && cn !== document.body && press.chain.length < 12){
    if (cn.classList) cn.classList.add("scz-dual-press");
    press.chain.push(cn);
    cn = cn.parentElement;
  }
  press.timer = setTimeout(function(){
    if (!press) return;
    press.timer = null;
    /* resolution re-hit-tests at the press point (see trySwap):
       layout may have shifted under the finger since pointerdown */
    var ok = false;
    try{ ok = trySwap(el, ctx); }catch(err){ ok = false; }
    if (ok && press){
      press.swapped = true;
      press.block.classList.add("scz-dual-press");
      press.block.classList.add("scz-dual-show");
      press.block.setAttribute("lang", ctx.learn);
      try{ if (navigator.vibrate) navigator.vibrate(8); }catch(err){}
    } else {
      restorePress();
    }
  }, HOLD_MS);
}
function onMove(e){
  if (!press || e.pointerId !== press.id) return;
  if (Math.abs(e.clientX - press.x) > MOVE_TOL ||
      Math.abs(e.clientY - press.y) > MOVE_TOL){
    /* it became a scroll (or a drag): hand the gesture back.
       We never preventDefault a move, so scrolling is free. */
    restorePress();
  }
}
function onUp(e){
  if (!press || (e && e.pointerId !== undefined && e.pointerId !== press.id)) return;
  endPress();
}
document.addEventListener("pointerdown", onDown, true);
document.addEventListener("pointermove", onMove, { passive:true, capture:true });
["pointerup", "pointercancel"].forEach(function(ev){
  document.addEventListener(ev, onUp, true);
});
window.addEventListener("blur", function(){ onUp({}); });
document.addEventListener("click", function(e){
  if (Date.now() < suppressUntil && suppressBlock){
    var t = e.target;
    if (t === suppressBlock || suppressBlock.contains(t) ||
        (t && t.nodeType === 1 && t.contains(suppressBlock))){
      e.preventDefault(); e.stopPropagation();
    }
  }
}, true);
document.addEventListener("contextmenu", function(e){
  /* a long-press on Android/Chrome raises a context menu; while
     a dual press is live (pending or swapped) it belongs to us */
  if (press) { e.preventDefault(); }
}, true);
document.addEventListener("selectstart", function(e){
  /* JS backstop for the same defect: while a dual press is live
     (pending or swapped), a native text selection must never
     begin. The CSS pre-arm stops the gesture recognisers; this
     stops selection that starts from the DOM side. Outside a
     live press this listener does nothing. */
  if (press) { e.preventDefault(); }
}, true);

/* reflect ON state on <html> so the CSS can pre-arm callout
   suppression on candidate text while the mode is enabled */
function reflect(){
  var on = !!active();
  document.documentElement.classList.toggle("scz-dual-on", on);
}
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", reflect);
else reflect();
window.addEventListener("storage", function(e){
  if (e.key === KEY || e.key === "studio-lang") reflect();
});
document.addEventListener("studio-custom-change", reflect);

window.StudioDual = {
  v: 1,
  register: function(a){ if (a && typeof a === "object"){ adapters.push(a); pairCache.map = null; } },
  config: cfg,
  primary: primaryLang,
  _adapters: adapters
};
})();
