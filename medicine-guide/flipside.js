/* flipside.js — 「表と裏」(うらがえし視点) renderer for MEDICINE (お薬ガイド).
   Lane: flipside-lens-2026-12-23. Data: flipside-data.js (window.__FLIPMED__).
   Grammar (DESIGN.md): an always-visible section at the same rank as the
   discipline lens; both faces are always in the DOM and readable — tapping
   the section only swaps which face is emphasised (presentation, never
   hiding). Labels are L10 objects resolved through the page's L(); XING
   pairs are verbatim component arrays rendered through the page's XS(),
   exactly like all other XING content. */
(function () {
  var LBL = {
    head: { ja: "表と裏", en: "Two faces", ko: "두 얼굴", es: "Dos caras", fr: "Deux faces", zh: "两面", zht: "兩面", pt: "Duas faces", de: "Zwei Seiten", it: "Due facce" },
    face: { ja: "表の顔", en: "The face", ko: "겉의 얼굴", es: "La cara visible", fr: "La face visible", zh: "表面", zht: "表面", pt: "A face visível", de: "Die Vorderseite", it: "La faccia visibile" },
    back: { ja: "裏の顔", en: "The other face", ko: "속의 얼굴", es: "La otra cara", fr: "L'autre face", zh: "另一面", zht: "另一面", pt: "A outra face", de: "Die Rückseite", it: "L'altra faccia" },
    hinge: { ja: "境目", en: "The hinge", ko: "갈림길", es: "El punto de giro", fr: "Le point de bascule", zh: "分界点", zht: "分界點", pt: "O ponto de virada", de: "Der Kipppunkt", it: "Il punto di svolta" }
  };
  var css = ".flip-sec{cursor:pointer}"
    + ".flip-pair{display:flex;flex-direction:column;gap:6px}"
    + ".flip-face{border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:8px 10px;transition:opacity .25s ease,transform .25s ease}"
    + ".flip-face .flip-lbl{font-weight:700;font-size:.82em;opacity:.85;display:block;margin-bottom:2px}"
    + ".flip-face p{margin:0}"
    + ".flip-face.flip-dim{opacity:.62}"
    + ".flip-sec.flip-swapped .flip-pair{flex-direction:column-reverse}"
    + ".flip-hinge{margin-top:6px;font-size:.92em}"
    + ".flip-hinge .flip-lbl{font-weight:700;font-size:.82em;opacity:.85;margin-right:6px}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
  function joinTxt(arr) {
    var sep = (LANG === "ja" || LANG === "zh" || LANG === "zht") ? "" : " ";
    return arr.filter(Boolean).join(sep);
  }
  function pairFor(key) {
    var d = (window.__FLIPMED__ || {})[key];
    if (!d) return null;
    if (d.fx) { /* XING: verbatim component arrays via XS() */
      return { f: joinTxt(XSA(d.fx)), b: joinTxt(XSA(d.bx)), h: d.hx && d.hx.length ? joinTxt(XSA(d.hx)) : "" };
    }
    return { f: L(d.f), b: L(d.b), h: d.h ? L(d.h) : "" };
  }
  function pairHtml(p, secClass, lblClass) {
    var h = '<div class="' + secClass + ' flip-sec" data-flip="1">'
      + '<span class="' + lblClass + '">' + esc(L(LBL.head)) + '</span>'
      + '<div class="flip-pair">'
      + '<div class="flip-face flip-a"><span class="flip-lbl">' + esc(L(LBL.face)) + '</span><p>' + esc(p.f) + '</p></div>'
      + '<div class="flip-face flip-b flip-dim"><span class="flip-lbl">' + esc(L(LBL.back)) + '</span><p>' + esc(p.b) + '</p></div>'
      + '</div>';
    if (p.h) h += '<div class="flip-hinge"><span class="flip-lbl">' + esc(L(LBL.hinge)) + '</span>' + esc(p.h) + '</div>';
    return h + '</div>';
  }
  window.studyFlipHtml = function (key) {
    var p = pairFor(key); if (!p || !p.f || !p.b) return "";
    return pairHtml(p, "st-sec st-lens flip-study", "st-lbl");
  };
  window.detailFlipHtml = function (key) {
    var p = pairFor(key); if (!p || !p.f || !p.b) return "";
    var inner = pairHtml(p, "flip-detail", "flip-lbl");
    inner = inner.replace('<span class="flip-lbl">' + esc(L(LBL.head)) + '</span>', '');
    return '<div class="d-sec"><h3>' + esc(L(LBL.head)) + '</h3>' + inner + '</div>';
  };
  window.suppFlipHtml = function (id) {
    var p = pairFor("s:" + id); if (!p || !p.f || !p.b) return "";
    return pairHtml(p, "st-sec flip-supp", "st-lbl");
  };
  window.symFlipHtml = function (sid) {
    var p = pairFor("sym:" + sid); if (!p || !p.f || !p.b) return "";
    return '<div class="guideblock">' + pairHtml(p, "flip-sym", "flip-lbl") + '</div>';
  };
  /* Tap = swap emphasis/order only; both faces stay rendered and readable. */
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest("[data-flip]") : null;
    if (!el) return;
    if (ev.target.closest("a,button,input,select,textarea,summary")) return;
    el.classList.toggle("flip-swapped");
    var a = el.querySelector(".flip-a"), b = el.querySelector(".flip-b");
    if (a && b) {
      var swapped = el.classList.contains("flip-swapped");
      a.classList.toggle("flip-dim", swapped);
      b.classList.toggle("flip-dim", !swapped);
    }
  });
})();
