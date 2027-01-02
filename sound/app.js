"use strict";
const D = window.SOUND_DATA;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const I18N = {
  title: { ja: "SOUND — 声の図鑑 | STUDIO", en: "SOUND — An Atlas of Voices | STUDIO", ko: "SOUND — 목소리 도감 | STUDIO", es: "SOUND — Atlas de voces | STUDIO", fr: "SOUND — Atlas des voix | STUDIO", zh: "SOUND — 声音图鉴 | STUDIO", zht: "SOUND — 聲音圖鑑 | STUDIO", pt: "SOUND — Atlas de vozes | STUDIO", de: "SOUND — Atlas der Stimmen | STUDIO", it: "SOUND — Atlante delle voci | STUDIO" },
  back: { ja: "戻る", en: "Back", ko: "뒤로", es: "Atrás", fr: "Retour", zh: "返回", zht: "返回", pt: "Voltar", de: "Zurück", it: "Indietro" },
  sig: { ja: "声は、受け継がれる楽器である。", en: "The voice is an instrument that is handed down.", ko: "목소리는 이어받는 악기이다.", es: "La voz es un instrumento que se hereda.", fr: "La voix est un instrument qui se transmet.", zh: "声音，是一件被传承的乐器。", zht: "聲音，是一件被傳承的樂器。", pt: "A voz é um instrumento que se transmite.", de: "Die Stimme ist ein Instrument, das weitergegeben wird.", it: "La voce è uno strumento che si tramanda." },
  introBar: { ja: "はじめに・今日の音楽学", en: "Introduction · Today's Musicology", ko: "소개 · 오늘의 음악학", es: "Introducción · Musicología de hoy", fr: "Introduction · Musicologie du jour", zh: "简介 · 今日音乐学", zht: "簡介 · 今日音樂學", pt: "Introdução · Musicologia de hoje", de: "Einführung · Musikologie von heute", it: "Introduzione · Musicologia di oggi" },
  sub: { ja: "世界的に有名な歌手を、歴史と系譜で辿る図鑑。誰の声を受けて、誰へ渡したか——その線の上に、一人ひとりが立っている。", en: "An atlas of the world's great singers, traced through history and lineage — whose voice each received, and to whom they passed it on.", ko: "세계적인 가수들을 역사와 계보로 따라가는 도감.", es: "Un atlas de grandes cantantes trazados por la historia y el linaje.", fr: "Un atlas des grands chanteurs, retracés par l'histoire et la lignée.", zh: "一部通过历史与谱系追溯世界著名歌手的图鉴。", zht: "一部透過歷史與譜系追溯世界著名歌手的圖鑑。", pt: "Um atlas de grandes cantores traçados pela história e pela linhagem.", de: "Ein Atlas großer Sänger, verfolgt durch Geschichte und Abstammung.", it: "Un atlante di grandi cantanti, tracciati attraverso storia e discendenza." },
  search: { ja: "歌手・曲・ジャンルで探す", en: "Search singers, songs, genres", ko: "가수·곡·장르로 검색", es: "Buscar cantantes, canciones, géneros", fr: "Rechercher chanteurs, chansons, genres", zh: "搜索歌手、歌曲、流派", zht: "搜尋歌手、歌曲、流派", pt: "Pesquisar cantores, músicas, gêneros", de: "Sänger, Songs, Genres suchen", it: "Cerca cantanti, brani, generi" },
  foot: { ja: "数字（売上・音域・記録）は出典のあるものだけを載せています。音域は測り方で変わるため、半音数と測り方を併記します。伝説として広まる未確認の数値は載せていません。ジャケット画像は Cover Art Archive（各レーベルの実物カバー）、歌手の写真は Wikipedia／Wikimedia Commons の実物で、出所は制作記録に全件記録しています。", en: "Only sourced figures are shown. Vocal ranges are given in semitones with their measurement method; unverified legend values are excluded. Jacket images are real covers via Cover Art Archive; portraits are from Wikipedia / Wikimedia Commons, with all sources recorded.", ko: "출처가 있는 수치만 게재합니다. 음역은 반음 수와 측정법을 함께 표기합니다.", es: "Solo se muestran cifras con fuente. Los rangos vocales se dan en semitonos con su método de medición.", fr: "Seuls les chiffres sourcés sont affichés. Les tessitures sont données en demi-tons avec leur méthode de mesure.", zh: "仅刊载有出处的数字。音域以半音数并记测量方法。", zht: "僅刊載有出處的數字。音域以半音數並記測量方法。", pt: "Apenas números com fonte são exibidos. Extensões vocais em semitons, com o método de medição.", de: "Nur belegte Zahlen werden gezeigt. Stimmumfänge in Halbtönen mit Messmethode.", it: "Sono mostrati solo numeri con fonte. Estensioni vocali in semitoni, con il metodo di misura." },
  privacy: { ja: "このページでは、利用状況を把握するために Cloudflare Web Analytics による集計計測を行っています。取得するのはページ単位の閲覧数などの集計データのみで、クッキーは使わず、個人を特定したり、端末をまたいで追跡したりすることはありません。", en: "This page uses Cloudflare Web Analytics for aggregate measurement. Only page-level aggregate data, such as view counts, is collected; no cookies are used, and no one is identified or tracked across devices.", ko: "이 페이지에서는 이용 현황을 파악하기 위해 Cloudflare Web Analytics로 집계 측정을 합니다. 페이지 단위의 조회수 등 집계 데이터만 수집하며, 쿠키를 사용하지 않고 개인을 특정하거나 기기 간에 추적하지 않습니다.", es: "Esta página usa Cloudflare Web Analytics para realizar mediciones agregadas. Solo se recopilan datos agregados por página, como el número de visitas; no se usan cookies y nadie es identificado ni rastreado entre dispositivos.", fr: "Cette page utilise Cloudflare Web Analytics pour des mesures agrégées. Seules des données agrégées par page, comme le nombre de vues, sont collectées ; aucun cookie n'est utilisé et personne n'est identifié ni suivi d'un appareil à l'autre.", zh: "本页面使用 Cloudflare Web Analytics 进行汇总统计。仅收集页面级的汇总数据（如浏览量），不使用 Cookie，不识别个人，也不跨设备跟踪。", zht: "本頁面使用 Cloudflare Web Analytics 進行彙總統計。僅收集頁面級的彙總資料（如瀏覽量），不使用 Cookie，不識別個人，也不跨裝置追蹤。", pt: "Esta página usa o Cloudflare Web Analytics para medição agregada. Apenas dados agregados por página, como contagens de visualizações, são coletados; não usamos cookies e ninguém é identificado ou rastreado entre dispositivos.", de: "Diese Seite nutzt Cloudflare Web Analytics für aggregierte Messungen. Erfasst werden nur aggregierte Daten pro Seite, etwa Aufrufzahlen; es werden keine Cookies verwendet und niemand wird identifiziert oder geräteübergreifend verfolgt.", it: "Questa pagina usa Cloudflare Web Analytics per misurazioni aggregate. Vengono raccolti solo dati aggregati per pagina, come il numero di visualizzazioni; non vengono usati cookie e nessuno viene identificato o tracciato tra dispositivi." },
  t_river: { ja: "時代の川", en: "River of Eras", ko: "시대의 강", es: "Río de épocas", fr: "Fleuve des époques", zh: "时代之河", zht: "時代之河", pt: "Rio das eras", de: "Fluss der Epochen", it: "Fiume delle epoche" },
  t_wall: { ja: "ジャケットの壁", en: "Jacket Wall", ko: "재킷 월", es: "Muro de portadas", fr: "Mur de pochettes", zh: "封面墙", zht: "封面牆", pt: "Muro de capas", de: "Cover-Wand", it: "Muro di copertine" },
  t_singers: { ja: "歌手", en: "Singers", ko: "가수", es: "Cantantes", fr: "Chanteurs", zh: "歌手", zht: "歌手", pt: "Cantores", de: "Sänger", it: "Cantanti" },
  t_lineage: { ja: "系譜", en: "Lineage", ko: "계보", es: "Linaje", fr: "Lignée", zh: "谱系", zht: "譜系", pt: "Linhagem", de: "Abstammung", it: "Discendenza" },
  t_ranges: { ja: "音域くらべ", en: "Vocal Ranges", ko: "음역 비교", es: "Rangos vocales", fr: "Tessitures", zh: "音域比较", zht: "音域比較", pt: "Extensões vocais", de: "Stimmumfänge", it: "Estensioni vocali" },
  t_jackets: { ja: "ジャケットの美術館", en: "Jacket Gallery", ko: "재킷 미술관", es: "Galería de portadas", fr: "Galerie de pochettes", zh: "封面美术馆", zht: "封面美術館", pt: "Galeria de capas", de: "Cover-Galerie", it: "Galleria di copertine" },
  t_lenses: { ja: "レンズ", en: "Lenses", ko: "렌즈", es: "Lentes", fr: "Lentilles", zh: "视角", zht: "視角", pt: "Lentes", de: "Linsen", it: "Lenti" },
  history: { ja: "歴史の位置", en: "Place in history", ko: "역사 속 위치", es: "Lugar en la historia", fr: "Place dans l'histoire", zh: "历史位置", zht: "歷史位置", pt: "Lugar na história", de: "Platz in der Geschichte", it: "Posto nella storia" },
  voice: { ja: "声の正体（音域）", en: "The voice (range)", ko: "목소리의 정체 (음역)", es: "La voz (rango)", fr: "La voix (tessiture)", zh: "声音的本质（音域）", zht: "聲音的本質（音域）", pt: "A voz (extensão)", de: "Die Stimme (Umfang)", it: "La voce (estensione)" },
  noRange: { ja: "出典つきで音名まで確保できた音域データが、この歌手についてはまだありません。未確認の数値は載せない方針です。", en: "No sourced note-level range data is available for this singer yet. Unverified figures are not shown.", ko: "출처 있는 음역 데이터가 아직 없습니다.", es: "Aún no hay datos de rango con fuente para este cantante.", fr: "Pas encore de données de tessiture sourcées pour ce chanteur.", zh: "该歌手暂无有出处的音域数据。", zht: "該歌手暫無有出處的音域數據。", pt: "Ainda sem dados de extensão com fonte para este cantor.", de: "Noch keine belegten Umfangsdaten für diesen Sänger.", it: "Nessun dato di estensione con fonte per questo cantante." },
  recv: { ja: "受けた影響", en: "Influenced by", ko: "받은 영향", es: "Influencias recibidas", fr: "Influences reçues", zh: "受到的影响", zht: "受到的影響", pt: "Influências recebidas", de: "Beeinflusst von", it: "Influenze ricevute" },
  gave: { ja: "与えた影響", en: "Influenced", ko: "준 영향", es: "A quién influenció", fr: "A influencé", zh: "影响了", zht: "影響了", pt: "Influenciou", de: "Beeinflusste", it: "Ha influenzato" },
  listen: { ja: "まずこれを聴け", en: "Start here", ko: "먼저 이것을", es: "Empieza aquí", fr: "Commencez ici", zh: "先听这首", zht: "先聽這首", pt: "Comece por aqui", de: "Hier anfangen", it: "Inizia da qui" },
  engLens: { ja: "エンジニアの視点（録音の裏側）", en: "Engineer's lens (behind the recording)", ko: "엔지니어의 시점", es: "Lente del ingeniero", fr: "Lentille de l'ingénieur", zh: "工程师视角", zht: "工程師視角", pt: "Lente do engenheiro", de: "Linse des Toningenieurs", it: "Lente dell'ingegnere" },
  eraLens: { ja: "当時の聴き手の視点", en: "Era listener's lens", ko: "당시 청취자의 시점", es: "Lente del oyente de la época", fr: "Lentille de l'auditeur d'époque", zh: "当时听众的视角", zht: "當時聽眾的視角", pt: "Lente do ouvinte da época", de: "Linse des damaligen Hörers", it: "Lente dell'ascoltatore dell'epoca" },
  source: { ja: "出典", en: "Source", ko: "출처", es: "Fuente", fr: "Source", zh: "出处", zht: "出處", pt: "Fonte", de: "Quelle", it: "Fonte" },
  refChip: { ja: "参考", en: "Reference", ko: "참고", es: "Referencia", fr: "Référence", zh: "参考", zht: "參考", pt: "Referência", de: "Referenz", it: "Riferimento" },
  octaves: { ja: "オクターブ", en: "octaves", ko: "옥타브", es: "octavas", fr: "octaves", zh: "八度", zht: "八度", pt: "oitavas", de: "Oktaven", it: "ottave" },
  lensAFh: { ja: "ファン／作り手／批評／時代背景／数字／外からの見方", en: "Fans / Makers / Critics / Era background / Numbers / Outside views", ko: "팬/만든이/비평/시대 배경/숫자/밖의 시선", es: "Fans / Creadores / Crítica / Época / Números / Mirada externa", fr: "Fans / Créateurs / Critique / Époque / Chiffres / Regard extérieur", zh: "粉丝/创作者/批评/时代背景/数字/外部视角", zht: "粉絲/創作者/評論/時代背景/數字/外部視角", pt: "Fãs / Criadores / Crítica / Época / Números / Olhar externo", de: "Fans / Macher / Kritik / Zeit Hintergrund / Zahlen / Blick von außen", it: "Fan / Creatori / Critica / Epoca / Numeri / Sguardo esterno" },
  semitones: { ja: "半音", en: "semitones", ko: "반음", es: "semitonos", fr: "demi-tons", zh: "半音", zht: "半音", pt: "semitons", de: "Halbtöne", it: "semitoni" },
  designer: { ja: "デザイナー／写真家", en: "Designer / Photographer", ko: "디자이너/사진가", es: "Diseñador / Fotógrafo", fr: "Designer / Photographe", zh: "设计师／摄影师", zht: "設計師／攝影師", pt: "Designer / Fotógrafo", de: "Designer / Fotograf", it: "Designer / Fotografo" },
  reading: { ja: "デザインの読み解き", en: "Reading the design", ko: "디자인 읽기", es: "Lectura del diseño", fr: "Lecture du design", zh: "设计解读", zht: "設計解讀", pt: "Leitura do design", de: "Design lesen", it: "Lettura del design" },
  story: { ja: "制作の裏側", en: "Behind the making", ko: "제작 비화", es: "Detrás de la creación", fr: "Coulisses", zh: "制作幕后", zht: "製作幕後", pt: "Bastidores", de: "Hinter den Kulissen", it: "Dietro le quinte" },
  countrydiff: { ja: "国別ジャケット違い", en: "Regional editions", ko: "국가별 차이", es: "Ediciones por país", fr: "Éditions par pays", zh: "各国版本差异", zht: "各國版本差異", pt: "Edições por país", de: "Ländervarianten", it: "Edizioni per paese" },
  noimg: { ja: "実物画像は未取得（描き直しはしません）", en: "Real image not yet obtained (no redraws)", ko: "실물 이미지 미확보", es: "Imagen real no obtenida", fr: "Image réelle non obtenue", zh: "尚未取得实物图片", zht: "尚未取得實物圖片", pt: "Imagem real não obtida", de: "Originalbild noch nicht vorhanden", it: "Immagine reale non ottenuta" },
  quiz: { ja: "ジャケット当てクイズ", en: "Guess the jacket", ko: "재킷 맞히기 퀴즈", es: "Adivina la portada", fr: "Devinez la pochette", zh: "猜封面", zht: "猜封面", pt: "Adivinhe a capa", de: "Cover-Quiz", it: "Indovina la copertina" },
  quizQ: { ja: "このジャケットは誰のアルバム？", en: "Whose album is this jacket?", ko: "이 재킷은 누구의 앨범일까요?", es: "¿De quién es esta portada?", fr: "De qui est cette pochette ?", zh: "这是谁的专辑封面？", zht: "這是誰的專輯封面？", pt: "De quem é esta capa?", de: "Wessen Album ist dieses Cover?", it: "Di chi è questa copertina?" },
  next: { ja: "次の問題", en: "Next", ko: "다음", es: "Siguiente", fr: "Suivant", zh: "下一题", zht: "下一題", pt: "Próxima", de: "Weiter", it: "Avanti" },
  correct: { ja: "正解", en: "Correct", ko: "정답", es: "Correcto", fr: "Correct", zh: "答对了", zht: "答對了", pt: "Correto", de: "Richtig", it: "Esatto" },
  wrong: { ja: "不正解", en: "Not quite", ko: "오답", es: "No es", fr: "Non", zh: "不对", zht: "不對", pt: "Não é", de: "Nicht ganz", it: "Non è" },
  linHint: { ja: "矢印は根拠（師弟・カバー・サンプリング・様式継承など）のあるものだけを引いています。歌手名をタップすると、その人の矢印だけが残ります。", en: "Arrows are drawn only where a documented basis exists (mentorship, covers, sampling, style lineage). Tap a singer's name to filter.", ko: "근거가 있는 화살표만 그렸습니다.", es: "Las flechas solo se dibujan con base documentada.", fr: "Les flèches ne sont tracées qu'avec une base documentée.", zh: "仅绘制有依据的箭头。", zht: "僅繪製有依據的箭頭。", pt: "Setas apenas com base documentada.", de: "Pfeile nur mit dokumentierter Grundlage.", it: "Frecce solo con base documentata." },
  rangeHint: { ja: "音域は測り方（楽譜／全録音／学術測定／記録認定）で変わります。ここでは出典つきで音名まで確保できた歌手だけを、半音数の正しさで並べます。伝説値（例：Mercury の「4オクターブ F2–F6」）は査読研究と矛盾するため載せていません。行をタップすると鍵盤で見られます。", en: "Ranges depend on the measuring stick (score / all recordings / academic / certified records). Only sourced note-level data is listed, ranked by semitones. Legend values are excluded. Tap a row for the keyboard view.", ko: "음역은 측정법에 따라 달라집니다. 출처 있는 데이터만 표시합니다.", es: "Los rangos dependen del método de medición. Solo datos con fuente.", fr: "Les tessitures dépendent de la méthode de mesure. Données sourcées uniquement.", zh: "音域随测量方法而变。仅列有出处的数据。", zht: "音域隨測量方法而變。僅列有出處的數據。", pt: "Extensões dependem do método. Apenas dados com fonte.", de: "Umfänge hängen von der Messmethode ab. Nur belegte Daten.", it: "Le estensioni dipendono dal metodo. Solo dati con fonte." },
  recordFrame: { ja: "記録の枠（歌の音域とは別扱い）", en: "Record frame (kept separate from singing ranges)", ko: "기록의 틀", es: "Marco de récords", fr: "Cadre des records", zh: "纪录框架", zht: "紀錄框架", pt: "Quadro de recordes", de: "Rekordrahmen", it: "Quadro dei record" },
  all: { ja: "すべて", en: "All", ko: "전체", es: "Todo", fr: "Tout", zh: "全部", zht: "全部", pt: "Tudo", de: "Alle", it: "Tutto" },
  singersUnit: { ja: "名の歌手", en: "singers", ko: "명의 가수", es: "cantantes", fr: "chanteurs", zh: "位歌手", zht: "位歌手", pt: "cantores", de: "Sänger", it: "cantanti" },
  jacketsUnit: { ja: "点のジャケット", en: "jackets", ko: "점의 재킷", es: "portadas", fr: "pochettes", zh: "张封面", zht: "張封面", pt: "capas", de: "Cover", it: "copertine" },
  arrowsUnit: { ja: "本の系譜の矢印", en: "lineage arrows", ko: "개의 계보 화살표", es: "flechas de linaje", fr: "flèches de lignée", zh: "条谱系箭头", zht: "條譜系箭頭", pt: "setas de linhagem", de: "Abstammungspfeile", it: "frecce di discendenza" },
  rangesUnit: { ja: "名の出典つき音域", en: "sourced ranges", ko: "명의 출처 있는 음역", es: "rangos con fuente", fr: "tessitures sourcées", zh: "位有出处的音域", zht: "位有出處的音域", pt: "extensões com fonte", de: "belegte Umfänge", it: "estensioni con fonte" },
  t_songs: { ja: "曲", en: "Songs", ko: "곡", es: "Canciones", fr: "Chansons", zh: "歌曲", zht: "歌曲", pt: "Músicas", de: "Songs", it: "Brani" },
  songView: { ja: "曲の視点", en: "Reading this song", ko: "곡의 시점", es: "Lectura de la canción", fr: "Lecture de la chanson", zh: "歌曲视角", zht: "歌曲視角", pt: "Leitura da música", de: "Blick auf den Song", it: "Lettura del brano" },
  songBg: { ja: "作られた背景", en: "Background", ko: "만들어진 배경", es: "Contexto", fr: "Contexte", zh: "创作背景", zht: "創作背景", pt: "Contexto", de: "Hintergrund", it: "Contesto" },
  songFacts: { ja: "数字と記録", en: "Numbers & records", ko: "숫자와 기록", es: "Números y récords", fr: "Chiffres et records", zh: "数字与记录", zht: "數字與紀錄", pt: "Números e recordes", de: "Zahlen & Rekorde", it: "Numeri e record" },
  songArrows: { ja: "系譜（サンプリング・カバー）", en: "Lineage (sampling & covers)", ko: "계보 (샘플링·커버)", es: "Linaje (sampling y versiones)", fr: "Lignée (sampling et reprises)", zh: "谱系（采样与翻唱）", zht: "譜系（採樣與翻唱）", pt: "Linhagem (sampling e covers)", de: "Abstammung (Sampling & Cover)", it: "Discendenza (campionamenti e cover)" },
  songCover: { ja: "ジャケット", en: "Cover", ko: "재킷", es: "Portada", fr: "Pochette", zh: "封面", zht: "封面", pt: "Capa", de: "Cover", it: "Copertina" },
  noCover: { ja: "ジャケット未特定（推測の画像は当てていません）", en: "Cover not identified (no guessed image is used)", ko: "재킷 미특정 (추측 이미지는 사용하지 않습니다)", es: "Portada no identificada (no se usa imagen supuesta)", fr: "Pochette non identifiée (aucune image supposée)", zh: "封面未确定（不使用推测图片）", zht: "封面未確定（不使用推測圖片）", pt: "Capa não identificada (sem imagem suposta)", de: "Cover nicht identifiziert (kein geratenes Bild)", it: "Copertina non identificata (nessuna immagine supposta)" },
  repSongs: { ja: "代表曲", en: "Signature songs", ko: "대표곡", es: "Canciones emblemáticas", fr: "Chansons emblématiques", zh: "代表歌曲", zht: "代表歌曲", pt: "Músicas emblemáticas", de: "Bekannteste Songs", it: "Brani emblematici" },
  songsUnit: { ja: "曲のレコード", en: "song records", ko: "곡 레코드", es: "registros de canciones", fr: "fiches de chansons", zh: "歌曲记录", zht: "歌曲記錄", pt: "registros de músicas", de: "Song-Einträge", it: "schede di brani" },
};
window.__STUDIO_DICT__ = I18N;
let LANG = "ja";
try { LANG = localStorage.getItem("studio-lang") || "ja"; } catch (e) {}
const t = k => (I18N[k] && (I18N[k][LANG] || I18N[k].en || I18N[k].ja)) || k;
const LSFX = { en: "En", ko: "Ko", es: "Es", fr: "Fr", zh: "Zh", zht: "Zht", pt: "Pt", de: "De", it: "It" };
const L = (o, f) => { if (!o) return ""; if (LANG === "ja") return o[f] || ""; const s = LSFX[LANG]; return (s && o[f + s]) || o[f + "En"] || o[f] || ""; };
const eraPick = (jaObj, enObj, xObj, k) => LANG === "ja" ? (jaObj[k] || "") : ((xObj[LANG] && xObj[LANG][k]) || enObj[k] || jaObj[k] || "");
const kp = o => LANG === "ja" ? "（" + L(o, "kind") + "）" : " (" + L(o, "kind") + ")";

/* ---- era air (時代の空気) ---- */
const ERA_AIR_EN = {"1900s": "Records belonged to the gramophone age. Songs spread through theatres and sheet music; a recording was still a rare event.", "1910s": "1917: the first jazz recording. Records begin to become 'music you can buy'.", "1920s": "Radio broadcasting begins, and electrical recording (1925) gives birth to the whispering croon. The entrance to an age when a voice could travel far.", "1930s": "The golden age of radio. In the Depression, the radio set sat at the centre of the home. Jukeboxes placed songs all over town.", "1940s": "War and records. V-Discs carried songs to the front, and the age of the returning soldier began.", "1950s": "Television, the 45 rpm single and the transistor radio. Rock and roll became 'music you could hear where your parents were not'.", "1960s": "The LP era. On 9 February 1964, an estimated 73 million people watched the Beatles on Ed Sullivan — an age when a whole nation heard the same voice on the same night.", "1970s": "FM radio and hi-fi. The album became a work of art, and the stadium became the largest place a voice could reach.", "1980s": "MTV launches in 1981 and songs become something you 'see'. The Walkman (1979) had already turned music into a personal possession.", "1990s": "The CD's peak years. Music programmes on TV and rentals were the doorway to discovery.", "2000s": "The iPod and downloads. '1,000 songs in your pocket.' Albums began to come apart into single tracks.", "2010s": "Streaming and social media. Play counts became the charts, and discovery became the algorithm's job.", "2020s": "An age when short videos revive old songs. A track from 1985 returns to No. 1 worldwide through a drama series and social media."};
const ERA_AIR_X = {"ko": {"1900s": "레코드는 축음기 시대에 속했다. 노래는 극장과 악보를 통해 퍼졌고, 녹음은 여전히 드문 일이었다.", "1910s": "1917년: 최초의 재즈 녹음. 레코드가 '살 수 있는 음악'이 되기 시작한다.", "1920s": "라디오 방송이 시작되고, 전기 녹음(1925)이 속삭이는 크루닝을 낳는다. 목소리가 멀리까지 닿을 수 있는 시대의 입구.", "1930s": "라디오의 황금기. 대공황 속에서 라디오 수신기는 가정의 중심에 있었다. 주크박스가 마을 곳곳에 노래를 배치했다.", "1940s": "전쟁과 레코드. V-Disc가 노래를 전선으로 운반했고, 귀환 병사의 시대가 시작되었다.", "1950s": "텔레비전, 45rpm 싱글, 트랜지스터 라디오. 로큰롤은 '부모가 없는 곳에서 들을 수 있는 음악'이 되었다.", "1960s": "LP 시대. 1964년 2월 9일, 추정 7,300만 명이 Ed Sullivan에서 Beatles를 시청했다 — 온 국민이 같은 밤에 같은 목소리를 듣는 시대.", "1970s": "FM 라디오와 하이파이. 앨범은 예술 작품이 되었고, 스타디움은 목소리가 닿을 수 있는 가장 큰 장소가 되었다.", "1980s": "1981년 MTV가 개국하며 노래는 '보는' 것이 된다. Walkman(1979)은 이미 음악을 개인의 소유물로 바꿔놓았다.", "1990s": "CD의 전성기. TV 음악 프로그램과 대여가 발견의 입구였다.", "2000s": "iPod와 다운로드. '주머니 속 1,000곡.' 앨범은 단일 트랙으로 해체되기 시작했다.", "2010s": "스트리밍과 소셜 미디어. 재생 횟수가 차트가 되고, 발견은 알고리즘의 일이 되었다.", "2020s": "짧은 영상이 옛 노래를 되살리는 시대. 1985년의 곡이 드라마 시리즈와 소셜 미디어를 통해 세계 1위로 돌아온다."}, "es": {"1900s": "Los discos pertenecían a la era del gramófono. Las canciones se difundían a través de los teatros y las partituras; una grabación seguía siendo un acontecimiento raro.", "1910s": "1917: la primera grabación de jazz. Los discos empiezan a convertirse en «música que se puede comprar».", "1920s": "Comienza la radiodifusión, y la grabación eléctrica (1925) da nacimiento al crooning susurrante. La entrada a una era en la que una voz podía viajar lejos.", "1930s": "La edad de oro de la radio. En la Depresión, el aparato de radio ocupaba el centro del hogar. Las gramolas colocaron canciones por todo el pueblo.", "1940s": "Guerra y discos. Los V-Discs llevaron canciones al frente, y comenzó la era del soldado que regresa.", "1950s": "La televisión, el sencillo de 45 rpm y la radio de transistores. El rock and roll se convirtió en «música que se podía escuchar donde no estaban los padres».", "1960s": "La era del LP. El 9 de febrero de 1964, se estima que 73 millones de personas vieron a los Beatles en Ed Sullivan: una era en la que todo un país escuchaba la misma voz la misma noche.", "1970s": "La radio FM y la alta fidelidad. El álbum se convirtió en una obra de arte, y el estadio se convirtió en el lugar más grande al que una voz podía llegar.", "1980s": "MTV se lanza en 1981 y las canciones se convierten en algo que se «ve». El Walkman (1979) ya había convertido la música en una posesión personal.", "1990s": "Los años de apogeo del CD. Los programas musicales de televisión y los alquileres eran la puerta del descubrimiento.", "2000s": "El iPod y las descargas. «1.000 canciones en tu bolsillo». Los álbumes empezaron a deshacerse en pistas individuales.", "2010s": "Streaming y redes sociales. Los conteos de reproducción se convirtieron en las listas, y el descubrimiento pasó a ser tarea del algoritmo.", "2020s": "Una era en la que los vídeos cortos reviven canciones antiguas. Una pista de 1985 vuelve al n.º 1 mundial a través de una serie dramática y las redes sociales."}, "fr": {"1900s": "Les disques appartenaient à l'ère du gramophone. Les chansons se répandaient par les théâtres et les partitions ; un enregistrement restait un événement rare.", "1910s": "1917 : le premier enregistrement de jazz. Les disques commencent à devenir de la « musique que l'on peut acheter ».", "1920s": "La radiodiffusion commence, et l'enregistrement électrique (1925) donne naissance au crooning murmuré. L'entrée dans une ère où une voix pouvait voyager loin.", "1930s": "L'âge d'or de la radio. Pendant la Dépression, le poste de radio était au centre du foyer. Les juke-box ont placé des chansons dans toute la ville.", "1940s": "Guerre et disques. Les V-Discs ont porté des chansons au front, et l'ère du soldat de retour a commencé.", "1950s": "La télévision, le 45 tours et la radio à transistors. Le rock and roll est devenu une « musique que l'on pouvait écouter là où les parents n'étaient pas ».", "1960s": "L'ère du LP. Le 9 février 1964, on estime que 73 millions de personnes ont regardé les Beatles chez Ed Sullivan — une époque où tout un pays entendait la même voix le même soir.", "1970s": "La radio FM et la hi-fi. L'album est devenu une œuvre d'art, et le stade est devenu le plus grand lieu qu'une voix pouvait atteindre.", "1980s": "MTV est lancée en 1981 et les chansons deviennent quelque chose que l'on « voit ». Le Walkman (1979) avait déjà fait de la musique une possession personnelle.", "1990s": "Les années de pointe du CD. Les émissions musicales à la télévision et les locations étaient la porte de la découverte.", "2000s": "L'iPod et les téléchargements. « 1 000 chansons dans votre poche ». Les albums ont commencé à se défaire en pistes individuelles.", "2010s": "Streaming et réseaux sociaux. Les nombres d'écoutes sont devenus les classements, et la découverte est devenue le travail de l'algorithme.", "2020s": "Une ère où les vidéos courtes font revivre de vieilles chansons. Un titre de 1985 revient n° 1 mondial grâce à une série dramatique et aux réseaux sociaux."}, "zh": {"1900s": "唱片属于留声机时代。歌曲通过剧院和乐谱传播；录音仍然是罕见的事情。", "1910s": "1917年：第一张爵士乐录音。唱片开始成为“可以买到的音乐”。", "1920s": "广播开始，电声录音（1925年）催生了低吟的克鲁宁唱法。一个声音可以传到远方的时代的入口。", "1930s": "广播的黄金时代。在大萧条时期，收音机位于家庭的中心。点唱机把歌曲放到了全镇各处。", "1940s": "战争与唱片。V-Disc将歌曲带到前线，归国士兵的时代开始了。", "1950s": "电视、45转单曲唱片和晶体管收音机。摇滚乐成为“可以在父母不在的地方听的音乐”。", "1960s": "LP时代。1964年2月9日，估计有7300万人在Ed Sullivan的节目中观看了Beatles——一个全国人在同一个夜晚听到同一个声音的时代。", "1970s": "FM广播与高保真音响。专辑成为艺术作品，体育场成为声音能够到达的最大场所。", "1980s": "MTV于1981年开播，歌曲成为可以“看”的东西。Walkman（1979年）早已把音乐变成了个人所有物。", "1990s": "CD的巅峰年代。电视音乐节目和租赁是发现音乐的门户。", "2000s": "iPod与下载。“口袋里的1000首歌。”专辑开始分解为单首曲目。", "2010s": "流媒体与社交媒体。播放次数成为排行榜，发现成为算法的工作。", "2020s": "短视频让老歌复活的时代。一首1985年的曲目通过电视剧和社交媒体重返全球第一。"}, "zht": {"1900s": "唱片屬於留聲機時代。歌曲通過劇院和樂譜傳播；錄音仍然是罕見的事情。", "1910s": "1917年：第一張爵士樂錄音。唱片開始成為「可以買到的音樂」。", "1920s": "廣播開始，電聲錄音（1925年）催生了低吟的克魯寧唱法。一個聲音可以傳到遠方的時代的入口。", "1930s": "廣播的黃金時代。在大蕭條時期，收音機位於家庭的中心。點唱機把歌曲放到了全鎮各處。", "1940s": "戰爭與唱片。V-Disc將歌曲帶到前線，歸國士兵的時代開始了。", "1950s": "電視、45轉單曲唱片和晶體管收音機。搖滾樂成為「可以在父母不在的地方聽的音樂」。", "1960s": "LP時代。1964年2月9日，估計有7300萬人在Ed Sullivan的節目中觀看了Beatles——一個全國人在同一個夜晚聽到同一個聲音的時代。", "1970s": "FM廣播與高保真音響。專輯成為藝術作品，體育場成為聲音能夠到達的最大場所。", "1980s": "MTV於1981年開播，歌曲成為可以「看」的東西。Walkman（1979年）早已把音樂變成了個人所有物。", "1990s": "CD的巔峰年代。電視音樂節目和租賃是發現音樂的門戶。", "2000s": "iPod與下載。「口袋裡的1000首歌。」專輯開始分解為單首曲目。", "2010s": "串流與社群媒體。播放次數成為排行榜，發現成為演算法的工作。", "2020s": "短影片讓老歌復活的時代。一首1985年的曲目通過電視劇和社群媒體重返全球第一。"}, "pt": {"1900s": "Os discos pertenciam à era do gramofone. As canções espalhavam-se através dos teatros e das partituras; uma gravação ainda era um acontecimento raro.", "1910s": "1917: a primeira gravação de jazz. Os discos começam a tornar-se «música que se pode comprar».", "1920s": "Começa a radiodifusão, e a gravação elétrica (1925) dá origem ao crooning sussurrado. A entrada numa era em que uma voz podia viajar para longe.", "1930s": "A idade de ouro da rádio. Na Depressão, o aparelho de rádio ficava no centro do lar. As jukeboxes colocaram canções por toda a cidade.", "1940s": "Guerra e discos. Os V-Discs levaram canções para a frente de batalha, e começou a era do soldado que regressa.", "1950s": "A televisão, o single de 45 rpm e o rádio de transístores. O rock and roll tornou-se «música que se podia ouvir onde os pais não estavam».", "1960s": "A era do LP. A 9 de fevereiro de 1964, estima-se que 73 milhões de pessoas viram os Beatles em Ed Sullivan — uma era em que um país inteiro ouvia a mesma voz na mesma noite.", "1970s": "A rádio FM e a alta-fidelidade. O álbum tornou-se uma obra de arte, e o estádio tornou-se o maior lugar que uma voz podia alcançar.", "1980s": "A MTV é lançada em 1981 e as canções tornam-se algo que se «vê». O Walkman (1979) já tinha transformado a música numa posse pessoal.", "1990s": "Os anos de auge do CD. Os programas musicais na TV e os alugueres eram a porta da descoberta.", "2000s": "O iPod e os downloads. «1.000 canções no seu bolso». Os álbuns começaram a desfazer-se em faixas individuais.", "2010s": "Streaming e redes sociais. As contagens de reprodução tornaram-se as tabelas, e a descoberta tornou-se trabalho do algoritmo.", "2020s": "Uma era em que os vídeos curtos revivem canções antigas. Uma faixa de 1985 regressa ao n.º 1 mundial através de uma série dramática e das redes sociais."}, "de": {"1900s": "Schallplatten gehörten zum Grammophon-Zeitalter. Lieder verbreiteten sich über Theater und Notenblätter; eine Aufnahme war noch ein seltenes Ereignis.", "1910s": "1917: die erste Jazzaufnahme. Schallplatten beginnen, „Musik, die man kaufen kann“ zu werden.", "1920s": "Der Rundfunk beginnt, und die elektrische Aufnahme (1925) bringt das flüsternde Crooning hervor. Der Eingang in ein Zeitalter, in dem eine Stimme weit reisen konnte.", "1930s": "Das goldene Zeitalter des Radios. In der Depression stand das Radiogerät im Zentrum des Zuhauses. Jukeboxen brachten Lieder in die ganze Stadt.", "1940s": "Krieg und Schallplatten. V-Discs trugen Lieder an die Front, und das Zeitalter des heimkehrenden Soldaten begann.", "1950s": "Fernsehen, die 45er-Single und das Transistorradio. Rock and Roll wurde zu „Musik, die man hören konnte, wo die Eltern nicht waren“.", "1960s": "Die LP-Ära. Am 9. Februar 1964 sahen schätzungsweise 73 Millionen Menschen die Beatles bei Ed Sullivan — ein Zeitalter, in dem ein ganzes Land in derselben Nacht dieselbe Stimme hörte.", "1970s": "FM-Radio und Hi-Fi. Das Album wurde zu einem Kunstwerk, und das Stadion wurde zum größten Ort, den eine Stimme erreichen konnte.", "1980s": "MTV startet 1981, und Lieder werden zu etwas, das man „sieht“. Der Walkman (1979) hatte Musik bereits in persönlichen Besitz verwandelt.", "1990s": "Die Spitzenjahre der CD. Musiksendungen im Fernsehen und Verleihe waren das Tor zur Entdeckung.", "2000s": "Der iPod und Downloads. „1.000 Lieder in deiner Tasche.“ Alben begannen, in einzelne Tracks zu zerfallen.", "2010s": "Streaming und soziale Medien. Wiedergabezahlen wurden zu den Charts, und Entdeckung wurde zur Aufgabe des Algorithmus.", "2020s": "Ein Zeitalter, in dem Kurzvideos alte Lieder wiederbeleben. Ein Track von 1985 kehrt durch eine Dramaserie und soziale Medien weltweit auf Platz 1 zurück."}, "it": {"1900s": "I dischi appartenevano all'era del grammofono. Le canzoni si diffondevano attraverso i teatri e gli spartiti; una registrazione era ancora un evento raro.", "1910s": "1917: la prima registrazione jazz. I dischi cominciano a diventare «musica che si può comprare».", "1920s": "Inizia la radiodiffusione e la registrazione elettrica (1925) dà vita al crooning sussurrato. L'ingresso in un'epoca in cui una voce poteva viaggiare lontano.", "1930s": "L'età d'oro della radio. Durante la Depressione, l'apparecchio radio stava al centro della casa. I jukebox disposero canzoni in tutta la città.", "1940s": "Guerra e dischi. I V-Disc portarono le canzoni al fronte e iniziò l'era del soldato di ritorno.", "1950s": "La televisione, il singolo a 45 giri e la radio a transistor. Il rock and roll divenne «musica che si poteva ascoltare dove i genitori non c'erano».", "1960s": "L'era dell'LP. Il 9 febbraio 1964, si stima che 73 milioni di persone guardarono i Beatles da Ed Sullivan — un'epoca in cui un intero paese ascoltava la stessa voce nella stessa sera.", "1970s": "La radio FM e l'hi-fi. L'album divenne un'opera d'arte e lo stadio divenne il luogo più grande che una voce potesse raggiungere.", "1980s": "MTV viene lanciata nel 1981 e le canzoni diventano qualcosa che si «vede». Il Walkman (1979) aveva già trasformato la musica in un possesso personale.", "1990s": "Gli anni di punta del CD. I programmi musicali in TV e i noleggi erano la porta della scoperta.", "2000s": "L'iPod e i download. «1.000 canzoni in tasca». Gli album cominciarono a scomporsi in singole tracce.", "2010s": "Streaming e social media. I conteggi delle riproduzioni divennero le classifiche e la scoperta divenne compito dell'algoritmo.", "2020s": "Un'epoca in cui i video brevi fanno rivivere vecchie canzoni. Un brano del 1985 torna al n. 1 mondiale attraverso una serie drammatica e i social media."}};
const ERA_AIR = {
  "1900s": "レコードは蓄音機の時代。歌は劇場と楽譜で広がり、録音はまだ珍しい事件だった。",
  "1910s": "1917年、初のジャズ録音。レコードが「買える音楽」になり始める。",
  "1920s": "ラジオ放送が始まり、電気録音（1925）で囁くようなクローニングが生まれた。声が遠くへ届く時代の入口。",
  "1930s": "ラジオの黄金期。恐慌の中で、家庭の中心はラジオ受像機だった。ジュークボックスが街に歌を置いた。",
  "1940s": "戦争とレコード。Vディスクが戦地へ歌を運び、帰還兵の時代が始まる。",
  "1950s": "テレビと45回転シングルとトランジスタラジオ。ロックンロールは「親のいない場所で聴ける音楽」になった。",
  "1960s": "LPの時代。1964年2月9日、Beatles の Ed Sullivan 出演を推定7,300万人が見た——国民が同じ夜に同じ声を聴いた時代。",
  "1970s": "FMラジオとハイファイ。アルバムは作品になり、スタジアムが声の届く最大の場所になった。",
  "1980s": "1981年 MTV 開局、曲は「見える」ものになった。1979年の Walkman が音楽を個人の持ち物に変えた。",
  "1990s": "CDの最盛期。テレビの音楽番組とレンタルが発見の入口だった。",
  "2000s": "iPod とダウンロード。「1,000曲をポケットに」。アルバムは曲単位にほどけ始めた。",
  "2010s": "ストリーミングと SNS。再生回数がチャートになり、発見はアルゴリズムの仕事になった。",
  "2020s": "短い動画で旧曲が再燃する時代。1985年の曲がドラマと SNS で世界1位に返り咲く。"
};
/* ---- 当時の聴き手 (decade listening conditions) ---- */
const ERA_LISTEN_EN = {"1900s": "Listeners heard music in theatres, or in wealthy homes that had a gramophone. A recorded voice itself was a rarity.", "1910s": "Buying a record was measured in units of a wage. Listening was close to 'owning'.", "1920s": "The age of the family gathered around the radio begins — not your own selection, but waiting for what flows to you.", "1930s": "The radio at the centre of the home. Singers became national figures by voice alone, their faces unknown.", "1940s": "Soldiers at the front heard the voices of home on V-Discs. Songs travelled the way letters did.", "1950s": "With the transistor radio, the young could listen where their parents' ears could not reach. Television made the singer's 'figure' the nation's property.", "1960s": "The whole country gathered for live TV broadcasts. Records were shared objects, passed around and played among friends.", "1970s": "The age of having a stereo in your own room. Listening through an LP while gazing at its jacket was the standard ritual.", "1980s": "The Walkman made music something heard 'on the move, alone'. The first model even had a jack for two listeners — a hesitation about listening alone, left in the design.", "1990s": "Buying CDs, reading the lyric cards, and meeting new voices through rentals.", "2000s": "The iPod's shuffle left 'chance encounters' to the machine. The listener became the DJ of their own library.", "2010s": "Listening became nearly free; in exchange, 'being discovered' became the singer's greatest challenge.", "2020s": "A 15-second video pushes decades-old songs back up the charts. The listener's doorway is neither radio nor a shop counter, but someone's post."};
const ERA_LISTEN_X = {"ko": {"1900s": "청중은 극장에서, 혹은 축음기를 가진 부유한 가정에서 음악을 들었다. 녹음된 목소리 자체가 희귀한 것이었다.", "1910s": "레코드를 사는 것은 임금 단위로 측정되었다. 듣는 것은 '소유'에 가까웠다.", "1920s": "가족이 라디오 주위에 모이는 시대가 시작된다 — 자기가 고르는 것이 아니라, 흘러오는 것을 기다리는 것이다.", "1930s": "가정의 중심에 있는 라디오. 가수는 얼굴이 알려지지 않은 채 목소리만으로 국민적 인물이 되었다.", "1940s": "전선의 병사들은 V-Disc로 고향의 목소리를 들었다. 노래는 편지가 그랬듯 여행했다.", "1950s": "트랜지스터 라디오로 젊은이들은 부모의 귀가 닿지 않는 곳에서 들을 수 있게 되었다. 텔레비전은 가수의 '모습'을 국민의 것으로 만들었다.", "1960s": "온 나라가 생방송 TV에 모였다. 레코드는 친구들 사이에서 돌려가며 재생되는 공유물이었다.", "1970s": "자기 방에 스테레오를 두는 시대. 재킷을 바라보며 LP를 듣는 것이 표준적인 의식이었다.", "1980s": "Walkman은 음악을 '이동 중에, 혼자' 듣는 것으로 만들었다. 첫 모델에는 두 명이 들을 수 있는 잭까지 있었다 — 혼자 듣는 것에 대한 망설임이 설계에 남아 있다.", "1990s": "CD를 사고, 가사 카드를 읽고, 대여를 통해 새로운 목소리를 만나는 것.", "2000s": "iPod의 셔플은 '우연한 만남'을 기계에 맡겼다. 청취자는 자신의 라이브러리의 DJ가 되었다.", "2010s": "듣는 것은 거의 무료가 되었다; 그 대가로 '발견되는 것'이 가수의 가장 큰 과제가 되었다.", "2020s": "15초 영상이 수십 년 된 노래를 차트 위로 다시 밀어 올린다. 청취자의 입구는 라디오도 가게 카운터도 아닌, 누군가의 게시물이다."}, "es": {"1900s": "Los oyentes escuchaban música en los teatros, o en hogares acomodados que tenían un gramófono. Una voz grabada en sí era una rareza.", "1910s": "Comprar un disco se medía en unidades de salario. Escuchar estaba cerca de «poseer».", "1920s": "Comienza la era de la familia reunida alrededor de la radio: no tu propia selección, sino esperar lo que fluye hacia ti.", "1930s": "La radio en el centro del hogar. Los cantantes se convirtieron en figuras nacionales solo por su voz, con los rostros desconocidos.", "1940s": "Los soldados en el frente escuchaban las voces del hogar en los V-Discs. Las canciones viajaban como lo hacían las cartas.", "1950s": "Con la radio de transistores, los jóvenes podían escuchar donde los oídos de sus padres no llegaban. La televisión hizo que la «figura» del cantante fuera propiedad de la nación.", "1960s": "Todo el país se reunía para las emisiones de televisión en directo. Los discos eran objetos compartidos, que pasaban de mano en mano y se reproducían entre amigos.", "1970s": "La era de tener un equipo estéreo en la propia habitación. Escuchar un LP contemplando su carátula era el ritual estándar.", "1980s": "El Walkman hizo que la música fuera algo que se escucha «en movimiento, solo». El primer modelo incluso tenía un conector para dos oyentes: una vacilación sobre escuchar solo, dejada en el diseño.", "1990s": "Comprar CD, leer las tarjetas con las letras y conocer nuevas voces a través de los alquileres.", "2000s": "La reproducción aleatoria del iPod dejó los «encuentros casuales» a la máquina. El oyente se convirtió en el DJ de su propia biblioteca.", "2010s": "Escuchar se volvió casi gratuito; a cambio, «ser descubierto» se convirtió en el mayor desafío del cantante.", "2020s": "Un vídeo de 15 segundos empuja canciones de hace décadas de vuelta a las listas. La puerta del oyente no es ni la radio ni el mostrador de una tienda, sino la publicación de alguien."}, "fr": {"1900s": "Les auditeurs écoutaient la musique dans les théâtres, ou dans les foyers aisés qui possédaient un gramophone. Une voix enregistrée elle-même était une rareté.", "1910s": "Acheter un disque se mesurait en unités de salaire. Écouter était proche de « posséder ».", "1920s": "L'ère de la famille rassemblée autour de la radio commence — non pas votre propre sélection, mais attendre ce qui vient à vous.", "1930s": "La radio au centre du foyer. Les chanteurs sont devenus des figures nationales par la seule voix, leurs visages inconnus.", "1940s": "Les soldats au front entendaient les voix du pays sur les V-Discs. Les chansons voyageaient comme le faisaient les lettres.", "1950s": "Avec la radio à transistors, les jeunes pouvaient écouter là où les oreilles de leurs parents ne portaient pas. La télévision a fait de la « silhouette » du chanteur la propriété de la nation.", "1960s": "Tout le pays se rassemblait pour les émissions de télévision en direct. Les disques étaient des objets partagés, passés et écoutés entre amis.", "1970s": "L'ère où l'on avait une chaîne stéréo dans sa propre chambre. Écouter un LP en contemplant sa pochette était le rituel standard.", "1980s": "Le Walkman a fait de la musique quelque chose que l'on écoute « en déplacement, seul ». Le premier modèle avait même une prise pour deux auditeurs — une hésitation quant à l'écoute en solitaire, laissée dans le design.", "1990s": "Acheter des CD, lire les cartes de paroles et rencontrer de nouvelles voix par les locations.", "2000s": "Le mode aléatoire de l'iPod a laissé les « rencontres fortuites » à la machine. L'auditeur est devenu le DJ de sa propre bibliothèque.", "2010s": "Écouter est devenu presque gratuit ; en échange, « être découvert » est devenu le plus grand défi du chanteur.", "2020s": "Une vidéo de 15 secondes repousse des chansons vieilles de plusieurs décennies dans les classements. La porte de l'auditeur n'est ni la radio ni le comptoir d'un magasin, mais la publication de quelqu'un."}, "zh": {"1900s": "听众在剧院里，或在拥有留声机的富裕家庭中听音乐。录制的声音本身就是稀罕之物。", "1910s": "买一张唱片以工资为单位来衡量。聆听接近于“拥有”。", "1920s": "全家围坐在收音机旁的时代开始了——不是自己选择，而是等待流向你的内容。", "1930s": "家庭中心的收音机。歌手仅凭声音成为国民人物，面孔不为人知。", "1940s": "前线的士兵通过V-Disc听到家乡的声音。歌曲像信件一样旅行。", "1950s": "有了晶体管收音机，年轻人可以在父母的耳朵够不到的地方收听。电视让歌手的“形象”成为国民的财产。", "1960s": "全国人聚集在电视直播前。唱片是共享物品，在朋友之间传递播放。", "1970s": "在自己房间里拥有音响的时代。一边凝视封套一边听LP是标准的仪式。", "1980s": "Walkman让音乐成为“在移动中、独自”聆听的东西。第一款机型甚至有一个供两人聆听的插孔——对独自聆听的犹豫留在了设计中。", "1990s": "购买CD，阅读歌词卡，通过租赁遇见新的声音。", "2000s": "iPod的随机播放将“偶然相遇”交给了机器。听众成为自己音乐库的DJ。", "2010s": "聆听变得几乎免费；作为交换，“被发现”成为歌手最大的挑战。", "2020s": "一段15秒的视频将数十年前的歌曲重新推上排行榜。听众的入口既不是广播也不是商店柜台，而是某人的帖子。"}, "zht": {"1900s": "聽眾在劇院裡，或在擁有留聲機的富裕家庭中聽音樂。錄製的聲音本身就是稀罕之物。", "1910s": "買一張唱片以工資為單位來衡量。聆聽接近於「擁有」。", "1920s": "全家圍坐在收音機旁的時代開始了——不是自己選擇，而是等待流向你的內容。", "1930s": "家庭中心的收音機。歌手僅憑聲音成為國民人物，面孔不為人知。", "1940s": "前線的士兵通過V-Disc聽到家鄉的聲音。歌曲像信件一樣旅行。", "1950s": "有了晶體管收音機，年輕人可以在父母的耳朵夠不到的地方收聽。電視讓歌手的「形象」成為國民的財產。", "1960s": "全國人聚集在電視直播前。唱片是共享物品，在朋友之間傳遞播放。", "1970s": "在自己房間裡擁有音響的時代。一邊凝視封套一邊聽LP是標準的儀式。", "1980s": "Walkman讓音樂成為「在移動中、獨自」聆聽的東西。第一款機型甚至有一個供兩人聆聽的插孔——對獨自聆聽的猶豫留在了設計中。", "1990s": "購買CD，閱讀歌詞卡，通過租賃遇見新的聲音。", "2000s": "iPod的隨機播放將「偶然相遇」交給了機器。聽眾成為自己音樂庫的DJ。", "2010s": "聆聽變得幾乎免費；作為交換，「被發現」成為歌手最大的挑戰。", "2020s": "一段15秒的影片將數十年前的歌曲重新推上排行榜。聽眾的入口既不是廣播也不是商店櫃台，而是某人的帖子。"}, "pt": {"1900s": "Os ouvintes ouviam música nos teatros, ou em lares abastados que tinham um gramofone. Uma voz gravada em si era uma raridade.", "1910s": "Comprar um disco media-se em unidades de salário. Ouvir estava perto de «possuir».", "1920s": "Começa a era da família reunida em torno do rádio — não a sua própria seleção, mas esperar pelo que flui até si.", "1930s": "O rádio no centro do lar. Os cantores tornaram-se figuras nacionais apenas pela voz, com os rostos desconhecidos.", "1940s": "Os soldados na frente ouviam as vozes de casa nos V-Discs. As canções viajavam como as cartas viajavam.", "1950s": "Com o rádio de transístores, os jovens podiam ouvir onde os ouvidos dos pais não chegavam. A televisão fez da «figura» do cantor propriedade da nação.", "1960s": "O país inteiro reunia-se para as transmissões de televisão em direto. Os discos eram objetos partilhados, passados e tocados entre amigos.", "1970s": "A era de ter um aparelho estéreo no próprio quarto. Ouvir um LP contemplando a sua capa era o ritual padrão.", "1980s": "O Walkman fez da música algo ouvido «em movimento, sozinho». O primeiro modelo tinha até uma entrada para dois ouvintes — uma hesitação quanto a ouvir sozinho, deixada no desenho.", "1990s": "Comprar CD, ler os cartões com as letras e conhecer novas vozes através dos alugueres.", "2000s": "O modo aleatório do iPod deixou os «encontros casuais» à máquina. O ouvinte tornou-se o DJ da sua própria biblioteca.", "2010s": "Ouvir tornou-se quase gratuito; em troca, «ser descoberto» tornou-se o maior desafio do cantor.", "2020s": "Um vídeo de 15 segundos empurra canções com décadas de volta às tabelas. A porta do ouvinte não é nem a rádio nem o balcão de uma loja, mas a publicação de alguém."}, "de": {"1900s": "Hörer hörten Musik in Theatern oder in wohlhabenden Haushalten, die ein Grammophon besaßen. Eine aufgenommene Stimme selbst war eine Seltenheit.", "1910s": "Der Kauf einer Schallplatte wurde in Lohn-Einheiten gemessen. Hören war dem „Besitzen“ nahe.", "1920s": "Das Zeitalter der um das Radio versammelten Familie beginnt — nicht die eigene Auswahl, sondern das Warten auf das, was zu einem fließt.", "1930s": "Das Radio im Zentrum des Zuhauses. Sänger wurden allein durch ihre Stimme zu nationalen Figuren, ihre Gesichter unbekannt.", "1940s": "Soldaten an der Front hörten die Stimmen der Heimat auf V-Discs. Lieder reisten so, wie Briefe es taten.", "1950s": "Mit dem Transistorradio konnten die Jungen dort hören, wo die Ohren ihrer Eltern nicht hinreichten. Das Fernsehen machte die „Figur“ des Sängers zum Eigentum der Nation.", "1960s": "Das ganze Land versammelte sich zu Live-Fernsehübertragungen. Schallplatten waren geteilte Gegenstände, die unter Freunden herumgereicht und gespielt wurden.", "1970s": "Das Zeitalter, in dem man eine Stereoanlage im eigenen Zimmer hatte. Eine LP zu hören und dabei ihr Cover zu betrachten, war das übliche Ritual.", "1980s": "Der Walkman machte Musik zu etwas, das man „unterwegs, allein“ hört. Das erste Modell hatte sogar eine Buchse für zwei Hörer — ein Zögern gegenüber dem Alleinhören, im Design hinterlassen.", "1990s": "CDs kaufen, die Textkarten lesen und über Verleihe neuen Stimmen begegnen.", "2000s": "Der Zufallsmodus des iPod überließ „zufällige Begegnungen“ der Maschine. Der Hörer wurde zum DJ seiner eigenen Bibliothek.", "2010s": "Hören wurde nahezu kostenlos; im Gegenzug wurde „entdeckt zu werden“ zur größten Herausforderung des Sängers.", "2020s": "Ein 15-Sekunden-Video schiebt jahrzehntealte Lieder zurück in die Charts. Das Tor des Hörers ist weder das Radio noch eine Ladentheke, sondern der Beitrag von jemandem."}, "it": {"1900s": "Gli ascoltatori ascoltavano la musica nei teatri, o nelle case benestanti che avevano un grammofono. Una voce registrata in sé era una rarità.", "1910s": "Comprare un disco si misurava in unità di salario. Ascoltare era vicino al «possedere».", "1920s": "Inizia l'era della famiglia raccolta intorno alla radio — non la propria selezione, ma l'attesa di ciò che fluisce verso di te.", "1930s": "La radio al centro della casa. I cantanti divennero figure nazionali con la sola voce, con i volti sconosciuti.", "1940s": "I soldati al fronte ascoltavano le voci di casa sui V-Disc. Le canzoni viaggiavano come viaggiavano le lettere.", "1950s": "Con la radio a transistor, i giovani potevano ascoltare dove le orecchie dei genitori non arrivavano. La televisione rese la «figura» del cantante proprietà della nazione.", "1960s": "L'intero paese si raccoglieva per le trasmissioni televisive in diretta. I dischi erano oggetti condivisi, passati e suonati tra amici.", "1970s": "L'era in cui si aveva uno stereo nella propria stanza. Ascoltare un LP contemplando la sua copertina era il rituale standard.", "1980s": "Il Walkman rese la musica qualcosa da ascoltare «in movimento, da soli». Il primo modello aveva persino un jack per due ascoltatori — un'esitazione sull'ascolto in solitudine, lasciata nel design.", "1990s": "Comprare CD, leggere le schede con i testi e incontrare nuove voci attraverso i noleggi.", "2000s": "La riproduzione casuale dell'iPod lasciò gli «incontri fortuiti» alla macchina. L'ascoltatore divenne il DJ della propria libreria.", "2010s": "Ascoltare divenne quasi gratuito; in cambio, «essere scoperti» divenne la sfida più grande del cantante.", "2020s": "Un video di 15 secondi spinge canzoni di decenni fa di nuovo in classifica. La porta dell'ascoltatore non è né la radio né il bancone di un negozio, ma il post di qualcuno."}};
const ERA_LISTEN = {
  "1900s": "聴き手は劇場か、蓄音機のある裕福な家庭で聴いた。録音された声そのものが珍しかった。",
  "1910s": "レコードを買うことは給料の単位だった。聴くことは「所有すること」に近かった。",
  "1920s": "ラジオの前で家族で聴く時代が始まる。自分の選曲ではなく、流れてくるものを待つ聴き方。",
  "1930s": "ラジオが家庭の中心。歌手の顔を知らないまま、声だけで国民的な存在になった。",
  "1940s": "戦地の兵士は Vディスクで故郷の声を聴いた。歌は手紙と同じ運ばれ方をした。",
  "1950s": "トランジスタラジオで、若者は親の耳の届かない場所で聴けるようになった。テレビが歌手の「姿」を国民のものにした。",
  "1960s": "テレビの生放送に国中が集まった。レコードは友人同士で回し聴く共有物だった。",
  "1970s": "自分の部屋にステレオを持つ時代。LPジャケットを眺めながら全曲を通して聴くのが標準の作法だった。",
  "1980s": "Walkman で音楽は「歩きながら・一人で」聴くものになった。初代には2人で聴く端子があった——一人で聴くことへの遠慮が設計に残る時代。",
  "1990s": "CDを買い、歌詞カードを読み、レンタルで新しい声と出会う時代。",
  "2000s": "iPod のシャッフルが「偶然の出会い」を機械に任せた。聴き手は自分のライブラリの DJ になった。",
  "2010s": "聴くことは無料に近づき、代わりに「発見されること」が歌手側の最大の課題になった。",
  "2020s": "15秒の動画が数十年前の曲をチャートへ押し戻す。聴き手の入口はラジオでも店頭でもなく、誰かの投稿。"
};
/* ---- エンジニア map (出典は lenses-supplement) ---- */
const ENG_EN = {"Aretha Franklin": "Her Atlantic period was recorded by Tom Dowd (the engineer who brought in the first 8-track at a record company, in 1958). The freedom of the recording held her gospel-born improvisation. [secondary sources agree]", "Billie Holiday": "Her early work is 78 rpm recording for Brunswick / Vocalion — recordings from an age when microphone performance allowed a near-whispering voice to be kept exactly as it was. [secondary sources agree]", "Diana Ross": "Motown's 'Snake Pit' — the studio was a converted residential garage. The small, highly reflective space and the Funk Brothers' playing are the substance of the Motown sound. [secondary sources agree]", "Donna Summer": "'I Feel Love' (1977) was Giorgio Moroder's electronic production in Munich. The voice was designed to float above the synthesiser's repetitions. [secondary sources agree]", "Ella Fitzgerald": "Her Verve period was produced by Norman Granz. The 'Songbook' series is a case of recording designed as an enterprise of 'preservation'. [secondary sources agree]", "Elvis Presley": "Sun Studio (Memphis). The slapback echo Sam Phillips built with two Ampex 350s (60–120 ms) is part of what made that bouncing vocal texture. [secondary sources agree]", "Frank Sinatra": "The underground echo chamber at Capitol Studios (designed by Les Paul and John Palladino). That smooth reverberation is the sound of a room. [secondary sources agree]", "John Lennon": "Abbey Road. Within the constraints of 4-track, Geoff Emerick layered devices such as reversed tape and double-tracking. [practitioner testimony: Tape Op / Pro Sound Web]", "Marvin Gaye": "A voice recorded in Motown's 'Snake Pit'. The closeness to the engineers and the house band became the density of the sound. [secondary sources agree]", "Nat King Cole": "The underground echo chamber at Capitol Studios. The same 'room reverb' as Sinatra's gave the voice its sheen. [secondary sources agree]", "Patti Page": "'Confess' (1947) is said to be the first case of a singer overdubbing her own voice; the engineer was Bill Putnam. The starting point of multitrack recording as a singer's means of expression. *The 'first case' claim is disputed. [summary verified; accounts differ]", "Paul McCartney": "Abbey Road. The division of labour between Emerick and George Martin (structure and sound) created the Beatles' recording grammar. [practitioner testimony]", "Stevie Wonder": "Out of Motown's 'Snake Pit'. In later years he also became a singer on the 'maker' side, working the synthesisers himself. [secondary sources agree]"};
const ENG_X = {"ko": {"Aretha Franklin": "그녀의 Atlantic 시기는 Tom Dowd(1958년에 레코드 회사 최초로 8트랙을 도입한 엔지니어)가 녹음했다. 녹음의 자유가 그녀의 가스펠 출신 즉흥성을 담아냈다. [2차 자료들이 일치한다]", "Billie Holiday": "그녀의 초기 작품은 Brunswick / Vocalion을 위한 78rpm 녹음으로, 마이크 연기가 속삭이는 듯한 목소리를 있는 그대로 보존할 수 있었던 시대의 녹음이다. [2차 자료들이 일치한다]", "Diana Ross": "Motown의 'Snake Pit' — 스튜디오는 주택의 차고를 개조한 공간이었다. 작고 반사가 강한 공간과 Funk Brothers의 연주가 Motown 사운드의 실체이다. [2차 자료 일치]", "Donna Summer": "'I Feel Love'(1977)는 뮌헨에서 Giorgio Moroder가 만든 전자 음악 프로덕션이다. 목소리는 신시사이저의 반복 위에 떠다니도록 설계되었다. [2차 자료 일치]", "Ella Fitzgerald": "그녀의 Verve 시절은 Norman Granz가 프로듀싱했다. 'Songbook' 시리즈는 녹음을 '보존'이라는 사업으로 설계한 사례이다. [2차 자료 일치]", "Elvis Presley": "Sun Studio(멤피스). Sam Phillips가 Ampex 350 두 대로 만든 슬랩백 에코(60–120 ms)는 그 튀는 듯한 보컬 질감의 일부이다. [2차 자료 일치]", "Frank Sinatra": "Capitol Studios의 지하 에코 챔버(Les Paul과 John Palladino가 설계). 그 매끄러운 잔향은 방의 소리이다. [2차 자료 일치]", "John Lennon": "Abbey Road. 4트랙의 제약 속에서 Geoff Emerick는 역재생 테이프와 더블 트래킹 같은 장치를 겹쳐 쌓았다. [실무자 증언: Tape Op / Pro Sound Web]", "Marvin Gaye": "Motown의 'Snake Pit'에서 녹음된 목소리. 엔지니어와 하우스 밴드와의 가까움이 소리의 밀도가 되었다. [2차 자료 일치]", "Nat King Cole": "Capitol Studios의 지하 에코 챔버. Sinatra와 같은 '룸 리버브'가 목소리에 윤기를 주었다. [2차 자료 일치]", "Patti Page": "'Confess'(1947)는 가수가 자신의 목소리를 오버더빙한 첫 사례로 알려져 있으며, 엔지니어는 Bill Putnam이었다. 가수의 표현 수단으로서의 멀티트랙 녹음의 출발점. *'첫 사례'라는 주장은 논쟁 중이다. [요약 검증 완료; 설명은 서로 다름]", "Paul McCartney": "Abbey Road. Emerick와 George Martin의 분업(구조와 소리)이 Beatles의 녹음 문법을 만들었다. [실무자 증언]", "Stevie Wonder": "Motown의 'Snake Pit'에서 나왔다. 후년에는 본인이 직접 신시사이저를 다루며 '만드는 쪽'의 가수가 되기도 했다. [2차 자료 일치]"}, "es": {"Aretha Franklin": "Su período en Atlantic fue grabado por Tom Dowd (el ingeniero que introdujo el primer sistema de 8 pistas en una compañía discográfica, en 1958). La libertad de la grabación contuvo su improvisación nacida del góspel. [las fuentes secundarias coinciden]", "Billie Holiday": "Su obra temprana es grabación a 78 rpm para Brunswick / Vocalion: grabaciones de una era en la que la interpretación ante el micrófono permitía conservar una voz casi susurrante exactamente tal como era. [las fuentes secundarias coinciden]", "Diana Ross": "El 'Snake Pit' de Motown: el estudio era un garaje residencial reconvertido. El espacio pequeño y muy reflectante y la interpretación de los Funk Brothers son la sustancia del sonido Motown. [las fuentes secundarias coinciden]", "Donna Summer": "'I Feel Love' (1977) fue la producción electrónica de Giorgio Moroder en Múnich. La voz fue diseñada para flotar sobre las repeticiones del sintetizador. [las fuentes secundarias coinciden]", "Ella Fitzgerald": "Su etapa en Verve fue producida por Norman Granz. La serie 'Songbook' es un caso de grabación concebida como una empresa de 'preservación'. [las fuentes secundarias coinciden]", "Elvis Presley": "Sun Studio (Memphis). El eco slapback que Sam Phillips construyó con dos Ampex 350 (60–120 ms) forma parte de lo que creó esa textura vocal rebotante. [las fuentes secundarias coinciden]", "Frank Sinatra": "La cámara de eco subterránea de Capitol Studios (diseñada por Les Paul y John Palladino). Esa reverberación suave es el sonido de una sala. [las fuentes secundarias coinciden]", "John Lennon": "Abbey Road. Dentro de las limitaciones del 4 pistas, Geoff Emerick superpuso recursos como la cinta invertida y el doble tracking. [testimonio de profesionales: Tape Op / Pro Sound Web]", "Marvin Gaye": "Una voz grabada en el 'Snake Pit' de Motown. La cercanía con los ingenieros y la banda de la casa se convirtió en la densidad del sonido. [las fuentes secundarias coinciden]", "Nat King Cole": "La cámara de eco subterránea de Capitol Studios. La misma 'reverberación de sala' que la de Sinatra dio brillo a la voz. [las fuentes secundarias coinciden]", "Patti Page": "Se dice que 'Confess' (1947) es el primer caso de una cantante que sobregrabó su propia voz; el ingeniero fue Bill Putnam. El punto de partida de la grabación multipista como medio de expresión del cantante. *La afirmación de 'primer caso' está en disputa. [resumen verificado; los relatos difieren]", "Paul McCartney": "Abbey Road. La división del trabajo entre Emerick y George Martin (estructura y sonido) creó la gramática de grabación de los Beatles. [testimonio de profesionales]", "Stevie Wonder": "Salido del 'Snake Pit' de Motown. En años posteriores también se convirtió en un cantante del lado de los 'creadores', manejando él mismo los sintetizadores. [las fuentes secundarias coinciden]"}, "fr": {"Aretha Franklin": "Sa période Atlantic a été enregistrée par Tom Dowd (l'ingénieur qui a introduit le premier 8-pistes dans une maison de disques, en 1958). La liberté de l'enregistrement a retenu son improvisation née du gospel. [les sources secondaires concordent]", "Billie Holiday": "Son œuvre précoce est un enregistrement 78 tours pour Brunswick / Vocalion — des enregistrements d'une ère où la performance au micro permettait de conserver une voix presque murmurée exactement telle qu'elle était. [les sources secondaires concordent]", "Diana Ross": "Le « Snake Pit » de Motown — le studio était un garage résidentiel reconverti. Ce petit espace très réfléchissant et le jeu des Funk Brothers constituent la substance du son Motown. [les sources secondaires concordent]", "Donna Summer": "« I Feel Love » (1977) est la production électronique de Giorgio Moroder à Munich. La voix a été conçue pour flotter au-dessus des répétitions du synthétiseur. [les sources secondaires concordent]", "Ella Fitzgerald": "Sa période Verve a été produite par Norman Granz. La série « Songbook » est un cas d'enregistrement conçu comme une entreprise de « préservation ». [les sources secondaires concordent]", "Elvis Presley": "Sun Studio (Memphis). L'écho slapback que Sam Phillips a construit avec deux Ampex 350 (60–120 ms) fait partie de ce qui a créé cette texture vocale rebondissante. [les sources secondaires concordent]", "Frank Sinatra": "La chambre d'écho souterraine des Capitol Studios (conçue par Les Paul et John Palladino). Cette réverbération douce est le son d'une pièce. [les sources secondaires concordent]", "John Lennon": "Abbey Road. Dans les limites du 4-pistes, Geoff Emerick a superposé des procédés comme la bande inversée et le double tracking. [témoignage de praticiens : Tape Op / Pro Sound Web]", "Marvin Gaye": "Une voix enregistrée dans le « Snake Pit » de Motown. La proximité avec les ingénieurs et le groupe maison est devenue la densité du son. [les sources secondaires concordent]", "Nat King Cole": "La chambre d'écho souterraine des Capitol Studios. La même « réverbération de pièce » que celle de Sinatra a donné son éclat à la voix. [les sources secondaires concordent]", "Patti Page": "« Confess » (1947) serait le premier cas d'une chanteuse superposant sa propre voix ; l'ingénieur était Bill Putnam. Le point de départ de l'enregistrement multipiste comme moyen d'expression du chanteur. *L'affirmation de « premier cas » est contestée. [résumé vérifié ; les récits divergent]", "Paul McCartney": "Abbey Road. La division du travail entre Emerick et George Martin (structure et son) a créé la grammaire d'enregistrement des Beatles. [témoignage de praticiens]", "Stevie Wonder": "Issu du « Snake Pit » de Motown. Plus tard, il est aussi devenu un chanteur du côté des « fabricants », manipulant lui-même les synthétiseurs. [les sources secondaires concordent]"}, "zh": {"Aretha Franklin": "她在大西洋唱片时期的作品由Tom Dowd录制（他是1958年首位在唱片公司引入8轨录音的工程师）。录音的自由度容纳了她源于福音音乐的即兴表演。[二手资料一致]", "Billie Holiday": "她的早期作品是为Brunswick / Vocalion录制的78转唱片——那个时代的录音，麦克风表演让近乎耳语的声音得以原样保存。[二手资料一致]", "Diana Ross": "Motown 的 'Snake Pit'——录音室是一间由住宅车库改建而成的工作室。狭小而反射强烈的空间，加上 Funk Brothers 的演奏，构成了 Motown 之声的实质。[二手资料一致]", "Donna Summer": "'I Feel Love'（1977）是 Giorgio Moroder 在慕尼黑制作的电子音乐作品。歌声被设计成漂浮在合成器的重复之上。[二手资料一致]", "Ella Fitzgerald": "她在 Verve 时期的作品由 Norman Granz 制作。'Songbook' 系列是将录音设计为一项'保存'事业的案例。[二手资料一致]", "Elvis Presley": "Sun Studio（孟菲斯）。Sam Phillips 用两台 Ampex 350 构建的 slapback 回声（60–120 ms）是造就那种弹跳般人声质感的一部分。[二手资料一致]", "Frank Sinatra": "Capitol Studios 的地下回声室（由 Les Paul 和 John Palladino 设计）。那种平滑的混响就是一个房间的声音。[二手资料一致]", "John Lennon": "Abbey Road。在四轨的限制下，Geoff Emerick 叠加了倒带、双轨叠录等手法。[从业者证言：Tape Op / Pro Sound Web]", "Marvin Gaye": "在 Motown 的 'Snake Pit' 中录制的歌声。与工程师和驻场乐队的亲近感化作了声音的密度。[二手资料一致]", "Nat King Cole": "Capitol Studios 的地下回声室。与 Sinatra 相同的'房间混响'为歌声增添了光泽。[二手资料一致]", "Patti Page": "'Confess'（1947）据说是歌手首次叠录自己声音的案例；工程师是 Bill Putnam。这是多轨录音作为歌手表达手段的起点。*'首例'这一说法存在争议。[摘要已核实；各方说法不一]", "Paul McCartney": "Abbey Road。Emerick 与 George Martin 之间的分工（结构与声音）创造了 Beatles 的录音语法。[从业者证言]", "Stevie Wonder": "出自 Motown 的 'Snake Pit'。晚年他还成为'制作方'的歌手，亲自操作合成器。[二手资料一致]"}, "zht": {"Aretha Franklin": "她在大西洋唱片時期的作品由Tom Dowd錄製（他是1958年首位在唱片公司引入8軌錄音的工程師）。錄音的自由度容納了她源於福音音樂的即興表演。[二手資料一致]", "Billie Holiday": "她的早期作品是為Brunswick / Vocalion錄製的78轉唱片——那個時代的錄音，麥克風表演讓近乎耳語的聲音得以原樣保存。[二手資料一致]", "Diana Ross": "Motown 的 'Snake Pit'——錄音室是一間由住宅車庫改建而成的工作室。狹小而反射強烈的空間，加上 Funk Brothers 的演奏，構成了 Motown 之聲的實質。[二手資料一致]", "Donna Summer": "'I Feel Love'（1977）是 Giorgio Moroder 在慕尼黑製作的電子音樂作品。歌聲被設計成漂浮在合成器的重複之上。[二手資料一致]", "Ella Fitzgerald": "她在 Verve 時期的作品由 Norman Granz 製作。'Songbook' 系列是將錄音設計為一項「保存」事業的案例。[二手資料一致]", "Elvis Presley": "Sun Studio（孟菲斯）。Sam Phillips 用兩台 Ampex 350 構建的 slapback 回聲（60–120 ms）是造就那種彈跳般人聲質感的一部分。[二手資料一致]", "Frank Sinatra": "Capitol Studios 的地下回聲室（由 Les Paul 和 John Palladino 設計）。那種平滑的混響就是一個房間的聲音。[二手資料一致]", "John Lennon": "Abbey Road。在四軌的限制下，Geoff Emerick 疊加了倒帶、雙軌疊錄等手法。[從業者證言：Tape Op / Pro Sound Web]", "Marvin Gaye": "在 Motown 的 'Snake Pit' 中錄製的歌聲。與工程師和駐場樂隊的親近感化作了聲音的密度。[二手資料一致]", "Nat King Cole": "Capitol Studios 的地下回聲室。與 Sinatra 相同的「房間混響」為歌聲增添了光澤。[二手資料一致]", "Patti Page": "'Confess'（1947）據說是歌手首次疊錄自己聲音的案例；工程師是 Bill Putnam。這是多軌錄音作為歌手表達手段的起點。*「首例」這一說法存在爭議。[摘要已核實；各方說法不一]", "Paul McCartney": "Abbey Road。Emerick 與 George Martin 之間的分工（結構與聲音）創造了 Beatles 的錄音語法。[從業者證言]", "Stevie Wonder": "出自 Motown 的 'Snake Pit'。晚年他還成為「製作方」的歌手，親自操作合成器。[二手資料一致]"}, "pt": {"Aretha Franklin": "O seu período na Atlantic foi gravado por Tom Dowd (o engenheiro que introduziu o primeiro sistema de 8 pistas numa editora discográfica, em 1958). A liberdade da gravação conteve a sua improvisação nascida do gospel. [as fontes secundárias concordam]", "Billie Holiday": "A sua obra inicial é gravação a 78 rpm para a Brunswick / Vocalion — gravações de uma era em que a atuação ao microfone permitia conservar uma voz quase sussurrante exatamente como era. [as fontes secundárias concordam]", "Diana Ross": "O 'Snake Pit' da Motown — o estúdio era uma garagem residencial convertida. O espaço pequeno e altamente refletivo e a interpretação dos Funk Brothers são a substância do som Motown. [as fontes secundárias concordam]", "Donna Summer": "'I Feel Love' (1977) foi a produção eletrónica de Giorgio Moroder em Munique. A voz foi concebida para flutuar sobre as repetições do sintetizador. [as fontes secundárias concordam]", "Ella Fitzgerald": "O seu período na Verve foi produzido por Norman Granz. A série 'Songbook' é um caso de gravação concebida como um empreendimento de 'preservação'. [as fontes secundárias concordam]", "Elvis Presley": "Sun Studio (Memphis). O eco slapback que Sam Phillips construiu com dois Ampex 350 (60–120 ms) faz parte do que criou aquela textura vocal saltitante. [as fontes secundárias concordam]", "Frank Sinatra": "A câmara de eco subterrânea dos Capitol Studios (projetada por Les Paul e John Palladino). Essa reverberação suave é o som de uma sala. [as fontes secundárias concordam]", "John Lennon": "Abbey Road. Dentro das limitações do 4 pistas, Geoff Emerick sobrepôs recursos como a fita invertida e o double-tracking. [testemunho de profissionais: Tape Op / Pro Sound Web]", "Marvin Gaye": "Uma voz gravada no 'Snake Pit' da Motown. A proximidade com os engenheiros e a banda da casa tornou-se a densidade do som. [as fontes secundárias concordam]", "Nat King Cole": "A câmara de eco subterrânea dos Capitol Studios. A mesma 'reverberação de sala' de Sinatra deu brilho à voz. [as fontes secundárias concordam]", "Patti Page": "Diz-se que 'Confess' (1947) é o primeiro caso de uma cantora a sobrepor a sua própria voz; o engenheiro foi Bill Putnam. O ponto de partida da gravação multipista como meio de expressão do cantor. *A afirmação de 'primeiro caso' é contestada. [resumo verificado; os relatos divergem]", "Paul McCartney": "Abbey Road. A divisão de trabalho entre Emerick e George Martin (estrutura e som) criou a gramática de gravação dos Beatles. [testemunho de profissionais]", "Stevie Wonder": "Saído do 'Snake Pit' da Motown. Em anos posteriores, tornou-se também um cantor do lado dos 'criadores', operando ele próprio os sintetizadores. [as fontes secundárias concordam]"}, "de": {"Aretha Franklin": "Ihre Atlantic-Zeit wurde von Tom Dowd aufgenommen (dem Ingenieur, der 1958 das erste 8-Spur-System bei einer Plattenfirma einführte). Die Freiheit der Aufnahme hielt ihre aus dem Gospel geborene Improvisation fest. [Sekundärquellen stimmen überein]", "Billie Holiday": "Ihr Frühwerk ist eine 78er-Aufnahme für Brunswick / Vocalion — Aufnahmen aus einer Zeit, in der die Mikrofon-Performance es erlaubte, eine fast flüsternde Stimme genau so zu bewahren, wie sie war. [Sekundärquellen stimmen überein]", "Diana Ross": "Motowns 'Snake Pit' — das Studio war eine umgebaute Wohngarage. Der kleine, stark reflektierende Raum und das Spiel der Funk Brothers sind die Substanz des Motown-Sounds. [Sekundärquellen stimmen überein]", "Donna Summer": "'I Feel Love' (1977) war Giorgio Moroders elektronische Produktion in München. Die Stimme wurde so gestaltet, dass sie über den Wiederholungen des Synthesizers schwebt. [Sekundärquellen stimmen überein]", "Ella Fitzgerald": "Ihre Verve-Zeit wurde von Norman Granz produziert. Die 'Songbook'-Reihe ist ein Fall von Aufnahmen, die als Unternehmen der 'Bewahrung' konzipiert wurden. [Sekundärquellen stimmen überein]", "Elvis Presley": "Sun Studio (Memphis). Das Slapback-Echo, das Sam Phillips mit zwei Ampex 350 (60–120 ms) baute, ist Teil dessen, was jene federnde Gesangstextur ausmachte. [Sekundärquellen stimmen überein]", "Frank Sinatra": "Die unterirdische Echokammer der Capitol Studios (entworfen von Les Paul und John Palladino). Dieser glatte Nachhall ist der Klang eines Raums. [Sekundärquellen stimmen überein]", "John Lennon": "Abbey Road. Innerhalb der Grenzen des 4-Spur-Verfahrens schichtete Geoff Emerick Verfahren wie rückwärts abgespieltes Band und Double-Tracking übereinander. [Praktikerzeugnis: Tape Op / Pro Sound Web]", "Marvin Gaye": "Eine Stimme, aufgenommen in Motowns 'Snake Pit'. Die Nähe zu den Toningenieuren und der Hausband wurde zur Dichte des Klangs. [Sekundärquellen stimmen überein]", "Nat King Cole": "Die unterirdische Echokammer der Capitol Studios. Derselbe 'Raumhall' wie bei Sinatra verlieh der Stimme ihren Glanz. [Sekundärquellen stimmen überein]", "Patti Page": "'Confess' (1947) gilt als der erste Fall, in dem eine Sängerin ihre eigene Stimme per Overdub übereinanderlegte; Toningenieur war Bill Putnam. Der Ausgangspunkt der Mehrspuraufnahme als Ausdrucksmittel der Sängerin. *Der Anspruch des 'ersten Falls' ist umstritten. [Zusammenfassung verifiziert; Darstellungen weichen ab]", "Paul McCartney": "Abbey Road. Die Arbeitsteilung zwischen Emerick und George Martin (Struktur und Klang) schuf die Aufnahmegrammatik der Beatles. [Praktikerzeugnis]", "Stevie Wonder": "Aus Motowns 'Snake Pit'. In späteren Jahren wurde er auch zu einem Sänger auf der 'Macher'-Seite und bediente die Synthesizer selbst. [Sekundärquellen stimmen überein]"}, "it": {"Aretha Franklin": "Il suo periodo Atlantic fu registrato da Tom Dowd (l'ingegnere che introdusse il primo sistema a 8 tracce in una casa discografica, nel 1958). La libertà della registrazione contenne la sua improvvisazione nata dal gospel. [le fonti secondarie concordano]", "Billie Holiday": "La sua opera iniziale è una registrazione a 78 giri per Brunswick / Vocalion — registrazioni di un'epoca in cui l'esecuzione al microfono permetteva di conservare una voce quasi sussurrata esattamente com'era. [le fonti secondarie concordano]", "Diana Ross": "Lo 'Snake Pit' della Motown — lo studio era un garage residenziale riconvertito. Lo spazio piccolo e molto riflettente e il modo di suonare dei Funk Brothers sono la sostanza del suono Motown. [le fonti secondarie concordano]", "Donna Summer": "'I Feel Love' (1977) fu la produzione elettronica di Giorgio Moroder a Monaco di Baviera. La voce fu progettata per fluttuare sopra le ripetizioni del sintetizzatore. [le fonti secondarie concordano]", "Ella Fitzgerald": "Il suo periodo alla Verve fu prodotto da Norman Granz. La serie 'Songbook' è un caso di registrazione concepita come un'impresa di 'preservazione'. [le fonti secondarie concordano]", "Elvis Presley": "Sun Studio (Memphis). L'eco slapback che Sam Phillips costruì con due Ampex 350 (60–120 ms) è parte di ciò che rese quella texture vocale rimbalzante. [le fonti secondarie concordano]", "Frank Sinatra": "La camera d'eco sotterranea dei Capitol Studios (progettata da Les Paul e John Palladino). Quella riverberazione morbida è il suono di una stanza. [le fonti secondarie concordano]", "John Lennon": "Abbey Road. Entro i limiti del 4 piste, Geoff Emerick sovrappose espedienti come il nastro rovesciato e il double-tracking. [testimonianza di professionisti: Tape Op / Pro Sound Web]", "Marvin Gaye": "Una voce registrata nello 'Snake Pit' della Motown. La vicinanza agli ingegneri del suono e alla band residente divenne la densità del suono. [le fonti secondarie concordano]", "Nat King Cole": "La camera d'eco sotterranea dei Capitol Studios. Lo stesso 'riverbero di stanza' di Sinatra diede lucentezza alla voce. [le fonti secondarie concordano]", "Patti Page": "Si dice che 'Confess' (1947) sia il primo caso di una cantante che sovraincise la propria voce; l'ingegnere del suono era Bill Putnam. Il punto di partenza della registrazione multitraccia come mezzo espressivo del cantante. *L'affermazione di 'primo caso' è contestata. [sintesi verificata; i resoconti differiscono]", "Paul McCartney": "Abbey Road. La divisione del lavoro tra Emerick e George Martin (struttura e suono) creò la grammatica di registrazione dei Beatles. [testimonianza di professionisti]", "Stevie Wonder": "Uscito dallo 'Snake Pit' della Motown. Negli anni successivi divenne anche un cantante dal lato dei 'creatori', azionando lui stesso i sintetizzatori. [le fonti secondarie concordano]"}};
const ENG = {
  "Elvis Presley": "Sun Studio（メンフィス）。Sam Phillips が Ampex 350 を2台使って作ったスラップバック・エコー（60–120ms）が、あの跳ねる声の質感の正体の一部。[二次一致]",
  "Frank Sinatra": "Capitol Studios の地下エコーチェンバー（Les Paul と John Palladino の設計）。あの滑らかな残響は部屋の音。[二次一致]",
  "Nat King Cole": "Capitol Studios の地下エコーチェンバー。Sinatra と同じ「部屋の残響」が声の艶を作った。[二次一致]",
  "Diana Ross": "Motown の「Snake Pit」——改装した住宅のガレージがスタジオだった。狭い反射の多い空間と Funk Brothers の演奏が Motown サウンドの実体。[二次一致]",
  "Marvin Gaye": "Motown の「Snake Pit」で録られた声。エンジニアと専属バンドとの近さが音の密度になった。[二次一致]",
  "Stevie Wonder": "Motown の「Snake Pit」出身。後年は自らシンセサイザーを操る「作り手側」の歌手にもなった。[二次一致]",
  "Aretha Franklin": "Atlantic 期は Tom Dowd の録音（1958年にレコード会社初の8トラックを導入したエンジニア）。録音の自由度がゴスペル由来の即興を受け止めた。[二次一致]",
  "John Lennon": "Abbey Road。Geoff Emerick が4トラックの制約の中で逆回転テープや二重録りの工夫を重ねた。[実務者証言：Tape Op／Pro Sound Web]",
  "Paul McCartney": "Abbey Road。Emerick と George Martin の分業（構成と音）が Beatles の録音文法を作った。[実務者証言]",
  "Patti Page": "「Confess」（1947）は自分の声の多重録音の初例とされ、エンジニアは Bill Putnam。多重録音が歌手の表現手段になった起点。※「初例」には諸説あり。[要約確認・諸説あり]",
  "Donna Summer": "「I Feel Love」（1977）は Giorgio Moroder のミュンヘンでの電子音制作。声はシンセサイザーの反復の上に浮かぶ設計だった。[二次一致]",
  "Ella Fitzgerald": "Verve 期は Norman Granz のプロデュース。「Songbook」シリーズは録音を「保存の事業」として設計した例。[二次一致]",
  "Billie Holiday": "初期は Brunswick／Vocalion の78回転録音。マイクの性能が、囁きに近い声をそのまま残すことを許した時代の録音。[二次一致]"
};

const GENRE_COLOR = { Jazz: "var(--jazz)", Blues: "var(--blues)", Gospel: "var(--gospel)", Rock: "var(--rock)", Pop: "var(--pop)", Soul: "var(--soul)", "R&B": "var(--soul)", Funk: "var(--soul)", Country: "var(--country)", Folk: "var(--country)", "Hip-Hop": "var(--hiphop)", Electronic: "var(--elec)", Dance: "var(--elec)", World: "var(--world)" };
function gcolor(g) { for (const k in GENRE_COLOR) if (g && g.indexOf(k) >= 0) return GENRE_COLOR[k]; return "var(--copper)"; }
const NAME2ID = {}; D.singers.forEach(x => { NAME2ID[x.name] = x.id; });
const NOIMG_S = new Set(D.singers.filter(x => x.np).map(x => x.id));
function faceImg(name, cls) {
  const id = NAME2ID[name];
  const initCls = cls === "face" ? "faceinit" : "rfaceinit";
  if (!id) return `<span class="${initCls}">${esc(name.charAt(0))}</span>`;
  return `<span style="position:relative;display:inline-flex;flex:none"><span class="${initCls}">${esc(name.charAt(0))}</span>${NOIMG_S.has(id) ? "" : `<img class="${cls}" style="position:absolute;inset:0" src="img/s${id}.jpg" alt="" loading="lazy" onerror="this.remove()">`}</span>`;
}
function decadeOf(s) {
  const m = (s.era || "").match(/\d{4}s/) || (s.years || "").match(/(\d{4})/);
  if (!m) return "—";
  const y = m[0].length === 5 ? +m[0].slice(0, 4) : Math.floor(+m[1] / 10) * 10;
  return y + "s";
}
let curTab = "wall", query = "", linFilter = "";

function singerCard(s) {
  return `<button class="scard" data-sid="${s.id}" aria-label="${esc(s.name)}">
    <span class="ph">${NOIMG_S.has(s.id) ? "" : `<img src="img/s${s.id}.jpg" alt="" loading="lazy" onerror="this.remove()">`}
    <span class="initial">${esc(s.name.charAt(0))}</span></span>
    <span class="bd"><span class="nm">${esc(s.name)}</span>
    <span class="yr">${esc(L(s, "years"))} · ${esc(L(s, "country"))}</span>
    <span class="song">♪ ${esc(L(s, "song"))}</span>
    <span class="pos">${esc(L(s, "position"))}</span>
    <span class="chip" style="border-color:${gcolor(s.genre)};color:${gcolor(s.genre)}">${esc(L(s, "genre"))} / ${esc(L(s, "era"))}</span></span></button>`;
}
function matchQ(s) {
  if (!query) return true;
  const q = query.toLowerCase();
  return (s.name + " " + s.song + " " + s.genre + " " + (s.genreEn || "") + " " + s.country + " " + (s.countryEn || "") + " " + s.position + " " + (s.positionEn || "")).toLowerCase().includes(q);
}
function renderRiver() {
  const byDec = {};
  D.singers.filter(matchQ).forEach(s => { const d = decadeOf(s); (byDec[d] = byDec[d] || []).push(s); });
  const decs = Object.keys(byDec).sort();
  return decs.map(d => { const list = byDec[d]; const lead = list[0];
    return `<div class="decade-hero"><button class="leadph" data-sid="${lead.id}" aria-label="${esc(lead.name)}">${NOIMG_S.has(lead.id) ? `<span class="initial">${esc(lead.name.charAt(0))}</span>` : `<img src="img/s${lead.id}.jpg" alt="" loading="lazy" onerror="this.remove()">`}</button>
    <div class="dmeta"><span class="yr">${d}</span><span class="air">${esc(eraPick(ERA_AIR, ERA_AIR_EN, ERA_AIR_X, d) || "")}</span>
    <span class="era-faces">${list.slice(0, 8).map(x => `<button data-sid="${x.id}" aria-label="${esc(x.name)}" title="${esc(x.name)}">${NOIMG_S.has(x.id) ? `<span class="initial">${esc(x.name.charAt(0))}</span>` : `<img src="img/s${x.id}.jpg" alt="" loading="lazy" onerror="this.remove()">`}</button>`).join("")}</span></div></div>
    <div class="riverline"><div class="grid">${list.map(singerCard).join("")}</div></div>`; }).join("") || `<p class="empty">—</p>`;
}
function renderSingers() {
  const genres = [...new Set(D.singers.map(s => s.genre))];
  return genres.map(g => { const first = D.singers.find(s => s.genre === g);
    return `<h2 class="sec">${first && !NOIMG_S.has(first.id) ? `<img class="secface" src="img/s${first.id}.jpg" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="no">${esc(L(first, "genre") || g).toUpperCase()}</span></h2>
    <div class="grid">${D.singers.filter(s => s.genre === g && matchQ(s)).map(singerCard).join("")}</div>`; }).join("");
}
function renderLineage() {
  const items = D.lineage.filter(l => !linFilter || l.arrow.includes(linFilter));
  return `<p class="secsub">${esc(t("linHint"))}</p>` +
    (linFilter ? `<p><button class="chip" id="linClear">${esc(t("all"))} ✕ ${esc(linFilter)}</button></p>` : "") +
    items.map(l => { const seg = L(l, "arrow").split("→"); const fromN = (seg[0] || "").trim(); const toN = ((seg[1] || "").split("（")[0].split(" (")[0] || "").trim();
      const faces = (fromN || toN) ? `<span class="faces"><span class="fwrap">${faceImg(fromN, "face")}<span class="fname">${esc(fromN)}</span></span><span class="farrow">→</span><span class="fwrap">${faceImg(toN, "face")}<span class="fname">${esc(toN)}</span></span></span>` : "";
      return `<div class="lin">${faces}<span class="arr">${esc(L(l, "arrow"))}</span> <span class="kind">${esc(L(l, "kind"))}</span>
      <p>${esc(L(l, "basis"))}</p><span class="vf">${esc(t("source"))}: ${esc(L(l, "verify"))}</span></div>`; }).join("");
}
const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteMidi(n) {
  const m = String(n).trim().match(/^([A-G])([♯#♭b])?(-?\d+)$/);
  if (!m) return null;
  let v = NOTE_BASE[m[1]] + (m[2] === "♯" || m[2] === "#" ? 1 : m[2] ? -1 : 0);
  return (+m[3] + 1) * 12 + v;
}
function rangeNotes(r) {
  const parts = String(r).split(/[–—-]/).map(s => s.trim());
  if (parts.length < 2) return null;
  const lo = noteMidi(parts[0]), hi = noteMidi(parts[parts.length - 1]);
  return lo != null && hi != null && hi > lo ? [lo, hi] : null;
}
function keyboardHTML(r) {
  const rn = rangeNotes(r.range); if (!rn) return "";
  let cells = "";
  for (let oct = 2; oct <= 7; oct++) for (const L of ["C", "D", "E", "F", "G", "A", "B"]) {
    const midi = (oct + 1) * 12 + NOTE_BASE[L];
    const hasBlack = !["E", "B"].includes(L);
    const blackIn = hasBlack && rn[0] <= midi + 1 && midi + 1 <= rn[1];
    cells += `<span class="wk${midi >= rn[0] && midi <= rn[1] ? " in" : ""}">${hasBlack ? `<span class="bk" style="${blackIn ? "" : "opacity:.85"}"></span>` : ""}</span>`;
  }
  return `<div class="kbd" aria-hidden="true">${cells}</div>`;
}
function renderRanges() {
  const singerNames = new Set(D.singers.map(s => s.name));
  const RECORD = new Set(["Tim Storms", "Georgia Brown"]);
  const rows = Object.entries(D.ranges).filter(([name]) => !RECORD.has(name)).map(([name, r]) => ({ name, ...r, inAtlas: singerNames.has(name) })).sort((a, b) => b.semitones - a.semitones);
  const max = Math.max(...rows.map(r => r.semitones));
  return `<p class="secsub">${esc(t("rangeHint"))}</p><div id="rangeDetail"></div>` +
    rows.map(r => `<button class="rrow" data-rname="${esc(r.name)}">${faceImg(r.name, "rface")}<span class="rn">${esc(r.name)}${r.inAtlas ? "" : ' <span class="chip" style="margin:0">' + esc(t("refChip")) + '</span>'}</span>
      <span class="rt"><i style="width:${Math.round(r.semitones / max * 100)}%"></i></span>
      <span class="rs">${esc(L(r, "range"))} · ${r.semitones} ${esc(t("semitones"))}</span></button>`).join("") +
    `<div class="lenscard" style="margin-top:16px"><span class="tag">${esc(t("recordFrame"))}</span>
     <p>${esc(lensTx("recordP"))}</p>
     <p class="src">${esc(t("source"))}: ${esc(lensTx("recordSrc"))}</p></div>`;
}
let quizState = null;
let jacketDesigner = "";
function jacketDesignerOf(j) {
  const d = (j.designer || "").split(/[（(／/、,]/)[0].trim();
  return d;
}
function renderJackets() {
  const all = D.jackets;
  const counts = {};
  all.forEach(j => { const d = jacketDesignerOf(j); if (d && !d.startsWith("公表資料では未確認")) counts[d] = (counts[d] || 0) + 1; });
  const groups = Object.keys(counts).filter(d => counts[d] >= 2).sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1));
  const chips = groups.length ? `<div class="jfilter" role="group" aria-label="${esc(t("designer"))}" style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px">
    <button class="chip" data-jd="" aria-pressed="${jacketDesigner === ""}">${esc(t("all"))}</button>
    ${groups.map(d => `<button class="chip" data-jd="${esc(d)}" aria-pressed="${jacketDesigner === d}">${esc(d)} (${counts[d]})</button>`).join("")}</div>` : "";
  const withImg = jacketDesigner ? all.filter(j => jacketDesignerOf(j) === jacketDesigner) : all;
  return `<div class="quiz" id="quiz"></div><div style="height:14px"></div>
   ${chips}
   <div class="jgrid">${withImg.map(j => `<button class="jcard" data-jid="${j.id}">
     <span class="ph" style="display:block;position:relative"><span class="initial">${esc(j.album)}<small>${esc(t("noimg"))}</small></span>
     <img src="img/j${j.id}.jpg" alt="" loading="lazy" style="position:absolute;inset:0" onload="this.closest('.ph').classList.add('hasimg')" onerror="this.remove()"></span>
     <span class="bd"><span class="al">${esc(j.album)}</span><span class="ar">${esc(j.artist)} · ${esc(L(j, "year"))}</span></span></button>`).join("")}</div>`;
}
function newQuiz() {
  const pool = D.jackets.filter(j => j.id);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const others = pool.filter(j => j.id !== pick.id).sort(() => Math.random() - .5).slice(0, 3);
  quizState = { pick, opts: [...others, pick].sort(() => Math.random() - .5), done: false };
  const q = $("#quiz"); if (!q) return;
  q.innerHTML = `<span class="kind" style="color:var(--copper2);font-size:12px;letter-spacing:.15em">${esc(t("quiz"))}</span>
    <p style="margin:8px 0 4px">${esc(t("quizQ"))}</p>
    <img src="img/j${pick.id}.jpg" alt="" onerror="this.style.display='none'">
    <div class="opts">${quizState.opts.map(o => `<button class="opt" data-qid="${o.id}">${esc(o.album)} — ${esc(o.artist)}</button>`).join("")}</div>
    <p id="quizMsg"></p><button class="chip" id="quizNext">${esc(t("next"))}</button>`;
  q.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
    if (quizState.done) return; quizState.done = true;
    const ok = +b.dataset.qid === pick.id;
    b.classList.add(ok ? "ok" : "ng");
    $("#quizMsg").textContent = (ok ? "✓ " + t("correct") : "✗ " + t("wrong")) + " — " + pick.album + " / " + pick.artist + " (" + pick.year + ")";
  }));
  $("#quizNext").addEventListener("click", newQuiz);
}
function renderLenses() {
  const strip = `<div class="lens-strip">${[27, 13, 48, 20, 51, 31].map(jid => { const j = D.jackets.find(x => x.id === jid); return j ? `<button data-jid="${j.id}" aria-label="${esc(j.album)}"><img src="img/j${j.id}.jpg" alt="" loading="lazy" onerror="this.closest('button').remove()"></button>` : ""; }).join("")}</div>`;
  const cards = [
    { tag: "LENS G — NEW", h: t("engLens"), p: lensTx("lensG_p").replace("{N}", Object.keys(ENG).length), src: lensTx("lensG_src") },
    { tag: "LENS H — NEW", h: t("eraLens"), p: lensTx("lensH_p"), src: lensTx("lensH_src") },
    { tag: "LENS A–F", h: t("lensAFh"), p: lensTx("lensAF_p"), src: lensTx("lensAF_src") }
  ];
  return strip + cards.map(c => `<div class="lenscard"><span class="tag">${esc(c.tag)}</span><h3>${esc(c.h)}</h3><p>${esc(c.p)}</p><p class="src">${esc(t("source"))}: ${esc(c.src)}</p></div>`).join("");
}

const LENS_TX = {"lensAF_h_en": "Fans / Makers / Critics / Era background / Numbers / Outside views", "lensAF_h_ko": "팬 / 제작자 / 비평가 / 시대 배경 / 숫자 / 외부의 시선", "lensAF_h_es": "Fans / Creadores / Críticos / Contexto de época / Números / Miradas externas", "lensAF_h_fr": "Fans / Créateurs / Critiques / Contexte d'époque / Chiffres / Regards extérieurs", "lensAF_h_zh": "歌迷 / 创作者 / 评论家 / 时代背景 / 数字 / 外部视角", "lensAF_h_zht": "歌迷 / 創作者 / 評論家 / 時代背景 / 數字 / 外部視角", "lensAF_h_pt": "Fãs / Criadores / Críticos / Contexto de época / Números / Olhares externos", "lensAF_h_de": "Fans / Macher / Kritiker / Zeithintergrund / Zahlen / Blicke von außen", "lensAF_h_it": "Fan / Creatori / Critici / Contesto d'epoca / Numeri / Sguardi esterni", "lensAF_h_ja": "ファン／作り手／批評／時代背景／数字／外からの見方", "lensAF_p_en": "The existing six lenses live inside the singer cards' own items: Place in History (critics, era background), The Voice Itself (numbers, makers), Arrows of Influence (lineage), Start Here (a fan's doorway). Open a card and everything is there.", "lensAF_p_ko": "기존의 여섯 가지 렌즈는 가수 카드 자체의 항목 안에 있다: 역사 속 위치(비평가, 시대 배경), 목소리 그 자체(숫자, 제작자), 영향의 화살(계보), 여기서 시작하기(팬의 입구). 카드를 열면 모든 것이 거기에 있다.", "lensAF_p_es": "Las seis lentes existentes viven dentro de los propios apartados de las tarjetas de los cantantes: Lugar en la historia (críticos, contexto de época), La voz misma (números, creadores), Flechas de influencia (linaje), Empieza aquí (la puerta de entrada del fan). Abre una tarjeta y todo está ahí.", "lensAF_p_fr": "Les six lentilles existantes vivent dans les rubriques mêmes des cartes des chanteurs : Place dans l'histoire (critiques, contexte d'époque), La voix elle-même (chiffres, créateurs), Flèches d'influence (lignée), Commencez ici (la porte d'entrée du fan). Ouvrez une carte et tout y est.", "lensAF_p_zh": "现有的六个视角就存在于歌手卡片自身的条目之中：历史中的位置（评论家、时代背景）、声音本身（数字、创作者）、影响之箭（传承）、从这里开始（歌迷的入口）。打开一张卡片，一切都在那里。", "lensAF_p_zht": "現有的六個視角就存在於歌手卡片自身的條目之中：歷史中的位置（評論家、時代背景）、聲音本身（數字、創作者）、影響之箭（傳承）、從這裡開始（歌迷的入口）。打開一張卡片，一切都在那裡。", "lensAF_p_pt": "As seis lentes existentes vivem dentro dos próprios itens dos cartões dos cantores: Lugar na História (críticos, contexto de época), A Voz em Si (números, criadores), Setas de Influência (linhagem), Comece Aqui (a porta de entrada do fã). Abra um cartão e está tudo lá.", "lensAF_p_de": "Die bestehenden sechs Linsen leben in den eigenen Einträgen der Sängerkarten: Platz in der Geschichte (Kritiker, Zeithintergrund), Die Stimme selbst (Zahlen, Macher), Pfeile des Einflusses (Linie), Hier anfangen (die Tür des Fans). Öffnen Sie eine Karte, und alles ist da.", "lensAF_p_it": "Le sei lenti esistenti vivono all'interno delle voci stesse delle schede dei cantanti: Posto nella storia (critici, contesto d'epoca), La voce stessa (numeri, creatori), Frecce d'influenza (lignaggio), Inizia qui (la porta d'ingresso del fan). Apri una scheda e c'è tutto.", "lensAF_p_ja": "既存の6レンズは歌手カードの項目そのものに宿しています：歴史の位置（批評・時代背景）、声の正体（数字・作り手）、影響の矢印（系譜）、まずこれを聴け（ファンの入口）。カードを開くと全てが揃います。", "lensAF_src_en": "Design document §6", "lensAF_src_ko": "설계 문서 §6", "lensAF_src_es": "Documento de diseño §6", "lensAF_src_fr": "Document de conception §6", "lensAF_src_zh": "设计文档 §6", "lensAF_src_zht": "設計文件 §6", "lensAF_src_pt": "Documento de design §6", "lensAF_src_de": "Entwurfsdokument §6", "lensAF_src_it": "Documento di progettazione §6", "lensAF_src_ja": "設計書 §6", "lensG_p_en": "Half of a great performance is the 'placement of sound' built by the engineer. Rudy Van Gelder's (Blue Note) close miking and high-level recording, Sam Phillips' (Sun) slapback, Tom Dowd's (Atlantic) 8-track, Geoff Emerick's (Abbey Road) 4-track devices, the small room of Motown's 'Snake Pit', Capitol's underground echo chamber — each singer's application is attached, with sources, in their detail sheet (applied to {N} singers; the rest were left off because sources could not be secured).", "lensG_p_ko": "위대한 연주의 절반은 엔지니어가 구축한 '소리의 배치'이다. Rudy Van Gelder(Blue Note)의 클로즈 마이킹과 고레벨 녹음, Sam Phillips(Sun)의 슬랩백, Tom Dowd(Atlantic)의 8트랙, Geoff Emerick(Abbey Road)의 4트랙 장치, Motown 'Snake Pit'의 작은 방, Capitol의 지하 에코 챔버 — 각 가수에게의 적용은 출처와 함께 상세 시트에 첨부되어 있다({N}명의 가수에게 적용; 나머지는 출처를 확보할 수 없어 제외했다).", "lensG_p_es": "La mitad de una gran interpretación es la 'colocación del sonido' construida por el ingeniero. El microfoneo cercano y la grabación a alto nivel de Rudy Van Gelder (Blue Note), el slapback de Sam Phillips (Sun), las 8 pistas de Tom Dowd (Atlantic), los recursos de 4 pistas de Geoff Emerick (Abbey Road), la pequeña sala del 'Snake Pit' de Motown, la cámara de eco subterránea de Capitol: la aplicación a cada cantante se adjunta, con fuentes, en su ficha de detalle (aplicado a {N} cantantes; el resto se omitió porque no se pudieron asegurar las fuentes).", "lensG_p_fr": "La moitié d'une grande interprétation est le « placement du son » construit par l'ingénieur. La prise de son rapprochée et l'enregistrement à haut niveau de Rudy Van Gelder (Blue Note), le slapback de Sam Phillips (Sun), le 8-pistes de Tom Dowd (Atlantic), les procédés 4-pistes de Geoff Emerick (Abbey Road), la petite pièce du « Snake Pit » de Motown, la chambre d'écho souterraine de Capitol — l'application à chaque chanteur est jointe, avec les sources, dans sa fiche détaillée (appliqué à {N} chanteurs ; les autres ont été omis faute de sources assurées).", "lensG_p_zh": "一场伟大演绎的一半，是工程师构建的'声音的布局'。Rudy Van Gelder（Blue Note）的近距离拾音与高电平录音、Sam Phillips（Sun）的 slapback、Tom Dowd（Atlantic）的八轨、Geoff Emerick（Abbey Road）的四轨手法、Motown 'Snake Pit' 的小房间、Capitol 的地下回声室——每位歌手的对应应用都附有出处，收录在其详情页中（已应用于 {N} 位歌手；其余因无法确保出处而未收录）。", "lensG_p_zht": "一場偉大演繹的一半，是工程師構建的「聲音的佈局」。Rudy Van Gelder（Blue Note）的近距離拾音與高電平錄音、Sam Phillips（Sun）的 slapback、Tom Dowd（Atlantic）的八軌、Geoff Emerick（Abbey Road）的四軌手法、Motown 'Snake Pit' 的小房間、Capitol 的地下回聲室——每位歌手的對應應用都附有出處，收錄在其詳情頁中（已應用於 {N} 位歌手；其餘因無法確保出處而未收錄）。", "lensG_p_pt": "Metade de uma grande interpretação é a 'colocação do som' construída pelo engenheiro. A captação próxima e a gravação em alto nível de Rudy Van Gelder (Blue Note), o slapback de Sam Phillips (Sun), as 8 pistas de Tom Dowd (Atlantic), os recursos de 4 pistas de Geoff Emerick (Abbey Road), a pequena sala do 'Snake Pit' da Motown, a câmara de eco subterrânea da Capitol — a aplicação a cada cantor está anexada, com fontes, na sua ficha de detalhes (aplicado a {N} cantores; os restantes foram omitidos por não se conseguirem garantir as fontes).", "lensG_p_de": "Die Hälfte einer großen Darbietung ist die vom Toningenieur gebaute 'Platzierung des Klangs'. Rudy Van Gelders (Blue Note) enge Mikrofonierung und Aufnahme mit hohem Pegel, Sam Phillips' (Sun) Slapback, Tom Dowds (Atlantic) 8-Spur, Geoff Emericks (Abbey Road) 4-Spur-Verfahren, der kleine Raum von Motowns 'Snake Pit', Capitols unterirdische Echokammer — die Anwendung auf jeden Sänger ist mit Quellen in dessen Detailblatt beigefügt (angewendet auf {N} Sänger; die übrigen wurden weggelassen, weil keine Quellen gesichert werden konnten).", "lensG_p_it": "Metà di una grande interpretazione è il 'posizionamento del suono' costruito dall'ingegnere del suono. La ripresa ravvicinata e la registrazione ad alto livello di Rudy Van Gelder (Blue Note), lo slapback di Sam Phillips (Sun), le 8 piste di Tom Dowd (Atlantic), gli espedienti a 4 piste di Geoff Emerick (Abbey Road), la piccola stanza dello 'Snake Pit' della Motown, la camera d'eco sotterranea della Capitol — l'applicazione a ciascun cantante è allegata, con le fonti, nella sua scheda di dettaglio (applicato a {N} cantanti; gli altri sono stati omessi perché non è stato possibile assicurare le fonti).", "lensG_p_ja": "名唱の半分は、エンジニアが作った「音の置き場所」。Rudy Van Gelder（Blue Note）のクローズマイキングと高レベル録音、Sam Phillips（Sun）のスラップバック、Tom Dowd（Atlantic）の8トラック、Geoff Emerick（Abbey Road）の4トラックの工夫、Motown「Snake Pit」の狭い部屋、Capitol の地下エコーチェンバー——歌手ごとの適用は各歌手カードの詳細に、出典つきで付けています（適用できたのは {N} 名。残りは出典が確保できず付けていません）。", "lensG_src_en": "Tape Op (Emerick interview) / Pro Sound Web (Martin) / RVG Legacy / NEA Jazz Masters and others. Details in the knowledge library, lenses-supplement.", "lensG_src_ko": "Tape Op(Emerick 인터뷰) / Pro Sound Web(Martin) / RVG Legacy / NEA Jazz Masters 등. 자세한 내용은 지식 라이브러리의 lenses-supplement에 있다.", "lensG_src_es": "Tape Op (entrevista a Emerick) / Pro Sound Web (Martin) / RVG Legacy / NEA Jazz Masters y otros. Detalles en la biblioteca de conocimiento, lenses-supplement.", "lensG_src_fr": "Tape Op (entretien avec Emerick) / Pro Sound Web (Martin) / RVG Legacy / NEA Jazz Masters et autres. Détails dans la bibliothèque de connaissances, lenses-supplement.", "lensG_src_zh": "Tape Op（Emerick 访谈）/ Pro Sound Web（Martin）/ RVG Legacy / NEA Jazz Masters 等。详情见知识库 lenses-supplement。", "lensG_src_zht": "Tape Op（Emerick 訪談）/ Pro Sound Web（Martin）/ RVG Legacy / NEA Jazz Masters 等。詳情見知識庫 lenses-supplement。", "lensG_src_pt": "Tape Op (entrevista a Emerick) / Pro Sound Web (Martin) / RVG Legacy / NEA Jazz Masters e outros. Detalhes na biblioteca de conhecimento, lenses-supplement.", "lensG_src_de": "Tape Op (Emerick-Interview) / Pro Sound Web (Martin) / RVG Legacy / NEA Jazz Masters und andere. Details in der Wissensbibliothek, lenses-supplement.", "lensG_src_it": "Tape Op (intervista a Emerick) / Pro Sound Web (Martin) / RVG Legacy / NEA Jazz Masters e altri. Dettagli nella biblioteca di conoscenza, lenses-supplement.", "lensG_src_ja": "Tape Op（Emerick インタビュー）／Pro Sound Web（Martin）／RVG Legacy／NEA Jazz Masters ほか。詳細は知識ライブラリ lenses-supplement。", "lensH_p_en": "Half of a song's 'greatness' is made by the listening conditions of its time. The age of waiting with the family by the radio; the night 73 million people gathered for a live TV broadcast (the Beatles, 9 February 1964); 1979, when the Walkman turned music into a personal possession. Each singer's detail sheet carries how their era listened, with sources. The famous story that 'Elvis was shown only from the waist up' is true of just one appearance — the third (6 January 1957). Correcting folklore like this is also this lens's job.", "lensH_p_ko": "한 곡의 '위대함'의 절반은 그 시대의 청취 환경이 만든다. 가족과 함께 라디오 곁에서 기다리던 시대; 7,300만 명이 TV 생방송에 모인 밤(Beatles, 1964년 2월 9일); 1979년, Walkman이 음악을 개인의 소유물로 바꾼 때. 각 가수의 상세 시트에는 그 시대가 어떻게 들었는지가 출처와 함께 실려 있다. 'Elvis는 허리 위만 비춰졌다'는 유명한 이야기가 사실인 것은 단 한 번의 출연 — 세 번째(1957년 1월 6일) — 뿐이다. 이런 민간 전승을 바로잡는 것도 이 렌즈의 일이다.", "lensH_p_es": "La mitad de la 'grandeza' de una canción la crean las condiciones de escucha de su época. La era de esperar junto a la radio con la familia; la noche en que 73 millones de personas se reunieron ante una emisión televisiva en directo (los Beatles, 9 de febrero de 1964); 1979, cuando el Walkman convirtió la música en una posesión personal. La ficha de detalle de cada cantante recoge cómo escuchaba su época, con fuentes. La famosa historia de que 'a Elvis solo se le mostró de cintura para arriba' es cierta en una sola aparición: la tercera (6 de enero de 1957). Corregir el folclore como este también es tarea de esta lente.", "lensH_p_fr": "La moitié de la « grandeur » d'une chanson est faite par les conditions d'écoute de son époque. L'ère où l'on attendait en famille près de la radio ; la nuit où 73 millions de personnes se sont rassemblées devant une émission de télévision en direct (les Beatles, 9 février 1964) ; 1979, quand le Walkman a fait de la musique une possession personnelle. La fiche détaillée de chaque chanteur indique comment son époque écoutait, avec les sources. La célèbre histoire selon laquelle « Elvis n'était montré qu'à partir de la taille » n'est vraie que pour une seule apparition — la troisième (6 janvier 1957). Corriger ce genre de folklore fait aussi partie du travail de cette lentille.", "lensH_p_zh": "一首歌'伟大'的一半，是由它所处时代的聆听条件造就的。那个全家围在收音机旁等待的年代；7,300 万人聚集在一场电视直播前的夜晚（Beatles，1964 年 2 月 9 日）；1979 年，Walkman 让音乐成为个人所有物的那一年。每位歌手的详情页都附有出处地记录了他们的时代如何聆听。'Elvis 只被拍到腰部以上'这个著名故事只对一次出场属实——第三次（1957 年 1 月 6 日）。纠正这类民间传说也是这个视角的工作。", "lensH_p_zht": "一首歌「偉大」的一半，是由它所處時代的聆聽條件造就的。那個全家圍在收音機旁等待的年代；7,300 萬人聚集在一場電視直播前的夜晚（Beatles，1964 年 2 月 9 日）；1979 年，Walkman 讓音樂成為個人所有物的那一年。每位歌手的詳情頁都附有出處地記錄了他們的時代如何聆聽。「Elvis 只被拍到腰部以上」這個著名故事只對一次出場屬實——第三次（1957 年 1 月 6 日）。糾正這類民間傳說也是這個視角的工作。", "lensH_p_pt": "Metade da 'grandeza' de uma canção é feita pelas condições de escuta da sua época. A era de esperar junto ao rádio com a família; a noite em que 73 milhões de pessoas se reuniram para uma transmissão televisiva ao vivo (os Beatles, 9 de fevereiro de 1964); 1979, quando o Walkman transformou a música numa posse pessoal. A ficha de detalhes de cada cantor regista como a sua época ouvia, com fontes. A famosa história de que 'Elvis só era mostrado da cintura para cima' só é verdade numa única aparição — a terceira (6 de janeiro de 1957). Corrigir folclore como este também é trabalho desta lente.", "lensH_p_de": "Die Hälfte der 'Größe' eines Songs entsteht durch die Hörbedingungen seiner Zeit. Das Zeitalter des Wartens mit der Familie am Radio; die Nacht, in der sich 73 Millionen Menschen zu einer Live-TV-Übertragung versammelten (die Beatles, 9. Februar 1964); 1979, als der Walkman Musik zu persönlichem Besitz machte. Das Detailblatt jedes Sängers trägt, mit Quellen, wie seine Epoche hörte. Die berühmte Geschichte, 'Elvis wurde nur von der Hüfte aufwärts gezeigt', stimmt nur für einen einzigen Auftritt — den dritten (6. Januar 1957). Solche Folklore zu korrigieren ist ebenfalls Aufgabe dieser Linse.", "lensH_p_it": "Metà della 'grandezza' di una canzone è creata dalle condizioni d'ascolto della sua epoca. L'era dell'attesa in famiglia accanto alla radio; la notte in cui 73 milioni di persone si riunirono per una trasmissione televisiva in diretta (i Beatles, 9 febbraio 1964); il 1979, quando il Walkman rese la musica un possesso personale. La scheda di dettaglio di ogni cantante riporta, con le fonti, come ascoltava la sua epoca. La famosa storia che 'Elvis fu mostrato solo dalla vita in su' è vera per una sola apparizione — la terza (6 gennaio 1957). Correggere il folklore come questo è anche compito di questa lente.", "lensH_p_ja": "曲の「凄さ」の半分は、当時の聴き手の条件が作っている。ラジオの前で家族で待つ時代、テレビ生放送に7,300万人が集まった夜（Beatles、1964年2月9日）、Walkman が音楽を個人の持ち物に変えた1979年。各歌手の詳細に、その時代の聴き方を出典つきで付けています。有名な「Elvis は腰から上だけ映された」話は、実は3回目の出演（1957年1月6日）だけの話——俗説の訂正もこのレンズの仕事です。", "lensH_src_en": "TV Academy / Fast Company (45 years of the Walkman) / Sound & Vision and others", "lensH_src_ko": "TV Academy / Fast Company(Walkman 45년) / Sound & Vision 등", "lensH_src_es": "TV Academy / Fast Company (45 años del Walkman) / Sound & Vision y otros", "lensH_src_fr": "TV Academy / Fast Company (45 ans du Walkman) / Sound & Vision et autres", "lensH_src_zh": "TV Academy / Fast Company（Walkman 45 年）/ Sound & Vision 等", "lensH_src_zht": "TV Academy / Fast Company（Walkman 45 年）/ Sound & Vision 等", "lensH_src_pt": "TV Academy / Fast Company (45 anos do Walkman) / Sound & Vision e outros", "lensH_src_de": "TV Academy / Fast Company (45 Jahre Walkman) / Sound & Vision und andere", "lensH_src_it": "TV Academy / Fast Company (45 anni del Walkman) / Sound & Vision e altri", "lensH_src_ja": "TV Academy／Fast Company（Walkman 45年）／Sound & Vision ほか", "recordP_en": "Tim Storms: Guinness-certified 'widest vocal range for a man' (2008). The low end includes subharmonic territory below the audible range, so it is kept in a separate frame from singing ranges. Georgia Brown: G2–G10 (96 semitones = 8 octaves, Guinness 2004). The highest notes are measurement records beyond the upper limit of hearing, shown only with this note.", "recordP_ko": "Tim Storms: 기네스 인증 '남성 중 가장 넓은 음역'(2008). 저음역에는 가청 범위 아래의 서브하모닉 영역이 포함되므로, 노래 음역과는 별도의 틀로 유지한다. Georgia Brown: G2–G10(96반음 = 8옥타브, 기네스 2004). 최고음은 청각 상한을 넘는 측정 기록으로, 이 주석과 함께만 표시한다.", "recordP_es": "Tim Storms: certificado por Guinness como el 'rango vocal más amplio para un hombre' (2008). El extremo grave incluye territorio subarmónico por debajo del rango audible, por lo que se mantiene en un marco separado de los rangos de canto. Georgia Brown: G2–G10 (96 semitonos = 8 octavas, Guinness 2004). Las notas más altas son registros de medición más allá del límite superior de la audición, mostrados solo con esta nota.", "recordP_fr": "Tim Storms : certifié Guinness pour la « plus large tessiture vocale pour un homme » (2008). L'extrémité grave comprend un territoire sous-harmonique en dessous du domaine audible, elle est donc conservée dans un cadre distinct des tessitures chantées. Georgia Brown : G2–G10 (96 demi-tons = 8 octaves, Guinness 2004). Les notes les plus hautes sont des records de mesure au-delà de la limite supérieure de l'audition, affichés uniquement avec cette note.", "recordP_zh": "Tim Storms：经 Guinness 认证的'男性最宽音域'（2008）。其低音端包含可听范围以下的次谐波领域，因此与歌唱音域分开列示。Georgia Brown：G2–G10（96 个半音 = 8 个八度，Guinness 2004）。最高音是超出听觉上限的测量记录，仅附此说明展示。", "recordP_zht": "Tim Storms：經 Guinness 認證的「男性最寬音域」（2008）。其低音端包含可聽範圍以下的次諧波領域，因此與歌唱音域分開列示。Georgia Brown：G2–G10（96 個半音 = 8 個八度，Guinness 2004）。最高音是超出聽覺上限的測量記錄，僅附此說明展示。", "recordP_pt": "Tim Storms: certificado pelo Guinness como a 'maior extensão vocal para um homem' (2008). A extremidade grave inclui território sub-harmónico abaixo do alcance audível, pelo que é mantida num quadro separado das extensões de canto. Georgia Brown: G2–G10 (96 semitons = 8 oitavas, Guinness 2004). As notas mais altas são registos de medição além do limite superior da audição, mostrados apenas com esta nota.", "recordP_de": "Tim Storms: von Guinness zertifizierter 'größter Stimmumfang eines Mannes' (2008). Das tiefe Ende umfasst subharmonisches Gebiet unterhalb des Hörbereichs und wird daher getrennt von Gesangsumfängen geführt. Georgia Brown: G2–G10 (96 Halbtöne = 8 Oktaven, Guinness 2004). Die höchsten Töne sind Messrekorde jenseits der oberen Hörgrenze und werden nur mit diesem Hinweis gezeigt.", "recordP_it": "Tim Storms: certificato dal Guinness come 'estensione vocale più ampia per un uomo' (2008). L'estremo grave include territorio subarmonico al di sotto della gamma udibile, perciò è tenuto in una cornice separata dalle estensioni di canto. Georgia Brown: G2–G10 (96 semitoni = 8 ottave, Guinness 2004). Le note più alte sono record di misurazione oltre il limite superiore dell'udito, mostrati solo con questa nota.", "recordP_ja": "Tim Storms：Guinness 認定「男性で最も広い音域」（2008）。低音側は可聴域以下のサブハーモニック領域を含み、歌の音域とは別枠で扱う。Georgia Brown：G2–G10（96半音＝8オクターブ、Guinness 2004）。最高音は可聴上限を超える測定上の記録で、注記つきでのみ表示する。", "recordSrc_en": "Guinness World Records (vocal-ranges.md §1)", "recordSrc_ko": "Guinness World Records(vocal-ranges.md §1)", "recordSrc_es": "Guinness World Records (vocal-ranges.md §1)", "recordSrc_fr": "Guinness World Records (vocal-ranges.md §1)", "recordSrc_zh": "Guinness World Records（vocal-ranges.md §1）", "recordSrc_zht": "Guinness World Records（vocal-ranges.md §1）", "recordSrc_pt": "Guinness World Records (vocal-ranges.md §1)", "recordSrc_de": "Guinness World Records (vocal-ranges.md §1)", "recordSrc_it": "Guinness World Records (vocal-ranges.md §1)", "recordSrc_ja": "Guinness World Records（vocal-ranges.md §1）"};
const lensTx = (base) => LENS_TX[base + "_" + LANG] || LENS_TX[base + "_en"] || LENS_TX[base + "_ja"] || "";

/* ---- 今日の音楽学 (Today's Musicology) + 曲レコード (Songs) — 2026-12-21 ---- */
const MSTUDY = window.__MUSIC_STUDY__ || [];
const MSTUDY_UI = window.__MUSIC_STUDY_UI__ || {};
const SONGS = window.__SONGS__ || [];
const SONG_BY_ID = {}; SONGS.forEach(x => { SONG_BY_ID[x.id] = x; });
const msUI = k => { const d = MSTUDY_UI[k]; return (d && (d[LANG] || d.en || d.ja)) || k; };
const msTx = o => (o && (o[LANG] || o.en || o.ja)) || "";
function dayIndexSnd() { return Math.floor(Date.now() / 86400000); }
function studyOfSinger(id) { return MSTUDY.find(c => c.singer === id); }
function studyOfJacket(id) { return MSTUDY.find(c => c.jacket === id); }
function songCoverHTML(rec, cls) {
  if (rec.cov === "j") return `<img class="${cls}" src="img/j${rec.j}.jpg" alt="" loading="lazy" onerror="this.remove()">`;
  if (rec.cov === "g") return `<img class="${cls}" src="img/g${rec.id}.jpg" alt="" loading="lazy" onerror="this.remove()">`;
  return "";
}
function renderStudy() {
  const el = document.getElementById("musicStudy");
  if (!el || !MSTUDY.length) return;
  const c = MSTUDY[dayIndexSnd() % MSTUDY.length];
  const rep = SONGS.find(x => x.study === c.id);
  const singer = c.singer ? D.singers.find(s => s.id === c.singer) : null;
  const face = singer && !NOIMG_S.has(singer.id) ? `<button class="ms-face" data-sid="${singer.id}" aria-label="${esc(singer.name)}"><img src="img/s${singer.id}.jpg" alt="" loading="lazy" onerror="this.remove()"></button>`
    : (c.jacket ? `<button class="ms-face" data-jid="${c.jacket}" aria-label="jacket"><img src="img/j${c.jacket}.jpg" alt="" loading="lazy" onerror="this.remove()"></button>` : "");
  el.innerHTML = `<div class="ms-in">
    <div class="ms-head"><span class="ms-k">${esc(msUI("studyH"))}</span><span class="ms-sub">${esc(msUI("studySub"))}</span></div>
    <h3 class="ms-name">${esc(msTx(c.name))}</h3>
    <p class="ms-text">${esc(msTx(c.text))}</p>
    <p class="ms-note">${esc(msTx(c.note))}</p>
    ${rep ? `<div class="ms-rep">${face}<div class="ms-repmeta"><span class="ms-repk">${esc(msUI("studySong"))}</span>
      <button class="ms-song" data-songid="${rep.id}">「${esc(rep.t)}」</button>
      <span class="ms-artist">${esc(singer ? singer.name : (rep.a || ""))} · ${rep.y}</span></div></div>` : ""}
  </div>`;
  el.querySelectorAll("[data-sid]").forEach(b => b.addEventListener("click", () => openSinger(+b.dataset.sid)));
  el.querySelectorAll("[data-jid]").forEach(b => b.addEventListener("click", () => openJacket(+b.dataset.jid)));
  el.querySelectorAll("[data-songid]").forEach(b => b.addEventListener("click", () => openSong(+b.dataset.songid)));
}
/* Jacket wall (2026-12-22, first view): the shared atlas grammar — a wall
   of same-size visual tiles; tap a tile to open the song sheet. Songs
   without a cover (and tiles whose image fails) fall back to a generated
   jacket-style art tile (CSS gradients in a per-song hue), never text. */
function wallHue(id) { return (id * 47) % 360; }
/* PosterSort (shared component, 2026-12-25): user-chosen display order for
   the jacket wall. "pop" = the wall's own trending order below (the stored
   default rule, unchanged). poster-sort.js is deferred, so the mount is
   lazy: first render runs before it loads, DOMContentLoaded re-renders. */
let wallSort = null;
function ensureWallSort() {
  if (wallSort || !window.PosterSort) return wallSort;
  wallSort = PosterSort.mount({
    room: "sound",
    lang: () => LANG,
    options: [
      { id: "pop" },
      { id: "year-desc", key: r => r.y, type: "num", dir: -1 },
      { id: "year-asc", key: r => r.y, type: "num", dir: 1 },
      { id: "title", key: r => r.t, type: "str" },
      { id: "popularity", key: r => r.pc, type: "num", dir: -1 },
      { id: "decade", label: { ja: "年代別", en: "By decade", ko: "연대별", es: "Por década", fr: "Par décennie", zh: "按年代", zht: "按年代", pt: "Por década", de: "Nach Jahrzehnt", it: "Per decennio" }, key: r => Math.floor(r.y / 10) * 10, type: "num", dir: 1 },
      { id: "genre", label: { ja: "ジャンル別", en: "By genre", ko: "장르별", es: "Por género", fr: "Par genre", zh: "按流派", zht: "按流派", pt: "Por gênero", de: "Nach Genre", it: "Per genere" }, key: r => r.cat === "anime" ? "Anime Song" : (r.s != null ? ((D.singers.find(s => s.id === r.s) || {}).genre || "Other") : "Film Score"), type: "str" }
    ],
    onChange: function () { render(); }
  });
  return wallSort;
}
document.addEventListener("DOMContentLoaded", function () { if (ensureWallSort()) render(); });
document.addEventListener("click", function (e) {
  const b = e.target.closest && e.target.closest("[data-jd]");
  if (!b) return;
  jacketDesigner = b.dataset.jd || "";
  render();
});
document.addEventListener("click", function (e) {
  const b = e.target.closest && e.target.closest("[data-sa]");
  if (!b) return;
  songArtist = b.dataset.sa || "";
  render();
});
function renderWall() {
  /* Trending order (2026-12-23): the wall defaults to what's hot now --
     songs sort by their singer's current Spotify monthly listeners
     (the singers' ml field; song 169, whose artist has no singer card,
     carries its own ml), ties by the song's Spotify play count (pc)
     when known, then by original order. */
  const mlOf = {};
  D.singers.forEach(s => { mlOf[s.id] = typeof s.ml === "number" ? s.ml : -1; });
  const keyOf = rec => (typeof rec.ml === "number" ? rec.ml : (rec.s != null && mlOf[rec.s] != null ? mlOf[rec.s] : -1));
  const ordered = SONGS.map((rec, i) => [rec, i]).sort((a, b) =>
    (keyOf(b[0]) - keyOf(a[0])) || ((b[0].pc || -1) - (a[0].pc || -1)) || (a[1] - b[1])).map(p => p[0]);
  const ws = ensureWallSort();
  const list = ws ? ws.sort(ordered) : ordered;
  return `<div class="wall">${list.map(rec => {
    const has = rec.cov === "g" || rec.cov === "j";
    const src = rec.cov === "g" ? `img/g${rec.id}.jpg` : (rec.cov === "j" ? `img/j${rec.j}.jpg` : "");
    const img = has ? `<img src="${src}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('noimg'); this.remove()">` : "";
    return `<button class="wtile${has ? "" : " noimg"}" data-songid="${rec.id}" style="--h:${wallHue(rec.id)}" aria-label="${esc(rec.t)}" title="${esc(rec.t)}">${img}</button>`;
  }).join("")}</div>`;
}
function songCard(rec) {
  const singer = rec.s ? D.singers.find(s => s.id === rec.s) : null;
  const artist = singer ? singer.name : (rec.a || "");
  return `<button class="scard gcard" data-songid="${rec.id}" aria-label="${esc(rec.t)}">
    <span class="ph">${songCoverHTML(rec, "")}<span class="initial">${esc(rec.t.charAt(0))}</span></span>
    <span class="bd"><span class="nm">${esc(rec.t)}</span>
    <span class="yr">${esc(artist)} · ${rec.y}</span>
    <span class="pos">${esc(L(rec, "view"))}</span>
    ${rec.study ? `<span class="chip" style="border-color:var(--copper);color:var(--copper)">${esc(msUI("viewH"))}</span>` : ""}</span></button>`;
}
let songArtist = "";
const SA_LABEL = { ja: "作曲家・アーティスト", en: "Composer / Artist", ko: "작곡가·아티스트", es: "Compositor / Artista", fr: "Compositeur / Artiste", zh: "作曲家／艺术家", zht: "作曲家／藝術家", pt: "Compositor / Artista", de: "Komponist / Künstler", it: "Compositore / Artista" };
function songArtistOf(rec) {
  if (rec.s != null) { const sn = D.singers.find(s => s.id === rec.s); return sn ? sn.name : ""; }
  return (rec.a || "").split(/[（(]/)[0].trim();
}
function songArtistGroups() {
  const counts = {};
  SONGS.forEach(rec => { if (rec.s != null) return; const g = songArtistOf(rec); if (g) counts[g] = (counts[g] || 0) + 1; });
  return Object.keys(counts).filter(g => counts[g] >= 2).sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1));
}
function renderSongs() {
  const saGroups = songArtistGroups();
  const saChips = saGroups.length ? `<div class="jfilter" role="group" aria-label="${esc(SA_LABEL[LANG] || SA_LABEL.en)}" style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px">
    <button class="chip" data-sa="" aria-pressed="${songArtist === ""}">${esc(t("all"))}</button>
    ${saGroups.map(g => `<button class="chip" data-sa="${esc(g)}" aria-pressed="${songArtist === g}">${esc(g)}</button>`).join("")}</div>` : "";
  const list = SONGS.filter(rec => {
    if (songArtist && (rec.s != null || songArtistOf(rec) !== songArtist)) return false;
    if (!query) return true;
    const singer = rec.s ? D.singers.find(s => s.id === rec.s) : null;
    return (rec.t + " " + (singer ? singer.name : (rec.a || "")) + " " + rec.view + " " + (rec.viewEn || "")).toLowerCase().includes(query.toLowerCase());
  });
  const byDec = {};
  list.forEach(rec => { const d = Math.floor(rec.y / 10) * 10 + "s"; (byDec[d] = byDec[d] || []).push(rec); });
  return `<p class="secsub">${SONGS.length} ${esc(t("songsUnit"))}</p>${saChips}` + Object.keys(byDec).sort().map(d =>
    `<h2 class="sec"><span class="no">${d}</span></h2><div class="grid">${byDec[d].map(songCard).join("")}</div>`).join("") || `<p class="empty">—</p>`;
}
/* detail-to-detail back stack (2026-12-22): hopping between sheets
   (song <-> singer <-> jacket) pushes the current sheet; the back
   button next to close pops one step. Closing resets the stack. */
const sheetNav = { cur: null, stack: [], back: false };
function navPush(kind, id) {
  const sheet = $("#sheet");
  if (!sheetNav.back && sheetNav.cur && sheet.classList.contains("on") &&
      (sheetNav.cur.kind !== kind || sheetNav.cur.id !== id)) {
    sheetNav.stack.push({ kind: sheetNav.cur.kind, id: sheetNav.cur.id, scroll: sheet.scrollTop });
  }
  sheetNav.cur = { kind: kind, id: id };
}
function sheetBack() {
  const e = sheetNav.stack.pop();
  if (!e) return;
  sheetNav.back = true;
  if (e.kind === "song") openSong(e.id); else if (e.kind === "singer") openSinger(e.id); else openJacket(e.id);
  sheetNav.back = false;
  $("#sheet").scrollTop = e.scroll || 0;
}
function backBtnHTML() {
  return sheetNav.stack.length ? `<button class="back" id="shBack" aria-label="${esc(t("back"))}">‹ ${esc(t("back"))}</button>` : "";
}
function openSong(id) {
  const rec = SONG_BY_ID[id]; if (!rec) return;
  navPush("song", id);
  const singer = rec.s ? D.singers.find(s => s.id === rec.s) : null;
  const artist = singer ? singer.name : (rec.a || "");
  const study = rec.study ? MSTUDY.find(c => c.id === rec.study) : null;
  const sheet = $("#sheet");
  sheet.innerHTML = `<button class="close" id="shClose" aria-label="close">✕</button>${backBtnHTML()}
   <div class="head"><span>${songCoverHTML(rec, "") || `<span class=initial>${esc(rec.t.charAt(0))}</span>`}</span>
   <div><h3>${esc(rec.t)}</h3><div style="color:var(--paper-dim);font-size:12.5px">${esc(artist)} · ${rec.y}</div>
   ${singer ? `<div style="margin-top:6px"><button class="chip" data-sid="${singer.id}">${esc(singer.name)}</button></div>` : ""}
   ${rec.j ? `<div style="margin-top:6px"><button class="chip" data-jid="${rec.j}">${esc(t("songCover"))}</button></div>` : ""}</div></div>
   <div class="blk"><h4>${esc(t("songCover"))}</h4>${rec.cov === "none" ? `<p>${esc(t("noCover"))}</p>` : `<p>${esc(L(rec, "col"))}</p>`}</div>
   <div class="blk"><h4>① ${esc(t("songView"))}</h4><p>${esc(L(rec, "view"))}</p></div>
   <div class="blk"><h4>② ${esc(t("songBg"))}</h4><p>${esc(L(rec, "bg"))}</p></div>
   <div class="blk"><h4>③ ${esc(t("songFacts"))}</h4><p>${esc(L(rec, "facts"))}</p></div>
   ${rec.arrows && rec.arrows.length ? `<div class="blk"><h4>④ ${esc(t("songArrows"))}</h4><p>${rec.arrows.map(a => esc(L(a, "arrow")) + esc(kp(a))).join("<br>")}</p></div>` : ""}
   ${study ? `<div class="blk"><h4>${esc(msUI("viewH"))}：${esc(msTx(study.name))}</h4><p>${esc(msTx(study.text))}</p><p style="margin-top:6px">${esc(msTx(study.note))}</p></div>` : ""}
   ${window.SoundElements ? SoundElements.songDetailHTML(rec.id, rec.s) : ""}`;
  sheet.classList.add("on"); $("#overlay").classList.add("on");
  $("#shClose").addEventListener("click", closeSheet);
  const shBk = $("#shBack"); if (shBk) shBk.addEventListener("click", sheetBack);
  sheet.querySelectorAll("[data-sid]").forEach(b => b.addEventListener("click", () => openSinger(+b.dataset.sid)));
  sheet.querySelectorAll("[data-jid]").forEach(b => b.addEventListener("click", () => openJacket(+b.dataset.jid)));
}
const VIEWS = { wall: renderWall, river: renderRiver, singers: renderSingers, songs: renderSongs, lineage: renderLineage, ranges: renderRanges, jackets: renderJackets, lenses: renderLenses };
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
    `<span class="stat" data-go="singers" role="button" tabindex="0"><b>${D.singers.length}</b> ${esc(t("singersUnit"))}</span><span class="stat" data-go="jackets" role="button" tabindex="0"><b>${D.jackets.length}</b> ${esc(t("jacketsUnit"))}</span>` +
    `<span class="stat" data-go="lineage" role="button" tabindex="0"><b>${D.lineage.length}</b> ${esc(t("arrowsUnit"))}</span><span class="stat" data-go="ranges" role="button" tabindex="0"><b>${Object.keys(D.ranges).length}</b> ${esc(t("rangesUnit"))}</span>`;
  $("#tabs").innerHTML = Object.keys(VIEWS).map(k =>
    `<button class="tab" role="tab" data-tab="${k}" aria-selected="${k === curTab}">${esc(t("t_" + k))}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { curTab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); }));
  $("#main").innerHTML = `<section class="view on">${VIEWS[curTab]()}</section>`;
  if (curTab === "wall") {
    const ws2 = ensureWallSort();
    if (ws2) {
      const bar = document.createElement("div");
      bar.className = "psort-bar";
      bar.appendChild(ws2.el);
      const sec = document.querySelector("#main .view");
      if (sec) sec.insertBefore(bar, sec.firstChild);
    }
  }
  renderStudy();
  bindMain();
  if (curTab === "jackets") newQuiz();
}
function bindMain() {
  document.querySelectorAll("[data-sid]").forEach(b => b.addEventListener("click", () => openSinger(+b.dataset.sid)));
  document.querySelectorAll("[data-jid]").forEach(b => b.addEventListener("click", () => openJacket(+b.dataset.jid)));
  document.querySelectorAll("[data-songid]").forEach(b => b.addEventListener("click", () => openSong(+b.dataset.songid)));
  document.querySelectorAll("[data-rname]").forEach(b => b.addEventListener("click", () => showRange(b.dataset.rname)));
  const lc = $("#linClear"); if (lc) lc.addEventListener("click", () => { linFilter = ""; render(); });
  document.querySelectorAll(".lin .arr").forEach(el => el.addEventListener("click", () => {}));
}
function showRange(name) {
  const r = D.ranges[name]; if (!r) return;
  const sid = NAME2ID[name];
  $("#rangeDetail").innerHTML = `<div class="blk" style="margin:0 0 14px"><h4>${esc(name)} — ${esc(t("voice"))}</h4>
    <div class="rdetail-head">${sid && !NOIMG_S.has(sid) ? `<img src="img/s${sid}.jpg" alt="" onerror="this.remove()">` : ""}<p style="margin:0">${esc(L(r, "range"))}（${r.semitones} ${esc(t("semitones"))} ≒ ${(r.semitones / 12).toFixed(2)} ${esc(t("octaves"))}）</p></div>${keyboardHTML(r)}
    <p class="src">${esc(t("source"))}: ${esc(L(r, "source"))}</p></div>`;
  $("#rangeDetail").scrollIntoView({ behavior: "smooth", block: "center" });
}
function openSinger(id) {
  const s = D.singers.find(x => x.id === id); if (!s) return;
  navPush("singer", id);
  const r = D.ranges[s.name];
  const dec = decadeOf(s);
  const arrows = D.lineage.filter(l => l.arrow.includes(s.name));
  const sheet = $("#sheet");
  sheet.innerHTML = `<button class="close" id="shClose" aria-label="close">✕</button>${backBtnHTML()}
   <div class="head"><span>${NOIMG_S.has(s.id) ? `<span class=initial>${esc(s.name.charAt(0))}</span>` : `<img src="img/s${s.id}.jpg" alt="" onerror="this.outerHTML='<span class=initial>${esc(s.name.charAt(0))}</span>'">`}</span>
   <div><h3>${esc(s.name)}</h3><div style="color:var(--paper-dim);font-size:12.5px">${esc(L(s, "years"))} · ${esc(L(s, "country"))} · ${esc(L(s, "genre"))} / ${esc(L(s, "era"))}</div>
   <div style="color:var(--copper2);margin-top:6px">♪ ${esc(L(s, "song"))}</div></div></div>
   <div class="blk"><h4>① ${esc(t("history"))}</h4><p>${esc(L(s, "position"))}</p></div>
   <div class="blk"><h4>② ${esc(t("voice"))}</h4>${r ? `<p>${esc(L(r, "range"))}（${r.semitones} ${esc(t("semitones"))}）</p>${keyboardHTML(r)}<p class="src">${esc(t("source"))}: ${esc(L(r, "source"))}</p>` : `<p>${esc(t("noRange"))}</p>`}</div>
   <div class="blk"><h4>③ ${esc(t("recv"))} / ${esc(t("gave"))}</h4><p>${esc(t("recv"))}: ${esc(L(s, "recv") || "—")}<br>${esc(t("gave"))}: ${esc(L(s, "gave") || "—")}</p>
   ${arrows.length ? `<p class="src">${arrows.map(a => esc(L(a, "arrow")) + esc(kp(a))).join("<br>")}</p>` : ""}</div>
   <div class="blk"><h4>④ ${esc(t("listen"))}</h4><p>「${esc(L(s, "song"))}」</p></div>
   ${eraPick(ENG, ENG_EN, ENG_X, s.name) ? `<div class="blk"><h4>${esc(t("engLens"))}</h4><p>${esc(eraPick(ENG, ENG_EN, ENG_X, s.name))}</p></div>` : ""}
   ${(() => { const st = studyOfSinger(s.id); return st ? `<div class="blk"><h4>${esc(msUI("viewH"))}：${esc(msTx(st.name))}</h4><p>${esc(msTx(st.text))}</p><p style="margin-top:6px">${esc(msTx(st.note))}</p></div>` : ""; })()}
   ${s.view ? `<div class="blk"><h4>${esc(msUI("viewH"))}</h4><p>${esc(L(s, "view"))}</p></div>` : ""}
   ${(() => { const ss = SONGS.filter(x => x.s === s.id); return ss.length ? `<div class="blk"><h4>${esc(t("repSongs"))}</h4><p>${ss.map(x => `<button class="chip" data-songlink="${x.id}">「${esc(x.t)}」 (${x.y})</button>`).join(" ")}</p></div>` : ""; })()}
   <div class="blk"><h4>${esc(t("eraLens"))}</h4><p>${esc(eraPick(ERA_LISTEN, ERA_LISTEN_EN, ERA_LISTEN_X, dec) || "")}</p></div>
   ${window.SoundElements ? SoundElements.singerDetailHTML(s.id) : ""}`;
  sheet.classList.add("on"); $("#overlay").classList.add("on");
  $("#shClose").addEventListener("click", closeSheet);
  const shBk = $("#shBack"); if (shBk) shBk.addEventListener("click", sheetBack);
  sheet.querySelectorAll("[data-songlink]").forEach(b => b.addEventListener("click", () => openSong(+b.dataset.songlink)));
}
function openJacket(id) {
  const j = D.jackets.find(x => x.id === id); if (!j) return;
  navPush("jacket", id);
  const sheet = $("#sheet");
  sheet.innerHTML = `<button class="close" id="shClose" aria-label="close">✕</button>${backBtnHTML()}
   <div class="head"><span><img src="img/j${j.id}.jpg" alt="" onerror="this.outerHTML='<span class=initial>${esc(j.album.charAt(0))}</span>'"></span>
   <div><h3>${esc(j.album)}</h3><div style="color:var(--paper-dim);font-size:12.5px">${esc(j.artist)} · ${esc(L(j, "year"))}</div></div></div>
   <div class="blk"><h4>${esc(t("designer"))}</h4><p>${esc(L(j, "designer"))}</p></div>
   <div class="blk"><h4>${esc(t("reading"))}</h4><p>${esc(L(j, "reading"))}</p></div>
   <div class="blk"><h4>${esc(t("story"))}</h4><p>${esc(L(j, "story")) || "—"}</p></div>
   <div class="blk"><h4>${esc(t("countrydiff"))}</h4><p>${esc(L(j, "countrydiff")) || "—"}</p></div>
   ${(() => { const st = studyOfJacket(j.id); return st ? `<div class="blk"><h4>${esc(msUI("viewH"))}：${esc(msTx(st.name))}</h4><p>${esc(msTx(st.text))}</p><p style="margin-top:6px">${esc(msTx(st.note))}</p></div>` : ""; })()}`;
  sheet.classList.add("on"); $("#overlay").classList.add("on");
  $("#shClose").addEventListener("click", closeSheet);
  const shBk = $("#shBack"); if (shBk) shBk.addEventListener("click", sheetBack);
}
function closeSheet() { $("#sheet").classList.remove("on"); $("#overlay").classList.remove("on"); sheetNav.cur = null; sheetNav.stack = []; }
$("#overlay").addEventListener("click", closeSheet);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
$("#q").addEventListener("input", e => { query = e.target.value.trim(); if (curTab !== "river" && curTab !== "singers" && curTab !== "songs") curTab = "songs"; render(); });
function applyStatic(lang) {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n"), entry = I18N[key]; if (!entry) return;
    if (el.__slOrig === undefined) el.__slOrig = el.textContent;
    el.textContent = entry[lang] || (lang === "ja" || lang === "en" ? el.__slOrig : entry.en || entry.ja);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const entry = I18N[el.getAttribute("data-i18n-ph")]; if (!entry) return;
    if (el.__slPh === undefined) el.__slPh = el.getAttribute("placeholder") || "";
    el.setAttribute("placeholder", entry[lang] || el.__slPh);
  });
}
window.__STUDIO_APPLY_LANG__ = function (lang) { LANG = lang; document.title = t("title"); __loadLang(lang, function () { render(); applyStatic(lang); if (wallSort) wallSort.refresh(); }); };
/* Language-overlay data loading (2026-12-22 lighten): data-core.js /
   songs-core.js carry Japanese + language-neutral fields only. The other
   9 languages live in data-<lang>.js / songs-<lang>.js overlays, fetched
   on first use of that language and merged in place; L() fallbacks are
   unchanged, so a failed overlay degrades to the previous behaviour. */
var __ovlLoaded = { ja: true };
function __deepMerge(t, o) {
  for (const k in o) {
    const ov = o[k];
    if (Array.isArray(ov) && Array.isArray(t[k])) {
      ov.forEach((el, i) => { if (el && typeof el === "object" && t[k][i]) __deepMerge(t[k][i], el); });
    } else if (ov && typeof ov === "object" && t[k] && typeof t[k] === "object") {
      __deepMerge(t[k], ov);
    } else t[k] = ov;
  }
}
function __mergeOvl() {
  const o = window.__SOUND_DATA_OVL__;
  if (o) {
    const byId = (arr, m) => { if (!m) return; const ix = {}; arr.forEach(r => ix[r.id] = r); for (const id in m) if (ix[id]) __deepMerge(ix[id], m[id]); };
    byId(D.singers, o.singers); byId(D.jackets, o.jackets); byId(D.lineage, o.lineage);
    if (o.ranges) for (const k in o.ranges) if (D.ranges[k]) __deepMerge(D.ranges[k], o.ranges[k]);
    window.__SOUND_DATA_OVL__ = null;
  }
  const so = window.__SONGS_OVL__;
  if (so) {
    const ix = {}; SONGS.forEach(r => ix[r.id] = r);
    for (const id in so) if (ix[id]) __deepMerge(ix[id], so[id]);
    window.__SONGS_OVL__ = null;
  }
}
function __loadLang(lang, cb) {
  if (!lang || lang === "ja" || __ovlLoaded[lang]) { if (cb) cb(); return; }
  let n = 2;
  const done = () => { if (--n === 0) { __mergeOvl(); __ovlLoaded[lang] = true; if (cb) cb(); } };
  ["data-" + lang + ".js", "songs-" + lang + ".js"].forEach(src => {
    const sc = document.createElement("script");
    sc.src = src; sc.onload = done; sc.onerror = done;
    document.head.appendChild(sc);
  });
}
__loadLang(LANG, function () { render(); });
