/* elements-addon.js — COMICS 要素統合アドオン (2026-12-23, comics-elements-integration)
 * 正本 data.js には触れない。app.js が発する "comics:open" イベントで、詳細モーダルの
 * 末尾 (gloss の後 / report の前) に常時表示セクションを追加する。
 * データ: elements-data.js (CE_DATA) / elements-links.js (CE_LINKS) / extras-data.js (COMICS_EXTRAS)。
 * 内部遷移 (年表・つながり・影響・作者) は履歴スタックを持ち、戻るボタンを出す。
 * 言語は localStorage "studio-lang" に追随し、<html lang> の変化で再描画する。
 * 日本語のみ存在するキュレーション文 (影響ノート等) は ja の時だけ表示し、他言語では出さない。 */
(function(){
"use strict";
var CE = window.CE_DATA, LINKS = window.CE_LINKS || {}, EX = window.COMICS_EXTRAS || { works:{}, authors:{} };
var D = window.COMICS;
if (!D) return;
if (!CE) {
  /* perf split (2026-12-25): elements data is lazy — load it on first detail
     open, then re-run this addon and re-fire the open event. */
  var __ceFiles = ["elements-data.js", "elements-links.js", "extras-data.js"];
  document.addEventListener("comics:open", function __ceBoot(ev) {
    document.removeEventListener("comics:open", __ceBoot);
    var done = 0;
    __ceFiles.forEach(function(src) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = s.onerror = function() {
        if (++done !== __ceFiles.length) return;
        /* relations-data.js carries the chart-injection shim for COMICS_EXTRAS;
           it ran at page load before extras existed, so run it again now. */
        var s3 = document.createElement("script");
        s3.src = "../shared/relations-data.js";
        s3.onload = s3.onerror = function() {
          var s2 = document.createElement("script");
          s2.src = "elements-addon.js";
          s2.onload = function() {
            document.dispatchEvent(new CustomEvent("comics:open", { detail: { i: ev.detail.i } }));
          };
          document.head.appendChild(s2);
        };
        document.head.appendChild(s3);
      };
      document.head.appendChild(s);
    });
  });
  return;
}
var LANGS = ["ja","en","ko","es","fr","zh","zht","pt","de","it"];
function lang(){
  var h = document.documentElement.lang || "";
  if (h === "zh-Hant") return "zht";
  if (LANGS.indexOf(h) >= 0) return h;
  var l = localStorage.getItem("studio-lang") || "ja";
  return LANGS.indexOf(l) >= 0 ? l : "ja";
}
var L = {
  back:      {ja:"← 戻る", en:"← Back", ko:"← 뒤로", es:"← Volver", fr:"← Retour", zh:"← 返回", zht:"← 返回", pt:"← Voltar", de:"← Zurück", it:"← Indietro"},
  now:       {ja:"今の姿", en:"Today", ko:"오늘날", es:"Hoy", fr:"Aujourd'hui", zh:"如今", zht:"如今", pt:"Hoje", de:"Heute", it:"Oggi"},
  place:     {ja:"場所", en:"Place", ko:"장소", es:"Lugar", fr:"Lieu", zh:"地点", zht:"地點", pt:"Local", de:"Ort", it:"Luogo"},
  timeline:  {ja:"年表の位置", en:"On the timeline", ko:"연표 속 위치", es:"En la cronología", fr:"Dans la chronologie", zh:"时间线上的位置", zht:"時間線上的位置", pt:"Na linha do tempo", de:"In der Zeitleiste", it:"Nella cronologia"},
  connections:{ja:"つながり", en:"Connections", ko:"연결", es:"Conexiones", fr:"Connexions", zh:"关联", zht:"關聯", pt:"Conexões", de:"Verbindungen", it:"Collegamenti"},
  quiz:      {ja:"クイズ", en:"Quiz", ko:"퀴즈", es:"Cuestionario", fr:"Quiz", zh:"小测验", zht:"小測驗", pt:"Quiz", de:"Quiz", it:"Quiz"},
  numbers:   {ja:"数字で見る", en:"By the numbers", ko:"숫자로 보기", es:"En cifras", fr:"En chiffres", zh:"数字一览", zht:"數字一覽", pt:"Em números", de:"In Zahlen", it:"In cifre"},
  yourRecord:{ja:"あなたの記録", en:"Your record", ko:"나의 기록", es:"Tu registro", fr:"Votre note", zh:"你的记录", zht:"你的紀錄", pt:"Seu registro", de:"Deine Notiz", it:"Il tuo registro"},
  seen:      {ja:"見た", en:"Seen", ko:"봤어요", es:"Visto", fr:"Vu", zh:"看过", zht:"看過", pt:"Visto", de:"Gesehen", it:"Visto"},
  favorite:  {ja:"お気に入り", en:"Favorite", ko:"즐겨찾기", es:"Favorito", fr:"Favori", zh:"收藏", zht:"收藏", pt:"Favorito", de:"Favorit", it:"Preferito"},
  memo:      {ja:"メモ", en:"Memo", ko:"메모", es:"Nota", fr:"Note", zh:"备注", zht:"備註", pt:"Nota", de:"Notiz", it:"Nota"},
  sameEra:   {ja:"同じ時代", en:"Same era", ko:"같은 시대", es:"Misma época", fr:"Même époque", zh:"同时代", zht:"同時代", pt:"Mesma época", de:"Gleiche Ära", it:"Stessa epoca"},
  sameCountry:{ja:"同じ国", en:"Same country", ko:"같은 나라", es:"Mismo país", fr:"Même pays", zh:"同一国家", zht:"同一國家", pt:"Mesmo país", de:"Gleiches Land", it:"Stesso paese"},
  sameTheme: {ja:"同じテーマ", en:"Same theme", ko:"같은 주제", es:"Mismo tema", fr:"Même thème", zh:"同一主题", zht:"同一主題", pt:"Mesmo tema", de:"Gleiches Thema", it:"Stesso tema"},
  serialization:{ja:"掲載誌・連載", en:"Serialization", ko:"연재 정보", es:"Publicación seriada", fr:"Publication en série", zh:"连载信息", zht:"連載資訊", pt:"Publicação seriada", de:"Veröffentlichung", it:"Pubblicazione a puntate"},
  magazine:  {ja:"掲載誌", en:"Magazine", ko:"연재지", es:"Revista", fr:"Magazine", zh:"连载杂志", zht:"連載雜誌", pt:"Revista", de:"Magazin", it:"Rivista"},
  vols:      {ja:"巻数", en:"Volumes", ko:"권수", es:"Volúmenes", fr:"Tomes", zh:"卷数", zht:"卷數", pt:"Volumes", de:"Bände", it:"Volumi"},
  chaps:     {ja:"話数", en:"Chapters", ko:"화수", es:"Capítulos", fr:"Chapitres", zh:"话数", zht:"話數", pt:"Capítulos", de:"Kapitel", it:"Capitoli"},
  status:    {ja:"連載状態", en:"Status", ko:"연재 상태", es:"Estado", fr:"Statut", zh:"连载状态", zht:"連載狀態", pt:"Estado", de:"Status", it:"Stato"},
  ongoing:   {ja:"連載中", en:"Ongoing", ko:"연재 중", es:"En curso", fr:"En cours", zh:"连载中", zht:"連載中", pt:"Em andamento", de:"Laufend", it:"In corso"},
  finished:  {ja:"完結", en:"Finished", ko:"완결", es:"Finalizada", fr:"Terminée", zh:"已完结", zht:"已完結", pt:"Concluída", de:"Abgeschlossen", it:"Conclusa"},
  authorSec: {ja:"作者", en:"Author", ko:"작가", es:"Autor", fr:"Auteur", zh:"作者", zht:"作者", pt:"Autor", de:"Autor", it:"Autore"},
  sameAuthor:{ja:"同じ作者の作品", en:"More by this author", ko:"같은 작가의 작품", es:"Más del mismo autor", fr:"Du même auteur", zh:"同一作者的其他作品", zht:"同一作者的其他作品", pt:"Mais do mesmo autor", de:"Mehr von diesem Autor", it:"Altre opere dello stesso autore"},
  debut:     {ja:"デビュー", en:"Debut", ko:"데뷔", es:"Debut", fr:"Débuts", zh:"出道", zht:"出道", pt:"Estreia", de:"Debüt", it:"Debutto"},
  born:      {ja:"生年", en:"Born", ko:"출생", es:"Nacimiento", fr:"Naissance", zh:"出生", zht:"出生", pt:"Nascimento", de:"Geboren", it:"Nato"},
  died:      {ja:"没年", en:"Died", ko:"사망", es:"Fallecimiento", fr:"Décès", zh:"逝世", zht:"逝世", pt:"Falecimento", de:"Gestorben", it:"Morto"},
  worksCount:{ja:"収録作品", en:"works in this atlas", ko:"수록 작품", es:"obras en este atlas", fr:"œuvres dans cet atlas", zh:"本图鉴收录作品", zht:"本圖鑑收錄作品", pt:"obras neste atlas", de:"Werke in diesem Atlas", it:"opere in questo atlante"},
  adaptSec:  {ja:"アニメ化・実写化", en:"Adaptations", ko:"영상화", es:"Adaptaciones", fr:"Adaptations", zh:"改编作品", zht:"改編作品", pt:"Adaptações", de:"Adaptionen", it:"Adattamenti"},
  anime:     {ja:"アニメ", en:"Anime", ko:"애니메이션", es:"Anime", fr:"Anime", zh:"动画", zht:"動畫", pt:"Anime", de:"Anime", it:"Anime"},
  liveAction:{ja:"実写", en:"Live action", ko:"실사", es:"Imagen real", fr:"Prises de vues réelles", zh:"真人版", zht:"真人版", pt:"Live action", de:"Realverfilmung", it:"Live action"},
  animeFirst:{ja:"アニメが先のメディアミックス（原作はアニメ側）", en:"Anime-first media mix (the anime is the original work)", ko:"애니메이션이 먼저인 미디어믹스 (원작은 애니메이션)", es:"Media mix con el anime primero (el anime es la obra original)", fr:"Media mix où l'anime est l'œuvre originale", zh:"动画先行的跨媒体作品（原作是动画）", zht:"動畫先行的跨媒體作品（原作是動畫）", pt:"Media mix com o anime primeiro (o anime é a obra original)", de:"Anime-zuerst-Media-Mix (der Anime ist das Original)", it:"Media mix con l'anime per primo (l'anime è l'originale)"},
  inAnime:   {ja:"ANIME図鑑", en:"ANIME atlas", ko:"ANIME 도감", es:"Atlas ANIME", fr:"Atlas ANIME", zh:"ANIME图鉴", zht:"ANIME圖鑑", pt:"Atlas ANIME", de:"ANIME-Atlas", it:"Atlante ANIME"},
  inComics:  {ja:"シリーズ・関連作", en:"Series & related works", ko:"시리즈·관련 작품", es:"Series y obras relacionadas", fr:"Séries et œuvres liées", zh:"系列与相关作品", zht:"系列與相關作品", pt:"Séries e obras relacionadas", de:"Serien & verwandte Werke", it:"Serie e opere correlate"},
  inFilm:    {ja:"FILM図鑑", en:"FILM atlas", ko:"FILM 도감", es:"Atlas FILM", fr:"Atlas FILM", zh:"FILM图鉴", zht:"FILM圖鑑", pt:"Atlas FILM", de:"FILM-Atlas", it:"Atlante FILM"},
  inArt:     {ja:"ART図鑑", en:"ART atlas", ko:"ART 도감", es:"Atlas ART", fr:"Atlas ART", zh:"ART图鉴", zht:"ART圖鑑", pt:"Atlas ART", de:"ART-Atlas", it:"Atlante ART"},
  inGames:   {ja:"GAMES図鑑", en:"GAMES atlas", ko:"GAMES 도감", es:"Atlas GAMES", fr:"Atlas GAMES", zh:"GAMES图鉴", zht:"GAMES圖鑑", pt:"Atlas GAMES", de:"GAMES-Atlas", it:"Atlante GAMES"},
  inTravel:  {ja:"TRAVEL図鑑", en:"TRAVEL atlas", ko:"TRAVEL 도감", es:"Atlas TRAVEL", fr:"Atlas TRAVEL", zh:"TRAVEL图鉴", zht:"TRAVEL圖鑑", pt:"Atlas TRAVEL", de:"TRAVEL-Atlas", it:"Atlante TRAVEL"},
  inHands:   {ja:"HANDS図鑑", en:"HANDS atlas", ko:"HANDS 도감", es:"Atlas HANDS", fr:"Atlas HANDS", zh:"HANDS图鉴", zht:"HANDS圖鑑", pt:"Atlas HANDS", de:"HANDS-Atlas", it:"Atlante HANDS"},
  awardsSec: {ja:"受賞歴", en:"Awards", ko:"수상 경력", es:"Premios", fr:"Récompenses", zh:"获奖记录", zht:"獲獎記錄", pt:"Prêmios", de:"Auszeichnungen", it:"Premi"},
  influencesSec:{ja:"影響の系譜", en:"Lineage of influence", ko:"영향의 계보", es:"Linaje de influencias", fr:"Lignée d'influences", zh:"影响谱系", zht:"影響譜系", pt:"Linhagem de influências", de:"Einflusslinien", it:"Linea di influenze"},
  influencedBy:{ja:"影響を受けた", en:"Influenced by", ko:"영향을 받음", es:"Influido por", fr:"Influencé par", zh:"受到影响", zht:"受到影響", pt:"Influenciado por", de:"Beeinflusst von", it:"Influenzato da"},
  influenced:{ja:"影響を与えた", en:"Influenced", ko:"영향을 줌", es:"Influyó en", fr:"A influencé", zh:"影响了", zht:"影響了", pt:"Influenciou", de:"Beeinflusste", it:"Ha influenzato"},
  chartSec:  {ja:"キャラクター相関図", en:"Character chart", ko:"등장인물 관계도", es:"Mapa de personajes", fr:"Carte des personnages", zh:"角色关系图", zht:"角色關係圖", pt:"Mapa de personagens", de:"Figurenkarte", it:"Mappa dei personaggi"},
  source:    {ja:"出典", en:"Source", ko:"출처", es:"Fuente", fr:"Source", zh:"来源", zht:"來源", pt:"Fonte", de:"Quelle", it:"Fonte"},
  mapLink:   {ja:"地図で見る", en:"View on map", ko:"지도에서 보기", es:"Ver en el mapa", fr:"Voir sur la carte", zh:"在地图上查看", zht:"在地圖上查看", pt:"Ver no mapa", de:"Auf Karte ansehen", it:"Vedi sulla mappa"},
  correct:   {ja:"正解", en:"Correct", ko:"정답", es:"Correcto", fr:"Correct", zh:"答对了", zht:"答對了", pt:"Correto", de:"Richtig", it:"Corretto"},
  wrong:     {ja:"不正解", en:"Not quite", ko:"오답", es:"No es correcto", fr:"Pas tout à fait", zh:"答错了", zht:"答錯了", pt:"Não é isso", de:"Nicht ganz", it:"Non esatto"},
  qYear:     {ja:"この作品の連載が始まった年は？", en:"In what year did this work begin?", ko:"이 작품의 연재가 시작된 해는?", es:"¿En qué año comenzó esta obra?", fr:"En quelle année cette œuvre a-t-elle commencé ?", zh:"这部作品是哪一年开始连载的？", zht:"這部作品是哪一年開始連載的？", pt:"Em que ano esta obra começou?", de:"In welchem Jahr begann dieses Werk?", it:"In che anno è iniziata quest'opera?"},
  qCountry:  {ja:"この作品の出身国は？", en:"Which country does this work come from?", ko:"이 작품의 출신 국가는?", es:"¿De qué país procede esta obra?", fr:"De quel pays cette œuvre vient-elle ?", zh:"这部作品来自哪个国家？", zht:"這部作品來自哪個國家？", pt:"De que país vem esta obra?", de:"Aus welchem Land stammt dieses Werk?", it:"Da che paese proviene quest'opera?"},
  qAuthor:   {ja:"この作品の作者は？", en:"Who is the author of this work?", ko:"이 작품의 작가는?", es:"¿Quién es el autor de esta obra?", fr:"Qui est l'auteur de cette œuvre ?", zh:"这部作品的作者是谁？", zht:"這部作品的作者是誰？", pt:"Quem é o autor desta obra?", de:"Wer ist der Autor dieses Werks?", it:"Chi è l'autore di quest'opera?"},
  qNumber:   {ja:"この作品の数字（{kind}）は？", en:"What is this work's figure ({kind})?", ko:"이 작품의 숫자({kind})는?", es:"¿Cuál es la cifra de esta obra ({kind})?", fr:"Quel est le chiffre de cette œuvre ({kind}) ?", zh:"这部作品的数字（{kind}）是多少？", zht:"這部作品的數字（{kind}）是多少？", pt:"Qual é o número desta obra ({kind})?", de:"Wie lautet die Zahl dieses Werks ({kind})?", it:"Qual è il numero di quest'opera ({kind})?"},
  kindSales: {ja:"発行部数・百万部", en:"copies sold, in millions", ko:"발행 부수(백만 부)", es:"ejemplares vendidos, en millones", fr:"exemplaires vendus, en millions", zh:"发行量（百万册）", zht:"發行量（百萬冊）", pt:"exemplares vendidos, em milhões", de:"verkaufte Exemplare, in Millionen", it:"copie vendute, in milioni"},
  kindRating:{ja:"Kitsu評価", en:"Kitsu rating", ko:"Kitsu 평점", es:"nota de Kitsu", fr:"note Kitsu", zh:"Kitsu评分", zht:"Kitsu評分", pt:"nota do Kitsu", de:"Kitsu-Bewertung", it:"voto Kitsu"},
  animeAdapted:{ja:"アニメ化されている", en:"Adapted into anime", ko:"애니메이션화됨", es:"Adaptado a anime", fr:"Adapté en anime", zh:"已改编为动画", zht:"已改編為動畫", pt:"Adaptado para anime", de:"Als Anime adaptiert", it:"Adattato in anime"},
  suspectNote:{ja:"Kitsu ID 誤対応の疑いがあるため、外部データは採用していない", en:"External data withheld: the Kitsu ID may point to a different work", ko:"Kitsu ID가 다른 작품을 가리킬 가능성이 있어 외부 데이터를 사용하지 않음", es:"Datos externos no utilizados: el ID de Kitsu puede apuntar a otra obra", fr:"Données externes non utilisées : l'ID Kitsu peut désigner une autre œuvre", zh:"Kitsu ID 可能指向其他作品，因此未采用外部数据", zht:"Kitsu ID 可能指向其他作品，因此未採用外部數據", pt:"Dados externos não usados: o ID do Kitsu pode apontar para outra obra", de:"Externe Daten nicht verwendet: Die Kitsu-ID könnte auf ein anderes Werk zeigen", it:"Dati esterni non utilizzati: l'ID Kitsu potrebbe indicare un'altra opera"},
  prevW:     {ja:"前", en:"Before", ko:"이전", es:"Antes", fr:"Avant", zh:"之前", zht:"之前", pt:"Antes", de:"Davor", it:"Prima"},
  nextW:     {ja:"次", en:"After", ko:"다음", es:"Después", fr:"Après", zh:"之后", zht:"之後", pt:"Depois", de:"Danach", it:"Dopo"},
  sameYear:  {ja:"同じ年の作品", en:"Same year", ko:"같은 해의 작품", es:"Del mismo año", fr:"Même année", zh:"同年作品", zht:"同年作品", pt:"Do mesmo ano", de:"Gleiches Jahr", it:"Stesso anno"}
};
function t(k){ var d = L[k]; if (!d) return k; return d[lang()] || d.en || k; }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }

var byI = new Map(D.works.map(function(w){ return [w.i, w]; }));
function titleOf(w){ var l = lang(); return (w.t && (w.t[l] || w.t.en)) || ""; }
function titleJaOf(w){ return (w.t && w.t.ja) || titleOf(w); }
function authorOf(w){ return (lang() === "ja" && w.auJa) ? w.auJa : (w.au || ""); }
function card(cid){ return CE.cards[cid]; }
function exOf(i){ return EX.works[i] || {}; }

/* ---------- styles ---------- */
var style = document.createElement("style");
style.textContent = [
".ce-sec{margin-top:16px}.ce-sec h4{font-size:12px;letter-spacing:.16em;color:var(--ink-soft);margin-bottom:6px}",
".ce-sec p{font-size:14px;line-height:1.9}",
".ce-chips{display:flex;flex-wrap:wrap;gap:8px}",
".ce-chip{display:inline-flex;align-items:center;gap:8px;background:#efe6d0;border:1px solid #d8c9a3;border-radius:999px;padding:4px 12px 4px 5px;font-size:12.5px;font-weight:700;color:var(--ink);cursor:pointer;text-decoration:none}",
".ce-chip img{width:22px;height:31px;object-fit:cover;border-radius:2px}",
".ce-chip.plain{padding:4px 12px;cursor:default}",
"a.ce-chip{cursor:pointer}",
".ce-kv{font-size:13.5px;line-height:1.9}",
".ce-kv b{color:var(--ink-soft);font-weight:700;margin-right:8px;font-size:12px;letter-spacing:.08em}",
".ce-src{font-size:11.5px;color:var(--ink-soft)}",
".ce-src a{color:var(--ink-soft);text-decoration:underline}",
".ce-note{font-size:13px;line-height:1.85;margin-top:4px}",
".ce-group{margin-top:8px}.ce-group:first-child{margin-top:0}",
".ce-group .ce-glabel{font-size:12px;font-weight:700;color:var(--ink-soft);letter-spacing:.1em;margin-bottom:5px}",
".ce-quiz .ce-q{font-size:14px;line-height:1.8;margin-bottom:8px}",
".ce-choices{display:flex;flex-wrap:wrap;gap:8px}",
".ce-choice{background:#fff;border:1px solid #d8c9a3;border-radius:10px;padding:7px 14px;font-size:13.5px;cursor:pointer;color:var(--ink)}",
".ce-choice.right{background:#2e7d32;color:#fff;border-color:#2e7d32}",
".ce-choice.bad{background:#b3261e;color:#fff;border-color:#b3261e}",
".ce-choice:disabled{opacity:.85;cursor:default}",
".ce-fb{font-size:13px;font-weight:700;margin-top:8px}",
".ce-rec{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}",
".ce-toggle{background:#efe6d0;border:1px solid #d8c9a3;border-radius:999px;padding:5px 14px;font-size:12.5px;font-weight:700;cursor:pointer;color:var(--ink)}",
".ce-toggle.on{background:#8a6d1f;color:#fff;border-color:#8a6d1f}",
".ce-memo{width:100%;margin-top:8px;border:1px solid #d8c9a3;border-radius:10px;padding:8px 10px;font-size:13.5px;font-family:inherit;background:#fff;color:var(--ink);min-height:52px}",
".ce-back{display:none;background:none;border:0;font-size:14px;font-weight:700;cursor:pointer;color:var(--ink);padding:2px 6px}",
".close-row.ce-hasback{justify-content:space-between}",
".close-row.ce-hasback .ce-back{display:block}",
".ce-chart{font-size:13.5px;line-height:1.9}",
".ce-cname{font-weight:700}"
].join("\n");
document.head.appendChild(style);

/* ---------- navigation stack + back button ---------- */
var stack = [];
var navFlag = false;
var backBtn = null;
function ensureBackBtn(){
  var row = document.querySelector(".modal .close-row");
  if (!row || backBtn) return;
  backBtn = document.createElement("button");
  backBtn.className = "ce-back"; backBtn.type = "button";
  backBtn.addEventListener("click", function(){
    if (!stack.length) return;
    var prev = stack.pop();
    navFlag = true;
    if (window.__COMICS_OPEN__) window.__COMICS_OPEN__(prev);
    syncBack();
  });
  row.insertBefore(backBtn, row.firstChild);
}
function syncBack(){
  var row = document.querySelector(".modal .close-row");
  if (!row || !backBtn) return;
  backBtn.textContent = t("back");
  row.classList.toggle("ce-hasback", stack.length > 0);
}
function navigate(i){
  if (cur != null && cur !== i) stack.push(cur);
  navFlag = true;
  if (window.__COMICS_OPEN__) window.__COMICS_OPEN__(i);
  syncBack();
}

/* ---------- section builders ---------- */
function sec(labelKey, inner){
  return '<div class="sec ce-sec"><h4>' + esc(t(labelKey)) + "</h4>" + inner + "</div>";
}
function workChip(i){
  var w = byI.get(i); if (!w) return "";
  return '<button class="ce-chip" data-ce-nav="' + i + '"><img src="' + esc(w.img) + '" alt="">' + esc(titleOf(w)) + "</button>";
}
function srcLink(url){
  return ' <span class="ce-src">(' + esc(t("source")) + ': <a href="' + esc(url) + '" target="_blank" rel="noopener">link</a>)</span>';
}

function buildNow(i){
  var c = card("i" + i), e = exOf(i), lines = [];
  var st = e.ser && e.ser.status;
  if (st === "ongoing") lines.push(esc(t("ongoing")));
  else if (st === "finished") lines.push(esc(t("finished")));
  else if (c && c.now && c.now.serialization === true) lines.push(esc(t("ongoing")));
  else if (c && c.now && c.now.serialization === false) lines.push(esc(t("finished")));
  if (e.anime && e.anime.length) lines.push(esc(t("animeAdapted")) + " (" + e.anime.length + ")");
  if (!lines.length) return "";
  return sec("now", '<p>' + lines.join(" ・ ") + "</p>");
}
function buildPlace(i){
  var e = exOf(i);
  if (!e.locations || !e.locations.length) return "";
  var inner = e.locations.map(function(s){
    var name = lang() === "ja" ? s.place : (s.placeEn || s.place);
    var h = '<div class="ce-kv"><b>' + esc(name) + "</b>";
    h += ' <a class="ce-src" href="https://www.google.com/maps?q=' + s.lat + "," + s.lon + '" target="_blank" rel="noopener">' + esc(t("mapLink")) + "</a>";
    if (s.sourceUrl) h += srcLink(s.sourceUrl);
    h += "</div>";
    if (lang() === "ja" && s.noteJa) h += '<p class="ce-note">' + esc(s.noteJa) + "</p>";
    return h;
  }).join("");
  return sec("place", inner);
}
function buildSerialization(i){
  var e = exOf(i), s = e.ser;
  if (!s) return "";
  var rows = [];
  if (s.magazine) rows.push([t("magazine"), esc(s.magazine) + (s.magazineSource ? srcLink(s.magazineSource) : "")]);
  if (s.vols != null) rows.push([t("vols"), String(s.vols) + (s.volsSource ? srcLink(s.volsSource) : "")]);
  if (s.chaps != null) rows.push([t("chaps"), String(s.chaps) + (s.chapsSource ? srcLink(s.chapsSource) : "")]);
  if (s.status) rows.push([t("status"), esc(s.status === "ongoing" ? t("ongoing") : (s.status === "finished" ? t("finished") : s.status))]);
  var inner = rows.map(function(r){ return '<div class="ce-kv"><b>' + esc(r[0]) + "</b>" + r[1] + "</div>"; }).join("");
  if (s.kitsuIdSuspect) inner += '<p class="ce-note ce-src">' + esc(t("suspectNote")) + "</p>";
  if (!inner) return "";
  return sec("serialization", inner);
}
function buildAuthor(i){
  var e = exOf(i);
  if (!e.authorKey) return "";
  var a = EX.authors[e.authorKey];
  if (!a) return "";
  var name = (lang() === "ja" && a.nameJa) ? a.nameJa : e.authorKey;
  var inner = '<div class="ce-kv"><span class="ce-cname">' + esc(name) + "</span></div>";
  var bits = [];
  if (a.activeSpan && a.activeSpan.from) bits.push(String(a.activeSpan.from) + (a.activeSpan.to && a.activeSpan.to !== a.activeSpan.from ? "–" + a.activeSpan.to : ""));
  if (a.workCount) bits.push(a.workCount + " " + t("worksCount"));
  if (bits.length) inner += '<div class="ce-kv">' + esc(bits.join(" ・ ")) + "</div>";
  if (a.topGenres && a.topGenres.length) inner += '<div class="ce-kv">' + esc(a.topGenres.join(" · ")) + "</div>";
  var en = a.enrichment;
  if (en){
    var er = [];
    if (en.birthYear) er.push(t("born") + " " + en.birthYear + (en.deathYear ? " – " + t("died") + " " + en.deathYear : ""));
    if (en.debut) er.push(t("debut") + ": " + (en.debut.work || "") + (en.debut.year ? " (" + en.debut.year + ")" : ""));
    if (er.length) inner += '<div class="ce-kv">' + esc(er.join(" ・ ")) + "</div>";
    if (lang() === "ja"){
      if (en.debutNoteJa) inner += '<p class="ce-note">' + esc(en.debutNoteJa) + "</p>";
      if (en.styleNoteJa) inner += '<p class="ce-note">' + esc(en.styleNoteJa) + "</p>";
    }
    if (en.sourceUrl) inner += '<div>' + srcLink(en.sourceUrl) + "</div>";
  }
  var others = (a.works || []).filter(function(x){ return x !== i; }).slice(0, 8);
  if (others.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("sameAuthor")) + '</div><div class="ce-chips">' +
      others.map(workChip).join("") + "</div></div>";
  }
  return sec("authorSec", inner);
}
function mediaLabel(mt){ return mt === "tv" ? "TV" : (mt === "movie" ? "Movie" : (mt || "")); }
function buildAdaptations(i){
  var e = exOf(i);
  var has = (e.anime && e.anime.length) || (e.liveAction && e.liveAction.length) || (e.animeFirst && e.animeFirst.length);
  if (!has) return "";
  var inner = "";
  if (e.anime && e.anime.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("anime")) + '</div><div class="ce-chips">' +
      e.anime.map(function(a){
        var nm = lang() === "ja" ? (a.titleJa || a.titleEn) : (a.titleEn || a.titleJa);
        return '<a class="ce-chip" href="../anime/?card=' + esc(a.animeId) + '"><span>' + esc(nm) + (a.year ? " (" + a.year + ")" : "") + (a.mediaType ? " · " + esc(mediaLabel(a.mediaType)) : "") + "</span></a>";
      }).join("") + "</div></div>";
  }
  if (e.liveAction && e.liveAction.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("liveAction")) + "</div>" +
      e.liveAction.map(function(a){
        var nm = lang() === "ja" ? (a.titleJa || a.titleEn) : (a.titleEn || a.titleJa);
        return '<div class="ce-kv">' + esc(nm) + (a.year ? " (" + a.year + ")" : "") + (a.sourceUrl ? srcLink(a.sourceUrl) : "") + "</div>";
      }).join("") + "</div>";
  }
  if (e.animeFirst && e.animeFirst.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("animeFirst")) + '</div><div class="ce-chips">' +
      e.animeFirst.map(function(a){
        var nm = lang() === "ja" ? (a.titleJa || a.titleEn) : (a.titleEn || a.titleJa);
        return '<a class="ce-chip" href="../anime/?card=' + esc(a.animeId) + '"><span>' + esc(nm) + (a.year ? " (" + a.year + ")" : "") + "</span></a>";
      }).join("") + "</div></div>";
  }
  return sec("adaptSec", inner);
}
function buildAwards(i){
  var e = exOf(i);
  if (!e.awards || !e.awards.length) return "";
  var inner = e.awards.map(function(a){
    var nm = lang() === "ja" ? (a.awardJa || a.awardEn) : (a.awardEn || a.awardJa);
    return '<div class="ce-kv">' + esc(nm) + (a.year ? " (" + a.year + ")" : "") + (a.sourceUrl ? srcLink(a.sourceUrl) : "") + "</div>";
  }).join("");
  return sec("awardsSec", inner);
}
function buildInfluences(i){
  var e = exOf(i);
  var has = (e.influencesIn && e.influencesIn.length) || (e.influencesOut && e.influencesOut.length);
  if (!has) return "";
  var inner = "";
  function group(labelKey, list, key){
    if (!list || !list.length) return "";
    var h = '<div class="ce-group"><div class="ce-glabel">' + esc(t(labelKey)) + '</div><div class="ce-chips">' +
      list.map(function(p){ return workChip(p[key]); }).join("") + "</div>";
    list.forEach(function(p){
      if (lang() === "ja" && p.noteJa) h += '<p class="ce-note">' + esc(p.noteJa) + "</p>";
      if (p.sourceUrl) h += "<div>" + srcLink(p.sourceUrl) + "</div>";
    });
    return h + "</div>";
  }
  inner += group("influencedBy", e.influencesIn, "from");
  inner += group("influenced", e.influencesOut, "to");
  return sec("influencesSec", inner);
}
function buildChart(i){
  var e = exOf(i);
  if (!e.chart) return "";
  var nodes = {}; e.chart.nodes.forEach(function(n){ nodes[n.id] = n; });
  function nm(n){ return lang() === "ja" ? (n.nameJa || n.nameEn) : (n.nameEn || n.nameJa); }
  var byA = {};
  e.chart.edges.forEach(function(ed){ (byA[ed.a] = byA[ed.a] || []).push(ed); });
  var inner = '<div class="ce-chart">' + e.chart.nodes.map(function(n){
    var rels = (byA[n.id] || []).map(function(ed){
      var other = nodes[ed.b]; if (!other) return "";
      var rel = lang() === "ja" ? (ed.rel || ed.relEn) : (ed.relEn || ed.rel);
      return esc(rel) + ": " + esc(nm(other));
    }).filter(Boolean);
    var role = (lang() === "ja" && n.role) ? ' <span class="ce-src">(' + esc(n.role) + ")</span>" : "";
    return '<div><span class="ce-cname">' + esc(nm(n)) + "</span>" + role + (rels.length ? " — " + rels.join(" / ") : "") + "</div>";
  }).join("") + "</div>";
  if (e.chart.sourceUrl) inner += "<div>" + srcLink(e.chart.sourceUrl) + "</div>";
  return sec("chartSec", inner);
}
/* 年表: (yearStart, i) 順 */
var sortedByYear = D.works.slice().sort(function(a, b){
  var ca = card("i" + a.i), cb = card("i" + b.i);
  var ya = ca && ca.year != null ? ca.year : 9999, yb = cb && cb.year != null ? cb.year : 9999;
  return ya - yb || a.i - b.i;
});
var yearPos = new Map(sortedByYear.map(function(w, idx){ return [w.i, idx]; }));
function buildTimeline(i){
  var c = card("i" + i);
  if (!c || c.year == null) return "";
  var pos = yearPos.get(i), inner = "";
  var prev = sortedByYear[pos - 1], next = sortedByYear[pos + 1];
  var chips = "";
  if (prev) chips += workChip(prev.i);
  if (next) chips += workChip(next.i);
  if (chips) inner += '<div class="ce-group"><div class="ce-chips">' + chips + "</div></div>";
  var sameYear = sortedByYear.filter(function(w){ var cw = card("i" + w.i); return w.i !== i && cw && cw.year === c.year; }).slice(0, 6);
  if (sameYear.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("sameYear")) + " (" + c.year + ')</div><div class="ce-chips">' +
      sameYear.map(function(w){ return workChip(w.i); }).join("") + "</div></div>";
  }
  if (!inner) return "";
  return sec("timeline", inner);
}
/* FILM の #a= 受け口は signed base36 (film 本体 addrCodeOf と同一実装:
 * (id < 0 ? "-" : "") + Math.abs(id).toString(36), 受け側 parseInt(code, 36))。
 * CE_LINKS の film id は10進 TMDB ID のため、発行時に必ずこの符号化を通す。 */
function filmAddr(id){
  var n = parseInt(id, 10);
  if (isNaN(n)) return String(id);
  return (n < 0 ? "-" : "") + Math.abs(n).toString(36);
}
function buildConnections(i){
  var c = card("i" + i);
  if (!c) return "";
  var inner = "";
  function group(labelKey, list){
    if (!list.length) return "";
    return '<div class="ce-group"><div class="ce-glabel">' + esc(t(labelKey)) + '</div><div class="ce-chips">' +
      list.map(function(w){ return workChip(w.i); }).join("") + "</div></div>";
  }
  if (c.year != null){
    var dec = Math.floor(c.year / 10) * 10;
    var era = D.works.filter(function(w){ var cw = card("i" + w.i); return w.i !== i && cw && cw.year != null && Math.floor(cw.year / 10) * 10 === dec; })
      .sort(function(a, b){ return a.i - b.i; }).slice(0, 6);
    inner += group("sameEra", era);
  }
  if (c.country){
    var ctry = D.works.filter(function(w){ var cw = card("i" + w.i); return w.i !== i && cw && cw.country === c.country; })
      .sort(function(a, b){ return a.i - b.i; }).slice(0, 6);
    inner += group("sameCountry", ctry);
  }
  if (c.tags && c.tags.length){
    var theme = D.works.filter(function(w){ var cw = card("i" + w.i); return w.i !== i && cw && cw.tags && cw.tags.some(function(g){ return c.tags.indexOf(g) >= 0; }); })
      .sort(function(a, b){ return a.i - b.i; }).slice(0, 6);
    inner += group("sameTheme", theme);
  }
  var links = LINKS["i" + i] || [];
  var animeLinks = links.filter(function(l){ return l.room === "anime"; });
  var comicsLinks = links.filter(function(l){ return l.room === "comics"; });
  var filmLinks = links.filter(function(l){ return l.room === "film"; });
  var artLinks = links.filter(function(l){ return l.room === "art"; });
  if (animeLinks.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("inAnime")) + '</div><div class="ce-chips">' +
      animeLinks.slice(0, 6).map(function(l){
        var nm = lang() === "ja" ? (l.titleJa || l.titleEn) : (l.titleEn || l.titleJa);
        return '<a class="ce-chip" href="../anime/?card=' + esc(l.id) + '"><span>' + esc(nm) + " · " + esc(l.via) + "</span></a>";
      }).join("") + "</div></div>";
  }
  if (comicsLinks.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("inComics")) + '</div><div class="ce-chips">' +
      comicsLinks.slice(0, 8).map(function(l){ return workChip(parseInt(l.id.slice(1), 10)); }).join("") + "</div></div>";
  }
  if (filmLinks.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("inFilm")) + '</div><div class="ce-chips">' +
      filmLinks.slice(0, 6).map(function(l){
        var nm = lang() === "ja" ? (l.titleJa || l.titleEn) : (l.titleEn || l.titleJa);
        return '<a class="ce-chip" href="../film/#a=' + esc(filmAddr(l.id)) + '"><span>' + esc(nm) + " · " + esc(l.via) + "</span></a>";
      }).join("") + "</div></div>";
  }
  if (artLinks.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("inArt")) + '</div><div class="ce-chips">' +
      artLinks.slice(0, 6).map(function(l){
        var nm = (l.title && (l.title[lang()] || l.title.en)) || l.id;
        return '<a class="ce-chip" href="../art/?card=' + esc(l.id) + '"><span>' + esc(nm) + (l.year ? " (" + l.year + ")" : "") + "</span></a>";
      }).join("") + "</div></div>";
  }
  var gamesLinks = links.filter(function(l){ return l.room === "games"; });
  if (gamesLinks.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("inGames")) + '</div><div class="ce-chips">' +
      gamesLinks.slice(0, 6).map(function(l){
        var nm = lang() === "ja" ? (l.titleJa || l.titleEn) : (l.titleEn || l.titleJa);
        return '<a class="ce-chip" href="../games/?card=' + esc(l.id) + '"><span>' + esc(nm) + " · " + esc(l.via) + "</span></a>";
      }).join("") + "</div></div>";
  }
  var travelLinks = links.filter(function(l){ return l.room === "travel"; });
  if (travelLinks.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("inTravel")) + '</div><div class="ce-chips">' +
      travelLinks.slice(0, 6).map(function(l){
        var nm = lang() === "ja" ? (l.titleJa || l.titleEn) : (l.titleEn || l.titleJa);
        var href = "../travel/?card=" + esc(l.id) + (l.sec ? "&sec=" + esc(l.sec) : "");
        return '<a class="ce-chip" href="' + href + '"><span>' + esc(nm) + " · " + esc(l.via) + "</span></a>";
      }).join("") + "</div></div>";
  }
  var handsLinks = links.filter(function(l){ return l.room === "hands"; });
  if (handsLinks.length){
    inner += '<div class="ce-group"><div class="ce-glabel">' + esc(t("inHands")) + '</div><div class="ce-chips">' +
      handsLinks.slice(0, 6).map(function(l){
        var nm = lang() === "ja" ? (l.titleJa || l.titleEn) : (l.titleEn || l.titleJa);
        return '<a class="ce-chip" href="../signs/"><span>' + esc(nm) + " · " + esc(l.via) + "</span></a>";
      }).join("") + "</div></div>";
  }
  if (!inner) return "";
  return sec("connections", inner);
}
/* ---------- quiz (決定的生成) ---------- */
function seededPick(pool, seed, n, exclude){
  var out = [], s = seed >>> 0;
  var arr = pool.filter(function(x){ return x !== exclude; });
  while (out.length < n && arr.length){
    s = (s * 1103515245 + 12345) >>> 0;
    var idx = s % arr.length;
    out.push(arr.splice(idx, 1)[0]);
  }
  return out;
}
function buildQuiz(i){
  var c = card("i" + i);
  if (!c || !c.quizFields) return "";
  var types = [];
  if (c.quizFields.year && c.year != null) types.push("year");
  if (c.quizFields.country && c.country) types.push("country");
  if (c.quizFields.author && c.author) types.push("author");
  if (c.quizFields.number && c.keyNumber) types.push("number");
  if (!types.length) return "";
  var type = types[i % types.length];
  var q = "", answer = "", pool = [];
  if (type === "year"){
    q = t("qYear"); answer = String(c.year);
    pool = Array.from(new Set(D.works.map(function(w){ var cw = card("i" + w.i); return cw && cw.year != null ? String(cw.year) : null; }).filter(Boolean)));
  } else if (type === "country"){
    q = t("qCountry"); answer = c.country;
    pool = Array.from(new Set(D.works.map(function(w){ var cw = card("i" + w.i); return cw ? cw.country : null; }).filter(Boolean)));
  } else if (type === "author"){
    q = t("qAuthor"); answer = authorOf(byI.get(i)) || c.author;
    pool = Array.from(new Set(D.works.map(function(w){ return w.au; }).filter(Boolean)));
  } else {
    var kn = c.keyNumber;
    var kindLabel = kn.kind === "sales" ? t("kindSales") : kn.kind === "vols" ? t("vols") : kn.kind === "chaps" ? t("chaps") : t("kindRating");
    q = t("qNumber").replace("{kind}", kindLabel);
    answer = String(kn.value);
    pool = Array.from(new Set(D.works.map(function(w){ var cw = card("i" + w.i); return cw && cw.keyNumber && cw.keyNumber.kind === kn.kind ? String(cw.keyNumber.value) : null; }).filter(Boolean)));
  }
  var distract = seededPick(pool, (i + 1) * 2654435761, 3, answer);
  if (distract.length < 1) return "";
  var choices = seededPick(distract.concat([answer]), (i + 7) * 40503, 4, null);
  var inner = '<div class="ce-quiz"><p class="ce-q">' + esc(q) + '</p><div class="ce-choices">' +
    choices.map(function(ch){
      return '<button class="ce-choice" data-ce-answer="' + (ch === answer ? "1" : "0") + '">' + esc(ch) + "</button>";
    }).join("") + '</div><div class="ce-fb" style="display:none"></div></div>';
  return sec("quiz", inner);
}
/* ---------- your record ---------- */
function recKey(i){ return "ce-rec:comics:i" + i; }
function loadRec(i){ try { return JSON.parse(localStorage.getItem(recKey(i)) || "{}"); } catch (e) { return {}; } }
function saveRec(i, r){ try { localStorage.setItem(recKey(i), JSON.stringify(r)); } catch (e) {} }
function buildRecord(i){
  var r = loadRec(i);
  var inner = '<div class="ce-rec">' +
    '<button class="ce-toggle' + (r.seen ? " on" : "") + '" data-ce-rec="seen">' + esc(t("seen")) + "</button>" +
    '<button class="ce-toggle' + (r.fav ? " on" : "") + '" data-ce-rec="fav">' + esc(t("favorite")) + "</button>" +
    '<textarea class="ce-memo" data-ce-memo placeholder="' + esc(t("memo")) + '">' + esc(r.memo || "") + "</textarea></div>";
  return sec("yourRecord", inner);
}

/* ---------- render ---------- */
var cur = null;
function render(i){
  cur = i;
  ensureBackBtn();
  var modal = document.querySelector(".modal");
  if (!modal) return;
  var old = modal.querySelector("#ceExtra");
  if (old) old.remove();
  var html = buildNow(i) + buildPlace(i) + buildSerialization(i) + buildAuthor(i) +
             buildAdaptations(i) + buildAwards(i) + buildInfluences(i) + buildChart(i) +
             buildTimeline(i) + buildConnections(i) + buildQuiz(i) + buildRecord(i);
  var box = document.createElement("div");
  box.id = "ceExtra";
  box.innerHTML = html;
  var anchor = modal.querySelector(".studio-rpt-wrap");
  if (anchor) modal.insertBefore(box, anchor); else modal.appendChild(box);
  box.querySelectorAll("[data-ce-nav]").forEach(function(el){
    el.addEventListener("click", function(){ navigate(+el.dataset.ceNav); });
  });
  box.querySelectorAll(".ce-choice").forEach(function(el){
    el.addEventListener("click", function(){
      var fb = box.querySelector(".ce-fb");
      var right = el.dataset.ceAnswer === "1";
      box.querySelectorAll(".ce-choice").forEach(function(x){
        x.disabled = true;
        if (x.dataset.ceAnswer === "1") x.classList.add("right");
      });
      if (!right) el.classList.add("bad");
      if (fb){ fb.style.display = ""; fb.textContent = right ? t("correct") : t("wrong"); }
    });
  });
  box.querySelectorAll("[data-ce-rec]").forEach(function(el){
    el.addEventListener("click", function(){
      var r = loadRec(i), k = el.dataset.ceRec;
      r[k] = !r[k]; saveRec(i, r);
      el.classList.toggle("on", !!r[k]);
    });
  });
  var memo = box.querySelector("[data-ce-memo]");
  if (memo) memo.addEventListener("change", function(){
    var r = loadRec(i); r.memo = memo.value; saveRec(i, r);
  });
  syncBack();
}
document.addEventListener("comics:open", function(ev){
  if (!navFlag) stack = [];
  navFlag = false;
  render(ev.detail.i);
});
/* 言語切替: <html lang> の変化で再描画 (モーダル表示中のみ) */
new MutationObserver(function(){
  var bg = document.getElementById("modalBg");
  if (bg && bg.classList.contains("show") && cur != null) render(cur);
}).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

/* universe-deeplink receiver (2026-12-24): ?card=i<N> opens that work's detail. */
(function () {
  var id = new URLSearchParams(location.search).get('card');
  if (!id) return;
  var m = /^i(\d+)$/.exec(id);
  if (!m) return;
  var idx = parseInt(m[1], 10), n = 0, t = setInterval(function () {
    n++;
    try {
      if (typeof window.__COMICS_OPEN__ === 'function') { clearInterval(t); window.__COMICS_OPEN__(idx); return; }
    } catch (e) {}
    if (n > 30) clearInterval(t);
  }, 400);
})();

/* ============================================================
 * LayerLanding named-return (DC-E9 rollout, 2026-12-25 lane-g)
 * COMICS is both a landing destination and an origin:
 *  - Destination: on a deep-link landing (?card= in the URL),
 *    mount the named return button (origin restore only; the
 *    room-top fallback was removed, owner decision 2026-12-25).
 *    Normal visits get no button.
 *  - Origin: clicks on cross-room record chips (a.ce-chip with a
 *    ?card= href, rendered inside the detail modal) save this
 *    page's state — the currently open work, tracked through the
 *    page's own "comics:open" events — and carry ret/from along.
 *  - Return: LayerLanding.restore re-opens the saved work via
 *    the page's public __COMICS_OPEN__ and restores the scroll.
 * NOTE: this addon file is re-loaded at runtime after its lazy
 * data arrives (see the perf-split boot above), so everything
 * here is idempotent: a window flag guards the wiring and the
 * mount refuses to create a second button.
 * ============================================================ */
(function () {
  var ROOM = 'COMICS';

  function mount() {
    if (!window.LayerLanding) return;
    if (document.querySelector('.ll-back')) return;
    try {
      var a = window.LayerLanding.parse();
      if (a.card || a.sec || a.ret || a.from) {
        window.LayerLanding.mountReturn({ fallback: 'none' });
      }
    } catch (e) {}
  }

  function doRestore() {
    if (!window.LayerLanding) return;
    window.LayerLanding.restore({
      open: function (card, state) {
        var i = state && state.extra ? state.extra.i : null;
        if (i == null && card) { var m = /^i(\d+)$/.exec(card); if (m) i = parseInt(m[1], 10); }
        if (i == null) return false;
        return new Promise(function (resolve) {
          var n = 0;
          var t = setInterval(function () {
            n++;
            if (typeof window.__COMICS_OPEN__ === 'function') {
              clearInterval(t);
              try { window.__COMICS_OPEN__(i); } catch (e) {}
              resolve(true);
              return;
            }
            if (n > 30) { clearInterval(t); resolve(false); }
          }, 400);
        });
      }
    });
  }

  var firstRun = !window.__LL_COMICS_WIRED__;
  if (firstRun) {
    window.__LL_COMICS_WIRED__ = true;
    var curI = null;
    document.addEventListener('comics:open', function (ev) {
      if (ev && ev.detail && ev.detail.i != null) curI = ev.detail.i;
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      var a = t && t.closest ? t.closest('a.ce-chip') : null;
      if (!a || !window.LayerLanding) return;
      var href = a.getAttribute('href') || '';
      if (!/\?card=/.test(href)) return;
      var token = window.LayerLanding.saveOrigin({
        name: ROOM,
        card: curI != null ? 'i' + curI : null,
        extra: { i: curI },
        containers: []
      });
      try {
        var u = new URL(href, location.href);
        u.searchParams.set('ret', token);
        u.searchParams.set('from', ROOM);
        a.setAttribute('href', u.toString());
      } catch (err) {}
    }, true);
  }

  function go() {
    if (window.LayerLanding) { mount(); if (firstRun) doRestore(); return; }
    var s = document.createElement('script');
    s.src = '../shared/landing.js';
    s.onload = function () { mount(); if (firstRun) doRestore(); };
    s.onerror = function () {};
    (document.head || document.documentElement).appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
