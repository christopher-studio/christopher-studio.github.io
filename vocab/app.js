/* VOCAB app — wall + search + detail (history stack) + flashcards + long-press dual language.
   Data: window.VOCAB_DATA (harvested real names; missing languages stay missing). */
(function(){
'use strict';
var LANGS = window.VOCAB_LANGS, UI = window.VOCAB_UI, GN = {};
window.VOCAB_GENRES.forEach(function(g){ GN[g.k] = g; });
var DATA = window.VOCAB_DATA || [];
var byVid = {};
DATA.forEach(function(e){ byVid[e.vid] = e; });

var lang = localStorage.getItem('vocab-lang') || 'ja';
if (LANGS.indexOf(lang) < 0) lang = 'ja';
var learn = localStorage.getItem('vocab-learn') || 'en';
if (LANGS.indexOf(learn) < 0 || learn === lang) learn = (lang === 'en' ? 'ja' : 'en');
var dual = null;           // learn language while long-pressing
var mode = 'book';
var hist = [];             // detail history stack of vids

function T(key){ var s = UI[key]; return (s && (s[lang] || s.en || s.ja)) || key; }
function dispLang(){ return dual || lang; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

/* name resolution: requested language first, then en, then ja, then any recorded language */
function nameFor(e, want){
  if (e.n[want]) return { t: e.n[want], l: want };
  var order = ['en','ja','ko','es','fr','zh','zht','pt','de','it'];
  for (var i = 0; i < order.length; i++) if (e.n[order[i]]) return { t: e.n[order[i]], l: order[i] };
  return { t: '', l: want };
}
function norm(s){
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
}
/* search index + cross-room relation index */
var searchIdx = {}, relIdx = {};
DATA.forEach(function(e){
  var parts = [];
  LANGS.forEach(function(L){ if (e.n[L]) parts.push(e.n[L]); });
  (e.a || []).forEach(function(a){ parts.push(a); });
  searchIdx[e.vid] = norm(parts.join(' \u0001 '));
  ['ja','en'].forEach(function(L){
    if (e.n[L]){ var k = norm(e.n[L]); (relIdx[k] = relIdx[k] || []).push(e.vid); }
  });
});

/* ---------- header / static i18n ---------- */
var $ = function(id){ return document.getElementById(id); };
function fillLangSel(sel, val){
  sel.innerHTML = LANGS.map(function(L){ return '<option value="' + L + '"' + (L === val ? ' selected' : '') + '>' + esc(window.VOCAB_LANG_NAMES[L]) + '</option>'; }).join('');
}
function applyStatic(){
  document.documentElement.lang = lang === 'zht' ? 'zh-Hant' : lang;
  document.title = T('title') + ' · Christopher Studio';
  $('roomTitle').textContent = T('title');
  $('tagline').textContent = T('tagline');
  $('totalCount').textContent = DATA.length.toLocaleString() + ' ' + T('wordsUnit');
  $('search').placeholder = T('searchPh');
  $('learnLab').textContent = T('learnLang');
  $('modeBook').textContent = T('bookMode');
  $('modeCard').textContent = T('cardMode');
  $('holdHint').textContent = T('holdHint');
  $('aboutTitle').textContent = T('about');
  $('aboutText').textContent = T('aboutText');
  $('footCount').textContent = DATA.length.toLocaleString() + ' ' + T('wordsUnit') + ' · 10 ' + (UI.langsWord ? '' : '') ;
  $('genreLab').textContent = T('genre');
  $('shuffleBtn').textContent = T('shuffle');
  $('prevBtn').textContent = T('prev');
  $('nextBtn').textContent = T('next');
  $('ffHint').textContent = T('flip');
  $('closeBtn').textContent = T('close');
  $('backBtn').textContent = '← ' + T('back');
  fillLangSel($('langSel'), lang); fillLangSel($('learnSel'), learn);
  var dg = $('deckGenre');
  dg.innerHTML = window.VOCAB_GENRES.map(function(g){
    return '<option value="' + g.k + '">' + esc(g.n[lang] || g.n.en) + '</option>';
  }).join('');
  if (deck.genre) dg.value = deck.genre;
}

/* ---------- tiles ---------- */
function dotsHTML(e){
  return '<span class="dots" aria-hidden="true">' + LANGS.map(function(L){ return '<i class="' + (e.n[L] ? 'f' : '') + '"></i>'; }).join('') + '</span>';
}
/* second line on every tile: the word in the learn language, always shown.
   No fallback: a language the source never recorded is shown honestly as not recorded.
   Hidden only when the displayed main language already is the learn language. */
function learnLineHTML(e){
  if (dispLang() === learn) return '';
  var v = e.n[learn];
  if (v) return '<span class="tl2">' + esc(v) + '</span>';
  return '<span class="tl2 miss">— ' + esc(T('notRecorded')) + ' · ' + esc(window.VOCAB_LANG_NAMES[learn]) + '</span>';
}
function tileHTML(e){
  var w = nameFor(e, dispLang()), g = GN[e.g];
  return '<button class="tile" data-vid="' + e.vid + '" style="--gc:' + g.c + '">' +
    (w.l !== dispLang() ? '<span class="tlang">' + w.l.toUpperCase() + '</span>' : '') +
    '<span class="tw">' + esc(w.t) + '</span>' + learnLineHTML(e) + dotsHTML(e) +
    '<span class="ts">' + esc(g.n[lang] || g.n.en) + (e.s ? ' · ' + esc(e.s) : '') + '</span></button>';
}
function renderWallInto(el, list, shown){
  el.innerHTML = list.slice(0, shown).map(tileHTML).join('');
}

/* ---------- genre sections ---------- */
var genreEntries = {};
window.VOCAB_GENRES.forEach(function(g){ genreEntries[g.k] = []; });
DATA.forEach(function(e){ if (genreEntries[e.g]) genreEntries[e.g].push(e); });
var secState = {};   // genre -> {open, shown}
var CHUNK = 120;
function buildSections(){
  var host = $('genreList'); host.innerHTML = '';
  window.VOCAB_GENRES.forEach(function(g, gi){
    var list = genreEntries[g.k];
    secState[g.k] = { open: gi === 0, shown: Math.min(CHUNK, list.length) };
    var sec = document.createElement('section');
    sec.className = 'gsec' + (gi === 0 ? ' open' : ''); sec.id = 'sec-' + g.k; sec.style.setProperty('--gc', g.c);
    sec.innerHTML =
      '<button class="sec-head" aria-expanded="' + (gi === 0) + '">' +
        '<span class="motif" style="background:' + g.c + '"><svg><use href="#m-' + g.m + '"/></svg></span>' +
        '<h2>' + esc(g.n[lang] || g.n.en) + '</h2>' +
        '<span class="sec-count">' + list.length.toLocaleString() + ' ' + T('wordsUnit') + '</span>' +
        '<svg class="sec-chev" width="18" height="18" viewBox="0 0 24 24"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<div class="sec-body"><div class="wall"></div>' +
      '<button class="morebtn" hidden>' + T('showMore') + '</button></div>';
    host.appendChild(sec);
    var head = sec.querySelector('.sec-head'), wall = sec.querySelector('.wall'), more = sec.querySelector('.morebtn');
    function paint(){
      renderWallInto(wall, list, secState[g.k].shown);
      more.hidden = secState[g.k].shown >= list.length;
    }
    if (gi === 0) paint();
    head.addEventListener('click', function(){
      var st = secState[g.k]; st.open = !st.open;
      sec.classList.toggle('open', st.open);
      head.setAttribute('aria-expanded', st.open);
      if (st.open && !wall.innerHTML) paint();
    });
    more.addEventListener('click', function(){
      secState[g.k].shown = Math.min(list.length, secState[g.k].shown + CHUNK); paint();
    });
    sec._paint = paint;
  });
}
function repaintOpenWalls(){
  document.querySelectorAll('.gsec.open .wall').forEach(function(w){ var sec = w.closest('.gsec'); if (sec && sec._paint) sec._paint(); });
  if (!$('resultsSec').hidden) paintResults();
}

/* ---------- search ---------- */
var resList = [], resShown = 0, RESCHUNK = 200;
function paintResults(){
  renderWallInto($('resultsWall'), resList, resShown);
  $('resultsMore').hidden = resShown >= resList.length;
  $('resultsCount').textContent = resList.length.toLocaleString() + ' ' + T('results');
}
function doSearch(q){
  q = norm(q);
  var sec = $('resultsSec');
  if (!q){ sec.hidden = true; $('genreList').style.display = ''; return; }
  resList = DATA.filter(function(e){ return searchIdx[e.vid].indexOf(q) >= 0; });
  resShown = Math.min(RESCHUNK, resList.length);
  $('resultsTitle').textContent = resList.length ? T('results') : T('noResults');
  sec.hidden = false; $('genreList').style.display = 'none';
  paintResults();
}
$('resultsMore').addEventListener('click', function(){ resShown = Math.min(resList.length, resShown + RESCHUNK); paintResults(); });
var searchTimer = null;
$('search').addEventListener('input', function(ev){
  clearTimeout(searchTimer);
  searchTimer = setTimeout(function(){ doSearch(ev.target.value); }, 90);
});

/* ---------- detail modal + history stack ---------- */
function relatedEntries(e){
  var seen = {}, out = [];
  ['ja','en'].forEach(function(L){
    if (!e.n[L]) return;
    (relIdx[norm(e.n[L])] || []).forEach(function(vid){
      if (vid !== e.vid && !seen[vid]){ seen[vid] = 1; out.push(byVid[vid]); }
    });
  });
  return out.slice(0, 24);
}
function openDetail(vid, push){
  var e = byVid[vid]; if (!e) return;
  if (push !== false) hist.push(vid);
  var g = GN[e.g];
  var rows = LANGS.map(function(L){
    var v = e.n[L];
    return '<tr class="' + (L === lang ? 'cur' : '') + '"><th>' + esc(window.VOCAB_LANG_NAMES[L]) + '</th>' +
      (v ? '<td>' + esc(v) + '</td>' : '<td class="miss">— ' + T('notRecorded') + '</td>') + '</tr>';
  }).join('');
  var rel = relatedEntries(e);
  $('modalBody').innerHTML =
    '<div class="d-genre" style="--gc:' + g.c + '"><span class="motif" style="background:' + g.c + '"><svg><use href="#m-' + g.m + '"/></svg></span>' +
      esc(g.n[lang] || g.n.en) + ' · ' + esc(window.VOCAB_ROOM_NAMES[e.r] || e.r) + '</div>' +
    '<div class="d-word">' + esc(nameFor(e, dispLang()).t) + '</div>' +
    (e.s ? '<div class="d-sub">' + esc(e.s) + '</div>' : '') +
    '<div class="d-sec">' + T('allLangs') + '</div>' +
    '<table class="langtab">' + rows + '</table>' +
    ((e.a && e.a.length) ? '<div class="d-sec">' + T('aliases') + '</div><div class="aliasrow">' +
      e.a.map(function(a){ return '<span class="aliaschip">' + esc(a) + '</span>'; }).join('') + '</div>' : '') +
    '<div class="d-sec">' + T('source') + '</div>' +
    '<div class="srcbox"><span class="sb-t"><b>' + esc(window.VOCAB_ROOM_NAMES[e.r] || e.r) + '</b> · ' + T('sourceId') + ': ' + esc(e.sid) + '</span>' +
      '<a class="srclink" href="' + esc(window.VOCAB_ROOM_URLS[e.r] || '../') + '">' + T('openRoom') + '</a></div>' +
    (rel.length ? '<div class="d-sec">' + T('related') + '</div><div>' +
      rel.map(function(r){ var rg = GN[r.g]; return '<button class="relchip" data-vid="' + r.vid + '" style="--gc:' + rg.c + '"><small>' + esc((rg.n[lang] || rg.n.en)) + '</small>' + esc(nameFor(r, dispLang()).t) + '</button>'; }).join('') + '</div>' : '');
  $('backBtn').hidden = hist.length < 2;
  $('modalWrap').hidden = false;
  document.body.style.overflow = 'hidden';
  $('modalBody').parentElement.scrollTop = 0;
}
function closeDetail(){
  hist = []; $('modalWrap').hidden = true; document.body.style.overflow = '';
}
$('closeBtn').addEventListener('click', closeDetail);
$('modalBack').addEventListener('click', closeDetail);
$('backBtn').addEventListener('click', function(){
  if (hist.length > 1){ hist.pop(); openDetail(hist[hist.length - 1], false); $('backBtn').hidden = hist.length < 2; }
});
document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape' && !$('modalWrap').hidden) closeDetail(); });
document.addEventListener('click', function(ev){
  var t = ev.target.closest('[data-vid]');
  if (t){ if (suppressClick){ suppressClick = false; return; } openDetail(t.getAttribute('data-vid')); }
});

/* ---------- flashcards ---------- */
var deck = { genre: window.VOCAB_GENRES[0].k, list: [], idx: 0, flipped: false };
function buildDeck(){
  deck.list = genreEntries[deck.genre].filter(function(e){ return e.n[lang] || e.n.en || e.n.ja; });
  deck.idx = 0; deck.flipped = false; paintCard();
}
function paintCard(){
  var e = deck.list[deck.idx]; if (!e) return;
  var g = GN[e.g];
  $('fcard').classList.toggle('flipped', deck.flipped);
  $('ffGenre').textContent = (g.n[lang] || g.n.en) + ' · ' + (window.VOCAB_LANG_NAMES[lang]);
  var fw = nameFor(e, lang);
  $('ffWord').textContent = fw.t; $('ffWord').classList.remove('missing');
  $('ffSub').textContent = e.s || '';
  $('fbGenre').textContent = (g.n[lang] || g.n.en) + ' · ' + (window.VOCAB_LANG_NAMES[learn]);
  var bw = $('fbWord');
  if (e.n[learn]){ bw.textContent = e.n[learn]; bw.classList.remove('missing'); }
  else { bw.textContent = T('notRecorded'); bw.classList.add('missing'); }
  $('fbSub').textContent = (window.VOCAB_ROOM_NAMES[e.r] || e.r) + ' · ' + e.sid;
  $('deckCount').textContent = (deck.idx + 1) + ' / ' + deck.list.length;
}
$('fcard').addEventListener('click', function(){ if (suppressClick){ suppressClick = false; return; } deck.flipped = !deck.flipped; paintCard(); });
$('prevBtn').addEventListener('click', function(){ deck.idx = (deck.idx - 1 + deck.list.length) % deck.list.length; deck.flipped = false; paintCard(); });
$('nextBtn').addEventListener('click', function(){ deck.idx = (deck.idx + 1) % deck.list.length; deck.flipped = false; paintCard(); });
$('shuffleBtn').addEventListener('click', function(){
  for (var i = deck.list.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = deck.list[i]; deck.list[i] = deck.list[j]; deck.list[j] = t; }
  deck.idx = 0; deck.flipped = false; paintCard();
});
$('deckGenre').addEventListener('change', function(ev){ deck.genre = ev.target.value; buildDeck(); });
document.addEventListener('keydown', function(ev){
  if (mode !== 'card' || !$('modalWrap').hidden) return;
  if (ev.key === 'ArrowRight') $('nextBtn').click();
  if (ev.key === 'ArrowLeft') $('prevBtn').click();
  if (ev.key === ' '){ ev.preventDefault(); $('fcard').click(); }
});

/* ---------- mode switch ---------- */
function setMode(m){
  mode = m;
  $('modeBook').classList.toggle('on', m === 'book');
  $('modeCard').classList.toggle('on', m === 'card');
  $('bookView').hidden = m !== 'book';
  $('cardView').hidden = m !== 'card';
  if (m === 'card' && !deck.list.length) buildDeck(); else if (m === 'card') paintCard();
}
$('modeBook').addEventListener('click', function(){ setMode('book'); });
$('modeCard').addEventListener('click', function(){ setMode('card'); });

/* ---------- language controls ---------- */
$('langSel').addEventListener('change', function(ev){
  lang = ev.target.value; localStorage.setItem('vocab-lang', lang);
  if (learn === lang){ learn = lang === 'en' ? 'ja' : 'en'; localStorage.setItem('vocab-learn', learn); }
  applyStatic(); buildSections(); if ($('search').value) doSearch($('search').value);
  buildDeck(); if (!$('modalWrap').hidden && hist.length) openDetail(hist[hist.length - 1], false);
});
$('learnSel').addEventListener('change', function(ev){
  learn = ev.target.value; localStorage.setItem('vocab-learn', learn);
  repaintOpenWalls(); paintCard();
});

/* ---------- long-press dual language (studio-dual pattern, standalone) ---------- */
var pressTimer = null, suppressClick = false;
function dualOn(){
  if (dual || learn === lang) return;
  dual = learn;
  $('dualToast').textContent = T('dualNow') + ' · ' + window.VOCAB_LANG_NAMES[learn];
  $('dualToast').hidden = false;
  repaintOpenWalls(); paintCard();
  if (!$('modalWrap').hidden && hist.length) openDetail(hist[hist.length - 1], false);
}
function dualOff(){
  if (!dual) return;
  dual = null; $('dualToast').hidden = true;
  repaintOpenWalls(); paintCard();
  if (!$('modalWrap').hidden && hist.length) openDetail(hist[hist.length - 1], false);
}
document.addEventListener('pointerdown', function(ev){
  if (!ev.target.closest('.tile,.fcard,.relchip,.d-word')) return;
  pressTimer = setTimeout(function(){ suppressClick = true; dualOn(); }, 550);
});
['pointerup','pointercancel','pointerleave'].forEach(function(t){
  document.addEventListener(t, function(){ clearTimeout(pressTimer); if (dual) dualOff(); }, { passive: true });
});

/* ---------- init ---------- */
applyStatic();
buildSections();
buildDeck();
})();
