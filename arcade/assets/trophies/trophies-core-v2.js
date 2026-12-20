/* ===== BN-616: TrophiesCoreV2 =====
   Pure core for the achievements / trophy shelf.
   Marker bn616-core-1. Canonical home of: the
   definition ledger (211 entries: base 26 + cross 14
   + per-title 171, in the legacy registration order),
   the genre tables, GAME_KEYS and ACH_TITLES, and the
   pure derivation evaluate(snapshot, unlockMap) ->
   { progress, newly } over a fixed snapshot type.
   The derivations previously lived only inside
   module 39 as the get() closures of three separate
   construction paths (ACH / ACHX / ACH2); the core
   states the same capped-progress rules as data
   (field / wins-key / flag / genre / title-play
   rules) so the ledger is one shape. Names, icons
   and title strings stay verbatim in module 39 (the
   three legacy name forms are a presentation matter,
   spec 4-3); the core carries ids, kinds, goals and
   the derivation rules only.
   Lane decisions (spec section 4, recorded in
   STATUS-BN616 before any definition was touched):
   (1) Genre inconsistencies, 4 items. genre_action
   was unreachable (table 16 titles, goal 17): the
   goal is fixed to 16 by option (i) -- no unlock
   record for it can exist, so no recorded unlock is
   contradicted and none is revoked. The other three
   (puzzle goal 7 of 8, gambling 17 of 18, learn 5
   of 7) keep their goals verbatim (raising them
   would strand already-recorded unlocks in a
   "unlocked but short" state) and only their
   description wording is corrected by option (iii)
   in module 39: the word "all" is dropped so the
   text states the real condition. Existing unlock
   records are never revoked, in any case.
   (2) Core scope is ledger + evaluate + the fixed
   snapshot type only; snapshot assembly (storage
   reads), renderTrophy and the celebration queue
   stay in the shell. (3) Consumers (lab module 219,
   modules 94/95/96/101/107) are untouched; the
   public face __achievements keeps its shape.
   (4) The 6-second poll and the earn hooks stay in
   the shell at their legacy positions.
   The core is pure and stateless: it writes
   nothing, reads no clock and uses no entropy
   source; timestamps for newly unlocked ids are
   stamped by the shell. Achievements never pay
   coins (BN-203 contract): the core holds no
   economy reference at all. Frozen (spec section
   3): all 211 definitions (ids, conditions, goals
   -- with the single genre_action goal correction
   above -- names, titles, icons, registration
   order), the genre tables and GAME_KEYS, the
   unlock record shape in arcade-expansion-v1, the
   backfill silence, the celebration behaviour, the
   shelf display, and every save key. */
(function (global) {
"use strict";
var GAME_KEYS = ["chess", "mahjong", "reversi", "connect4", "gomoku", "billiards", "rubik", "cubefall", "snake", "breakout", "mines", "g2048", "memory", "sudoku", "blackjack", "mole", "simon", "flappy", "shooter", "roulette", "slots", "baccarat", "videopoker", "fishing", "langquiz", "gquiz"];
var ACH_TITLES = ["chess", "mahjong", "reversi", "connect4", "gomoku", "checkers", "shogi", "chaosboard", "tictactoe", "rubik", "mines", "g2048", "memory", "sudoku", "hitokaki", "arrowpuzzle", "cubefall", "snake", "breakout", "mole", "simon", "flappy", "shooter", "billiards", "fishing", "pcbfarm", "kartgp", "stocks", "smashdown", "tunnelrush", "rusharmy", "holes", "patapin", "blackjack", "roulette", "slots", "baccarat", "videopoker", "holdem", "craps", "casinowar", "sicbo", "bigsix", "lottery", "pachinko", "keiba", "keirin", "kyotei", "autorace", "sportsbet", "hairline", "langquiz", "gquiz", "board", "library", "turntable", "retro"];
var GENRES = {
  board: ["chess", "mahjong", "reversi", "connect4", "gomoku", "checkers", "shogi", "chaosboard", "tictactoe"],
  puzzle: ["rubik", "mines", "g2048", "memory", "sudoku", "hitokaki", "arrowpuzzle", "qrmaze"],
  action: ["cubefall", "snake", "breakout", "mole", "simon", "flappy", "shooter", "billiards", "fishing", "pcbfarm", "kartgp", "smashdown", "tunnelrush", "rusharmy", "holes", "patapin"],
  gambling: ["blackjack", "roulette", "slots", "baccarat", "videopoker", "holdem", "craps", "casinowar", "sicbo", "bigsix", "lottery", "pachinko", "keiba", "keirin", "kyotei", "autorace", "sportsbet", "stocks"],
  learn: ["hairline", "langquiz", "gquiz", "board", "library", "bytebeat", "nobellab"]
};
var GENRE_KEYS = ["board", "puzzle", "action", "gambling", "learn"];
/* Rule forms: f = snapshot field, w = wins[key],
   fl = flags[key] ? 1 : 0, g = genrePlayed[key],
   t = per-title play count (pcAll[titleKey]),
   rev = the rev10 composite (3 board games x 3). */
var BASE = [
  ["firstWin", "f", "winsTotal", 1], ["chess10", "w", "chess", 10],
  ["mjFirst5", "f", "mjFirst", 5], ["yakuman", "fl", "yakuman", 1],
  ["dex10", "f", "dex", 10], ["dex36", "f", "dex", 36],
  ["allTitles", "f", "titles", 20], ["plays100", "f", "plays", 100],
  ["hunt", "fl", "hunt", 1], ["gacha1", "f", "pulls", 1],
  ["gacha10", "f", "pulls", 10], ["stamps10", "f", "stamps", 10],
  ["streak3", "f", "lgBest", 3], ["streak5", "f", "lgBest", 5],
  ["leagueSum10", "f", "lgSum", 10], ["vip", "fl", "vip", 1],
  ["life1000", "f", "lifetime", 1000], ["life5000", "f", "lifetime", 5000],
  ["life10000", "f", "lifetime", 10000], ["life30000", "f", "lifetime", 30000],
  ["mjGames10", "f", "mjGames", 10], ["wins25", "f", "winsTotal", 25],
  ["dex20", "f", "dex", 20], ["rankMaster", "f", "rank", 4],
  ["memories5", "f", "memories", 5], ["rev10", "rev", "", 9]
];
var CROSS = [
  ["titles10", "f", "titlesAll", 10], ["titles25", "f", "titlesAll", 25],
  ["titles40", "f", "titlesAll", 40], ["titles57", "f", "titlesAll", 57],
  ["plays500", "f", "playsAll", 500], ["plays1000", "f", "playsAll", 1000],
  ["genre_board", "g", "board", 9], ["genre_puzzle", "g", "puzzle", 7],
  ["genre_action", "g", "action", 16], ["genre_gambling", "g", "gambling", 17],
  ["genre_learn", "g", "learn", 5], ["dex72", "f", "dexAll", 72],
  ["mascot8", "f", "mascots", 8], ["records9", "f", "records", 9]
];
var TITLE_GOALS = [1, 10, 30];
var DEFS = [];
BASE.forEach(function (r) { DEFS.push({ id: r[0], kind: "cross", rule: r[1], key: r[2], goal: r[3] }); });
CROSS.forEach(function (r) { DEFS.push({ id: r[0], kind: "cross", rule: r[1], key: r[2], goal: r[3] }); });
ACH_TITLES.forEach(function (k) { TITLE_GOALS.forEach(function (g, i) { DEFS.push({ id: "pt_" + k + "_" + g, kind: "title", titleKey: k, tier: i + 1, rule: "t", key: k, goal: g }); }); });
function num(v) { return typeof v === "number" && isFinite(v) ? v : 0; }
function rawOf(def, d) {
  d = d || {};
  if (def.rule === "f") return num(d[def.key]);
  if (def.rule === "w") return num((d.wins || {})[def.key]);
  if (def.rule === "fl") return (d.flags || {})[def.key] ? 1 : 0;
  if (def.rule === "g") return num((d.genrePlayed || {})[def.key]);
  if (def.rule === "t") return num((d.pcAll || {})[def.key]);
  if (def.rule === "rev") { var w = d.wins || {}; return Math.min(3, num(w.reversi)) + Math.min(3, num(w.connect4)) + Math.min(3, num(w.gomoku)); }
  return 0;
}
function progressOf(def, d) { var cur = Math.min(def.goal, rawOf(def, d)); return { id: def.id, cur: cur, goal: def.goal }; }
function evaluate(snapshot, unlockMap) {
  var um = unlockMap || {}, progress = [], newly = [];
  for (var i = 0; i < DEFS.length; i++) {
    var p = progressOf(DEFS[i], snapshot);
    progress.push(p);
    if (p.cur >= p.goal && !um[p.id]) newly.push(p.id);
  }
  return { progress: progress, newly: newly };
}
function emptySnapshot() {
  return { lifetime: 0, titles: 0, plays: 0, dex: 0, stamps: 0, pulls: 0, wins: {}, winsTotal: 0, mjFirst: 0, mjGames: 0, lgBest: 0, lgSum: 0, rank: 0, memories: 0, flags: {}, pcAll: {}, titlesAll: 0, playsAll: 0, genrePlayed: {}, dexAll: 0, mascots: 1, records: 5 };
}
function saturatedSnapshot() {
  var pc = {}, gp = {};
  ACH_TITLES.forEach(function (k) { pc[k] = 999; });
  GENRE_KEYS.forEach(function (g) { gp[g] = GENRES[g].length; });
  return { lifetime: 999999, titles: 26, plays: 99999, dex: 72, stamps: 999, pulls: 999, wins: { chess: 999, reversi: 999, connect4: 999, gomoku: 999 }, winsTotal: 9999, mjFirst: 999, mjGames: 999, lgBest: 99, lgSum: 999, rank: 9, memories: 999, flags: { yakuman: 1, hunt: 1, vip: 1 }, pcAll: pc, titlesAll: 57, playsAll: 99999, genrePlayed: gp, dexAll: 72, mascots: 8, records: 9 };
}
function genreGaps() {
  var out = {};
  CROSS.forEach(function (r) { if (r[1] === "g") out[r[0]] = GENRES[r[2]].length - r[3]; });
  return out;
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
function fixedVector() {
  var e = evaluate(emptySnapshot(), {}), s = evaluate(saturatedSnapshot(), {});
  var byId = {}; e.progress.forEach(function (p) { byId[p.id] = p; });
  var sBy = {}; s.progress.forEach(function (p) { sBy[p.id] = p; });
  return { total: DEFS.length, emptyNewly: e.newly.length, emptyAllZero: e.progress.every(function (p) { return p.cur === 0 || p.id === "mascot8" || p.id === "records9"; }), emptyMascot: byId.mascot8, emptyRecords: byId.records9,
    satNewly: s.newly.length, satAction: sBy.genre_action, gaps: genreGaps(),
    titlesPerTitle: ACH_TITLES.map(function (k) { return DEFS.filter(function (d) { return d.titleKey === k; }).length; }).filter(function (n) { return n !== 3; }).length,
    gameKeysSubset: GAME_KEYS.every(function (k) { return ACH_TITLES.indexOf(k) >= 0; }) };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, pass: !!ok }); }
  var ids = {}, dup = 0;
  DEFS.forEach(function (d) { if (ids[d.id]) dup++; ids[d.id] = 1; });
  ck("ledger is 211 = 26 + 14 + 171", DEFS.length === 211 && BASE.length === 26 && CROSS.length === 14);
  ck("ids are unique", dup === 0);
  ck("per-title grid is 57 x 3 (1/10/30)", ACH_TITLES.length === 57 && DEFS.filter(function (d) { return d.kind === "title"; }).length === 171);
  ck("genre tables are 9/8/16/18/7", GENRES.board.length === 9 && GENRES.puzzle.length === 8 && GENRES.action.length === 16 && GENRES.gambling.length === 18 && GENRES.learn.length === 7);
  ck("GAME_KEYS 26 is a subset of ACH_TITLES", GAME_KEYS.length === 26 && fixedVector().gameKeysSubset);
  var e = evaluate(emptySnapshot(), {});
  ck("empty snapshot: nothing newly; cur 0 except the achData defaults mascot8=1 / records9=5", e.newly.length === 0 && e.progress.every(function (p) { return p.cur === 0 || (p.id === "mascot8" && p.cur === 1) || (p.id === "records9" && p.cur === 5); }));
  var s = evaluate(saturatedSnapshot(), {});
  ck("saturated snapshot: all 211 reachable (genre_action fixed to 16)", s.newly.length === 211);
  ck("genre gaps after the lane decision are board 0 / puzzle +1 / action 0 / gambling +1 / learn +2 (table minus goal)", JSON.stringify(genreGaps()) === JSON.stringify({ genre_board: 0, genre_puzzle: 1, genre_action: 0, genre_gambling: 1, genre_learn: 2 }));
  ck("progress is capped: 0 <= cur <= goal for every definition", s.progress.every(function (p) { return p.cur >= 0 && p.cur <= p.goal && p.goal >= 1; }));
  var again = evaluate(saturatedSnapshot(), { firstWin: 1, genre_action: 1 });
  ck("idempotent: recorded ids never reappear in newly", again.newly.indexOf("firstWin") < 0 && again.newly.indexOf("genre_action") < 0 && again.newly.length === 209);
  ck("determinism: same inputs give identical stable output", stableStringify(evaluate(saturatedSnapshot(), {})) === stableStringify(evaluate(saturatedSnapshot(), {})));
  ck("rev10 composite: 3+3+3 caps at 9, partial sums stay partial", progressOf(DEFS.filter(function (d) { return d.id === "rev10"; })[0], { wins: { reversi: 9, connect4: 1, gomoku: 0 } }).cur === 4);
  ck("mascot8 / records9 stay locked on the empty defaults (1 / 5)", evaluate(emptySnapshot(), {}).newly.indexOf("mascot8") < 0 && evaluate(emptySnapshot(), {}).newly.indexOf("records9") < 0);
  ck("input snapshot is never mutated", (function () { var snap = emptySnapshot(); var before = stableStringify(snap); evaluate(snap, {}); return stableStringify(snap) === before; })());
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { passed: passed, total: checks.length, checks: checks };
}
global.TrophiesCoreV2 = { marker: "bn616-core-1", version: "BN-616", gameKeys: GAME_KEYS.slice(), titles: ACH_TITLES.slice(), genres: GENRES, genreKeys: GENRE_KEYS.slice(), definitions: DEFS, evaluate: evaluate, progressOf: progressOf, emptySnapshot: emptySnapshot, saturatedSnapshot: saturatedSnapshot, genreGaps: genreGaps, fixedVector: fixedVector, stableStringify: stableStringify, selfTest: selfTest };
})(typeof window !== "undefined" ? window : globalThis);
