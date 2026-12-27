"use strict";
const W = window.ANIME_WORKS || [];
let S = window.ANIME_SONGS || [];
const ST = window.ANIME_STUDY || { eras: [], lenses: [], lineage: { nodes: [], edges: [] } };
let SD = window.ANIME_STUDIOS || [];
let SDBID = {}, SDKEY = {};
function rebuildStudioMaps() { SDBID = {}; SDKEY = {}; SD.forEach(s => { SDBID[s.id] = s; }); SD.forEach(s => { SDKEY[s.key] = s; }); }
rebuildStudioMaps();
const $ = s => document.querySelector(s);
/* perf lane 2 (2026-12-25): overview / view / providers moved out of the
   initial data file into data-detail-*.js chunks. They are fetched in the
   background after the first render and merged into W in place; openWork
   waits for the merge, so detail views always show complete data. */
const DETAIL_CHUNKS = 5;
let detailPromise = null, detailMerged = false;
const chunkSettled = {}, chunkPromise = {}, chunkRange = {}, seenDetailParts = new Set();
function mergeDetailParts() {
  const byId = {};
  for (const p of (window.ANIME_DETAIL_PARTS || [])) for (const id in p) byId[id] = p[id];
  for (const w of W) {
    const dd = byId[w.id];
    if (!dd) continue;
    if (dd.overview !== undefined) w.overview = dd.overview;
    if (dd.view !== undefined) w.view = dd.view;
    if (dd.providers !== undefined) w.providers = dd.providers;
  }
  /* mainfix (2026-12-26): detailMerged only once every chunk has settled,
     so a partial (single-chunk) merge never masquerades as complete. */
  detailMerged = Object.keys(chunkSettled).length >= DETAIL_CHUNKS;
}
function noteChunkRange(i) {
  for (const p of (window.ANIME_DETAIL_PARTS || [])) {
    if (seenDetailParts.has(p)) continue;
    seenDetailParts.add(p);
    let min = Infinity, max = -Infinity;
    for (const id in p) { const n = parseInt(String(id).replace(/\D/g, ""), 10); if (!isNaN(n)) { if (n < min) min = n; if (n > max) max = n; } }
    if (max >= min) chunkRange[i] = { min, max };
  }
}
function loadDetailChunk(i) {
  if (chunkSettled[i]) return Promise.resolve();
  if (!chunkPromise[i]) {
    chunkPromise[i] = new Promise(res => {
      const sc = document.createElement("script");
      sc.src = "data-detail-" + i + ".js";
      sc.onload = sc.onerror = () => { chunkSettled[i] = true; noteChunkRange(i); mergeDetailParts(); res(); };
      document.head.appendChild(sc);
    });
  }
  return chunkPromise[i];
}
function ensureDetail() {
  if (detailMerged) return Promise.resolve();
  if (!detailPromise) {
    const all = [];
    for (let i = 1; i <= DETAIL_CHUNKS; i++) all.push(loadDetailChunk(i));
    detailPromise = Promise.all(all).then(() => { mergeDetailParts(); detailMerged = true; });
  }
  return detailPromise;
}
/* Load only the chunk that holds one work's detail (found by probing the
   id ranges of the chunks as they land), for the background today warm-up.
   Falls back to the full ensureDetail() if the range walk cannot settle. */
function ensureWorkDetail(id) {
  if (detailMerged) return Promise.resolve();
  const w = WBID[id];
  if (w && w.view !== undefined) return Promise.resolve();
  const n = parseInt(String(id).replace(/\D/g, ""), 10);
  if (isNaN(n) || !DETAIL_CHUNKS) return ensureDetail();
  const visited = new Set();
  let next = Math.ceil(DETAIL_CHUNKS / 2);
  const step = () => {
    if (detailMerged || (w && w.view !== undefined)) return Promise.resolve();
    if (next < 1 || next > DETAIL_CHUNKS || visited.has(next)) return ensureDetail();
    visited.add(next);
    const i = next;
    return loadDetailChunk(i).then(() => {
      if (w && w.view !== undefined) return;
      const r = chunkRange[i];
      if (r && n >= r.min && n <= r.max) return;
      if (r && n < r.min) next = i - 1;
      else if (r && n > r.max) next = i + 1;
      else next = i + 1;
      return step();
    });
  };
  return step();
}
/* perf lane stage 3 (2026-12-25): songs/studios data (2.3MB) left the
   startup path. Loaded in the background after first render (same
   pattern as the detail chunks); anything that needs it waits for
   the merge, so views and counts always show complete data. */
let extraPromise = null, extraMerged = false;
function mergeExtraParts() {
  S = window.ANIME_SONGS || [];
  SD = window.ANIME_STUDIOS || [];
  rebuildStudioMaps();
  extraMerged = true;
  const c = $("#counts"); if (c) c.textContent = T("counts").replace("{w}", W.length).replace("{s}", S.length);
  if (curTab === "songs") renderSongs();
  if (curTab === "studios") renderStudios();
}
function ensureExtra() {
  if (extraMerged) return Promise.resolve();
  if (!extraPromise) {
    extraPromise = new Promise(res => {
      let left = 2;
      for (const src of ["songs-data.js", "studios-data.js"]) {
        const sc = document.createElement("script");
        sc.src = src;
        sc.onload = sc.onerror = () => { if (--left === 0) { mergeExtraParts(); res(); } };
        document.head.appendChild(sc);
      }
    });
  }
  return extraPromise;
}

function refreshViewTexts() { if (viewLang.today) { try { renderToday(); } catch (e) {} } if (viewLang.shelf) { try { renderShelf(); } catch (e) {} } }

const WBID = {}; W.forEach(w => { WBID[w.id] = w; });
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LANGS = ["ja", "en", "ko", "es", "fr", "zh", "zht", "pt", "de", "it"];
const LANG_NAMES = { ja: "日本語", en: "English", ko: "한국어", es: "Español", fr: "Français", zh: "简体中文", zht: "繁體中文", pt: "Português", de: "Deutsch", it: "Italiano" };
let LANG = localStorage.getItem("studio-lang") || "ja";
if (!LANGS.includes(LANG)) LANG = "ja";

const I18N = {
  title: { ja: "ANIME — アニメ図鑑 | STUDIO", en: "ANIME — The Anime Atlas | STUDIO", ko: "ANIME — 애니메이션 도감 | STUDIO", es: "ANIME — Atlas de anime | STUDIO", fr: "ANIME — Atlas de l'anime | STUDIO", zh: "ANIME — 动漫图鉴 | STUDIO", zht: "ANIME — 動漫圖鑑 | STUDIO", pt: "ANIME — Atlas de anime | STUDIO", de: "ANIME — Anime-Atlas | STUDIO", it: "ANIME — Atlante degli anime | STUDIO" },
  sig: { ja: "アニメは、手から手へ渡る絵である。", en: "Anime is a drawing passed from hand to hand.", ko: "애니메이션은 손에서 손으로 전해지는 그림이다.", es: "El anime es un dibujo que pasa de mano en mano.", fr: "L'anime est un dessin qui passe de main en main.", zh: "动画，是从一只手传到另一只手的画。", zht: "動畫，是從一隻手傳到另一隻手的畫。", pt: "O anime é um desenho passado de mão em mão.", de: "Anime ist eine Zeichnung, die von Hand zu Hand weitergegeben wird.", it: "L'anime è un disegno che passa di mano in mano." },
  sub: { ja: "1963年の『鉄腕アトム』から現在まで。日本アニメの作品と主題歌を、スタジオと人の系譜、そしてアニメ学の視点で辿る図鑑。", en: "From Astro Boy in 1963 to today — an atlas of Japanese anime and its theme songs, traced through studio lineages and the lens of anime studies.", ko: "1963년 『우주소년 아톰』부터 현재까지. 일본 애니메이션 작품과 주제가를 스튜디오와 사람의 계보, 그리고 애니메이션학의 시점으로 따라가는 도감.", es: "Desde Astro Boy en 1963 hasta hoy: un atlas del anime japonés y sus canciones, trazado por los linajes de estudios y la mirada de los estudios de anime.", fr: "D'Astro Boy en 1963 à aujourd'hui : un atlas de l'anime japonais et de ses chansons, retracé par les lignées de studios et le regard des études d'animation.", zh: "从1963年的《铁臂阿童木》到今天：通过工作室与人的谱系、以及动画学的视角，追溯日本动画作品与主题曲的图鉴。", zht: "從1963年的《原子小金剛》到今天：透過工作室與人的譜系、以及動畫學的視角，追溯日本動畫作品與主題曲的圖鑑。", pt: "De Astro Boy, em 1963, até hoje: um atlas do anime japonês e de suas canções, traçado pelas linhagens dos estúdios e pelo olhar dos estudos de anime.", de: "Von Astro Boy 1963 bis heute — ein Atlas des japanischen Anime und seiner Titelsongs, nachgezeichnet durch Studio-Genealogien und den Blick der Anime-Studien.", it: "Da Astro Boy del 1963 a oggi: un atlante dell'anime giapponese e delle sue sigle, tracciato attraverso le genealogie degli studi e lo sguardo degli studi sull'animazione." },
  counts: { ja: "作品 {w} 本 ／ 主題歌 {s} 曲", en: "{w} works / {s} songs", ko: "작품 {w}편 / 주제가 {s}곡", es: "{w} obras / {s} canciones", fr: "{w} œuvres / {s} chansons", zh: "作品 {w} 部 / 主题曲 {s} 首", zht: "作品 {w} 部 / 主題曲 {s} 首", pt: "{w} obras / {s} canções", de: "{w} Werke / {s} Songs", it: "{w} opere / {s} brani" },
  tabToday: { ja: "今日", en: "Today", ko: "오늘", es: "Hoy", fr: "Aujourd'hui", zh: "今日", zht: "今日", pt: "Hoje", de: "Heute", it: "Oggi" },
  tabRiver: { ja: "時代の川", en: "River of Eras", ko: "시대의 강", es: "Río de eras", fr: "Rivière des ères", zh: "时代之河", zht: "時代之河", pt: "Rio das eras", de: "Fluss der Epochen", it: "Fiume delle ere" },
  tabShelf: { ja: "年代棚", en: "Era Shelf", ko: "연대 선반", es: "Estante de eras", fr: "Étagère des ères", zh: "年代架", zht: "年代架", pt: "Prateleira de eras", de: "Epochenregal", it: "Scaffale delle ere" },
  shelfH: { ja: "年代棚 — 触って辿るアニメ史", en: "The Era Shelf — Anime History You Can Touch", ko: "연대 선반 — 만지며 따라가는 애니메이션사", es: "El estante de eras — historia del anime para tocar", fr: "L'étagère des ères — l'histoire de l'anime au toucher", zh: "年代架 — 可以触摸的动画史", zht: "年代架 — 可以觸摸的動畫史", pt: "A prateleira de eras — história do anime para tocar", de: "Das Epochenregal — Anime-Geschichte zum Anfassen", it: "Lo scaffale delle ere — la storia dell'anime da toccare" },
  shelfLede: { ja: "年代順に作品を棚へ並べた。各時代の代表作は、その時代の技術の姿のまま覆われている。擦ると現像される — セル画を分ける手つき、フィルムの傷を拭う手つきを、指でなぞる小さな疑似体験。", en: "Works shelved in chronological order. Each era's representative work lies covered in the texture of its own technology — rub to develop it: parting cel sheets, wiping scratches off film, a small hands-on echo of the era's craft.", ko: "연대순으로 작품을 선반에 나란히 놓았다. 각 시대의 대표작은 그 시대 기술의 모습 그대로 덮여 있다. 문지르면 현상된다 — 셀화를 가르는 손길, 필름의 흠집을 닦는 손길을 손가락으로 따라가는 작은 체험.", es: "Obras en estantes por orden cronológico. La obra representativa de cada era yace cubierta con la textura de su propia tecnología: frótala para revelarla — separar hojas de celuloide, limpiar los arañazos del film, un pequeño eco táctil del oficio de la época.", fr: "Les œuvres sont rangées par ordre chronologique. L'œuvre représentative de chaque ère est recouverte de la texture de sa propre technologie : frottez pour la révéler — écarter les celluloïds, essuyer les rayures du film, un petit écho tactile du métier de l'époque.", zh: "作品按年代顺序摆上架。每个时代的代表作都覆着那个时代技术本身的质感——擦一擦就能显像：分开赛璐珞片、擦去胶片划痕，用手指重温那个时代的手艺。", zht: "作品按年代順序擺上架。每個時代的代表作都覆著那個時代技術本身的質感——擦一擦就能顯像：分開賽璐珞片、擦去膠片劃痕，用手指重溫那個時代的手藝。", pt: "Obras nas prateleiras em ordem cronológica. A obra representativa de cada era está coberta pela textura da sua própria tecnologia — esfregue para revelar: separar folhas de celuloide, limpar os riscos do filme, um pequeno eco tátil do ofício da época.", de: "Werke in chronologischer Reihenfolge im Regal. Das repräsentative Werk jeder Epoche ist von der Textur seiner eigenen Technik bedeckt — reiben Sie, um es zu entwickeln: Cel-Blätter trennen, Kratzer vom Film wischen, ein kleines taktiles Echo des Handwerks jener Zeit.", it: "Opere sugli scaffali in ordine cronologico. L'opera rappresentativa di ogni era è coperta dalla texture della sua stessa tecnologia: strofinala per rivelarla — separare i fogli di celluloide, pulire i graffi della pellicola, un piccolo eco tattile del mestiere dell'epoca." },
  shelfRubHint: { ja: "指で擦ると現像されます", en: "Rub with your finger to develop it", ko: "손가락으로 문지르면 현상됩니다", es: "Frota con el dedo para revelar", fr: "Frottez du doigt pour révéler", zh: "用手指擦拭即可显像", zht: "用手指擦拭即可顯像", pt: "Esfregue com o dedo para revelar", de: "Mit dem Finger reiben, um zu entwickeln", it: "Strofina con il dito per rivelare" },
  shelfReveal: { ja: "現像する", en: "Develop", ko: "현상하기", es: "Revelar", fr: "Révéler", zh: "显像", zht: "顯像", pt: "Revelar", de: "Entwickeln", it: "Rivela" },
  shelfDone: { ja: "現像完了", en: "Developed", ko: "현상 완료", es: "Revelado", fr: "Révélé", zh: "已显像", zht: "已顯像", pt: "Revelado", de: "Entwickelt", it: "Rivelato" },
  rubFilm: { ja: "フィルムの傷", en: "Film scratches", ko: "필름의 흠집", es: "Arañazos del film", fr: "Rayures du film", zh: "胶片划痕", zht: "膠片劃痕", pt: "Riscos do filme", de: "Filmkratzer", it: "Graffi della pellicola" },
  rubCel: { ja: "セル画の重なり", en: "Stacked cel sheets", ko: "겹친 셀화", es: "Hojas de celuloide apiladas", fr: "Celluloïds empilés", zh: "叠放的赛璐珞片", zht: "疊放的賽璐珞片", pt: "Folhas de celuloide empilhadas", de: "Übereinanderliegende Cel-Blätter", it: "Fogli di celluloide sovrapposti" },
  rubPix: { ja: "デジタル彩色の画素", en: "Digital paint pixels", ko: "디지털 채색의 픽셀", es: "Píxeles de pintura digital", fr: "Pixels de peinture numérique", zh: "数字上色的像素", zht: "數位上色的像素", pt: "Pixels de pintura digital", de: "Pixel digitaler Kolorierung", it: "Pixel di pittura digitale" },
  rubGrad: { ja: "デジタル作画のグラデーション", en: "Digital drawing gradients", ko: "디지털 작화의 그라데이션", es: "Degradados del dibujo digital", fr: "Dégradés du dessin numérique", zh: "数字作画的渐变", zht: "數位作畫的漸變", pt: "Degradês do desenho digital", de: "Verläufe der digitalen Zeichnung", it: "Sfumature del disegno digitale" },
  rubStream: { ja: "配信の圧縮ノイズ", en: "Streaming compression noise", ko: "스트리밍 압축 노이즈", es: "Ruido de compresión del streaming", fr: "Bruit de compression du streaming", zh: "流媒体压缩噪点", zht: "串流壓縮噪點", pt: "Ruído de compressão do streaming", de: "Kompressionsrauschen des Streamings", it: "Rumore di compressione dello streaming" },
  tabWorks: { ja: "作品", en: "Works", ko: "작품", es: "Obras", fr: "Œuvres", zh: "作品", zht: "作品", pt: "Obras", de: "Werke", it: "Opere" },
  tabSongs: { ja: "主題歌", en: "Songs", ko: "주제가", es: "Canciones", fr: "Chansons", zh: "主题曲", zht: "主題曲", pt: "Canções", de: "Songs", it: "Brani" },
  tabLineage: { ja: "系譜", en: "Lineage", ko: "계보", es: "Linaje", fr: "Lignée", zh: "谱系", zht: "譜系", pt: "Linhagem", de: "Genealogie", it: "Genealogia" },
  tabLenses: { ja: "アニメ学", en: "Anime Studies", ko: "애니메이션학", es: "Estudios de anime", fr: "Études d'animation", zh: "动画学", zht: "動畫學", pt: "Estudos de anime", de: "Anime-Studien", it: "Studi sull'animazione" },
  todayAnime: { ja: "今日のアニメ", en: "Today's Anime", ko: "오늘의 애니메이션", es: "El anime de hoy", fr: "L'anime du jour", zh: "今日动画", zht: "今日動畫", pt: "O anime de hoje", de: "Der Anime des Tages", it: "L'anime di oggi" },
  todayStudy: { ja: "今日のアニメ学", en: "Today's Anime Studies", ko: "오늘의 애니메이션학", es: "Estudios de anime de hoy", fr: "Les études d'animation du jour", zh: "今日动画学", zht: "今日動畫學", pt: "Estudos de anime de hoje", de: "Anime-Studien des Tages", it: "Studi sull'animazione di oggi" },
  riverH: { ja: "時代の川 — アニメ史", en: "River of Eras — A History of Anime", ko: "시대의 강 — 애니메이션의 역사", es: "Río de eras — Historia del anime", fr: "Rivière des ères — Histoire de l'anime", zh: "时代之河 — 动画史", zht: "時代之河 — 動畫史", pt: "Rio das eras — História do anime", de: "Fluss der Epochen — Geschichte des Anime", it: "Fiume delle ere — Storia dell'anime" },
  riverLede: { ja: "1963年のテレビアニメ開始から、セル画の時代、デジタルの時代、世界同時配信の時代へ。作品の位置が、そのまま歴史の転換点を示す。", en: "From the start of TV anime in 1963, through the cel era and the digital era, to worldwide simultaneous streaming — each work's position marks a turning point.", ko: "1963년 TV 애니메이션의 시작부터 셀화의 시대, 디지털의 시대, 전 세계 동시 배포의 시대까지. 작품의 위치가 그대로 역사의 전환점을 보여준다.", es: "Desde el inicio del anime televisivo en 1963, pasando por la era del celuloide y la era digital, hasta la distribución mundial simultánea: la posición de cada obra marca un punto de inflexión.", fr: "Du début de l'anime télévisé en 1963, à l'ère du celluloïd puis du numérique, jusqu'à la diffusion mondiale simultanée : la position de chaque œuvre marque un tournant.", zh: "从1963年电视动画的开端，经由赛璐珞时代、数字时代，直到全球同步播出的时代。每部作品的位置，本身就是历史的转折点。", zht: "從1963年電視動畫的開端，經由賽璐珞時代、數位時代，直到全球同步播出的時代。每部作品的位置，本身就是歷史的轉折點。", pt: "Do início do anime de TV em 1963, passando pela era do celuloide e pela era digital, até a distribuição mundial simultânea: a posição de cada obra marca um ponto de virada.", de: "Vom Beginn des TV-Anime 1963 über die Cel-Ära und die digitale Ära bis zum weltweiten Simultan-Streaming — die Position jedes Werks markiert einen Wendepunkt.", it: "Dall'inizio dell'anime TV nel 1963, attraverso l'era del cel e l'era digitale, fino alla distribuzione mondiale simultanea: la posizione di ogni opera segna una svolta." },
  worksH: { ja: "作品の壁", en: "The Works Wall", ko: "작품의 벽", es: "El muro de obras", fr: "Le mur des œuvres", zh: "作品墙", zht: "作品牆", pt: "A parede de obras", de: "Die Werkewand", it: "Il muro delle opere" },
  worksLede: { ja: "ポスターをタップすると詳細が開く。すべての作品に、その作品固有の「アニメ学の視点」が付いている。", en: "Tap a poster for details. Every work carries its own Anime Studies viewpoint.", ko: "포스터를 누르면 상세가 열린다. 모든 작품에는 그 작품 고유의 『애니메이션학의 시점』이 붙어 있다.", es: "Toca un póster para ver el detalle. Cada obra lleva su propio punto de vista de los Estudios de anime.", fr: "Touchez une affiche pour le détail. Chaque œuvre porte son propre point de vue des Études d'animation.", zh: "点击海报查看详情。每部作品都附有其专属的《动画学的视角》。", zht: "點擊海報查看詳情。每部作品都附有其專屬的《動畫學的視角》。", pt: "Toque num pôster para ver os detalhes. Cada obra traz seu próprio ponto de vista dos Estudos de Anime.", de: "Tippen Sie auf ein Poster für Details. Jedes Werk trägt seinen eigenen Blickwinkel der Anime-Studien.", it: "Tocca un poster per i dettagli. Ogni opera porta il suo punto di vista degli Studi sull'animazione." },
  songsH: { ja: "主題歌の棚", en: "The Song Shelf", ko: "주제가 선반", es: "La estantería de canciones", fr: "L'étagère des chansons", zh: "主题曲架", zht: "主題曲架", pt: "A prateleira de canções", de: "Das Song-Regal", it: "Lo scaffale dei brani" },
  songsLede: { ja: "OP・ED・挿入歌・劇伴。曲をタップすると、楽曲固有の視点（音楽学／アニソン史）が開く。画像は対応する作品のポスター。", en: "Openings, endings, insert songs and scores. Tap a song for its own viewpoint from musicology and anison (anime song) history. Images are the posters of the corresponding works.", ko: "OP·ED·삽입곡·극반. 곡을 누르면 음악학/애니송사의 시점이 열린다. 이미지는 대응하는 작품의 포스터.", es: "Aperturas, cierres, canciones insertas y bandas sonoras. Toca una canción para ver su punto de vista desde la musicología y la historia del anison (las canciones de anime). Las imágenes son los pósteres de las obras correspondientes.", fr: "Génériques, chansons insérées et musiques de fond. Touchez un titre pour son point de vue issu de la musicologie et de l'histoire de l'anison (les chansons d'anime). Les images sont les affiches des œuvres correspondantes.", zh: "片头曲、片尾曲、插曲与配乐。点击歌曲可查看其专属的音乐学/动画歌曲史视角。图片为对应作品的海报。", zht: "片頭曲、片尾曲、插曲與配樂。點擊歌曲可查看其專屬的音樂學/動畫歌曲史視角。圖片為對應作品的海報。", pt: "Aberturas, encerramentos, canções inseridas e trilhas. Toque numa canção para ver seu ponto de vista da musicologia e da história do anison (as canções de anime). As imagens são os pôsteres das obras correspondentes.", de: "Vorspanne, Abspanne, Insert-Songs und Scores. Tippen Sie auf einen Song für seinen eigenen Blickwinkel aus Musikwissenschaft und Anison-Geschichte (der Geschichte der Anime-Songs). Die Bilder sind die Poster der zugehörigen Werke.", it: "Sigle di apertura e chiusura, canzoni inserite e colonne sonore. Tocca un brano per il suo punto di vista dalla musicologia e dalla storia dell'anison (le canzoni degli anime). Le immagini sono i poster delle opere corrispondenti." },
  linH: { ja: "スタジオと人の系譜", en: "Lineage of Studios and People", ko: "스튜디오와 사람의 계보", es: "Linaje de estudios y personas", fr: "Lignée des studios et des personnes", zh: "工作室与人的谱系", zht: "工作室與人的譜系", pt: "Linhagem de estúdios e pessoas", de: "Genealogie der Studios und Menschen", it: "Genealogia di studi e persone" },
  linLede: { ja: "名前をタップすると、その家系（影響の上流と下流）だけが光る。線は、師弟・移籍・設立など根拠のある関係だけに引いてある。", en: "Tap a name and only its family — upstream and downstream — lights up. Lines are drawn only where a documented relationship exists: mentorship, a move, a founding.", ko: "이름을 누르면 그 가계(영향의 상류와 하류)만 빛난다. 선은 사제·이적·설립 등 근거 있는 관계에만 그어져 있다.", es: "Toca un nombre y solo su familia — aguas arriba y aguas abajo — se ilumina. Las líneas se trazan solo donde existe una relación documentada: mentoría, traslado, fundación.", fr: "Touchez un nom et seule sa famille — en amont et en aval — s'illumine. Les lignes ne sont tracées que là où une relation documentée existe : mentorat, transfert, fondation.", zh: "点击名字，只有其家族（影响的上游与下游）会亮起。连线只画在有依据的关系上：师徒、转会、创立。", zht: "點擊名字，只有其家族（影響的上游與下游）會亮起。連線只畫在有依據的關係上：師徒、轉投、創立。", pt: "Toque num nome e apenas sua família — a montante e a jusante — se acende. As linhas só são traçadas onde existe uma relação documentada: mentoria, transferência, fundação.", de: "Tippen Sie auf einen Namen, und nur seine Familie — stromauf und stromab — leuchtet auf. Linien werden nur gezogen, wo eine belegte Beziehung besteht: Mentorschaft, Wechsel, Gründung.", it: "Tocca un nome e solo la sua famiglia — a monte e a valle — si illumina. Le linee sono tracciate solo dove esiste una relazione documentata: mentore, trasferimento, fondazione." },
  lensH: { ja: "アニメ学の視点", en: "Anime Studies Viewpoints", ko: "애니메이션학의 시점", es: "Puntos de vista de los Estudios de anime", fr: "Points de vue des Études d'animation", zh: "动画学的视角", zht: "動畫學的視角", pt: "Pontos de vista dos Estudos de Anime", de: "Blickwinkel der Anime-Studien", it: "Punti di vista degli Studi sull'animazione" },
  lensLede: { ja: "作画、演出、音楽、声優、制作体制、技術史——アニメを読み解く切り口の棚。タップで開く。", en: "Drawing, direction, music, voice acting, production systems, technical history — a shelf of lenses for reading anime. Tap to open.", ko: "작화, 연출, 음악, 성우, 제작 체제, 기술사 — 애니메이션을 읽는 관점의 선반. 눌러서 연다.", es: "Dibujo, dirección, música, actuación de voz, sistemas de producción, historia técnica: una estantería de lentes para leer el anime. Toca para abrir.", fr: "Dessin, mise en scène, musique, doublage, systèmes de production, histoire technique : une étagère de lentilles pour lire l'anime. Touchez pour ouvrir.", zh: "作画、演出、音乐、声优、制作体制、技术史——解读动画的视角之架。点击展开。", zht: "作畫、演出、音樂、聲優、製作體制、技術史——解讀動畫的視角之架。點擊展開。", pt: "Desenho, direção, música, dublagem, sistemas de produção, história técnica — uma prateleira de lentes para ler anime. Toque para abrir.", de: "Zeichnung, Regie, Musik, Synchronisation, Produktionssysteme, Technikgeschichte — ein Regal mit Blickwinkeln zum Lesen von Anime. Tippen zum Öffnen.", it: "Disegno, regia, musica, doppiaggio, sistemi di produzione, storia tecnica: uno scaffale di lenti per leggere l'anime. Tocca per aprire." },
  tabStudios: { ja: "スタジオ", en: "Studios", ko: "스튜디오", es: "Estudios", fr: "Studios", zh: "工作室", zht: "工作室", pt: "Estúdios", de: "Studios", it: "Studi" },
  studiosH: { ja: "スタジオと会社", en: "Studios & Companies", ko: "스튜디오와 회사", es: "Estudios y compañías", fr: "Studios et sociétés", zh: "工作室与公司", zht: "工作室與公司", pt: "Estúdios e empresas", de: "Studios & Firmen", it: "Studi e società" },
  studiosLede: { ja: "作品のクレジットに名を連ねる制作会社と関係会社、全社の紹介。会社名をタップすると、その会社のアニメ学の視点と、この図鑑の収録作品が開く。作品の詳細の中の会社名からも辿れる。", en: "Profiles of every production studio and company named in the works' credits. Tap a name for its Anime Studies viewpoint and its works in this atlas; studio names inside any work's details lead here too.", ko: "작품 크레딧에 이름을 올린 제작사와 관계 회사 전체의 소개. 회사명을 누르면 그 회사의 애니메이션학적 시점과 이 도감의 수록 작품이 열린다. 작품 상세 안의 회사명에서도 따라갈 수 있다.", es: "Perfiles de todos los estudios de producción y compañías que aparecen en los créditos de las obras. Toca un nombre para ver su punto de vista de los Estudios de anime y sus obras en este atlas; los nombres de estudio dentro del detalle de cada obra también conducen aquí.", fr: "Profils de tous les studios de production et sociétés cités dans les génériques des œuvres. Touchez un nom pour son point de vue des Études d'animation et ses œuvres dans cet atlas ; les noms de studio dans le détail de chaque œuvre y mènent aussi.", zh: "本图鉴收录了作品演职员表中出现的全部制作公司与相关公司的介绍。点击公司名可查看其动画学视角与本图鉴收录的作品；作品详情中的公司名也可由此进入。", zht: "本圖鑑收錄了作品演職員表中出現的全部製作公司與相關公司的介紹。點擊公司名可查看其動畫學視角與本圖鑑收錄的作品；作品詳情中的公司名也可由此進入。", pt: "Perfis de todos os estúdios de produção e empresas citados nos créditos das obras. Toque num nome para ver seu ponto de vista dos Estudos de Anime e suas obras neste atlas; os nomes de estúdio no detalhe de cada obra também levam aqui.", de: "Profile aller Produktionsstudios und Firmen, die in den Credits der Werke genannt werden. Tippen Sie auf einen Namen, um seinen Blickwinkel der Anime-Studien und seine Werke in diesem Atlas zu sehen; Studionamen in den Details jedes Werks führen ebenfalls hierher.", it: "Profili di tutti gli studi di produzione e delle società citati nei crediti delle opere. Tocca un nome per il suo punto di vista degli Studi sull'animazione e le sue opere in questo atlante; anche i nomi degli studi nel dettaglio di ogni opera conducono qui." },
  lFounded: { ja: "設立", en: "Founded", ko: "설립", es: "Fundación", fr: "Fondation", zh: "创立", zht: "創立", pt: "Fundação", de: "Gründung", it: "Fondazione" },
  lHQ: { ja: "本拠地", en: "Base", ko: "본거지", es: "Sede", fr: "Siège", zh: "总部", zht: "總部", pt: "Sede", de: "Sitz", it: "Sede" },
  lKind: { ja: "分類", en: "Category", ko: "분류", es: "Categoría", fr: "Catégorie", zh: "类别", zht: "類別", pt: "Categoria", de: "Kategorie", it: "Categoria" },
  lStudioWorks: { ja: "この図鑑の収録作品", en: "Works in this atlas", ko: "이 도감의 수록 작품", es: "Obras en este atlas", fr: "Œuvres dans cet atlas", zh: "本图鉴收录作品", zht: "本圖鑑收錄作品", pt: "Obras neste atlas", de: "Werke in diesem Atlas", it: "Opere in questo atlante" },
  wkUnit: { ja: "{n}作品", en: "{n} works", ko: "{n}작품", es: "{n} obras", fr: "{n} œuvres", zh: "{n} 部作品", zht: "{n} 部作品", pt: "{n} obras", de: "{n} Werke", it: "{n} opere" },
  skStudio: { ja: "アニメーション制作", en: "Animation production", ko: "애니메이션 제작", es: "Producción de animación", fr: "Production d'animation", zh: "动画制作", zht: "動畫製作", pt: "Produção de animação", de: "Animationsproduktion", it: "Produzione di animazione" },
  skProducer: { ja: "製作・配給", en: "Production & distribution", ko: "제작·배급", es: "Producción y distribución", fr: "Production et distribution", zh: "制作·发行", zht: "製作·發行", pt: "Produção e distribuição", de: "Produktion & Vertrieb", it: "Produzione e distribuzione" },
  skPublisher: { ja: "出版", en: "Publishing", ko: "출판", es: "Editorial", fr: "Édition", zh: "出版", zht: "出版", pt: "Editora", de: "Verlag", it: "Editoria" },
  skBroadcaster: { ja: "放送", en: "Broadcasting", ko: "방송", es: "Televisión", fr: "Diffusion", zh: "广播电视", zht: "廣播電視", pt: "Televisão", de: "Rundfunk", it: "Televisione" },
  skAgency: { ja: "広告", en: "Advertising", ko: "광고", es: "Publicidad", fr: "Publicité", zh: "广告", zht: "廣告", pt: "Publicidade", de: "Werbung", it: "Pubblicità" },
  skMusic: { ja: "音楽", en: "Music", ko: "음악", es: "Música", fr: "Musique", zh: "音乐", zht: "音樂", pt: "Música", de: "Musik", it: "Musica" },
  skSponsor: { ja: "スポンサー・協賛", en: "Sponsor", ko: "스폰서", es: "Patrocinador", fr: "Sponsor", zh: "赞助", zht: "贊助", pt: "Patrocinador", de: "Sponsor", it: "Sponsor" },
  skCommittee: { ja: "製作委員会", en: "Production committee", ko: "제작위원회", es: "Comité de producción", fr: "Comité de production", zh: "制作委员会", zht: "製作委員會", pt: "Comitê de produção", de: "Produktionskomitee", it: "Comitato di produzione" },
  skOther: { ja: "その他", en: "Other", ko: "기타", es: "Otros", fr: "Autres", zh: "其他", zht: "其他", pt: "Outros", de: "Sonstige", it: "Altro" },
  fAll: { ja: "すべて", en: "All", ko: "전체", es: "Todo", fr: "Tout", zh: "全部", zht: "全部", pt: "Tudo", de: "Alle", it: "Tutto" },
  sortLabel: { ja: "並び順", en: "Sort", ko: "정렬", es: "Ordenar", fr: "Trier", zh: "排序", zht: "排序", pt: "Ordenar", de: "Sortieren", it: "Ordina" },
  sortTrend: { ja: "話題順", en: "Trending", ko: "화제순", es: "Tendencias", fr: "Tendances", zh: "热门", zht: "熱門", pt: "Em alta", de: "Trend", it: "Di tendenza" },
  sortYear: { ja: "年順", en: "By year", ko: "연도순", es: "Por año", fr: "Par année", zh: "按年份", zht: "按年份", pt: "Por ano", de: "Nach Jahr", it: "Per anno" },
  sortName: { ja: "名前順", en: "By title", ko: "제목순", es: "Por título", fr: "Par titre", zh: "按标题", zht: "按標題", pt: "Por título", de: "Nach Titel", it: "Per titolo" },
  lYear: { ja: "年", en: "Year", ko: "연도", es: "Año", fr: "Année", zh: "年份", zht: "年份", pt: "Ano", de: "Jahr", it: "Anno" },
  lType: { ja: "種別", en: "Type", ko: "종류", es: "Tipo", fr: "Type", zh: "类型", zht: "類型", pt: "Tipo", de: "Typ", it: "Tipo" },
  tv: { ja: "TVアニメ", en: "TV anime", ko: "TV 애니메이션", es: "Anime de TV", fr: "Anime TV", zh: "电视动画", zht: "電視動畫", pt: "Anime de TV", de: "TV-Anime", it: "Anime TV" },
  movie: { ja: "映画", en: "Film", ko: "영화", es: "Película", fr: "Film", zh: "电影", zht: "電影", pt: "Filme", de: "Film", it: "Film" },
  lGenre: { ja: "ジャンル", en: "Genres", ko: "장르", es: "Géneros", fr: "Genres", zh: "类型", zht: "類型", pt: "Gêneros", de: "Genres", it: "Generi" },
  lStudio: { ja: "制作", en: "Studio", ko: "제작", es: "Estudio", fr: "Studio", zh: "制作", zht: "製作", pt: "Estúdio", de: "Studio", it: "Studio" },
  lDirector: { ja: "監督", en: "Director", ko: "감독", es: "Dirección", fr: "Réalisation", zh: "导演", zht: "導演", pt: "Direção", de: "Regie", it: "Regia" },
  lCast: { ja: "声優", en: "Voices", ko: "성우", es: "Voces", fr: "Voix", zh: "声优", zht: "聲優", pt: "Vozes", de: "Stimmen", it: "Voci" },
  lOverview: { ja: "あらすじ", en: "Overview", ko: "줄거리", es: "Sinopsis", fr: "Synopsis", zh: "剧情简介", zht: "劇情簡介", pt: "Sinopse", de: "Überblick", it: "Trama" },
  lView: { ja: "アニメ学の視点", en: "Anime Studies Viewpoint", ko: "애니메이션학의 시점", es: "Punto de vista de los Estudios de anime", fr: "Point de vue des Études d'animation", zh: "动画学的视角", zht: "動畫學的視角", pt: "Ponto de vista dos Estudos de Anime", de: "Blickwinkel der Anime-Studien", it: "Punto di vista degli Studi sull'animazione" },
  lSongView: { ja: "楽曲の視点 — 音楽学／アニソン史", en: "Song Viewpoint — Musicology / Anison (Anime Song) History", ko: "악곡의 시점 — 음악학/애니송사", es: "Punto de vista del tema — Musicología / Historia del anison (canciones de anime)", fr: "Point de vue du morceau — Musicologie / Histoire de l'anison (chansons d'anime)", zh: "乐曲的视角 — 音乐学/动画歌曲史", zht: "樂曲的視角 — 音樂學/動畫歌曲史", pt: "Ponto de vista da canção — Musicologia / História do anison (canções de anime)", de: "Blickwinkel zum Song — Musikwissenschaft / Anison-Geschichte (Anime-Songs)", it: "Punto di vista del brano — Musicologia / Storia dell'anison (canzoni degli anime)" },
  lArtist: { ja: "歌手", en: "Artist", ko: "가수", es: "Artista", fr: "Artiste", zh: "歌手", zht: "歌手", pt: "Artista", de: "Künstler", it: "Artista" },
  lWork: { ja: "作品", en: "Work", ko: "작품", es: "Obra", fr: "Œuvre", zh: "作品", zht: "作品", pt: "Obra", de: "Werk", it: "Opera" },
  lComposer: { ja: "作曲", en: "Composer", ko: "작곡", es: "Composición", fr: "Composition", zh: "作曲", zht: "作曲", pt: "Composição", de: "Komposition", it: "Composizione" },
  lNote: { ja: "記録", en: "Record", ko: "기록", es: "Registro", fr: "Note", zh: "记录", zht: "記錄", pt: "Registro", de: "Vermerk", it: "Nota" },
  kOP: { ja: "オープニング", en: "Opening", ko: "오프닝", es: "Apertura", fr: "Générique d'ouverture", zh: "片头曲", zht: "片頭曲", pt: "Abertura", de: "Vorspann", it: "Sigla di apertura" },
  kED: { ja: "エンディング", en: "Ending", ko: "엔딩", es: "Cierre", fr: "Générique de fin", zh: "片尾曲", zht: "片尾曲", pt: "Encerramento", de: "Abspann", it: "Sigla di chiusura" },
  kINS: { ja: "挿入歌", en: "Insert song", ko: "삽입곡", es: "Canción inserta", fr: "Chanson insérée", zh: "插曲", zht: "插曲", pt: "Canção inserida", de: "Insert-Song", it: "Canzone inserita" },
  kTHEME: { ja: "主題歌", en: "Theme song", ko: "주제가", es: "Tema principal", fr: "Chanson thème", zh: "主题歌", zht: "主題歌", pt: "Tema principal", de: "Titelsong", it: "Tema principale" },
  kBGM: { ja: "劇伴", en: "Score", ko: "극반", es: "Banda sonora", fr: "Musique de fond", zh: "配乐", zht: "配樂", pt: "Trilha", de: "Score", it: "Colonna sonora" },
  report: { ja: "報告・リクエスト", en: "Report / Request", ko: "보고·요청", es: "Informe / Solicitud", fr: "Signalement / Demande", zh: "报告·请求", zht: "報告·請求", pt: "Relato / Pedido", de: "Meldung / Wunsch", it: "Segnalazione / Richiesta" },
  tmdb: { ja: "この図鑑は TMDB API のデータを使っています。TMDB の公認・認証を受けたものではありません。ポスター画像 © 各権利者", en: "This atlas uses data from the TMDB API; it is not endorsed or certified by TMDB. Poster images © their respective owners.", ko: "이 도감은 TMDB API의 데이터를 사용합니다. TMDB의 공인·인증을 받은 것은 아닙니다. 포스터 이미지 © 각 권리자", es: "Este atlas usa datos de la API de TMDB; no está respaldado ni certificado por TMDB. Imágenes de pósteres © sus respectivos titulares.", fr: "Cet atlas utilise les données de l'API TMDB ; il n'est ni approuvé ni certifié par TMDB. Affiches © leurs ayants droit respectifs.", zh: "本图鉴使用 TMDB API 的数据；未经 TMDB 认可或认证。海报图片 © 各权利方", zht: "本圖鑑使用 TMDB API 的數據；未經 TMDB 認可或認證。海報圖片 © 各權利方", pt: "Este atlas usa dados da API do TMDB; não é endossado nem certificado pelo TMDB. Imagens dos pôsteres © seus respectivos titulares.", de: "Dieser Atlas nutzt Daten der TMDB-API; er wird von TMDB weder unterstützt noch zertifiziert. Poster © die jeweiligen Rechteinhaber.", it: "Questo atlante usa dati dell'API TMDB; non è approvato né certificato da TMDB. Immagini dei poster © i rispettivi titolari." },
  lRelated: { ja: "関連作品", en: "Related Works", ko: "관련 작품", es: "Obras relacionadas", fr: "Œuvres liées", zh: "相关作品", zht: "相關作品", pt: "Obras relacionadas", de: "Verwandte Werke", it: "Opere correlate" },
  rSequel: { ja: "続編", en: "Sequel", ko: "속편", es: "Secuela", fr: "Suite", zh: "续集", zht: "續集", pt: "Sequência", de: "Fortsetzung", it: "Seguito" },
  rPrequel: { ja: "前作", en: "Prequel", ko: "전작", es: "Precuela", fr: "Préquelle", zh: "前传", zht: "前傳", pt: "Prequela", de: "Prequel", it: "Prequel" },
  rSideStory: { ja: "外伝", en: "Side Story", ko: "외전", es: "Historia paralela", fr: "Histoire parallèle", zh: "外传", zht: "外傳", pt: "História paralela", de: "Nebengeschichte", it: "Storia secondaria" },
  rSpinoff: { ja: "スピンオフ", en: "Spin-off", ko: "스핀오프", es: "Spin-off", fr: "Spin-off", zh: "衍生作", zht: "衍生作", pt: "Spin-off", de: "Spin-off", it: "Spin-off" },
  rMainStory: { ja: "本編", en: "Main Story", ko: "본편", es: "Historia principal", fr: "Histoire principale", zh: "本篇", zht: "本篇", pt: "História principal", de: "Hauptgeschichte", it: "Storia principale" },
  rSummary: { ja: "総集編", en: "Recap", ko: "총집편", es: "Recopilación", fr: "Récapitulatif", zh: "总集篇", zht: "總集篇", pt: "Recapitulação", de: "Zusammenschnitt", it: "Riepilogo" },
  rAltVersion: { ja: "別バージョン", en: "Alternative Version", ko: "별도 버전", es: "Versión alternativa", fr: "Version alternative", zh: "另一版本", zht: "另一版本", pt: "Versão alternativa", de: "Alternative Version", it: "Versione alternativa" },
  rAltSetting: { ja: "別世界版", en: "Alternative Setting", ko: "별도 세계관", es: "Escenario alternativo", fr: "Univers alternatif", zh: "平行世界版", zht: "平行世界版", pt: "Universo alternativo", de: "Alternative Welt", it: "Ambientazione alternativa" },
  rAdaptation: { ja: "映像化", en: "Adaptation", ko: "영상화", es: "Adaptación", fr: "Adaptation", zh: "改编", zht: "改編", pt: "Adaptação", de: "Adaption", it: "Adattamento" },
  rSeries: { ja: "シリーズ", en: "Series", ko: "시리즈", es: "Serie", fr: "Série", zh: "系列", zht: "系列", pt: "Série", de: "Reihe", it: "Serie" },
  rSeason: { ja: "シーズン", en: "Season", ko: "시즌", es: "Temporada", fr: "Saison", zh: "季", zht: "季", pt: "Temporada", de: "Staffel", it: "Stagione" },
  lBack: { ja: "戻る", en: "Back", ko: "뒤로", es: "Atrás", fr: "Retour", zh: "返回", zht: "返回", pt: "Voltar", de: "Zurück", it: "Indietro" },
  lNoHit: { ja: "この条件の項目はまだありません。絞り込みを「すべて」に戻してみてください。", en: "Nothing matches this filter yet. Try setting the filter back to \u201cAll\u201d.", ko: "이 조건의 항목은 아직 없습니다. 필터를 \u201c전체\u201d로 되돌려 보세요.", es: "Aún no hay elementos con este filtro. Vuelve el filtro a \u00abTodo\u00bb.", fr: "Aucun élément pour ce filtre pour le moment. Remettez le filtre sur \u00ab Tout \u00bb.", zh: "这个筛选下还没有条目。把筛选改回\u201c全部\u201d试试。", zht: "這個篩選下還沒有條目。把篩選改回\u300c全部\u300d試試。", pt: "Ainda não há itens com este filtro. Volte o filtro para \u00abTudo\u00bb.", de: "Für diesen Filter gibt es noch keine Einträge. Stellen Sie den Filter auf \u201eAlle\u201c zurück.", it: "Nessun elemento con questo filtro, per ora. Riporta il filtro su \u00abTutte\u00bb." },
};
/* Global-readability: credits written in Japanese script are shown in their
   verified international (romaji / official English) form for Latin-script
   languages. Names grounded in TMDB person records / official studio names.
   ja/ko/zh/zht keep the original script (kanji is readable there). */
const NAME_LATIN = ["en", "es", "fr", "pt", "de", "it"];
const NAME_R = { "手塚治虫": "Osamu Tezuka", "出﨑統": "Osamu Dezaki", "大隅正秋": "Masaaki Osumi", "勝間田具治": "Tomoharu Katsumata", "松本零士": "Leiji Matsumoto", "高畑勲": "Isao Takahata", "黒田昌郎": "Yoshio Kuroda", "石黒昇": "Noboru Ishiguro", "高橋良輔": "Ryosuke Takahashi", "芦田豊雄": "Toyoo Ashida", "岡崎稔": "Minoru Okazaki", "こだま兼嗣": "Kenji Kodama", "西尾大介": "Daisuke Nishio", "阿部記之": "Noriyuki Abe", "佐藤順一": "Junichi Sato", "西沢信孝": "Nobutaka Nishizawa", "庵野秀明": "Hideaki Anno", "古橋一浩": "Kazuhiro Furuhashi", "日高政光": "Masamitsu Hidaka", "渡辺信一郎": "Shinichiro Watanabe", "中村隆太郎": "Ryutaro Nakamura", "宇田鋼之介": "Konosuke Uda", "角銅博之": "Hiroyuki Kakudou", "大地丙太郎": "Akitaro Daichi", "伊達勇登": "Hayato Date", "神山健治": "Kenji Kamiyama", "水島精二": "Seiji Mizushima", "谷口悟朗": "Goro Taniguchi", "石原立也": "Tatsuya Ishihara", "荒木哲郎": "Tetsuro Araki", "今石洋之": "Hiroyuki Imaishi", "武本康弘": "Yasuhiro Takemoto", "河森正治": "Shoji Kawamori", "長井龍雪": "Tatsuyuki Nagai", "山田尚子": "Naoko Yamada", "新房昭之": "Akiyuki Shinbo", "湯浅政明": "Masaaki Yuasa", "塩谷直義": "Naoyoshi Shiotani", "京極尚彦": "Takahiko Kyougoku", "水島努": "Tsutomu Mizushima", "夏目真悟": "Shingo Natsume", "渡邊政治": "Masaharu Watanabe", "小島正幸": "Masayuki Kojima", "石立太一": "Taichi Ishidate", "外崎春雄": "Haruo Sotozaki", "畠山守": "Mamoru Hatakeyama", "朴性厚": "Sunghoo Park", "岡本学": "Manabu Okamoto", "斎藤圭一郎": "Keiichiro Saito", "中山竜": "Ryu Nakayama", "足立慎吾": "Shingo Adachi", "平牧大輔": "Daisuke Hiramaki", "長沼範裕": "Norihiro Naganuma", "山代風我": "Fuga Yamashiro", "りんたろう": "Rintaro", "佐藤卓哉": "Takuya Sato", "浜崎博嗣": "Hiroshi Hamasaki", "宮崎駿": "Hayao Miyazaki", "手塚プロダクション": "Tezuka Productions", "虫プロダクション": "Mushi Production", "東映アニメーション": "Toei Animation", "東京ムービー新社": "Tokyo Movie Shinsha", "東京ムービー": "Tokyo Movie", "トムス・エンタテインメント": "TMS Entertainment", "タツノコプロ": "Tatsunoko Production", "日本アニメーション": "Nippon Animation", "ぴえろ": "Pierrot", "スタジオディーン": "Studio Deen", "京都アニメーション": "Kyoto Animation", "マッドハウス": "Madhouse", "スタジオジブリ": "Studio Ghibli", "オー・エル・エム": "OLM", "サイエンスSARU": "Science SARU", "キネマシトラス": "Kinema Citrus", "スタジオ地図": "Studio Chizu", "オフィス・アカデミー": "Office Academy", "浅香守生": "Morio Asaka", "池田正史": "Masashi Ikeda", "錦織博": "Hiroshi Nishikiori", "佐藤雄三": "Yuzo Sato", "入江泰浩": "Yasuhiro Irie", "岸誠二": "Seiji Kishi", "平池芳正": "Yoshimasa Hiraike", "座古明史": "Akifumi Zako", "さとうけいいち": "Keiichi Sato", "神志那弘志": "Hiroshi Kojina", "津田尚克": "Naokatsu Tsuda", "伊藤智彦": "Tomohiko Ito", "細田直人": "Naoto Hosoda", "高橋幸雄": "Yukio Takahashi", "いまざきいつき": "Itsuki Imazaki", "太田雅彦": "Masahiko Ota", "山本靖貴": "Yasutaka Yamamoto", "大沼心": "Shin Onuma", "いしづかあつこ": "Atsuko Ishizuka", "静野孔文": "Kobun Shizuno", "小野学": "Manabu Ono", "橋本裕之": "Hiroyuki Hashimoto", "満仲勧": "Susumu Mitsunaka", "山﨑みつえ": "Mitsue Yamazaki", "森脇真琴": "Makoto Moriwaki", "イシグロキョウヘイ": "Kyohei Ishiguro", "岡村天斎": "Tensai Okamura", "米たにヨシトモ": "Yoshitomo Yonetani", "藤原佳幸": "Yoshiyuki Fujiwara", "浅井義之": "Yoshiyuki Asai", "高橋丈夫": "Takeo Takahashi", "吉原達矢": "Tatsuya Yoshihara", "伊藤尚往": "Naoyuki Ito", "神戸守": "Mamoru Kanbe", "瀬下寛之": "Hiroyuki Seshita", "金崎貴臣": "Takaomi Kanasaki", "長崎健司": "Kenji Nagasaki", "黒柳トシマサ": "Toshimasa Kuroyanagi", "立川譲": "Yuzuru Tachikawa", "桜井弘明": "Hiroaki Sakurai", "鎌倉由実": "Yumi Kamakura", "安藤正臣": "Masaomi Ando", "吉成曜": "Yoh Yoshinari", "あおきえい": "Ei Aoki", "林祐一郎": "Yuichiro Hayashi", "板津匡覧": "Yoshimi Itazu", "神保昌登": "Masato Jinbo", "柳瀬雄之": "Takeyuki Yanase", "田口智久": "Tomohisa Taguchi", "加藤敏幸": "Toshiyuki Kato", "渡辺歩": "Ayumu Watanabe", "京極義昭": "Yoshiaki Kyogoku", "大橋誉志光": "Yoshimitsu Ohashi", "難波日登志": "Hitoshi Nanba", "及川啓": "Kei Oikawa", "中澤一登": "Kazuto Nakazawa", "小野勝巳": "Katsumi Ono", "内海紘子": "Hiroko Utsumi", "平野俊貴": "Toshiki Hirano", "山川吉樹": "Yoshiki Yamakawa", "草川啓造": "Keizo Kusakawa", "菊地康仁": "Yasuhito Kikuchi", "篠原俊哉": "Toshiya Shinohara", "増井壮一": "Soichi Masui", "境宗久": "Munehisa Sakai", "荒牧伸志": "Shinji Aramaki", "阿保孝雄": "Takao Abo", "月見里智弘": "Tomohiro Tsukimisato", "田村正文": "Masafumi Tamura", "今泉俊介": "Shunsuke Imaizumi", "山口ひかる": "Hikaru Yamaguchi", "木村寛": "Hiroshi Kimura", "籔田修平": "Shuhei Yabuta", "岸誠司": "Seishi Kishibe", "芦野芳晴": "Yoshiharu Ashino", "松見真一": "Shinichi Matsumi", "山本裕介": "Yusuke Yamamoto", "後藤圭二": "Keiji Gotou", "鏑木ひろ": "Hiro Kaburagi", "小林達夫": "Tatsuo Kobayashi", "小川優樹": "Yuki Ogawa", "須貝真也": "Shinya Sugai", "長山延好": "Nobuyoshi Nagayama", "村田雅彦": "Masahiko Murata", "木村展崇": "Nobukage Kimura", "板垣伸": "Shin Itagaki", "渡部高志": "Takashi Watanabe", "佐藤昌文": "Masafumi Sato", "古田丈司": "Joji Furuta", "初見浩一": "Koichi Hatsumi", "羽住英一郎": "Eiichiro Hasumi", "石平信司": "Shinji Ishihira", "米田和弘": "Kazuhiro Yoneda", "今千秋": "Chiaki Kon", "増田敏彦": "Toshihiko Masuda", "星野真": "Makoto Hoshino", "ヤマサキオサム": "Osamu Yamasaki", "井畑翔太": "Shota Ihata", "橘秀樹": "Hideki Tachibana", "桝田浩史": "Koji Masunari", "小林寛": "Hiroshi Kobayashi", "牧原亮太郎": "Ryotaro Makihara", "中西和也": "Kazuya Nakanishi", "篠原啓輔": "Keisuke Shinohara", "河合滋樹": "Shigeki Kawai", "渡邉徹明": "Tetsuaki Watanabe", "板村智幸": "Tomoyuki Itamura", "市川量也": "Kazuya Ichikawa", "河口俊夫": "Toshio Kawaguchi", "熊澤祐嗣": "Yuji Kumazawa", "川口敬一郎": "Keiichiro Kawaguchi", "出合小都美": "Kotomi Deai", "窪岡俊之": "Toshiyuki Kubooka", "渋谷亮介": "Ryosuke Shibuya", "倉谷涼一": "Ryoichi Kuraya", "久保田雄大": "Takehiro Kubota", "藤井慎吾": "Shingo Fujii", "たかたまさひろ": "Masahiro Takata", "秋田谷典昭": "Noriaki Akitaya", "湊未來": "Mirai Minato", "森大貴": "Hirotaka Mori", "八瀬祐樹": "Yuki Yase", "大庭秀昭": "Hideaki Oba", "山本蒼美": "Soubi Yamamoto", "松田清": "Kiyoshi Matsuda", "川越一生": "Kazuki Kawagoe", "矢野雄一郎": "Yuichiro Yano", "宮繁之": "Shigeyuki Miya", "神谷友美": "Tomomi Kamiya", "宮島善博": "Yoshihiro Miyajima", "玉村仁": "Jin Tamamura", "菱田正和": "Masakazu Hishida", "安藤真裕": "Masahiro Ando", "福田道生": "Michio Fukuda", "渡辺正樹": "Masaki Watanabe", "中山靖史": "Yasushi Nakayama", "田口清隆": "Kiyotaka Taguchi", "竹内哲也": "Tetsuya Takeuchi", "博史池畠": "Hiroshi Ikehata", "藤田陽一": "Yoichi Fujita", "柳沢テツヤ": "Tetsuya Yanagisawa", "飯野慎也": "Shinya Iino", "パッショーネ": "Passione", "ポリゴン・ピクチュアズ": "Polygon Pictures", "ライデンフィルム": "LIDENFILMS", "ジェノスタジオ": "Geno Studio", "エンカレッジフィルムズ": "Encourage Films", "スタジオコロリド": "Studio Colorido", "バイブリーアニメーションスタジオ": "Bibury Animation Studios", "ブレインズ・ベース": "Brain's Base", "アニメーションスタジオ・セブン": "Animation Studio Seven", "オレンジ": "Orange", "グラフィニカ": "Graphinica", "スタジオコメット": "Studio Comet", "スタジオフラッド": "Studio Flad", "スタジオ雲雀": "Studio Hibari", "セブン・アークス": "Seven Arcs", "Studio五組": "Studio Gokumi", "ぴえろプラス": "Pierrot Plus", "アクタス": "Actas", "オクルトノボル": "Okuruto Noboru", "クリエイターズインパック": "Creators in Pack", "シグナル・エムディ": "Signal.MD", "シンエイ動画": "Shin-Ei Animation", "スタジオヴォルン": "Studio VOLN", "ノーマッド": "Nomad", "ブリッジ": "Bridge", "プロダクションアイムズ": "Production IMS", "マジックバス": "Magic Bus", "旭プロダクション": "Asahi Production" };
const ARTIST_R = { "いきものがかり": "Ikimonogakari" };
function nameA(s) { if (!s || LANG === "ja") return s; return ARTIST_R[s] || s; }
function nameL(s) { if (!s || !NAME_LATIN.includes(LANG)) return s; return s.split(/(、|・)/).map(tok => NAME_R[tok.trim()] || tok).join(""); }
const GENRES = {
  "Animation": { ja: "アニメーション", en: "Animation", ko: "애니메이션", es: "Animación", fr: "Animation", zh: "动画", zht: "動畫", pt: "Animação", de: "Animation", it: "Animazione" },
  "Action & Adventure": { ja: "アクション・冒険", en: "Action & Adventure", ko: "액션·모험", es: "Acción y aventura", fr: "Action et aventure", zh: "动作冒险", zht: "動作冒險", pt: "Ação e aventura", de: "Action & Abenteuer", it: "Azione e avventura" },
  "Sci-Fi & Fantasy": { ja: "SF・ファンタジー", en: "Sci-Fi & Fantasy", ko: "SF·판타지", es: "Ciencia ficción y fantasía", fr: "Science-fiction et fantastique", zh: "科幻奇幻", zht: "科幻奇幻", pt: "Ficção científica e fantasia", de: "Sci-Fi & Fantasy", it: "Fantascienza e fantasy" },
  "Drama": { ja: "ドラマ", en: "Drama", ko: "드라마", es: "Drama", fr: "Drame", zh: "剧情", zht: "劇情", pt: "Drama", de: "Drama", it: "Drammatico" },
  "Comedy": { ja: "コメディ", en: "Comedy", ko: "코미디", es: "Comedia", fr: "Comédie", zh: "喜剧", zht: "喜劇", pt: "Comédia", de: "Komödie", it: "Commedia" },
  "Kids": { ja: "キッズ", en: "Kids", ko: "키즈", es: "Infantil", fr: "Enfants", zh: "儿童", zht: "兒童", pt: "Infantil", de: "Kinder", it: "Bambini" },
  "Family": { ja: "ファミリー", en: "Family", ko: "가족", es: "Familiar", fr: "Familial", zh: "家庭", zht: "家庭", pt: "Família", de: "Familie", it: "Famiglia" },
  "Action": { ja: "アクション", en: "Action", ko: "액션", es: "Acción", fr: "Action", zh: "动作", zht: "動作", pt: "Ação", de: "Action", it: "Azione" },
  "Adventure": { ja: "冒険", en: "Adventure", ko: "모험", es: "Aventura", fr: "Aventure", zh: "冒险", zht: "冒險", pt: "Aventura", de: "Abenteuer", it: "Avventura" },
  "Science Fiction": { ja: "SF", en: "Science Fiction", ko: "SF", es: "Ciencia ficción", fr: "Science-fiction", zh: "科幻", zht: "科幻", pt: "Ficção científica", de: "Science-Fiction", it: "Fantascienza" },
  "Fantasy": { ja: "ファンタジー", en: "Fantasy", ko: "판타지", es: "Fantasía", fr: "Fantastique", zh: "奇幻", zht: "奇幻", pt: "Fantasia", de: "Fantasy", it: "Fantasy" },
  "War": { ja: "戦争", en: "War", ko: "전쟁", es: "Bélica", fr: "Guerre", zh: "战争", zht: "戰爭", pt: "Guerra", de: "Krieg", it: "Guerra" },
  "Romance": { ja: "ロマンス", en: "Romance", ko: "로맨스", es: "Romance", fr: "Romance", zh: "爱情", zht: "愛情", pt: "Romance", de: "Liebe", it: "Romantico" },
  "Mystery": { ja: "ミステリー", en: "Mystery", ko: "미스터리", es: "Misterio", fr: "Mystère", zh: "悬疑", zht: "懸疑", pt: "Mistério", de: "Mystery", it: "Mistero" },
  "Horror": { ja: "ホラー", en: "Horror", ko: "호러", es: "Terror", fr: "Horreur", zh: "恐怖", zht: "恐怖", pt: "Terror", de: "Horror", it: "Horror" },
  "History": { ja: "歴史", en: "History", ko: "역사", es: "Historia", fr: "Histoire", zh: "历史", zht: "歷史", pt: "História", de: "Geschichte", it: "Storia" }
};
const T = k => (I18N[k] && (I18N[k][LANG] || I18N[k].en || I18N[k].ja)) || k;
const L = (o, f) => { if (!o) return ""; if (LANG === "ja") return o[f] || o[f + "En"] || ""; return o[f + cap(LANG)] || o[f + "En"] || o[f] || ""; };
const LT = (o) => { if (!o) return ""; return o[LANG] || o.en || o.ja || ""; };
function cap(l) { return l === "zht" ? "Zht" : l.charAt(0).toUpperCase() + l.slice(1); }
const workTitle = w => LT(w.title);
const workOverview = w => LT(w.overview);
const workView = w => LT(w.view);

const ERAS = ["1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"];
let curTab = "today", workFilter = "all", workSort = "trend", songFilter = "all", studioFilter = "all", litNode = null;
/* perf lane stage 3: per-view lazy DOM build (type B). viewLang[v] is
   the language view v was last built in; render() builds only the
   visible view and invalidates the rest for their next activation. */
const VIEWFN = { today: () => { renderHome(); renderToday(); }, river: () => renderRiver(), shelf: () => { renderShelf(); if (!detailMerged) ensureDetail().then(refreshViewTexts); }, works: () => renderWorks(), songs: () => { renderSongs(); if (!extraMerged) ensureExtra(); }, lineage: () => renderLineage(), studios: () => { renderStudios(); if (!extraMerged) ensureExtra(); }, lenses: () => renderLenses() };
const viewLang = {};

function dayIndex(n) { const d = new Date(); const s = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); return ((s % n) + n) % n; }

function render() {
  document.documentElement.lang = LANG;
  document.title = T("title");
  $("#lang-cur").textContent = LANG_NAMES[LANG];
  $("#sig").innerHTML = esc(T("sig")).replace("手から手へ", '<span class="hl">手から手へ</span>');
  if (LANG !== "ja") $("#sig").textContent = T("sig");
  const subEl = $("#sub"); if (subEl) subEl.textContent = T("sub");
  $("#counts").textContent = T("counts").replace("{w}", W.length).replace("{s}", S.length);
  const tabs = [["today", "tabToday"], ["river", "tabRiver"], ["shelf", "tabShelf"], ["works", "tabWorks"], ["songs", "tabSongs"], ["lineage", "tabLineage"], ["studios", "tabStudios"], ["lenses", "tabLenses"]];
  $("#tabs").innerHTML = tabs.map(([k, lk]) => `<button data-tab="${k}" class="${curTab === k ? "on" : ""}">${esc(T(lk))}</button>`).join("");
  document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => { curTab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); });
  document.querySelectorAll("section.view").forEach(v => v.classList.toggle("on", v.id === "view-" + curTab));
  for (const k in VIEWFN) if (k !== curTab) delete viewLang[k];
  if (VIEWFN[curTab] && viewLang[curTab] !== LANG) { VIEWFN[curTab](); viewLang[curTab] = LANG; }
  $("#studio-rpt-foot").innerHTML = `<a href="https://docs.google.com/forms/d/e/1FAIpQLSebTCQQIVVt8AAU9rRVa0eDISQtyBpkN14BrClhLfMWQhAzDw/viewform?usp=pp_url&entry.1596403552=${encodeURIComponent("anime | page | ANIME — アニメ図鑑")}" target="_blank" rel="noopener">${esc(T("report"))}</a>`;
  $("#tmdb-note").textContent = T("tmdb");
  if (wallSort) wallSort.refresh();
}

/* Walls show one representative per series (2026-12-23, at Ryuichi's word):
   season records share their series' TMDB id and popularity, so listing
   them all floods the trending wall with one franchise. Group by TMDB id +
   media type and keep the base series record (or the earliest season when
   a group has no base record). Season records stay in the data and remain
   reachable from the series detail's season relations and the era shelves. */
function wallReps(list) {
  const groups = new Map();
  for (const w of list) {
    const key = `${w.tmdbId}|${w.mediaType || ""}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  const reps = [];
  for (const g of groups.values()) {
    const base = g.find(w => typeof w.season !== "number");
    reps.push(base || g.slice().sort((a, b) => a.season - b.season)[0]);
  }
  return reps;
}

/* Poster wall user sort — shared PosterSort component (2026-12-25).
   Display-side only: the default order below stays the stored rule;
   PosterSort.sort() re-orders a copy for display when the user picks
   another option, and returns the list unchanged for "pop". */
let wallSort = null;
function ensureWallSort() {
  if (wallSort || !window.PosterSort) return wallSort;
  const wall = $("#pwall");
  if (!wall || !wall.parentNode) return null;
  const bar = document.createElement("div");
  bar.className = "psort-bar";
  wall.parentNode.insertBefore(bar, wall);
  wallSort = PosterSort.mount({
    room: "anime",
    lang: () => LANG,
    options: [
      { id: "pop" },
      { id: "year-desc", key: r => r.year, type: "num", dir: -1 },
      { id: "year-asc", key: r => r.year, type: "num", dir: 1 },
      { id: "title", key: r => workTitle(r), type: "str" },
      { id: "rating", key: r => r.rating, type: "num", dir: -1 }
    ],
    onChange: () => renderHome()
  });
  bar.appendChild(wallSort.el);
  return wallSort;
}
document.addEventListener("DOMContentLoaded", () => { if (ensureWallSort()) renderHome(); });

/* Poster wall under today's cards (today tab): FILM-style — posters only,
   no text blocks. Order = "trending now": popularity (refreshed daily)
   descending. Works without a popularity value go last, newest first; id
   breaks final ties so the order is stable across renders. */
function renderHome() {
  const num = id => { const n = parseInt(String(id).replace(/\D/g, ""), 10); return isNaN(n) ? 0 : n; };
  const items = wallReps(W).sort((a, b) => {
    const pa = typeof a.popularity === "number" ? a.popularity : -1;
    const pb = typeof b.popularity === "number" ? b.popularity : -1;
    if (pb !== pa) return pb - pa;
    if (b.year !== a.year) return b.year - a.year;
    return num(a.id) - num(b.id);
  });
  const shown = ensureWallSort() ? wallSort.sort(items) : items;
  $("#pwall").innerHTML = shown.map((w, idx) => `<button class="pcard" data-wid="${w.id}" aria-label="${esc(workTitle(w))}"><img ${idx < 12 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async" src="${esc(w.img)}" alt=""></button>`).join("");
  bindCards($("#pwall"));
}

function renderToday() {
  $("#today-anime-hd").textContent = T("todayAnime");
  $("#today-study-hd").textContent = T("todayStudy");
  if (W.length) {
    const w = W[dayIndex(W.length)];
    $("#today-anime").innerHTML = `<div class="today-flex"><span class="afit"><img src="${esc(w.img)}" alt=""></span><div><div class="tt">${esc(workTitle(w))}</div><div class="meta">${w.year} · ${esc(T(w.mediaType === "movie" ? "movie" : "tv"))}${w.studio ? " · " + esc(nameL(w.studio)) : ""}</div><p class="vp">${esc(workView(w))}</p></div></div>`;
    $("#today-anime").querySelector("img").onclick = () => openWork(w.id);
    $("#today-anime").querySelector(".tt").style.cursor = "pointer";
    $("#today-anime").querySelector(".tt").onclick = () => openWork(w.id);
  }
  if (ST.lenses.length) {
    const l = ST.lenses[dayIndex(ST.lenses.length)];
    $("#today-study").innerHTML = `<div class="lens-body"><div class="lt">${esc(LT(l.title))}</div><p>${esc(LT(l.body))}</p></div>`;
  }
}

function wcard(w) {
  return `<button class="wcard" data-wid="${w.id}"><span class="pw"><img loading="lazy" decoding="async" src="${esc(w.img)}" alt=""></span><span class="wt">${esc(workTitle(w))}</span><span class="wy">${w.year}<span class="tag ${w.mediaType}">${esc(T(w.mediaType === "movie" ? "movie" : "tv"))}</span></span></button>`;
}

function renderRiver() {
  $("#river-h").textContent = T("riverH");
  $("#river-lede").textContent = T("riverLede");
  $("#river").innerHTML = ERAS.map(e => {
    const items = W.filter(w => w.era === e).sort((a, b) => a.year - b.year);
    if (!items.length) return "";
    const era = (ST.eras || []).find(x => x.key === e);
    return `<div class="era"><div class="era-hd"><span class="yr">${e.replace("s", "")}s</span><span class="air">${esc(era ? LT(era.air) : "")}</span></div><div class="river-row">${items.map(wcard).join("")}</div></div>`;
  }).join("");
  bindCards($("#river"));
}

/* ---- NA-1 (2026-12-22): the Era Shelf ----
   ORREL grammar (Lisa's camera shelf) moved to anime history: works are
   shelved in chronological order (year + title + one line each), and one
   work per era lies under a cover painted in that era's own technology —
   film scratches, stacked cel sheets, digital paint pixels, gradients,
   streaming noise. Rubbing the cover develops it: the input (friction)
   matches the era's craft (parting cels, wiping film). Covers are drawn
   in code on canvas; no image assets. Developed state survives re-renders
   (language switches) via devDone. */
const devDone = {};
function rubKeyFor(era) { return era === "1960s" ? "rubFilm" : era === "2000s" ? "rubPix" : era === "2010s" ? "rubGrad" : era === "2020s" ? "rubStream" : "rubCel"; }
function texKind(era) { return era === "1960s" ? "film" : era === "2000s" ? "pix" : era === "2010s" ? "grad" : era === "2020s" ? "stream" : "cel"; }
function oneLine(w) {
  let s = workView(w) || workOverview(w) || "";
  let cut = s.length;
  const i1 = s.indexOf("。"); if (i1 >= 0) cut = Math.min(cut, i1 + 1);
  const i2 = s.indexOf(". "); if (i2 >= 0) cut = Math.min(cut, i2 + 1);
  s = s.slice(0, cut);
  return s.length > 68 ? s.slice(0, 68) + "…" : s;
}
function renderShelf() {
  $("#shelf-h").textContent = T("shelfH");
  $("#shelf-lede").textContent = T("shelfLede");
  $("#shelf").innerHTML = ERAS.map(e => {
    const items = W.filter(w => w.era === e).sort((a, b) => a.year - b.year);
    if (!items.length) return "";
    const era = (ST.eras || []).find(x => x.key === e);
    const rep = items[0];
    const done = !!devDone[e];
    return `<div class="era"><div class="era-hd"><span class="yr">${e.replace("s", "")}s</span><span class="air">${esc(era ? LT(era.air) : "")}</span></div>`
      + `<div class="dev"><div class="dev-pw"><img src="${esc(rep.img)}" alt="">${done ? "" : `<canvas class="dev-cv" data-era="${e}" width="336" height="504"></canvas>`}</div>`
      + `<div class="dev-tx"><div class="dev-tech">${esc(T(rubKeyFor(e)))}</div>`
      + `<div class="dev-title" data-wid="${rep.id}">${esc(workTitle(rep))}</div><div class="dev-year">${rep.year}</div>`
      + `<p class="dev-air">${esc(workView(rep))}</p>`
      + (done
        ? `<div class="dev-row"><span class="dev-pct">${esc(T("shelfDone"))}</span></div>`
        : `<p class="dev-hint">${esc(T("shelfRubHint"))}</p><div class="dev-row"><span class="dev-pct" data-pct="${e}">0%</span><button type="button" class="dev-btn" data-dev="${e}">${esc(T("shelfReveal"))}</button></div>`)
      + `</div></div>`
      + `<div class="river-row">${items.map(w => `<button class="wcard" data-wid="${w.id}"><span class="pw"><img loading="lazy" decoding="async" src="${esc(w.img)}" alt=""></span><span class="wt">${esc(workTitle(w))}</span><span class="wy">${w.year}</span><span class="sl">${esc(oneLine(w))}</span></button>`).join("")}</div></div>`;
  }).join("");
  bindCards($("#shelf"));
  $("#shelf").querySelectorAll(".dev-title").forEach(el => el.onclick = () => openWork(el.dataset.wid));
  $("#shelf").querySelectorAll("[data-dev]").forEach(b => b.onclick = () => finishDev(b.dataset.dev, true));
  $("#shelf").querySelectorAll("canvas.dev-cv").forEach(cv => { paintCover(cv, texKind(cv.dataset.era)); bindRub(cv); });
}
function paintCover(cv, kind) {
  const ctx = cv.getContext("2d"), w = cv.width, h = cv.height;
  let seed = 1234567;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (kind === "film") {
    ctx.fillStyle = "#43434b"; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) { const g = rnd() > .5 ? 255 : 0; ctx.fillStyle = `rgba(${g},${g},${g},${(rnd() * .14).toFixed(2)})`; ctx.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
    for (let i = 0; i < 26; i++) { const x = rnd() * w; ctx.strokeStyle = `rgba(230,230,220,${(0.10 + rnd() * 0.22).toFixed(2)})`; ctx.lineWidth = rnd() < .85 ? 1 : 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (rnd() * 8 - 4), h); ctx.stroke(); }
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(0, 0, 14, h); ctx.fillRect(w - 14, 0, 14, h);
  } else if (kind === "cel") {
    ctx.fillStyle = "#4a4438"; ctx.fillRect(0, 0, w, h);
    const cols = ["rgba(140,190,255,.20)", "rgba(255,170,200,.16)", "rgba(170,255,210,.14)", "rgba(255,230,160,.15)"];
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = cols[i]; ctx.lineWidth = 3; const ox = rnd() * 36 - 18, oy = rnd() * 36 - 18; ctx.strokeRect(26 + ox, 26 + oy, w - 52, h - 52); }
    for (let i = 0; i < 130; i++) { ctx.fillStyle = `rgba(20,18,12,${(rnd() * .16).toFixed(2)})`; ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, rnd() * 22 + 4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "rgba(240,240,230,.5)"; ctx.lineWidth = 2;
    [[30, 30], [w - 30, 30], [30, h - 30], [w - 30, h - 30]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9); ctx.stroke(); });
  } else if (kind === "pix") {
    const gx = 14, gy = 21, cw = w / gx, ch = h / gy;
    for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++) { const v = 40 + rnd() * 70; ctx.fillStyle = `rgb(${v | 0},${(v + 14) | 0},${(v + 34) | 0})`; ctx.fillRect(x * cw, y * ch, cw + 1, ch + 1); }
  } else if (kind === "grad") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#5a4a9e"); g.addColorStop(.5, "#2b3a7a"); g.addColorStop(1, "#0f5e6e");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const x = rnd() * w, y = rnd() * h; const rg = ctx.createRadialGradient(x, y, 4, x, y, 60 + rnd() * 90); rg.addColorStop(0, "rgba(255,255,255,.13)"); rg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h); }
  } else {
    ctx.fillStyle = "#23242e"; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 18) { if (rnd() < .5) { ctx.fillStyle = `rgba(255,77,141,${(rnd() * .28).toFixed(2)})`; ctx.fillRect(rnd() * 30 - 15, y, w, 5 + rnd() * 8); ctx.fillStyle = `rgba(55,224,200,${(rnd() * .28).toFixed(2)})`; ctx.fillRect(rnd() * 30 - 15, y + 6, w, 4 + rnd() * 6); } }
    for (let i = 0; i < 380; i++) { const v = (120 + rnd() * 120) | 0; ctx.fillStyle = `rgba(${v},${v},${v + 20},${(rnd() * .2).toFixed(2)})`; ctx.fillRect(rnd() * w, rnd() * h, 8, 8); }
  }
}
function bindRub(cv) {
  const ctx = cv.getContext("2d"), era = cv.dataset.era;
  let down = false, last = null, tick = 0;
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
  const erase = p => {
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "rgba(0,0,0,1)"; /* paintCover leaves a translucent strokeStyle behind — erase must be fully opaque */
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 54;
    ctx.beginPath();
    if (last) { ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); } else { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + .1, p.y + .1); }
    ctx.stroke(); last = p;
  };
  const frac = () => {
    const t = document.createElement("canvas"); t.width = 28; t.height = 42;
    const tc = t.getContext("2d"); tc.drawImage(cv, 0, 0, 28, 42);
    const d = tc.getImageData(0, 0, 28, 42).data;
    let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 110) clear++;
    return clear / (28 * 42);
  };
  const upd = () => {
    const f = frac();
    const el = document.querySelector(`[data-pct="${era}"]`);
    if (el) el.textContent = Math.round(f * 100) + "%";
    if (f >= 0.55) finishDev(era, false);
  };
  cv.addEventListener("pointerdown", e => { down = true; last = null; try { cv.setPointerCapture(e.pointerId); } catch (_) {} erase(pos(e)); upd(); });
  cv.addEventListener("pointermove", e => { if (!down) return; erase(pos(e)); if (++tick % 3 === 0) upd(); });
  ["pointerup", "pointercancel"].forEach(ev => cv.addEventListener(ev, () => { down = false; last = null; upd(); }));
}
function finishDev(era, instant) {
  if (devDone[era]) return;
  devDone[era] = true;
  const cv = document.querySelector(`canvas.dev-cv[data-era="${era}"]`);
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (cv && !instant && !reduced) {
    cv.style.transition = "opacity .5s";
    cv.style.opacity = "0";
    setTimeout(() => renderShelf(), 520);
  } else renderShelf();
}

/* Works wall order (2026-12-23): default is "trending now" — TMDB popularity
   (refreshed daily by card-daily-refresh) descending, same comparator as the
   home poster wall. Year and title orders stay available as sort chips. */
function renderWorks() {
  $("#works-h").textContent = T("worksH");
  $("#works-lede").textContent = T("worksLede");
  const eras = ["all", ...ERAS];
  $("#work-filters").innerHTML = eras.map(e => `<button data-f="${e}" class="${workFilter === e ? "on" : ""}">${e === "all" ? esc(T("fAll")) : e}</button>`).join("");
  document.querySelectorAll("#work-filters button").forEach(b => b.onclick = () => { workFilter = b.dataset.f; renderWorks(); });
  const sorts = [["trend", "sortTrend"], ["year", "sortYear"], ["name", "sortName"]];
  $("#work-sorts").innerHTML = `<span class="sort-lab">${esc(T("sortLabel"))}</span>` + sorts.map(([k, lk]) => `<button data-s="${k}" class="${workSort === k ? "on" : ""}">${esc(T(lk))}</button>`).join("");
  document.querySelectorAll("#work-sorts button").forEach(b => b.onclick = () => { workSort = b.dataset.s; renderWorks(); });
  const num = id => { const n = parseInt(String(id).replace(/\D/g, ""), 10); return isNaN(n) ? 0 : n; };
  const items = wallReps(W.filter(w => workFilter === "all" || w.era === workFilter));
  if (workSort === "trend") items.sort((a, b) => {
    const pa = typeof a.popularity === "number" ? a.popularity : -1;
    const pb = typeof b.popularity === "number" ? b.popularity : -1;
    if (pb !== pa) return pb - pa;
    if (b.year !== a.year) return b.year - a.year;
    return num(a.id) - num(b.id);
  });
  else if (workSort === "name") items.sort((a, b) => workTitle(a).localeCompare(workTitle(b), LANG) || (a.year - b.year) || (num(a.id) - num(b.id)));
  else items.sort((a, b) => (a.year - b.year) || (num(a.id) - num(b.id)));
  $("#wall").innerHTML = items.length ? items.map(wcard).join("") : `<div class="nohit" style="grid-column:1/-1;text-align:center;padding:28px 16px;opacity:.75;font-size:14px;line-height:1.7">${esc(T("lNoHit"))}</div>`;
  bindCards($("#wall"));
}

function renderSongs() {
  $("#songs-h").textContent = T("songsH");
  $("#songs-lede").textContent = T("songsLede");
  const kinds = ["all", "OP", "ED", "INS", "THEME", "BGM"];
  $("#song-filters").innerHTML = kinds.map(k => `<button data-f="${k}" class="${songFilter === k ? "on" : ""}">${k === "all" ? esc(T("fAll")) : esc(T("k" + k))}</button>`).join("");
  document.querySelectorAll("#song-filters button").forEach(b => b.onclick = () => { songFilter = b.dataset.f; renderSongs(); });
  const items = S.filter(s => songFilter === "all" || s.kind === songFilter);
  $("#song-list").innerHTML = items.length ? items.map(s => `<button class="srow" data-sid="${s.id}"><img loading="lazy" src="${esc(s.img)}" alt=""><span><span class="st">${esc(s.title)}</span><br><span class="sa">${esc(nameA(s.artist))} — ${esc(s.workId && WBID[s.workId] ? LT(WBID[s.workId].title) : s.workTitle)}（${s.workYear}）</span></span><span class="sk">${esc(T("k" + s.kind))}</span></button>`).join("") : `<div class="nohit" style="grid-column:1/-1;text-align:center;padding:28px 16px;opacity:.75;font-size:14px;line-height:1.7">${esc(T("lNoHit"))}</div>`;
  document.querySelectorAll("#song-list .srow").forEach(b => b.onclick = () => openSong(b.dataset.sid));
}

function renderLineage() {
  $("#lin-h").textContent = T("linH");
  $("#lin-lede").textContent = T("linLede");
  const { nodes, edges } = ST.lineage;
  const fam = new Set();
  if (litNode) {
    fam.add(litNode);
    edges.forEach(e => { if (e.from === litNode) fam.add(e.to); if (e.to === litNode) fam.add(e.from); });
  }
  $("#lin-nodes").innerHTML = nodes.map(n => `<button class="lin-node ${litNode && fam.has(n.id) ? "lit" : ""}" data-nid="${n.id}">${esc(LT(n.name))}<small>${esc(LT(n.sub))}</small></button>`).join("");
  document.querySelectorAll("#lin-nodes .lin-node").forEach(b => b.onclick = () => { litNode = litNode === b.dataset.nid ? null : b.dataset.nid; renderLineage(); });
  const nm = id => { const n = nodes.find(x => x.id === id); return n ? LT(n.name) : id; };
  $("#lin-edges").innerHTML = edges.map(e => `<div class="lin-edge ${litNode && (e.from === litNode || e.to === litNode) ? "lit" : ""}"><b>${esc(nm(e.from))}</b> → <b>${esc(nm(e.to))}</b> — ${esc(LT(e.label))}</div>`).join("");
}

const KIND_ORDER = ["studio", "producer", "publisher", "broadcaster", "agency", "music", "sponsor", "committee", "other"];
const kindLabel = k => T("sk" + k.charAt(0).toUpperCase() + k.slice(1));
function renderStudios() {
  $("#studios-h").textContent = T("studiosH");
  $("#studios-lede").textContent = T("studiosLede");
  const kinds = KIND_ORDER.filter(k => SD.some(s => s.kind === k));
  $("#studio-filters").innerHTML = ["all", ...kinds].map(k => `<button data-f="${k}" class="${studioFilter === k ? "on" : ""}">${k === "all" ? esc(T("fAll")) : esc(kindLabel(k))}</button>`).join("");
  document.querySelectorAll("#studio-filters button").forEach(b => b.onclick = () => { studioFilter = b.dataset.f; renderStudios(); });
  const items = SD.filter(s => studioFilter === "all" || s.kind === studioFilter);
  $("#studio-list").innerHTML = items.length ? items.map(s => {
    const meta = [s.founded ? String(s.founded) : "", s.hq ? LT(s.hq) : "", T("wkUnit").replace("{n}", s.works.length)].filter(Boolean).join(" · ");
    return `<button class="scard" data-sid="${s.id}"><span><span class="snm">${esc(LT(s.name))}</span><br><span class="smeta">${esc(meta)}</span></span><span class="skind k-${s.kind}">${esc(kindLabel(s.kind))}</span></button>`;
  }).join("") : `<div class="nohit" style="grid-column:1/-1;text-align:center;padding:28px 16px;opacity:.75;font-size:14px;line-height:1.7">${esc(T("lNoHit"))}</div>`;
  document.querySelectorAll("#studio-list .scard").forEach(b => b.onclick = () => openStudio(b.dataset.sid));
}
function openStudio(id) {
  if (!extraMerged) { ensureExtra().then(() => openStudio(id)); return; }
  const s = SDBID[id]; if (!s) return;
  mhistNote("studio", id);
  const title = LT(s.name);
  const sub = s.name.ja !== title ? s.name.ja : (s.name.en !== title ? s.name.en : "");
  $("#modal-body").innerHTML = `
    <div class="mt" style="font-size:20px;font-weight:800;line-height:1.35">${esc(title)}</div>
    ${sub ? `<div class="mo" style="color:var(--mut);font-size:13px;margin-top:2px">${esc(sub)}</div>` : ""}
    <dl class="m-rows">
      ${row(T("lKind"), kindLabel(s.kind))}${row(T("lFounded"), s.founded ? String(s.founded) : "")}${row(T("lHQ"), s.hq ? LT(s.hq) : "")}
    </dl>
    <div class="m-sec view-sec"><h3>${esc(T("lView"))}</h3><p>${esc(LT(s.view))}</p></div>
    <div class="m-sec"><h3>${esc(T("lStudioWorks"))}</h3><div class="st-works">${s.works.map(wid => { const w = WBID[wid]; return w ? `<button class="st-work" data-wid="${w.id}"><img loading="lazy" src="${esc(w.img)}" alt=""><span>${esc(workTitle(w))}（${w.year}）</span></button>` : ""; }).join("")}</div></div>`;
  showModal();
  document.querySelectorAll("#modal .st-work").forEach(b => b.onclick = () => openWork(b.dataset.wid));
}
function studioLinks(str) {
  if (!str) return "";
  return str.split(/[、,／\/]/).map(p => p.trim()).filter(Boolean).map(p => {
    const s = SDKEY[p];
    return s ? `<a class="studio-link" data-studio="${esc(s.id)}">${esc(nameL(p))}</a>` : esc(nameL(p));
  }).join("、");
}
function rowHtml(k, html) { return html ? `<div><dt>${esc(k)}</dt><dd>${html}</dd></div>` : ""; }

function renderLenses() {
  $("#lens-h").textContent = T("lensH");
  $("#lens-lede").textContent = T("lensLede");
  $("#lens-list").innerHTML = ST.lenses.map((l, i) => `<div class="lens-card" data-lid="${l.id}"><button><span class="no">LENS ${String(i + 1).padStart(2, "0")}</span><span class="lt2">${esc(LT(l.title))}</span><span class="chev">▾</span></button><div class="lb">${esc(LT(l.body))}</div></div>`).join("");
  document.querySelectorAll("#lens-list .lens-card>button").forEach(b => b.onclick = () => b.parentElement.classList.toggle("open"));
}

function bindCards(root) { root.querySelectorAll(".wcard,.pcard").forEach(b => b.onclick = () => openWork(b.dataset.wid)); }

function row(k, v) { return v ? `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>` : ""; }
/* Related works (2026-12-22): franchise relations from Kitsu media-relationships
   + TMDB collections, anchored on unique IDs (relations-data.js). */
const ROLEKEY = { sequel: "rSequel", prequel: "rPrequel", side_story: "rSideStory", spinoff: "rSpinoff", parent_story: "rMainStory", full_story: "rMainStory", summary: "rSummary", alternative_version: "rAltVersion", alternative_setting: "rAltSetting", adaptation: "rAdaptation", series: "rSeries", season: "rSeason" };
function relatedHtml(w){
  const rel = (window.ANIME_RELATIONS || {})[w.id] || [];
  if (!rel.length) return "";
  const items = rel.map(r => {
    const rw = WBID[r.to]; if (!rw) return "";
    return `<button class="st-work" data-rel="${rw.id}"><img loading="lazy" src="${esc(rw.img)}" alt=""><span class="rr">${esc(T(ROLEKEY[r.role] || "rSeries"))}</span><span>${esc(workTitle(rw))}（${rw.year}）</span></button>`;
  }).join("");
  return items ? `<div class="m-sec rel-sec"><h3>${esc(T("lRelated"))}</h3><div class="st-works">${items}</div></div>` : "";
}
document.addEventListener("click", e => {
  const b = e.target.closest(".rel-sec .st-work");
  if (b) openWork(b.dataset.rel);
});
/* In-modal back navigation (standing rule 2026-12-22): a page-local history
   stack across work/song/studio details; the back button appears only when
   the stack is non-empty; closing the modal clears it. Browser history is
   not used. */
let MHIST = [], MCUR = null, MBACK = false;
function mhistNote(kind, id) {
  if (MBACK) { MBACK = false; }
  else if (MCUR && (MCUR.kind !== kind || MCUR.id !== id) && $("#modal").classList.contains("open")) MHIST.push(MCUR);
  MCUR = { kind, id };
  mhistSync();
}
function mhistSync() {
  const b = $("#modal-back"); if (!b) return;
  b.textContent = "← " + T("lBack");
  b.setAttribute("aria-label", T("lBack"));
  b.classList.toggle("show", MHIST.length > 0);
}
function mhistBack() {
  const prev = MHIST.pop(); if (!prev) return;
  MBACK = true;
  if (prev.kind === "work") openWork(prev.id);
  else if (prev.kind === "song") openSong(prev.id);
  else openStudio(prev.id);
  mhistSync();
}
function openWork(id) {
  if (detailMerged) { openWorkFull(id); return; }
  ensureDetail().then(() => openWorkFull(id));
}
function openWorkFull(id) {
  const w = W.find(x => x.id === id); if (!w) return;
  mhistNote("work", id);
  const _sh = $("#modal .sheet"); if (_sh) _sh.scrollTop = 0;
  const genres = (w.genres || []).map(g => (GENRES[g] && LT(GENRES[g])) || g).join(" / ");
  $("#modal-body").innerHTML = `
    <div class="m-flex"><span class="afit"><img src="${esc(w.img)}" alt=""></span><div>
      <div class="mt">${esc(workTitle(w))}</div>
      <div class="mo">${esc(w.originalTitle || "")}</div>
      <dl class="m-rows">
        ${row(T("lYear"), String(w.year))}${row(T("lType"), T(w.mediaType === "movie" ? "movie" : "tv"))}
        ${row(T("lGenre"), genres)}${rowHtml(T("lStudio"), studioLinks(w.studio))}${row(T("lDirector"), nameL(w.director))}
        ${row(T("lCast"), (w.cast || []).join("、"))}
      </dl>
    </div></div>
    ${workOverview(w) ? `<div class="m-sec"><h3>${esc(T("lOverview"))}</h3><p>${esc(workOverview(w))}</p></div>` : ""}
    ${relatedHtml(w)}
    <div class="m-sec view-sec"><h3>${esc(T("lView"))}</h3><p>${esc(workView(w))}</p></div>`;
  showModal();
  document.querySelectorAll("#modal .studio-link").forEach(a => a.onclick = () => openStudio(a.dataset.studio));
}
function openSong(id) {
  if (!extraMerged) { ensureExtra().then(() => openSong(id)); return; }
  const s = S.find(x => x.id === id); if (!s) return;
  mhistNote("song", id);
  $("#modal-body").innerHTML = `
    <div class="m-flex"><span class="afit"><img src="${esc(s.img)}" alt=""></span><div>
      <div class="mt">${esc(s.title)}</div>
      <div class="mo">${esc(nameA(s.artist))}</div>
      <dl class="m-rows">
        ${row(T("lWork"), (s.workId && WBID[s.workId] ? LT(WBID[s.workId].title) : s.workTitle) + "（" + s.workYear + "）")}${row(T("lType"), T("k" + s.kind))}
        ${row(T("lYear"), String(s.year || ""))}${row(T("lComposer"), s.composer)}
      </dl>
    </div></div>
    ${LT(s.note) ? `<div class="m-sec"><h3>${esc(T("lNote"))}</h3><p>${esc(LT(s.note))}</p></div>` : ""}
    <div class="m-sec view-sec"><h3>${esc(T("lSongView"))}</h3><p>${esc(LT(s.view))}</p></div>`;
  showModal();
}
function showModal() { $("#modal").classList.add("open"); $("#modal").setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
function hideModal() { $("#modal").classList.remove("open"); $("#modal").setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; MHIST = []; MCUR = null; mhistSync(); }
$("#modal-x").onclick = hideModal;
$("#modal-back").onclick = mhistBack;
$("#modal-scrim").onclick = hideModal;
document.addEventListener("keydown", e => { if (e.key === "Escape") hideModal(); });

/* language menu */
const menu = $("#lang-menu");
menu.innerHTML = LANGS.map(l => `<button data-l="${l}" class="${l === LANG ? "on" : ""}">${LANG_NAMES[l]}</button>`).join("");
$("#lang-btn").onclick = e => { e.stopPropagation(); menu.classList.toggle("open"); };
document.addEventListener("click", e => { if (!menu.contains(e.target)) menu.classList.remove("open"); });
menu.querySelectorAll("button").forEach(b => b.onclick = () => { LANG = b.dataset.l; localStorage.setItem("studio-lang", LANG); menu.classList.remove("open"); render(); });

render();

/* perf mainfix (2026-12-26): the full background prefetch is gone. The
   today card and the era shelf are the only startup surfaces that show
   detail text, so the background warms ONLY the chunk holding today's
   work (refreshViewTexts then re-renders today/shelf exactly as the old
   full merge did). Everything else loads on demand: openWork waits for
   the full detail merge, the shelf tab pulls the full merge, and the
   songs/studios tabs pull ensureExtra (mergeExtraParts re-renders them
   and updates the counts, same as the old background merge did). */
function warmTodayDetail() { const w = W.length ? W[dayIndex(W.length)] : null; if (w) ensureWorkDetail(w.id).then(refreshViewTexts); }
if ("requestIdleCallback" in window) requestIdleCallback(warmTodayDetail, { timeout: 2500 });
else setTimeout(warmTodayDetail, 1200);
