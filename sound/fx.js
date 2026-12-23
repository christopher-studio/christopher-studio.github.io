/* SOUND adoption FX layer (2026-12-22, lane B-1) — S-1/S-3/S-4/S-5 + S-2 launcher.
   Additive only: enhances rendered DOM via observers; never rewrites app.js data or layout.
   S-2's WebGL2 code lives in fx-reveal.js and is loaded ONLY when reveal mode is first opened. */
(function () {
  "use strict";
  var FX_T = {
    revealOpen: { ja: "顕像モード（ディザ）", en: "Reveal mode (dither)", ko: "현상 모드 (디더)", es: "Modo revelado (trama)", fr: "Mode révélation (tramage)", zh: "显像模式（抖动）", zht: "顯像模式（抖動）", pt: "Modo revelação (dither)", de: "Enthüllungsmodus (Dither)", it: "Modalità rivelazione (dithering)" },
    revealClose: { ja: "顕像モードを閉じる", en: "Close reveal mode", ko: "현상 모드 닫기", es: "Cerrar modo revelado", fr: "Fermer le mode révélation", zh: "关闭显像模式", zht: "關閉顯像模式", pt: "Fechar modo revelação", de: "Enthüllungsmodus schließen", it: "Chiudi modalità rivelazione" },
    revealHint: { ja: "ジャケットがディザ印刷で並びます。なぞった所だけ実物が現れ、離すと編み戻ります。", en: "Jackets stand in dither print. Trace over them and the real cover appears; let go and it knits back.", ko: "재킷이 디더 인쇄로 서 있습니다. 문지른 곳만 실물이 나타나고, 떼면 다시 짜여 돌아갑니다.", es: "Las portadas están en trama. Al pasar el dedo aparece la portada real; al soltar, se vuelve a tejer.", fr: "Les pochettes sont en tramage. En les effleurant, la vraie pochette apparaît ; en relâchant, elle se retrame.", zh: "封面以抖动印刷排列。划过之处真实封面浮现，松开后重新编回。", zht: "封面以抖動印刷排列。劃過之處真實封面浮現，鬆開後重新編回。", pt: "As capas estão em dither. Ao passar o dedo, a capa real aparece; ao soltar, volta a tecer-se.", de: "Cover stehen im Ditherdruck. Darüberstreichen lässt das echte Cover erscheinen; Loslassen webt es zurück.", it: "Le copertine sono in dithering. Passandoci sopra appare la copertina vera; lasciando, si ritesse." },
    revealStage: { ja: "なぞって顕像", en: "Trace to reveal", ko: "문질러 현상", es: "Pasa el dedo para revelar", fr: "Effleurez pour révéler", zh: "划过显像", zht: "劃過顯像", pt: "Passe para revelar", de: "Streichen zum Enthüllen", it: "Passa per rivelare" },
    revealFallback: { ja: "この環境では WebGL2 が使えないため、通常のジャケット表示に戻しました。", en: "WebGL2 is unavailable here, so the regular jacket wall is shown instead.", ko: "이 환경에서는 WebGL2를 쓸 수 없어 일반 재킷 표시로 돌아갔습니다.", es: "WebGL2 no está disponible aquí; se muestra la pared de portadas normal.", fr: "WebGL2 n'est pas disponible ici ; le mur de pochettes normal est affiché.", zh: "此环境无法使用 WebGL2，已恢复为通常的封面墙。", zht: "此環境無法使用 WebGL2，已恢復為通常的封面牆。", pt: "O WebGL2 não está disponível aqui; é mostrada a parede de capas normal.", de: "WebGL2 ist hier nicht verfügbar; die normale Coverwand wird gezeigt.", it: "WebGL2 non è disponibile qui; viene mostrata la normale parete di copertine." }
  };
  function lang() { try { return LANG; } catch (e) { return "ja"; } }
  function tx(k) { var d = FX_T[k]; return (d && (d[lang()] || d.en || d.ja)) || k; }
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LOCALES = { ja: "ja-JP", en: "en-US", ko: "ko-KR", es: "es-ES", fr: "fr-FR", zh: "zh-CN", zht: "zh-TW", pt: "pt-PT", de: "de-DE", it: "it-IT" };

  /* ---------- S-3 CountUp ---------- */
  function countUp(el, target) {
    if (el.dataset.fxCounted) return; el.dataset.fxCounted = "1";
    if (REDUCED || !("IntersectionObserver" in window)) { el.textContent = target.toLocaleString(LOCALES[lang()] || "en-US"); return; }
    var done = false;
    var io = new IntersectionObserver(function (es) {
      if (done || !es[0].isIntersecting) return; done = true; io.disconnect();
      var t0 = null, DUR = 950;
      function step(ts) {
        if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / DUR);
        var e = 1 - Math.pow(2, -10 * p); if (p === 1) e = 1;
        el.textContent = Math.round(target * e).toLocaleString(LOCALES[lang()] || "en-US");
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
  }
  function wrapCount(textNode, num) {
    var s = document.createElement("span"); s.className = "fx-count";
    var parts = textNode.nodeValue.split(String(num));
    if (parts.length < 2) return null;
    s.textContent = "0"; textNode.nodeValue = parts[0];
    var rest = document.createTextNode(parts.slice(1).join(String(num)));
    textNode.parentNode.insertBefore(s, textNode.nextSibling);
    textNode.parentNode.insertBefore(rest, s.nextSibling);
    return s;
  }
  function enhanceCounts(root) {
    root.querySelectorAll("#stats .stat b, .stat b").forEach(function (b) {
      var v = parseInt(b.textContent.replace(/[^\d]/g, ""), 10);
      if (!isNaN(v) && !b.dataset.fxCounted) countUp(b, v);
    });
    /* ranges rows: the semitone figure inside .rs ("… · 47 semitones") */
    root.querySelectorAll(".rrow .rs").forEach(function (rs) {
      if (rs.querySelector(".fx-count")) return;
      var tn = null, m = null;
      for (var i = 0; i < rs.childNodes.length; i++) {
        if (rs.childNodes[i].nodeType === 3) { var mm = rs.childNodes[i].nodeValue.match(/·\s*(\d+)/); if (mm) { tn = rs.childNodes[i]; m = mm; break; } }
      }
      if (tn && m) { var sp = wrapCount(tn, m[1]); if (sp) countUp(sp, parseInt(m[1], 10)); }
    });
    /* songs tab: leading inventory count in the section sub-line */
    root.querySelectorAll("#main .secsub").forEach(function (p) {
      if (p.querySelector(".fx-count")) return;
      var tn = p.firstChild;
      if (tn && tn.nodeType === 3) { var mm = tn.nodeValue.match(/^\s*(\d+)\s/); if (mm) { var sp = wrapCount(tn, mm[1]); if (sp) countUp(sp, parseInt(mm[1], 10)); } }
    });
  }

  /* ---------- S-1 Animated Beam ---------- */
  function enhanceBeams(root) {
    root.querySelectorAll(".lin .faces").forEach(function (f) {
      if (f.querySelector(".fx-beam")) return;
      var beam = document.createElement("span"); beam.className = "fx-beam"; beam.setAttribute("aria-hidden", "true");
      f.insertBefore(beam, f.firstChild);
      var lin = f.closest(".lin");
      if (lin && !lin.dataset.fxBeamBound) {
        lin.dataset.fxBeamBound = "1";
        lin.addEventListener("pointerenter", function () { lin.classList.add("fx-lit"); });
        lin.addEventListener("pointerleave", function () { lin.classList.remove("fx-lit"); });
      }
    });
  }

  /* ---------- S-2 launcher (lazy) ---------- */
  var revealLoaded = false, revealOn = false;
  function loadReveal(cb) {
    if (revealLoaded) return cb();
    var s = document.createElement("script"); s.src = "fx-reveal.js";
    s.onload = function () { revealLoaded = true; cb(); };
    s.onerror = function () { cb(new Error("load")); };
    document.body.appendChild(s);
  }
  function enhanceJackets(root) {
    var grid = root.querySelector ? root.querySelector(".jgrid") : null;
    if (!grid || grid.parentNode.querySelector(".fx-revealbar")) return;
    var bar = document.createElement("div"); bar.className = "fx-revealbar";
    var btn = document.createElement("button"); btn.className = "fx-reveal-btn"; btn.type = "button";
    btn.setAttribute("aria-pressed", "false"); btn.textContent = tx("revealOpen");
    var hint = document.createElement("span"); hint.className = "fx-reveal-hint"; hint.textContent = tx("revealHint");
    bar.appendChild(btn); bar.appendChild(hint);
    grid.parentNode.insertBefore(bar, grid);
    btn.addEventListener("click", function () {
      if (revealOn) {
        if (window.__fxRevealToggle) window.__fxRevealToggle(null);
        revealOn = false; btn.setAttribute("aria-pressed", "false"); btn.textContent = tx("revealOpen");
        grid.style.display = ""; return;
      }
      btn.textContent = tx("revealClose");
      loadReveal(function (err) {
        if (err || !window.__fxRevealToggle) { btn.textContent = tx("revealOpen"); return; }
        var ok = window.__fxRevealToggle(grid, { stage: tx("revealStage"), fallback: tx("revealFallback") });
        if (ok) { revealOn = true; btn.setAttribute("aria-pressed", "true"); grid.style.display = "none"; }
        else { btn.textContent = tx("revealOpen"); }
      });
    });
  }

  /* ---------- S-5 Minami-style geometric door ---------- */
  function doorSVG(word) {
    var chars = Array.from(word.replace(/[\s　・:：?？!！「」『』（）()]/g, "")).slice(0, 10);
    if (!chars.length) return "";
    var cell = 44, W = Math.max(chars.length * cell, 88), H = 86, shapes = "";
    var palette = ["#c98a4b", "#e8b07a", "#7fb0d9", "#f2ead9"];
    chars.forEach(function (ch, i) {
      var code = 0; for (var j = 0; j < ch.length; j++) code = (code * 31 + ch.charCodeAt(j)) >>> 0;
      var x = i * cell + 4, y = 10, s = cell - 8, col = palette[code % palette.length], kind = code % 4;
      if (kind === 0) shapes += '<circle cx="' + (x + s / 2) + '" cy="' + (y + s / 2 + 8) + '" r="' + (s / 2 - 2) + '" fill="none" stroke="' + col + '" stroke-width="3"/>';
      else if (kind === 1) shapes += '<rect x="' + x + '" y="' + (y + 10) + '" width="' + s + '" height="' + (s - 12) + '" fill="' + col + '" opacity="0.85"/>';
      else if (kind === 2) shapes += '<rect x="' + x + '" y="' + (y + 6) + '" width="7" height="' + (s + 8) + '" fill="' + col + '"/><circle cx="' + (x + s - 8) + '" cy="' + (y + s + 6) + '" r="7" fill="' + col + '"/>';
      else shapes += '<rect x="' + x + '" y="' + (y + s + 2) + '" width="' + s + '" height="7" fill="' + col + '"/><circle cx="' + (x + s / 2) + '" cy="' + (y + 16) + '" r="9" fill="none" stroke="' + col + '" stroke-width="3"/>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + shapes + "</svg>";
  }
  function enhanceDoor() {
    var host = document.getElementById("musicStudy");
    if (!host) return;
    var inner = host.querySelector(".ms-in"), name = host.querySelector(".ms-name");
    if (!inner || !name || inner.querySelector(".fx-door")) return;
    var d = document.createElement("div"); d.className = "fx-door"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = doorSVG(name.textContent || "");
    inner.insertBefore(d, inner.firstChild.nextSibling ? inner.children[1] || name : name);
  }

  /* ---------- S-4 Spotlight (one delegated listener) ---------- */
  document.addEventListener("pointermove", function (e) {
    var card = e.target && e.target.closest ? e.target.closest(".scard") : null;
    document.querySelectorAll(".scard.fx-spot").forEach(function (c) { if (c !== card) c.classList.remove("fx-spot"); });
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty("--mx", ((e.clientX - r.left) / Math.max(1, r.width) * 100) + "%");
    card.style.setProperty("--my", ((e.clientY - r.top) / Math.max(1, r.height) * 100) + "%");
    card.classList.add("fx-spot");
  }, { passive: true });

  /* ---------- orchestration ---------- */
  var queued = false;
  function enhance() {
    queued = false;
    enhanceCounts(document);
    enhanceBeams(document);
    enhanceJackets(document);
    enhanceDoor();
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(enhance); } }
  function init() {
    enhance();
    var mo = new MutationObserver(queue);
    ["main", "stats", "musicStudy"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) mo.observe(el, { childList: true, subtree: true });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
