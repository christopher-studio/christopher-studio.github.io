/* ===== GQuizCoreV2 (BN-562) =====
   Pure logic core for the General Quiz, rebuilt from the
   BN-562 spec (gquiz-03-rebuild-spec.md). No DOM, no real
   clock, no ambient randomness: a round is generated from
   its seed + selected categories + progress snapshot through
   one mulberry32 column (ARCADE_RNG.createRng, module 03),
   so the same seed + the same inputs reproduce the same
   round (questions and choice orders).
   The question bank (module 33, window.__gqData) is read
   only and passed in as data; the core never writes it.
   Frozen (unchanged from the legacy shell, module 34):
   TOTAL 5; nine categories; category selection (one /
   several / full mix); immediate feedback (why + source);
   settlement flat (completion base 10 + 1 per first-time
   correct question, module 26 canonical, the core never
   pays); the "learned" ledger arcade-gquiz-progress-v1
   (the shell owns it); the legacy run-restore semantics;
   sounds; the public face __gquiz; bank data untouched,
   including the a=0 convention (518 of 559 items -- the
   answer index is a data position only; the displayed
   position is decided by the core rng shuffle).
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) category allocation is an explicit round-robin:
   each selected category contributes its pool in the
   order (unlearned shuffled, then learned shuffled) --
   the same per-category order the legacy buildRound
   produced -- and the round takes one question from each
   category in turn (canonical category order, fixed
   start, no seed rotation: the start is part of the
   published rule, not a hidden parameter) until TOTAL
   is filled or every pool is exhausted. A category whose
   unlearned pool runs out keeps contributing from its
   learned pool in the same turn order; an exhausted
   category is skipped. With a single category this is
   exactly the legacy semantics (unlearned first), which
   the fixed vectors assert. This repairs the measured
   defect where the legacy concatenation + head slice let
   the first category (manners, 97 items) fill all 5
   slots of a full-mix round;
   (2) the core rng is ARCADE_RNG's mulberry32, the same
   ruling as BN-561 (the lab module 209 publishes no rng
   sequence -- its daily set is an FNV date computation,
   a separate lineage preserved verbatim in dailySet()
   below). Fixed vectors are re-taken for the corrected
   allocation in selfTest;
   (3) item metadata: every round entry carries
   difficulty: null -- the calibratable form only. No
   difficulty values are invented; IRT / CAT calibration
   from real answer rates is a separate BN decision;
   (4) records flow through core events answer {id, cat,
   ok}; summarize() is a pure function of the event list.
   The lab's recordAnswer (module 209) is connected from
   the shell through module 298 with the minimal mapping
   (question id + category + correctness; the lab files
   the first record per question id). recordGenreRead
   belongs to the library-reading side (module 23 domain)
   and stays lab-only, exactly as shipped;
   (5) the run save moves to a minimal form
   arcade-gquiz-run-v2 {seed, cats, events}: on restore
   the round is regenerated from the seed + the progress
   snapshot taken at restore time is NOT used -- the
   progress snapshot is part of the generation input, so
   the shell stores it in the v2 save as well
   ({seed, cats, progress, events}) and regeneration is
   exact; choice orders are regenerated, never stored.
   Legacy v1 saves are still read by the shell verbatim;
   (6) the rules text (module 38, gquizView) was
   re-checked against the implementation: category
   selection exists, so no text change; the streak
   league note (module 122) is a variant note for a
   separate system and does not duplicate the rules
   text. No change.
   Marker: bn562-core-1. */
(function (global) {
"use strict";
var TOTAL = 5;
var CATS = ["manners", "knowledge", "science", "hosp", "music", "photo", "games", "words", "life"];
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
function validateBank(data) {
  var errors = [];
  var seen = {};
  var bank = (data && data.BANK) || [];
  bank.forEach(function (q, i) {
    if (!q || !q.id) { errors.push("item " + i + ": no id"); return; }
    if (seen[q.id]) errors.push(q.id + ": duplicate id");
    seen[q.id] = 1;
    if (CATS.indexOf(q.cat) < 0) errors.push(q.id + ": bad cat " + q.cat);
    if (!Array.isArray(q.c) || (q.c.length !== 2 && q.c.length !== 4)) errors.push(q.id + ": choices " + (q.c && q.c.length));
    else if (!(typeof q.a === "number" && q.a >= 0 && q.a < q.c.length)) errors.push(q.id + ": answer out of range");
    if (!q.why || !q.why.ja || !q.why.en) errors.push(q.id + ": why missing ja/en");
    if (!q.src) errors.push(q.id + ": no src");
  });
  return { ok: errors.length === 0, errors: errors, total: bank.length };
}
function bankCounts(data) {
  var perCat = {}, total = 0, two = 0, four = 0;
  CATS.forEach(function (c) { perCat[c] = 0; });
  ((data && data.BANK) || []).forEach(function (q) {
    total++;
    if (perCat[q.cat] != null) perCat[q.cat]++;
    if (q.c && q.c.length === 2) two++; else if (q.c && q.c.length === 4) four++;
  });
  return { total: total, perCat: perCat, cats: ((data && data.CATS) || []).length, twoChoice: two, fourChoice: four };
}
function catPool(data, cat, progress, rng) {
  var learned = ((progress || {})[cat] || []);
  var un = [], ln = [];
  ((data && data.BANK) || []).forEach(function (q) {
    if (q.cat !== cat) return;
    (learned.indexOf(q.id) >= 0 ? ln : un).push(q);
  });
  return shuffle(rng, un).concat(shuffle(rng, ln));
}
function buildRound(data, opts) {
  var rng = opts.rng || createRng(opts.seed);
  var progress = opts.progress || {};
  var cats = (opts.cats || []).filter(function (c) { return CATS.indexOf(c) >= 0; });
  cats = CATS.filter(function (c) { return cats.indexOf(c) >= 0; });
  var pools = cats.map(function (cat) { return { cat: cat, items: catPool(data, cat, progress, rng), idx: 0 }; });
  var chosen = [];
  var progressed = true;
  while (chosen.length < TOTAL && progressed) {
    progressed = false;
    for (var i = 0; i < pools.length && chosen.length < TOTAL; i++) {
      var p = pools[i];
      if (p.idx < p.items.length) { chosen.push(p.items[p.idx++]); progressed = true; }
    }
  }
  return chosen.map(function (q) {
    var order = shuffle(rng, q.c.map(function (_, i) { return i; }));
    return { id: q.id, cat: q.cat, src: q.src, order: order, difficulty: null };
  });
}
function summarize(events) {
  var score = 0, perCat = {}, correctIds = [], wrongIds = [];
  (events || []).forEach(function (ev) {
    if (!ev) return;
    var pc = perCat[ev.cat] || (perCat[ev.cat] = { ok: 0, total: 0 });
    pc.total++;
    if (ev.ok) { score++; pc.ok++; if (ev.id) correctIds.push(ev.id); }
    else if (ev.id) wrongIds.push(ev.id);
  });
  return { score: score, perCat: perCat, correctIds: correctIds, wrongIds: wrongIds, answered: (events || []).length };
}
function fnv(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
/* The lab's daily set, verbatim: FNV hash of the date +
   question id, first 10 in hash order. Values unchanged. */
function dailySet(data, dateStr) {
  var B = (data && data.BANK) || [];
  var scored = B.map(function (q) { return { id: q.id, cat: q.cat, h: fnv("bn446:" + dateStr + ":" + q.id) }; });
  scored.sort(function (a, b) { return a.h - b.h || (a.id < b.id ? -1 : 1); });
  var picks = scored.slice(0, 10);
  return { ids: picks.map(function (p) { return p.id; }), cats: picks.map(function (p) { return p.cat; }) };
}
var EXPECTED_PERCAT = { manners: 97, knowledge: 82, science: 58, hosp: 50, music: 50, photo: 50, games: 54, words: 57, life: 61 };
var VECTOR_SCIENCE = ["s04", "s49", "s05", "s11", "s08"];
function selfTest(dataOpt) {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var data = dataOpt || global.__gqData || null;
  var r1 = createRng(410), r2 = createRng(410), r3 = createRng(411);
  var s1 = [r1(), r1(), r1()].join(","), s2 = [r2(), r2(), r2()].join(","), s3 = [r3(), r3(), r3()].join(",");
  t("rng reproducible and distinct", s1 === s2 && s1 !== s3);
  if (!data) { t("data present", false); return finish(); }
  var v = validateBank(data);
  t("bank validation (id unique / cat in 9 / choices 2 or 4 / answer in range / why ja+en / src present)", v.ok && v.total === 559);
  var bc = bankCounts(data);
  t("bank counts (559 total, per-category as measured, 97 two-choice + 462 four-choice)", bc.total === 559 && bc.cats === 9 && bc.twoChoice === 97 && bc.fourChoice === 462 && CATS.every(function (c) { return bc.perCat[c] === EXPECTED_PERCAT[c]; }));
  // single-category fixed vector (legacy semantics preserved)
  var vsci = buildRound(data, { cats: ["science"], progress: {}, rng: createRng(410) });
  t("fixed vector science-only seed 410 (legacy semantics preserved)", vsci.map(function (q) { return q.id; }).join("|") === VECTOR_SCIENCE.join("|"));
  // corrected mix vector (taken 2026-12-05 with this core)
  var vmix = buildRound(data, { cats: CATS.slice(), progress: {}, rng: createRng(410) });
  t("mix allocation (round-robin: 5 questions span 5 distinct categories)", vmix.length === 5 && vmix.map(function (q) { return q.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).length === 5);
  t("mix fixed vector seed 410 (corrected allocation)", vmix.map(function (q) { return q.id; }).join("|") === "m19|k71|s17|h01|u04");
  // determinism
  var d1 = JSON.stringify(buildRound(data, { cats: ["music", "science"], progress: {}, rng: createRng(99) }));
  var d2 = JSON.stringify(buildRound(data, { cats: ["music", "science"], progress: {}, rng: createRng(99) }));
  var d3 = JSON.stringify(buildRound(data, { cats: ["music", "science"], progress: {}, rng: createRng(100) }));
  t("determinism (same seed same round, different seed differs)", d1 === d2 && d1 !== d3);
  // unlearned priority: single category with >=5 unlearned deals no learned
  var progPart = {}; progPart.science = data.BANK.filter(function (q) { return q.cat === "science"; }).slice(0, 10).map(function (q) { return q.id; });
  var upOk = true;
  for (var us = 0; us < 40; us++) {
    buildRound(data, { cats: ["science"], progress: progPart, rng: createRng(us + 7) }).forEach(function (q) { if (progPart.science.indexOf(q.id) >= 0) upOk = false; });
  }
  t("unlearned priority (learned never dealt while >=5 unlearned remain)", upOk);
  // allocation: two categories alternate while both have stock
  var alt = buildRound(data, { cats: ["music", "photo"], progress: {}, rng: createRng(3) });
  t("round-robin alternation (2 categories -> 3 + 2)", alt.length === 5 && alt.filter(function (q) { return q.cat === "music"; }).length === 3 && alt.filter(function (q) { return q.cat === "photo"; }).length === 2);
  // choice orders are permutations, difficulty form present
  var ordOk = true;
  for (var os = 0; os < 60; os++) {
    buildRound(data, { cats: CATS.slice(), progress: {}, rng: createRng(os * 31 + 1) }).forEach(function (q) {
      var item = null;
      data.BANK.forEach(function (b) { if (b.id === q.id) item = b; });
      if (!item || q.order.length !== item.c.length || q.difficulty !== null) ordOk = false;
      else { var seen = {}; q.order.forEach(function (ci) { if (seen[ci] || ci < 0 || ci >= item.c.length) ordOk = false; seen[ci] = 1; }); }
    });
  }
  t("choice orders are permutations + difficulty:null form (60 seeds)", ordOk);
  // summarize reconstruction
  var evs = vmix.map(function (q, i) { return { id: q.id, cat: q.cat, ok: i % 2 === 0 }; });
  var sm = summarize(evs);
  t("summarize reconstructs score/perCat/id lists", sm.answered === 5 && sm.score === 3 && sm.correctIds.length === 3 && sm.wrongIds.length === 2);
  // daily set verbatim check (FNV lineage, 10 distinct)
  var ds = dailySet(data, "2026-12-05");
  var dsSeen = {}; ds.ids.forEach(function (id) { dsSeen[id] = 1; });
  t("dailySet (10 distinct ids, deterministic)", ds.ids.length === 10 && Object.keys(dsSeen).length === 10 && dailySet(data, "2026-12-05").ids.join("|") === ds.ids.join("|"));
  // performance
  var t0 = Date.now();
  for (var pi = 0; pi < 1000; pi++) buildRound(data, { cats: CATS.slice(), progress: {}, rng: createRng(pi) });
  t("performance (1000 rounds < 5000 ms)", Date.now() - t0 < 5000);
  return finish();
  function finish() {
    var passed = checks.filter(function (c) { return c.pass; }).length;
    return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
  }
}
global.GQuizCoreV2 = {
  marker: "bn562-core-1",
  TOTAL: TOTAL, CATS: CATS.slice(),
  createRng: createRng, shuffle: shuffle,
  validateBank: validateBank, bankCounts: bankCounts,
  buildRound: buildRound, summarize: summarize, dailySet: dailySet,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
