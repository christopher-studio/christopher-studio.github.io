/* Astra — render.js
 * Renderer layer behind a small interface:
 *   renderer.draw(scene, state, view)  -> paints the world into scene canvas
 *   renderer.drawGlow(glow, state, view) -> additive bloom content
 * Two implementations share one world painter:
 *   DioramaRenderer — lighting map, shadows, glow (the canonical HD2D look)
 *   FlatRenderer    — no lighting/DOF (honest fallback, labelled in UI)
 * Sprites are hand-authored pixel maps (characters) and pixel-builder
 * functions (buildings/objects) — drawn, never font glyphs.
 */
"use strict";

/* ---------- tiny pixel canvas helpers ---------- */
function pxCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}
function fromMap(rows, palette, w, h) {
  const c = pxCanvas(w, h), g = c.getContext("2d");
  rows.forEach((row, y) => {
    const r = row.padEnd(w, ".").slice(0, w);
    for (let x = 0; x < w; x++) {
      const col = palette[r[x]];
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
  });
  return c;
}
/* Builder helper: draw on a low-res canvas with unit rects. */
function builder(w, h, fn) {
  const c = pxCanvas(w, h), g = c.getContext("2d");
  const P = (x, y, pw, ph, col) => { g.fillStyle = col; g.fillRect(x, y, pw, ph); };
  fn(P, g);
  return c;
}
function rng(seed) { return mulberry32(seed); }

/* ---------- Character sprite maps (16x20) ---------- */
const PAL_ASTRA = {
  H: "#2e3d6e", h: "#4a5fa5", S: "#f2c49b", E: "#232733",
  D: "#3a4a8c", d: "#2b3763", A: "#f0e6d2", a: "#d9cdae",
  B: "#4a3226", L: "#ffca66", l: "#7a5a24", P: "#ffd94d", R: "#c65b6e",
};
const ASTRA_DOWN_A = [
  "................",
  ".....HHHHHH.....",
  "....HHHHHHHH....",
  "...HHHHHHHHHH...",
  "...HHSSSSSSHH...",
  "...HSSSSSSSSH...",
  "...HSSESSSESH...",
  "...HSSSSSSSSH...",
  "....SSSSSSSS....",
  "....DSSSSSSD....",
  "..DDDDDDADDDD...",
  "..SDDDDAAADDS...",
  "..SDDDDAAADDS...",
  "...DDDAAAADD....",
  "...DDDAAAADD....",
  "...DDDDAADDD....",
  "....DDD.DDD.....",
  "....DDD.DDD.....",
  "....BBB.BBB.....",
  "...BBBB.BBBB....",
];
const ASTRA_DOWN_B = [
  "................",
  ".....HHHHHH.....",
  "....HHHHHHHH....",
  "...HHHHHHHHHH...",
  "...HHSSSSSSHH...",
  "...HSSSSSSSSH...",
  "...HSSESSSESH...",
  "...HSSSSSSSSH...",
  "....SSSSSSSS....",
  "....DSSSSSSD....",
  "..DDDDDDADDDD...",
  "..SDDDDAAADDS...",
  "..SDDDDAAADDS...",
  "...DDDAAAADD....",
  "...DDDAAAADD....",
  "...DDDDAADDD....",
  ".....DD.DDD.....",
  "....DDD..DDD....",
  "....BBB...BBB...",
  "...BBBB....BBB..",
];
const ASTRA_UP_A = [
  "................",
  ".....HHHHHH.....",
  "....HHHHHHHH....",
  "...HHHHHHHHHH...",
  "...HHHHHHHHHH...",
  "...HHHHHHHHHH...",
  "...HHHHHHHHHH...",
  "...HHHHHHHHHH...",
  "....HHHHHHHH....",
  "....DHHHHHHD....",
  "..DDDDDDADDDD...",
  "..SDDDDAAADDS...",
  "..SDDDDAAADDS...",
  "...DDDAAAADD....",
  "...DDDAAAADD....",
  "...DDDDAADDD....",
  "....DDD.DDD.....",
  "....DDD.DDD.....",
  "....BBB.BBB.....",
  "...BBBB.BBBB....",
];
const ASTRA_SIDE_A = [
  "................",
  ".....HHHHHH.....",
  "....HHHHHHHH....",
  "...HHHHHHHHH....",
  "...HHSSSSS......",
  "...HSSSSSS......",
  "...HSES SS......".replace(" ", "S"),
  "...HSSSSSS......",
  "....SSSSS.......",
  "....DSSSS.......",
  "..DDDDDDD.......",
  "..SDDDAAAD......",
  "..SDDDAAAD......",
  "...DDAAAD.......",
  "...DDAAAD.......",
  "...DDDADD.......",
  "....DD.DD.......",
  "....DD.DD.......",
  "....BB.BB.......",
  "...BBB.BBB......",
];
const ASTRA_SIDE_B = ASTRA_SIDE_A.slice(0, 16).concat([
  ".....DD.DD......",
  "....DD...DD.....",
  "....BB.....BB...",
  "...BBB......BB..",
]);

const PAL_NPC1 = { /* elder: grey hair, plum shawl */
  H: "#cfd2d8", h: "#a9adb8", S: "#eec39e", E: "#232733",
  D: "#6e3550", d: "#552740", A: "#8c6a4a", a: "#75552f",
  B: "#3c2c20", L: "#ffca66", l: "#7a5a24", P: "#ffd94d", R: "#c65b6e",
};
const PAL_NPC2 = { /* youth: brown hair, teal jacket */
  H: "#6b4423", h: "#8a5c30", S: "#f2c49b", E: "#232733",
  D: "#2e6e6a", d: "#22524e", A: "#e8ddc4", a: "#cbbd97",
  B: "#4a3226", L: "#ffca66", l: "#7a5a24", P: "#ffd94d", R: "#c65b6e",
};

/* ---------- Object sprites via pixel builders ---------- */
function makeTiles() {
  const T = 32;
  const grass = (seed, base, blade) => builder(T, T, (P) => {
    P(0, 0, T, T, base);
    const r = rng(seed);
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(r() * T), y = Math.floor(r() * T);
      P(x, y, 1, 1, r() > 0.5 ? blade : base);
    }
    for (let i = 0; i < 12; i++) { /* grass blades */
      const x = 2 + Math.floor(r() * 28), y = 4 + Math.floor(r() * 26);
      P(x, y, 1, 3, blade); P(x + 1, y + 1, 1, 2, blade);
    }
  });
  const path = builder(T, T, (P) => {
    P(0, 0, T, T, "#8d7c5f");
    const r = rng(77);
    for (let i = 0; i < 7; i++) {
      const x = Math.floor(r() * 24), y = Math.floor(r() * 24);
      P(x, y, 6, 4, "#9a8867"); P(x, y, 6, 1, "#a8946f");
    }
    for (let i = 0; i < 40; i++) P(Math.floor(r() * T), Math.floor(r() * T), 1, 1, "#7c6c50");
  });
  const stone = builder(T, T, (P) => {
    P(0, 0, T, T, "#7e828e");
    const r = rng(31);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      P(x * 8, y * 8, 8, 8, (x + y) % 2 ? "#868a96" : "#787c88");
      P(x * 8, y * 8, 8, 1, "#9296a2");
    }
    for (let i = 0; i < 30; i++) P(Math.floor(r() * T), Math.floor(r() * T), 1, 1, "#6d707c");
  });
  const steps = builder(T, T, (P) => {
    P(0, 0, T, T, "#8a8e9a");
    for (let i = 0; i < 4; i++) { P(0, i * 8, T, 2, "#a2a6b2"); P(0, i * 8 + 6, T, 2, "#666a76"); }
  });
  const plaza = builder(T, T, (P) => {
    P(0, 0, T, T, "#97835f");
    const r = rng(55);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      P(x * 16, y * 16, 16, 16, (x + y) % 2 ? "#a08a64" : "#8f7a58");
      P(x * 16, y * 16, 16, 1, "#ab9268");
    }
    for (let i = 0; i < 24; i++) P(Math.floor(r() * T), Math.floor(r() * T), 1, 1, "#84714f");
  });
  return {
    grassA: grass(11, "#3f6034", "#54824a"), grassB: grass(23, "#426637", "#598950"),
    path, stone, steps, plaza,
  };
}

function makeObjects() {
  const house = (roof, roofDark, wall, door) => builder(52, 58, (P) => {
    /* roof: layered shingle rows */
    for (let i = 0; i < 12; i++) {
      const inset = Math.max(0, 10 - i);
      P(2 + inset, 2 + i * 2, 48 - inset * 2, 2, i % 2 ? roof : roofDark);
    }
    P(24, 0, 4, 4, roofDark); /* ridge cap */
    /* walls */
    P(6, 26, 40, 30, wall);
    P(6, 26, 40, 2, "#00000022");
    for (let y = 30; y < 54; y += 6) P(6, y, 40, 1, "#00000018");
    /* door */
    P(23, 38, 7, 18, door); P(23, 38, 7, 2, "#00000030"); P(28, 47, 1, 2, "#ffca66");
    /* windows with warm light */
    P(10, 34, 7, 8, "#5a4632"); P(11, 35, 5, 6, "#ffd98a"); P(13, 35, 1, 6, "#5a4632"); P(11, 38, 5, 1, "#5a4632");
    P(36, 34, 7, 8, "#5a4632"); P(37, 35, 5, 6, "#ffd98a"); P(39, 35, 1, 6, "#5a4632"); P(37, 38, 5, 1, "#5a4632");
    /* chimney + sign board */
    P(38, 4, 6, 10, "#7a6a58"); P(38, 4, 6, 2, "#5d5042");
    P(8, 46, 10, 6, "#6e5136"); P(9, 47, 8, 1, "#ffca66"); P(9, 49, 6, 1, "#e8ddc4");
  });
  const observatory = builder(104, 92, (P) => {
    /* stone base building */
    P(14, 48, 76, 42, "#8b8fa0"); P(14, 48, 76, 3, "#a5a9ba");
    for (let y = 56; y < 88; y += 8) P(14, y, 76, 1, "#74788a");
    for (let x = 22; x < 86; x += 12) P(x, 52, 1, 36, "#74788a55");
    /* dome: copper-green hemisphere with slit */
    for (let i = 0; i < 22; i++) {
      const wdt = Math.floor(Math.sqrt(Math.max(0, 1 - Math.pow((22 - i) / 22, 2))) * 40);
      P(52 - wdt, 6 + i, wdt * 2, 1, i % 3 ? "#4f8577" : "#457568");
    }
    P(50, 4, 5, 30, "#33524a"); P(51, 4, 3, 30, "#ffd98a"); /* open slit glow */
    P(12, 28, 80, 4, "#5d6f68"); /* dome base ring */
    /* door + round window */
    P(46, 66, 12, 24, "#4a3626"); P(46, 66, 12, 2, "#2e2015"); P(55, 78, 2, 3, "#ffca66");
    P(24, 58, 10, 10, "#5a4632"); P(26, 60, 6, 6, "#ffd98a");
    P(72, 58, 10, 10, "#5a4632"); P(74, 60, 6, 6, "#ffd98a");
    /* telescope tube poking from the slit */
    P(56, 8, 16, 4, "#c8ccd8"); P(70, 7, 4, 6, "#9aa0b0");
  });
  const telescope = builder(26, 22, (P) => {
    P(10, 14, 3, 8, "#5d5042"); P(6, 20, 12, 2, "#4a3f33");
    /* tube angled up-right */
    for (let i = 0; i < 9; i++) P(6 + i * 2, 12 - i, 4, 3, i % 2 ? "#c8ccd8" : "#aab0c0");
    P(22, 2, 4, 4, "#7d8598"); P(4, 13, 4, 3, "#7d8598");
  });
  const fountain = builder(56, 40, (P) => {
    P(2, 18, 52, 18, "#6d707c"); P(2, 18, 52, 3, "#9aa0ae");
    P(6, 22, 44, 12, "#3d6f9e"); P(6, 22, 44, 2, "#5f96c4");
    const r = rng(9);
    for (let i = 0; i < 16; i++) P(8 + Math.floor(r() * 40), 24 + Math.floor(r() * 8), 2, 1, "#8fc0e8");
    P(25, 6, 6, 14, "#8b8fa0"); P(26, 2, 4, 6, "#ffd94d");
    for (let i = 0; i < 5; i++) P(24 + i, 10 + i, 1, 2, "#bcd9f2"); /* sparkle drops */
    for (let i = 0; i < 5; i++) P(31 - i, 10 + i, 1, 2, "#bcd9f2");
  });
  const treeRound = builder(30, 42, (P) => {
    P(13, 30, 4, 12, "#5d4630"); P(14, 30, 2, 12, "#6e5136");
    const blobs = [[15, 10, 11], [8, 16, 8], [22, 16, 8], [15, 20, 10], [10, 8, 6], [20, 8, 6]];
    for (const [cx, cy, rr] of blobs) {
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
        if (x * x + y * y <= rr * rr) P(cx + x, cy + y, 1, 1, (x + y) % 3 ? "#3a5c2e" : "#476e38");
      }
    }
    const r = rng(41);
    for (let i = 0; i < 26; i++) P(5 + Math.floor(r() * 20), 4 + Math.floor(r() * 20), 1, 1, "#5c8a48");
    for (let i = 0; i < 5; i++) P(7 + Math.floor(r() * 16), 8 + Math.floor(r() * 14), 1, 1, "#e86a7a"); /* fruit */
  });
  const treePine = builder(26, 44, (P) => {
    P(11, 34, 4, 10, "#5d4630");
    const tiers = [[13, 2, 3], [13, 10, 6], [13, 18, 9], [13, 27, 12]];
    for (const [cx, ty, hw] of tiers) {
      for (let i = 0; i < 9; i++) {
        const wdt = Math.floor(hw * (i / 9));
        P(cx - wdt, ty + i, wdt * 2, 1, i % 2 ? "#2f4d2a" : "#3a5c33");
      }
    }
    P(12, 0, 2, 3, "#ffd94d");
  });
  const lamp = builder(12, 30, (P) => {
    P(5, 10, 2, 20, "#3a3f4c"); P(2, 28, 8, 2, "#2c303c");
    P(3, 2, 6, 9, "#2c303c"); P(4, 3, 4, 6, "#ffd98a"); P(5, 4, 2, 3, "#fff3c4");
    P(4, 0, 4, 2, "#23262f");
  });
  const seedOrb = (core) => builder(16, 16, (P) => {
    const r = rng(3);
    for (let i = 0; i < 8; i++) P(2 + Math.floor(r() * 12), 2 + Math.floor(r() * 12), 1, 1, "#ffeeb0");
    P(5, 5, 6, 6, core); P(6, 4, 4, 8, core); P(4, 6, 8, 4, core);
    P(6, 6, 2, 2, "#ffffff");
  });
  const kagekui = (squash) => builder(34, 24 - squash, (P) => {
    const base = 23 - squash;
    for (let x = 3; x < 31; x++) {
      const top = base - 8 - Math.floor(5 * Math.sin((x - 3) / 28 * Math.PI));
      for (let y = top; y <= base; y++) P(x, y, 1, 1, (x + y) % 4 ? "#171426" : "#1f1a33");
    }
    P(11, base - 9, 3, 4, "#e8e4f5"); P(21, base - 9, 3, 4, "#e8e4f5"); /* eyes */
    P(12, base - 7, 1, 1, "#171426"); P(22, base - 7, 1, 1, "#171426");
    P(14, base - 3, 6, 1, "#0d0b18");
  });
  return {
    houses: [
      house("#a34a3c", "#8c3d31", "#e3d3ae", "#5d4030"),
      house("#3f6186", "#35506e", "#ded0b2", "#4a3626"),
      house("#5d7a3a", "#4c652f", "#e8dab4", "#5d4030"),
    ],
    observatory, telescope, fountain, treeRound, treePine, lamp,
    seedA: seedOrb("#ffd94d"), seedB: seedOrb("#ffca66"),
    kageA: kagekui(0), kageB: kagekui(2),
  };
}

function makeSprites() {
  const S = {};
  S.astra = {
    down: [fromMap(ASTRA_DOWN_A, PAL_ASTRA, 16, 20), fromMap(ASTRA_DOWN_B, PAL_ASTRA, 16, 20)],
    up: [fromMap(ASTRA_UP_A, PAL_ASTRA, 16, 20), fromMap(ASTRA_DOWN_B, PAL_ASTRA, 16, 20)],
    side: [fromMap(ASTRA_SIDE_A, PAL_ASTRA, 16, 20), fromMap(ASTRA_SIDE_B, PAL_ASTRA, 16, 20)],
  };
  S.npc1 = [fromMap(ASTRA_DOWN_A, PAL_NPC1, 16, 20), fromMap(ASTRA_DOWN_B, PAL_NPC1, 16, 20)];
  S.npc2 = [fromMap(ASTRA_DOWN_A, PAL_NPC2, 16, 20), fromMap(ASTRA_DOWN_B, PAL_NPC2, 16, 20)];
  S.tiles = makeTiles();
  S.obj = makeObjects();
  return S;
}

/* ---------- World painter (shared by both renderers) ---------- */
const TILE = 34, SQUASH = 0.82, HBAND = 12;
class WorldPainter {
  constructor(sprites, opts) {
    this.S = sprites;
    this.lighting = !opts || opts.lighting !== false;
    this.lightCanvas = pxCanvas(4, 4);
  }
  proj(view, x, y) {
    return {
      x: (x - view.camX) * TILE + view.W / 2,
      y: view.baseY + (y - view.camY) * TILE * SQUASH - WORLD.heightAt(Math.floor(x), Math.floor(y)) * HBAND,
    };
  }
  drawSky(g, view, game) {
    const { W } = view, skyB = view.H * 0.46;
    const grad = g.createLinearGradient(0, 0, 0, skyB);
    if (view.phaseName === "evening") { grad.addColorStop(0, "#2c2a55"); grad.addColorStop(0.7, "#7a4a6e"); grad.addColorStop(1, "#d98a5e"); }
    else if (view.phaseName === "morning") { grad.addColorStop(0, "#3a4a7a"); grad.addColorStop(0.7, "#8a7a8e"); grad.addColorStop(1, "#e8b07e"); }
    else { grad.addColorStop(0, "#070b26"); grad.addColorStop(0.75, "#101736"); grad.addColorStop(1, "#1c2a52"); }
    g.fillStyle = grad; g.fillRect(0, 0, W, skyB + 2);
    /* unnamed region: a darker sector of sky, az 288-322 */
    const azToX = (az) => W / 2 + ((az - 180 + 540) % 360 - 180) / 110 * (W / 2);
    g.fillStyle = "rgba(2,3,10,0.55)";
    g.fillRect(azToX(288), 0, azToX(322) - azToX(288), skyB);
    g.strokeStyle = "rgba(120,130,180,0.25)";
    g.strokeRect(azToX(288), 0.5, azToX(322) - azToX(288), skyB);
    g.fillStyle = "rgba(170,180,220,0.75)";
    g.font = "10px sans-serif"; g.textAlign = "center";
    g.fillText(view.labels.nameless, (azToX(288) + azToX(322)) / 2, 16);
    /* filler stars (deterministic) */
    const fr = rng(1234);
    g.fillStyle = "#aFC4ee";
    for (let i = 0; i < 130; i++) {
      const fx = fr() * W, fy = fr() * skyB * 0.92;
      const inNameless = fx > azToX(288) && fx < azToX(322);
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(view.time * 0.7 + i * 1.7));
      g.globalAlpha = (inNameless ? 0.18 : 0.5) * tw;
      g.fillRect(fx, fy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
    }
    g.globalAlpha = 1;
    /* moon with approximate phase */
    const synodic = 29.53059;
    const age = ((view.now.getTime() / 86400000 - 10957.75) % synodic + synodic) % synodic;
    const mx = W - 52, my = 44, mr = 15;
    g.fillStyle = "#e8e6da"; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
    const shadowX = mx + (age / synodic * 2 - 1) * mr * 1.6;
    g.fillStyle = view.phaseName === "night" || view.phaseName === "scope" ? "#0a0e2c" : "#4a4470";
    g.beginPath(); g.arc(shadowX, my, mr * 0.92, 0, 7); g.fill();
    /* catalog stars from the real sky calculation */
    const chart = game.save.chart;
    for (const s of STARS) {
      const p = altAz(s, view.now, view.observer.lat, view.observer.lon);
      if (p.alt < -2) continue;
      const x = azToX(p.az), y = skyB - (Math.max(0, p.alt) / 78) * (skyB - 14);
      if (x < -10 || x > W + 10) continue;
      const lit = !!chart[s.id];
      const isTarget = game.night && game.night.target.id === s.id &&
        (view.phaseName === "night" || view.phaseName === "scope" || view.phaseName === "naming");
      const base = Math.max(1.4, 3.4 - (s.mag + 1.5) * 0.8);
      if (lit) {
        g.strokeStyle = "rgba(255,217,77,0.9)"; g.fillStyle = "#ffeeb0";
        g.beginPath(); g.arc(x, y, base + 1.4, 0, 7); g.fill();
        g.beginPath();
        g.moveTo(x - base * 2.6, y); g.lineTo(x + base * 2.6, y);
        g.moveTo(x, y - base * 2.6); g.lineTo(x, y + base * 2.6);
        g.stroke();
        g.fillStyle = "rgba(255,240,190,0.95)"; g.font = "10px sans-serif"; g.textAlign = "center";
        g.fillText(chart[s.id].name, x, y + base * 2.6 + 11);
      } else {
        g.fillStyle = isTarget ? "#cfd8ff" : "#8fa3d9";
        g.globalAlpha = isTarget ? 0.55 + 0.45 * Math.sin(view.time * 3) : 0.55;
        g.beginPath(); g.arc(x, y, base, 0, 7); g.fill();
        g.globalAlpha = 1;
        if (isTarget) {
          g.strokeStyle = "rgba(180,195,255,0.8)";
          g.beginPath(); g.arc(x, y, base + 5 + Math.sin(view.time * 3) * 1.5, 0, 7); g.stroke();
        }
      }
    }
    /* horizon silhouette of far hills */
    g.fillStyle = view.phaseName === "night" || view.phaseName === "scope" ? "#0d1430" : "#3a3358";
    g.beginPath(); g.moveTo(0, skyB);
    for (let x = 0; x <= W; x += 26) g.lineTo(x, skyB - 6 - 8 * Math.abs(Math.sin(x * 0.021 + 2)));
    g.lineTo(W, skyB); g.closePath(); g.fill();
  }
  drawWorld(g, view, game) {
    const S = this.S;
    this.drawSky(g, view, game);
    const { W, H } = view;
    g.fillStyle = "#24381f"; g.fillRect(0, view.H * 0.46, W, H);
    /* ground tiles, north to south; +7 rows of meadow continue past the
       town's south edge so the ground never ends mid-screen */
    const stairSet = new Set(STAIRS.map(([x, y]) => x + "," + y));
    for (let ty = 0; ty < WORLD.h + 7; ty++) {
      for (let tx = 0; tx < WORLD.w; tx++) {
        const p = this.proj(view, tx, ty);
        if (p.x < -TILE || p.x > W + TILE || p.y < -TILE || p.y > H + TILE) continue;
        const hgt = WORLD.heightAt(tx, ty);
        const hS = ty + 1 < WORLD.h ? WORLD.heightAt(tx, ty + 1) : hgt;
        if (hgt > hS) { /* south cliff face */
          g.fillStyle = hgt >= 3 ? "#5d606e" : hgt === 2 ? "#5c5a4a" : "#4c5a3c";
          g.fillRect(p.x, p.y + TILE * SQUASH, TILE + 1, (hgt - hS) * HBAND + 1);
        }
        let img;
        if (stairSet.has(tx + "," + ty)) img = S.tiles.steps;
        else if (isPath(tx, ty)) img = (ty >= 14 && ty <= 17 && tx >= 3 && tx <= 22) ? S.tiles.plaza : S.tiles.path;
        else if (hgt === 3) img = S.tiles.stone;
        else img = ((tx * 7 + ty * 13) % 3 === 0) ? S.tiles.grassB : S.tiles.grassA;
        g.drawImage(img, p.x, p.y, TILE + 1, TILE * SQUASH + 1);
      }
    }
    /* entities sorted by ground y */
    const ents = [];
    for (const o of WORLD.objects) ents.push({ y: o.y + o.h, kind: "obj", o });
    for (const [tx, ty] of WORLD.trees) ents.push({ y: ty + 1, kind: "tree", x: tx, y0: ty });
    for (const [lx, ly] of WORLD.lamps) ents.push({ y: ly + 1, kind: "lamp", x: lx, y0: ly });
    ents.push({ y: WORLD.scopeSpot[1] + 1, kind: "scope", x: WORLD.scopeSpot[0], y0: WORLD.scopeSpot[1] });
    if (game.night && view.phaseName !== "evening") {
      for (const sd of game.night.seeds) if (!sd.got) ents.push({ y: sd.y + 0.3, kind: "seed", sd });
      const k = game.night.kagekui;
      if (!k.gone) ents.push({ y: k.y + 0.3, kind: "kage", k });
    }
    const showNpc = view.phaseName === "evening" || view.phaseName === "title";
    if (showNpc && game.night) ents.push({ y: WORLD.npcSpot[1] + 1, kind: "npc" });
    ents.push({ y: game.player.y + 0.6, kind: "player" });
    ents.sort((a, b) => a.y - b.y);
    for (const e of ents) this.drawEnt(g, view, game, e);
    /* star-dust motes (smooth motion, contrasts the stepped sprites) */
    g.fillStyle = "rgba(255,240,200,0.5)";
    for (let i = 0; i < 18; i++) {
      const mx = (i * 67 + view.time * (4 + (i % 5))) % (W + 20) - 10;
      const my = view.H * 0.5 + ((i * 97) % Math.floor(view.H * 0.42)) + Math.sin(view.time * 0.8 + i) * 5;
      g.globalAlpha = 0.12 + 0.12 * Math.sin(view.time + i * 2.1);
      g.fillRect(mx, my, 2, 2);
    }
    g.globalAlpha = 1;
    if (this.lighting) this.applyLighting(g, view, game);
    if (view.phaseName === "scope") this.drawScope(g, view, game);
  }
  drawEnt(g, view, game, e) {
    const S = this.S;
    const shadow = (cx, cy, wdt) => {
      g.fillStyle = "rgba(8,10,26,0.35)";
      g.beginPath(); g.ellipse(cx, cy, wdt, wdt * 0.32, 0, 0, 7); g.fill();
    };
    if (e.kind === "obj") {
      const o = e.o;
      const base = this.proj(view, o.x + o.w / 2, o.y + o.h);
      if (o.type === "house") {
        const img = S.obj.houses[o.variant];
        shadow(base.x, base.y, o.w * TILE * 0.42);
        g.drawImage(img, base.x - 54, base.y - 116, 108, 120);
      } else if (o.type === "observatory") {
        shadow(base.x, base.y, o.w * TILE * 0.46);
        g.drawImage(S.obj.observatory, base.x - 100, base.y - 176, 200, 178);
      } else if (o.type === "fountain") {
        g.drawImage(S.obj.fountain, base.x - 40, base.y - 52, 80, 58);
      }
      return;
    }
    if (e.kind === "tree") {
      const base = this.proj(view, e.x + 0.5, e.y0 + 1);
      shadow(base.x, base.y, 15);
      const img = (e.x + e.y0) % 2 ? S.obj.treePine : S.obj.treeRound;
      const sway = Math.sin(view.time * 0.9 + e.x) * 1.2;
      g.drawImage(img, base.x - 24 + sway, base.y - 66, 48, 68);
      return;
    }
    if (e.kind === "lamp") {
      const base = this.proj(view, e.x + 0.5, e.y0 + 1);
      g.drawImage(S.obj.lamp, base.x - 8, base.y - 42, 16, 42);
      return;
    }
    if (e.kind === "scope") {
      const base = this.proj(view, e.x + 0.5, e.y0 + 1);
      shadow(base.x, base.y, 13);
      g.drawImage(S.obj.telescope, base.x - 20, base.y - 34, 40, 34);
      return;
    }
    if (e.kind === "seed") {
      const base = this.proj(view, e.sd.x, e.sd.y);
      const bob = Math.sin(view.time * 2.4 + e.sd.id * 2) * 3;
      const img = Math.floor(view.time * 2) % 2 ? S.obj.seedA : S.obj.seedB;
      g.drawImage(img, base.x - 11, base.y - 22 + bob, 22, 22);
      return;
    }
    if (e.kind === "kage") {
      const base = this.proj(view, e.k.x, e.k.y);
      const sc = 0.35 + 0.65 * e.k.hp;
      const img = Math.floor(view.time * 3) % 2 ? S.obj.kageA : S.obj.kageB;
      g.drawImage(img, base.x - 27 * sc, base.y - 38 * sc, 54 * sc, 38 * sc);
      return;
    }
    if (e.kind === "npc") {
      const base = this.proj(view, WORLD.npcSpot[0] + 0.5, WORLD.npcSpot[1] + 1);
      shadow(base.x, base.y, 11);
      const frames = game.night.request.by === "elder" ? S.npc1 : S.npc2;
      const bob = Math.sin(view.time * 1.6) > 0 ? 0 : -1;
      g.drawImage(frames[0], base.x - 17, base.y - 44 + bob, 34, 43);
      /* request marker */
      g.fillStyle = "#ffd94d";
      const my = base.y - 58 + Math.sin(view.time * 2.2) * 2.5;
      g.beginPath();
      g.moveTo(base.x - 4, my); g.lineTo(base.x + 4, my); g.lineTo(base.x, my + 7);
      g.closePath(); g.fill();
      return;
    }
    if (e.kind === "player") {
      const pl = game.player;
      const base = this.proj(view, pl.x, pl.y + 0.4);
      shadow(base.x, base.y, 11);
      const frames = S.astra[pl.dir] || S.astra.down;
      const fi = pl.moving ? Math.floor(pl.animT * 9) % 2 : 0;
      g.save();
      g.translate(base.x, base.y - 43);
      if (pl.flip) g.scale(-1, 1);
      g.drawImage(frames[fi], -17, 0, 34, 43);
      g.restore();
      /* lantern in hand: warm dot at her side */
      g.fillStyle = "#ffca66";
      g.beginPath(); g.arc(base.x + (pl.flip ? -13 : 13), base.y - 16, 3.2, 0, 7); g.fill();
      return;
    }
  }
  applyLighting(g, view, game) {
    const lc = this.lightCanvas;
    if (lc.width !== view.W || lc.height !== view.H) { lc.width = view.W; lc.height = view.H; }
    const lg = lc.getContext("2d");
    const amb = view.phaseName === "evening" ? "rgb(168,138,150)"
      : view.phaseName === "morning" ? "rgb(178,168,158)" : "rgb(76,86,142)";
    lg.globalCompositeOperation = "source-over";
    lg.clearRect(0, 0, view.W, view.H);
    lg.fillStyle = amb; lg.fillRect(0, 0, view.W, view.H);
    lg.globalCompositeOperation = "destination-out";
    const hole = (x, y, r, a) => {
      const gr = lg.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(0,0,0," + a + ")");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      lg.fillStyle = gr;
      lg.beginPath(); lg.arc(x, y, r, 0, 7); lg.fill();
    };
    for (const [lx, ly] of WORLD.lamps) {
      const p = this.proj(view, lx + 0.5, ly + 0.4);
      hole(p.x, p.y - 18, 66, 0.88);
    }
    const pl = this.proj(view, game.player.x, game.player.y);
    hole(pl.x, pl.y - 16, 100, 0.92);
    if (game.night && view.phaseName !== "evening") {
      for (const sd of game.night.seeds) {
        if (sd.got) continue;
        const p = this.proj(view, sd.x, sd.y);
        hole(p.x, p.y - 10, 34, 0.75);
      }
    }
    const ob = this.proj(view, 13, 2.6);
    hole(ob.x, ob.y - 30, 58, 0.5);
    g.save();
    g.globalCompositeOperation = "multiply";
    g.drawImage(lc, 0, 0, view.W, view.H);
    g.restore();
  }
  drawScope(g, view, game) {
    const { W, H } = view;
    g.fillStyle = "rgba(3,5,16,0.55)"; g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.30, R = Math.min(W * 0.44, 175);
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, R);
    grad.addColorStop(0, "#0a1233"); grad.addColorStop(1, "#04061a");
    g.fillStyle = grad; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const sc = game.night.scope, scale = R / 30;
    for (const s of STARS) {
      let dAz = (s === game.night.target)
        ? game.night.targetPos.az - sc.az : null;
      let p;
      if (s === game.night.target) p = game.night.targetPos;
      else p = altAz(s, view.now, view.observer.lat, view.observer.lon);
      let dd = ((p.az - sc.az + 540) % 360) - 180;
      const dAlt = p.alt - sc.alt;
      if (Math.abs(dd) > 30 || Math.abs(dAlt) > 30) continue;
      const x = cx + dd * scale, y = cy - dAlt * scale;
      const isT = s === game.night.target;
      g.fillStyle = isT ? "#ffeeb0" : "#93a7dd";
      g.beginPath(); g.arc(x, y, isT ? 4 : 2.2, 0, 7); g.fill();
      if (isT) {
        g.strokeStyle = "rgba(255,217,77,0.95)";
        g.beginPath(); g.arc(x, y, 9 + Math.sin(view.time * 3) * 1.6, 0, 7); g.stroke();
      }
    }
    g.restore();
    /* reticle */
    const err = scopeError(game.night, sc.az, sc.alt);
    g.strokeStyle = err <= 3 ? "#ffd94d" : "rgba(220,228,255,0.85)";
    g.lineWidth = 1.4;
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    g.beginPath();
    g.moveTo(cx - R, cy); g.lineTo(cx - 14, cy); g.moveTo(cx + 14, cy); g.lineTo(cx + R, cy);
    g.moveTo(cx, cy - R); g.lineTo(cx, cy - 14); g.moveTo(cx, cy + 14); g.lineTo(cx, cy + R);
    g.stroke();
    g.beginPath(); g.arc(cx, cy, 13, 0, 7); g.stroke();
    g.lineWidth = 1;
  }
  drawGlow(g, view, game) {
    const { W } = view;
    const halo = (x, y, r, col, a) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, col.replace("A", a));
      gr.addColorStop(1, col.replace("A", 0));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    };
    if (view.phaseName !== "scope") {   /* world-space glow must not bleed into the telescope view */
      for (const [lx, ly] of WORLD.lamps) {
        const p = this.proj(view, lx + 0.5, ly + 0.4);
        halo(p.x, p.y - 30, 40, "rgba(255,190,90,A)", 0.30 + 0.05 * Math.sin(view.time * 7 + lx));
      }
      const pl = this.proj(view, game.player.x, game.player.y);
      halo(pl.x + (game.player.flip ? -13 : 13), pl.y - 16, 30, "rgba(255,202,102,A)", 0.4);
    }
    if (game.night && game.night.scope.lit) {
      const t = Math.min(1, (view.time - game.night.scope.litAt) / 1.6);
      const from = this.proj(view, WORLD.scopeSpot[0] + 0.5, WORLD.scopeSpot[1]);
      const tp = game.night.targetPos;
      const skyB = view.H * 0.46;
      const tx = W / 2 + ((tp.az - 180 + 540) % 360 - 180) / 110 * (W / 2);
      const ty = skyB - (tp.alt / 78) * (skyB - 14);
      g.strokeStyle = "rgba(255,230,150," + (0.85 * (1 - t * 0.5)) + ")";
      g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(from.x, from.y - 30);
      g.lineTo(from.x + (tx - from.x) * Math.min(1, t * 1.4), from.y - 30 + (ty - from.y + 30) * Math.min(1, t * 1.4));
      g.stroke();
      halo(tx, ty, 60, "rgba(255,220,120,A)", 0.55);
    }
  }
}

class DioramaRenderer extends WorldPainter {
  constructor(sprites) { super(sprites, { lighting: true }); }
  /* public interface is draw(g, state, view); internals take (g, view, game) */
  draw(g, state, view) { this.drawWorld(g, view, state); }
  drawGlow(g, state, view) { super.drawGlow(g, view, state); }
}
class FlatRenderer extends WorldPainter {
  constructor(sprites) { super(sprites, { lighting: false }); }
  draw(g, state, view) { this.drawWorld(g, view, state); }
  drawGlow() { /* no bloom in flat mode */ }
}
