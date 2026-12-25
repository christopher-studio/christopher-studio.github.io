/* ============================================================
   POSTER SORT — shared user-sort control for poster/jacket walls.
   Canonical: layer-library/structure/poster-sort.js
   Site copy:  /shared/poster-sort.js  (identical bytes = canonical)

   What it does:
   - Renders one pill <select> ("Sort") with 10-language labels.
   - The FIRST option is always the wall's own default order
     (the stored rule order, e.g. daily trending). Picking it is
     "back to default". The data-side default rule never changes;
     this is a display-side user choice only.
   - The choice persists in the shared convention store
     localStorage "studio-custom-v1" -> rooms.<room>.sort
     (same store and vocabulary as film-defaults.js: pop /
     year-desc / year-asc / title / rating; room-only values are
     stored verbatim). It is re-applied on the next visit.
   - sort(arr) returns a sorted copy of the app's record array.
     Records missing the key always go last; sort is stable.

   Adapter contract (thin, per wall):
     var wallSort = PosterSort.mount({
       room: "anime",                       // store key
       lang: function(){ return LANG; },    // app's current language code
       options: [
         { id: "pop" },                                  // default, no key
         { id: "year-desc", key: function(r){ return r.year; }, type: "num", dir: -1 },
         { id: "year-asc",  key: function(r){ return r.year; }, type: "num", dir: 1 },
         { id: "title",     key: function(r){ return titleOf(r); }, type: "str" },
         { id: "rating",    key: function(r){ return r.rating; }, type: "num", dir: -1 }
       ],
       onChange: function(){ renderWall(); }
     });
     // inside the app's render:  var list = wallSort.sort(filtered);
     // place wallSort.el in the wall's control bar (never sticky).
     // on language switch, call wallSort.refresh() (the component
     // also watches <html lang> as a fallback).
   Option labels come from the built-in dictionary by id; an
   adapter may pass label:{ja:..,en:..} to override.
   ============================================================ */
(function () {
  "use strict";

  var LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
  var LABELS = {
    sort:      { ja: "並び替え", en: "Sort", ko: "정렬", es: "Ordenar", fr: "Trier", zh: "排序", zht: "排序", pt: "Ordenar", de: "Sortieren", it: "Ordina" },
    pop:       { ja: "流行順（既定）", en: "Trending (default)", ko: "인기순 (기본)", es: "Tendencias (predeterminado)", fr: "Tendances (par défaut)", zh: "流行（默认）", zht: "流行（預設）", pt: "Em alta (padrão)", de: "Trends (Standard)", it: "Tendenze (predefinito)" },
    "default": { ja: "既定の並び", en: "Default order", ko: "기본 순서", es: "Orden predeterminado", fr: "Ordre par défaut", zh: "默认顺序", zht: "預設順序", pt: "Ordem padrão", de: "Standardreihenfolge", it: "Ordine predefinito" },
    title:     { ja: "タイトル順", en: "Title", ko: "제목순", es: "Título", fr: "Titre", zh: "标题", zht: "標題", pt: "Título", de: "Titel", it: "Titolo" },
    name:      { ja: "名前順", en: "Name", ko: "이름순", es: "Nombre", fr: "Nom", zh: "名称", zht: "名稱", pt: "Nome", de: "Name", it: "Nome" },
    "year-desc": { ja: "新しい順（年）", en: "Newest (year)", ko: "최신순 (연도)", es: "Más recientes (año)", fr: "Plus récents (année)", zh: "最新（年份）", zht: "最新（年份）", pt: "Mais recentes (ano)", de: "Neueste (Jahr)", it: "Più recenti (anno)" },
    "year-asc":  { ja: "古い順（年）", en: "Oldest (year)", ko: "오래된순 (연도)", es: "Más antiguos (año)", fr: "Plus anciens (année)", zh: "最旧（年份）", zht: "最舊（年份）", pt: "Mais antigos (ano)", de: "Älteste (Jahr)", it: "Più antichi (anno)" },
    rating:    { ja: "評価順", en: "Top rated", ko: "평점순", es: "Mejor valorados", fr: "Mieux notés", zh: "评分最高", zht: "評分最高", pt: "Melhor avaliados", de: "Beste Bewertung", it: "Più votati" },
    popularity:{ ja: "人気順", en: "Most popular", ko: "인기순", es: "Más populares", fr: "Plus populaires", zh: "人气最高", zht: "人氣最高", pt: "Mais populares", de: "Beliebteste", it: "Più popolari" },
    sales:     { ja: "売上順", en: "Best selling", ko: "판매량순", es: "Más vendidos", fr: "Meilleures ventes", zh: "销量最高", zht: "銷量最高", pt: "Mais vendidos", de: "Bestseller", it: "Più venduti" },
    artist:    { ja: "作者・芸術家順", en: "Artist / Creator", ko: "작가순", es: "Artista / Creador", fr: "Artiste / Créateur", zh: "作者", zht: "作者", pt: "Artista / Criador", de: "Künstler / Urheber", it: "Artista / Autore" }
  };
  var LOCALE = { ja: "ja", en: "en", ko: "ko", es: "es", fr: "fr", zh: "zh-CN", zht: "zh-TW", pt: "pt", de: "de", it: "it" };
  var KEY = "studio-custom-v1";

  function storeLoad() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s === "object" && s.v === 1) return s;
    } catch (e) {}
    return null;
  }
  function storeSave(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function readSort(room) {
    var s = storeLoad();
    if (s && s.rooms && typeof s.rooms[room] === "object" && typeof s.rooms[room].sort === "string") return s.rooms[room].sort;
    return "";
  }
  function writeSort(room, v) {
    var s = storeLoad() || { v: 1, portal: { order: [], hidden: [], pinned: null, iconDesign: "a" }, theme: { ambience: "auto", backdrop: "standard" }, bgm: { enabled: true }, locale: { lang: null, country: null }, fontScale: "m", rooms: {} };
    if (!s.rooms) s.rooms = {};
    var cur = s.rooms[room] || {};
    if (cur.sort !== v) { cur.sort = v; s.rooms[room] = cur; storeSave(s); }
  }

  var styleDone = false;
  function injectStyle() {
    if (styleDone) return; styleDone = true;
    var st = document.createElement("style");
    st.id = "psort-style";
    st.textContent =
      ".psort{display:inline-flex;align-items:center;gap:.45em;font:inherit}" +
      ".psort-lb{font-size:.82em;opacity:.72;white-space:nowrap}" +
      ".psort-sel{font:inherit;font-size:.88em;color:inherit;background:rgba(128,128,128,.14);" +
      "border:1px solid rgba(128,128,128,.42);border-radius:999px;padding:.34em .72em;max-width:62vw;cursor:pointer}" +
      ".psort-bar{display:flex;justify-content:flex-end;align-items:center;margin:10px 0 12px}";
    document.head.appendChild(st);
  }

  function pick(dict, lang) {
    if (!dict) return "";
    return dict[lang] || dict.en || dict.ja || "";
  }

  function mount(cfg) {
    injectStyle();
    var room = cfg.room;
    var options = cfg.options || [{ id: "default" }];
    var langFn = cfg.lang || function () {
      try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; } catch (e) { return "ja"; }
    };
    function lang() { var l = langFn(); return LANGS.indexOf(l) >= 0 ? l : "en"; }

    var stored = readSort(room);
    var value = options[0].id;
    for (var i = 0; i < options.length; i++) if (options[i].id === stored) value = stored;

    var wrap = document.createElement("span");
    wrap.className = "psort";
    var lb = document.createElement("span");
    lb.className = "psort-lb";
    var sel = document.createElement("select");
    sel.className = "psort-sel";
    sel.setAttribute("aria-label", "sort");
    wrap.appendChild(lb);
    wrap.appendChild(sel);

    function refresh() {
      var l = lang();
      lb.textContent = pick(LABELS.sort, l);
      sel.setAttribute("aria-label", pick(LABELS.sort, l));
      sel.innerHTML = "";
      options.forEach(function (o) {
        var op = document.createElement("option");
        op.value = o.id;
        op.textContent = o.label ? pick(o.label, l) : (pick(LABELS[o.id], l) || o.id);
        sel.appendChild(op);
      });
      sel.value = value;
    }
    refresh();

    sel.addEventListener("change", function () {
      value = sel.value;
      writeSort(room, value);
      if (cfg.onChange) cfg.onChange(value);
    });

    // fallback language tracking: rebuild labels if <html lang> flips
    try {
      var lastLang = document.documentElement.lang;
      new MutationObserver(function () {
        if (document.documentElement.lang !== lastLang) { lastLang = document.documentElement.lang; refresh(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}

    function currentOption() {
      for (var i = 0; i < options.length; i++) if (options[i].id === value) return options[i];
      return options[0];
    }

    return {
      el: wrap,
      value: function () { return value; },
      refresh: refresh,
      sort: function (arr) {
        var o = currentOption();
        if (!o || !o.key) return arr.slice();
        var dir = o.dir || 1, type = o.type || "num", loc = LOCALE[lang()] || "en";
        return arr.map(function (r, idx) { return { r: r, idx: idx, k: o.key(r) }; })
          .sort(function (a, b) {
            var am = a.k === null || a.k === undefined || (typeof a.k === "number" && isNaN(a.k)) || a.k === "";
            var bm = b.k === null || b.k === undefined || (typeof b.k === "number" && isNaN(b.k)) || b.k === "";
            if (am && bm) return a.idx - b.idx;
            if (am) return 1;
            if (bm) return -1;
            var c = type === "str" ? String(a.k).localeCompare(String(b.k), loc) : (a.k < b.k ? -1 : a.k > b.k ? 1 : 0);
            return c !== 0 ? c * dir : a.idx - b.idx;
          })
          .map(function (x) { return x.r; });
      }
    };
  }

  window.PosterSort = { mount: mount, LABELS: LABELS };
})();
