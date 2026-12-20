/* WordguessCoreV2 — BN-596. Pure word-guess core.
   No DOM, no storage, no coins and no clock. The core holds no
   direct random source: answer selection receives a random
   function from the shell, which the shell builds through
   ARCADE_RNG (module 03) — pinned seeds therefore reproduce an
   answer exactly, and the fixed vector below is measured with
   the same mulberry32 algorithm ARCADE_RNG.createRng uses.
   The core owns: the two answer ledgers (katakana 9 / English
   48, verbatim from module 127 — never trimmed), the guessable
   lists (initialised to the answer lists; dictionary
   verification stays OFF, section-4 inventory item 3), the
   two-pass evaluate (green first, then yellows bounded by the
   remaining counts — verbatim from the shell), keyState
   (green > yellow > gray, never demoted), the input charset
   per mode with the completeness guarantee that every answer
   character is input-reachable (property P5), compose (the
   dakuten / handakuten / small-kana composition table the
   shell keyboard uses), pickAnswer (seeded selection),
   isValidGuess (shape + charset, with an opt-in dictionary
   check that defaults off) and grade (rebuilding a game's
   outcome — win/loss, tries, marks — from its guess list, so a
   restored run can never be settled twice).
   Section-4 inventory (STATUS-BN596): (1) dakuten input is the
   compose style — the keyboard gains one compact row with the
   dakuten / handakuten marks (they rewrite the last typed
   character through compose) and the small kana as direct
   keys, and key heights are redistributed so board plus
   keyboard still fit one 390x844 screen; (2) the answer
   ledgers are carried over verbatim with NO expansion this
   round (any addition is a separate, sourced decision);
   (3) guess verification stays OFF — any five characters from
   the charset are accepted exactly as shipped, the core only
   makes verification possible; (4) the in-progress run save
   arcade-wordle-run-v2 (mode / seed / guesses / over / won)
   is added by the shell, restored only after grade agrees,
   and a restored finished game is never re-paid or
   re-counted; (5) statistics stay as shipped (wins / plays) —
   the run save carries the guess list, from which a tries
   distribution could be derived later, but nothing is
   recorded or shown this round; (6) the rules text gains one
   sentence about the new dakuten keys (module 38), the assist
   tips are unchanged (their duplicate-letter note already
   matches the judge).
   Frozen game design: five characters, six tries, the
   two-pass green/yellow/gray judgement, the katakana and
   English modes and their switch, settlement (wordleWin 25
   coins, once per game, paid by the shell), the wins/plays
   record semantics of arcade-wordle-v1, the mode key
   arcade-wordle-mode-v1 and the public face window.__wordle.
   Marker: bn596-core-1. */
(function (global) {
"use strict";
var ANSWERS_KATA = ["サクランボ", "カレンダー", "ハンバーグ", "バイオリン", "オムライス", "ヨーグルト", "メロンパン", "フライパン", "ドライヤー"];
var ANSWERS_EN = ["APPLE", "BREAD", "CHAIR", "DANCE", "EAGLE", "FLAME", "GRAPE", "HOUSE",
  "IVORY", "JUICE", "KOALA", "LEMON", "MANGO", "NIGHT", "OCEAN", "PIANO",
  "QUEEN", "RIVER", "STONE", "TIGER", "ULTRA", "VIVID", "WATER", "YOUTH",
  "ZEBRA", "CLOUD", "DREAM", "EARTH", "FROST", "GLOBE", "HEART", "LIGHT",
  "MOUSE", "NOBLE", "OLIVE", "PEARL", "QUILT", "ROAST", "SNAKE", "TRAIN",
  "UNCLE", "VOICE", "WHALE", "YEAST", "PIZZA", "BEACH", "CANDY", "DELTA"];
var READINGS = { "サクランボ": "さくらんぼ", "カレンダー": "かれんだー", "ハンバーグ": "はんばーぐ", "バイオリン": "ばいおりん", "オムライス": "おむらいす", "ヨーグルト": "よーぐると", "メロンパン": "めろんぱん", "フライパン": "ふらいぱん", "ドライヤー": "どらいやー" };
var KATA_ROWS = ["アイウエオ", "カキクケコ", "サシスセソ", "タチツテト", "ナニヌネノ", "ハヒフヘホ", "マミムメモ", "ヤユヨラリ", "ルレロワヲ", "ンー"];
var SMALL_KEYS = ["ャ", "ュ", "ョ", "ッ", "ァ", "ィ", "ゥ", "ェ", "ォ"];
var DAKU = { "カ": "ガ", "キ": "ギ", "ク": "グ", "ケ": "ゲ", "コ": "ゴ", "サ": "ザ", "シ": "ジ", "ス": "ズ", "セ": "ゼ", "ソ": "ゾ", "タ": "ダ", "チ": "ヂ", "ツ": "ヅ", "テ": "デ", "ト": "ド", "ハ": "バ", "ヒ": "ビ", "フ": "ブ", "ヘ": "ベ", "ホ": "ボ", "ウ": "ヴ" };
var HANDAKU = { "ハ": "パ", "ヒ": "ピ", "フ": "プ", "ヘ": "ペ", "ホ": "ポ" };
var SMALL = { "ヤ": "ャ", "ユ": "ュ", "ヨ": "ョ", "ツ": "ッ", "ア": "ァ", "イ": "ィ", "ウ": "ゥ", "エ": "ェ", "オ": "ォ" };
function answers(mode) { return (mode === "en" ? ANSWERS_EN : ANSWERS_KATA).slice(); }
function guessesList(mode) { return answers(mode); }
function compose(base, mark) {
  if (mark === "daku") return DAKU[base] || null;
  if (mark === "handaku") return HANDAKU[base] || null;
  if (mark === "small") return SMALL[base] || null;
  return null;
}
function charset(mode) {
  var set = {}, out = [];
  function add(ch) { if (!set[ch]) { set[ch] = 1; out.push(ch); } }
  if (mode === "en") { "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(add); return out; }
  KATA_ROWS.forEach(function (row) { row.split("").forEach(add); });
  Object.keys(DAKU).forEach(function (k) { add(DAKU[k]); });
  Object.keys(HANDAKU).forEach(function (k) { add(HANDAKU[k]); });
  SMALL_KEYS.forEach(add);
  return out;
}
function evaluate(guess, ans) {
  var out = ["gray", "gray", "gray", "gray", "gray"], rest = {};
  var i, ch;
  for (i = 0; i < 5; i++) { if (guess[i] === ans[i]) out[i] = "green"; else rest[ans[i]] = (rest[ans[i]] || 0) + 1; }
  for (i = 0; i < 5; i++) {
    if (out[i] === "green") continue;
    ch = guess[i];
    if (rest[ch] > 0) { out[i] = "yellow"; rest[ch]--; }
  }
  return out;
}
function keyState(guesses, marks) {
  var st = {};
  guesses.forEach(function (g, gi) {
    for (var i = 0; i < 5; i++) {
      var m = marks[gi][i], cur = st[g[i]];
      if (m === "green" || (m === "yellow" && cur !== "green") || !cur) st[g[i]] = m;
    }
  });
  return st;
}
function mulberry32(seed) { var a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function pickAnswer(rng, mode) {
  var pool = mode === "en" ? ANSWERS_EN : ANSWERS_KATA;
  return pool[Math.floor(rng() * pool.length)];
}
function pickWithSeed(seed, mode) { return pickAnswer(mulberry32(seed), mode); }
function isValidGuess(word, mode, opts) {
  if (typeof word !== "string" || word.length !== 5) return false;
  var cs = charset(mode);
  for (var i = 0; i < 5; i++) if (cs.indexOf(word[i]) < 0) return false;
  if (opts && opts.verify) return guessesList(mode).indexOf(word) >= 0;
  return true;
}
function grade(ans, guesses) {
  var marks = [], won = false, over = false;
  for (var i = 0; i < guesses.length && i < 6; i++) {
    marks.push(evaluate(guesses[i], ans));
    if (guesses[i] === ans) { won = true; over = true; break; }
  }
  if (!over && guesses.length >= 6) over = true;
  return { marks: marks, won: won, over: over, tries: marks.length };
}
function reading(word) { return READINGS[word] || null; }
function fixedVector() {
  return {
    evaluateEn: [evaluate("APPLE", "APPLE"), evaluate("PPPPP", "APPLE"), evaluate("APPLE", "PPLEA"), evaluate("EERIE", "ERASE"), evaluate("SPEED", "ERASE"), evaluate("SPEED", "ABIDE")],
    evaluateKata: [evaluate("アイウエオ", "サクランボ"), evaluate("ラララララ", "サクランボ"), evaluate("ンボンボン", "サクランボ"), evaluate("ーーーーー", "カレンダー"), evaluate("トトトトト", "ヨーグルト")],
    picks: [0, 410, 596, 1000].map(function (s) { return { seed: s, kata: pickWithSeed(s, "kata"), en: pickWithSeed(s, "en") }; })
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var fv = fixedVector();
  ck("evaluate EN vectors match the learning measurement", JSON.stringify(fv.evaluateEn) === JSON.stringify([["green","green","green","green","green"],["gray","green","green","gray","gray"],["yellow","green","yellow","yellow","yellow"],["green","gray","yellow","gray","green"],["yellow","gray","yellow","yellow","gray"],["gray","gray","yellow","gray","yellow"]]));
  ck("evaluate kata vectors match the learning measurement", JSON.stringify(fv.evaluateKata) === JSON.stringify([["gray","gray","gray","gray","gray"],["gray","gray","green","gray","gray"],["yellow","yellow","gray","gray","gray"],["gray","gray","gray","gray","green"],["gray","gray","gray","gray","green"]]));
  ck("seeded picks match the learning vectors (0/410/596/1000)", JSON.stringify(fv.picks) === JSON.stringify([{ seed: 0, kata: "ハンバーグ", en: "MANGO" }, { seed: 410, kata: "フライパン", en: "ROAST" }, { seed: 596, kata: "ヨーグルト", en: "HEART" }, { seed: 1000, kata: "フライパン", en: "SNAKE" }]));
  var csK = charset("kata"), csE = charset("en");
  ck("P5 input completeness: every answer character is in the charset", ANSWERS_KATA.every(function (w) { return w.split("").every(function (ch) { return csK.indexOf(ch) >= 0; }); }) && ANSWERS_EN.every(function (w) { return w.split("").every(function (ch) { return csE.indexOf(ch) >= 0; }); }));
  ck("P5 compose reachability: dakuten, handakuten and small forms compose from base keys", compose("ハ", "daku") === "バ" && compose("ク", "daku") === "グ" && compose("ト", "daku") === "ド" && compose("ハ", "handaku") === "パ" && compose("ヤ", "small") === "ャ" && ANSWERS_KATA.every(function (w) {
    return w.split("").every(function (ch) {
      if (KATA_ROWS.join("").indexOf(ch) >= 0 || SMALL_KEYS.indexOf(ch) >= 0) return true;
      return Object.keys(DAKU).some(function (k) { return DAKU[k] === ch; }) || Object.keys(HANDAKU).some(function (k) { return HANDAKU[k] === ch; });
    });
  }));
  ck("P1 feedback soundness on duplicate letters (green+yellow per char never exceeds the answer count)", (function () {
    var pool = ANSWERS_EN.concat(ANSWERS_KATA);
    for (var a = 0; a < pool.length; a++) for (var g = 0; g < pool.length; g++) {
      var m = evaluate(pool[g], pool[a]), cnt = {};
      for (var i = 0; i < 5; i++) if (m[i] !== "gray") { cnt[pool[g][i]] = (cnt[pool[g][i]] || 0) + 1; }
      for (var ch in cnt) { var inAns = pool[a].split("").filter(function (x) { return x === ch; }).length; if (cnt[ch] > inAns) return false; }
      var allGreen = m.every(function (x) { return x === "green"; });
      if (allGreen !== (pool[g] === pool[a])) return false;
    }
    return true;
  })());
  var gr = grade("APPLE", ["PPPPP", "APPLE", "BREAD"]);
  ck("P2/P3 grade rebuilds a won game at the winning try and stops there", gr.won && gr.over && gr.tries === 2 && gr.marks.length === 2);
  var gr2 = grade("APPLE", ["BREAD", "CHAIR", "DANCE", "EAGLE", "FLAME", "GRAPE"]);
  ck("P2 six misses end the game as a loss", gr2.over && !gr2.won && gr2.tries === 6);
  var ks = keyState(["PPPPP", "APPLE"], [evaluate("PPPPP", "APPLE"), evaluate("APPLE", "APPLE")]);
  ck("P4 keyState never demotes (P stays green after an earlier gray)", ks["P"] === "green" && ks["A"] === "green");
  ck("validity: shape and charset gate, dictionary verification off by default", isValidGuess("バイオリン", "kata") && isValidGuess("ZZZZZ", "en") && !isValidGuess("ZZZZZ", "en", { verify: true }) && !isValidGuess("ABC", "en") && !isValidGuess("あいうえお", "kata"));
  ck("readings cover every katakana answer", ANSWERS_KATA.every(function (w) { return !!READINGS[w]; }));
  ck("determinism: same seed and mode pick the same answer twice", pickWithSeed(596, "kata") === pickWithSeed(596, "kata") && pickWithSeed(596, "en") === pickWithSeed(596, "en"));
  var passed = checks.filter(function (x) { return x.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.WordguessCoreV2 = {
  marker: "bn596-core-1", ANSWERS_KATA: ANSWERS_KATA, ANSWERS_EN: ANSWERS_EN, READINGS: READINGS,
  KATA_ROWS: KATA_ROWS, SMALL_KEYS: SMALL_KEYS, answers: answers, guessesList: guessesList,
  compose: compose, charset: charset, evaluate: evaluate, keyState: keyState,
  pickAnswer: pickAnswer, pickWithSeed: pickWithSeed, isValidGuess: isValidGuess, grade: grade,
  reading: reading, fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
