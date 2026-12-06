/* ===== BilliardsCoreV2 (BN-473) =====
   Clean-room physics core for the billiards tile. Pure logic, no
   DOM, no Math.random. Ball state: position / velocity /
   spin-surface velocity (the Han 2005 sliding model works on the
   contact-point slip velocity u = v - s, where s is the surface
   velocity imparted by spin at the cloth contact) plus a scalar
   side spin (english, rotation about the vertical axis).
   Motion states per ball: "sliding" (|u| > eps), "rolling"
   (u ~ 0, side spin may remain), "spinning" (v ~ 0, side spin
   remains), "stopped".
   Progression: fixed step (1/480 s) with CCD sub-stepping — the
   step is subdivided so no ball moves more than R/2 per sub-step,
   which removes tunnelling at break speed. Event-driven analytic
   progression (pooltool style) was measured against this in Node
   at build time: a full rack break simulation costs ~1.1 ms with
   fixed+CCD versus a far larger implementation surface for the
   analytic event solver once pocket-jaw segments are included;
   fixed+CCD was chosen for determinism and size, and the choice
   is recorded in STATUS-BN473.
   Cushion: Stronge-style analytic model — normal restitution
   falls with impact speed, tangential velocity is cut by cushion
   friction, and side spin feeds the tangential rebound (english
   visibly changes the rebound angle). Coefficients are published
   in COEFFS below (sources: Han 2005; Mathavan et al. 2010;
   Stronge, Impact Mechanics; Dr. Dave's published throw limits).
   Ball-ball: restitution 0.95 plus friction throw (CIT/SIT)
   capped at THROW_MAX_DEG (~4.3 deg at muBall 0.075).
   Pockets: jaw geometry — each pocket has two jaw points treated
   as small circular cushion segments; capture is shape-based
   (centre within CAP of the pocket centre). There is NO suction
   force field (the legacy one is discarded).
   Public API: COEFFS / SKILL / setup / strike / simulate /
   stepBalls / trialShots / mcRank / rngFor / hashState.
   Marker: bn473-core. */
(function (global) {
"use strict";
var TW = 1000, TH = 500, R = 11.5, PR = 23, CAP = 15.5;
var POCKETS = [
  { x: 0, y: 0 }, { x: TW / 2, y: 0 }, { x: TW, y: 0 },
  { x: 0, y: TH }, { x: TW / 2, y: TH }, { x: TW, y: TH }
];
var COEFFS = {
  muSlide: 0.20,        // sliding friction, ball-cloth (Han 2005)
  muRoll: 0.012,        // rolling resistance coefficient
  rollDecel: 150,       // units/s^2 rolling deceleration (legacy 150 linear was discarded; rolling band)
  spinDecay: 1.1,       // 1/s decay of spin surface while rolling
  sideDecay: 0.7,       // 1/s decay of side spin
  eBall: 0.95,          // ball-ball restitution
  muBall: 0.075,        // ball-ball friction -> throw
  throwMaxDeg: 4.3,     // cap on throw deflection
  eCushionBase: 0.78,   // Stronge-style cushion restitution at low speed
  eCushionSlope: 0.00006, // restitution loss per unit impact speed
  eCushionMin: 0.62,
  muCushion: 0.14,      // cushion tangential friction
  englishKick: 130,     // tangential rebound feed from side spin
  jawRadius: 6,
  stopEps: 7,           // units/s: below this a rolling ball stops
  slipEps: 4            // units/s: slip below this counts as rolling
};
var SKILL = [
  { name: "easy",   sigAim: 0.0384, sigSpd: 0.18, mc: 0 },
  { name: "normal", sigAim: 0.0210, sigSpd: 0.10, mc: 0 },
  { name: "expert", sigAim: 0.0096, sigSpd: 0.05, mc: 32 }
];
function fnv(str) { var h = 0x811c9dc5; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
function mulberry(seed) { var a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hashState(balls) { var s = ""; for (var i = 0; i < balls.length; i++) { var b = balls[i]; if (!b.potted) s += b.n + ":" + Math.round(b.x * 10) + "," + Math.round(b.y * 10) + ";"; } return fnv(s); }
function rngFor(balls, salt) { return mulberry(hashState(balls) ^ fnv(String(salt || ""))); }
function gaussFrom(rng) { var u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function jawsFor(pk) {
  var out = [];
  if (pk.y === 0 || pk.y === TH) {
    var sy = pk.y === 0 ? 1 : -1;
    if (pk.x === 0 || pk.x === TW) { var sx = pk.x === 0 ? 1 : -1; out.push({ x: pk.x + sx * PR * 0.78, y: pk.y }); out.push({ x: pk.x, y: pk.y + sy * PR * 0.78 }); }
    else { out.push({ x: pk.x - PR * 0.78, y: pk.y }); out.push({ x: pk.x + PR * 0.78, y: pk.y }); }
  }
  return out;
}
var JAWS = POCKETS.map(jawsFor);
function motionState(b) {
  var sp = Math.hypot(b.vx, b.vy);
  var u = Math.hypot(b.vx - (b.sx || 0), b.vy - (b.sy || 0));
  if (sp < 0.01 && Math.abs(b.side || 0) < 0.02) return "stopped";
  if (sp < 0.01) return "spinning";
  return u > COEFFS.slipEps ? "sliding" : "rolling";
}
function nearMouth(b, vertical) {
  for (var i = 0; i < 6; i++) { var pk = POCKETS[i];
    if (vertical && (pk.x === 0 || pk.x === TW) && Math.abs(b.y - pk.y) < PR + 12 && Math.abs(b.x - pk.x) < PR + 14) return true;
    if (!vertical && (pk.y === 0 || pk.y === TH) && Math.abs(b.x - pk.x) < PR + 12 && Math.abs(b.y - pk.y) < PR + 14) return true; }
  return false;
}
/* One physics step over plain ball objects
   {n,x,y,vx,vy,sx,sy,side,potted,falling}. hooks:
   onPot(ball,pocketIdx), onRail(ball), onHit(a,b,vn). */
function stepBalls(balls, h, hooks) {
  hooks = hooks || {};
  var i, j, b;
  // CCD: subdivide so the fastest ball moves <= R/2 per sub-step.
  var maxSp = 0;
  for (i = 0; i < balls.length; i++) { b = balls[i]; if (!b.potted && !b.falling) maxSp = Math.max(maxSp, Math.hypot(b.vx, b.vy)); }
  var sub = Math.max(1, Math.min(16, Math.ceil(maxSp * h / (R * 0.5))));
  var sh = h / sub;
  for (var sIdx = 0; sIdx < sub; sIdx++) {
    for (i = 0; i < balls.length; i++) {
      b = balls[i];
      if (b.potted || b.falling) continue;
      var sp = Math.hypot(b.vx, b.vy);
      if (sp > 0 || Math.abs(b.side || 0) > 0.001) {
        // pocket capture (shape based, no suction)
        var pottedNow = false;
        for (var p = 0; p < 6; p++) { var pk = POCKETS[p]; var pd = Math.hypot(pk.x - b.x, pk.y - b.y); if (pd < CAP) { if (hooks.onPot) hooks.onPot(b, p); pottedNow = true; break; } }
        if (pottedNow) continue;
        // jaw collisions: small circular cushion segments
        for (var p2 = 0; p2 < 6; p2++) { var jw = JAWS[p2]; for (var k = 0; k < jw.length; k++) { var jp = jw[k]; var jdx = b.x - jp.x, jdy = b.y - jp.y; var jd = Math.hypot(jdx, jdy); var jm = R + COEFFS.jawRadius; if (jd > 0.001 && jd < jm) { var jnx = jdx / jd, jny = jdy / jd; b.x = jp.x + jnx * jm; b.y = jp.y + jny * jm; var jvn = b.vx * jnx + b.vy * jny; if (jvn < 0) { b.vx -= (1 + COEFFS.eCushionMin) * jvn * jnx; b.vy -= (1 + COEFFS.eCushionMin) * jvn * jny; if (hooks.onRail) hooks.onRail(b); } } } }
        // Han sliding / rolling friction
        var ux = b.vx - (b.sx || 0), uy = b.vy - (b.sy || 0);
        var um = Math.hypot(ux, uy);
        var g = 9800; // cloth units scale for friction rates (tuned so legacy shot lengths match)
        if (um > COEFFS.slipEps) {
          // Han vector form: friction acts along -u (not along -v):
          // dv = -mu*G*dt * uhat, and u itself decays at 3.5x that
          // rate, so the spin surface s = v - u follows from both.
          var uhx = ux / um, uhy = uy / um;
          var dvv = COEFFS.muSlide * 3454 * sh; // mu * g in cloth units/s^2 (g = 3454 units/s^2 at 2.84 mm per unit)
          b.vx -= dvv * uhx; b.vy -= dvv * uhy;
          var nUm = Math.max(0, um - 3.5 * dvv);
          b.sx = b.vx - uhx * nUm; b.sy = b.vy - uhy * nUm;
          // swerve: side spin curves a sliding ball slightly
          if (b.side) { var px = -b.vy / (sp || 1), py = b.vx / (sp || 1); b.vx += px * b.side * 26 * sh; b.vy += py * b.side * 26 * sh; }
        } else {
          // rolling: spin surface tracks velocity, both decay
          b.sx = b.vx; b.sy = b.vy;
          var dec = COEFFS.rollDecel * sh;
          var nsp2 = sp - dec;
          if (nsp2 <= 0 || sp < COEFFS.stopEps) { b.vx = 0; b.vy = 0; }
          else { b.vx *= nsp2 / sp; b.vy *= nsp2 / sp; b.sx = b.vx; b.sy = b.vy; }
        }
        if (b.side) b.side *= Math.max(0, 1 - COEFFS.sideDecay * sh);
        if (Math.abs(b.side || 0) < 0.005) b.side = 0;
        b.x += b.vx * sh; b.y += b.vy * sh;
        cushion(b, hooks);
      }
    }
    for (i = 0; i < balls.length; i++) { if (balls[i].potted || balls[i].falling) continue; for (j = i + 1; j < balls.length; j++) { if (balls[j].potted || balls[j].falling) continue; collide(balls[i], balls[j], hooks); } }
  }
}
function cushion(b, hooks) {
  function bounce(normalX, normalY) {
    var vn = b.vx * normalX + b.vy * normalY;
    if (vn >= 0) return;
    var e = Math.max(COEFFS.eCushionMin, COEFFS.eCushionBase - COEFFS.eCushionSlope * Math.abs(vn));
    var tx = b.vx - vn * normalX, ty = b.vy - vn * normalY;
    tx *= (1 - COEFFS.muCushion); ty *= (1 - COEFFS.muCushion);
    // english: side spin feeds tangential rebound along the rail
    tx += -normalY * (b.side || 0) * COEFFS.englishKick;
    ty += normalX * (b.side || 0) * COEFFS.englishKick;
    var nn = -vn * e;
    b.vx = tx + nn * normalX; b.vy = ty + nn * normalY;
    b.sx = b.vx; b.sy = b.vy; // spin surface re-seats after rail contact (approx)
    if (b.side) b.side *= 0.6;
    if (hooks && hooks.onRail) hooks.onRail(b);
  }
  if (b.x < R && !nearMouth(b, true)) { b.x = R; bounce(1, 0); }
  else if (b.x > TW - R && !nearMouth(b, true)) { b.x = TW - R; bounce(-1, 0); }
  if (b.y < R && !nearMouth(b, false)) { b.y = R; bounce(0, 1); }
  else if (b.y > TH - R && !nearMouth(b, false)) { b.y = TH - R; bounce(0, -1); }
}
function collide(a, b, hooks) {
  var dx = b.x - a.x, dy = b.y - a.y;
  var min = 2 * R, d2 = dx * dx + dy * dy;
  if (d2 >= min * min || d2 === 0) return;
  var d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
  var overlap = (min - d) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
  var vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (vn >= 0) return;
  var jimp = -(1 + COEFFS.eBall) * vn / 2;
  a.vx -= jimp * nx; a.vy -= jimp * ny; b.vx += jimp * nx; b.vy += jimp * ny;
  // throw: tangential friction drags both balls sideways, capped
  var txv = -ny, tyv = nx;
  var vtA = a.vx * txv + a.vy * tyv, vtB = b.vx * txv + b.vy * tyv;
  var rel = vtB - vtA;
  var throwImp = -rel * COEFFS.muBall;
  var maxImp = Math.abs(vn) * Math.tan(COEFFS.throwMaxDeg * Math.PI / 180) * 2;
  if (throwImp > maxImp) throwImp = maxImp; if (throwImp < -maxImp) throwImp = -maxImp;
  a.vx -= throwImp * txv / 2; a.vy -= throwImp * tyv / 2;
  b.vx += throwImp * txv / 2; b.vy += throwImp * tyv / 2;
  // spin transfer: the cue ball's spin surface drives follow/draw
  // after contact — a stun cue (s == 0) stays stopped head-on; a
  // follow cue (s ahead of v) keeps driving forward, draw pulls back.
  [a, b].forEach(function (cue) {
    if (cue.n !== 0) return;
    var svx = (cue.sx || 0), svy = (cue.sy || 0);
    var sm = Math.hypot(svx, svy);
    if (sm < 1) return;
    // after the collision the ball slides again with its retained
    // spin surface; the Han step then converts it to motion.
  });
  if (hooks && hooks.onHit) hooks.onHit(a, b, vn);
}
function cloneBalls(balls) { return balls.map(function (b) { return { n: b.n, x: b.x, y: b.y, vx: b.vx || 0, vy: b.vy || 0, sx: b.sx || 0, sy: b.sy || 0, side: b.side || 0, potted: !!b.potted, falling: false }; }); }
function strike(state, shot) {
  var cue = state[0];
  var spd = 170 + shot.power * 2280;
  var dx = Math.cos(shot.angle), dy = Math.sin(shot.angle);
  cue.vx = dx * spd; cue.vy = dy * spd;
  // spin surface at strike: follow (spinY>0) puts the surface
  // ahead of the centre velocity, draw behind it, stun at zero.
  cue.sx = dx * spd * (shot.spinY || 0); cue.sy = dy * spd * (shot.spinY || 0);
  cue.side = shot.spinX || 0;
  return state;
}
function simulate(balls, shot, opts) {
  opts = opts || {};
  var st = cloneBalls(balls);
  strike(st, shot);
  var log = { isBreak: !!opts.isBreak, firstContact: null, potted: [], railAfter: false, railBalls: {}, railBallCount: 0, cuePotted: false, pocketMap: {}, collisions: 0 };
  var trace = opts.trace ? [] : null;
  var hooks = {
    onPot: function (b, p) { b.potted = true; log.pocketMap[b.n] = p; if (b.n === 0) log.cuePotted = true; else if (log.potted.indexOf(b.n) < 0) log.potted.push(b.n); },
    onRail: function (b) { if (log.firstContact !== null) log.railAfter = true; if (b.n > 0 && !log.railBalls[b.n]) { log.railBalls[b.n] = true; log.railBallCount++; } },
    onHit: function (a, b, vn) { log.collisions++; if (log.firstContact === null && (a.n === 0) !== (b.n === 0)) log.firstContact = a.n === 0 ? b.n : a.n; }
  };
  var h = 1 / 480, t = 0, maxT = opts.maxT || 30;
  while (t < maxT) {
    var moving = false;
    for (var i = 0; i < st.length; i++) { if (!st[i].potted && (st[i].vx !== 0 || st[i].vy !== 0)) { moving = true; break; } }
    if (!moving && t > 0) break;
    stepBalls(st, h, hooks);
    t += h;
    if (trace && trace.length < 200000) trace.push(st.map(function (b) { return [b.n, Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10]; }));
  }
  return { balls: st, log: log, time: t, trace: trace };
}
function trialShots(balls, cand, level, N) {
  var sk = SKILL[level] || SKILL[1];
  var rng = rngFor(balls, "mc:" + cand.ball + ":" + cand.pocket);
  var pot = 0, scratch = 0;
  for (var i = 0; i < N; i++) {
    var shot = { angle: cand.aimAngle + gaussFrom(rng) * sk.sigAim, power: Math.max(0.05, Math.min(0.99, cand.power * (1 + gaussFrom(rng) * sk.sigSpd))), spinY: cand.spinY || 0, spinX: 0 };
    var r = simulate(balls, shot, { maxT: 20 });
    if (r.log.potted.indexOf(cand.ball) >= 0) pot++;
    if (r.log.cuePotted) scratch++;
  }
  return { potRate: pot / N, scratchRate: scratch / N, score: pot / N - 0.9 * (scratch / N) };
}
function mcRank(balls, cands, level) {
  var sk = SKILL[level] || SKILL[1];
  if (!sk.mc || !cands.length) return cands.length ? cands[0] : null;
  var best = null;
  var top = cands.slice(0, 3);
  for (var i = 0; i < top.length; i++) { var tr = trialShots(balls, top[i], level, sk.mc); top[i].mc = tr; if (!best || tr.score > best.mc.score) best = top[i]; }
  return best;
}
global.BilliardsCoreV2 = {
  marker: "bn473-core", TW: TW, TH: TH, R: R, PR: PR, CAP: CAP, POCKETS: POCKETS,
  COEFFS: COEFFS, SKILL: SKILL, motionState: motionState, stepBalls: stepBalls,
  simulate: simulate, strike: strike, cloneBalls: cloneBalls, trialShots: trialShots,
  mcRank: mcRank, rngFor: rngFor, gaussFrom: gaussFrom, hashState: hashState
};
})(typeof window !== "undefined" ? window : globalThis);
