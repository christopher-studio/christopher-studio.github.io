/* ===== LangQuizCoreV2 (BN-561) =====
   Pure logic core for the Language Quiz, rebuilt from the
   BN-561 spec (langquiz-03-rebuild-spec.md). No DOM, no real
   clock, no ambient randomness: a round is generated from
   its seed + settings (study / native / tier) through one
   mulberry32 column (ARCADE_RNG.createRng, module 03), so
   the same seed + the same settings reproduce the same
   round (questions, choices and answer positions).
   The question bank (module 20, window.__lqData) is read
   only and passed in as data; the core never writes it.
   Frozen (unchanged from the legacy shell, module 21):
   TOTAL 10; English composition grammar 4 + vocab 3 +
   Canada vocab 2 + Canada spelling 1 with top-up order
   vocab -> grammar -> Canada -> spelling inside the tier;
   other study languages vocab 5 + fill-ins for the rest,
   topped up with vocab; tier easy 1 / normal 2 / hard 3
   (an entry without t counts as 2); immediate feedback
   (why + example); settlement flat (completion base 10 +
   1 per first-time correct question, module 26 canonical,
   the core never pays); the state machine, the three
   settings, the run-restore semantics and the public face
   __langquiz.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) there is no physics step in a quiz; the determinism
   unit is "seed + settings -> the whole round", defined
   here as the fixed unit in place of a fixed step;
   (2) the core rng is ARCADE_RNG's mulberry32 (the lab
   module 208 publishes no rng sequence -- its daily deck
   is an FNV date computation, a separate lineage -- so
   unlike BN-551..560 there is no lab sample to protect,
   and the learning round's fixed vectors were measured
   with createRng(410); those vectors are preserved
   verbatim, asserted in selfTest);
   (3) the distractor pool stays inside the same tier:
   selfTest proves every study x tier x native cell has at
   least 3 distinct distractor meanings inside its tier,
   so no cross-tier widening is needed. Distractor choice
   now GUARANTEES distinctness in the displayed (native)
   language: the legacy walk over the shuffled pool is
   kept (so the fixed vectors are unchanged when the data
   is clean, as it is today), but a meaning equal to the
   target's or to an already-picked distractor's is
   skipped and the walk continues down the same shuffled
   pool until 3 distinct distractors are found;
   (4) records flow through core events answer {id, cat,
   ok}; summarize() is a pure function of the event list
   (score / max streak / per-category ok+total / correct
   id list / wrong id list). The lab's recordMiss
   (module 208) is connected from the shell through
   module 297 with the minimal mapping (the wrong id,
   dated today, filed once per day by the lab itself).
   recordReview has no receiver on the shell side (the
   shell never re-asks review items) and recordMastered
   maps mastered SERVICE phrases, which have no
   counterpart among quiz questions, so both stay
   lab-only, exactly as shipped;
   (5) the run save moves to a minimal form
   arcade-langquiz-run-v2 {seed, study, native, diff,
   tier, idx, answered:false, events}: on restore the
   round is regenerated from the seed and the event list
   is re-applied, so the remaining questions and the
   correct / wrong id lists match the uninterrupted run
   (restored runs resume at the next unanswered question,
   the legacy semantics). Legacy v1 saves are still read
   by the shell as a fallback and resume from their
   stored list verbatim; new saves are v2 only;
   (6) the rules screen said a category can be picked to
   narrow the questions; no such selector exists (the
   settings are native / study / difficulty only) -- the
   langquiz rules text is corrected to the implementation
   (text-only branch, no behaviour change; the general
   quiz's identical text is a different title and is not
   touched here).
   Marker: bn561-core-1. */
(function (global) {
"use strict";
var TOTAL = 10;
var DIFF_TIER = { easy: 1, normal: 2, hard: 3 };
var LANGS = ["ja", "en", "ko", "zh", "zht", "es", "fr", "de", "pt", "it"];
function createRng(seed) {
  var a = (typeof seed === "number" && isFinite(seed)) ? (seed >>> 0) : 0;
  function rng() {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  rng.state = function () { return a >>> 0; };
  return rng;
}
function shuffle(rng, arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function pick(obj, native) { if (!obj) return ""; return obj[native] || obj.en || obj.ja || ""; }
function fmt(s, map) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; }); }
function tierOf(e) { return e && e.t ? e.t : 2; }
function tierPool(arr, tier) { return (arr || []).filter(function (e) { return tierOf(e) === tier; }); }
function meaningQuestion(data, entry, pool, native, rng, cat, study) {
  var target = pick(entry.m, native);
  var shuffled = shuffle(rng, pool.filter(function (w) { return w !== entry; }));
  var seen = {}; seen[target] = 1;
  var distract = [];
  for (var i = 0; i < shuffled.length && distract.length < 3; i++) {
    var m = pick(shuffled[i].m, native);
    if (!m || seen[m]) continue;
    seen[m] = 1; distract.push(m);
  }
  var choices = shuffle(rng, [target].concat(distract));
  var ui = (data.UI && data.UI.meaningQ) || {};
  var tmpl = ui[native] || ui.en || ui.ja || "{w}";
  return { cat: cat, q: fmt(tmpl, { w: entry.w }), c: choices, a: choices.indexOf(target), why: pick(entry.note, native), ex: entry.ex || "", id: study + ":m:" + cat + ":" + entry.w };
}
function pickNative(obj, native) { return pick(obj, native); }
function explicitQuestion(item, rng, cat, study, native) {
  var choices = shuffle(rng, item.c.slice());
  return { cat: cat, q: item.q, c: choices, a: choices.indexOf(item.c[0]), why: pick(item.why, native), ex: item.ex || "", id: study + ":x:" + cat + ":" + (typeof item.q === "string" ? item.q : (item.q && (item.q.en || item.q.ja)) || "") };
}
function buildRound(data, opts) {
  var study = opts.study, native = opts.native, tier = opts.tier | 0;
  var rng = opts.rng || createRng(opts.seed);
  var qs = [], used = [];
  function takeWords(pool, n, cat) {
    if (n <= 0) return;
    var avail = pool.filter(function (w) { return used.indexOf(w) < 0; });
    var picked = shuffle(rng, avail).slice(0, Math.min(n, avail.length));
    // NOTE: legacy sample() shuffles then slices; meaningQuestion
    // consumes its own shuffles per question in picked order.
    picked.forEach(function (w) { used.push(w); qs.push(meaningQuestion(data, w, pool, native, rng, cat, study)); });
  }
  function takeExplicit(pool, n, cat) {
    if (n <= 0) return;
    var avail = pool.filter(function (g) { return used.indexOf(g) < 0; });
    var picked = shuffle(rng, avail).slice(0, Math.min(n, avail.length));
    picked.forEach(function (g) { used.push(g); qs.push(explicitQuestion(g, rng, cat, study, native)); });
  }
  if (study === "en") {
    var gw = tierPool(data.WORDS.en, tier), gg = tierPool(data.GRAMMAR, tier);
    var gc = tierPool(data.CANADA, tier), gs = tierPool(data.SPELL, tier);
    takeExplicit(gg, 4, "grammar");
    takeWords(gw, 3, "vocab");
    takeWords(gc, 2, "canada");
    takeExplicit(gs, 1, "canada");
    if (qs.length < TOTAL) takeWords(gw, TOTAL - qs.length, "vocab");
    if (qs.length < TOTAL) takeExplicit(gg, TOTAL - qs.length, "grammar");
    if (qs.length < TOTAL) takeWords(gc, TOTAL - qs.length, "canada");
    if (qs.length < TOTAL) takeExplicit(gs, TOTAL - qs.length, "canada");
  } else {
    var words = tierPool((data.WORDS || {})[study] || [], tier);
    var fills = tierPool((data.FILL || {})[study] || [], tier);
    takeWords(words, 5, "vocab");
    takeExplicit(fills, TOTAL - qs.length, "fill");
    if (qs.length < TOTAL) takeWords(words, TOTAL - qs.length, "vocab");
  }
  return shuffle(rng, qs).slice(0, TOTAL);
}
function summarize(events) {
  var score = 0, streak = 0, maxStreak = 0, perCat = {}, correctIds = [], wrongIds = [];
  (events || []).forEach(function (ev) {
    if (!ev) return;
    var pc = perCat[ev.cat] || (perCat[ev.cat] = { ok: 0, total: 0 });
    pc.total++;
    if (ev.ok) { score++; streak++; if (streak > maxStreak) maxStreak = streak; pc.ok++; if (ev.id) correctIds.push(ev.id); }
    else { streak = 0; if (ev.id) wrongIds.push(ev.id); }
  });
  return { score: score, streak: streak, maxStreak: maxStreak, perCat: perCat, correctIds: correctIds, wrongIds: wrongIds, answered: (events || []).length };
}
function bankCounts(data) {
  var words = {}, fills = {}, wordsTotal = 0, fillsTotal = 0;
  Object.keys(data.WORDS || {}).forEach(function (k) { words[k] = (data.WORDS[k] || []).length; wordsTotal += words[k]; });
  Object.keys(data.FILL || {}).forEach(function (k) { fills[k] = (data.FILL[k] || []).length; fillsTotal += fills[k]; });
  return { words: words, wordsTotal: wordsTotal, grammar: (data.GRAMMAR || []).length, canada: (data.CANADA || []).length, spell: (data.SPELL || []).length, fills: fills, fillsTotal: fillsTotal };
}
var EXPECTED_COUNTS = { en: 52, other: 54, grammar: 37, canada: 23, spell: 12, fillEach: 36 };
var VECTOR_EN = ["en:m:vocab:reserve", "en:x:grammar:I'm looking forward ___ you again.", "en:m:vocab:mansion", "en:x:grammar:How ___ luggage do you have?", "en:m:canada:double-double", "en:x:canada:Which is the Canadian spelling for a bank cheque?", "en:m:vocab:bland", "en:m:canada:toonie", "en:x:grammar:The hotel raised ___ prices this year.", "en:x:grammar:By the time we arrived, the movie ___."];
var VECTOR_FR_IDS = ["fr:m:vocab:semaine", "fr:m:vocab:soir", "fr:m:vocab:rue", "fr:m:vocab:matin", "fr:m:vocab:magasin"];
var VECTOR_FR_ANS = ["ont", "de l'", "est", "plus grande", "Comment"];
function selfTest(dataOpt) {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var data = dataOpt || global.__lqData || null;
  // 1 rng reproducible + distinct
  var r1 = createRng(410), r2 = createRng(410), r3 = createRng(411);
  var s1 = [r1(), r1(), r1()].join(","), s2 = [r2(), r2(), r2()].join(","), s3 = [r3(), r3(), r3()].join(",");
  t("rng reproducible and distinct", s1 === s2 && s1 !== s3);
  if (!data) { t("data present", false); return finish(); }
  var counts = bankCounts(data);
  t("bank counts (words en 52 / others 54 / grammar 37 / canada 23 / spell 12 / fills 36 each)", counts.words.en === 52 && LANGS.every(function (k) { return k === "en" || counts.words[k] === 54; }) && counts.grammar === 37 && counts.canada === 23 && counts.spell === 12 && Object.keys(counts.fills).every(function (k) { return counts.fills[k] === 36; }));
  // explicit convention: choices unique in every explicit bank item
  var explicitOk = true;
  [data.GRAMMAR, data.SPELL].forEach(function (arr) { (arr || []).forEach(function (it) { var seen = {}; it.c.forEach(function (c) { if (seen[c]) explicitOk = false; seen[c] = 1; }); }); });
  Object.keys(data.FILL || {}).forEach(function (k) { data.FILL[k].forEach(function (it) { var seen = {}; it.c.forEach(function (c) { if (seen[c]) explicitOk = false; seen[c] = 1; }); }); });
  t("explicit banks: choices unique (c[0] convention checkable)", explicitOk);
  // distractor sufficiency inside tier for every study x tier x native
  var suff = true;
  LANGS.forEach(function (study) {
    [1, 2, 3].forEach(function (tier) {
      var pool = tierPool(data.WORDS[study] || [], tier);
      LANGS.forEach(function (native) {
        pool.forEach(function (e) {
          var target = pick(e.m, native); var seen = {}; seen[target] = 1; var n = 0;
          pool.forEach(function (w) { if (w === e) return; var m = pick(w.m, native); if (m && !seen[m]) { seen[m] = 1; n++; } });
          if (n < 3) suff = false;
        });
      });
    });
  });
  t("distractor sufficiency inside tier (all study x tier x native)", suff);
  // fixed vectors seed 410
  var ven = buildRound(data, { study: "en", native: "ja", tier: 2, rng: createRng(410) });
  t("fixed vector en/ja/tier2 seed 410", ven.length === 10 && ven.map(function (q) { return q.id; }).join("|") === VECTOR_EN.join("|"));
  var vfr = buildRound(data, { study: "fr", native: "en", tier: 2, rng: createRng(410) });
  var frVocab = vfr.filter(function (q) { return q.cat === "vocab"; }).map(function (q) { return q.id; }).sort();
  var frFillAns = vfr.filter(function (q) { return q.cat === "fill"; }).map(function (q) { return q.c[q.a]; }).sort();
  t("fixed vector fr/en/tier2 seed 410", vfr.length === 10 && frVocab.join("|") === VECTOR_FR_IDS.slice().sort().join("|") && frFillAns.join("|") === VECTOR_FR_ANS.slice().sort().join("|"));
  // composition across all study x tier
  var compOk = true;
  LANGS.forEach(function (study) {
    [1, 2, 3].forEach(function (tier) {
      var round = buildRound(data, { study: study, native: "en", tier: tier, rng: createRng(1000 + tier) });
      if (round.length !== 10) compOk = false;
      var byCat = {}; round.forEach(function (q) { byCat[q.cat] = (byCat[q.cat] || 0) + 1; });
      if (study === "en") { if (!(byCat.grammar >= 4 && byCat.vocab >= 3 && byCat.canada >= 3)) compOk = false; }
      else if (!(byCat.vocab >= 5 && byCat.fill >= 1)) compOk = false;
    });
  });
  t("composition preserved (all study x tier, 10 questions)", compOk);
  // choice soundness across seeds
  var sound = true;
  for (var seed = 1; seed <= 60 && sound; seed++) {
    LANGS.forEach(function (study) {
      var round = buildRound(data, { study: study, native: "ja", tier: 2, rng: createRng(seed * 17) });
      round.forEach(function (q) { var seen = {}; q.c.forEach(function (c) { if (seen[c]) sound = false; seen[c] = 1; }); if (!(q.a >= 0 && q.a < q.c.length) || q.c.length !== 4) sound = false; });
    });
  }
  t("choice soundness (unique choices, exactly one answer, 60 seeds x 10 studies)", sound);
  // dedup guarantee under synthetic duplicate data
  var dupData = JSON.parse(JSON.stringify({ UI: data.UI, WORDS: { en: data.WORDS.en }, GRAMMAR: [], CANADA: [], SPELL: [], FILL: {} }));
  // force duplicates: give first 6 tier2 en words the same meaning as the first
  var t2 = dupData.WORDS.en.filter(function (e) { return tierOf(e) === 2; });
  for (var di = 1; di < Math.min(6, t2.length); di++) { t2[di].m = JSON.parse(JSON.stringify(t2[0].m)); }
  var dupRound = buildRound(dupData, { study: "en", native: "en", tier: 2, rng: createRng(7) });
  var dupOk = dupRound.length > 0 && dupRound.every(function (q) { var seen = {}; var okq = true; q.c.forEach(function (c) { if (seen[c]) okq = false; seen[c] = 1; }); return okq; });
  t("distractor dedup guarantee under duplicated meanings", dupOk);
  // determinism
  var d1 = JSON.stringify(buildRound(data, { study: "de", native: "ko", tier: 3, rng: createRng(99) }));
  var d2 = JSON.stringify(buildRound(data, { study: "de", native: "ko", tier: 3, rng: createRng(99) }));
  var d3 = JSON.stringify(buildRound(data, { study: "de", native: "ko", tier: 3, rng: createRng(100) }));
  t("determinism (same seed same round, different seed differs)", d1 === d2 && d1 !== d3);
  // summarize reconstruction
  var evs = ven.map(function (q, i) { return { id: q.id, cat: q.cat, ok: i % 3 !== 2 }; });
  var sm = summarize(evs);
  t("summarize reconstructs score/streak/perCat/id lists", sm.answered === 10 && sm.score === evs.filter(function (e) { return e.ok; }).length && sm.correctIds.length === sm.score && sm.wrongIds.length === 10 - sm.score && Object.keys(sm.perCat).length >= 3);
  // reachability: every item appears over many rounds
  var seenIds = {};
  for (var rs = 0; rs < 300; rs++) { buildRound(data, { study: "en", native: "en", tier: 2, rng: createRng(rs + 5000) }).forEach(function (q) { seenIds[q.id] = 1; }); }
  var poolIds = {};
  tierPool(data.WORDS.en, 2).forEach(function (e) { poolIds["en:m:vocab:" + e.w] = 1; });
  tierPool(data.CANADA, 2).forEach(function (e) { poolIds["en:m:canada:" + e.w] = 1; });
  tierPool(data.GRAMMAR, 2).forEach(function (e) { poolIds["en:x:grammar:" + e.q] = 1; });
  tierPool(data.SPELL, 2).forEach(function (e) { poolIds["en:x:canada:" + e.q] = 1; });
  var reach = Object.keys(poolIds).every(function (id) { return !!seenIds[id]; });
  t("reachability (tier2 en pools all appear in 300 rounds)", reach);
  // performance: 1000 rounds budget
  var t0 = Date.now();
  for (var pi = 0; pi < 1000; pi++) buildRound(data, { study: "fr", native: "ja", tier: 2, rng: createRng(pi) });
  t("performance (1000 rounds < 5000 ms)", Date.now() - t0 < 5000);
  return finish();
  function finish() {
    var passed = checks.filter(function (c) { return c.pass; }).length;
    return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
  }
}
global.LangQuizCoreV2 = {
  marker: "bn561-core-1",
  TOTAL: TOTAL, DIFF_TIER: DIFF_TIER, LANGS: LANGS.slice(),
  createRng: createRng, shuffle: shuffle,
  meaningQuestion: meaningQuestion, explicitQuestion: explicitQuestion,
  buildRound: buildRound, summarize: summarize, bankCounts: bankCounts,
  tierPool: tierPool, tierOf: tierOf,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
