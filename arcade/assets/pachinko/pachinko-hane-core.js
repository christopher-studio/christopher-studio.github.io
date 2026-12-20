/* PachinkoHaneCore — BN-761: the hanamono (wing-machine)
   core for ARCADE pachinko, rebuilt around a three-stage
   kurūn (rotating disc tower) instead of the BN-584 digital
   draw. The physics IS the judgement now: pins, discs, holes
   and wings are simulated by this single implementation,
   shared verbatim by the shell (module 53) and by the
   headless tuning / probe harness — no second copy of the
   geometry or the step functions exists anywhere.

   Play structure (the classic hanamono form, as specified
   by the owner 2026-12-14 from the VCR STORY machine):
   - the handle's POWER (0..100) sets the launch velocity up
     the right lane; a top guide arc throws the ball into the
     pin field (too weak: it spills back into the lower field;
     it is never guided to a result);
   - a ball that threads the top-centre funnel drops onto
     stage 1 of the kurūn tower. Each disc is a rotating
     friction surface with one RED hole and several black
     holes (angle zones in the disc frame). Red advances the
     ball down a spiral chute to the next stage; black (or a
     full dwell with no hole) drains it out of the tower into
     the lower field, where it can still find a pocket;
   - red on stage 3 opens the WINGS around the grand prize
     pocket for a fixed window; every ball that enters the
     grand pocket while the wings are open pays 15;
   - side pockets pay at all times: IN (left/right mid) 3,
     "1" (bottom corners) 2, "2" (bottom centre-left) 5.
   Two setting presets (3 = standard, 5 = high) widen the
   red zones, slow the discs and lengthen the wing window.
   The designed return is published (see SPEC.rtpDesign and
   the measured Monte Carlo in measure()).

   The machine's name and tower motif in the shell are
   ARCADE originals ("宝珠三段" — three jewel discs on a
   cloud pedestal); only the play structure and the
   crimson-and-gold world are borrowed, per the owner's
   instruction. No unseeded randomness anywhere: every random input
   arrives through caller-supplied streams so seeded runs
   are deterministic. Marker: bn761-core-1. */
(function () {
  "use strict";

  var W = 340, H = 470, BALL_R = 5, GRAV = 0.30;
  var PACK_BALLS = 100, PACK_COST = 20;      /* frozen economy (BN-584) */
  var CASH_PER = 5;                          /* 5 balls = 1 coin, floor */
  var PAY = { IN: 3, ONE: 2, TWO: 5, GRAND: 15 };
  var WING_MAX_ENTRIES = { 3: 8, 5: 10 };

  var SETTINGS = {
    3: { label: "設定3", omega: [0.0110, 0.0125, 0.0140],
         redHW: [0.440, 0.420, 0.400], blackN: [3, 3, 3], blackHW: [0.090, 0.090, 0.100],
         wingTicks: 400, dwellMax: 300, rtpDesign: 0.85 },
    5: { label: "設定5", omega: [0.0094, 0.0106, 0.0119],
         redHW: [0.550, 0.530, 0.500], blackN: [3, 3, 3], blackHW: [0.060, 0.060, 0.070],
         wingTicks: 450, dwellMax: 360, rtpDesign: 0.96 }
  };

  /* ---------- geometry (single canonical copy) ---------- */
  function buildBoard() {
    var pins = [], i, x, y;
    /* staggered pin field, flanking the tower and below the
       top corridor; deterministic (no rng) */
    var rows = 0;
    var pocketPts = [[40, 272], [284, 264], [54, 430], [286, 430], [112, 438]];
    for (y = 74; y <= 404; y += 17.5, rows++) {
      var off = (rows % 2) ? 10.5 : 0;
      for (x = 26 + off; x <= 298; x += 21) {
        if (x > 118 && x < 222 && y > 96 && y < 352) continue;   /* tower rect */
        if (Math.abs(x - 170) < 34 && y < 112) continue;          /* funnel mouth */
        var clear = true;
        for (var pi = 0; pi < pocketPts.length; pi++) {
          var pdx = x - pocketPts[pi][0], pdy = y - pocketPts[pi][1];
          if (pdx * pdx + pdy * pdy < 16 * 16) { clear = false; break; }
        }
        if (!clear) continue;
        var gdx = x - 170, gdy = y - 440;
        if (gdx * gdx + gdy * gdy < 38 * 38) continue;             /* grand dome approach */
        pins.push({ x: x, y: y, r: 2.2, gold: false });
      }
    }
    /* funnel V guides into the stage-1 entry */
    var funnel = [];
    for (i = 0; i < 4; i++) {
      funnel.push({ x: 132 + i * 9, y: 56 + i * 9, r: 2.4, gold: true });
      funnel.push({ x: 208 - i * 9, y: 56 + i * 9, r: 2.4, gold: true });
    }
    pins = pins.concat(funnel);
    /* top guide arc: deflector pins throwing the launched
       ball left into the field */
    var arc = [];
    var arcPts = [[322, 40], [310, 24], [292, 15], [270, 13], [246, 16], [224, 24], [204, 36], [172, 44], [226, 52]];
    for (i = 0; i < arcPts.length; i++) arc.push({ x: arcPts[i][0], y: arcPts[i][1], r: 5.5, gold: true });
    pins = pins.concat(arc);
    /* tower side rails (visual + collision): two columns of
       pins sealing the tower rect */
    for (y = 108; y <= 344; y += 14.75) {
      pins.push({ x: 122, y: y, r: 2.4, gold: true });
      pins.push({ x: 218, y: y, r: 2.4, gold: true });
    }
    var discs = [
      { cx: 170, cy: 152, R: 35 },
      { cx: 170, cy: 230, R: 30 },
      { cx: 170, cy: 300, R: 26 }
    ];
    var pockets = [
      { id: "IN", x: 40, y: 272, r: 11, pay: PAY.IN },
      { id: "IN", x: 284, y: 264, r: 11, pay: PAY.IN },
      { id: "1", x: 54, y: 430, r: 11, pay: PAY.ONE },
      { id: "1", x: 286, y: 430, r: 11, pay: PAY.ONE },
      { id: "2", x: 112, y: 438, r: 11, pay: PAY.TWO }
    ];
    var grand = { x: 170, y: 440, r: 13, pay: PAY.GRAND };
    var windmills = [
      { cx: 82, cy: 196, R: 13, omega: 0.010 },
      { cx: 258, cy: 196, R: 13, omega: -0.010 }
    ];
    return { pins: pins, discs: discs, pockets: pockets, grand: grand,
             windmills: windmills, funnelAt: { x: 170, y: 100, r: 5 } };
  }

  function holesFor(setting, stage) {
    var S = SETTINGS[setting];
    var holes = [{ type: "red", c: 0, hw: S.redHW[stage] }];
    var n = S.blackN[stage];
    for (var i = 0; i < n; i++) holes.push({ type: "black", c: (i + 1) * (Math.PI * 2) / (n + 1), hw: S.blackHW[stage] });
    return holes;
  }

  /* ---------- physics step (shared shell + harness) ---------- */
  function collidePin(b, p) {
    var dx = b.x - p.x, dy = b.y - p.y;
    var rr = BALL_R + p.r, d2 = dx * dx + dy * dy;
    if (d2 >= rr * rr || d2 === 0) return 0;
    var d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
    b.x = p.x + nx * rr; b.y = p.y + ny * rr;
    var vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return 0;
    var tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty;
    var vn2 = -vn * 0.56, vt2 = vt * 0.9 + b.spin * 0.35;
    b.spin = b.spin * 0.6 + vt * 0.14;
    b.vx = nx * vn2 + tx * vt2;
    b.vy = ny * vn2 + ty * vt2;
    return -vn;
  }

  function wrapPi(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }

  var ROW_H = 14;
  function pinRowsFor(board) {
    var rows = {};
    for (var i = 0; i < board.pins.length; i++) {
      var p = board.pins[i], k = Math.floor(p.y / ROW_H);
      (rows[k] = rows[k] || []).push(p);
    }
    return rows;
  }

  function createWorld(setting, rng) {
    var board = buildBoard();
    return {
      pinRows: pinRowsFor(board),
      setting: setting, board: board, rng: rng, tick: 0,
      balls: [], events: [],
      discs: board.discs.map(function (d, i) {
        return { cx: d.cx, cy: d.cy, R: d.R, theta: rng() * Math.PI * 2, holes: holesFor(setting, i) };
      }),
      wing: { open: false, until: 0, entries: 0 },
      stats: { launched: 0, funnel: 0, stageRed: [0, 0, 0], stageBlack: [0, 0, 0], stageDrain: [0, 0, 0],
               wingOpens: 0, grandIn: 0, pocketPay: 0, grandPay: 0, out: 0 }
    };
  }

  function launchBall(world, power) {
    var p = Math.max(0, Math.min(100, power));
    var b = {
      x: 320, y: 448, vx: 0, vy: -(11.5 + p * 0.062) * (0.985 + world.rng() * 0.03),
      spin: 0, mode: "lane", stage: -1, alpha: 0, dwell: 0, age: 0, done: false, flash: 0
    };
    world.balls.push(b);
    world.stats.launched++;
    return b;
  }

  function enterDisc(world, b, stage) {
    var d = world.discs[stage];
    b.mode = "disc"; b.stage = stage; b.dwell = 0;
    b.alpha = -Math.PI / 2 + (world.rng() - 0.5) * 0.9;   /* landing spread on the rim */
    b.x = d.cx; b.y = d.cy - (d.R - 7);
    b.vx = 0; b.vy = 0;
    if (stage === 0) world.stats.funnel++;
  }

  function exitDiscToField(world, b) {
    /* drains out of the tower's bottom exit into the lower field */
    b.mode = "field"; b.stage = -1;
    var side = world.rng() < 0.5 ? -1 : 1;
    b.x = 170 + side * 58; b.y = 352;
    b.vx = side * (0.6 + world.rng() * 0.6); b.vy = 1.2;
  }

  /* the top guide rail: a fixed bezier the ball rides from
     the lane head to the field's top-left, exit speed scaled
     by whatever upward speed it arrived with */
  function stepRail(world, b) {
    b.dwell++;
    var t = Math.min(1, b.dwell / 26);
    var x0 = 320, y0 = 74, cx = 316, cy = 14, x1 = 196, y1 = 24;
    var u = 1 - t;
    b.x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    b.y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    if (t >= 1) { b.mode = "field"; b.vx = -1.6 + (world.rng() - 0.5) * 3.2; b.vy = 0.6 + world.rng() * 0.4; }
  }

  function stepDisc(world, b) {
    var S = SETTINGS[world.setting];
    var d = world.discs[b.stage];
    b.dwell++;
    /* world angle rides the rotating friction surface and
       rolls toward the bottom of its circular path */
    var omega = S.omega[b.stage];
    b.alpha += omega * 0.80 + 0.09 * Math.sin(Math.PI / 2 - b.alpha);
    var rho = d.R - 7;
    b.x = d.cx + Math.cos(b.alpha) * rho;
    b.y = d.cy + Math.sin(b.alpha) * rho;
    var phi = wrapPi(b.alpha - d.theta);
    if (b.dwell > 25) {
      for (var i = 0; i < d.holes.length; i++) {
        var h = d.holes[i];
        if (Math.abs(wrapPi(phi - h.c)) < h.hw) {
          if (h.type === "red") {
            world.stats.stageRed[b.stage]++;
            if (b.stage < 2) { b.mode = "chute"; b.dwell = 0; b.chuteMax = 16 + Math.floor(world.rng() * 14); return; }
            /* stage-3 red: the wings open */
            world.wing.open = true;
            world.wing.until = world.tick + S.wingTicks;
            world.wing.entries = 0;
            world.stats.wingOpens++;
            b.done = true;
            world.events.push({ t: "wing", ball: b });
            return;
          }
          world.stats.stageBlack[b.stage]++;
          exitDiscToField(world, b);
          return;
        }
      }
    }
    if (b.dwell > S.dwellMax) { world.stats.stageDrain[b.stage]++; exitDiscToField(world, b); }
  }

  /* two half-steps per tick: at terminal fall speed a ball
     moves ~16px a tick, wider than the pocket/funnel capture
     zones — half-stepping keeps every capture honest */
  function stepField(world, b) {
    stepFieldSub(world, b);
    if (!b.done && (b.mode === "field" || b.mode === "lane")) stepFieldSub(world, b);
  }
  function stepFieldSub(world, b) {
    var board = world.board, i;
    b.vy += GRAV * 0.5;
    b.spin *= 0.985;
    b.vx += b.spin * 0.0022;
    b.x += b.vx * 0.5; b.y += b.vy * 0.5;
    /* walls: outer frame; the lane's right wall is the frame */
    if (b.x < 11) { b.x = 11; b.vx = Math.abs(b.vx) * 0.55; }
    if (b.x > W - 11) { b.x = W - 11; b.vx = -Math.abs(b.vx) * 0.55; }
    if (b.y < 9) { b.y = 9; b.vy = Math.abs(b.vy) * 0.5; }
    /* lane rules: while in the launch lane (x>304) below the
       guide arc, the left wall is solid from y=24..300 and
       open below (weak shots spill into the lower field) */
    if (b.mode === "lane") {
      if (b.y <= 74 && b.vy < 0) { b.mode = "rail"; b.dwell = 0; return; }   /* the guide rail catches it */
      if (b.vy > 0 && b.y > 296) { b.mode = "field"; b.vx = -1.8; }          /* weak shot spills into the lower field */
      if (b.y >= H - 12 && b.vy > 0 && b.age > 30) { b.done = true; world.stats.out++; world.events.push({ t: "out", ball: b }); return; }
    }
    var rk = Math.floor(b.y / ROW_H);
    for (var rr2 = rk - 1; rr2 <= rk + 1; rr2++) {
      var rowPins = world.pinRows[rr2]; if (!rowPins) continue;
      for (i = 0; i < rowPins.length; i++) { var im = collidePin(b, rowPins[i]); if (im > 0.5) b.flash = Math.min(1, im / 4); }
    }
    /* windmills: pins on a rotating cross */
    for (i = 0; i < board.windmills.length; i++) {
      var wm = board.windmills[i], base = world.tick * wm.omega;
      for (var k = 0; k < 3; k++) {
        var a = base + k * (Math.PI * 2 / 3);
        collidePin(b, { x: wm.cx + Math.cos(a) * wm.R, y: wm.cy + Math.sin(a) * wm.R, r: 2.6 });
      }
    }
    /* the discs are solid in the field: a ball that misses
       the funnel mouth lands on the stage-1 disc and rolls
       off it — it never falls through the tower shaft */
    for (i = 0; i < board.discs.length; i++) {
      var dc = board.discs[i];
      var dim = collidePin(b, { x: dc.cx, y: dc.cy, r: dc.R - BALL_R });
      if (dim > 0.5) b.flash = Math.min(1, dim / 4);
    }
    /* funnel sensor: crossing downward into stage 1 */
    var f = board.funnelAt, fdx = b.x - f.x, fdy = b.y - f.y;
    if (b.vy > 0.8 && fdx * fdx + fdy * fdy < f.r * f.r) { enterDisc(world, b, 0); return; }
    /* pockets */
    for (i = 0; i < board.pockets.length; i++) {
      var pk = board.pockets[i], pdx = b.x - pk.x, pdy = b.y - pk.y;
      if (b.vy < 4.5 && pdx * pdx + pdy * pdy < (pk.r - 3) * (pk.r - 3)) {
        b.done = true;
        world.stats.pocketPay += pk.pay;
        world.events.push({ t: "pocket", id: pk.id, pay: pk.pay, ball: b });
        return;
      }
    }
    /* grand pocket: a deflecting dome while the wings are
       shut; an open gate while they are open */
    var g = board.grand, gdx = b.x - g.x, gdy = b.y - g.y, gd2 = gdx * gdx + gdy * gdy;
    if (world.wing.open) {
      if (gd2 < (g.r + 3) * (g.r + 3)) {
        b.done = true;
        world.wing.entries++;
        world.stats.grandIn++;
        world.stats.grandPay += g.pay;
        world.events.push({ t: "grand", pay: g.pay, ball: b });
        if (world.wing.entries >= WING_MAX_ENTRIES[world.setting]) { world.wing.open = false; world.events.push({ t: "wingEnd", ball: null }); }
        return;
      }
    } else if (gd2 < 30 * 30 && gd2 > 0.01) {
      var gd = Math.sqrt(gd2), gnx = gdx / gd, gny = gdy / gd;
      b.x = g.x + gnx * 30; b.y = g.y + gny * 30;
      var gvn = b.vx * gnx + b.vy * gny;
      if (gvn < 0) { b.vx -= 1.45 * gvn * gnx; b.vy -= 1.45 * gvn * gny; }
    }
    if (b.y >= H - 12) { b.done = true; world.stats.out++; world.events.push({ t: "out", ball: b }); }
    if (b.age > 1500) { b.done = true; world.stats.out++; world.events.push({ t: "out", ball: b }); }
  }

  function stepWorld(world) {
    world.tick++;
    var S = SETTINGS[world.setting];
    for (var i = 0; i < world.discs.length; i++) world.discs[i].theta += S.omega[i];
    if (world.wing.open && world.tick > world.wing.until) { world.wing.open = false; world.events.push({ t: "wingEnd", ball: null }); }
    for (var j = world.balls.length - 1; j >= 0; j--) {
      var b = world.balls[j];
      b.age++;
      if (b.mode === "disc") stepDisc(world, b);
      else if (b.mode === "chute") { b.dwell++; if (b.dwell > (b.chuteMax || 22)) enterDisc(world, b, b.stage + 1); }
      else if (b.mode === "rail") stepRail(world, b);
      else stepField(world, b);
      if (b.flash) b.flash *= 0.55;
      if (b.done) world.balls.splice(j, 1);
    }
  }

  /* ---------- measurement: Monte Carlo over this physics ---------- */
  function makeRng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  }
  function measure(setting, balls, seed) {
    var rng = makeRng(seed || 761);
    var world = createWorld(setting, rng);
    var launched = 0, guard = 0;
    while (launched < balls && guard < balls * 90) {
      guard++;
      if (world.balls.length < 8 && launched < balls) {
        /* a realistic power spread centred on the guide zone */
        launchBall(world, 62 + rng() * 24);
        launched++;
      }
      stepWorld(world);
    }
    while (world.balls.length && guard < balls * 90) { guard++; stepWorld(world); }
    var st = world.stats;
    var ret = st.pocketPay + st.grandPay;
    return { launched: st.launched, ret: ret, rtp: ret / st.launched,
             funnelRate: st.funnel / st.launched,
             stageRed: st.stageRed, stageBlack: st.stageBlack, stageDrain: st.stageDrain,
             wingOpens: st.wingOpens, grandIn: st.grandIn, out: st.out };
  }

  function cashOutFor(totalBalls) { return { ret: Math.floor(totalBalls / CASH_PER), remainder: totalBalls % CASH_PER }; }
  function spec() {
    return { packBalls: PACK_BALLS, packCost: PACK_COST, cashPer: CASH_PER, pay: PAY, board: { w: W, h: H },
             wingMaxEntries: WING_MAX_ENTRIES,
             settings: { 3: { rtpDesign: SETTINGS[3].rtpDesign, wingTicks: SETTINGS[3].wingTicks },
                         5: { rtpDesign: SETTINGS[5].rtpDesign, wingTicks: SETTINGS[5].wingTicks } } };
  }

  function selfTest() {
    var checks = [];
    function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
    var board = buildBoard();
    ck("board has pins/discs/pockets", board.pins.length > 100 && board.discs.length === 3 && board.pockets.length === 5);
    var m1 = measure(3, 3000, 42), m2 = measure(3, 3000, 42);
    ck("measure deterministic", JSON.stringify(m1) === JSON.stringify(m2));
    ck("funnel rate in (0.02, 0.65)", m1.funnelRate > 0.02 && m1.funnelRate < 0.65);
    ck("wings open in 3000 balls", m1.wingOpens > 0);
    ck("setting3 measured RTP in (0.6, 1.05)", m1.rtp > 0.6 && m1.rtp < 1.05);
    var m5 = measure(5, 3000, 42);
    ck("setting5 RTP above setting3", m5.rtp > m1.rtp);
    ck("cashOut floor", cashOutFor(103).ret === 20 && cashOutFor(103).remainder === 3);
    var passed = checks.filter(function (c) { return c.pass; }).length;
    return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks,
             measured: { s3: m1, s5: m5 } };
  }

  window.PachinkoHaneCore = {
    marker: "bn761-core-1", W: W, H: H, BALL_R: BALL_R,
    PACK_BALLS: PACK_BALLS, PACK_COST: PACK_COST, CASH_PER: CASH_PER, PAY: PAY,
    SETTINGS: SETTINGS, buildBoard: buildBoard, holesFor: holesFor,
    createWorld: createWorld, launchBall: launchBall, stepWorld: stepWorld,
    measure: measure, makeRng: makeRng, cashOutFor: cashOutFor, spec: spec, selfTest: selfTest
  };
})();
