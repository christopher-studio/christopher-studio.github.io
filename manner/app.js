"use strict";
const D = window.MANNER_DATA;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const I18N = {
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
const t = k => (I18N[k] && (I18N[k][LANG] || I18N[k].ja)) || k;

let curTab = "scenes", query = "", sceneFilter = 0, subFilter = "";

function fld(label, val, cls) {
  if (!val) return "";
  return `<div class="fld ${cls || ""}"><h5>${esc(label)}</h5><p>${esc(val)}</p></div>`;
}
function ruleCard(r) {
  return `<details class="rule" data-rid="${esc(r.id)}">
   <summary><span class="ttl">${esc(r.title)}</span>
   <span class="cnc" style="display:block">${esc(r.conclusion || "")}</span>
   <span class="meta"><span class="tag scene">${esc(r.sceneName)}</span>${r.sub ? `<span class="tag sub">${esc(r.sub)}</span>` : ""}
   ${r.scope ? `<span class="tag">${esc(r.scope)}</span>` : ""}${r.grade ? `<span class="tag">${esc(r.grade)}</span>` : ""}</span>
   <span class="fig"><span class="figp do"><img src="img/rules/${esc(r.id)}-do.jpg" alt="" loading="lazy"><span class="figcap"><span class="mk mk-do"></span>${esc(t("how"))}</span></span><span class="figp dont"><img src="img/rules/${esc(r.id)}-dont.jpg" alt="" loading="lazy"><span class="figcap"><span class="mk mk-dont"></span>${esc(t("dont"))}</span></span></span></summary>
   <div class="body">
    ${fld(t("how"), r.how)}${fld(t("why"), r.why)}${fld(t("dont"), r.dont, "dont")}
    ${fld(t("grade"), r.grade)}${fld(t("exception"), r.exception)}${fld(t("scope"), r.scope)}
    <div class="fld"><h5>${esc(t("source"))} / ${esc(t("verify"))}</h5><p class="src">${esc(r.source || "")} ／ ${esc(r.verify || "")}</p></div>
   </div></details>`;
}
function matchQ(r) {
  if (!query) return true;
  const q = query.toLowerCase();
  return (r.title + " " + (r.conclusion || "") + " " + (r.how || "") + " " + (r.why || "") + " " + r.sceneName + " " + (r.sub || "")).toLowerCase().includes(q);
}
function renderScenes() {
  const scenes = [...new Set(D.rules.map(r => r.scene))].sort((a, b) => a - b);
  const chips = [`<button class="fchip" data-scene="0" aria-pressed="${sceneFilter === 0}">${esc(t("all"))}</button>`]
    .concat(scenes.map(n => {
      const nm = D.rules.find(r => r.scene === n).sceneName;
      return `<button class="fchip" data-scene="${n}" aria-pressed="${sceneFilter === n}">${esc(nm)}</button>`;
    })).join("");
  let subs = "";
  if (sceneFilter === 12) {
    const cats = [...new Set(D.rules.filter(r => r.scene === 12).map(r => r.sub).filter(Boolean))];
    subs = `<div class="chips">${[`""`, ...cats].map(c => `<button class="fchip" data-sub="${esc(c)}" aria-pressed="${subFilter === c}">${esc(c || t("all"))}</button>`).join("")}</div>`;
  }
  const list = D.rules.filter(r => (sceneFilter === 0 || r.scene === sceneFilter) && (!subFilter || r.sub === subFilter) && matchQ(r));
  let head = "";
  if (!query && sceneFilter === 0) {
    head = `<div class="entgrid">` + scenes.map(n => {
      const nm = D.rules.find(r => r.scene === n).sceneName;
      const cnt = D.rules.filter(r => r.scene === n).length;
      return `<button class="ent" data-scene="${n}"><img src="img/ent/ENT-S${String(n).padStart(2, "0")}.jpg" alt="" loading="lazy"><span class="en">${esc(nm)}<span class="ec"> — ${cnt}</span></span></button>`;
    }).join("") + `</div>`;
  } else if (sceneFilter > 0) {
    head = `<img class="entbanner" src="img/ent/ENT-S${String(sceneFilter).padStart(2, "0")}.jpg" alt="">`;
  }
  return `<div class="chips">${chips}</div>${subs}${head}` +
    (list.length ? list.map(ruleCard).join("") : `<p class="empty">—</p>`);
}
function renderCountries() {
  return D.countries.map(c => `<div class="ccard"><img class="cimg" src="img/ent/${encodeURIComponent("ENT-C-" + c.name + ".jpg")}" alt="" loading="lazy"><h3>${esc(c.name)}</h3>
    ${c.items.map(i => `<p class="it"><b>${esc(i.topic)}</b>：${esc(i.text)}</p>`).join("")}</div>`).join("");
}
function renderCompare() {
  return `<p class="secsub">${esc(t("cmpHint"))}</p><div class="cwrap"><table class="cmp">
   <tr><th>#</th><th>${esc(t("sceneCol"))}</th><th>A</th><th>B</th></tr>
   ${D.compares.map(c => `<tr><td>${esc(c.id)}</td><td>${esc(c.scene)}</td><td>${esc(c.a)}</td><td>${esc(c.b)}</td></tr>`).join("")}
   </table></div>`;
}
function renderReverse() {
  const list = D.reverse.filter(x => !query || (x.q + x.answer).toLowerCase().includes(query.toLowerCase()));
  return `<p class="secsub">${esc(t("revHint"))}</p>` + list.map(x =>
    `<details class="rev"><summary style="cursor:pointer;list-style:none"><span class="q">${esc(x.q)}</span> <span class="tg">${esc(x.tags)}</span></summary>
     <p class="a">${esc(x.answer)}</p></details>`).join("");
}
function renderService() {
  return `<p class="secsub">${esc(t("svcHint"))}</p>` + D.service.map(s =>
    `<details class="rule"><summary><span class="ttl">${esc(s.id)}. ${esc(s.title)}</span></summary>
     <div class="body">${s.body.map(b => `<div class="fld"><p>${esc(b)}</p></div>`).join("")}
     ${s.source ? `<div class="fld"><h5>${esc(t("source"))}</h5><p class="src">${esc(s.source)}</p></div>` : ""}</div></details>`).join("");
}
function renderFolk() {
  return `<p class="secsub">${esc(t("folkHint"))}</p>` + D.folk.map(f =>
    `<details class="folk"><summary>${esc(f.title)}</summary><div class="body">
     ${f.verdict ? `<span class="vd">${esc(f.verdict)}</span>` : ""}
     <div class="fld"><h5>${esc(t("myth"))}</h5><p>${esc(f.myth)}</p></div>
     <div class="fld"><h5>${esc(t("official"))}</h5><p>${esc(f.official)}</p></div>
     <div class="fld"><h5>${esc(t("source"))}</h5><p class="src">${esc(f.source)}</p></div></div></details>`).join("");
}
function renderLenses() {
  const cards = [
    { tag: "LENS — NEW", h: "子どもの視点／外国人の視点（自国のマナーの奇妙さ）", p: "マナーは内側からは「当たり前」に見え、外側からは「なぜ？」に見えます。その「なぜ？」は、理由を持つ作法と持たない作法を仕分ける最良のテストです。日本の作法の多くは「他人に迷惑をかけない」の一語で説明でき、子どもの「なぜ靴を脱ぐの？」に答えられます。一方で「お辞儀ハンコ」のような、理由を説明できない慣行は外から「謎ルール」と呼ばれます。子どもに説明できる言葉で理由を持っているか——それが作法の健全性のテストです。麺をすする音、箸のタブー（葬儀の連想）、お辞儀の角度の体系は、この視点の代表例として各ルールに宿しています。", src: "Discover Japan（外国人向け作法解説）／JNTO ガイド群／海外の反応の整理記事（二次資料の一致）" },
    { tag: "LENS — NEW", h: "廃れたマナーの視点（昔は必須で今は消えた作法）", p: "名刺の前身 calling card は、角の折り方で訪問・弔意・別れを伝える符号体系でしたが、電話の普及で消えました。帽子をかしぐ挨拶の「文法」、ヴィクトリア朝の喪服の時間割（第一次大戦で維持不能に）、付き添い、ダンスカード——消えた理由はほぼ常に、技術の変化か維持コストの崩壊です。現行の作法も同じ力で消えうる。エスカレーターの片側空け（ルール 11-20）は、公式推奨の逆転で「廃れつつある作法」を現在進行形で観察できる例です。", src: "作法史の解説群（二次資料の一致）。詳細は知識ライブラリ lenses-supplement" },
    { tag: "LENS A–F", h: "背景／受け手／サービス側／歴史／現代／外からの見方", p: "既存の6レンズはルールカードの項目に宿しています：なぜそうなのか（背景・歴史）、やってはいけない側（受け手の感じ方）、例外と現代の変化（現代）、適用範囲（外からの相対化）、そして「サービス側」タブ全体がサービス側の見方です。", src: "設計書 §5" }
  ];
  return cards.map(c => `<div class="lenscard"><span class="tag2">${esc(c.tag)}</span><h3>${esc(c.h)}</h3><p>${esc(c.p)}</p><p class="src">${esc(t("source"))}: ${esc(c.src)}</p></div>`).join("");
}
const VIEWS = { scenes: renderScenes, countries: renderCountries, compare: renderCompare, reverse: renderReverse, service: renderService, folk: renderFolk, lenses: renderLenses };
function render() {
  $("#stats").innerHTML =
    `<span class="stat"><b>${D.rules.length}</b> ${esc(t("rulesUnit"))}</span><span class="stat"><b>${D.countries.length}</b> ${esc(t("countriesUnit"))}</span>` +
    `<span class="stat"><b>${D.compares.length}</b> ${esc(t("compareUnit"))}</span><span class="stat"><b>${D.service.length}</b> ${esc(t("serviceUnit"))}</span>` +
    `<span class="stat"><b>${D.folk.length}</b> ${esc(t("folkUnit"))}</span>`;
  const now = new Date();
  const pick = D.rules[Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5) % D.rules.length];
  $("#today").innerHTML = `<div class="card"><span class="lab">${esc(t("today"))} — ${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}</span>
    <div class="ttl">${esc(pick.title)}</div><div class="cnc">${esc(pick.conclusion || "")}</div></div>`;
  $("#tabs").innerHTML = Object.keys(VIEWS).map(k =>
    `<button class="tab" role="tab" data-tab="${k}" aria-selected="${k === curTab}">${esc(t("t_" + k))}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { curTab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); }));
  $("#main").innerHTML = `<section class="view on">${VIEWS[curTab]()}</section>`;
  document.querySelectorAll("[data-scene]").forEach(b => b.addEventListener("click", () => { sceneFilter = +b.dataset.scene; subFilter = ""; render(); }));
  document.querySelectorAll("[data-sub]").forEach(b => b.addEventListener("click", () => { subFilter = b.dataset.sub; render(); }));
}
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
    el.textContent = entry[lang] || (lang === "ja" || lang === "en" ? el.__slOrig : entry.ja);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const entry = I18N[el.getAttribute("data-i18n-ph")]; if (!entry) return;
    if (el.__slPh === undefined) el.__slPh = el.getAttribute("placeholder") || "";
    el.setAttribute("placeholder", entry[lang] || el.__slPh);
  });
}
window.__STUDIO_APPLY_LANG__ = function (lang) { LANG = lang; render(); applyStatic(lang); };
render();
