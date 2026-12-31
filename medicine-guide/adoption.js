/* ============================================================
   MEDICINE adoption (Lane C, 2026-12-22) — ME-1/ME-2/ME-3
   CountUp / Shift recipes: lane-c shared/recipes/recipes.js
   - ME-1: CountUp ONLY for inventory totals (ingredients / symptoms /
     study cards / supplements). Never dose, usage, age, emergency
     numbers or any other fixed clinical value.
     ME-1 fix 2026-12-30 (count audit): totals are counted from the data
     arrays and re-filled on every lazy data merge ("med-extra-merged"),
     on load, and on a bounded retry — the original one-shot sample at
     DOMContentLoaded froze partial pre-merge state (ingredients and
     study cards stuck at 0 while the cards themselves rendered).
   - ME-2: study cards keep their single existing <details> fold;
     fine-pointer hover opens it and the body rises (CSS). Tap keeps
     the native summary toggle. Quiz / detail buttons are untouched.
   - ME-3: wraps the one real checkbox input (#mineSaveChk45, rendered
     dynamically) in .uv-toggle. id / name / change handler unchanged.
   ============================================================ */
(function(){
'use strict';
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- ME-1 CountUp (shared recipe, verbatim logic) ---------- */
function fmt(n){
  var lang = (document.documentElement.lang || 'ja').replace('_','-');
  try { return new Intl.NumberFormat(lang).format(Math.round(n)); }
  catch(e){ return String(Math.round(n)); }
}
function countUp(el, target, dur){
  target = parseFloat(el.getAttribute('data-cu')) || target || 0;
  if (RM || !('requestAnimationFrame' in window)) { el.textContent = fmt(target); el.__cuState = 'done'; return; }
  if (el.__cuState === 'run') return; /* already animating; step() re-reads data-cu each frame */
  dur = dur || 950;
  el.__cuState = 'run';
  var t0 = null;
  function step(t){
    if (!t0) t0 = t;
    /* Retarget every frame: if fillCounts() corrected data-cu after a late
       data merge, the running animation lands on the corrected value. */
    var tgt = parseFloat(el.getAttribute('data-cu')) || target;
    var p = Math.min(1, (t - t0) / dur);
    var e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(tgt * e);
    if (p < 1) requestAnimationFrame(step);
    else { el.textContent = fmt(tgt); el.__cuState = 'done'; }
  }
  requestAnimationFrame(step);
}
function initCountUps(root){
  /* Observe the stat tiles themselves, not only elements that already carry
     data-cu: a tile whose total arrives with a late data merge gains its
     data-cu after init, and must still animate when scrolled into view. */
  var els = (root || document).querySelectorAll('[data-cu], [data-ad-count]');
  if (!('IntersectionObserver' in window)) {
    els.forEach(function(el){ var v = parseFloat(el.getAttribute('data-cu')) || 0; if (v > 0) countUp(el, v); });
    return;
  }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(en){
      if (!en.isIntersecting) return;
      var v = parseFloat(en.target.getAttribute('data-cu')) || 0;
      if (v > 0) { countUp(en.target, v); io.unobserve(en.target); }
      /* No total yet: stay observed. fillCounts() also starts the tile
         directly when a merge lands while it is on screen. */
    });
  }, { threshold: .35 });
  els.forEach(function(el){ io.observe(el); });
}
function tileVisible(el){
  if (!el.getClientRects || !el.getClientRects().length) return false;
  var r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < (window.innerHeight || 0) && r.right > 0 && r.left < (window.innerWidth || 0);
}

/* Fill inventory totals from the page's own live data arrays.
   Counted from data, never from the DOM: the study list is built lazily,
   so a DOM sample taken before it exists reads 0 even though the cards
   are on their way. renderStudy() builds exactly one .study-card per
   ING / XING entry into #studyList, so the study-card total IS the
   ingredient total, counted from the same arrays.
   The guide's data arrives in lazy groups (core-data.js ensureExtra);
   a total sampled before its group merges is 0 or partial and must be
   re-filled when the merge lands — see the wiring in init(). */
function fillCounts(){
  var ing = 0, sym = 0, supp = 0, cards = 0;
  try { if (typeof ING !== 'undefined') ing += ING.length; } catch(e){}
  try { if (typeof XING !== 'undefined') ing += XING.length; } catch(e){}
  try { if (typeof SYMPTOMS !== 'undefined') sym = SYMPTOMS.length; } catch(e){}
  try { if (window.__SUPP__) supp = window.__SUPP__.length; } catch(e){}
  if (!supp) { try { if (typeof SUPP47 !== 'undefined') supp = SUPP47.length; } catch(e){} }
  cards = ing;
  var map = { ing: ing, sym: sym, supp: supp, cards: cards };
  var settled = ing > 0 && sym > 0 && supp > 0;
  document.querySelectorAll('[data-ad-count]').forEach(function(el){
    var v = map[el.getAttribute('data-ad-count')];
    if (!(v > 0)) return;
    var prev = parseFloat(el.getAttribute('data-cu')) || 0;
    if (v === prev && el.__cuState) return;
    el.setAttribute('data-cu', String(v));
    if (el.__cuState === 'done') {
      /* Already counted up to a stale total: correct the figure in place. */
      el.textContent = fmt(v);
    } else if (el.__cuState !== 'run' && tileVisible(el)) {
      countUp(el, v);
    }
  });
  return settled;
}

/* ---------- ME-1b Stat tiles act as tabs ----------
   Each inventory tile jumps to the place that holds its information,
   riding the page's own tab buttons (a real .click(), so the selected
   tab state stays in sync). Tiles whose information is the list in
   the same view scroll to that list instead. */
function statGoTab(viewId){
  var tab = document.querySelector('.tab[data-view="' + viewId + '"]');
  if (tab) tab.click();
}
function statScroll(el){
  if (!el) return;
  try { el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
  catch(e){ el.scrollIntoView(); }
}
function statGo(tile){
  var num = tile.querySelector('[data-ad-count]');
  var kind = num ? num.getAttribute('data-ad-count') : '';
  var view = tile.closest ? tile.closest('.view') : null;
  var vid = view ? view.id : '';
  if (kind === 'ing') {
    if (vid === 'view-lib') statScroll(document.getElementById('libList'));
    else statGoTab('view-lib');
  } else if (kind === 'sym') {
    statGoTab('view-check');
  } else if (kind === 'cards') {
    statScroll(document.getElementById('studyList') || document.getElementById('studySearch'));
  } else if (kind === 'supp') {
    statGoTab('view-supp');
  }
}
function initStatTabs(){
  document.querySelectorAll('.ad-stat').forEach(function(tile){
    if (tile.__statWired) return;
    tile.__statWired = true;
    tile.setAttribute('data-goto', '1');
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    tile.addEventListener('click', function(){ statGo(tile); });
    tile.addEventListener('keydown', function(ev){
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); statGo(tile); }
    });
  });
}

/* ---------- ME-2 Shift: hover opens the study card's own fold ---------- */
function initShift(){
  var list = document.getElementById('studyList');
  if (!list) return;
  if (FINE) {
    list.addEventListener('pointerover', function(ev){
      var card = ev.target.closest ? ev.target.closest('.study-card.ad-shift') : null;
      if (card && !card.open) card.open = true;
    });
  }
  /* Touch / click: the native <summary> toggle already opens the fold;
     nothing extra is layered on top (no double fold). */
}

/* ---------- ME-3: wrap real checkbox inputs in .uv-toggle ---------- */
function wrapToggle(input){
  if (!input || input.parentElement && input.parentElement.classList.contains('uv-toggle')) return;
  var span = document.createElement('span');
  span.className = 'uv-toggle';
  input.parentElement.insertBefore(span, input);
  span.appendChild(input);
}
function wrapAllToggles(){
  var chk = document.getElementById('mineSaveChk45');
  if (chk) wrapToggle(chk);
}
function initToggles(){
  wrapAllToggles();
  if ('MutationObserver' in window) {
    var mo = new MutationObserver(function(){ wrapAllToggles(); });
    mo.observe(document.body, { childList: true, subtree: true });
  }
}

function init(){
  var settled = fillCounts();
  initCountUps(document);
  initStatTabs();
  initShift();
  initToggles();
  /* The totals' data groups merge lazily and asynchronously after first
     paint (core-data.js ensureExtra / "med-extra-merged"). A one-shot
     sample at DOMContentLoaded freezes whatever partial state it caught
     (ingredients 0 on the 2026-12-30 device report). Re-fill on every
     merge event, on window load, and on a bounded retry until every
     total is present. */
  window.addEventListener('med-extra-merged', function(){ fillCounts(); });
  window.addEventListener('load', function(){ fillCounts(); });
  if (!settled) {
    var tries = 0;
    var iv = setInterval(function(){
      tries++;
      if (fillCounts() || tries >= 20) clearInterval(iv);
    }, 700);
  }
}
window.MedicineAdoption = { init: init, countUp: countUp, fillCounts: fillCounts, initStatTabs: initStatTabs };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
