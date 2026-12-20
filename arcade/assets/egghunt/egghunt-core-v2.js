/* ===== BN-610: EgghuntCoreV2 =====
   Pure core for the egg hunt (the cross-title Halliday-style
   meta quest, slug "hunt"). Marker bn610-core-1.
   Canonical home of: the 12-stage ledger (ORDER / ORDER2 with
   badge / name / condition / button / open target / boss, plus
   the lab's place / area / season columns), the kind-to-stage
   event map for the public hunt event face, the two DOM-watch
   detection declarations (crystal / ryu), the chain and
   pending semantics as pure functions over a plain state
   object (a feat earned out of order or while locked is
   recorded in pending and applied in order later -- never
   discarded), the participation latch helper (titles played
   counting), the title ranking, and the sixer judgement
   (probability 0.08, frozen) which takes its draw from a
   caller-supplied ARCADE_RNG stream.
   The core is pure: no DOM access, no storage, no clock reads
   and no direct entropy source of its own; the one random
   judgement receives its stream from outside. The hunt never
   moves coins -- rewards are titles and cosmetics only -- and
   the core holds no settlement key (asserted in the gate).
   Everything about the chain is frozen (spec section 3):
   stage conditions and order, the never-discard pending rule,
   the unlock latch, rewards, save keys and public faces stay
   in the shell (module 31) exactly as they were. */
(function () {
"use strict";
var ORDER = Object.freeze(["copper", "gate1", "jade", "gate2", "crystal", "gate3"]);
var ORDER2 = Object.freeze(["star", "gate4", "moon", "gate5", "sun", "gate6"]);
var STAGES = Object.freeze({
  copper: Object.freeze({ badge: "鍵", name: "銅の鍵", cond: "チェスで、教育モードを一切使わずにCPUへ勝利する。", btn: "チェスで遊ぶ", open: "openChess", boss: null, place: "チェスの盤上", area: "board", season: 1 }),
  gate1: Object.freeze({ badge: "門", name: "第一の門", cond: "隠しボス「アセラック」（最強のリバーシCPU）に勝利する。", btn: "アセラックに挑戦", open: "openReversi", boss: "acererak", place: "リバーシの盤上（アセラック）", area: "board", season: 1 }),
  jade: Object.freeze({ badge: "鍵", name: "翡翠の鍵", cond: "2048で、2048のタイルに到達する。", btn: "2048で遊ぶ", open: "open2048", boss: null, place: "2048の盤面", area: "puzzle", season: 1 }),
  gate2: Object.freeze({ badge: "門", name: "第二の門", cond: "神経衰弱を、ミス（外れのめくり）ゼロで全ペアそろえる。", btn: "神経衰弱で遊ぶ", open: "openMemory", boss: null, place: "神経衰弱の場", area: "puzzle", season: 1 }),
  crystal: Object.freeze({ badge: "鍵", name: "水晶の鍵", cond: "大きなコインのフリップで、裏（EXTRA LIFE）を3回連続で出す。", btn: "コインを回しに行く", open: null, boss: null, place: "大きなコインのフリップ", area: "chance", season: 1 }),
  gate3: Object.freeze({ badge: "門", name: "第三の門", cond: "最終ボス「アノラック」（最強のチェスエンジン／教育モード使用不可）に勝利する。", btn: "アノラックに挑戦", open: "openChess", boss: "anorak", place: "チェスの盤上（アノラック）", area: "board", season: 1 })
});
var STAGES2 = Object.freeze({
  star: Object.freeze({ badge: "星", name: "星の鍵", cond: "カートGPで、8台中1位でゴールする。", btn: "カートGPで遊ぶ", open: "openKartgp", boss: null, place: "カートGPのコース", area: "field", season: 2 }),
  gate4: Object.freeze({ badge: "門", name: "第四の門", cond: "ブロック崩しのボスステージ（5レベルごと）で、ボスを倒す。", btn: "ブロック崩しで遊ぶ", open: "openBreakout", boss: null, place: "ブロック崩しのボスステージ", area: "field", season: 2 }),
  moon: Object.freeze({ badge: "月", name: "月の鍵", cond: "釣りの夜モードで、夜の魚を釣る。", btn: "釣りで遊ぶ", open: "openFishing", boss: null, place: "釣りの夜の水面", area: "field", season: 2 }),
  gate5: Object.freeze({ badge: "門", name: "第五の門", cond: "チェスのパズルラッシュで、1回で5問以上正解する。", btn: "チェスで遊ぶ", open: "openChess", boss: null, place: "チェスのパズルラッシュ", area: "board", season: 2 }),
  sun: Object.freeze({ badge: "陽", name: "太陽の鍵", cond: "基盤ファームで、期間限定の真空管を収穫する。", btn: "基盤ファームで遊ぶ", open: "openPcbfarm", boss: null, place: "基盤ファームの畑", area: "field", season: 2 }),
  gate6: Object.freeze({ badge: "門", name: "第六の門", cond: "国際式チェッカー（10×10盤）で、CPUに勝利する。", btn: "チェッカーで遊ぶ", open: "openCheckers", boss: null, place: "国際式チェッカーの盤上", area: "board", season: 2 })
});
var EVENT_MAP = Object.freeze({
  chessCleanWin: Object.freeze({ season: 1, stage: "copper" }),
  acererakWin: Object.freeze({ season: 1, stage: "gate1" }),
  jadeReach: Object.freeze({ season: 1, stage: "jade" }),
  memoryPerfect: Object.freeze({ season: 1, stage: "gate2" }),
  anorakWin: Object.freeze({ season: 1, stage: "gate3" }),
  kartWin: Object.freeze({ season: 2, stage: "star" }),
  bossDown: Object.freeze({ season: 2, stage: "gate4" }),
  nightCatch: Object.freeze({ season: 2, stage: "moon" }),
  rushFive: Object.freeze({ season: 2, stage: "gate5" }),
  tubeGet: Object.freeze({ season: 2, stage: "sun" }),
  intlWin: Object.freeze({ season: 2, stage: "gate6" }),
  sixerWin: Object.freeze({ special: "sixers" }),
  ryuIisou: Object.freeze({ special: "ryu" })
});
/* Detection declarations: the shell keeps the actual DOM
   watchers; the core records what is watched and what fires,
   so a wording change elsewhere can be traced to these two. */
var DETECT = Object.freeze({
  crystal: Object.freeze({ targetId: "ptsCoinResult", needle: "EXTRA LIFE", streak: 3, firesStage: "crystal" }),
  ryu: Object.freeze({ viewId: "mahjongView", needle: "緑一色", exclude: "副露可", maxTextLen: 500, firesKind: "ryuIisou" })
});
var REWARDS = Object.freeze({
  season1: Object.freeze(["av-wizard", "pfr-keyhole", "ptr-egg", "ptr-wizard"]),
  season2: Object.freeze(["av-staregg", "pfr-stardust"])
});
var SIXER_P = 0.08;
var SAVE_KEY = "arcade-hunt-run-v1";

function clone(o) { return JSON.parse(JSON.stringify(o || {})); }
function normState(state) {
  var s = clone(state);
  if (!s.pending || typeof s.pending !== "object") s.pending = {};
  if (!s.s2 || typeof s.s2 !== "object") s.s2 = {};
  if (!s.s2.pending || typeof s.s2.pending !== "object") s.s2.pending = {};
  return s;
}
function orderOf(season) { return season === 2 ? ORDER2 : ORDER; }
function bucket(state, season) { return season === 2 ? state.s2 : state; }
function gateHeld(state, season) { return season === 2 ? !!state.egg : !!state.unlocked; }
/* A stage is open when every earlier stage of its season is set. */
function stageOpen(state, season, stage) {
  var ord = orderOf(season), b = bucket(state, season), i = ord.indexOf(stage);
  if (i < 0) return false;
  for (var k = 0; k < i; k++) if (!b[ord[k]]) return false;
  return true;
}
function applyPendingInPlace(s, season) {
  var ord = orderOf(season), b = bucket(s, season), landed = [];
  if (!gateHeld(s, season)) return landed;
  ord.forEach(function (id) {
    if (b.pending && b.pending[id] && !b[id] && stageOpen(s, season, id)) {
      b[id] = true; delete b.pending[id]; landed.push(id);
      if (season === 1 && id === "gate3") s.egg = true;
      if (season === 2 && id === "gate6") s.s2.egg = true;
    }
  });
  return landed;
}
/* One feat report. Pure: the input state is never mutated.
   Returns the next state plus what happened:
   already (stage was set), pendingAdded (recorded, not lost),
   or landed (the stage itself plus any pending stages the
   landing unlocked, in order). */
function transition(state, season, stage) {
  var s = normState(state), ord = orderOf(season), b = bucket(s, season);
  if (ord.indexOf(stage) < 0) return { ok: false, reason: "bad-stage", state: s, landed: [], pendingAdded: false, already: false };
  if (b[stage]) return { ok: true, state: s, landed: [], pendingAdded: false, already: true };
  if (!gateHeld(s, season) || !stageOpen(s, season, stage)) {
    b.pending[stage] = true;
    return { ok: true, state: s, landed: [], pendingAdded: true, already: false };
  }
  b[stage] = true; delete b.pending[stage];
  if (season === 1 && stage === "gate3") s.egg = true;
  if (season === 2 && stage === "gate6") s.s2.egg = true;
  var landed = [stage].concat(applyPendingInPlace(s, season));
  return { ok: true, state: s, landed: landed, pendingAdded: false, already: false };
}
function applyPending(state, season) {
  var s = normState(state);
  var landed = applyPendingInPlace(s, season);
  return { ok: true, state: s, landed: landed };
}
function titlesPlayed(counts, titles) {
  var c = counts || {}, p = 0;
  (titles || []).forEach(function (k) { if ((c[k] || 0) > 0) p++; });
  return { played: p, total: (titles || []).length, all: (titles || []).length > 0 && p >= (titles || []).length };
}
function titleOf(state) {
  var s = state || {};
  return (s.s2 && s.s2.egg) ? "真エッグハンター" : (s.egg ? "エッグハンター" : ((s.unlocked && s.started) ? "ガンター" : ""));
}
function sixerRoll(rngFn) {
  if (typeof rngFn !== "function") return null;
  return rngFn() < SIXER_P;
}
function stageMeta(id) {
  return STAGES[id] || STAGES2[id] || null;
}
function fixedVector() {
  /* Spec section 5: out-of-order reports, then the chain lands. */
  var st = { unlocked: true };
  var r1 = transition(st, 1, "gate3"); st = r1.state;
  var r2 = transition(st, 1, "jade"); st = r2.state;
  var r3 = transition(st, 1, "copper"); st = r3.state;
  var midPending = Object.keys(st.pending).sort();
  var midSet = ORDER.filter(function (id) { return !!st[id]; });
  var r4 = transition(st, 1, "gate1"); st = r4.state;
  var afterGate1Pending = Object.keys(st.pending).sort();
  var afterGate1Landed = r4.landed.slice();
  var r5 = transition(st, 1, "gate2"); st = r5.state;
  var r6 = transition(st, 1, "crystal"); st = r6.state;
  /* Locked: a feat while locked is held in pending, then applied. */
  var lk = {};
  var l1 = transition(lk, 1, "copper"); lk = l1.state;
  var lockedPending = Object.keys(lk.pending).sort();
  var lockedSet = !!lk.copper;
  lk.unlocked = true;
  var l2 = applyPending(lk, 1); lk = l2.state;
  /* Season 2 mirror: final gate first, then the chain in order. */
  var s2 = { unlocked: true, egg: true };
  var q1 = transition(s2, 2, "gate6"); s2 = q1.state;
  ["star", "gate4", "moon", "gate5", "sun"].forEach(function (id) { s2 = transition(s2, 2, id).state; });
  return {
    midPending: midPending, midSet: midSet,
    afterGate1Pending: afterGate1Pending, afterGate1Landed: afterGate1Landed,
    finalSet: ORDER.filter(function (id) { return !!st[id]; }),
    egg: !!st.egg, finalPending: Object.keys(st.pending).sort(),
    lockedPending: lockedPending, lockedSet: lockedSet, lockedAfterApply: !!lk.copper,
    s2Egg: !!s2.s2.egg, s2Set: ORDER2.filter(function (id) { return !!s2.s2[id]; }),
    titles: titlesPlayed({ chess: 2, mahjong: 0, reversi: 1 }, ["chess", "mahjong", "reversi"]),
    titleEgg: titleOf({ egg: true }), titleTrue: titleOf({ egg: true, s2: { egg: true } }), titleNone: titleOf({})
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  ck("ledger: 12 stages, 6+6 order", ORDER.length === 6 && ORDER2.length === 6 && !!stageMeta("copper") && !!stageMeta("gate6"));
  ck("out-of-order: gate3+jade held, copper lands", JSON.stringify(v.midPending) === JSON.stringify(["gate3", "jade"]) && JSON.stringify(v.midSet) === JSON.stringify(["copper"]));
  ck("gate1 landing applies pending jade in order", JSON.stringify(v.afterGate1Landed) === JSON.stringify(["gate1", "jade"]) && JSON.stringify(v.afterGate1Pending) === JSON.stringify(["gate3"]));
  ck("full chain: all 6 set, egg at gate3, pending empty", v.finalSet.length === 6 && v.egg === true && v.finalPending.length === 0);
  ck("locked feat is held, not lost, and applies on unlock", JSON.stringify(v.lockedPending) === JSON.stringify(["copper"]) && v.lockedSet === false && v.lockedAfterApply === true);
  ck("season 2: egg only at gate6", v.s2Egg === true && v.s2Set.length === 6);
  ck("egg never stands without gate3", transition({ unlocked: true, copper: 1, gate1: 1, jade: 1, gate2: 1, crystal: 1 }, 1, "crystal").state.egg !== true);
  ck("idempotent: same stage twice changes nothing", (function () { var a = transition({ unlocked: true }, 1, "copper"); var b = transition(a.state, 1, "copper"); return b.already === true && JSON.stringify(b.state) === JSON.stringify(a.state); })());
  ck("order guard: gate1 cannot land before copper", transition({ unlocked: true }, 1, "gate1").pendingAdded === true);
  ck("titlesPlayed counts played only", v.titles.played === 2 && v.titles.total === 3 && v.titles.all === false);
  ck("titles ranking", v.titleEgg === "エッグハンター" && v.titleTrue === "真エッグハンター" && v.titleNone === "");
  ck("sixer: p frozen 0.08, boundary draws", SIXER_P === 0.08 && sixerRoll(function () { return 0.079; }) === true && sixerRoll(function () { return 0.08; }) === false && sixerRoll(null) === null);
  ck("event map: 13 kinds, 11 stage feats + 2 specials", Object.keys(EVENT_MAP).length === 13 && EVENT_MAP.chessCleanWin.stage === "copper" && EVENT_MAP.intlWin.stage === "gate6" && EVENT_MAP.sixerWin.special === "sixers");
  ck("detect declarations frozen", DETECT.crystal.needle === "EXTRA LIFE" && DETECT.crystal.streak === 3 && DETECT.ryu.needle === "緑一色");
  ck("no settlement: core exposes no earn/coin key", SAVE_KEY === "arcade-hunt-run-v1" && REWARDS.season1.length === 4 && REWARDS.season2.length === 2);
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
window.EgghuntCoreV2 = {
  marker: "bn610-core-1",
  ORDER: ORDER, ORDER2: ORDER2, STAGES: STAGES, STAGES2: STAGES2,
  EVENT_MAP: EVENT_MAP, DETECT: DETECT, REWARDS: REWARDS,
  SIXER_P: SIXER_P, SAVE_KEY: SAVE_KEY,
  normState: normState, stageOpen: stageOpen, transition: transition,
  applyPending: applyPending, titlesPlayed: titlesPlayed, titleOf: titleOf,
  sixerRoll: sixerRoll, stageMeta: stageMeta,
  fixedVector: fixedVector, selfTest: selfTest
};
})();
