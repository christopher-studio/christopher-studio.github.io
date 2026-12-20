/* TypingCoreV2 — BN-600. Pure typing-race core.
   No DOM, no storage, no coins. A race is a pure function of
   (text, event list): the core never reads a clock — every
   event carries its own atMs from the shell — and it holds
   no draw source at all (text choice is the frozen cycle).
   The core owns: the frozen text ledger (5 texts, verbatim,
   in order, cycled with (idx+1)%5), the event state machine
   (first event starts the clock; a correct key extends the
   typed prefix; a wrong key counts an error and does not
   advance; every key counts in keys), the single backspace
   path (typed shrinks by one; keys and errors never go back
   — a struck key stays struck), the frozen finish maths
   (wpm = round((len/5) / max(1/600, elapsedMin)); acc =
   keys ? round(100 * len / keys) : 100), the live maths
   (same shapes with the typed length as numerator), and the
   display-only ghost: ghostProgress(elapsedMs, profile) is a
   pure 0..1 function of the elapsed time and a pace profile
   (steady / fast starter / strong finisher); it writes
   nothing into any race state and never touches settlement.
   Text ledger sources (spec section 4 item 6, recorded
   honestly, nothing invented):
     1 pangram (public-domain stock sentence)
     2 proverb (stock saying)
     3 source unrecorded (treated as in-house)
     4 English rendering of a Laozi-style maxim (translation
       rights unrecorded — noted, not hidden)
     5 source unrecorded (treated as in-house)
   Section-4 inventory (STATUS-BN600): (1) backspace is the
   single path above for every entry point, so the mobile
   input path no longer bypasses the keys ledger; (2) the
   ledger stays at 5 texts — expansion is a separate round;
   (3) the ghost defaults to the personal ghost (per-text
   best kept shell-side in a separate key; the overall best
   is the fallback; a 40 WPM CPU pacer is the cold-start
   fallback); (4) pacer bands are 25 / 40 / 60 WPM with 40
   the default, display-only; (5) rules text gains one line
   defining 1 word = 5 characters; (6) sources above.
   Frozen game design: the wpm / accuracy formulas and the
   1/600-minute floor, the pay boundary acc >= 80, settlement
   (typingRace 20 coins once per finished race, shell-side),
   the 5 texts and their cycle, the save key arcade-typing-v1
   and the public face __typing.
   Marker: bn600-core-1. */
(function (global) {
"use strict";
var TEXTS = [
  "the quick brown fox jumps over the lazy dog",
  "practice makes perfect every single day",
  "typing fast is a skill you can train",
  "a journey of a thousand miles begins with one step",
  "good service makes every guest feel at home"
];
var PAY_ACC = 80;
var PACER_BANDS = [25, 40, 60];
function textAt(idx) { return TEXTS[((idx || 0) % TEXTS.length + TEXTS.length) % TEXTS.length]; }
function nextIdx(idx) { return ((idx || 0) + 1) % TEXTS.length; }
function newState(idx) {
  var i = ((idx || 0) % TEXTS.length + TEXTS.length) % TEXTS.length;
  return { idx: i, text: TEXTS[i], typed: "", errors: 0, keys: 0, correct: 0, t0: 0, lastAt: 0, phase: "ready", paid: 0, wpm: 0, acc: 100, over: false, durationMs: 0 };
}
function minsFloor(elapsedMs) { return Math.max(1 / 600, (elapsedMs || 0) / 60000); }
function wpmFor(chars, elapsedMs) { return Math.round((chars / 5) / minsFloor(elapsedMs)); }
function accFor(chars, keys) { return keys ? Math.round(100 * chars / keys) : 100; }
function finish(S, atMs) {
  if (!S || S.over) return S;
  S.over = true; S.phase = "over";
  S.durationMs = Math.max(0, (typeof atMs === "number" ? atMs : S.lastAt) - S.t0);
  S.wpm = wpmFor(S.text.length, S.durationMs);
  S.acc = accFor(S.text.length, S.keys);
  return S;
}
function feedChar(S, ch, atMs) {
  if (!S || S.phase === "over") return S;
  if (S.phase === "ready") { S.phase = "play"; S.t0 = atMs; }
  S.lastAt = atMs;
  if (S.typed.length < S.text.length) {
    if (ch === S.text[S.typed.length]) { S.typed += ch; S.correct++; } else { S.errors++; }
    S.keys++;
  }
  if (S.typed.length >= S.text.length) finish(S, atMs);
  return S;
}
function feedString(S, str, atMs) {
  if (!S) return S;
  for (var i = 0; i < str.length; i++) feedChar(S, str[i], atMs);
  return S;
}
function backspace(S) {
  if (!S || S.phase !== "play" || !S.typed.length) return S;
  S.typed = S.typed.slice(0, -1); S.correct--;
  return S;
}
function live(S, nowMs) {
  if (!S) return { wpm: 0, acc: 100, elapsedMs: 0, progress: 0 };
  var elapsed = S.phase === "over" ? S.durationMs : (S.phase === "play" ? Math.max(0, nowMs - S.t0) : 0);
  return {
    wpm: S.phase === "over" ? S.wpm : (S.phase === "play" ? wpmFor(S.typed.length, elapsed) : 0),
    acc: S.phase === "over" ? S.acc : accFor(S.typed.length, S.keys),
    elapsedMs: elapsed,
    progress: S.text.length ? S.typed.length / S.text.length : 0
  };
}
function ghostTotalMs(textLen, wpm) { return wpm > 0 ? (textLen / 5) / wpm * 60000 : 0; }
function ghostProgress(elapsedMs, profile) {
  if (!profile || !(profile.wpm > 0) || !(profile.textLen > 0)) return 0;
  var total = ghostTotalMs(profile.textLen, profile.wpm);
  if (!(total > 0)) return 0;
  var x = elapsedMs / total;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  var pace = profile.pace || "steady";
  if (pace === "fast") return 1 - Math.pow(1 - x, 1.7);
  if (pace === "finish") return Math.pow(x, 1.7);
  return x;
}
function snapshot(S) {
  return JSON.stringify({ idx: S.idx, typed: S.typed, errors: S.errors, keys: S.keys, correct: S.correct, t0: S.t0, phase: S.phase, wpm: S.wpm, acc: S.acc, over: S.over, durationMs: S.durationMs });
}
function runEvents(idx, events) {
  var S = newState(idx);
  var sorted = events.slice().sort(function (a, b) { return a.at - b.at; });
  for (var i = 0; i < sorted.length; i++) {
    var e = sorted[i];
    if (e.bs) backspace(S); else feedChar(S, e.ch, e.at);
  }
  return S;
}
function eventsFor(text, startAt, stepMs, wrong) {
  var ev = [], at = startAt;
  for (var i = 0; i < text.length; i++) { ev.push({ ch: text[i], at: at }); at += stepMs; }
  if (wrong) for (var w = 0; w < wrong; w++) ev.push({ ch: "\u0001", at: startAt });
  ev.sort(function (a, b) { return a.at - b.at; });
  return ev;
}
function fixedVector() {
  function run(idx, elapsedMs, wrong) {
    var S = newState(idx), text = S.text;
    var step = text.length > 1 ? elapsedMs / (text.length - 1) : 0;
    var ev = eventsFor(text, 1000, step, wrong || 0);
    // wrong keys are struck first (at t0) so the elapsed span stays exact
    var S2 = runEvents(idx, ev);
    return { wpm: S2.wpm, acc: S2.acc, keys: S2.keys, errors: S2.errors };
  }
  var zero = (function () { var S = newState(2); var ev = eventsFor(S.text, 5000, 0, 0); return runEvents(2, ev).wpm; })();
  var lv = (function () { var S = newState(0); feedString(S, S.text.slice(0, 10), 1000); return live(S, 7000); })();
  return {
    lengths: TEXTS.map(function (t) { return t.length; }),
    cycle: [nextIdx(0), nextIdx(1), nextIdx(2), nextIdx(3), nextIdx(4)],
    clean30: run(0, 30000, 0), clean60: run(0, 60000, 0), cleanText4: run(3, 50000, 0),
    wrong5: run(0, 30000, 5), wrong11: run(0, 30000, 11), wrong12: run(0, 30000, 12), wrong20: run(0, 30000, 20),
    zeroElapsedText3Wpm: zero,
    live10: { wpm: lv.wpm, acc: lv.acc }
  };
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
  var v = fixedVector();
  ck("text lengths 43/39/36/50/43", JSON.stringify(v.lengths) === "[43,39,36,50,43]");
  ck("cycle is (idx+1)%5", JSON.stringify(v.cycle) === "[1,2,3,4,0]");
  ck("text1 clean 30000ms -> wpm 17 acc 100", v.clean30.wpm === 17 && v.clean30.acc === 100);
  ck("text1 clean 60000ms -> wpm 9 acc 100", v.clean60.wpm === 9 && v.clean60.acc === 100);
  ck("text4 clean 50000ms -> wpm 12 acc 100", v.cleanText4.wpm === 12 && v.cleanText4.acc === 100);
  ck("5 wrong keys keep wpm 17, acc 90", v.wrong5.wpm === 17 && v.wrong5.acc === 90);
  ck("11 wrong keys -> acc 80 (payable boundary)", v.wrong11.acc === 80);
  ck("12 wrong keys -> acc 78 (not payable)", v.wrong12.acc === 78);
  ck("20 wrong keys -> acc 68", v.wrong20.acc === 68);
  ck("zero elapsed on text3 -> wpm 4320 (the 1/600 floor)", v.zeroElapsedText3Wpm === 4320);
  ck("live: 10 typed chars at 6000ms -> wpm 20", v.live10.wpm === 20);
  ck("backspace shrinks typed only; keys/errors never go back", (function () { var S = newState(0); feedString(S, "tx", 1000); var k = S.keys, e = S.errors; backspace(S); return S.typed === "" && S.correct === 0 && S.keys === k && S.errors === e; })());
  ck("finish is idempotent: events after over change nothing", (function () { var S = runEvents(0, eventsFor(TEXTS[0], 1000, 100, 0)); var s1 = snapshot(S); feedChar(S, "x", 99999); backspace(S); return snapshot(S) === s1; })());
  ck("ghost progress is monotonic, inside 0..1, and mutates no race state", (function () { var S = newState(0); feedString(S, "the", 1000); var s1 = snapshot(S); var prev = -1, ok = true; for (var t = 0; t <= 60000; t += 3000) { var g = ghostProgress(t, { wpm: 40, textLen: 43, pace: "fast" }); if (g < prev || g < 0 || g > 1) ok = false; prev = g; } return ok && snapshot(S) === s1 && ghostProgress(0, { wpm: 40, textLen: 43 }) === 0 && ghostProgress(1e9, { wpm: 40, textLen: 43 }) === 1; })());
  ck("event-list replay is deterministic", snapshot(runEvents(1, eventsFor(TEXTS[1], 2000, 120, 3))) === snapshot(runEvents(1, eventsFor(TEXTS[1], 2000, 120, 3))));
  ck("typed is always a prefix of the text", (function () { var S = runEvents(4, eventsFor(TEXTS[4], 3000, 80, 7)); return TEXTS[4].indexOf(S.typed) === 0 && S.keys === S.correct + S.errors; })());
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.TypingCoreV2 = {
  marker: "bn600-core-1",
  TEXTS: TEXTS, PAY_ACC: PAY_ACC, PACER_BANDS: PACER_BANDS,
  textAt: textAt, nextIdx: nextIdx, newState: newState,
  feedChar: feedChar, feedString: feedString, backspace: backspace,
  finish: finish, live: live, ghostProgress: ghostProgress, ghostTotalMs: ghostTotalMs,
  snapshot: snapshot, runEvents: runEvents, fixedVector: fixedVector, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
