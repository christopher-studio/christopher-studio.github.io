/* HANDS air-instrument addon — separate file, does not modify the existing page.
   J-2 (2026-12-30, retro-wiring): brings topic #3490 (the air instrument
   first seen in an Instagram reel, reel-check-dhhucjob) into HANDS as a
   teaching-and-play companion. The instrument itself is NOT re-implemented
   here: the canonical implementation is the air-instrument module of the
   Camera Physics Lab (Muse Space "kamerawu-li-rabo", build 2026.12.30-r21,
   string model), and the playable public exhibit lives in the ARCADE room
   (../arcade/air-instrument/). This section teaches the shared foundation —
   the 21-landmark hand skeleton that fingerspelling and sign recognition
   also stand on — and links out to the exhibit. UI labels in all 10
   languages, following the elements-addon.js / hands-works.js convention
   (window.__studioLang() / localStorage 'studio-lang'); explanatory body
   text follows the canonical [EN, JA] pair convention. */
(function () {
  "use strict";
  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  var L = {
    head: { ja: "空中楽器 — 手の骨格で弾く", en: "Air instrument — played on your hand skeleton", ko: "공중 악기 — 손 뼈대로 연주하기", es: "Instrumento aéreo: se toca con el esqueleto de la mano", fr: "Instrument aérien — joué sur le squelette de la main", zh: "空中乐器——用手的骨骼演奏", zht: "空中樂器——用手的骨骼演奏", pt: "Instrumento aéreo — tocado com o esqueleto da mão", de: "Luftinstrument — gespielt auf dem Handskelett", it: "Strumento aereo — suonato sullo scheletro della mano" },
    sub: { ja: "手話辞典と同じ「手の骨格」を見る技術の、教材であり遊びです", en: "A teaching-and-play companion built on the same hand-skeleton tracking as this dictionary", ko: "이 사전과 같은 '손 뼈대' 인식 기술로 만든 교재이자 놀이입니다", es: "Un compañero de aprendizaje y juego con el mismo seguimiento del esqueleto de la mano que este diccionario", fr: "Un compagnon d'apprentissage et de jeu fondé sur le même suivi du squelette de la main que ce dictionnaire", zh: "与本词典相同的“手部骨骼”识别技术做成的教材与游戏", zht: "與本詞典相同的「手部骨骼」辨識技術做成的教材與遊戲", pt: "Um companheiro de estudo e brincadeira com o mesmo rastreamento do esqueleto da mão deste dicionário", de: "Ein Lehr- und Spielbegleiter mit derselben Handskelett-Erkennung wie dieses Wörterbuch", it: "Un compagno di studio e gioco con lo stesso tracciamento dello scheletro della mano di questo dizionario" },
    play: { ja: "ARCADE の展示で遊ぶ", en: "Play the ARCADE exhibit", ko: "ARCADE 전시장에서 연주하기", es: "Jugar en la exhibición de ARCADE", fr: "Jouer dans l'exposition ARCADE", zh: "在 ARCADE 展品中演奏", zht: "在 ARCADE 展品中演奏", pt: "Tocar na exposição ARCADE", de: "In der ARCADE-Ausstellung spielen", it: "Suona nella mostra ARCADE" },
    canon: { ja: "正本：カメラ物理ラボ（Muse スペース）の空中楽器モジュール", en: "Canonical implementation: the air-instrument module of the Camera Physics Lab (Muse Space)", ko: "정본: 카메라 물리 랩(Muse 스페이스)의 공중 악기 모듈", es: "Implementación canónica: el módulo de instrumento aéreo del Laboratorio de Física de Cámara (espacio Muse)", fr: "Implémentation canonique : le module d'instrument aérien du Labo de physique de la caméra (espace Muse)", zh: "正本：相机物理实验室（Muse 空间）的空中乐器模块", zht: "正本：相機物理實驗室（Muse 空間）的空中樂器模組", pt: "Implementação canônica: o módulo de instrumento aéreo do Laboratório de Física da Câmera (espaço Muse)", de: "Kanonische Implementierung: das Luftinstrument-Modul des Kameraphysik-Labors (Muse-Space)", it: "Implementazione canonica: il modulo di strumento aereo del Laboratorio di fisica della fotocamera (spazio Muse)" }
  };
  /* Explanatory body: canonical [EN, JA] pairs, like the dictionary entries. */
  var BODY = [
    {
      en: "Hold a hand up to the camera and 21 joints per hand (42 for two hands) are tracked as landmarks, with the skeleton drawn over the picture. On the hand at the left of the screen, four glowing strings stretch from the thumb tip to each fingertip; cross one with a fingertip of the other hand and it sounds. Pitch follows the string's length — spread your fingers to lengthen a string and lower its note, bring them together to raise it.",
      ja: "カメラに手をかざすと、片手21点・両手で42点の関節（ランドマーク）が検出され、骨格が画面に重なります。画面の左側の手では、親指の先と他の4本の指先の間に4本の光の弦が張られ、もう片方の手の指先で弦を横切ると音が鳴ります。音程は弦の長さで決まります——指を広げて弦を長くすると低く、近づけて短くすると高くなります。"
    },
    {
      en: "Fingerspelling and sign-word recognition stand on this same skeleton. The shape of a hand is the geometry between its fingertips — the entries in this dictionary describe that shape in words; in the exhibit you can watch the skeleton itself move.",
      ja: "指文字や手話の単語の認識も、土台はこの骨格です。手の形とは、指先同士の位置関係のこと——辞典の各エントリが言葉で説明している手の形と、展示で目に見える骨格は、同じものを見ています。"
    },
    {
      en: "This is not a sign-language interpreter. It is a teaching-and-play piece for getting familiar with the skeleton and movement of the hand.",
      ja: "これは手話の通訳ではありません。手の骨格と動きに親しむための、教材であり遊びです。"
    }
  ];
  function lang() {
    var l = null;
    try { if (typeof window.__studioLang === "function") l = window.__studioLang(); } catch (e) {}
    if (!l) { try { l = localStorage.getItem("studio-lang"); } catch (e) {} }
    if (!l) l = document.documentElement.lang || "ja";
    l = String(l).toLowerCase();
    if (L.head[l]) return l;
    var two = l.slice(0, 2);
    return L.head[two] ? two : "en";
  }
  function t(k) { return L[k][lang()] || L[k].en; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  try {
    var D = window.__STUDIO_DICT__ = window.__STUDIO_DICT__ || {};
    LANGS.forEach(function (lg) {
      var d = D[lg] = D[lg] || {};
      Object.keys(L).forEach(function (k) { d["hxAir" + k.charAt(0).toUpperCase() + k.slice(1)] = L[k][lg]; });
    });
  } catch (e) {}

  var style = document.createElement("style");
  style.textContent =
    ".hai-addon{margin:26px 0;padding:18px;border:1px solid var(--line,#3a3f4a);border-radius:14px}" +
    ".hai-addon h4{margin:0 0 6px;font-size:1.05em;letter-spacing:.04em}" +
    ".hai-sub{margin:0 0 12px;opacity:.75;font-size:.9em}" +
    ".hai-note{margin:7px 2px;line-height:1.65;opacity:.92}" +
    ".hai-chip{display:inline-block;padding:9px 14px;border:1px solid var(--line,#3a3f4a);border-radius:999px;color:inherit;text-decoration:none;font-weight:600;margin:8px 6px 4px 0}" +
    ".hai-chip:hover{border-color:var(--amber,#e8a33d)}" +
    ".hai-canon{margin:8px 2px 0;font-size:.78em;opacity:.6}";
  (document.head || document.documentElement).appendChild(style);

  var builtKey = null;
  function build() {
    var key = lang();
    if (key === builtKey) return;
    var dict = document.getElementById("view-dict");
    if (!dict) return;
    builtKey = key;
    document.querySelectorAll(".hai-addon").forEach(function (x) { x.remove(); });
    var ja = key === "ja";
    var html = "<h4>" + esc(t("head")) + '</h4><p class="hai-sub">' + esc(t("sub")) + "</p>";
    BODY.forEach(function (p) {
      html += '<p class="hai-note">' + esc(ja ? p.ja : p.en) + "</p>";
    });
    html += '<div><a class="hai-chip" href="../arcade/air-instrument/" target="_blank" rel="noopener">' + esc(t("play")) + "</a></div>";
    html += '<p class="hai-canon">' + esc(t("canon")) + "</p>";
    var sec = document.createElement("section");
    sec.className = "hai-addon";
    sec.setAttribute("aria-label", t("head"));
    sec.innerHTML = html;
    var foot = dict.querySelector("footer");
    if (foot) dict.insertBefore(sec, foot); else dict.appendChild(sec);
  }
  function boot() { build(); setTimeout(build, 800); setTimeout(build, 2500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("hashchange", function () { builtKey = null; build(); });
  setInterval(function () { if (builtKey !== null && lang() !== builtKey) { builtKey = null; build(); } }, 900);
})();
