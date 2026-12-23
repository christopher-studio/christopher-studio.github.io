/* A-1/A-4 walk entrance — text wiring for the ANIME room.
   Era captions come from the room's own data (ANIME_STUDY eras + ANIME_WORKS
   representative titles), so the entrance can never drift from the atlas.
   The door's reading is carried here, in plain type (A-4: Minami grammar —
   the geometric form itself stays abstract). All strings in 10 languages. */
(function () {
  "use strict";
  var SIG = { ja: "アニメは、手から手へ渡る絵である。", en: "Anime is a drawing passed from hand to hand.", ko: "애니메이션은 손에서 손으로 전해지는 그림이다.", es: "El anime es un dibujo que pasa de mano en mano.", fr: "L'anime est un dessin qui passe de main en main.", zh: "动画，是从一只手传到另一只手的画。", zht: "動畫，是從一隻手傳到另一隻手的畫。", pt: "O anime é um desenho passado de mão em mão.", de: "Anime ist eine Zeichnung, die von Hand zu Hand weitergegeben wird.", it: "L'anime è un disegno che passa di mano in mano." };
  var UI = {
    doorTitle: { ja: "アニメ図鑑", en: "ANIME ATLAS", ko: "애니메이션 도감", es: "Atlas del anime", fr: "Atlas de l'anime", zh: "动画图鉴", zht: "動畫圖鑑", pt: "Atlas de Anime", de: "Anime-Atlas", it: "Atlante dell'anime" },
    gloss: { ja: "作画（さくが）— アニメーションを描く、その技の名。", en: "Sakuga — the craft of drawing animation itself.", ko: "사쿠가 — 애니메이션을 그리는 기술 그 자체.", es: "Sakuga: el arte mismo de dibujar la animación.", fr: "Sakuga : l'art même de dessiner l'animation.", zh: "作画——绘制动画本身的技艺。", zht: "作畫——繪製動畫本身的技藝。", pt: "Sakuga: a própria arte de desenhar a animação.", de: "Sakuga: die Kunst, Animation selbst zu zeichnen.", it: "Sakuga: l'arte stessa di disegnare l'animazione." },
    hint: { ja: "スクロールして、時代の川を歩く", en: "Scroll to walk the River of Eras", ko: "스크롤해서 시대의 강을 걸어 보세요", es: "Desplázate para caminar el Río de eras", fr: "Faites défiler pour marcher dans la Rivière des ères", zh: "滚动，走过时代之河", zht: "捲動，走過時代之河", pt: "Role para caminhar pelo Rio das eras", de: "Scrollen und den Fluss der Epochen entlanggehen", it: "Scorri per camminare nel Fiume delle ere" },
    skip: { ja: "入口をとばす", en: "Skip the entrance", ko: "입구 건너뛰기", es: "Saltar la entrada", fr: "Passer l'entrée", zh: "跳过入口", zht: "跳過入口", pt: "Pular a entrada", de: "Eingang überspringen", it: "Salta l'ingresso" },
    finale: { ja: "川の向こうに、110の作品と102の歌。", en: "Beyond the river: 110 works and 102 songs.", ko: "강 너머에, 110편의 작품과 102곡의 노래.", es: "Más allá del río: 110 obras y 102 canciones.", fr: "Au-delà de la rivière : 110 œuvres et 102 chansons.", zh: "河的对岸，是110部作品与102首歌。", zht: "河的對岸，是110部作品與102首歌。", pt: "Além do rio: 110 obras e 102 canções.", de: "Jenseits des Flusses: 110 Werke und 102 Songs.", it: "Oltre il fiume: 110 opere e 102 canzoni." },
    cta: { ja: "図鑑を開く", en: "Open the atlas", ko: "도감 열기", es: "Abrir el atlas", fr: "Ouvrir l'atlas", zh: "打开图鉴", zht: "打開圖鑑", pt: "Abrir o atlas", de: "Atlas öffnen", it: "Apri l'atlante" }
  };
  var REP = { "1960s": "w1", "1970s": "w11", "1980s": "w83", "1990s": "w31", "2000s": "w95", "2010s": "w103", "2020s": "w72" };
  function lang() { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
  function pick(o, l) { return o ? (o[l] || o.en || o.ja || "") : ""; }

  function fill() {
    var l = lang();
    var set = function (id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };
    set("walk-door-title", pick(UI.doorTitle, l));
    set("walk-door-sig", pick(SIG, l));
    set("walk-door-gloss", pick(UI.gloss, l));
    set("walk-scroll-hint", pick(UI.hint, l));
    set("walk-skip", pick(UI.skip, l));
    set("walk-finale-txt", pick(UI.finale, l));
    set("walk-cta", pick(UI.cta, l));
    if (window.ANIME_STUDY && window.ANIME_WORKS) {
      var works = {};
      ANIME_WORKS.forEach(function (w) { works[w.id] = w; });
      document.querySelectorAll(".walk-cap[data-era]").forEach(function (cap) {
        var key = cap.getAttribute("data-era");
        var era = ANIME_STUDY.eras.find(function (e) { return e.key === key; });
        var w = works[REP[key]];
        var tEl = cap.querySelector(".walk-work"), aEl = cap.querySelector(".walk-air"), yEl = cap.querySelector(".walk-era");
        if (yEl) yEl.textContent = key.replace("s", "") + "s";
        if (tEl && w) tEl.textContent = pick(w.title, l) + " (" + w.year + ")";
        if (aEl && era) aEl.textContent = pick(era.air, l);
      });
    }
  }
  fill();
  new MutationObserver(function () { fill(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  var mount = document.querySelector("[data-walk]");
  var skip = document.getElementById("walk-skip");
  if (skip && mount) skip.addEventListener("click", function () {
    window.scrollTo({ top: mount.offsetTop + mount.offsetHeight - 40, behavior: "smooth" });
  });
  var cta = document.getElementById("walk-cta");
  if (cta) cta.addEventListener("click", function () {
    var btn = document.querySelector('#tabs button[data-tab="works"]');
    if (btn) btn.click();
    requestAnimationFrame(function () {
      var nav = document.querySelector("nav.tabs");
      if (nav) nav.scrollIntoView({ block: "start" });
    });
  });
})();
