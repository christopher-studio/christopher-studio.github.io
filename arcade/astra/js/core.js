/* Astra — core.js
 * Pure rule core: no DOM, no rendering. Owns the world data, the night
 * state machine, the real-sky calculation, the telescope puzzle rules,
 * rewards (BN-215 line) and save-data shapes. The renderer only reads
 * state; main.js feeds named actions in.
 */
"use strict";

/* ================= Sky mathematics (known methods) ================= */
/* Julian date from a JS Date. */
function julianDate(date) { return date.getTime() / 86400000 + 2440587.5; }
/* Greenwich mean sidereal time, degrees. */
function gmstDeg(date) {
  const jd = julianDate(date);
  const T = (jd - 2451545.0) / 36525;
  let g = 280.46061837 + 360.98564736629 * (jd - 2451545) +
          0.000387933 * T * T - (T * T * T) / 38710000;
  g = ((g % 360) + 360) % 360;
  return g;
}
/* Altitude / azimuth (degrees) of a star for an observer.
 * latDeg, lonDeg (east positive). Azimuth measured from north, eastward. */
function altAz(star, date, latDeg, lonDeg) {
  const lst = gmstDeg(date) + lonDeg;
  let ha = (lst - star.ra * 15) % 360;
  if (ha > 180) ha -= 360; if (ha < -180) ha += 360;
  const haR = ha * Math.PI / 180, decR = star.dec * Math.PI / 180, latR = latDeg * Math.PI / 180;
  const altR = Math.asin(Math.sin(decR) * Math.sin(latR) + Math.cos(decR) * Math.cos(latR) * Math.cos(haR));
  const alt = altR * 180 / Math.PI;
  const azR = Math.atan2(
    Math.sin(haR),
    Math.cos(haR) * Math.sin(latR) - Math.tan(decR) * Math.cos(latR)
  );
  let az = azR * 180 / Math.PI + 180;
  az = ((az % 360) + 360) % 360;
  return { alt, az };
}
/* Observer: geolocation when granted, else timezone-derived longitude and
 * a nominal mid-northern latitude (the sky is labelled approximate). */
function defaultObserver(date) {
  const lon = -date.getTimezoneOffset() / 60 * 15; /* tz offset -> degrees */
  return { lat: 45, lon, approximate: true };
}
/* Tonight 22:00 local — the reference moment for target selection. */
function tonightRef(now) {
  const d = new Date(now.getTime());
  d.setHours(22, 0, 0, 0);
  return d;
}

/* ================= Deterministic RNG ================= */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function dateSeed(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

/* ================= World (data-driven, 26 x 20 tiles) ================= */
/* y grows southward. Height bands: terrace (observatory) north, plaza south. */
const WORLD = {
  w: 26, h: 20,
  heightAt(x, y) {
    if (y <= 3) return 3;
    if (y <= 6) return 2;
    if (y <= 9) return 1;
    return 0;
  },
  /* Buildings / large objects: {x,y,w,h,type,variant} in tiles. */
  objects: [
    { x: 10, y: 0, w: 6, h: 3, type: "observatory", variant: 0 },
    { x: 1,  y: 14, w: 3, h: 3, type: "house", variant: 0 },
    { x: 22, y: 14, w: 3, h: 3, type: "house", variant: 1 },
    { x: 1,  y: 9,  w: 3, h: 3, type: "house", variant: 2 },
    { x: 22, y: 8,  w: 3, h: 3, type: "house", variant: 0 },
    { x: 12, y: 15, w: 2, h: 2, type: "fountain", variant: 0 },
  ],
  trees: [
    [5, 5], [20, 5], [3, 12], [23, 12], [8, 7], [18, 7],
    [6, 17], [20, 18], [9, 12], [17, 13], [4, 3], [21, 2],
  ],
  lamps: [
    [11, 16], [15, 16], [12, 11], [13, 11], [11, 6], [15, 6], [13, 3],
  ],
  /* Star-seed spawn spots (tile coords, walkable ground). */
  seedSpots: [
    [4, 16], [21, 17], [7, 10], [19, 9], [16, 12], [5, 4], [20, 4], [9, 8],
  ],
  npcSpot: [13, 17],
  scopeSpot: [13, 4],       /* telescope, on the terrace in front of the dome */
  spawn: [13, 18],
};
function worldBlocked(x, y) {
  if (x < 0.6 || y < 0.6 || x > WORLD.w - 0.6 || y > WORLD.h - 0.6) return true;
  const tx = Math.floor(x), ty = Math.floor(y);
  for (const o of WORLD.objects) {
    if (tx >= o.x && tx < o.x + o.w && ty >= o.y && ty < o.y + o.h) return true;
  }
  for (const [lx, ly] of WORLD.lamps) if (tx === lx && ty === ly) return true;
  for (const [tx2, ty2] of WORLD.trees) if (tx === tx2 && ty === ty2) return true;
  return false;
}
/* Stair tiles where the path crosses height bands (visual + free passage). */
const STAIRS = [[12, 9], [13, 9], [12, 6], [13, 6], [12, 3], [13, 3]];
function isPath(x, y) {
  if (x >= 12 && x <= 13 && y >= 3 && y <= 19) return true;      /* main street */
  if (y >= 15 && y <= 16 && x >= 3 && x <= 22) return true;      /* plaza ring */
  return false;
}

/* ================= Rewards (BN-215 line: fixed ~5/min, score cap 30) ==== */
const REWARD = { perSeed: 3, starLit: 10, requestDone: 12, scoreCap: 30, seedScore: 4, scopeScoreMax: 18 };

/* ================= Game state ================= */
/* save = { chart: {starId:{name, date, by}}, nights: n, lang, renderer } */
function newGame(save) {
  return {
    phase: "title",           /* title|rules|evening|night|scope|naming|morning|complete */
    save,
    night: null,              /* per-night working state */
    player: { x: WORLD.spawn[0], y: WORLD.spawn[1], dir: "down", moving: false, animT: 0 },
    message: null,            /* transient toast {key|text, t} */
  };
}
function unlitStars(save) { return STARS.filter(s => !save.chart[s.id]); }

/* Choose tonight's target: the unlit star highest in tonight's 22:00 sky.
 * Fallback: first unlit star, aimed at its meridian transit. */
function pickTarget(save, now, observer) {
  const unlit = unlitStars(save);
  if (!unlit.length) return null;
  const ref = tonightRef(now);
  let best = null, bestAlt = -90;
  for (const s of unlit) {
    const p = altAz(s, ref, observer.lat, observer.lon);
    if (p.alt > bestAlt) { bestAlt = p.alt; best = { star: s, pos: p }; }
  }
  if (bestAlt < 8) {
    const s = unlit[0];
    const alt = 90 - Math.abs(observer.lat - s.dec);
    return { star: s, pos: { alt: Math.max(12, alt), az: 180 }, fallback: true };
  }
  return best;
}

/* Set up one night. now: Date. Returns the night state. */
function startNight(game, now, observer) {
  const picked = pickTarget(game.save, now, observer);
  if (!picked) { game.phase = "complete"; return null; }
  const rng = mulberry32(dateSeed(now) * 31 + game.save.nights * 7 + 1);
  /* request: rotate by date so it changes day to day */
  const reqIdx = Math.floor(rng() * REQUESTS.length);
  /* 3 seed spots, shuffled deterministically */
  const spots = WORLD.seedSpots.slice();
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  const seeds = spots.slice(0, 3).map(([x, y], i) => ({ x: x + 0.5, y: y + 0.5, got: false, id: i }));
  /* The shadow-eater guards the second seed. */
  const guarded = seeds[1];
  const night = {
    target: picked.star,
    targetPos: { az: Math.round(picked.pos.az), alt: Math.round(Math.max(6, picked.pos.alt)) },
    request: REQUESTS[reqIdx],
    seeds,
    seedsGot: 0,
    kagekui: { x: guarded.x, y: guarded.y, hp: 1, gone: false },
    scope: { az: 140, alt: 25, time: 0, travel: 0, lit: false },
    named: null,
    rewarded: false,
    coins: 0,
    startedAt: now.getTime(),
  };
  game.night = night;
  game.player.x = WORLD.spawn[0]; game.player.y = WORLD.spawn[1];
  game.phase = "evening";
  return night;
}

function collectSeed(game, seed) {
  if (seed.got) return false;
  seed.got = true;
  game.night.seedsGot++;
  return true;
}
/* Dispel tick: returns true when the shadow-eater is fully dispelled. */
function dispelTick(game, dt) {
  const k = game.night.kagekui;
  if (k.gone) return false;
  k.hp -= dt / 1.4;
  if (k.hp <= 0) { k.hp = 0; k.gone = true; return true; }
  return false;
}
/* Angular error of the telescope vs the target, degrees. */
function scopeError(night, az, alt) {
  let dAz = Math.abs(az - night.targetPos.az) % 360;
  if (dAz > 180) dAz = 360 - dAz;
  const dAlt = Math.abs(alt - night.targetPos.alt);
  return Math.sqrt(dAz * dAz + dAlt * dAlt);
}
function scopeCloseness(night, az, alt) {
  const err = scopeError(night, az, alt);
  return Math.max(0, Math.min(1, 1 - err / 30));
}
function canLight(night, az, alt) { return scopeError(night, az, alt) <= 3; }

/* Name the lit star: records into the chart permanently. */
function nameStar(game, name, now) {
  const n = (name || "").trim();
  if (!n) return false;
  const id = game.night.target.id;
  game.save.chart[id] = {
    name: n.slice(0, 24),
    date: now.toISOString().slice(0, 10),
    by: game.night.request.by,
  };
  game.night.named = n;
  return true;
}
/* Settle the night: coins + score, exactly once. */
function settleNight(game) {
  const night = game.night;
  if (night.rewarded) return null;
  night.rewarded = true;
  const coins = night.seedsGot * REWARD.perSeed + REWARD.starLit + REWARD.requestDone;
  night.coins = coins;
  const scopeScore = Math.max(4, Math.round(
    REWARD.scopeScoreMax - night.scope.time * 0.06 - night.scope.travel * 0.004));
  const score = Math.min(REWARD.scoreCap, night.seedsGot * REWARD.seedScore + scopeScore);
  return { coins, score, scopeScore };
}

/* ================= Save shapes ================= */
function defaultSave() { return { chart: {}, nights: 0, lang: null, renderer: "auto" }; }
function sanitizeSave(raw) {
  const s = defaultSave();
  if (!raw || typeof raw !== "object") return s;
  if (raw.chart && typeof raw.chart === "object") {
    for (const st of STARS) {
      const e = raw.chart[st.id];
      if (e && typeof e.name === "string" && e.name) {
        s.chart[st.id] = { name: e.name.slice(0, 24), date: String(e.date || ""), by: String(e.by || "") };
      }
    }
  }
  if (Number.isFinite(raw.nights)) s.nights = Math.max(0, Math.floor(raw.nights));
  if (LANGS.includes(raw.lang)) s.lang = raw.lang;
  if (["auto", "diorama", "flat"].includes(raw.renderer)) s.renderer = raw.renderer;
  return s;
}
