/* VOCAB app — wall + search + detail (history stack) + flashcards + long-press dual language.
   Data: window.VOCAB_DATA (harvested real names; missing languages stay missing). */
(function(){
'use strict';
var LANGS = window.VOCAB_LANGS, UI = window.VOCAB_UI, GN = {};
/* Frequency order (standing rule, 2026-12-24): genres sort by gf and
   words by f, both descending. f = wordfreq zipf of the English
   headword, gf = median f of the genre; both are stamped into the
   data (see stamp_freq.py / FREQ-ORDER-RULE.md). Sorting here keeps
   the rule in force for entries added later: anything carrying f/gf
   lands in its frequency position automatically.
   NOTE: window.VOCAB_GENRES itself is NOT mutated — the 3D map's
   territory layout is seed-sensitive to that array's order, so the
   book UI sorts its own copy (GENRES) and the map keeps the file
   order, exactly as before. */
var GENRES = window.VOCAB_GENRES.slice().sort(function(a, b){ return (b.gf || 0) - (a.gf || 0); });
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

/* ---------- study state (Phase C: known flags + quiz stats, on-device only) ---------- */
var known = {}, qstats = {};
try { known = JSON.parse(localStorage.getItem('vocab-known') || '{}') || {}; } catch (e) { known = {}; }
try { qstats = JSON.parse(localStorage.getItem('vocab-quiz') || '{}') || {}; } catch (e) { qstats = {}; }
/* Focus Study link label (10 languages) — set in applyQuizI18n below. */
var FOCUS_STUDY_T = {ja:'集中学習で全部覚える →',en:'Focus Study — master the whole set →',es:'Estudio intensivo: domina todo el set →',fr:'Étude ciblée — maîtriser tout le set →',de:'Fokus-Lernen — das ganze Set meistern →',zh:'集中学习 — 掌握整套 →',zht:'集中學習 — 掌握整套 →',ko:'집중 학습 — 세트 전부 마스터 →',pt:'Estudo focado — dominar todo o conjunto →',ru:'Фокус-учёба — освоить весь набор →',it:'Studio mirato — padroneggia tutto il set →',ar:'الدراسة المركزة — أتقن المجموعة كاملة ←'};
function saveKnown(){ try { localStorage.setItem('vocab-known', JSON.stringify(known)); } catch (e) {} }
function saveQstats(){ try { localStorage.setItem('vocab-quiz', JSON.stringify(qstats)); } catch (e) {} }
function isKnown(e){ return !!(e && known[e.vid]); }
function toggleKnown(e){
  if (!e) return;
  if (known[e.vid]) delete known[e.vid]; else known[e.vid] = 1;
  saveKnown(); updateProgress(); repaintOpenWalls();
  if (mode === 'card') paintCard();
}
var SPEAK_LANG = {ja:'ja-JP',en:'en-US',ko:'ko-KR',es:'es-ES',fr:'fr-FR',zh:'zh-CN',zht:'zh-TW',pt:'pt-PT',de:'de-DE',it:'it-IT'};
function speakText(text, L){
  if (!text || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = SPEAK_LANG[L] || 'en-US';
    window.speechSynthesis.speak(u);
  } catch (e) {}
}
function updateProgress(){
  document.querySelectorAll('[data-prog]').forEach(function(el){
    var list = genreEntries[el.getAttribute('data-prog')] || [], c = 0;
    list.forEach(function(e){ if (known[e.vid]) c++; });
    el.textContent = list.length ? (T('known') + ' ' + c + '/' + list.length) : '';
  });
}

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
  $('footFillers').textContent = T('fillersLink');
  $('bandFillersText').textContent = T('fillersLink');
  $('aboutText').textContent = T('aboutText');
  $('footCount').textContent = DATA.length.toLocaleString() + ' ' + T('wordsUnit') + ' · 10 ' + (UI.langsWord ? '' : '') ;
  $('genreLab').textContent = T('genre');
  $('modeQuiz').textContent = T('quizMode');
  $('deckReviewLab').textContent = T('reviewOnly');
  $('deckSpeak').textContent = T('speak');
  fillQuizControls();
  $('shuffleBtn').textContent = T('shuffle');
  $('prevBtn').textContent = T('prev');
  $('nextBtn').textContent = T('next');
  $('ffHint').textContent = T('flip');
  $('closeBtn').textContent = T('close');
  $('backBtn').textContent = '← ' + T('back');
  fillLangSel($('langSel'), lang); fillLangSel($('learnSel'), learn);
  var dg = $('deckGenre');
  dg.innerHTML = '<option value="all">' + esc(T('allGenres')) + '</option>' + GENRES.map(function(g){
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
    (isKnown(e) ? '<span class="tknown">\u2713 ' + esc(T('known')) + '</span>' : '') +
    '<span class="ts">' + esc(g.n[lang] || g.n.en) + (e.s ? ' · ' + esc(e.s) : '') + '</span></button>';
}
function renderWallInto(el, list, shown){
  el.innerHTML = list.slice(0, shown).map(tileHTML).join('');
}

/* ---------- genre sections ---------- */
var genreEntries = {};
window.VOCAB_GENRES.forEach(function(g){ genreEntries[g.k] = []; });
DATA.forEach(function(e){ if (genreEntries[e.g]) genreEntries[e.g].push(e); });
Object.keys(genreEntries).forEach(function(k){
  genreEntries[k].sort(function(a, b){ return (b.f || 0) - (a.f || 0); });
});
/* all-genres deck order: genres in GENRES (frequency) order, each genre's
   entries in their own frequency order — same ordering rule as the book. */
var allByGenreOrder = [];
GENRES.forEach(function(g){ (genreEntries[g.k] || []).forEach(function(e){ allByGenreOrder.push(e); }); });
var secState = {};   // genre -> {open, shown}
var CHUNK = 120;
function buildSections(){
  var host = $('genreList'); host.innerHTML = '';
  GENRES.forEach(function(g, gi){
    var list = genreEntries[g.k];
    secState[g.k] = { open: false, shown: Math.min(CHUNK, list.length) };
    var sec = document.createElement('section');
    sec.className = 'gsec'; sec.id = 'sec-' + g.k; sec.style.setProperty('--gc', g.c);
    sec.innerHTML =
      '<button class="sec-head" aria-expanded="false">' +
        '<span class="motif" style="background:' + g.c + '"><svg><use href="#m-' + g.m + '"/></svg></span>' +
        '<h2>' + esc(g.n[lang] || g.n.en) + '</h2>' +
        '<span class="sec-count">' + list.length.toLocaleString() + ' ' + T('wordsUnit') + '</span>' +
        '<span class="sec-prog" data-prog="' + g.k + '"></span>' +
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
  updateProgress();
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
  $('resultsHint').hidden = resList.length > 0;
  if (!resList.length) $('resultsHint').textContent = T('noResultsHint');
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

/* flipside (flipside-lens-2026-12-23): two-faces note for ambivalent words.
   Data: window.__FLIPVOCAB__ (flipside-vocab.js). Both faces always in the
   DOM and readable; tap swaps emphasis only. */
function flipVocabHtml(vid){
  var F = window.__FLIPVOCAB__; if (!F) return '';
  var e = F[vid]; if (!e) return '';
  function tx(o){ return o ? esc(o[dispLang()] || o.ja || '') : ''; }
  var h = '<div class="d-sec">' + T('flipHead') + '</div>' +
    '<div class="flip-card" data-flip role="button" tabindex="0" aria-label="' + T('flipHead') + '">' +
    '<p class="flip-face"><span class="flip-tag">' + T('flipFace') + '</span>' + tx(e.f) + '</p>' +
    '<p class="flip-back"><span class="flip-tag">' + T('flipBack') + '</span>' + tx(e.b) + '</p>' +
    (e.h ? '<p class="flip-hinge"><span class="flip-tag">' + T('flipHinge') + '</span>' + tx(e.h) + '</p>' : '') +
    '</div>';
  return h;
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
  $('modalBody').setAttribute('data-vocab-sid', e.sid);
  $('modalBody').setAttribute('data-vocab-group', e.g);
  $('modalBody').innerHTML =
    '<div class="d-genre" style="--gc:' + g.c + '"><span class="motif" style="background:' + g.c + '"><svg><use href="#m-' + g.m + '"/></svg></span>' +
      esc(g.n[lang] || g.n.en) + ' · ' + esc(window.VOCAB_ROOM_NAMES[e.r] || e.r) + '</div>' +
    '<div class="d-word">' + esc(nameFor(e, dispLang()).t) + '</div>' +
    (e.s ? '<div class="d-sub">' + esc(e.s) + '</div>' : '') +
    '<div class="d-actions">' +
      '<button class="toolbtn small" data-speak="' + e.vid + '">' + esc(T('speak')) + '</button>' +
      '<button class="toolbtn small" data-known="' + e.vid + '">' + (isKnown(e) ? '\u2713 ' + esc(T('known')) : esc(T('markKnown'))) + '</button>' +
    '</div>' +
    '<div class="d-sec">' + T('allLangs') + '</div>' +
    '<table class="langtab">' + rows + '</table>' +
    ((e.a && e.a.length) ? '<div class="d-sec">' + T('aliases') + '</div><div class="aliasrow">' +
      e.a.map(function(a){ return '<span class="aliaschip">' + esc(a) + '</span>'; }).join('') + '</div>' : '') +
    flipVocabHtml(e.vid) +
    '<div class="d-sec">' + T('source') + '</div>' +
    '<div class="srcbox"><span class="sb-t"><b>' + esc(window.VOCAB_ROOM_NAMES[e.r] || e.r) + '</b> · ' + T('sourceId') + ': ' + esc(e.sid) + '</span>' +
      '<a class="srclink" href="' + esc(window.VOCAB_ROOM_URLS[e.r] || '../') + '">' + T('openRoom') + '</a></div>' +
    (e.nc ? '<div class="d-sec">' + T('ncHead') + '</div><div><a class="srclink" href="../netcult/#' + esc(e.nc) + '">' + T('ncLink') + '</a></div>' : '') +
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
  var sp = ev.target.closest('[data-speak]');
  if (sp){ var se = byVid[sp.getAttribute('data-speak')]; if (se){ var w = nameFor(se, dispLang()); speakText(w.t, w.l); } return; }
  var kn = ev.target.closest('[data-known]');
  if (kn){ var ke = byVid[kn.getAttribute('data-known')]; if (ke){ toggleKnown(ke); if (hist.length) openDetail(hist[hist.length - 1], false); } return; }
});
document.addEventListener('click', function(ev){
  var fc = ev.target.closest('[data-flip]');
  if (fc){ fc.classList.toggle('flip-swapped'); return; }
  var t = ev.target.closest('[data-vid]');
  if (t){ if (suppressClick){ suppressClick = false; return; } openDetail(t.getAttribute('data-vid')); }
});

/* ---------- flashcards ---------- */
var deck = { genre: GENRES[0].k, list: [], idx: 0, flipped: false };
function buildDeck(){
  var ro = $('deckReviewOnly') && $('deckReviewOnly').checked;
  var src = deck.genre === 'all' ? allByGenreOrder : (genreEntries[deck.genre] || []);
  deck.list = src.filter(function(e){ return (e.n[lang] || e.n.en || e.n.ja) && (!ro || !known[e.vid]); });
  deck.idx = 0; deck.flipped = false; paintCard();
}
function paintCard(){
  var e = deck.list[deck.idx];
  if (!e){
    $('ffWord').textContent = '\u2713 ' + T('known');
    $('ffSub').textContent = ''; $('fbWord').textContent = ''; $('fbSub').textContent = '';
    $('ffGenre').textContent = ''; $('fbGenre').textContent = '';
    $('deckCount').textContent = '0 / 0';
    $('deckKnown').textContent = T('markKnown');
    return;
  }
  var g = GN[e.g];
  $('fcard').classList.toggle('flipped', deck.flipped);
  /* the subcategory (e.s) rides in the genre header line as metadata, like
     the tiles do — never alone under the headword, where an English
     category word (e.g. "people" for いとこ) reads as its translation. */
  var subPart = e.s ? ' · ' + e.s : '';
  $('ffGenre').textContent = (g.n[lang] || g.n.en) + subPart + ' · ' + (window.VOCAB_LANG_NAMES[lang]);
  var fw = nameFor(e, lang);
  $('ffWord').textContent = fw.t; $('ffWord').classList.remove('missing');
  $('ffSub').textContent = '';
  $('fbGenre').textContent = (g.n[lang] || g.n.en) + subPart + ' · ' + (window.VOCAB_LANG_NAMES[learn]);
  var bw = $('fbWord');
  if (e.n[learn]){ bw.textContent = e.n[learn]; bw.classList.remove('missing'); }
  else { bw.textContent = T('notRecorded'); bw.classList.add('missing'); }
  $('fbSub').textContent = (window.VOCAB_ROOM_NAMES[e.r] || e.r) + ' · ' + e.sid;
  $('deckCount').textContent = (deck.idx + 1) + ' / ' + deck.list.length;
  $('deckKnown').textContent = isKnown(e) ? '\u2713 ' + T('known') : T('markKnown');
}
$('fcard').addEventListener('click', function(){ if (suppressClick){ suppressClick = false; return; } deck.flipped = !deck.flipped; paintCard(); });
$('prevBtn').addEventListener('click', function(){ deck.idx = (deck.idx - 1 + deck.list.length) % deck.list.length; deck.flipped = false; paintCard(); });
$('nextBtn').addEventListener('click', function(){ deck.idx = (deck.idx + 1) % deck.list.length; deck.flipped = false; paintCard(); });
$('shuffleBtn').addEventListener('click', function(){
  for (var i = deck.list.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = deck.list[i]; deck.list[i] = deck.list[j]; deck.list[j] = t; }
  deck.idx = 0; deck.flipped = false; paintCard();
});
$('deckGenre').addEventListener('change', function(ev){ deck.genre = ev.target.value; buildDeck(); });
$('deckReviewOnly').addEventListener('change', buildDeck);
$('deckSpeak').addEventListener('click', function(){
  var e = deck.list[deck.idx]; if (!e) return;
  if (deck.flipped){ if (e.n[learn]) speakText(e.n[learn], learn); }
  else { var w = nameFor(e, lang); speakText(w.t, w.l); }
});
$('deckKnown').addEventListener('click', function(){
  var e = deck.list[deck.idx]; if (!e) return;
  toggleKnown(e);
});
document.addEventListener('keydown', function(ev){
  if (mode !== 'card' || !$('modalWrap').hidden) return;
  if (ev.key === 'ArrowRight') $('nextBtn').click();
  if (ev.key === 'ArrowLeft') $('prevBtn').click();
  if (ev.key === ' '){ ev.preventDefault(); $('fcard').click(); }
});

/* ---------- mode switch ---------- */
function setMode(m){
  if (window.VOCAB_MAP_LEAVE) window.VOCAB_MAP_LEAVE();
  mode = m;
  $('modeBook').classList.toggle('on', m === 'book');
  $('modeCard').classList.toggle('on', m === 'card');
  $('modeQuiz').classList.toggle('on', m === 'quiz');
  $('bookView').hidden = m !== 'book';
  $('cardView').hidden = m !== 'card';
  $('quizView').hidden = m !== 'quiz';
  if (m === 'card' && !deck.list.length) buildDeck(); else if (m === 'card') paintCard();
}
$('modeBook').addEventListener('click', function(){ setMode('book'); });
$('modeCard').addEventListener('click', function(){ setMode('card'); });
$('modeQuiz').addEventListener('click', function(){ setMode('quiz'); });

/* ---------- language controls ---------- */
$('langSel').addEventListener('change', function(ev){
  lang = ev.target.value; localStorage.setItem('vocab-lang', lang);
  if (learn === lang){ learn = lang === 'en' ? 'ja' : 'en'; localStorage.setItem('vocab-learn', learn); }
  applyStatic(); buildSections(); if ($('search').value) doSearch($('search').value);
  $('quizStage').hidden = true; $('quizResult').hidden = true;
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

/* ---------- quiz ---------- */
var quiz = { list: [], idx: 0, score: 0, missed: [], dir: 'toLearn', locked: false, cur: null };
function fillQuizControls(){
  var qg = $('quizGenre'); if (!qg) return;
  var cur = qg.value || 'all';
  qg.innerHTML = '<option value="all">' + esc(T('allGenres')) + '</option>' + GENRES.map(function(g){
    return '<option value="' + g.k + '">' + esc(g.n[lang] || g.n.en) + '</option>';
  }).join('');
  qg.value = cur; if (!qg.value) qg.value = 'all';
  $('quizGenreLab').textContent = T('genre');
  $('quizDirLab').textContent = T('quizDir');
  var qd = $('quizDir');
  qd.options[0].textContent = T('dirToLearn');
  qd.options[1].textContent = T('dirToDisp');
  qd.value = quiz.dir;
  $('quizReviewLab').textContent = T('reviewOnly');
  $('quizStart').textContent = T('quizStart');
  $('quizNext').textContent = T('quizNext');
  $('quizAgain').textContent = T('quizAgain');
  $('quizMissedTitle').textContent = T('missedWords');
  $('quizSpeak').textContent = T('speak');
  $('quizEmpty').textContent = T('quizEmpty');
  var fsl = $('focusStudyLink'); if (fsl) fsl.textContent = FOCUS_STUDY_T[lang] || FOCUS_STUDY_T.en;
}
function shuffleArr(a){
  for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function quizPool(){
  var gk = $('quizGenre').value || 'all';
  var ro = $('quizReviewOnly').checked;
  var src = gk === 'all' ? DATA : (genreEntries[gk] || []);
  return src.filter(function(e){ return e.n[lang] && e.n[learn] && e.n[lang] !== e.n[learn] && (!ro || !known[e.vid]); });
}
function quizStartRun(){
  var pool = quizPool();
  if (pool.length < 4){
    $('quizEmpty').hidden = false; $('quizStage').hidden = true; $('quizResult').hidden = true; return;
  }
  $('quizEmpty').hidden = true;
  quiz.dir = $('quizDir').value || 'toLearn';
  quiz.list = shuffleArr(pool.slice()).slice(0, 10);
  quiz.idx = 0; quiz.score = 0; quiz.missed = []; quiz.locked = false;
  $('quizResult').hidden = true; $('quizStage').hidden = false;
  paintQuizQ();
}
function paintQuizQ(){
  var e = quiz.list[quiz.idx];
  if (!e){ quizFinish(); return; }
  quiz.cur = e; quiz.locked = false;
  var fromL = quiz.dir === 'toLearn' ? lang : learn;
  var toL = quiz.dir === 'toLearn' ? learn : lang;
  $('quizProg').textContent = T('questionOf') + ' ' + (quiz.idx + 1) + ' / ' + quiz.list.length;
  $('quizScoreLive').textContent = T('correct') + ' ' + quiz.score;
  $('quizGenreName').textContent = (GN[e.g].n[lang] || GN[e.g].n.en) + ' \u00b7 ' + window.VOCAB_LANG_NAMES[fromL];
  $('quizWord').textContent = e.n[fromL];
  var pool = shuffleArr(quizPool().filter(function(x){ return x.vid !== e.vid; }));
  var opts = [e], seenT = {}; seenT[e.n[toL]] = 1;
  for (var i = 0; i < pool.length && opts.length < 4; i++){
    if (!seenT[pool[i].n[toL]]){ seenT[pool[i].n[toL]] = 1; opts.push(pool[i]); }
  }
  shuffleArr(opts);
  $('quizChoices').innerHTML = opts.map(function(o){
    return '<button class="qchoice" data-qvid="' + o.vid + '">' + esc(o.n[toL]) + '</button>';
  }).join('');
  $('quizFeedback').hidden = true; $('quizNext').hidden = true;
}
$('quizChoices').addEventListener('click', function(ev){
  var b = ev.target.closest('[data-qvid]');
  if (!b || quiz.locked || !quiz.cur) return;
  quiz.locked = true;
  var e = quiz.cur;
  var toL = quiz.dir === 'toLearn' ? learn : lang;
  var ok = b.getAttribute('data-qvid') === e.vid;
  var st = qstats[e.vid] || [0, 0];
  st[1]++; if (ok) st[0]++;
  qstats[e.vid] = st; saveQstats();
  document.querySelectorAll('#quizChoices .qchoice').forEach(function(c){
    if (c.getAttribute('data-qvid') === e.vid) c.classList.add('good');
    else if (c === b) c.classList.add('bad');
    c.disabled = true;
  });
  if (ok) quiz.score++; else quiz.missed.push(e);
  $('quizScoreLive').textContent = T('correct') + ' ' + quiz.score;
  $('quizFeedback').textContent = ok ? ('\u2713 ' + T('correct')) : (T('incorrect') + ' \u2014 ' + e.n[toL]);
  $('quizFeedback').hidden = false;
  $('quizNext').textContent = quiz.idx + 1 >= quiz.list.length ? T('quizScore') : T('quizNext');
  $('quizNext').hidden = false;
});
$('quizNext').addEventListener('click', function(){
  quiz.idx++;
  if (quiz.idx >= quiz.list.length) quizFinish(); else paintQuizQ();
});
function quizFinish(){
  $('quizStage').hidden = true;
  $('quizResult').hidden = false;
  $('quizScoreText').textContent = T('quizScore') + ': ' + quiz.score + ' / ' + quiz.list.length;
  $('quizPerfect').hidden = quiz.missed.length > 0;
  $('quizPerfect').textContent = T('noMissed');
  $('quizMissedTitle').hidden = quiz.missed.length === 0;
  $('quizMissed').innerHTML = quiz.missed.map(function(e){
    var g = GN[e.g];
    return '<button class="relchip" data-vid="' + e.vid + '" style="--gc:' + g.c + '"><small>' + esc(g.n[lang] || g.n.en) + '</small>' + esc(nameFor(e, dispLang()).t) + '</button>';
  }).join('');
}
$('quizStart').addEventListener('click', quizStartRun);
$('quizAgain').addEventListener('click', quizStartRun);
$('quizSpeak').addEventListener('click', function(){
  if (!quiz.cur) return;
  var fromL = quiz.dir === 'toLearn' ? lang : learn;
  speakText(quiz.cur.n[fromL], fromL);
});

/* ---------- init ---------- */
applyStatic();
buildSections();
buildDeck();
var startVid = null;
try { startVid = new URLSearchParams(location.search).get('vid'); } catch (e) {}
if (startVid && byVid[startVid]) openDetail(startVid);
})();
