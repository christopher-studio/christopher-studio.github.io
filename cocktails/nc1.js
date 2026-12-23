/* COCKTAILS adoption round 2 (2026-12-22, lane 2C)
   NC-1: Tab Pill Glide — the active tab's gold fill becomes a measured pill
         that glides (spring overshoot, values referenced from Kinetics'
         "measure first, then glide" example; implementation is our own).
         The page's own .on toggling stays in charge; this layer only
         watches and follows. No-JS / failure = original static fill.
   NC-2: entrance to the new hands-on process room (craft.html), inserted
         after the ingredient-to-glass chain, labelled in the page language
         (this page reloads on language change, so boot-time is correct). */
(function () {
  "use strict";
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  function lang() { try { var v = localStorage.getItem("studio-lang"); if (v && LANGS.indexOf(v) >= 0) return v; } catch (e) {} return "ja"; }
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- NC-1 ---------- */
  function setupGlide(container, pillClass) {
    if (!container) return;
    var pill = document.createElement("span");
    pill.className = "nc1-pill " + pillClass; pill.setAttribute("aria-hidden", "true");
    container.insertBefore(pill, container.firstChild);
    function place(snap) {
      var on = container.querySelector("button.on");
      if (!on) { pill.style.opacity = "0"; return; }
      var cr = container.getBoundingClientRect(), br = on.getBoundingClientRect();
      var x = br.left - cr.left + container.scrollLeft, y = br.top - cr.top + container.scrollTop;
      if (snap || REDUCED) pill.classList.add("snap"); else pill.classList.remove("snap");
      pill.style.opacity = "1";
      pill.style.width = br.width + "px"; pill.style.height = br.height + "px";
      pill.style.transform = "translate(" + x + "px," + y + "px)";
      if (snap || REDUCED) { void pill.offsetWidth; pill.classList.remove("snap"); }
    }
    /* Coalesce to one placement per animation frame: the page toggles many
       classes while it renders its shelves, and an un-coalesced observer
       would force a layout read for every one of them. */
    var queued = false;
    function placeQueued() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; place(false); }); }
    var mo = new MutationObserver(placeQueued);
    mo.observe(container, { attributes: true, attributeFilter: ["class"], subtree: true });
    window.addEventListener("resize", function () { place(true); });
    requestAnimationFrame(function () { place(true); });
    setTimeout(function () { place(true); }, 350);
  }
  function bootGlide() {
    var nav = document.querySelector(".nav"), axis = document.querySelector(".axis");
    if (!nav && !axis) return;
    document.documentElement.classList.add("nc1-on");
    setupGlide(nav, "gold");
    setupGlide(axis, "gold2");
  }

  /* ---------- NC-2 entrance ---------- */
  var ENT = {
    t: { ja: "工程を、触る — バーテンダー体験", en: "Touch the process — a bartender's bench", ko: "공정을 만지다 — 바텐더 체험", es: "Toca el proceso: la barra del bartender", fr: "Touchez le processus — le banc du barman", zh: "触摸工序——调酒师体验", zht: "觸摸工序——調酒師體驗", pt: "Toque o processo — a bancada do bartender", de: "Den Prozess berühren — die Barbank", it: "Tocca il processo — il banco del barman" },
    s: { ja: "氷を入れ、シェイク／ステア／プレスを自分の手で。一杯ができるまでを触って辿る新しい面。", en: "Add the ice, then shake / stir / press with your own hand — follow one drink all the way to the glass.", ko: "얼음을 넣고, 셰이크/스터/프레스를 직접 손으로. 한 잔이 완성될 때까지 만지며 따라가는 새 공간.", es: "Pon el hielo y agita / remueve / prensa con tu propia mano: sigue una copa hasta el final.", fr: "Ajoutez la glace, puis secouez / remuez / pressez de votre propre main — suivez un verre jusqu'au bout.", zh: "加入冰块，用自己的手摇酒／搅拌／压榨——一路触摸到一杯完成。", zht: "加入冰塊，用自己的手搖酒／攪拌／壓榨——一路觸摸到一杯完成。", pt: "Ponha o gelo e agite / mexa / prense com a sua mão — siga uma taça até ao fim.", de: "Eis hinein, dann shaken / rühren / pressen mit der eigenen Hand — einem Drink bis ins Glas folgen.", it: "Metti il ghiaccio e shakera / mescola / premi con la tua mano — segui un drink fino al bicchiere." }
  };
  function bootEnt() {
    var chain = document.getElementById("ckchain");
    var anchor = chain || document.getElementById("cksearch");
    if (!anchor || document.querySelector(".nc2-ent")) return;
    var a = document.createElement("a");
    a.className = "nc2-ent"; a.href = "./craft.html";
    var l = lang();
    a.textContent = ENT.t[l] || ENT.t.en;
    var sm = document.createElement("small"); sm.textContent = ENT.s[l] || ENT.s.en;
    a.appendChild(sm);
    if (chain) anchor.parentNode.insertBefore(a, chain.nextSibling);
    else anchor.parentNode.insertBefore(a, anchor);
  }

  function boot() { bootGlide(); bootEnt(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
