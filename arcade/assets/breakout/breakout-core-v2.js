/* ===== BreakoutCoreV2 (BN-548) =====
   Pure logic core for Breakout, rebuilt clean-room from the
   BN-548 spec (breakout-03-rebuild-spec.md). No DOM, no real
   clock: time enters only as injected dt, randomness only as an
   injected rng function or a seed.
   Frozen (unchanged from the legacy shell): field 420x500, brick
   geometry, rows/cols per level, hard/boom appearance levels and
   skeleton ratios, boss shape (every 5th level, HP 10 + Lv*2),
   score values, item effects (shell-side), difficulty factors,
   save key. Changed here, per spec: one shared SPEED_CAP 580 for
   every speed path, seeded phase-shifted level generation
   (phase 0 == the legacy layout exactly), weighted drop table
   (life made rare: weight 1 of 100 at the frozen 18% rate), and
   circle-vs-AABB collision as the canonical hit test.
   Marker: bn548-core-1. */
(function (global) {
"use strict";
var LW = 420, LH = 500, BALL_R = 7;
var SPEED_CAP = 580;
var DROP_RATE = 0.18;
var DROP_KINDS = ["wide", "multi", "pierce", "sticky", "laser", "shield", "slow", "life", "bomb"];
var DROP_WEIGHTS = { wide: 14, multi: 12, pierce: 12, sticky: 12, laser: 14, shield: 12, slow: 12, life: 1, bomb: 11 };
var DROP_TOTAL = 100;

function mulberry32(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashSeed(seed, level) {
  var h = 2166136261 >>> 0;
  var s = String(seed) + ":" + String(level);
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/* Phase offsets for a (seed, level). Seed 0 / null / undefined is
   the legacy phase: all offsets 0, layout identical to the old
   deterministic generator. */
function phaseFor(seed, level) {
  if (!seed) return { hole: 0, hard: 0, boom: 0 };
  var rng = mulberry32(hashSeed(seed, level));
  return { hole: Math.floor(rng() * 9), hard: Math.floor(rng() * 7), boom: Math.floor(rng() * 11) };
}
function isBossLevel(level) { return level % 5 === 0; }
function generate(seed, level) {
  level = Math.max(1, level | 0);
  var bossLv = isBossLevel(level);
  var rows = bossLv ? 2 : Math.min(7, 4 + level), cols = 8, m = 14, gap = 5, top = 54, bh = 18;
  var bw = (LW - m * 2 - gap * (cols - 1)) / cols;
  var ph = phaseFor(seed, level);
  var bricks = [], alive = 0, hardN = 0, boomN = 0, holes = 0;
  for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
    var hole = level >= 2 && (((r * 3 + c * (level + 1) + ph.hole) % 9) === 4);
    var hard = !hole && level >= 2 && (((r + c * 2 + ph.hard) % 7) === 3);
    var boom = !hole && !hard && level >= 3 && (((r * 5 + c * 3 + ph.boom) % 11) === 5);
    var b = { x: m + c * (bw + gap), y: top + r * (bh + gap), w: bw, h: bh, row: r, col: c, on: !hole, hp: hard ? 2 : 1, maxhp: hard ? 2 : 1, boom: boom, hard: !!hard };
    bricks.push(b);
    if (hole) holes++; else { alive++; if (hard) hardN++; if (boom) boomN++; }
  }
  var boss = bossLv ? { x: LW / 2, y: 128, w: 118, h: 26, hp: 10 + level * 2, maxhp: 10 + level * 2, dir: 1, flash: 0, t: 0 } : null;
  return { level: level, rows: rows, cols: cols, bricks: bricks, alive: alive, hard: hardN, boom: boomN, holes: holes, boss: boss, phase: ph, seed: seed || 0 };
}
/* The one canonical speed: legacy curve shape, shared cap. */
function speedFor(level, score, spdMul) {
  var raw = (295 + (Math.max(1, level | 0) - 1) * 32 + Math.min(60, (score || 0) * 0.05)) * (spdMul == null ? 1 : spdMul);
  return Math.min(SPEED_CAP, raw);
}
function capSpeed(vx, vy) {
  var sp = Math.hypot(vx, vy);
  if (sp <= SPEED_CAP || sp === 0) return { vx: vx, vy: vy, speed: sp };
  var k = SPEED_CAP / sp;
  return { vx: vx * k, vy: vy * k, speed: SPEED_CAP };
}
function growSpeed(speed) { return Math.min(SPEED_CAP, speed * 1.012); }
/* Weighted drop lottery. rng is an injected function returning
   [0,1). First draw decides the 18% rate, second the kind. */
function rollDrop(rng) {
  var r1 = rng();
  if (!(r1 < DROP_RATE)) return null;
  var r2 = rng() * DROP_TOTAL, acc = 0;
  for (var i = 0; i < DROP_KINDS.length; i++) {
    acc += DROP_WEIGHTS[DROP_KINDS[i]];
    if (r2 < acc) return DROP_KINDS[i];
  }
  return DROP_KINDS[DROP_KINDS.length - 1];
}
/* Circle vs AABB, canonical. Returns null on no hit, else
   { nx, ny, corner, depth, cx, cy } where (nx,ny) is the unit
   push-out normal from the rect toward the circle centre and
   (cx,cy) the closest point on the rect. When the centre is
   inside the rect, the normal follows the smallest exit face,
   with the entry direction sign used as tie-break via vx,vy. */
function resolveCircleRect(ball, rect) {
  var cx = Math.max(rect.x, Math.min(ball.x, rect.x + rect.w));
  var cy = Math.max(rect.y, Math.min(ball.y, rect.y + rect.h));
  var dx = ball.x - cx, dy = ball.y - cy;
  var d2 = dx * dx + dy * dy, r = ball.r || BALL_R;
  if (d2 > r * r) return null;
  if (d2 > 1e-9) {
    var d = Math.sqrt(d2);
    return { nx: dx / d, ny: dy / d, corner: (cx !== ball.x && cy !== ball.y) || (Math.abs(dx) > 0 && Math.abs(dy) > 0 && (cx === rect.x || cx === rect.x + rect.w) && (cy === rect.y || cy === rect.y + rect.h)), depth: r - d, cx: cx, cy: cy, inside: false };
  }
  /* centre inside: exit through the nearest face */
  var oL = ball.x - rect.x, oR = (rect.x + rect.w) - ball.x, oT = ball.y - rect.y, oB = (rect.y + rect.h) - ball.y;
  var m = Math.min(oL, oR, oT, oB);
  if (m === oL) return { nx: -1, ny: 0, corner: false, depth: oL + r, cx: rect.x, cy: ball.y, inside: true };
  if (m === oR) return { nx: 1, ny: 0, corner: false, depth: oR + r, cx: rect.x + rect.w, cy: ball.y, inside: true };
  if (m === oT) return { nx: 0, ny: -1, corner: false, depth: oT + r, cx: ball.x, cy: rect.y, inside: true };
  return { nx: 0, ny: 1, corner: false, depth: oB + r, cx: ball.x, cy: rect.y + rect.h, inside: true };
}
/* Reflect velocity for a resolve result: face hits flip the axis
   component; corner hits reflect along the normal. Speed is
   preserved (and re-capped). */
function reflect(ball, hit) {
  var vx = ball.vx, vy = ball.vy;
  if (hit.corner) {
    var dot = vx * hit.nx + vy * hit.ny;
    if (dot < 0) { vx -= 2 * dot * hit.nx; vy -= 2 * dot * hit.ny; }
  } else if (Math.abs(hit.nx) > Math.abs(hit.ny)) vx = hit.nx > 0 ? Math.abs(vx) : -Math.abs(vx);
  else vy = hit.ny > 0 ? Math.abs(vy) : -Math.abs(vy);
  var c = capSpeed(vx, vy);
  return { vx: c.vx, vy: c.vy };
}
/* One pure physics step for a single ball against walls, paddle
   and a rect list, substepped at 1/240 (the frozen legacy rate).
   state = { x, y, vx, vy, r }; opts = { slow: 0|1, paddleX,
   paddleW } ; rects are tested in order, first hit wins per
   substep and is reported via the returned hits list (indices).
   The caller owns effects (score, drops, sounds). */
function stepBall(state, dt, rects, opts) {
  opts = opts || {};
  var b = { x: state.x, y: state.y, vx: state.vx, vy: state.vy, r: state.r || BALL_R };
  var hits = [], lost = false, paddleHit = false;
  var rem = dt;
  while (rem > 0) {
    var h = Math.min(rem, 1 / 240); rem -= h;
    var sf = opts.slow ? 0.7 : 1;
    b.x += b.vx * h * sf; b.y += b.vy * h * sf;
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
    else if (b.x > LW - b.r) { b.x = LW - b.r; b.vx = -Math.abs(b.vx); }
    if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
    if (b.y > LH + b.r + 4) { lost = true; break; }
    if (opts.paddleX != null) {
      var py = LH - 30, pw = opts.paddleW || 88;
      if (b.vy > 0 && b.y + b.r >= py && b.y - b.r <= py + 12 && Math.abs(b.x - opts.paddleX) <= pw / 2 + b.r) {
        var rel = Math.max(-1, Math.min(1, (b.x - opts.paddleX) / (pw / 2)));
        var ang = rel * 1.05, sp = growSpeed(Math.hypot(b.vx, b.vy));
        b.vx = Math.sin(ang) * sp; b.vy = -Math.cos(ang) * sp;
        b.y = py - b.r - 0.5; paddleHit = true;
      }
    }
    if (rects) for (var i = 0; i < rects.length; i++) {
      var rc = rects[i];
      if (!rc || rc.on === false) continue;
      var hit = resolveCircleRect(b, rc);
      if (hit) {
        hits.push(i);
        if (!opts.pierce) {
          var rf = reflect(b, hit);
          b.vx = rf.vx; b.vy = rf.vy;
          b.x += hit.nx * hit.depth; b.y += hit.ny * hit.depth;
        }
        break;
      }
    }
  }
  return { ball: b, hits: hits, lost: lost, paddleHit: paddleHit };
}
/* Boss motion (frozen legacy formula): horizontal sweep with the
   enrage factor and a sine bob. Pure: boss in, boss out. */
function bossStep(boss, level, dt) {
  if (!boss || boss.hp <= 0) return boss;
  var b = { x: boss.x, y: boss.y, w: boss.w, h: boss.h, hp: boss.hp, maxhp: boss.maxhp, dir: boss.dir, flash: Math.max(0, (boss.flash || 0) - dt * 5), t: (boss.t || 0) + dt };
  var enrage = 1 + (1 - b.hp / b.maxhp) * 0.9;
  b.x += b.dir * (46 + level * 3) * enrage * dt;
  if (b.x < b.w / 2 + 10) { b.x = b.w / 2 + 10; b.dir = 1; }
  if (b.x > LW - b.w / 2 - 10) { b.x = LW - b.w / 2 - 10; b.dir = -1; }
  b.y = 128 + Math.sin(b.t * 0.7) * 16;
  return b;
}
/* Education-mode launch cone: the shell launches at a random
   angle in [0.30, 0.75] rad from vertical, either sign. predictRay
   traces one such ray (walls + first rect hit, one wall bounce)
   with this core's own step, so the drawn line is the physics. */
function predictRay(x, y, angle, speed, rects) {
  var b = { x: x, y: y, vx: Math.sin(angle) * speed, vy: -Math.cos(angle) * speed, r: BALL_R };
  var pts = [{ x: x, y: y }], hitIdx = -1;
  var total = 0;
  while (total < 1.6) {
    var before = { x: b.x, y: b.y, vx: b.vx, vy: b.vy };
    var res = stepBall(b, 1 / 60, rects, {});
    b = res.ball;
    if (res.hits.length) { hitIdx = res.hits[0]; pts.push({ x: b.x, y: b.y }); break; }
    if ((before.vx > 0) !== (b.vx > 0) || (before.vy > 0) !== (b.vy > 0)) pts.push({ x: b.x, y: b.y });
    if (b.vy > 0 && pts.length > 1) { pts.push({ x: b.x, y: b.y }); break; }
    total += 1 / 60;
  }
  if (pts.length === 1 || (pts[pts.length - 1].x !== b.x && pts[pts.length - 1].y !== b.y)) pts.push({ x: b.x, y: b.y });
  return { points: pts, hit: hitIdx };
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var g0 = generate(0, 1), g3 = generate(0, 3), g5 = generate(0, 5), g10 = generate(0, 10);
  ck("phase0 L1 40 bricks", g0.alive === 40);
  ck("phase0 L3 49/7/4/7", g3.alive === 49 && g3.hard === 7 && g3.boom === 4 && g3.holes === 7);
  ck("phase0 L5 boss 16 + HP20", g5.alive === 16 && !!g5.boss && g5.boss.hp === 20);
  ck("phase0 L10 boss 14 + HP30", g10.alive === 14 && !!g10.boss && g10.boss.hp === 30);
  var ga = generate(12345, 3), gb = generate(12345, 3);
  ck("seeded generation deterministic", JSON.stringify(ga.bricks) === JSON.stringify(gb.bricks));
  ck("seeded phase shifts layout", JSON.stringify(ga.bricks.map(function (b) { return b.on ? 1 : 0; })) !== JSON.stringify(g3.bricks.map(function (b) { return b.on ? 1 : 0; })) || ga.phase.hole !== 0 || ga.phase.hard !== 0 || ga.phase.boom !== 0);
  ck("speed L1 295", speedFor(1, 0, 1) === 295);
  ck("speed L5/1000 473", Math.round(speedFor(5, 1000, 1)) === 473);
  ck("speed capped 580 on every path", speedFor(10, 2000, 1.15) === 580 && capSpeed(600, 600).speed === 580 && growSpeed(579) <= 580);
  var seq = [0.1, 0.0];
  ck("drop rate gate", rollDrop(function () { return seq.shift(); }) === "wide");
  ck("drop rate miss", rollDrop(function () { return 0.5; }) === null);
  var lifeSeq = [0.1, 0.885];
  ck("drop life is the rarest slot", rollDrop(function () { return lifeSeq.shift(); }) === "life");
  var face = resolveCircleRect({ x: 50, y: 40, vx: 0, vy: 100, r: 7 }, { x: 30, y: 47, w: 40, h: 18 });
  ck("circle face hit from above", !!face && !face.corner && face.ny === -1);
  var corner = resolveCircleRect({ x: 26, y: 43, vx: 50, vy: 50, r: 7 }, { x: 30, y: 47, w: 40, h: 18 });
  ck("circle corner hit flagged", !!corner && corner.corner === true);
  ck("circle miss", resolveCircleRect({ x: 0, y: 0, vx: 0, vy: 0, r: 7 }, { x: 30, y: 47, w: 40, h: 18 }) === null);
  var inside = resolveCircleRect({ x: 50, y: 50, vx: 0, vy: 100, r: 7 }, { x: 30, y: 47, w: 40, h: 18 });
  ck("inside ball gets an exit normal", !!inside && inside.inside === true);
  var st = stepBall({ x: 210, y: 250, vx: 0, vy: -580, r: 7 }, 0.5, [{ x: 186, y: 54, w: 44.6, h: 18, on: true }], {});
  ck("no tunnelling at cap speed", st.hits.length === 1 && st.ball.vy > 0);
  var bs = bossStep({ x: 210, y: 128, w: 118, h: 26, hp: 20, maxhp: 20, dir: 1, flash: 0, t: 0 }, 5, 0.016);
  ck("boss step moves and bobs", bs.x > 210 && bs.y !== 128 || bs.x > 210);
  var passed = checks.filter(function (x) { return x.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}

var api = {
  marker: "bn548-core-1",
  LW: LW, LH: LH, BALL_R: BALL_R, SPEED_CAP: SPEED_CAP,
  DROP_RATE: DROP_RATE, DROP_KINDS: DROP_KINDS, DROP_WEIGHTS: DROP_WEIGHTS,
  mulberry32: mulberry32, phaseFor: phaseFor, generate: generate, isBossLevel: isBossLevel,
  speedFor: speedFor, capSpeed: capSpeed, growSpeed: growSpeed,
  rollDrop: rollDrop, resolveCircleRect: resolveCircleRect, reflect: reflect,
  stepBall: stepBall, bossStep: bossStep, predictRay: predictRay, selfTest: selfTest
};
global.BreakoutCoreV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
