/* HistorysortCoreV2 — BN-602. Pure history-sort core.
   No DOM, no storage, no coins. The core owns: the frozen
   event ledger (Japan 12 / World 17, verbatim, in year order —
   the registration order is the pool definition and must
   never change; each event carries a source class src:
   textbook for a settled textbook year, circa for an
   approximate year, traditional for a conventional year with
   a competing scholarly dating), question generation (deal:
   shuffle the mode pool with a caller-supplied draw stream,
   take 5, shuffle again, reverse when the deal would already
   be sorted), and the tap state machine (only the smallest
   unplaced year is ever accepted, so the placed list is
   always a prefix of the correct order; mistakes are
   unbounded and never block completion; a game is a clear
   when it completes with at most 3 mistakes).
   The mixed pool is the union of both pools sorted by year;
   the two pools share no year, so the mixed order is unique.
   The core holds no draw source of its own: the shell passes
   a stream built by ARCADE_RNG.createRng(seed), whose output
   sequence was verified identical to the legacy local
   mulberry stream (200 draws x 4 seeds, plus all nine frozen
   deal vectors), so the fixed vectors below are unchanged.
   The shell always hands the core an explicit seed: a pinned
   seed goes through createRng directly, and a fresh game
   takes its seed number from a gameRng("historysort") draw
   (the BN-590 pattern), so the seed is always recorded in
   the state and the settlement key always carries a real
   seed — the old null-seed / clock-fallback key is gone.
   gameId stays a shell-side section-local counter (spec
   section 4 item 4). The core never touches coins: the
   settlement (historyClear 25, once per cleared game, keyed
   history:<mode>:<gameId>:<seed>) stays shell-side, frozen.
   Frozen game design: 3 modes, 5 events per game, years
   hidden until completion, smallest-year-only judgment, no
   partial credit, no mistake cap, clear = complete with at
   most 3 mistakes, the ledger years and names, the save key
   arcade-history-v1 and the public face __history.
   Section-4 inventory (STATUS-BN602): (1) the core cut is
   ledger + deal + tap machine only; the map-quiz and jigsaw
   sections sharing module 128 are untouched; (2) the
   ARCADE_RNG route is createRng(seed) for a pinned seed —
   sequence identity with the legacy stream verified, so the
   vectors stay canonical (the gameRng hash route is used
   only to mint a fresh seed number, never to deal);
   (3) source classes fixed for all 29 events: circa is the
   pyramid (-2560) and Gutenberg (1440), traditional is the
   Kamakura shogunate (1192, with the 1185 dating noted in
   the ledger), the other 26 are textbook; (4) gameId stays
   a shell-side counter; (5) no lab module is created (the
   title has none today and keeps none); (6) rules text
   (module 38) and assist tips (module 109) re-checked
   against the ledger, unchanged.
   Marker: bn602-core-1. */
(function (global) {
"use strict";
var EVENTS = [
  { id: "shotoku", y: 593, t: "聖徳太子が摂政になる", en: "Prince Shotoku becomes regent", src: "textbook" },
  { id: "taika", y: 645, t: "大化の改新", en: "Taika Reform", src: "textbook" },
  { id: "heijo", y: 710, t: "平城京に都を移す", en: "Capital moves to Heijo-kyo (Nara)", src: "textbook" },
  { id: "heian", y: 794, t: "平安京に都を移す", en: "Capital moves to Heian-kyo (Kyoto)", src: "textbook" },
  { id: "kamakura", y: 1192, t: "源頼朝が征夷大将軍になる", en: "Minamoto no Yoritomo becomes shogun", src: "traditional" },
  { id: "ashikaga", y: 1338, t: "足利尊氏が征夷大将軍になる", en: "Ashikaga Takauji becomes shogun", src: "textbook" },
  { id: "onin", y: 1467, t: "応仁の乱が始まる", en: "Onin War begins", src: "textbook" },
  { id: "tanegashima", y: 1543, t: "鉄砲が種子島に伝来する", en: "Firearms arrive at Tanegashima", src: "textbook" },
  { id: "edo", y: 1603, t: "徳川家康が江戸幕府を開く", en: "Tokugawa Ieyasu founds the Edo shogunate", src: "textbook" },
  { id: "meiji", y: 1868, t: "明治元年（明治維新）", en: "Meiji Restoration (first year of Meiji)", src: "textbook" },
  { id: "ww2end", y: 1945, t: "第二次世界大戦が終わる", en: "World War II ends", src: "textbook" },
  { id: "tokyo1964", y: 1964, t: "東京オリンピックが開かれる", en: "Tokyo Olympics held", src: "textbook" }
];
var WEVENTS = [
  { id: "pyramid", y: -2560, t: "ギザの大ピラミッドが建てられる", en: "Great Pyramid of Giza is built", src: "circa" },
  { id: "olympics", y: -776, t: "古代オリンピックが始まる", en: "First ancient Olympic Games", src: "textbook" },
  { id: "qin", y: -221, t: "秦の始皇帝が中国を統一する", en: "Qin Shi Huang unifies China", src: "textbook" },
  { id: "rome", y: 476, t: "西ローマ帝国が滅びる", en: "Western Roman Empire falls", src: "textbook" },
  { id: "hijra", y: 622, t: "ムハンマドがメディナへ移住する（ヒジュラ）", en: "The Hijra: Muhammad moves to Medina", src: "textbook" },
  { id: "hastings", y: 1066, t: "ノルマン征服（ヘイスティングズの戦い）", en: "Norman Conquest (Battle of Hastings)", src: "textbook" },
  { id: "magna", y: 1215, t: "マグナ・カルタが承認される", en: "Magna Carta is sealed", src: "textbook" },
  { id: "gutenberg", y: 1440, t: "グーテンベルクが活版印刷を始める", en: "Gutenberg develops the printing press", src: "circa" },
  { id: "columbus", y: 1492, t: "コロンブスがアメリカ大陸に到達する", en: "Columbus reaches the Americas", src: "textbook" },
  { id: "newton", y: 1687, t: "ニュートンが『プリンキピア』を出版する", en: "Newton publishes the Principia", src: "textbook" },
  { id: "independence", y: 1776, t: "アメリカ独立宣言", en: "US Declaration of Independence", src: "textbook" },
  { id: "frenchrev", y: 1789, t: "フランス革命が始まる", en: "French Revolution begins", src: "textbook" },
  { id: "suez", y: 1869, t: "スエズ運河が開通する", en: "Suez Canal opens", src: "textbook" },
  { id: "wright", y: 1903, t: "ライト兄弟が初の動力飛行に成功する", en: "Wright brothers' first powered flight", src: "textbook" },
  { id: "apollo", y: 1969, t: "アポロ11号が月面に着陸する", en: "Apollo 11 lands on the Moon", src: "textbook" },
  { id: "berlin", y: 1989, t: "ベルリンの壁が崩壊する", en: "Berlin Wall falls", src: "textbook" },
  { id: "web", y: 1991, t: "ワールド・ワイド・ウェブが一般公開される", en: "World Wide Web opens to the public", src: "textbook" }
];
var MIXED = EVENTS.concat(WEVENTS).sort(function (a, b) { return a.y - b.y; });
var POOLS = { japan: EVENTS, world: WEVENTS, mixed: MIXED };
var DEAL_N = 5;
var CLEAR_MISTAKES = 3;
function poolOf(mode) { return POOLS[mode] || POOLS.japan; }
function eventById(mode, id) {
  var ps = poolOf(mode);
  for (var i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i];
  return null;
}
function eventByYear(mode, y) {
  var ps = poolOf(mode);
  for (var i = 0; i < ps.length; i++) if (ps[i].y === y) return ps[i];
  return null;
}
function rangeOf(mode) {
  var ps = poolOf(mode);
  return { min: ps[0].y, max: ps[ps.length - 1].y };
}
function shuffled(arr, rnd) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function dealFor(rnd, mode) {
  var picks = shuffled(poolOf(mode), rnd).slice(0, DEAL_N);
  var deal = shuffled(picks, rnd);
  if (deal.every(function (e, i) { return i === 0 || deal[i - 1].y < e.y; })) deal.reverse();
  return deal;
}
function newGame(rnd, mode, seed) {
  return { seed: seed, mode: mode, deal: dealFor(rnd, mode), placed: [], mistakes: 0, over: false, core: true };
}
function nextExpected(S) {
  if (!S || S.over) return null;
  var best = null;
  S.deal.forEach(function (e) {
    if (S.placed.indexOf(e) >= 0) return;
    if (!best || e.y < best.y) best = e;
  });
  return best;
}
/* tap accepts an event object or a bare year; resolution is
   by year inside the current deal, so shell-side copies of an
   event resolve to the core's own ledger entry. */
function tap(S, evOrYear) {
  if (!S || S.over) return false;
  var y = typeof evOrYear === "number" ? evOrYear : (evOrYear && evOrYear.y);
  var ev = null;
  for (var i = 0; i < S.deal.length; i++) if (S.deal[i].y === y) { ev = S.deal[i]; break; }
  if (!ev || S.placed.indexOf(ev) >= 0) return false;
  var exp = nextExpected(S);
  if (ev === exp) {
    S.placed.push(ev);
    if (S.placed.length >= S.deal.length) S.over = true;
    return true;
  }
  S.mistakes++;
  return false;
}
function correctOrder(S) {
  return S ? S.deal.slice().sort(function (a, b) { return a.y - b.y; }).map(function (e) { return e.y; }) : [];
}
function isClear(S) { return !!S && S.over && S.mistakes <= CLEAR_MISTAKES; }
function snapshot(S) {
  var o = {
    seed: S.seed, mode: S.mode,
    deal: S.deal.map(function (e) { return e.y; }),
    placed: S.placed.map(function (e) { return e.y; }),
    mistakes: S.mistakes, over: S.over
  };
  var keys = Object.keys(o).sort(), out = {};
  keys.forEach(function (k) { out[k] = o[k]; });
  return JSON.stringify(out);
}
function playthrough(rnd, mode, seed, wrongTaps) {
  var S = newGame(rnd, mode, seed);
  var guard = 0;
  while (!S.over && guard++ < 40) {
    var exp = nextExpected(S);
    if (!exp) break;
    if (wrongTaps > 0) {
      var wrong = null;
      S.deal.forEach(function (e) { if (e !== exp && S.placed.indexOf(e) < 0) wrong = e; });
      if (wrong) { tap(S, wrong.y); wrongTaps--; continue; }
      wrongTaps = 0;
    }
    tap(S, exp.y);
  }
  return S;
}
var VECTOR_SEEDS = [["japan", 1], ["japan", 42], ["japan", 602], ["world", 1], ["world", 42], ["world", 602], ["mixed", 1], ["mixed", 42], ["mixed", 602]];
function fixedVector(createRng) {
  var out = {};
  VECTOR_SEEDS.forEach(function (pair) {
    var S = newGame(createRng(pair[1]), pair[0], pair[1]);
    out[pair[0] + pair[1]] = {
      deal: S.deal.map(function (e) { return e.y; }),
      correct: correctOrder(S)
    };
  });
  return out;
}
function selfTest(createRng) {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var v = fixedVector(createRng);
  var EXPECT = {
    japan1: [[1868, 1467, 1945, 1192, 710], [710, 1192, 1467, 1868, 1945]],
    japan42: [[593, 1945, 710, 1338, 1868], [593, 710, 1338, 1868, 1945]],
    japan602: [[645, 1543, 1945, 794, 1603], [645, 794, 1543, 1603, 1945]],
    world1: [[-776, 1989, 1066, 1991, 622], [-776, 622, 1066, 1989, 1991]],
    world42: [[622, 1492, 1969, -2560, 1903], [-2560, 622, 1492, 1903, 1969]],
    world602: [[1869, 1989, 1215, 1066, 1776], [1066, 1215, 1776, 1869, 1989]],
    mixed1: [[1192, 1066, 622, 1338, 1869], [622, 1066, 1192, 1338, 1869]],
    mixed42: [[-776, 1869, 622, 1467, 476], [-776, 476, 622, 1467, 1869]],
    mixed602: [[1868, -2560, 476, 1776, 1492], [-2560, 476, 1492, 1776, 1868]]
  };
  Object.keys(EXPECT).forEach(function (k) {
    ck("deal vector " + k + " matches the frozen learning-round vector",
      JSON.stringify(v[k].deal) === JSON.stringify(EXPECT[k][0]) && JSON.stringify(v[k].correct) === JSON.stringify(EXPECT[k][1]));
  });
  ck("ledger counts 12 / 17 / 29, each pool strictly increasing, no year shared between pools",
    EVENTS.length === 12 && WEVENTS.length === 17 && MIXED.length === 29 &&
    [EVENTS, WEVENTS, MIXED].every(function (ps) { return ps.every(function (e, i) { return i === 0 || ps[i - 1].y < e.y; }); }) &&
    EVENTS.every(function (e) { return !eventByYear("world", e.y); }));
  ck("source classes: circa is pyramid + gutenberg only, traditional is kamakura only, textbook 26",
    (function () {
      var all = EVENTS.concat(WEVENTS), circa = all.filter(function (e) { return e.src === "circa"; }),
        trad = all.filter(function (e) { return e.src === "traditional"; }),
        text = all.filter(function (e) { return e.src === "textbook"; });
      return circa.length === 2 && circa.map(function (e) { return e.id; }).sort().join("/") === "gutenberg/pyramid" &&
        trad.length === 1 && trad[0].id === "kamakura" && text.length === 26;
    })());
  ck("deal soundness over 200 mixed seeds: 5 unique pool years, never already sorted",
    (function () {
      for (var s = 0; s < 200; s++) {
        var d = dealFor(createRng(602000 + s), "mixed").map(function (e) { return e.y; });
        var seen = {};
        if (d.length !== 5) return false;
        for (var i = 0; i < d.length; i++) { if (seen[d[i]] || !eventByYear("mixed", d[i])) return false; seen[d[i]] = 1; }
        var sorted = d.every(function (y, i) { return i === 0 || d[i - 1] < y; });
        if (sorted) return false;
      }
      return true;
    })());
  ck("tap soundness: placed is always a prefix of the correct order (with wrong taps mixed in)",
    ["japan", "world", "mixed"].every(function (m) {
      var S = playthrough(createRng(77), m, 77, 3);
      var co = correctOrder(S);
      return S.placed.every(function (e, i) { return e.y === co[i]; });
    }));
  ck("termination: correct-order tapping always completes (50 seeds x 3 modes), mistakes never block",
    (function () {
      for (var s = 0; s < 50; s++) for (var mi = 0; mi < 3; mi++) {
        var S = playthrough(createRng(9000 + s), ["japan", "world", "mixed"][mi], 9000 + s, 0);
        if (!S.over || S.placed.length !== 5) return false;
      }
      var S2 = playthrough(createRng(5), "japan", 5, 9);
      return S2.over && S2.mistakes === 9 && !isClear(S2);
    })());
  ck("clear boundary: 3 mistakes still clears, 4 does not; the core state carries no payment field",
    (function () {
      var a = playthrough(createRng(11), "world", 11, 3);
      var b = playthrough(createRng(11), "world", 11, 4);
      return isClear(a) && a.mistakes === 3 && b.over && b.mistakes === 4 && !isClear(b) && !("paid" in a) && !("paid" in b);
    })());
  ck("seed determinism: same seed and inputs give the same snapshot",
    snapshot(playthrough(createRng(602), "mixed", 602, 2)) === snapshot(playthrough(createRng(602), "mixed", 602, 2)));
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.HistorysortCoreV2 = {
  marker: "bn602-core-1",
  EVENTS: EVENTS, WEVENTS: WEVENTS, POOLS: POOLS, DEAL_N: DEAL_N, CLEAR_MISTAKES: CLEAR_MISTAKES,
  poolOf: poolOf, eventById: eventById, eventByYear: eventByYear, rangeOf: rangeOf,
  dealFor: dealFor, newGame: newGame, nextExpected: nextExpected, tap: tap,
  correctOrder: correctOrder, isClear: isClear,
  snapshot: snapshot, playthrough: playthrough,
  fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
