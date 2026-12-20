/* kouka-layer.js — §74 校歌アレンジ採用レイヤー
 *
 * Adds the 10 school-song arrangement tracks (5 styles x instrumental /
 * vocal) to the game as an independent audio layer. The game bundle is
 * NOT modified: this script only observes visible DOM state (screen
 * text / data attributes) and plays arrangement audio through its own
 * single <audio> element, so at most one arrangement ever sounds.
 *
 * Canonical BGM stays untouched: normal play = Kimigayo, BIG = the
 * original school song (both synthesized by the game itself). The
 * arrangements live only where the canonical BGM is absent (shop /
 * pusher / pachinko) or in the determination window before a
 * bonus starts (FesRush -> "BONUS 中"), and fade out the moment the
 * bonus begins. Slot normal screens and the classic (Juggler) machines
 * stay arrangement-free by design.
 *
 * No game state, save data or engine value is read or written.
 *
 * §76: the hall (台選び) is a silent scene by the player's direct
 * instruction — no arrangement loop, one-shot or manual track sounds
 * there. evaluate() stops everything on hall entry and startTrack()
 * refuses to start while the hall is the visible scene.
 */
(function () {
  "use strict";

  var BASE = "./assets/kouka/";
  var TRACKS = {
    "citypop-inst":    { file: "citypop-inst.mp3",    kind: "loop", vol: 0.32, label: "citypop" },
    "lofi-inst":       { file: "lofi-inst.mp3",       kind: "loop", vol: 0.30, label: "lo-fi" },
    "poprock-inst":    { file: "poprock-inst.mp3",    kind: "loop", vol: 0.30, label: "poprock" },
    "edm-inst":        { file: "edm-inst.mp3",        kind: "loop", vol: 0.34, label: "EDM" },
    "cinematic-inst":  { file: "cinematic-inst.mp3",  kind: "loop", vol: 0.40, label: "cinematic" },
    "edm-vocal":       { file: "edm-vocal.mp3",       kind: "shot", vol: 0.55, label: "EDM 歌" },
    "poprock-vocal":   { file: "poprock-vocal.mp3",   kind: "shot", vol: 0.55, label: "poprock 歌" },
    "citypop-vocal":   { file: "citypop-vocal.mp3",   kind: "shot", vol: 0.50, label: "citypop 歌" },
    "cinematic-vocal": { file: "cinematic-vocal.mp3", kind: "shot", vol: 0.60, label: "cinematic 歌" },
    "lofi-vocal":      { file: "lofi-vocal.mp3",      kind: "shot", vol: 0.50, label: "lo-fi 歌" }
  };
  var ORDER = ["citypop-inst", "citypop-vocal", "edm-inst", "edm-vocal",
               "lofi-inst", "lofi-vocal", "poprock-inst", "poprock-vocal",
               "cinematic-inst", "cinematic-vocal"];
  var SHORT = { "citypop-inst": "CP", "citypop-vocal": "CP歌", "edm-inst": "EDM",
                "edm-vocal": "EDM歌", "lofi-inst": "LoFi", "lofi-vocal": "LoFi歌",
                "poprock-inst": "Rock", "poprock-vocal": "Rock歌",
                "cinematic-inst": "Cine", "cinematic-vocal": "Cine歌" };

  var au = null;               // the one and only arrangement <audio>
  var cur = null;              // { id, mode: "loop"|"shot"|"manual" }
  var fadeTimer = null;
  var fadeGen = 0;             // generation counter: newer fades invalidate older callbacks
  var switching = null;        // "id|mode" of an in-progress track switch
  var unlocked = false;
  var suspended = false;       // game sound toggle is OFF
  var manualId = null;         // filming-panel manual choice (wins over scenes)
  var manualFromPanel = false; // manual choice came from a filming panel (vs ?kouka= / API)
  var shotScene = null;        // scene where the playing one-shot started
  var lastScene = null;
  var jpPrev = null;           // previous pusher JP pool value
  var jpWinPrev = false;       // previous pusher data-jp-win flag
  var latch = {};              // event name -> timestamp of last firing

  function now() { return Date.now(); }
  function latched(name, ms) {
    var t = latch[name] || 0;
    if (now() - t < ms) return true;
    latch[name] = now();
    return false;
  }

  function ensureAudio() {
    if (au) return au;
    au = new Audio();
    au.preload = "auto";
    au.style.display = "none";
    au.setAttribute("data-kouka-audio", "1");
    if (document.body) document.body.appendChild(au);
    au.addEventListener("ended", function () {
      if (cur && cur.mode === "shot") { cur = null; shotScene = null; evaluate(true); }
    });
    return au;
  }

  function fadeTo(target, ms, done) {
    ensureAudio();
    var gen = ++fadeGen;
    if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    var stepMs = 40;
    var steps = Math.max(1, Math.round(ms / stepMs));
    var from = au.volume;
    var i = 0;
    fadeTimer = setInterval(function () {
      if (gen !== fadeGen) { clearInterval(fadeTimer); fadeTimer = null; return; }
      i++;
      var v = from + (target - from) * (i / steps);
      try { au.volume = Math.min(1, Math.max(0, v)); } catch (e) { /* noop */ }
      if (i >= steps) {
        clearInterval(fadeTimer); fadeTimer = null;
        if (done) done();
      }
    }, stepMs);
  }

  function startTrack(id, mode) {
    var tr = TRACKS[id];
    if (!tr) return;
    // §76: never start while the hall is the visible scene.
    try { if (readState().scene === "hall") return; } catch (e) { /* noop */ }
    ensureAudio();
    if (mode === "shot") {
      // Remember where this one-shot belongs: leaving that scene stops it.
      try { shotScene = readState().scene; } catch (e) { shotScene = null; }
    }
    var key = id + "|" + mode;
    if (switching === key) return;               // switch already in flight
    if (cur && cur.id === id && cur.mode === mode && !au.paused) {
      fadeTo(tr.vol, 300);                       // already playing: re-assert volume
      return;
    }
    var begin = function () {
      switching = null;
      au.src = BASE + tr.file;
      au.loop = (mode !== "shot");
      au.volume = 0;
      cur = { id: id, mode: mode };
      var p = au.play();
      if (p && p.catch) p.catch(function () { /* autoplay gate: retried on next gesture */ });
      fadeTo(tr.vol, mode === "shot" ? 300 : 900);
    };
    if (cur && !au.paused) {
      switching = key;
      fadeTo(0, cur.mode === "shot" ? 200 : 500, function () { au.pause(); begin(); });
    } else {
      begin();
    }
  }

  function stopAll(fadeMs) {
    switching = null;
    shotScene = null;
    if (!au || !cur) { cur = null; return; }
    var a = au;
    cur = null;
    fadeTo(0, fadeMs || 500, function () { a.pause(); });
  }

  /* ---------- scene / state detection (visible DOM only) ---------- */

  function readState() {
    // innerText (visible text only): inactive tab panels stay mounted
    // inside display:none containers, so textContent would false-fire.
    var text = "";
    try { text = document.body ? (document.body.innerText || "") : ""; } catch (e) { text = ""; }
    var st = { text: text, scene: "other", pachi: null, chain: 0, bonusActive: false };

    if (text.indexOf("ホール — 台選び") >= 0) {
      st.scene = "hall";
    } else if (text.indexOf("若桜") >= 0 && (text.indexOf("特図") >= 0 || text.indexOf("貸玉") >= 0)) {
      // pachinko family (8301 light-middle / 8311 hanemono / filming 8321)
      var hane = text.indexOf("羽根が開く") >= 0 || /大当たり中 — 第\d+ラウンド/.test(text) ||
                 text.indexOf("羽根開放") >= 0;
      st.scene = hane ? "hane" : "pachi";
      if (/ラウンド \d+ \/ \d+/.test(text) || text.indexOf("大当たり中 — 第") >= 0) st.pachi = "jackpot";
      else if (text.indexOf("ST中 合計") >= 0) st.pachi = "st";
      // Structural override (language-independent): the win displays
      // carry the phase in data attributes.
      var winEl = document.querySelector('[data-testid="pachi-win-display"], [data-testid="hana-win-display"]');
      if (winEl) {
        if (winEl.hasAttribute("data-jp-round")) st.pachi = "jackpot";
        else if (winEl.hasAttribute("data-st-total")) st.pachi = "st";
      }
    } else if (/ジャグラー/.test(text)) {
      st.scene = "classic";
    } else if (text.indexOf("豊山売店") >= 0) {
      st.scene = "shop";
    } else if (text.indexOf("メダルプッシャー") >= 0) {
      st.scene = "pusher";
    } else if (text.indexOf("強く 正しく 大らかに") >= 0 && text.indexOf("CREDIT") >= 0) {
      st.scene = "slot";
    }

    var m = text.match(/現在連\s*(\d+)/);
    if (m) st.chain = parseInt(m[1], 10) || 0;
    st.bonusActive = /BONUS 中 — 残り/.test(text);
    st.soundOff = text.indexOf("サウンド OFF") >= 0;
    return st;
  }

  function desiredLoop(st) {
    switch (st.scene) {
      case "hall":   return null; // §76: hall is silent
      case "shop":   return "lofi-inst";
      case "pusher": return "poprock-inst";
      case "pachi":
        if (st.pachi === "jackpot") return "cinematic-inst";
        if (st.pachi === "st") return "edm-inst";
        return null;
      case "hane":
        if (st.pachi === "jackpot") return "cinematic-inst";
        return null;
      default: return null;
    }
  }

  /* ---------- main evaluation (polled) ---------- */

  function evaluate(immediate) {
    if (!unlocked || suspended) return;
    var st = readState();

    // §76: the hall is silent — stop everything, accept nothing.
    if (st.scene === "hall") {
      if (cur) stopAll(150);
      manualId = null;
      manualFromPanel = false;
      shotScene = null;
      lastScene = st.scene;
      return;
    }

    // --- one-shot events (edge triggered) ---
    // Slot FesRush BIG / REG (determination window; canonical kouka
    // takes over at BONUS start, where we fade out below).
    if (st.scene === "slot" && !st.bonusActive) {
      if (/祭りだ!!|全員、騒げ!!!/.test(st.text) && !latched("fesBig", 20000)) {
        startTrack(st.chain >= 3 ? "poprock-vocal" : "edm-vocal", "shot");
        return;
      }
      if (/売店、総出!!/.test(st.text) && !latched("fesReg", 20000)) {
        startTrack("citypop-vocal", "shot");
        return;
      }
    }
    // Pachinko FesRush: jackpot latch (the loop logic keys off the
    // round display too; the screams mark the confirmation moment).
    if ((st.scene === "pachi" && /若桜、咲く!!|満開!!!/.test(st.text)) ||
        (st.scene === "hane" && /羽根、祭り!!/.test(st.text))) {
      if (!latched("fesPachi", 15000)) { /* state machine below picks it up */ }
    }
    // Shop prestige toast.
    if (/代替わり! 桜/.test(st.text) && !latched("prestige", 30000)) {
      startTrack("lofi-vocal", "shot");
      return;
    }
    // Pusher jackpot: the panel exposes data-jp-win while a JP win is
    // celebrated (rising edge = the win moment). Fallback: the pool
    // resets to the seed on a win, which shows up as a sharp drop.
    var panel = document.querySelector('[data-testid="pusher-panel"]');
    var jpWinNow = !!(panel && panel.getAttribute("data-jp-win") === "1");
    if (jpWinNow && !jpWinPrev && st.scene === "pusher" && !latched("jpWin", 30000)) {
      jpWinPrev = jpWinNow;
      startTrack("cinematic-vocal", "shot");
      return;
    }
    jpWinPrev = jpWinNow;
    var poolEl = document.querySelector("[data-jp-pool]");
    if (poolEl) {
      var v = parseInt(poolEl.getAttribute("data-jp-pool") || "", 10);
      if (!isNaN(v)) {
        if (jpPrev !== null && st.scene === "pusher" && v <= jpPrev - 50 && !latched("jpWin", 30000)) {
          startTrack("cinematic-vocal", "shot");
          jpPrev = v;
          return;
        }
        jpPrev = v;
      }
    } else {
      jpPrev = null;
    }

    // --- bonus start: hand the stage back to the canonical songs ---
    if (st.scene === "slot" && st.bonusActive && cur && cur.mode === "shot") {
      stopAll(700);
      return;
    }

    // --- manual (filming panel) wins over scene loops ---
    if (manualId) {
      // A panel-chosen track belongs to the filming machine: once both
      // filming panels are gone from the DOM, the player has left the
      // machine screens, so the track stops instead of following them.
      var panelGone = manualFromPanel &&
        !document.querySelector('[data-testid="filming-triggers"], [data-testid="filming-triggers-pachi"]');
      if (panelGone) {
        manualId = null;
        manualFromPanel = false;
        stopAll(400);
      } else {
        if (!cur || cur.id !== manualId) startTrack(manualId, "manual");
        return;
      }
    }
    if (cur && cur.mode === "manual") { stopAll(400); }

    // --- one-shot still playing: loops wait (same scene only) ---
    if (cur && cur.mode === "shot") {
      // Leaving the scene the one-shot started in stops it; the new
      // scene's own loop logic below then takes over.
      if (!shotScene || st.scene === shotScene) return;
      stopAll(400);
    }

    // --- scene loops ---
    var want = desiredLoop(st);
    if (want) {
      if (!cur || cur.id !== want || cur.mode !== "loop") startTrack(want, "loop");
    } else if (cur && cur.mode === "loop") {
      stopAll(600);
    }
    lastScene = st.scene;
  }

  /* ---------- filming trigger panels (8251 / 8321) ---------- */

  var BTN_INST = "h-6 rounded bg-[#2a1a3a] px-1.5 font-gothic text-[10px] font-black text-[#d9b3ff] ring-1 ring-[#aa6bff]/50";
  var BTN_VOCAL = "h-6 rounded bg-[#4a2a08] px-1.5 font-gothic text-[10px] font-black text-[#ffd977] ring-1 ring-[#ffd23e]/50";
  var BTN_STOP = "h-6 rounded bg-[#3a1113] px-1.5 font-gothic text-[10px] font-black text-[#ff9d9d] ring-1 ring-[#ff5d5d]/50";

  function makeRow() {
    var row = document.createElement("div");
    row.className = "flex flex-wrap items-center gap-1";
    row.setAttribute("data-kouka-row", "1");
    var lab = document.createElement("span");
    lab.className = "w-8 text-[9px] font-black text-[#c9a893]";
    lab.textContent = "校歌";
    row.appendChild(lab);
    ORDER.forEach(function (id) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = TRACKS[id].kind === "shot" ? BTN_VOCAL : BTN_INST;
      b.textContent = SHORT[id];
      b.setAttribute("aria-label", "校歌アレンジ " + TRACKS[id].label + " を再生");
      b.addEventListener("click", function () {
        unlock();
        manualId = id;
        manualFromPanel = true;
        startTrack(id, "manual");
      });
      row.appendChild(b);
    });
    var stop = document.createElement("button");
    stop.type = "button";
    stop.className = BTN_STOP;
    stop.textContent = "■";
    stop.setAttribute("aria-label", "校歌アレンジを停止");
    stop.addEventListener("click", function () {
      manualId = null;
      manualFromPanel = false;
      stopAll(300);
    });
    row.appendChild(stop);
    return row;
  }

  function injectPanels() {
    // 8251 (slot filming): append the kouka row to the scrollable
    // trigger list inside [data-testid="filming-triggers"].
    var panel = document.querySelector('[data-testid="filming-triggers"]');
    if (panel && !panel.querySelector("[data-kouka-row]")) {
      var list = null;
      var divs = panel.querySelectorAll("div");
      for (var i = 0; i < divs.length; i++) {
        if ((divs[i].className || "").indexOf("overflow-y-auto") >= 0) { list = divs[i]; break; }
      }
      if (list) list.appendChild(makeRow());
    }
    // 8321 (pachinko filming): the always-visible trigger bar; the row
    // wraps onto its own full-width line inside the same bar.
    var bar = document.querySelector('[data-testid="filming-triggers-pachi"]');
    if (bar && !bar.querySelector("[data-kouka-row]")) {
      var row2 = makeRow();
      row2.className += " w-full";
      bar.appendChild(row2);
    }
  }

  /* ---------- lifecycle ---------- */

  function unlock() {
    if (!unlocked) {
      unlocked = true;
      ensureAudio();
      evaluate(true);
    }
  }

  function poll() {
    // Respect the game's own sound toggle.
    var st = null;
    try { st = readState(); } catch (e) { st = null; }
    if (st) {
      if (st.soundOff && !suspended) { suspended = true; stopAll(300); }
      else if (!st.soundOff && suspended) { suspended = false; }
    }
    injectPanels();
    if (!suspended) evaluate(false);
  }

  function boot() {
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    // URL trigger (?kouka=<id>|stop), same style as ?fxv= / ?ve= / ?mv=.
    try {
      var q = new URLSearchParams(window.location.search).get("kouka");
      if (q && TRACKS[q]) {
        var fire = function () {
          manualId = q;
          unlock();
          startTrack(q, "manual");
          window.removeEventListener("pointerdown", fire, true);
        };
        window.addEventListener("pointerdown", fire, true);
        // Headless / already-gestured contexts: also try directly.
        setTimeout(function () { if (!cur) { manualId = q; unlock(); startTrack(q, "manual"); } }, 1500);
      }
    } catch (e) { /* noop */ }
    setInterval(poll, 300);
    poll();
  }

  // Exposed for verification tooling (and curious players).
  window.KoukaLayer = {
    play: function (id) { unlock(); manualId = id; manualFromPanel = false; startTrack(id, "manual"); },
    stop: function () { manualId = null; manualFromPanel = false; stopAll(200); },
    state: function () {
      return { current: cur, manualId: manualId, unlocked: unlocked, suspended: suspended };
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
