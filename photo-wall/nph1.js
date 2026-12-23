/* PHOTOS adoption round 2 (2026-12-22, lane 2C) — NPH-1: Ring, partial borrow only.
   Two small things borrowed from Ring's page furniture; the published
   lane-e redesign (door / developing wall / walk) is not touched.
     (1) Title fit guard: textual project/section titles are measured, and
         only if one would break past a single line at the current width is
         its font size eased down until it holds one full-width line
         (Ring's "the title takes the whole line" habit). SVG title art
         (.ttl-art) is settled design and is never touched. If nothing
         overflows, nothing changes.
     (2) A footer gadget in normal flow (never fixed, so overlap is
         impossible): the studio's live local clock + the visitor's cursor
         coordinates — Ring's "studio air" strip.
   Language follows localStorage "studio-lang" like the rest of the page. */
(function () {
  "use strict";
  if (/[?&]step=1/.test(location.search)) return;
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  function lang() { try { var v = localStorage.getItem("studio-lang"); if (v && LANGS.indexOf(v) >= 0) return v; } catch (e) {} return "ja"; }

  var css = [
    ".nph1-air{border-top:1px solid rgba(77,43,33,.25);margin:34px auto 0;max-width:1060px;padding:14px 22px 20px;display:flex;gap:26px;flex-wrap:wrap;align-items:baseline;font-variant-numeric:tabular-nums;color:var(--ink,#2A1D17)}",
    ".nph1-air .lab{font-size:10px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:var(--ink-soft,#6B584C)}",
    ".nph1-air .val{font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:16px;margin-left:8px}",
    ".nph1-air .brand{margin-left:auto;font-size:10px;letter-spacing:.3em;color:var(--ink-soft,#6B584C)}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- (1) one-line title fit guard ---------- */
  var SEL = ".coach-title, .coach-fin-title, .px-wfinal h3";
  function fitOne(el) {
    if (!el || el.querySelector("svg")) return;
    if (!el.dataset.nph1Base) el.dataset.nph1Base = parseFloat(getComputedStyle(el).fontSize) || 16;
    var base = parseFloat(el.dataset.nph1Base);
    el.style.fontSize = base + "px";
    var prevWs = el.style.whiteSpace; el.style.whiteSpace = "nowrap";
    var avail = el.parentElement ? el.parentElement.clientWidth : el.clientWidth;
    var need = el.scrollWidth;
    el.style.whiteSpace = prevWs;
    if (avail > 0 && need > avail) {
      var s = Math.max(0.58, avail / need);
      el.style.fontSize = (base * s).toFixed(1) + "px";
      el.style.whiteSpace = "nowrap";
    } else {
      el.style.whiteSpace = "";
    }
  }
  function fitAll() { document.querySelectorAll(SEL).forEach(fitOne); }
  var fitTimer = null;
  function fitSoon() { clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 120); }
  window.addEventListener("resize", fitSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);

  /* ---------- (2) footer gadget: live clock + cursor coordinates ---------- */
  var LAB = {
    time: { ja: "現地時刻", en: "LOCAL TIME", ko: "현지 시각", es: "HORA LOCAL", fr: "HEURE LOCALE", zh: "本地时间", zht: "本地時間", pt: "HORA LOCAL", de: "ORTSZEIT", it: "ORA LOCALE" },
    cur: { ja: "カーソル", en: "CURSOR", ko: "커서", es: "CURSOR", fr: "CURSEUR", zh: "光标", zht: "游標", pt: "CURSOR", de: "CURSOR", it: "CURSORE" }
  };
  var air = document.createElement("div"); air.className = "nph1-air"; air.setAttribute("aria-hidden", "true");
  air.innerHTML = '<span><span class="lab" data-k="time"></span><span class="val" id="nph1Clock">--:--:--</span></span>' +
    '<span><span class="lab" data-k="cur"></span><span class="val" id="nph1Cur">— , —</span></span>' +
    '<span class="brand">STUDIO AIR</span>';
  function placeAir() {
    var fin = document.getElementById("finale");
    if (fin && fin.parentNode) fin.parentNode.insertBefore(air, fin);
    else document.body.appendChild(air);
  }
  function labels() { var l = lang(); air.querySelectorAll(".lab").forEach(function (s) { s.textContent = (LAB[s.dataset.k] || {})[l] || LAB[s.dataset.k].en; }); }
  function tick() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    var c = document.getElementById("nph1Clock");
    if (c) c.textContent = p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
  }
  var raf = 0;
  document.addEventListener("pointermove", function (e) {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0; var c = document.getElementById("nph1Cur");
      if (c) c.textContent = e.clientX + " , " + e.clientY;
    });
  }, { passive: true });

  function boot() { placeAir(); labels(); tick(); setInterval(tick, 1000); fitSoon(); setInterval(function () { labels(); fitSoon(); }, 2500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
