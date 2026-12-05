/* ===== ShooterCoreV2 (BN-552) =====
   Pure logic core for the space shooter, rebuilt from the
   BN-552 spec (shooter-03-rebuild-spec.md). No DOM, no real
   clock, no ambient randomness: physics runs on a fixed step
   and every outcome-relevant draw (enemy-fire jitter, shooter
   column choice, upgrade-option shuffle) comes from the run's
   seeded LCG.
   Frozen (unchanged from the legacy shell): the field
   (360x480), the formation (7 columns, 44x35 spacing, origin
   28,44, centres +13, rows = min(5, 2+level)), the row points
   30/20/10/10/10 and colours, the formation speed
   (24 + 7 x level) x (1 + killedFrac x 0.9) x difficulty mul
   (0.78/1/1.25, formation only), the descent
   (1.1 + 0.35 x level) x mul plus the 13 px edge drop, the
   player (key speed 265, smoothing rate 14, bounds), the
   player bullet (540 px/s, interval round(175 x 0.76^rapid),
   spread streams at +-130 / +-250), the enemy bullet
   (185 + 13 x level, fire base max(360, 980 - 80 x level)
   jittered x (0.75 + rng x 0.5)), the upgrade caps
   (rapid 3 / spread 2 / pierce 2 / shield 2), the shield and
   invincibility semantics, the state machine and settlement
   (shell-side, game-over earnScore once).
   Changed here, per spec section 4 inventory (frozen
   2026-12-04):
   (1) the fixed step is 1/60 s with an accumulator -- the step
   IS the legacy 60 Hz frame, so the legacy per-frame smoothing
   factor min(1, 14/60) = 0.23333 becomes the per-step factor
   verbatim and 30/60/120 Hz displays produce identical runs;
   the legacy 50 ms clamp stays as the maximum physics time
   one frame may advance; clearT (1500 ms), invincibility and
   the fire timers are all counted in step time;
   (2) the core rng is the lab's own LCG (1664525/1013904223):
   ARCADE_RNG is mulberry32 and cannot reproduce the LCG
   sequence, so adopting the LCG keeps the lab's published
   samples (particlePlan and friends) intact while making the
   run fully reproducible from its seed;
   (3) the upgrade offer itself is a pure core function:
   upgradeOptions filters out maxed upgrades and shuffles the
   pool with the run rng (Fisher-Yates, the legacy algorithm),
   so the offered three are reproducible from the seed;
   (4) every kill / hit / clear / game-over is an event that
   keeps its cause (a hit keeps whether a shield absorbed it,
   game-over keeps bullet vs reach), summarize() is a pure
   function of the event list, and the shell connects the
   lab's recordRun at game-over (kill times held in memory
   only, never persisted; the combo stays lab-only);
   (5) run saves may carry seed + diff + rng state + the fire
   timers alongside the legacy fields (a save without them
   restores on the legacy path, as before); there is no best
   key for this title and none is created.
   Marker: bn552-core-1. */
(function (global) {
"use strict";
var W = 360, H = 480, COLS = 7;
var FORM_X = 28, FORM_Y = 44, STEP_X = 44, STEP_Y = 35, CENTRE = 13, EDGE_DROP = 13;
var ROW_PTS = [30, 20, 10, 10, 10];
var ROW_BODY = ["#f78fc0", "#5ed6c8", "#5ed67e", "#ffd166", "#b49af5"];
var MULS = { easy: 0.78, normal: 1, hard: 1.25 };
var STEP_MS = 1000 / 60, DT_CLAMP_MS = 50;
var SMOOTH = Math.min(1, 14 * (STEP_MS / 1000));
var KEY_SPEED = 265, BULLET_SPEED = 540;
var PLAYER_Y0 = H - 58;
var UPG_DEFS = [
  { id: "rapid", max: 3 }, { id: "spread", max: 2 },
  { id: "pierce", max: 2 }, { id: "shield", max: 2 }
];
function mulOf(diff) { return MULS[diff] || 1; }
function round3(x) { return Math.round(x * 1000) / 1000; }
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function rowsFor(level) { return Math.min(5, 2 + level); }
function makeRng(seed) {
  var s = (seed >>> 0) || 1;
  function rng() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
  rng.state = function () { return s >>> 0; };
  rng.setState = function (v) { s = (typeof v === "number" && isFinite(v)) ? (v >>> 0) || 1 : s; };
  return rng;
}
function formSpeed(level, alive, total, diff) {
  var killedFrac = total > 0 ? 1 - alive / total : 0;
  return round3((24 + level * 7) * (1 + killedFrac * 0.9) * mulOf(diff));
}
function descent(level, diff) { return round3((1.1 + level * 0.35) * mulOf(diff)); }
function ebulletSpeed(level) { return 185 + level * 13; }
function efireBase(level) { return Math.max(360, 980 - level * 80); }
function formation(level, diff) {
  var rows = rowsFor(level), positions = [], r, c;
  for (r = 0; r < rows; r++) for (c = 0; c < COLS; c++) {
    positions.push({ col: c, row: r, x: FORM_X + c * STEP_X + CENTRE, y: FORM_Y + r * STEP_Y, pts: ROW_PTS[r] });
  }
  return { ok: true, level: level, rows: rows, cols: COLS, total: positions.length,
           startX: FORM_X, startY: FORM_Y, positions: positions,
           formSpeed: formSpeed(level, positions.length, positions.length, diff),
           descent: descent(level, diff), edgeDrop: EDGE_DROP,
           ebulletSpeed: ebulletSpeed(level), efireBase: efireBase(level), mul: mulOf(diff) };
}
function firePlan(upg) {
  var u = { rapid: 0, spread: 0, pierce: 0, shield: 0 };
  if (upg) for (var k in u) if (typeof upg[k] === "number") u[k] = upg[k];
  var streams = [{ dx: 0, dy: -18, vx: 0 }];
  if (u.spread >= 1) { streams.push({ dx: -6, dy: -14, vx: -130 }); streams.push({ dx: 6, dy: -14, vx: 130 }); }
  if (u.spread >= 2) { streams.push({ dx: -9, dy: -10, vx: -250 }); streams.push({ dx: 9, dy: -10, vx: 250 }); }
  return { ok: true, upg: u, interval: Math.round(175 * Math.pow(0.76, u.rapid)),
           streams: streams, count: streams.length, pierce: u.pierce,
           bulletSpeed: BULLET_SPEED, shieldCharge: u.shield > 0 ? 1 : 0 };
}
function setupLevel(st) {
  var rows = rowsFor(st.level);
  st.enemies = [];
  for (var r = 0; r < rows; r++) for (var c = 0; c < COLS; c++) {
    st.enemies.push({ col: c, row: r, alive: true });
  }
  st.formX = FORM_X; st.formY = FORM_Y; st.formDir = 1; st.formAlive = st.enemies.length;
  st.bullets = []; st.ebullets = [];
  st.fireT = 0; st.efireT = 600;
  st.player.inv = Math.max(st.player.inv, 600);
}
function createRun(seed, diff) {
  var d = MULS[diff] ? diff : "normal";
  var st = {
    seed: seed | 0, diff: d, mul: mulOf(d),
    level: 1, score: 0, lives: 3,
    upg: { rapid: 0, spread: 0, pierce: 0, shield: 0 }, shieldCharge: 0,
    player: { x: W / 2, y: PLAYER_Y0, tx: W / 2, ty: PLAYER_Y0, inv: 0 },
    enemies: [], formX: FORM_X, formY: FORM_Y, formDir: 1, formAlive: 0,
    bullets: [], ebullets: [], fireT: 0, efireT: 600, clearT: 0,
    state: "playing", cause: null,
    acc: 0, elapsedMs: 0, rng: makeRng(seed | 0)
  };
  setupLevel(st);
  return st;
}
function enemyPos(st, e) { return { x: st.formX + e.col * STEP_X + CENTRE, y: st.formY + e.row * STEP_Y }; }
function formationBounds(st) {
  var minX = 1e9, maxX = -1e9, maxY = -1e9, any = false;
  for (var i = 0; i < st.enemies.length; i++) {
    var e = st.enemies[i];
    if (!e.alive) continue;
    any = true;
    var p = enemyPos(st, e);
    if (p.x - 13 < minX) minX = p.x - 13;
    if (p.x + 13 > maxX) maxX = p.x + 13;
    if (p.y + 11 > maxY) maxY = p.y + 11;
  }
  return any ? { minX: minX, maxX: maxX, maxY: maxY } : null;
}
function reachMargin(st) {
  var b = formationBounds(st);
  if (!b) return null;
  return round3((st.player.y - 16) - b.maxY);
}
function upgradeOptions(st) {
  var pool = UPG_DEFS.filter(function (d) { return st.upg[d.id] < d.max; });
  for (var i = pool.length - 1; i > 0; i--) {
    var j = Math.floor(st.rng() * (i + 1));
    var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
  }
  return pool.slice(0, 3).map(function (d) { return d.id; });
}
function applyUpgrade(st, id) {
  var def = null;
  for (var i = 0; i < UPG_DEFS.length; i++) if (UPG_DEFS[i].id === id) def = UPG_DEFS[i];
  if (!def) return false;
  st.upg[id] = Math.min((st.upg[id] || 0) + 1, def.max);
  return true;
}
function nextLevel(st) {
  st.level++;
  setupLevel(st);
  st.shieldCharge = st.upg.shield > 0 ? 1 : 0;
  st.state = "playing";
}
function gameOverCore(st, cause, events) {
  st.state = "over"; st.cause = cause;
  events.push({ type: "over", cause: cause, score: st.score, level: st.level, lives: st.lives, t: round3(st.elapsedMs) });
}
function playerHitCore(st, events, colX, colY) {
  if (st.shieldCharge > 0) {
    st.shieldCharge--;
    st.ebullets = [];
    st.player.inv = 1500;
    events.push({ type: "hit", cause: "bullet", shield: 1, colX: colX, colY: colY, lives: st.lives, t: round3(st.elapsedMs) });
    return;
  }
  st.lives--;
  st.ebullets = [];
  st.player.inv = 2200;
  events.push({ type: "hit", cause: "bullet", shield: 0, colX: colX, colY: colY, lives: st.lives, t: round3(st.elapsedMs) });
  events.push({ type: "down", lives: st.lives, t: round3(st.elapsedMs) });
  if (st.lives <= 0) gameOverCore(st, "bullet", events);
}
/* One fixed substep of the legacy step(), in the legacy order:
   invincibility, key target, smoothing, auto-fire, bullet
   flight, formation advance + edge drop, reach check, enemy
   fire, enemy-bullet flight, bullet/enemy collisions, the
   stage-clear transition, then player collision. */
function substep(st, input, events) {
  var h = STEP_MS / 1000;
  if (st.player.inv > 0) st.player.inv -= STEP_MS;
  if (st.state === "clear") {
    st.clearT -= STEP_MS;
    if (st.clearT <= 0) { st.state = "choose"; events.push({ type: "choose", level: st.level, t: round3(st.elapsedMs) }); }
    return;
  }
  if (st.state !== "playing") return;
  var keys = (input && input.keys) || {};
  var kvx = 0, kvy = 0;
  if (keys.left) kvx -= 1; if (keys.right) kvx += 1;
  if (keys.up) kvy -= 1; if (keys.down) kvy += 1;
  if (kvx || kvy) {
    st.player.tx = clamp(st.player.x + kvx * KEY_SPEED * h, 18, W - 18);
    st.player.ty = clamp(st.player.y + kvy * KEY_SPEED * h, H * 0.4, H - 28);
  }
  st.player.x += (st.player.tx - st.player.x) * SMOOTH;
  st.player.y += (st.player.ty - st.player.y) * SMOOTH;
  st.player.x = clamp(st.player.x, 18, W - 18);
  st.player.y = clamp(st.player.y, H * 0.4, H - 28);
  st.fireT -= STEP_MS;
  if (st.fireT <= 0) {
    var plan = firePlan(st.upg);
    st.fireT = plan.interval;
    events.push({ type: "shoot", streams: plan.count, t: round3(st.elapsedMs) });
    for (var si = 0; si < plan.streams.length; si++) {
      var sm = plan.streams[si];
      st.bullets.push({ x: st.player.x + sm.dx, y: st.player.y + sm.dy, vx: sm.vx, pierce: st.upg.pierce });
    }
  }
  var i, j;
  for (i = st.bullets.length - 1; i >= 0; i--) {
    st.bullets[i].y -= BULLET_SPEED * h;
    st.bullets[i].x += (st.bullets[i].vx || 0) * h;
    if (st.bullets[i].y < -12 || st.bullets[i].x < -12 || st.bullets[i].x > W + 12) st.bullets.splice(i, 1);
  }
  var fspeed = (24 + st.level * 7) * (1 + (1 - st.formAlive / Math.max(1, st.enemies.length)) * 0.9);
  st.formX += st.formDir * fspeed * st.mul * h;
  st.formY += (1.1 + st.level * 0.35) * st.mul * h;
  var b = formationBounds(st);
  if (b) {
    if (b.maxX >= W - 6 && st.formDir > 0) { st.formX -= (b.maxX - (W - 6)); st.formY += EDGE_DROP; st.formDir = -1; }
    else if (b.minX <= 6 && st.formDir < 0) { st.formX += (6 - b.minX); st.formY += EDGE_DROP; st.formDir = 1; }
    if (b.maxY >= st.player.y - 16) { gameOverCore(st, "reach", events); return; }
  }
  st.efireT -= STEP_MS;
  if (st.efireT <= 0) {
    st.efireT = efireBase(st.level) * (0.75 + st.rng() * 0.5);
    var shooters = {};
    for (i = 0; i < st.enemies.length; i++) if (st.enemies[i].alive) shooters[st.enemies[i].col] = st.enemies[i];
    var cols = Object.keys(shooters);
    if (cols.length) {
      var e0 = shooters[cols[Math.floor(st.rng() * cols.length)]];
      var p0 = enemyPos(st, e0);
      st.ebullets.push({ x: p0.x, y: p0.y + 12, col: e0.col });
    }
  }
  for (i = st.ebullets.length - 1; i >= 0; i--) {
    st.ebullets[i].y += ebulletSpeed(st.level) * h;
    if (st.ebullets[i].y > H + 8) st.ebullets.splice(i, 1);
  }
  for (i = st.bullets.length - 1; i >= 0; i--) {
    var hit = false;
    for (j = 0; j < st.enemies.length; j++) {
      var e = st.enemies[j];
      if (!e.alive) continue;
      var p = enemyPos(st, e);
      if (Math.abs(st.bullets[i].x - p.x) < 14 && st.bullets[i].y > p.y - 13 && st.bullets[i].y < p.y + 12) {
        e.alive = false; st.formAlive--;
        var pts = ROW_PTS[Math.min(e.row, ROW_PTS.length - 1)];
        st.score += pts;
        events.push({ type: "kill", row: e.row, col: e.col, pts: pts, x: p.x, y: p.y, t: round3(st.elapsedMs) });
        if ((st.bullets[i].pierce || 0) > 0) { st.bullets[i].pierce--; hit = false; }
        else hit = true;
        break;
      }
    }
    if (hit) st.bullets.splice(i, 1);
  }
  if (st.formAlive <= 0) {
    st.state = "clear"; st.clearT = 1500;
    events.push({ type: "clear", level: st.level, score: st.score, t: round3(st.elapsedMs) });
    return;
  }
  if (st.player.inv <= 0) {
    for (i = st.ebullets.length - 1; i >= 0; i--) {
      if (Math.abs(st.ebullets[i].x - st.player.x) < 13 && Math.abs(st.ebullets[i].y - st.player.y) < 14) {
        var hb = st.ebullets[i];
        st.ebullets.splice(i, 1);
        playerHitCore(st, events, hb.x, hb.y);
        break;
      }
    }
  }
}
/* Advance a run by one display frame: dtMs is clamped to the
   legacy 50 ms, accumulated, and consumed in fixed 1/60 s
   substeps, so the trajectory depends only on the seed and the
   input schedule, never on the display rate. input is
   {tx, ty, keys:{left,right,up,down}} as the shell normalizes
   it (pointer target + held keys). Returns this frame's
   events. After game-over (or in choose) the run is inert. */
function stepFrame(st, dtMs, input) {
  var events = [];
  if (!st || st.state === "over" || st.state === "choose") return events;
  if (input) {
    if (typeof input.tx === "number") st.player.tx = clamp(input.tx, 18, W - 18);
    if (typeof input.ty === "number") st.player.ty = clamp(input.ty, H * 0.4, H - 28);
  }
  var dt = (typeof dtMs === "number" && dtMs > 0) ? Math.min(DT_CLAMP_MS, dtMs) : 0;
  st.acc += dt;
  while (st.acc >= STEP_MS - 1e-9) {
    st.acc = Math.max(0, st.acc - STEP_MS);
    st.elapsedMs += STEP_MS;
    substep(st, input, events);
    if (st.state === "over" || st.state === "choose") { st.acc = 0; break; }
  }
  return events;
}
function summarize(events) {
  var kills = 0, byRow = [0, 0, 0, 0, 0], pts = 0, hits = 0, shieldBlocks = 0, downs = 0, clears = 0;
  var over = false, cause = null;
  (events || []).forEach(function (e) {
    if (!e) return;
    if (e.type === "kill") { kills++; if (byRow[e.row] !== undefined) byRow[e.row]++; pts += e.pts || 0; }
    else if (e.type === "hit") { hits++; if (e.shield) shieldBlocks++; }
    else if (e.type === "down") downs++;
    else if (e.type === "clear") clears++;
    else if (e.type === "over") { over = true; cause = e.cause; }
  });
  return { kills: kills, byRow: byRow, pts: pts, hits: hits, shieldBlocks: shieldBlocks,
           livesLost: downs, clears: clears, over: over, cause: cause };
}
function serialize(st) {
  return { seed: st.seed, diff: st.diff, level: st.level, score: st.score, lives: st.lives,
           formX: round3(st.formX), formY: round3(st.formY), formDir: st.formDir, formAlive: st.formAlive,
           px: round3(st.player.x), py: round3(st.player.y), inv: Math.round(st.player.inv),
           bullets: st.bullets.length, ebullets: st.ebullets.length,
           state: st.state, cause: st.cause, t: round3(st.elapsedMs), rng: st.rng.state() };
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var f1 = formation(1, "normal"), f3 = formation(3, "normal");
  ck("formation(1) sample: 3 rows / 21 ships / speed 31 / descent 1.45 / ebullet 198 / efireBase 900",
    f1.rows === 3 && f1.total === 21 && f1.formSpeed === 31 && f1.descent === 1.45 && f1.ebulletSpeed === 198 && f1.efireBase === 900 &&
    f1.positions[0].x === 41 && f1.positions[0].y === 44 && f1.positions[0].pts === 30 && f1.positions[20].pts === 10);
  ck("formation(3) sample: 5 rows / 35 ships / speed 45 / descent 2.15 / ebullet 224 / efireBase 740",
    f3.rows === 5 && f3.total === 35 && f3.formSpeed === 45 && f3.descent === 2.15 && f3.ebulletSpeed === 224 && f3.efireBase === 740);
  ck("formSpeed table: L1 31->57.571, L5 59->110.583, L10 94->176.183 (normal, start->last one)",
    formSpeed(1, 21, 21, "normal") === 31 && Math.abs(formSpeed(1, 1, 21, "normal") - 57.571) < 0.01 &&
    formSpeed(5, 35, 35, "normal") === 59 && Math.abs(formSpeed(5, 1, 35, "normal") - 110.583) < 0.01 &&
    formSpeed(10, 35, 35, "normal") === 94 && Math.abs(formSpeed(10, 1, 35, "normal") - 176.183) < 0.01 &&
    formSpeed(1, 21, 21, "easy") === 24.18 && formSpeed(1, 21, 21, "hard") === 38.75);
  ck("firePlan: intervals 175/133/101/77, stream counts 1/3/5, pierce + shield charge",
    firePlan({ rapid: 0 }).interval === 175 && firePlan({ rapid: 1 }).interval === 133 &&
    firePlan({ rapid: 2 }).interval === 101 && firePlan({ rapid: 3 }).interval === 77 &&
    firePlan({}).count === 1 && firePlan({ spread: 1 }).count === 3 && firePlan({ spread: 2 }).count === 5 &&
    firePlan({ pierce: 2 }).pierce === 2 && firePlan({ shield: 1 }).shieldCharge === 1 && firePlan({ shield: 0 }).shieldCharge === 0);
  ck("smoothing vector: one step from 180 toward 342 moves by the legacy 0.23333 factor",
    (function () { var st = createRun(9, "normal"); st.player.inv = 0; st.efireT = 1e9; st.fireT = 1e9;
      var x0 = st.player.x; stepFrame(st, STEP_MS, { tx: 342, ty: PLAYER_Y0 });
      return Math.abs((st.player.x - x0) - (342 - 180) * SMOOTH) < 0.01 && SMOOTH === Math.min(1, 14 / 60); })());
  /* Determinism + frame-rate independence under a constant
     input (a target position is a level, applied per substep). */
  function drive(seed, mults, steps) {
    var st = createRun(seed, "normal"), evts = [], fi = 0;
    for (var n = 0; n < steps && st.state !== "over"; n += mults[fi % mults.length]) {
      var k = mults[fi++ % mults.length];
      evts = evts.concat(stepFrame(st, k * STEP_MS, { tx: 262, ty: PLAYER_Y0, keys: {} }));
    }
    var ser = serialize(st); ser.evts = evts.length;
    ser.killPts = evts.filter(function (e) { return e.type === "kill"; }).reduce(function (a, e) { return a + e.pts; }, 0);
    return JSON.stringify(ser);
  }
  var dA = drive(552, [1], 1800), dB = drive(552, [2], 1800), dC = drive(552, [0.5, 0.5], 1800), dD = drive(552, [3], 1800);
  ck("same seed + same input identical at 20/30/60/120Hz framing", dA === dB && dB === dC && dC === dD);
  /* Kill idempotence: score is exactly the kill events' points,
     each enemy dies at most once, formAlive stays consistent. */
  (function () {
    var st = createRun(77, "normal"), evts = [], seen = {}, dup = false, guard = 0;
    while (st.state !== "over" && guard++ < 60 * 120) {
      evts = evts.concat(stepFrame(st, STEP_MS, { tx: 180, ty: PLAYER_Y0, keys: {} }));
      if (st.score >= 300) break;
    }
    evts.forEach(function (e) { if (e.type === "kill") { var key = e.col + ":" + e.row + ":" + st.level; if (seen[key]) dup = true; seen[key] = 1; } });
    var sm = summarize(evts);
    ck("kills counted once each: score == kill points, no duplicate enemy, formAlive consistent",
      sm.kills >= 3 && st.score === sm.pts && !dup && st.formAlive === st.enemies.filter(function (e) { return e.alive; }).length);
  })();
  /* Shield: one hit consumes at most one charge, no life lost,
     and invincibility suppresses further hit events. */
  (function () {
    var st = createRun(5, "normal");
    st.shieldCharge = 1; st.player.inv = 0; st.efireT = 1e9; st.fireT = 1e9;
    st.ebullets = [{ x: st.player.x, y: st.player.y, col: 3 }, { x: st.player.x, y: st.player.y, col: 3 }];
    var evts = stepFrame(st, STEP_MS, {});
    var hits = evts.filter(function (e) { return e.type === "hit"; });
    ck("shield consumes exactly one charge per hit and blocks the second bullet while invincible",
      hits.length === 1 && hits[0].shield === 1 && st.shieldCharge === 0 && st.lives === 3 && st.ebullets.length === 0 && st.player.inv > 0);
  })();
  /* Game-over singularity + post-over inertia. */
  (function () {
    var st = createRun(6, "normal");
    st.lives = 1; st.shieldCharge = 0; st.player.inv = 0; st.efireT = 1e9; st.fireT = 1e9;
    st.ebullets = [{ x: st.player.x, y: st.player.y, col: 0 }];
    var evts = stepFrame(st, STEP_MS, {});
    var overs = evts.filter(function (e) { return e.type === "over"; });
    var frozen = JSON.stringify(serialize(st));
    var after = stepFrame(st, STEP_MS, {});
    ck("lethal hit ends the run exactly once (cause bullet) and later steps are inert",
      overs.length === 1 && overs[0].cause === "bullet" && st.state === "over" && after.length === 0 && JSON.stringify(serialize(st)) === frozen);
  })();
  /* Reach: a formation parked at the player line ends the run
     with cause reach on the first substep. */
  (function () {
    var st = createRun(6, "normal");
    st.formY = 380; st.efireT = 1e9;
    var evts = stepFrame(st, STEP_MS, {});
    var overs = evts.filter(function (e) { return e.type === "over"; });
    ck("formation reaching the player line ends the run with cause reach",
      overs.length === 1 && overs[0].cause === "reach" && st.state === "over");
  })();
  /* Bounds safety at zero survivors: no crash, no reach, the
     run transitions to clear and then to choose. */
  (function () {
    var okB = true, st;
    try {
      st = createRun(6, "normal");
      st.enemies.forEach(function (e) { e.alive = false; }); st.formAlive = 0;
      var evts = stepFrame(st, STEP_MS, {});
      okB = st.state === "clear" && evts.some(function (e) { return e.type === "clear"; }) && reachMargin(st) === null;
      var ev2 = stepFrame(st, 50, {});
      stepFrame(st, 50, {}); stepFrame(st, 50, {});
      var guard = 0;
      while (st.state === "clear" && guard++ < 40) stepFrame(st, 50, {});
      okB = okB && st.state === "choose";
    } catch (err) { okB = false; }
    ck("zero survivors: bounds never dereferenced, clear -> choose after 1500 ms of step time", okB);
  })();
  /* Termination: a no-shot-attention run (player parked, never
     dodging) always ends -- reach or bullets -- in finite time. */
  (function () {
    var allEnd = true, causes = {};
    for (var s = 1; s <= 12; s++) {
      var st = createRun(s * 131 + 7, "normal"), guard = 0;
      while (st.state !== "over" && guard++ < 60 * 300) stepFrame(st, STEP_MS, { tx: 180, ty: PLAYER_Y0, keys: {} });
      if (st.state !== "over") allEnd = false; else causes[st.cause] = 1;
    }
    ck("parked runs always terminate (reach or bullet) within 300 s of step time, seeds 1..12", allEnd && Object.keys(causes).length >= 1);
  })();
  /* Upgrade options: deterministic for a given rng state,
     maxed upgrades are excluded, all-maxed yields none. */
  (function () {
    var a = createRun(42, "normal"), b = createRun(42, "normal");
    var oa = upgradeOptions(a), ob = upgradeOptions(b);
    var same = JSON.stringify(oa) === JSON.stringify(ob) && oa.length === 3;
    a.upg = { rapid: 3, spread: 2, pierce: 2, shield: 1 };
    var oc = upgradeOptions(a);
    a.upg.shield = 2;
    var od = upgradeOptions(a);
    ck("upgradeOptions deterministic, excludes maxed, empty when all maxed",
      same && JSON.stringify(oc) === JSON.stringify(["shield"]) && od.length === 0);
  })();
  /* rng state round-trip: a restored state continues the same
     sequence (the save/restore contract). */
  (function () {
    var r1 = makeRng(4242); r1(); r1();
    var snap = r1.state();
    var expect = [r1(), r1(), r1()].join(",");
    var r2 = makeRng(1); r2.setState(snap);
    ck("rng state snapshot/restore continues the identical sequence",
      [r2(), r2(), r2()].join(",") === expect);
  })();
  var sm2 = summarize([
    { type: "kill", row: 0, pts: 30 }, { type: "kill", row: 2, pts: 10 },
    { type: "hit", shield: 1 }, { type: "hit", shield: 0 }, { type: "down" },
    { type: "clear" }, { type: "over", cause: "reach" }
  ]);
  ck("summarize aggregates kills by row, shield blocks, downs, clears and the death cause",
    sm2.kills === 2 && sm2.byRow[0] === 1 && sm2.byRow[2] === 1 && sm2.pts === 40 &&
    sm2.hits === 2 && sm2.shieldBlocks === 1 && sm2.livesLost === 1 && sm2.clears === 1 && sm2.over && sm2.cause === "reach");
  var t0 = Date.now();
  var perf = createRun(999, "hard");
  for (var m = 0; m < 1000; m++) { stepFrame(perf, STEP_MS, { tx: 200, ty: PLAYER_Y0, keys: {} }); if (perf.state === "over" || perf.state === "choose") perf = createRun(999 + m, "hard"); }
  formation(10, "hard");
  ck("performance: 1000 stepFrames + formation under 1000ms", (Date.now() - t0) < 1000);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.ShooterCoreV2 = {
  marker: "bn552-core-1",
  W: W, H: H, COLS: COLS, FORM_X: FORM_X, FORM_Y: FORM_Y, STEP_X: STEP_X, STEP_Y: STEP_Y,
  ROW_PTS: ROW_PTS, ROW_BODY: ROW_BODY, MULS: MULS, UPG_DEFS: UPG_DEFS,
  STEP_MS: STEP_MS, DT_CLAMP_MS: DT_CLAMP_MS, SMOOTH: SMOOTH, KEY_SPEED: KEY_SPEED, BULLET_SPEED: BULLET_SPEED,
  mulOf: mulOf, rowsFor: rowsFor, makeRng: makeRng,
  formSpeed: formSpeed, descent: descent, ebulletSpeed: ebulletSpeed, efireBase: efireBase,
  formation: formation, firePlan: firePlan,
  createRun: createRun, setupLevel: setupLevel, enemyPos: enemyPos, formationBounds: formationBounds,
  reachMargin: reachMargin, upgradeOptions: upgradeOptions, applyUpgrade: applyUpgrade, nextLevel: nextLevel,
  stepFrame: stepFrame, summarize: summarize, serialize: serialize, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
