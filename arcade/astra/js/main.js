/* Astra — main.js
 * Boot, storage, coin adapter, named-action input, fixed-timestep loop,
 * phase wiring and the HD2D post chain (scene -> DOF bands -> bloom ->
 * vignette). Rule decisions live in core.js; painting in render.js.
 */
"use strict";

/* ================= Storage ================= */
const SAVE_KEY = "astra-save-v1", SAVE_BAK = "astra-save-v1-backup", SCORE_KEY = "astra-score-v1";
function loadSave() {
  for (const k of [SAVE_KEY, SAVE_BAK]) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) return sanitizeSave(JSON.parse(raw));
    } catch (e) { /* try backup */ }
  }
  return defaultSave();
}
function persistSave(save) {
  try {
    const s = JSON.stringify(save);
    localStorage.setItem(SAVE_KEY, s);
    localStorage.setItem(SAVE_BAK, s); /* names must never be lost: redundant copy */
  } catch (e) { /* storage full/blocked: keep playing in-memory */ }
}

/* ================= Coin adapter (arcade-points-v1 compatible) ========== */
const COIN_KEY = "arcade-points-v1", OWN_COIN_KEY = "astra-coins-v1";
function coinStore() {
  try {
    const raw = localStorage.getItem(COIN_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Number.isFinite(s.balance)) return { shared: true, data: s };
    }
  } catch (e) { /* fall through */ }
  let own = 0;
  try { own = parseInt(localStorage.getItem(OWN_COIN_KEY) || "0", 10) || 0; } catch (e) { /* ignore */ }
  return { shared: false, data: { balance: own } };
}
function coinBalance() { return coinStore().data.balance | 0; }
function coinCredit(n) {
  const st = coinStore();
  st.data.balance = Math.max(0, (st.data.balance | 0) + n);
  try {
    if (st.shared) {
      /* keep the host store's invariant balance <= lifetime */
      st.data.lifetime = Math.max(st.data.lifetime | 0, st.data.balance);
      st.data.balTs = Date.now();
      localStorage.setItem(COIN_KEY, JSON.stringify(st.data));
    } else {
      localStorage.setItem(OWN_COIN_KEY, String(st.data.balance));
    }
  } catch (e) { /* ignore */ }
  return st.data.balance;
}

/* ================= Score (once per day) ================= */
function recordScore(score) {
  const today = new Date().toISOString().slice(0, 10);
  let rec = null;
  try { rec = JSON.parse(localStorage.getItem(SCORE_KEY) || "null"); } catch (e) { /* ignore */ }
  if (rec && rec.date === today) return { recorded: false, score: rec.score };
  try { localStorage.setItem(SCORE_KEY, JSON.stringify({ date: today, score })); } catch (e) { /* ignore */ }
  return { recorded: true, score };
}

/* ================= i18n ================= */
let lang = "ja";
function detectLang(save) {
  if (save.lang) return save.lang;
  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("ja")) return "ja";
  if (nav.startsWith("ko")) return "ko";
  if (nav.startsWith("es")) return "es";
  if (nav.startsWith("fr")) return "fr";
  if (nav === "zh-tw" || nav === "zh-hk" || nav.startsWith("zh-hant")) return "zht";
  if (nav.startsWith("zh")) return "zh";
  if (nav.startsWith("pt")) return "pt";
  if (nav.startsWith("de")) return "de";
  if (nav.startsWith("it")) return "it";
  return "en";
}
function t(key) { const e = UI[key]; return (e && (e[lang] || e.en)) || key; }
function starName(id) { const m = STAR_NAMES[lang] || STAR_NAMES.en; return m[id] || STAR_NAMES.en[id]; }
function conName(id) { const m = CONSTELLATIONS[lang] || CONSTELLATIONS.en; return m[id] || CONSTELLATIONS.en[id]; }
function requesterName(by) { const m = REQUESTERS[by]; return (m && (m[lang] || m.en)) || by; }
function applyI18n() {
  document.documentElement.lang = lang === "zht" ? "zh-Hant" : lang;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.getElementById("tagline").textContent = t("tagline");
  document.getElementById("rulesBody").textContent = t("rulesBody");
  document.getElementById("nameInput").placeholder = t("nameHolder");
  refreshObjective();
}

/* ================= Boot ================= */
const save = loadSave();
lang = detectLang(save);
const game = newGame(save);
let observer = defaultObserver(new Date());
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    p => { observer = { lat: p.coords.latitude, lon: p.coords.longitude, approximate: false }; },
    () => { /* keep approximate observer */ },
    { timeout: 4000, maximumAge: 3600000 });
}
const sprites = makeSprites();
const renderers = { diorama: new DioramaRenderer(sprites), flat: new FlatRenderer(sprites) };
let rendererMode = save.renderer || "auto";   /* auto|diorama|flat */
let flatByPerf = false;
function activeRenderer() {
  if (rendererMode === "flat" || flatByPerf) return renderers.flat;
  return renderers.diorama;
}
function isFlat() { return activeRenderer() === renderers.flat; }

/* canvases */
const app = document.getElementById("app");
const cvSharp = document.getElementById("cvSharp"), cvBlur = document.getElementById("cvBlur"), cvGlow = document.getElementById("cvGlow");
const scene = pxCanvas(4, 4);
let VW = 0, VH = 0, DPR = 1;
const ZOOM = 1.22;   /* scene is composed in a virtual viewport (VW/ZOOM x VH/ZOOM) and upscaled, so tiles+sprites+sky scale together */
function resize() {
  VW = app.clientWidth; VH = app.clientHeight;
  DPR = Math.min(2, window.devicePixelRatio || 1);
  for (const c of [cvSharp, cvBlur, cvGlow]) { c.width = Math.round(VW * DPR); c.height = Math.round(VH * DPR); }
  scene.width = Math.round(VW / ZOOM * DPR); scene.height = Math.round(VH / ZOOM * DPR);
}
window.addEventListener("resize", resize);
resize();

/* ================= Input: named actions ================= */
const input = {
  moveX: 0, moveY: 0, examinePressed: false, lanternHeld: false,
  keys: new Set(),
};
const KEYMAP = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
  KeyE: "examine", Space: "examine", KeyF: "lantern", KeyL: "lantern",
};
window.addEventListener("keydown", e => {
  const a = KEYMAP[e.code];
  if (!a) return;
  if (a === "examine" && !e.repeat) input.examinePressed = true;
  input.keys.add(a);
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
});
window.addEventListener("keyup", e => { const a = KEYMAP[e.code]; if (a) input.keys.delete(a); });
function pollKeyboard() {
  let x = 0, y = 0;
  if (input.keys.has("left")) x -= 1;
  if (input.keys.has("right")) x += 1;
  if (input.keys.has("up")) y -= 1;
  if (input.keys.has("down")) y += 1;
  if (x || y) { input.moveX = x; input.moveY = y; }
  else if (!joy.active) { input.moveX = 0; input.moveY = 0; }
  input.lanternHeld = input.keys.has("lantern") || joy.lanternTouch;
}
/* virtual joystick */
const joy = { active: false, id: null, cx: 0, cy: 0, lanternTouch: false };
const joyEl = document.getElementById("joy"), knob = document.getElementById("joyKnob");
joyEl.addEventListener("pointerdown", e => {
  joy.active = true; joy.id = e.pointerId;
  const r = joyEl.getBoundingClientRect();
  joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2;
  joyEl.setPointerCapture(e.pointerId);
  joyMove(e);
});
joyEl.addEventListener("pointermove", e => { if (joy.active && e.pointerId === joy.id) joyMove(e); });
function joyEnd(e) {
  if (e.pointerId !== joy.id) return;
  joy.active = false; input.moveX = 0; input.moveY = 0;
  knob.style.transform = "translate(-50%,-50%)";
}
joyEl.addEventListener("pointerup", joyEnd);
joyEl.addEventListener("pointercancel", joyEnd);
function joyMove(e) {
  let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
  const len = Math.hypot(dx, dy), max = 40;
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  knob.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))";
  input.moveX = Math.abs(dx) < 6 ? 0 : dx / max;
  input.moveY = Math.abs(dy) < 6 ? 0 : dy / max;
}
const btnAction = document.getElementById("btnAction");
btnAction.addEventListener("pointerdown", e => { e.preventDefault(); input.examinePressed = true; });
const btnLantern = document.getElementById("btnLantern");
btnLantern.addEventListener("pointerdown", e => { e.preventDefault(); joy.lanternTouch = true; });
["pointerup", "pointercancel", "pointerleave"].forEach(ev =>
  btnLantern.addEventListener(ev, () => { joy.lanternTouch = false; }));

/* ================= UI helpers ================= */
const $ = id => document.getElementById(id);
let toastTimer = 0;
function toast(text) {
  const el = $("toast");
  el.textContent = text; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}
function openPanel(id) {
  closePanels();
  if (id) { $(id).classList.add("open"); $("veil").classList.add("open"); }
}
function closePanels() {
  document.querySelectorAll(".panel").forEach(p => {
    if (p.id !== "titlePanel") p.classList.remove("open");
  });
  $("veil").classList.remove("open");
}
function refreshObjective() {
  const ph = game.phase;
  const phaseNames = {
    title: t("title"), evening: t("evening"), night: t("night"),
    scope: t("scopeTitle"), naming: t("namingTitle"), morning: t("resultTitle"), complete: t("chart"),
  };
  $("phaseName").textContent = phaseNames[ph] || "";
  let obj = "";
  if (!game.night) obj = t("tagline");
  else if (ph === "evening") obj = t("talkHint");
  else if (ph === "night") {
    /* the count itself lives only in the seed chip (no duplicated info) */
    obj = game.night.seedsGot < 3 ? t("findSeeds") : t("goScope");
  } else if (ph === "scope") obj = t("hintConstellation").replace("{con}", conName(game.night.target.con));
  else if (ph === "naming" || ph === "morning") obj = starName(game.night.target.id) + t("litSuffix");
  else if (ph === "complete") obj = t("allLit");
  $("objectiveText").textContent = obj;
  const sc = $("seedChip");
  if (game.night && (ph === "night")) {
    sc.style.display = "block";
    $("seedVal").textContent = game.night.seedsGot + " / 3";
  } else sc.style.display = "none";
  $("coinVal").textContent = coinBalance();
  $("simpleChip").style.display = isFlat() ? "block" : "none";
}

/* ================= Phase wiring ================= */
function beginNight() {
  const now = new Date();
  const n = startNight(game, now, observer);
  closePanels();
  $("titlePanel").classList.remove("open");
  app.classList.add("playing");
  if (!n) { game.phase = "complete"; refreshObjective(); openPanel("chartPanel"); renderChart(); return; }
  refreshObjective();
}
function near(x, y, r) {
  return Math.hypot(game.player.x - x, game.player.y - y) <= (r || 1.15);
}
function doExamine() {
  const ph = game.phase;
  if (ph === "evening") {
    if (near(WORLD.npcSpot[0] + 0.5, WORLD.npcSpot[1] + 0.5, 1.5)) {
      const req = game.night.request;
      $("dialogFrom").textContent = requesterName(req.by);
      const wide = (lang === "ja" || lang === "zh" || lang === "zht");
      $("dialogText").textContent = (req.text[lang] || req.text.en)
        .replace("{star}", starName(game.night.target.id)) +
        (wide ? "（" + conName(game.night.target.con) + "）" : " (" + conName(game.night.target.con) + ")");
      openPanel("dialogPanel");
    }
    return;
  }
  if (ph === "night") {
    const k = game.night.kagekui;
    for (const sd of game.night.seeds) {
      if (!sd.got && near(sd.x, sd.y, 1.05)) {
        if (!k.gone && Math.hypot(sd.x - k.x, sd.y - k.y) < 0.6) { toast(t("kageHint")); return; }
        collectSeed(game, sd);
        toast(t("seedGot") + " " + game.night.seedsGot + " / 3");
        refreshObjective();
        return;
      }
    }
    if (game.night.seedsGot >= 3 && near(WORLD.scopeSpot[0] + 0.5, WORLD.scopeSpot[1] + 0.5, 1.4)) {
      game.phase = "scope";
      syncScopeUI();
      openPanel("scopePanel");
      refreshObjective();
    }
    return;
  }
}
$("btnAccept").addEventListener("click", () => {
  closePanels();
  game.phase = "night";
  refreshObjective();
});
$("btnScopeClose").addEventListener("click", () => { closePanels(); game.phase = "night"; refreshObjective(); });

/* scope UI */
function syncScopeUI() {
  const sc = game.night.scope;
  $("azSlider").value = sc.az; $("altSlider").value = sc.alt;
  updateScopeReadout();
}
function updateScopeReadout() {
  const sc = game.night.scope;
  $("azVal").textContent = Math.round(sc.az) + "°";
  $("altVal").textContent = Math.round(sc.alt) + "°";
  const close = scopeCloseness(game.night, sc.az, sc.alt);
  $("meterBar").style.width = Math.round(close * 100) + "%";
  $("meterVal").textContent = Math.round(close * 100) + "%";
  $("scopeHint").textContent = t("todaysStar") + "：" + starName(game.night.target.id) +
    "（" + conName(game.night.target.con) + "）";
  $("btnLight").disabled = !canLight(game.night, sc.az, sc.alt);
}
for (const [id, key] of [["azSlider", "az"], ["altSlider", "alt"]]) {
  $(id).addEventListener("input", e => {
    if (!game.night) return;
    const v = parseFloat(e.target.value);
    game.night.scope.travel += Math.abs(v - game.night.scope[key]);
    game.night.scope[key] = v;
    updateScopeReadout();
  });
}
$("btnLight").addEventListener("click", () => {
  const sc = game.night.scope;
  if (!canLight(game.night, sc.az, sc.alt)) return;
  sc.lit = true; sc.litAt = simTime;
  closePanels();
  game.phase = "naming";   /* beam plays over the world, then the naming sheet opens */
  namingAt = simTime + 1.5;
  refreshObjective();
});

/* naming */
let namingAt = -1, selectedCandidate = "";
function openNaming() {
  const star = game.night.target;
  $("namingCatalog").textContent = starName(star.id);
  $("namingCon").textContent = conName(star.con);
  const cands = (NAME_CANDIDATES[star.id] && (NAME_CANDIDATES[star.id][lang] || NAME_CANDIDATES[star.id].en)) || [];
  const row = $("candRow");
  row.innerHTML = ""; selectedCandidate = "";
  $("nameInput").value = "";
  $("btnNameConfirm").disabled = true;
  for (const c of cands) {
    const b = document.createElement("button");
    b.className = "cand"; b.textContent = c;
    b.addEventListener("click", () => {
      selectedCandidate = (selectedCandidate === c) ? "" : c;
      row.querySelectorAll(".cand").forEach(x => x.classList.toggle("sel", x.textContent === selectedCandidate));
      $("btnNameConfirm").disabled = !(selectedCandidate || $("nameInput").value.trim());
    });
    row.appendChild(b);
  }
  openPanel("namingPanel");
}
$("nameInput").addEventListener("input", e => {
  $("btnNameConfirm").disabled = !(selectedCandidate || e.target.value.trim());
});
$("btnNameConfirm").addEventListener("click", () => {
  const name = $("nameInput").value.trim() || selectedCandidate;
  if (!nameStar(game, name, new Date())) return;
  save.nights++;
  persistSave(save);
  const settled = settleNight(game);
  const bal = coinCredit(settled.coins);
  const scoreRes = recordScore(settled.score);
  $("resultStar").textContent = game.night.named;
  $("resultLit").textContent = starName(game.night.target.id) + t("litSuffix") + " — " + conName(game.night.target.con);
  $("resCoins").textContent = "+" + settled.coins;
  $("resBalance").textContent = bal;
  $("resScore").textContent = settled.score + " / 30";
  $("resScoreNote").textContent = scoreRes.recorded ? t("scoreNew") : t("scoreKept");
  $("resProgress").textContent = Object.keys(save.chart).length + " / 12";
  game.phase = "morning";
  openPanel("resultPanel");
  refreshObjective();
});
$("btnNextNight").addEventListener("click", () => { closePanels(); beginNight(); });

/* chart */
function renderChart() {
  const list = $("chartList");
  list.innerHTML = "";
  const ids = Object.keys(save.chart);
  $("chartProgress").textContent = ids.length + " / 12";
  if (!ids.length) {
    const p = document.createElement("p"); p.textContent = t("chartEmpty"); list.appendChild(p);
    return;
  }
  for (const s of STARS) {
    const e = save.chart[s.id];
    if (!e) continue;
    const d = document.createElement("div"); d.className = "chartItem";
    const nm = document.createElement("div"); nm.className = "nm"; nm.textContent = e.name;
    const meta = document.createElement("div"); meta.className = "meta";
    meta.textContent = starName(s.id) + "（" + conName(s.con) + "） · " + t("litOn") + " " + e.date +
      (e.by ? " · " + requesterName(e.by) : "");
    d.appendChild(nm); d.appendChild(meta); list.appendChild(d);
  }
}
$("btnChart").addEventListener("click", () => { renderChart(); openPanel("chartPanel"); });
$("btnChartClose").addEventListener("click", closePanels);

/* menu / rules / title */
const langSel = $("langSel");
for (const L of LANGS) {
  const o = document.createElement("option");
  o.value = L; o.textContent = { ja: "日本語", en: "English", ko: "한국어", es: "Español", fr: "Français", zh: "简体中文", zht: "繁體中文", pt: "Português", de: "Deutsch", it: "Italiano" }[L];
  langSel.appendChild(o);
}
langSel.value = lang;
langSel.addEventListener("change", e => {
  lang = e.target.value; save.lang = lang; persistSave(save); applyI18n();
});
$("renderSel").value = rendererMode;
$("renderSel").addEventListener("change", e => {
  rendererMode = e.target.value; save.renderer = rendererMode; persistSave(save);
  app.classList.toggle("flat", isFlat());
  refreshObjective();
});
$("btnMenu").addEventListener("click", () => openPanel("menuPanel"));
$("btnMenuClose").addEventListener("click", closePanels);
$("btnRules1").addEventListener("click", () => openPanel("rulesPanel"));
$("btnRules2").addEventListener("click", () => openPanel("rulesPanel"));
$("btnRulesClose").addEventListener("click", () => {
  closePanels();
  if (game.phase === "title") $("titlePanel").classList.add("open");
});
$("btnStart").addEventListener("click", () => {
  if (save.nights === 0 && !Object.keys(save.chart).length) {
    openPanel("rulesPanel");
    game.phase = "evening-pending";
    $("btnRulesClose").onclick = () => {
      $("btnRulesClose").onclick = null;
      closePanels(); beginNight();
    };
    return;
  }
  beginNight();
});
$("veil").addEventListener("click", () => {
  if (game.phase === "scope") { game.phase = "night"; refreshObjective(); }
  closePanels();
});

/* ================= Fixed-timestep simulation ================= */
let simTime = 0;
const STEP = 1 / 60;
function step(dt) {
  simTime += dt;
  pollKeyboard();
  const modalOpen = document.querySelector(".panel.open") &&
    game.phase !== "title";
  const canMove = (game.phase === "evening" || game.phase === "night") && !document.querySelector(".panel.open");
  const pl = game.player;
  pl.moving = false;
  if (canMove) {
    let mx = input.moveX, my = input.moveY;
    const len = Math.hypot(mx, my);
    if (len > 0.12) {
      if (len > 1) { mx /= len; my /= len; }
      const spd = 3.4;
      const nx = pl.x + mx * spd * dt;
      const ny = pl.y + my * spd * dt;
      if (!worldBlocked(nx, pl.y)) pl.x = nx;
      if (!worldBlocked(pl.x, ny)) pl.y = ny;
      pl.moving = true;
      pl.animT += dt;
      if (Math.abs(mx) > Math.abs(my)) { pl.dir = "side"; pl.flip = mx < 0; }
      else { pl.dir = my < 0 ? "up" : "down"; pl.flip = false; }
    }
    if (input.examinePressed) doExamine();
    /* shadow-eater: hold the lantern toward it, up close */
    if (game.phase === "night" && input.lanternHeld && game.night) {
      const k = game.night.kagekui;
      if (!k.gone && Math.hypot(pl.x - k.x, pl.y - k.y) < 1.7) {
        if (dispelTick(game, dt)) { toast(t("kageGone")); }
      }
    }
  }
  input.examinePressed = false;
  if (game.phase === "scope" && game.night) game.night.scope.time += dt;
  if (game.phase === "naming" && namingAt > 0 && simTime >= namingAt) {
    namingAt = -1;
    openNaming();
  }
}

/* ================= Render loop ================= */
let lastMs = performance.now(), acc = 0, frameTimes = [], slowWindows = 0;
function frame(nowMs) {
  requestAnimationFrame(frame);
  let dtMs = nowMs - lastMs; lastMs = nowMs;
  if (dtMs > 250) dtMs = 250;
  acc += dtMs / 1000;
  while (acc >= STEP) { step(STEP); acc -= STEP; }
  /* perf guard: only a SUSTAINED majority of slow frames (not isolated
     spikes from screenshots or tab switches) drops to the flat fallback */
  frameTimes.push(dtMs);
  if (frameTimes.length >= 120) {
    const slowRatio = frameTimes.filter(d => d > 50).length / frameTimes.length;
    if (rendererMode === "auto" && !flatByPerf && slowRatio > 0.6) {
      slowWindows++;
      if (slowWindows >= 2) {
        flatByPerf = true;
        app.classList.add("flat");
        refreshObjective();
      }
    } else slowWindows = 0;
    frameTimes = [];
  }
  const vW = VW / ZOOM, vH = VH / ZOOM;
  const view = {
    W: vW, H: vH, now: new Date(), time: simTime, observer,
    phaseName: game.phase === "evening-pending" ? "evening" : game.phase,
    labels: { nameless: t("nameless") },
    camX: 0, camY: 0, baseY: 0,
  };
  /* camera: follow the player, clamped to the world */
  const visTilesX = vW / TILE;
  view.camX = Math.max(visTilesX / 2 - 1, Math.min(WORLD.w - visTilesX / 2 + 1, game.player.x));
  view.camY = Math.max(7.5, Math.min(16.5, game.player.y + 0.8));
  view.baseY = vH * 0.52;
  const R = activeRenderer();
  const sg = scene.getContext("2d");
  sg.setTransform(DPR, 0, 0, DPR, 0, 0);
  sg.clearRect(0, 0, vW, vH);
  R.draw(sg, game, view);
  for (const c of [cvSharp, cvBlur]) {
    const g2 = c.getContext("2d");
    g2.setTransform(1, 0, 0, 1, 0, 0);
    g2.clearRect(0, 0, c.width, c.height);
    g2.drawImage(scene, 0, 0, c.width, c.height);
  }
  if (!isFlat()) {
    const gg = cvGlow.getContext("2d");
    gg.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, 0, 0);
    gg.clearRect(0, 0, vW, vH);
    R.drawGlow(gg, game, view);
  }
}
$("titlePanel").classList.add("open");
applyI18n();
refreshObjective();
requestAnimationFrame(frame);

/* Probe hooks (same disclosed convention as ARCADE suites). */
window.__astra = {
  game, save, STARS, WORLD,
  startNight: beginNight,
  setLang(l) { lang = l; applyI18n(); },
  warp(x, y) { game.player.x = x; game.player.y = y; },
  examine: doExamine,
  accept() { if (game.phase === "evening") { game.phase = "night"; refreshObjective(); } },
  collectAll() {
    if (!game.night) return;
    game.night.kagekui.gone = true;
    for (const sd of game.night.seeds) if (!sd.got) collectSeed(game, sd);
    refreshObjective();
  },
  openScope() {
    /* mirrors the real Examine path at the telescope */
    if (game.phase === "night" && game.night && game.night.seedsGot >= 3) {
      game.phase = "scope"; syncScopeUI(); openPanel("scopePanel"); refreshObjective();
    }
  },
  setScope(az, alt) {
    if (!game.night) return;
    game.night.scope.az = az; game.night.scope.alt = alt; updateScopeReadout();
  },
  light() { $("btnLight").click(); },
  name(n) {
    if (game.phase !== "naming") return false;
    $("nameInput").value = n;
    $("btnNameConfirm").disabled = false;
    $("btnNameConfirm").click();
    return true;
  },
  state() {
    return {
      phase: game.phase, seedsGot: game.night ? game.night.seedsGot : null,
      target: game.night ? game.night.target.id : null,
      targetPos: game.night ? game.night.targetPos : null,
      chart: Object.keys(save.chart).length, coins: coinBalance(),
      flat: isFlat(),
    };
  },
};
