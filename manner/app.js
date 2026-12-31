"use strict";
const D = window.MANNER_DATA;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const I18N = {
  title: { ja: "MANNER — 世界のルールとマナーの図鑑 | STUDIO", en: "MANNER — An Atlas of the World's Rules and Manners | STUDIO", ko: "MANNER — 세계의 규칙과 매너 도감 | STUDIO", es: "MANNER — Atlas de reglas y modales del mundo | STUDIO", fr: "MANNER — Atlas des règles et manières du monde | STUDIO", zh: "MANNER — 世界规则与礼仪图鉴 | STUDIO", zht: "MANNER — 世界規則與禮儀圖鑑 | STUDIO", pt: "MANNER — Atlas de regras e boas maneiras do mundo | STUDIO", de: "MANNER — Atlas der Regeln und Manieren der Welt | STUDIO", it: "MANNER — Atlante delle regole e delle buone maniere | STUDIO" },
  about: { ja: "この図鑑について", en: "About this atlas", ko: "이 도감에 대해", es: "Sobre esta guía", fr: "À propos de cet atlas", zh: "关于本图鉴", zht: "關於本圖鑑", pt: "Sobre este atlas", de: "Über diesen Atlas", it: "Su questo atlante" },
  sig: { ja: "マナーは、理由ごと覚えるもの。", en: "Manners are learned together with their reasons.", ko: "매너는 이유와 함께 배우는 것.", es: "Los modales se aprenden junto con sus razones.", fr: "Les manières s'apprennent avec leurs raisons.", zh: "礼仪，要连同理由一起记住。", zht: "禮儀，要連同理由一起記住。", pt: "As maneiras aprendem-se junto com os seus motivos.", de: "Manieren lernt man samt ihren Gründen.", it: "Le buone maniere si imparano insieme alle loro ragioni." },
  sub: { ja: "この世にあるあらゆるルールやマナーを、場面と国から引ける図鑑。マナーは絶対の正解ではなく、文化と格で変わる約束事。だから理由と範囲を一緒に見せます。", en: "An atlas of the world's rules and manners, searchable by scene and country. Manners are not absolutes — they are agreements that change with culture and formality, so reasons and scope are always shown.", ko: "장면과 나라로 찾는 세계의 규칙과 매너 도감.", es: "Un atlas de reglas y modales del mundo, por escena y país.", fr: "Un atlas des règles et manières du monde, par scène et par pays.", zh: "一部可按场景与国家检索的世界规则与礼仪图鉴。", zht: "一部可按場景與國家檢索的世界規則與禮儀圖鑑。", pt: "Um atlas de regras e maneiras do mundo, por cena e país.", de: "Ein Atlas der Regeln und Manieren der Welt, nach Szene und Land.", it: "Un atlante di regole e maniere del mondo, per scena e paese." },
  search: { ja: "行為・場面・国で探す（例：左手、チップ、畳）", en: "Search by act, scene, country", ko: "행동·장면·나라로 검색", es: "Buscar por acto, escena, país", fr: "Rechercher par acte, scène, pays", zh: "按行为、场景、国家搜索", zht: "按行為、場景、國家搜尋", pt: "Pesquisar por ato, cena, país", de: "Nach Handlung, Szene, Land suchen", it: "Cerca per atto, scena, paese" },
  foot: { ja: "出典のある作法書・公式プロトコルを正本にし、ネットの俗説とは分けて収載しています。俗説は「俗説」と明示した上で、なぜ広まったかとあわせて見せます。「その国では絶対こう」という断定は、出典の範囲内でのみ書いています。", en: "Sourced etiquette books and official protocols are canonical here; internet folklore is kept separate and labelled as such. Absolute claims are made only within the scope of their sources.", ko: "출처 있는 작법서를 정본으로 하고 속설과 분리합니다.", es: "Los libros de etiqueta con fuente son canónicos; el folclore se separa y se etiqueta.", fr: "Les ouvrages d'étiquette sourcés font foi ; le folklore est séparé et étiqueté.", zh: "以有出处的礼仪书为正本，俗说分开标注。", zht: "以有出處的禮儀書為正本，俗說分開標註。", pt: "Livros de etiqueta com fonte são canónicos; o folclore é separado.", de: "Belegte Etikette-Bücher sind maßgeblich; Folklore wird getrennt gekennzeichnet.", it: "I libri di etichetta con fonte sono canonici; il folklore è separato." },
  t_scenes: { ja: "場面", en: "Scenes", ko: "장면", es: "Escenas", fr: "Scènes", zh: "场景", zht: "場景", pt: "Cenas", de: "Szenen", it: "Scene" },
  t_countries: { ja: "国から引く", en: "Countries", ko: "나라로 찾기", es: "Países", fr: "Pays", zh: "按国家", zht: "按國家", pt: "Países", de: "Länder", it: "Paesi" },
  t_compare: { ja: "国くらべ", en: "Compare", ko: "나라 비교", es: "Comparar", fr: "Comparer", zh: "国家对比", zht: "國家對比", pt: "Comparar", de: "Vergleich", it: "Confronto" },
  t_reverse: { ja: "逆引き", en: "Reverse lookup", ko: "역방향 검색", es: "Búsqueda inversa", fr: "Recherche inverse", zh: "反查", zht: "反查", pt: "Busca reversa", de: "Rückwärtssuche", it: "Ricerca inversa" },
  t_service: { ja: "サービス側", en: "Service side", ko: "서비스 측", es: "Lado del servicio", fr: "Côté service", zh: "服务方", zht: "服務方", pt: "Lado do serviço", de: "Serviceseite", it: "Lato servizio" },
  t_folk: { ja: "俗説の分離", en: "Myths vs sources", ko: "속설 분리", es: "Mitos y fuentes", fr: "Mythes et sources", zh: "俗说分离", zht: "俗說分離", pt: "Mitos e fontes", de: "Mythen und Quellen", it: "Miti e fonti" },
  t_lenses: { ja: "レンズ", en: "Lenses", ko: "렌즈", es: "Lentes", fr: "Lentilles", zh: "视角", zht: "視角", pt: "Lentes", de: "Linsen", it: "Lenti" },
  how: { ja: "やり方", en: "How", ko: "방법", es: "Cómo", fr: "Comment", zh: "做法", zht: "做法", pt: "Como", de: "Wie", it: "Come" },
  why: { ja: "なぜそうなのか", en: "Why", ko: "왜 그런가", es: "Por qué", fr: "Pourquoi", zh: "为什么", zht: "為什麼", pt: "Por quê", de: "Warum", it: "Perché" },
  view: { ja: "マナー学の視点", en: "An etiquette-studies view", ko: "예절학의 시점", es: "Punto de vista de los estudios de etiqueta", fr: "Point de vue des études d'étiquette", zh: "礼仪学视角", zht: "禮儀學視角", pt: "Ponto de vista dos estudos de etiqueta", de: "Blick der Etiketteforschung", it: "Punto di vista degli studi di galateo" },
  dont: { ja: "やってはいけない側", en: "What not to do", ko: "하면 안 되는 쪽", es: "Qué no hacer", fr: "À éviter", zh: "不可做的一面", zht: "不可做的一面", pt: "O que não fazer", de: "Was man nicht tut", it: "Cosa non fare" },
  grade: { ja: "場面の格", en: "Formality", ko: "격식", es: "Formalidad", fr: "Formalité", zh: "场合等级", zht: "場合等級", pt: "Formalidade", de: "Formellität", it: "Formalità" },
  exception: { ja: "例外と現代の変化", en: "Exceptions & today", ko: "예외와 현대의 변화", es: "Excepciones y hoy", fr: "Exceptions et aujourd'hui", zh: "例外与现代变化", zht: "例外與現代變化", pt: "Exceções e hoje", de: "Ausnahmen & heute", it: "Eccezioni e oggi" },
  scope: { ja: "適用範囲", en: "Scope", ko: "적용 범위", es: "Ámbito", fr: "Portée", zh: "适用范围", zht: "適用範圍", pt: "Âmbito", de: "Geltungsbereich", it: "Ambito" },
  source: { ja: "出典", en: "Source", ko: "출처", es: "Fuente", fr: "Source", zh: "出处", zht: "出處", pt: "Fonte", de: "Quelle", it: "Fonte" },
  verify: { ja: "検証状態", en: "Verification", ko: "검증 상태", es: "Verificación", fr: "Vérification", zh: "验证状态", zht: "驗證狀態", pt: "Verificação", de: "Prüfstatus", it: "Verifica" },
  today: { ja: "今日の場面", en: "Today's scene", ko: "오늘의 장면", es: "Escena de hoy", fr: "Scène du jour", zh: "今日场景", zht: "今日場景", pt: "Cena de hoje", de: "Szene des Tages", it: "Scena di oggi" },
  all: { ja: "すべて", en: "All", ko: "전체", es: "Todo", fr: "Tout", zh: "全部", zht: "全部", pt: "Tudo", de: "Alle", it: "Tutto" },
  rulesUnit: { ja: "件のルール", en: "rules", ko: "개의 규칙", es: "reglas", fr: "règles", zh: "条规则", zht: "條規則", pt: "regras", de: "Regeln", it: "regole" },
  countriesUnit: { ja: "か国・地域", en: "countries & regions", ko: "개국·지역", es: "países y regiones", fr: "pays et régions", zh: "个国家与地区", zht: "個國家與地區", pt: "países e regiões", de: "Länder & Regionen", it: "paesi e regioni" },
  compareUnit: { ja: "件の国別対比", en: "cross-country contrasts", ko: "건의 국가별 대비", es: "contrastes entre países", fr: "contrastes entre pays", zh: "组国家对比", zht: "組國家對比", pt: "contrastes entre países", de: "Länderkontraste", it: "contrasti tra paesi" },
  serviceUnit: { ja: "件のサービス側の作法", en: "service-side protocols", ko: "건의 서비스 작법", es: "protocolos de servicio", fr: "protocoles de service", zh: "项服务方作法", zht: "項服務方作法", pt: "protocolos de serviço", de: "Serviceprotokolle", it: "protocolli di servizio" },
  folkUnit: { ja: "件の俗説を分離", en: "myths separated", ko: "건의 속설 분리", es: "mitos separados", fr: "mythes séparés", zh: "条俗说已分离", zht: "條俗說已分離", pt: "mitos separados", de: "Mythen getrennt", it: "miti separati" },
  sceneCol: { ja: "場面", en: "Scene", ko: "장면", es: "Escena", fr: "Scène", zh: "场景", zht: "場景", pt: "Cena", de: "Szene", it: "Scena" },
  cmpHint: { ja: "同じ場面でも、国が変われば正解が逆転します。違いそのものがこの図鑑の主役です。", en: "The same scene can have opposite answers in different countries. The differences themselves are the point.", ko: "같은 장면도 나라에 따라 정답이 뒤집힙니다.", es: "La misma escena puede tener respuestas opuestas según el país.", fr: "La même scène peut avoir des réponses opposées selon le pays.", zh: "同一场景在不同国家答案可能相反。", zht: "同一場景在不同國家答案可能相反。", pt: "A mesma cena pode ter respostas opostas por país.", de: "Dieselbe Szene kann je nach Land entgegengesetzte Antworten haben.", it: "La stessa scena può avere risposte opposte per paese." },
  svcHint: { ja: "客として知るマナーとは分けて収載する、サービスする側の作法。テーブルサービスの順序、ワイン、言葉遣いの格、ホテルの実務。", en: "Protocols for the serving side, kept separate from guest manners: service order, wine, language register, hotel practice.", ko: "손님 매너와 분리한 서비스 측의 작법.", es: "Protocolos del lado del servicio, separados de los modales del invitado.", fr: "Protocoles du côté service, séparés des manières des invités.", zh: "与客人礼仪分开的服务方作法。", zht: "與客人禮儀分開的服務方作法。", pt: "Protocolos do lado do serviço, separados das maneiras do convidado.", de: "Protokolle der Serviceseite, getrennt von Gästemanieren.", it: "Protocolli del lato servizio, separati dalle maniere degli ospiti." },
  folkHint: { ja: "ネットで広まる「作法」のうち、作法書に根拠のないものを判定つきで分離しています。俗説であること自体が学びになります。", en: "Widely shared 'manners' with no basis in etiquette books, separated with verdicts. Knowing a myth is a myth is itself the lesson.", ko: "작법서에 근거 없는 속설을 판정과 함께 분리했습니다.", es: "«Modales» muy difundidos sin base en libros de etiqueta, separados con veredicto.", fr: "Des « manières » très diffusées sans base dans les ouvrages d'étiquette, séparées avec verdict.", zh: "将无礼仪书依据的流行“礼仪”附判定分离。", zht: "將無禮儀書依據的流行「禮儀」附判定分離。", pt: "«Maneiras» difundidas sem base em livros de etiqueta, separadas com veredito.", de: "Verbreitete «Manieren» ohne Grundlage in Etikette-Büchern, mit Urteil getrennt.", it: "«Maniere» diffuse senza base nei libri di etichetta, separate con verdetto." },
  myth: { ja: "俗説", en: "The myth", ko: "속설", es: "El mito", fr: "Le mythe", zh: "俗说", zht: "俗說", pt: "O mito", de: "Der Mythos", it: "Il mito" },
  official: { ja: "公式・作法書", en: "What sources say", ko: "공식·작법서", es: "Lo que dicen las fuentes", fr: "Ce que disent les sources", zh: "正式说法", zht: "正式說法", pt: "O que dizem as fontes", de: "Was die Quellen sagen", it: "Cosa dicono le fonti" },
  revHint: { ja: "行為や疑問の言葉から引く逆引き。タップで答えが開きます。", en: "Look manners up by the act or the question. Tap to open the answer.", ko: "행동과 의문으로 찾는 역방향 검색.", es: "Busca por el acto o la pregunta.", fr: "Recherchez par l'acte ou la question.", zh: "按行为或疑问反查。", zht: "按行為或疑問反查。", pt: "Busque pelo ato ou pela pergunta.", de: "Nach Handlung oder Frage nachschlagen.", it: "Cerca per atto o domanda." }
};
window.__STUDIO_DICT__ = I18N;
let LANG = "ja";
try { LANG = localStorage.getItem("studio-lang") || "ja"; } catch (e) {}
const t = k => (I18N[k] && (I18N[k][LANG] || I18N[k].en || I18N[k].ja)) || k;
const LSFX = { en: "En", ko: "Ko", es: "Es", fr: "Fr", zh: "Zh", zht: "Zht", pt: "Pt", de: "De", it: "It" };
const L = (o, f) => { if (!o) return ""; if (LANG === "ja") return o[f] || ""; const s = LSFX[LANG]; return (s && o[f + s]) || o[f + "En"] || o[f] || ""; };
const LA = (o, f) => { if (!o) return []; if (LANG === "ja") return o[f] || []; const s = LSFX[LANG]; return (s && o[f + s]) || o[f + "En"] || o[f] || []; };

let curTab = "scenes", query = "", sceneFilter = 0, subFilter = "";
let chipsOpen = false; /* filter fold (2026-12-29): scene chips start folded behind a summary row */
let todayPick = null; /* daily spotlight pick, set in render() (2026-12-26) */

function fld(label, val, cls) {
  if (!val) return "";
  return `<div class="fld ${cls || ""}"><h5>${esc(label)}</h5><p>${esc(val)}</p></div>`;
}
function ruleBody(r) {
  return `
    <span class="cnc" style="display:block">${esc(L(r, "conclusion"))}</span>
    <span class="fig"><span class="figp do"><img src="https://christopher-studio-assets.pages.dev/manner/img/rules/${esc(r.id)}-do.jpg" alt="" loading="lazy"><span class="figcap"><span class="mk mk-do"></span>${esc(t("how"))}</span></span><span class="figp dont"><img src="https://christopher-studio-assets.pages.dev/manner/img/rules/${esc(r.id)}-dont.jpg" alt="" loading="lazy"><span class="figcap"><span class="mk mk-dont"></span>${esc(t("dont"))}</span></span></span>
    ${fld(t("how"), L(r, "how"))}${fld(t("why"), L(r, "why"))}${fld(t("dont"), L(r, "dont"), "dont")}
    ${fld(t("grade"), L(r, "grade"))}${fld(t("exception"), L(r, "exception"))}${fld(t("scope"), L(r, "scope"))}
    ${fld(t("view"), L(r, "view"))}
    ${window.__flipMannerHtml ? window.__flipMannerHtml(r) : ""}
    <div class="fld"><h5>${esc(t("source"))} / ${esc(t("verify"))}</h5><p class="src">${esc(L(r, "source"))} ／ ${esc(L(r, "verify"))}</p></div>
   `;
}
function ruleCard(r) {
  /* speed overhaul 2026-12-31: the detail body is built on first open
     (see the toggle listener below) instead of for all 293 rules during
     the initial render. The body markup is byte-identical — only its
     construction timing moved. */
  return `<details class="rule" data-rid="${esc(r.id)}">
   <summary><span class="ttl">${esc(L(r, "title"))}</span>
   <span class="meta"><span class="tag scene">${esc(L(r, "sceneName"))}</span>${r.sub ? `<span class="tag sub">${esc(L(r, "sub"))}</span>` : ""}
   ${r.scope ? `<span class="tag">${esc(L(r, "scope"))}</span>` : ""}${r.grade ? `<span class="tag">${esc(L(r, "grade"))}</span>` : ""}</span>
</summary>
   <div class="body" data-lazybody="1"></div></details>`;
}
document.addEventListener("toggle", function (e) {
  const det = e.target;
  if (!det || !det.open || !det.classList || !det.classList.contains("rule")) return;
  const body = det.querySelector(".body[data-lazybody]");
  if (!body) return;
  const r = (window.MANNER_DATA.rules || []).find(x => x.id === det.getAttribute("data-rid"));
  if (!r) return;
  body.removeAttribute("data-lazybody");
  body.innerHTML = ruleBody(r);
}, true);
function matchQ(r) {
  if (!query) return true;
  const q = query.toLowerCase();
  return Object.values(r).filter(v => typeof v === "string").join(" ").toLowerCase().includes(q);
}
function renderScenes() {
  const scenes = [...new Set(D.rules.map(r => r.scene))].sort((a, b) => a - b);
  const chips = [`<button class="fchip" data-scene="0" aria-pressed="${sceneFilter === 0}">${esc(t("all"))} (${D.rules.length})</button>`]
    .concat(scenes.map(n => {
      const nm = L(D.rules.find(r => r.scene === n), "sceneName");
      const cnt = D.rules.filter(r => r.scene === n).length;
      return `<button class="fchip" data-scene="${n}" aria-pressed="${sceneFilter === n}">${esc(nm)} (${cnt})</button>`;
    })).join("");
  let subs = "";
  if (sceneFilter === 12) {
    const cats = [...new Set(D.rules.filter(r => r.scene === 12).map(r => r.sub).filter(Boolean))];
    subs = `<div class="chips">${[`""`, ...cats].map(c => `<button class="fchip" data-sub="${esc(c)}" aria-pressed="${subFilter === c}">${esc(c ? (L(D.rules.find(r => r.sub === c), "sub") || c) : t("all"))} (${c ? D.rules.filter(r => r.scene === 12 && r.sub === c).length : D.rules.filter(r => r.scene === 12).length})</button>`).join("")}</div>`;
  }
  const list = D.rules.filter(r => (sceneFilter === 0 || r.scene === sceneFilter) && (!subFilter || r.sub === subFilter) && matchQ(r));
  let head = "";
  if (!query && sceneFilter === 0) {
    head = `<div class="entgrid">` + scenes.map(n => {
      const nm = L(D.rules.find(r => r.scene === n), "sceneName");
      const cnt = D.rules.filter(r => r.scene === n).length;
      return `<button class="ent" data-scene="${n}"><img src="https://christopher-studio-assets.pages.dev/manner/img/ent/ENT-S${String(n).padStart(2, "0")}.jpg" alt="" loading="lazy"><span class="en">${esc(nm)}<span class="ec"> — ${cnt}</span></span></button>`;
    }).join("") + `</div>`;
  } else if (sceneFilter > 0) {
    head = `<span class="afit entbanner-wrap"><img class="entbanner" src="https://christopher-studio-assets.pages.dev/manner/img/ent/ENT-S${String(sceneFilter).padStart(2, "0")}.jpg" alt=""></span>`;
  }
  const selName = sceneFilter === 0 ? t("all") : (L(D.rules.find(r => r.scene === sceneFilter), "sceneName") || "");
  const selCnt = sceneFilter === 0 ? D.rules.length : D.rules.filter(r => r.scene === sceneFilter).length;
  let fsum = `${esc(t("t_scenes"))}: ${esc(selName)} (${selCnt})`;
  if (subFilter) {
    const subName = L(D.rules.find(r => r.sub === subFilter), "sub") || subFilter;
    const subCnt = D.rules.filter(r => r.scene === 12 && r.sub === subFilter).length;
    fsum += ` · ${esc(subName)} (${subCnt})`;
  }
  return `<button type="button" class="ffold" id="sceneFold" aria-expanded="${chipsOpen}"><span class="ffold-sum">${fsum}</span><span class="ffold-car"></span></button>` +
    `<div class="ffold-body"${chipsOpen ? "" : ' style="display:none"'}><div class="chips">${chips}</div>${subs}</div>${head}` +
    (list.length ? list.map(ruleCard).join("") : `<p class="empty">—</p>`);
}
function renderCountries() {
  return D.countries.map(c => `<details class="ccard"><summary><h3>${esc(L(c, "name"))}</h3><span class="ccount">${c.items.length}</span></summary><span class="afit cimg-wrap"><img class="cimg" src="https://christopher-studio-assets.pages.dev/manner/img/ent/${encodeURIComponent("ENT-C-" + c.name + ".jpg")}" alt="" loading="lazy"></span>
    ${c.items.map(i => `<p class="it"><b>${esc(L(i, "topic"))}</b>：${esc(L(i, "text"))}</p>`).join("")}</details>`).join("");
}
function renderCompare() {
  return `<p class="secsub">${esc(t("cmpHint"))}</p><div class="cwrap"><table class="cmp">
   <tr><th>#</th><th>${esc(t("sceneCol"))}</th><th>A</th><th>B</th></tr>
   ${D.compares.map(c => `<tr><td>${esc(c.id)}</td><td>${esc(L(c, "scene"))}</td><td>${esc(L(c, "a"))}</td><td>${esc(L(c, "b"))}</td></tr>`).join("")}
   </table></div>`;
}
function renderReverse() {
  const list = D.reverse.filter(x => !query || Object.values(x).filter(v => typeof v === "string").join(" ").toLowerCase().includes(query.toLowerCase()));
  return `<p class="secsub">${esc(t("revHint"))}</p>` + list.map(x =>
    `<details class="rev"><summary style="cursor:pointer;list-style:none"><span class="q">${esc(L(x, "q"))}</span> <span class="tg">${esc(L(x, "tags"))}</span></summary>
     <p class="a">${esc(L(x, "answer"))}</p></details>`).join("");
}
function renderService() {
  return `<p class="secsub">${esc(t("svcHint"))}</p>` + D.service.map(s =>
    `<details class="rule"><summary><span class="ttl">${esc(s.id)}. ${esc(L(s, "title"))}</span></summary>
     <div class="body">${LA(s, "body").map(b => `<div class="fld"><p>${esc(b)}</p></div>`).join("")}
     ${s.source ? `<div class="fld"><h5>${esc(t("source"))}</h5><p class="src">${esc(L(s, "source"))}</p></div>` : ""}</div></details>`).join("");
}
function renderFolk() {
  return `<p class="secsub">${esc(t("folkHint"))}</p>` + D.folk.map(f =>
    `<details class="folk"><summary>${esc(L(f, "title"))}</summary><div class="body">
     ${f.verdict ? `<span class="vd">${esc(L(f, "verdict"))}</span>` : ""}
     <div class="fld"><h5>${esc(t("myth"))}</h5><p>${esc(L(f, "myth"))}</p></div>
     <div class="fld"><h5>${esc(t("official"))}</h5><p>${esc(L(f, "official"))}</p></div>
     <div class="fld"><h5>${esc(t("source"))}</h5><p class="src">${esc(L(f, "source"))}</p></div></div></details>`).join("");
}
function renderLenses() {
  const cards = [
    { tag: "LENS — NEW", h: "子どもの視点／外国人の視点（自国のマナーの奇妙さ）", hEn: "The child's viewpoint / The foreigner's viewpoint (the strangeness of one's own manners)", hKo: "아이의 시점 / 외국인의 시점 (자기 매너의 낯섦)", hEs: "El punto de vista del niño / El punto de vista del extranjero (la extrañeza de los propios modales)", hFr: "Le point de vue de l'enfant / Le point de vue de l'étranger (l'étrangeté de ses propres manières)", hZh: "孩子的视角 / 外国人的视角（自身礼仪的陌生感）", hZht: "孩子的視角 / 外國人的視角（自身禮儀的陌生感）", hPt: "O ponto de vista da criança / O ponto de vista do estrangeiro (a estranheza das próprias maneiras)", hDe: "Die Sicht des Kindes / Die Sicht des Ausländers (die Fremdheit der eigenen Manieren)", hIt: "Il punto di vista del bambino / Il punto di vista dello straniero (la stranezza delle proprie buone maniere)", p: "マナーは内側からは「当たり前」に見え、外側からは「なぜ？」に見えます。その「なぜ？」は、理由を持つ作法と持たない作法を仕分ける最良のテストです。日本の作法の多くは「他人に迷惑をかけない」の一語で説明でき、子どもの「なぜ靴を脱ぐの？」に答えられます。一方で「お辞儀ハンコ」のような、理由を説明できない慣行は外から「謎ルール」と呼ばれます。子どもに説明できる言葉で理由を持っているか——それが作法の健全性のテストです。麺をすする音、箸のタブー（葬儀の連想）、お辞儀の角度の体系は、この視点の代表例として各ルールに宿しています。", pEn: "Manners look 'natural' from the inside and 'why?' from the outside. That 'why?' is the best test for sorting manners that have a reason from those that do not. Many Japanese manners can be explained in a single phrase — 'not causing trouble for others' — and that answers a child's 'Why do we take our shoes off?' By contrast, practices whose reason cannot be explained, such as 'ojigi hanko,' are called 'mystery rules' from the outside. Whether a manner has a reason that can be put into words a child can understand — that is the test of its soundness. The sound of slurping noodles, chopstick taboos (associations with funerals), and the system of bowing angles live in each rule as representative examples of this viewpoint.", pKo: "매너는 안쪽에서 보면 '자연스럽게' 보이고, 바깥쪽에서 보면 '왜?'로 보인다. 그 '왜?'는 이유가 있는 매너와 없는 매너를 가르는 가장 좋은 시험이다. 일본의 많은 매너는 '다른 사람에게 폐를 끼치지 않기'라는 한마디로 설명할 수 있고, 이것이 아이의 '왜 신발을 벗어?'라는 질문에 답한다. 반면 'ojigi hanko'처럼 이유를 설명할 수 없는 관행은 바깥쪽에서 '미스터리 룰'이라 불린다. 아이가 이해할 수 있는 말로 이유를 댈 수 있는 매너인가 — 그것이 그 매너의 건전함을 가르는 시험이다. 면을 후루룩 먹는 소리, 젓가락 금기 (장례와의 연상), 절의 각도 체계가 각 규칙 안에 이 시점의 대표 사례로 살아 있다.", pEs: "Los modales se ven «naturales» desde dentro y «¿por qué?» desde fuera. Ese «¿por qué?» es la mejor prueba para distinguir los modales que tienen una razón de los que no la tienen. Muchos modales japoneses pueden explicarse con una sola frase —«no causar molestias a los demás»— y eso responde al «¿Por qué nos quitamos los zapatos?» de un niño. En cambio, prácticas cuya razón no puede explicarse, como el «ojigi hanko», son llamadas «reglas misteriosas» desde fuera. Que un modal tenga o no una razón que pueda expresarse con palabras que un niño entienda: esa es la prueba de su solidez. El sonido al sorber los fideos, los tabúes con los palillos (asociaciones con los funerales) y el sistema de ángulos de reverencia viven en cada regla como ejemplos representativos de este punto de vista.", pFr: "Les manières semblent « naturelles » de l'intérieur et « pourquoi ? » de l'extérieur. Ce « pourquoi ? » est le meilleur test pour distinguer les manières qui ont une raison de celles qui n'en ont pas. Beaucoup de manières japonaises peuvent s'expliquer en une seule phrase — « ne pas causer de gêne aux autres » — et cela répond au « Pourquoi enlève-t-on ses chaussures ? » d'un enfant. À l'inverse, les pratiques dont on ne peut expliquer la raison, comme « ojigi hanko », sont qualifiées de « règles mystérieuses » de l'extérieur. Qu'une manière ait une raison qui puisse être formulée avec des mots qu'un enfant peut comprendre — voilà le test de sa solidité. Le bruit d'aspiration des nouilles, les tabous des baguettes (associations avec les funérailles) et le système des angles de courbette vivent dans chaque règle comme des exemples représentatifs de ce point de vue.", pZh: "礼仪从内部看显得'自然'，从外部看则是'为什么？'。这个'为什么？'是区分有理由的礼仪与没有理由的礼仪的最佳检验。许多日本礼仪可以用一句话解释——'不给别人添麻烦'——这也回答了孩子的'我们为什么要脱鞋？'。相比之下，无法解释理由的做法，例如'ojigi hanko'，从外部被称为'神秘规则'。一项礼仪是否有能用孩子也能理解的话说清楚的理由——这就是检验其合理性的标准。吃面条的吸溜声、筷子禁忌（与葬礼的联想）以及鞠躬角度的体系，作为这一视角的代表性例子，存在于每条规则之中。", pZht: "禮儀從內部看來「理所當然」，從外部看來卻是「為什麼？」。這個「為什麼？」是區分有理由的禮儀與沒有理由的禮儀的最佳檢驗。許多日本禮儀都能用一句話說明——「不給他人添麻煩」——這也能回答孩子問的「為什麼要脫鞋？」。相對地，像「ojigi hanko」這類無法說明理由的做法，從外部看來被稱為「神秘規則」。一項禮儀是否有能用孩子也懂的話說明的理由——這就是檢驗其健全性的標準。吃麵的吸吮聲、筷子禁忌（與喪禮的聯想），以及鞠躬角度的制度，都作為此視角的代表例子存在於各項規則之中。", pPt: "As maneiras parecem 'naturais' por dentro e 'por quê?' por fora. Esse 'por quê?' é o melhor teste para separar maneiras que têm uma razão daquelas que não têm. Muitas maneiras japonesas podem ser explicadas em uma única frase — 'não causar problemas aos outros' — e isso responde ao 'Por que tiramos os sapatos?' de uma criança. Em contraste, práticas cuja razão não pode ser explicada, como 'ojigi hanko', são chamadas de 'regras misteriosas' por quem vê de fora. Se uma maneira tem uma razão que pode ser expressa em palavras que uma criança entende — esse é o teste da sua solidez. O som de sorver macarrão, os tabus com hashis (associações com funerais) e o sistema de ângulos de reverência vivem em cada regra como exemplos representativos desse ponto de vista.", pDe: "Manieren wirken von innen ‚natürlich‘ und von außen als ‚Warum?‘. Dieses ‚Warum?‘ ist der beste Test, um Manieren mit einem Grund von solchen ohne Grund zu unterscheiden. Viele japanische Manieren lassen sich mit einem einzigen Satz erklären — ‚anderen keine Umstände machen‘ — und das beantwortet die Frage eines Kindes: ‚Warum ziehen wir die Schuhe aus?‘ Demgegenüber werden Praktiken, deren Grund sich nicht erklären lässt, wie das ‚ojigi hanko‘, von außen als ‚rätselhafte Regeln‘ bezeichnet. Ob eine Manier einen Grund hat, der sich so formulieren lässt, dass ein Kind ihn versteht — das ist der Test für ihre Stimmigkeit. Das Geräusch beim Nudelschlürfen, Essstäbchen-Tabus (Assoziationen mit Beerdigungen) und das System der Verbeugungswinkel leben in jeder Regel als repräsentative Beispiele dieser Sichtweise.", pIt: "Le buone maniere sembrano 'naturali' dall'interno e 'perché?' dall'esterno. Quel 'perché?' è il miglior criterio per distinguere le maniere che hanno una ragione da quelle che non ce l'hanno. Molte maniere giapponesi si possono spiegare con una sola frase — 'non dare fastidio agli altri' — e questo risponde al 'Perché ci togliamo le scarpe?' di un bambino. Al contrario, pratiche di cui non si riesce a spiegare la ragione, come l''ojigi hanko', dall'esterno vengono chiamate 'regole misteriose'. Che una maniera abbia o meno una ragione esprimibile a parole comprensibili a un bambino — questo è il criterio della sua solidità. Il rumore nel sorbire i noodles, i tabù delle bacchette (associazioni con i funerali) e il sistema degli angoli dell'inchino vivono in ciascuna regola come esempi rappresentativi di questo punto di vista.", src: "Discover Japan（外国人向け作法解説）／JNTO ガイド群／海外の反応の整理記事（二次資料の一致）", srcEn: "Discover Japan (explaining manners for foreigners) / JNTO guides / Articles compiling reactions from abroad (agreement among secondary sources)", srcKo: "Discover Japan (외국인을 위한 매너 해설) / JNTO 가이드 / 해외 반응을 모은 기사 (2차 출처 간 일치)", srcEs: "Discover Japan (explicar los modales para extranjeros) / Guías de JNTO / Artículos que recopilan reacciones del extranjero (acuerdo entre fuentes secundarias)", srcFr: "Discover Japan (expliquer les manières aux étrangers) / Guides JNTO / Articles compilant des réactions venues de l'étranger (accord entre sources secondaires)", srcZh: "Discover Japan（为外国人讲解礼仪） / JNTO 指南 / 汇总海外反应的文章（二手来源之间的一致）", srcZht: "Discover Japan（為外國人說明禮儀） / JNTO 指南 / 彙整海外反應的文章（二級來源之間的一致）", srcPt: "Discover Japan (explicando maneiras para estrangeiros) / Guias da JNTO / Artigos que compilam reações do exterior (concordância entre fontes secundárias)", srcDe: "Discover Japan (Manieren für Ausländer erklärt) / JNTO-Führer / Artikel, die Reaktionen aus dem Ausland zusammenstellen (Übereinstimmung unter Sekundärquellen)", srcIt: "Discover Japan (spiegare le maniere agli stranieri) / Guide JNTO / Articoli che raccolgono reazioni dall'estero (accordo tra fonti secondarie)" },
    { tag: "LENS — NEW", h: "廃れたマナーの視点（昔は必須で今は消えた作法）", hEn: "The viewpoint of manners that have fallen out of use (manners once essential, now gone)", hKo: "사라진 매너의 시점 (한때 필수였으나 지금은 사라진 매너)", hEs: "El punto de vista de los modales que han caído en desuso (modales antes esenciales, hoy desaparecidos)", hFr: "Le point de vue des manières tombées en désuétude (des manières autrefois essentielles, aujourd'hui disparues)", hZh: "已不再使用的礼仪的视角（曾经必不可少、如今已经消失的礼仪）", hZht: "已不再使用的禮儀的視角（曾經不可或缺、如今已消失的禮儀）", hPt: "O ponto de vista das maneiras que caíram em desuso (maneiras antes essenciais, agora desaparecidas)", hDe: "Die Sichtweise von Manieren, die außer Gebrauch gefallen sind (Manieren, die einst unverzichtbar waren und heute verschwunden sind)", hIt: "Il punto di vista delle maniere cadute in disuso (maniere un tempo essenziali, oggi scomparse)", p: "名刺の前身 calling card は、角の折り方で訪問・弔意・別れを伝える符号体系でしたが、電話の普及で消えました。帽子をかしぐ挨拶の「文法」、ヴィクトリア朝の喪服の時間割（第一次大戦で維持不能に）、付き添い、ダンスカード——消えた理由はほぼ常に、技術の変化か維持コストの崩壊です。現行の作法も同じ力で消えうる。エスカレーターの片側空け（ルール 11-20）は、公式推奨の逆転で「廃れつつある作法」を現在進行形で観察できる例です。", pEn: "The calling card, predecessor of the business card, was a code system in which the way a corner was folded conveyed a visit, condolences, or a farewell, but it disappeared with the spread of the telephone. The 'grammar' of tipping one's hat in greeting, the timetable of Victorian mourning dress (made impossible to maintain by the First World War), chaperones, dance cards — the reason they disappeared is almost always a change in technology or the collapse of the cost of maintaining them. Today's manners can disappear under the same forces. Leaving one side of an escalator open (Rules 11-20) is an example where an official recommendation has reversed, letting us observe a 'manner falling out of use' in progress.", pKo: "명함의 전신인 방문 카드는 모서리를 접는 방식으로 방문, 조의, 작별을 전하는 코드 체계였으나 전화의 보급과 함께 사라졌다. 인사로 모자를 살짝 드는 '문법', 빅토리아 시대 상복의 시간표 (제1차 세계대전으로 유지가 불가능해짐), 샤프롱, 댄스 카드 — 이들이 사라진 이유는 거의 항상 기술의 변화이거나 유지 비용의 붕괴이다. 오늘의 매너도 같은 힘 아래 사라질 수 있다. 에스컬레이터의 한쪽을 비우는 것 (규칙 11-20)은 공식 권고가 뒤집힌 사례로, '사라져 가는 매너'가 진행 중인 모습을 관찰할 수 있게 한다.", pEs: "La tarjeta de visita, predecesora de la tarjeta de negocios, era un sistema de códigos en el que la forma de doblar una esquina transmitía una visita, condolencias o una despedida, pero desapareció con la difusión del teléfono. La «gramática» de tocarse el sombrero al saludar, el calendario del luto victoriano (imposible de mantener por la Primera Guerra Mundial), las carabinas, las tarjetas de baile: la razón de su desaparición es casi siempre un cambio tecnológico o el colapso del coste de mantenerlos. Los modales de hoy pueden desaparecer por las mismas fuerzas. Dejar libre un lado de la escalera mecánica (Reglas 11-20) es un ejemplo en el que una recomendación oficial se ha invertido, lo que nos permite observar en curso un «modal que cae en desuso».", pFr: "La carte de visite, prédécesseur de la carte professionnelle, était un système de codes où la façon de plier un coin transmettait une visite, des condoléances ou un adieu, mais elle a disparu avec la diffusion du téléphone. La « grammaire » du salut en soulevant son chapeau, le calendrier des tenues de deuil victoriennes (rendu impossible à maintenir par la Première Guerre mondiale), les chaperons, les carnets de bal — la raison de leur disparition est presque toujours un changement technologique ou l'effondrement du coût de leur maintien. Les manières d'aujourd'hui peuvent disparaître sous les mêmes forces. Laisser un côté d'un escalator libre (Règles 11-20) est un exemple où une recommandation officielle s'est inversée, nous permettant d'observer une « manière en train de tomber en désuétude ».", pZh: "名片的前身——拜访名片，曾是一套密码系统，通过折起一角的方式传达拜访、吊唁或告别，但随着电话的普及而消失。打招呼时摘帽致意的'语法'、维多利亚时代丧服的时间表（因第一次世界大战而无法维持）、陪护人、舞会卡——它们消失的原因几乎总是技术的变化，或维持它们的成本崩溃。今天的礼仪也可能在同样的力量下消失。为自动扶梯留出一侧（规则 11-20）就是一个官方建议已经逆转的例子，让我们能观察到一项'正在退出使用的礼仪'。", pZht: "名片的前身 calling card 是一套符碼系統，折起一角的方式能傳達拜訪、弔唁或告別之意，但隨著電話普及而消失。問候時摘帽致意的「文法」、維多利亞時代喪服的時間表（因第一次世界大戰而無法維持）、陪伴人、舞會卡——它們消失的原因，幾乎總是技術變遷，或維持成本的崩解。今日的禮儀也可能在相同力量下消失。讓電扶梯空出一側（規則 11-20）就是官方建議已經逆轉的例子，讓我們能觀察「禮儀逐漸不再使用」的進行過程。", pPt: "O cartão de visita, predecessor do cartão comercial, era um sistema de códigos em que a forma de dobrar um canto transmitia uma visita, condolências ou uma despedida, mas desapareceu com a difusão do telefone. A 'gramática' de levantar o chapéu em cumprimento, o calendário do vestuário de luto vitoriano (tornado impossível de manter pela Primeira Guerra Mundial), acompanhantes, cartões de dança — a razão do seu desaparecimento é quase sempre uma mudança na tecnologia ou o colapso do custo de mantê-los. As maneiras de hoje podem desaparecer sob as mesmas forças. Deixar um lado de uma escada rolante aberto (Regras 11-20) é um exemplo em que uma recomendação oficial se inverteu, permitindo-nos observar uma 'maneira caindo em desuso' em andamento.", pDe: "Die Visitenkarte, Vorläuferin der Geschäftskarte, war ein Codesystem, bei dem die Art, wie eine Ecke gefaltet war, einen Besuch, Beileid oder einen Abschied übermittelte, doch sie verschwand mit der Verbreitung des Telefons. Die ‚Grammatik‘ des Hutziehens zur Begrüßung, der Zeitplan der viktorianischen Trauerkleidung (durch den Ersten Weltkrieg unmöglich aufrechtzuerhalten), Anstandsdamen, Tanzkarten — der Grund für ihr Verschwinden ist fast immer ein Wandel der Technik oder der Zusammenbruch der Kosten ihrer Aufrechterhaltung. Die heutigen Manieren können unter denselben Kräften verschwinden. Eine Seite einer Rolltreppe freizulassen (Regeln 11-20) ist ein Beispiel, bei dem sich eine offizielle Empfehlung umgekehrt hat, sodass wir eine ‚außer Gebrauch fallende Manier‘ im Entstehen beobachten können.", pIt: "La cartolina da visita, predecessora del biglietto da visita professionale, era un sistema di codici in cui il modo in cui si piegava un angolo comunicava una visita, le condoglianze o un addio, ma scomparve con la diffusione del telefono. La 'grammatica' del sollevarsi il cappello in segno di saluto, il calendario degli abiti da lutto vittoriani (reso impossibile da mantenere dalla Prima guerra mondiale), gli accompagnatori, i carnet di ballo — la ragione della loro scomparsa è quasi sempre un cambiamento tecnologico o il crollo del costo per mantenerli. Le maniere di oggi possono scomparire sotto le stesse forze. Lasciare libero un lato della scala mobile (Regole 11-20) è un esempio in cui una raccomandazione ufficiale si è invertita, permettendoci di osservare in corso una 'maniera che cade in disuso'.", src: "作法史の解説群（二次資料の一致）。詳細は知識ライブラリ lenses-supplement", srcEn: "Commentaries on the history of manners (agreement among secondary sources). For details, see the knowledge library, lenses-supplement", srcKo: "매너의 역사에 대한 해설 (2차 출처 간 일치). 자세한 내용은 지식 라이브러리, lenses-supplement 참조", srcEs: "Comentarios sobre la historia de los modales (acuerdo entre fuentes secundarias). Para más detalles, véase la biblioteca de conocimiento, lenses-supplement", srcFr: "Commentaires sur l'histoire des manières (accord entre sources secondaires). Pour plus de détails, voir la bibliothèque de connaissances, lenses-supplement", srcZh: "关于礼仪历史的解说（二手来源之间的一致）。详情见知识库，lenses-supplement", srcZht: "禮儀史的解說（二級來源之間的一致）。詳情請見知識庫 lenses-supplement", srcPt: "Comentários sobre a história das maneiras (concordância entre fontes secundárias). Para detalhes, ver a biblioteca de conhecimento, lenses-supplement", srcDe: "Kommentare zur Geschichte der Manieren (Übereinstimmung unter Sekundärquellen). Einzelheiten siehe Wissensbibliothek, lenses-supplement", srcIt: "Commenti sulla storia delle buone maniere (accordo tra fonti secondarie). Per i dettagli, vedi la biblioteca delle conoscenze, lenses-supplement" },
    { tag: "LENS A–F", h: "背景／受け手／サービス側／歴史／現代／外からの見方", hEn: "Background / Recipient / Service side / History / Present day / View from outside", hKo: "배경 / 받는 사람 / 서비스 측 / 역사 / 현재 / 바깥에서 본 모습", hEs: "Antecedentes / Destinatario / Parte del servicio / Historia / Actualidad / Vista desde fuera", hFr: "Contexte / Destinataire / Côté service / Histoire / Aujourd'hui / Vue de l'extérieur", hZh: "背景 / 接受方 / 服务方 / 历史 / 当今 / 外部视角", hZht: "背景 / 接受者 / 服務方 / 歷史 / 現今 / 外部視角", hPt: "Contexto / Destinatário / Lado do serviço / História / Dias atuais / Vista de fora", hDe: "Hintergrund / Empfänger / Serviceseite / Geschichte / Gegenwart / Blick von außen", hIt: "Contesto / Destinatario / Lato del servizio / Storia / Oggi / Vista dall'esterno", p: "既存の6レンズはルールカードの項目に宿しています：なぜそうなのか（背景・歴史）、やってはいけない側（受け手の感じ方）、例外と現代の変化（現代）、適用範囲（外からの相対化）、そして「サービス側」タブ全体がサービス側の見方です。", pEn: "The existing six lenses live in the items on the rule cards: why it is so (background and history), the side of what not to do (how the recipient feels), exceptions and present-day changes (present day), scope of application (relativized from outside), and the entire 'service side' tab is the service side's viewpoint.", pKo: "기존의 여섯 가지 렌즈는 규칙 카드의 항목 안에 살아 있다: 왜 그런가 (배경과 역사), 하지 말아야 할 것의 측면 (받는 사람이 어떻게 느끼는가), 예외와 현재의 변화 (현재), 적용 범위 (바깥에서 상대화한 것), 그리고 '서비스 측' 탭 전체가 서비스 측의 시점이다.", pEs: "Las seis lentes existentes viven en los elementos de las tarjetas de reglas: por qué es así (antecedentes e historia), la parte de lo que no hay que hacer (cómo se siente el destinatario), las excepciones y los cambios actuales (actualidad), el ámbito de aplicación (relativizado desde fuera), y toda la pestaña «parte del servicio» es el punto de vista de la parte del servicio.", pFr: "Les six points de vue existants vivent dans les éléments des cartes de règles : pourquoi il en est ainsi (contexte et histoire), le côté de ce qu'il ne faut pas faire (ce que ressent le destinataire), les exceptions et les changements actuels (aujourd'hui), le champ d'application (relativisé de l'extérieur), et tout l'onglet « côté service » est le point de vue du côté service.", pZh: "现有的六个视角存在于规则卡上的条目中：为什么如此（背景与历史）、不应做之事的一面（接受方的感受）、例外与当今的变化（当今）、适用范围（从外部相对化），而整个'服务方'标签页就是服务方的视角。", pZht: "現有的六個視角存在於規則卡的項目中：為何如此（背景與歷史）、不該做之事的一面（接受者的感受）、例外與現今的變化（現今）、適用範圍（從外部相對化），而整個「服務方」分頁就是服務方的視角。", pPt: "As seis lentes existentes vivem nos itens dos cartões de regras: por que é assim (contexto e história), o lado do que não fazer (como o destinatário se sente), exceções e mudanças atuais (dias atuais), âmbito de aplicação (relativizado de fora), e toda a aba 'lado do serviço' é o ponto de vista do lado do serviço.", pDe: "Die bestehenden sechs Perspektiven leben in den Einträgen auf den Regelkarten: warum es so ist (Hintergrund und Geschichte), die Seite dessen, was man nicht tun sollte (wie sich der Empfänger fühlt), Ausnahmen und Veränderungen in der Gegenwart (Gegenwart), der Geltungsbereich (von außen relativiert), und der gesamte Reiter ‚Serviceseite‘ ist die Sichtweise der Serviceseite.", pIt: "Le sei prospettive esistenti vivono nelle voci delle schede delle regole: perché è così (contesto e storia), il lato di ciò che non si deve fare (come si sente il destinatario), eccezioni e cambiamenti attuali (oggi), ambito di applicazione (relativizzato dall'esterno), e l'intera scheda 'lato del servizio' è il punto di vista del lato del servizio.", src: "設計書 §5", srcEn: "Design document §5", srcKo: "설계 문서 §5", srcEs: "Documento de diseño §5", srcFr: "Document de conception §5", srcZh: "设计文档 §5", srcZht: "設計文件 §5", srcPt: "Documento de design §5", srcDe: "Gestaltungsdokument §5", srcIt: "Documento di progetto §5" }
  ];
  return cards.map(c => `<div class="lenscard"><span class="tag2">${esc(c.tag)}</span><h3>${esc(L(c, "h"))}</h3><p>${esc(L(c, "p"))}</p><p class="src">${esc(t("source"))}: ${esc(L(c, "src"))}</p></div>`).join("");
}
const VIEWS = { scenes: renderScenes, countries: renderCountries, compare: renderCompare, reverse: renderReverse, service: renderService, folk: renderFolk, lenses: renderLenses };
/* stat chips act as tabs: tap a total to jump to the view that holds it.
   Delegated (the chips are re-rendered with #stats on every render). */
function statChipGo(st) {
  const b = document.querySelector(`.tab[data-tab="${st.dataset.go}"]`);
  if (b) b.click();
}
document.addEventListener("click", e => {
  const st = e.target.closest && e.target.closest("#stats .stat[data-go]");
  if (st) statChipGo(st);
});
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const st = e.target.closest && e.target.closest("#stats .stat[data-go]");
  if (st) { e.preventDefault(); statChipGo(st); }
});
function render() {
  $("#stats").innerHTML =
    `<span class="stat" data-go="scenes" role="button" tabindex="0"><b>${D.rules.length}</b> ${esc(t("rulesUnit"))}</span><span class="stat" data-go="countries" role="button" tabindex="0"><b>${D.countries.length}</b> ${esc(t("countriesUnit"))}</span>` +
    `<span class="stat" data-go="compare" role="button" tabindex="0"><b>${D.compares.length}</b> ${esc(t("compareUnit"))}</span><span class="stat" data-go="service" role="button" tabindex="0"><b>${D.service.length}</b> ${esc(t("serviceUnit"))}</span>` +
    `<span class="stat" data-go="folk" role="button" tabindex="0"><b>${D.folk.length}</b> ${esc(t("folkUnit"))}</span>`;
  const now = new Date();
  const pick = D.rules[Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5) % D.rules.length];
  $("#today").innerHTML = `<div class="card"><span class="lab">${esc(t("today"))} — ${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}</span>
    <div class="ttl">${esc(L(pick, "title"))}</div><div class="cnc">${esc(L(pick, "conclusion"))}</div></div>`;
  todayPick = pick;
  $("#tabs").innerHTML = Object.keys(VIEWS).map(k =>
    `<button class="tab" role="tab" data-tab="${k}" aria-selected="${k === curTab}">${esc(t("t_" + k))}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { curTab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); }));
  $("#main").innerHTML = `<section class="view on">${VIEWS[curTab]()}</section>`;
  document.querySelectorAll("[data-scene]").forEach(b => b.addEventListener("click", () => { sceneFilter = +b.dataset.scene; subFilter = ""; render(); }));
  document.querySelectorAll("[data-sub]").forEach(b => b.addEventListener("click", () => { subFilter = b.dataset.sub; render(); }));
  const sf = document.getElementById("sceneFold");
  if (sf) sf.addEventListener("click", () => { chipsOpen = !chipsOpen; render(); });
}
/* Daily spotlight landing (2026-12-26, STUDIO A/B/C rollout C): tapping
   the #today card lands on that rule's detail — switch to the scenes
   view, set its scene filter, open the rule and scroll it into view,
   so the picked knowledge is visible with no further operation. */
document.addEventListener("click", e => {
  const c = e.target.closest && e.target.closest("#today .card");
  if (!c || !todayPick) return;
  curTab = "scenes"; sceneFilter = todayPick.scene; subFilter = ""; query = "";
  const q = $("#q"); if (q) q.value = "";
  render();
  /* Poll for the rule element (the same pattern as the room's own
     ?card= deeplink receiver): other render passes triggered by the
     same tap can rebuild the list once, so keep opening the picked
     rule until it is open in the settled DOM. */
  const rid = todayPick.id;
  let n = 0;
  const t = setInterval(() => {
    n++;
    const det = document.querySelector('details.rule[data-rid="' + rid + '"]');
    if (det && !det.open) {
      det.open = true;
      det.style.scrollMarginTop = "84px";
      det.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if ((det && det.open) || n > 10) clearInterval(t);
  }, 250);
});
$("#q").addEventListener("input", e => {
  query = e.target.value.trim();
  if (curTab !== "scenes" && curTab !== "reverse") curTab = "scenes";
  render();
  const inp = $("#q"); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
});
function applyStatic(lang) {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n"), entry = I18N[key]; if (!entry) return;
    if (el.__slOrig === undefined) el.__slOrig = el.textContent;
    el.textContent = entry[lang] || entry.en || entry.ja || el.__slOrig;
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const entry = I18N[el.getAttribute("data-i18n-ph")]; if (!entry) return;
    if (el.__slPh === undefined) el.__slPh = el.getAttribute("placeholder") || "";
    el.setAttribute("placeholder", entry[lang] || entry.en || entry.ja || el.__slPh);
  });
}
window.__STUDIO_APPLY_LANG__ = function (lang) { LANG = lang; document.title = t("title"); render(); applyStatic(lang); };
render();
