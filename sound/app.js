"use strict";
const D = window.SOUND_DATA;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const I18N = {
  sig: { ja: "声は、受け継がれる楽器である。", en: "The voice is an instrument that is handed down.", ko: "목소리는 이어받는 악기이다.", es: "La voz es un instrumento que se hereda.", fr: "La voix est un instrument qui se transmet.", zh: "声音，是一件被传承的乐器。", zht: "聲音，是一件被傳承的樂器。", pt: "A voz é um instrumento que se transmite.", de: "Die Stimme ist ein Instrument, das weitergegeben wird.", it: "La voce è uno strumento che si tramanda." },
  sub: { ja: "世界的に有名な歌手を、歴史と系譜で辿る図鑑。誰の声を受けて、誰へ渡したか——その線の上に、一人ひとりが立っている。", en: "An atlas of the world's great singers, traced through history and lineage — whose voice each received, and to whom they passed it on.", ko: "세계적인 가수들을 역사와 계보로 따라가는 도감.", es: "Un atlas de grandes cantantes trazados por la historia y el linaje.", fr: "Un atlas des grands chanteurs, retracés par l'histoire et la lignée.", zh: "一部通过历史与谱系追溯世界著名歌手的图鉴。", zht: "一部透過歷史與譜系追溯世界著名歌手的圖鑑。", pt: "Um atlas de grandes cantores traçados pela história e pela linhagem.", de: "Ein Atlas großer Sänger, verfolgt durch Geschichte und Abstammung.", it: "Un atlante di grandi cantanti, tracciati attraverso storia e discendenza." },
  search: { ja: "歌手・曲・ジャンルで探す", en: "Search singers, songs, genres", ko: "가수·곡·장르로 검색", es: "Buscar cantantes, canciones, géneros", fr: "Rechercher chanteurs, chansons, genres", zh: "搜索歌手、歌曲、流派", zht: "搜尋歌手、歌曲、流派", pt: "Pesquisar cantores, músicas, gêneros", de: "Sänger, Songs, Genres suchen", it: "Cerca cantanti, brani, generi" },
  foot: { ja: "数字（売上・音域・記録）は出典のあるものだけを載せています。音域は測り方で変わるため、半音数と測り方を併記します。伝説として広まる未確認の数値は載せていません。ジャケット画像は Cover Art Archive（各レーベルの実物カバー）、歌手の写真は Wikipedia／Wikimedia Commons の実物で、出所は制作記録に全件記録しています。", en: "Only sourced figures are shown. Vocal ranges are given in semitones with their measurement method; unverified legend values are excluded. Jacket images are real covers via Cover Art Archive; portraits are from Wikipedia / Wikimedia Commons, with all sources recorded.", ko: "출처가 있는 수치만 게재합니다. 음역은 반음 수와 측정법을 함께 표기합니다.", es: "Solo se muestran cifras con fuente. Los rangos vocales se dan en semitonos con su método de medición.", fr: "Seuls les chiffres sourcés sont affichés. Les tessitures sont données en demi-tons avec leur méthode de mesure.", zh: "仅刊载有出处的数字。音域以半音数并记测量方法。", zht: "僅刊載有出處的數字。音域以半音數並記測量方法。", pt: "Apenas números com fonte são exibidos. Extensões vocais em semitons, com o método de medição.", de: "Nur belegte Zahlen werden gezeigt. Stimmumfänge in Halbtönen mit Messmethode.", it: "Sono mostrati solo numeri con fonte. Estensioni vocali in semitoni, con il metodo di misura." },
  t_river: { ja: "時代の川", en: "River of Eras", ko: "시대의 강", es: "Río de épocas", fr: "Fleuve des époques", zh: "时代之河", zht: "時代之河", pt: "Rio das eras", de: "Fluss der Epochen", it: "Fiume delle epoche" },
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
const L = (o, f) => { if (!o) return ""; return LANG === "ja" ? (o[f] || "") : (o[f + "En"] || o[f] || ""); };
const kp = o => LANG === "ja" ? "（" + L(o, "kind") + "）" : " (" + L(o, "kind") + ")";

/* ---- era air (時代の空気) ---- */
const ERA_AIR_EN = {"1900s": "Records belonged to the gramophone age. Songs spread through theatres and sheet music; a recording was still a rare event.", "1910s": "1917: the first jazz recording. Records begin to become 'music you can buy'.", "1920s": "Radio broadcasting begins, and electrical recording (1925) gives birth to the whispering croon. The entrance to an age when a voice could travel far.", "1930s": "The golden age of radio. In the Depression, the radio set sat at the centre of the home. Jukeboxes placed songs all over town.", "1940s": "War and records. V-Discs carried songs to the front, and the age of the returning soldier began.", "1950s": "Television, the 45 rpm single and the transistor radio. Rock and roll became 'music you could hear where your parents were not'.", "1960s": "The LP era. On 9 February 1964, an estimated 73 million people watched the Beatles on Ed Sullivan — an age when a whole nation heard the same voice on the same night.", "1970s": "FM radio and hi-fi. The album became a work of art, and the stadium became the largest place a voice could reach.", "1980s": "MTV launches in 1981 and songs become something you 'see'. The Walkman (1979) had already turned music into a personal possession.", "1990s": "The CD's peak years. Music programmes on TV and rentals were the doorway to discovery.", "2000s": "The iPod and downloads. '1,000 songs in your pocket.' Albums began to come apart into single tracks.", "2010s": "Streaming and social media. Play counts became the charts, and discovery became the algorithm's job.", "2020s": "An age when short videos revive old songs. A track from 1985 returns to No. 1 worldwide through a drama series and social media."};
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
function faceImg(name, cls) {
  const id = NAME2ID[name];
  const initCls = cls === "face" ? "faceinit" : "rfaceinit";
  if (!id) return `<span class="${initCls}">${esc(name.charAt(0))}</span>`;
  return `<span style="position:relative;display:inline-flex;flex:none"><span class="${initCls}">${esc(name.charAt(0))}</span><img class="${cls}" style="position:absolute;inset:0" src="img/s${id}.jpg" alt="" loading="lazy" onerror="this.remove()"></span>`;
}
function decadeOf(s) {
  const m = (s.era || "").match(/\d{4}s/) || (s.years || "").match(/(\d{4})/);
  if (!m) return "—";
  const y = m[0].length === 5 ? +m[0].slice(0, 4) : Math.floor(+m[1] / 10) * 10;
  return y + "s";
}
let curTab = "river", query = "", linFilter = "";

function singerCard(s) {
  return `<button class="scard" data-sid="${s.id}" aria-label="${esc(s.name)}">
    <span class="ph"><img src="img/s${s.id}.jpg" alt="" loading="lazy" onerror="this.remove()">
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
    return `<div class="decade-hero"><button class="leadph" data-sid="${lead.id}" aria-label="${esc(lead.name)}"><img src="img/s${lead.id}.jpg" alt="" loading="lazy" onerror="this.remove()"></button>
    <div class="dmeta"><span class="yr">${d}</span><span class="air">${esc((LANG === "ja" ? ERA_AIR : ERA_AIR_EN)[d] || "")}</span>
    <span class="era-faces">${list.slice(0, 8).map(x => `<button data-sid="${x.id}" aria-label="${esc(x.name)}" title="${esc(x.name)}"><img src="img/s${x.id}.jpg" alt="" loading="lazy" onerror="this.remove()"></button>`).join("")}</span></div></div>
    <div class="riverline"><div class="grid">${list.map(singerCard).join("")}</div></div>`; }).join("") || `<p class="empty">—</p>`;
}
function renderSingers() {
  const genres = [...new Set(D.singers.map(s => s.genre))];
  return genres.map(g => { const first = D.singers.find(s => s.genre === g);
    return `<h2 class="sec">${first ? `<img class="secface" src="img/s${first.id}.jpg" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="no">${esc(L(first, "genre") || g).toUpperCase()}</span></h2>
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
function renderJackets() {
  const withImg = D.jackets;
  return `<div class="quiz" id="quiz"></div><div style="height:14px"></div>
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

const LENS_TX = {"lensAF_h_en": "Fans / Makers / Critics / Era background / Numbers / Outside views", "lensAF_h_ja": "ファン／作り手／批評／時代背景／数字／外からの見方", "lensAF_p_en": "The existing six lenses live inside the singer cards' own items: Place in History (critics, era background), The Voice Itself (numbers, makers), Arrows of Influence (lineage), Start Here (a fan's doorway). Open a card and everything is there.", "lensAF_p_ja": "既存の6レンズは歌手カードの項目そのものに宿しています：歴史の位置（批評・時代背景）、声の正体（数字・作り手）、影響の矢印（系譜）、まずこれを聴け（ファンの入口）。カードを開くと全てが揃います。", "lensAF_src_en": "Design document §6", "lensAF_src_ja": "設計書 §6", "lensG_p_en": "Half of a great performance is the 'placement of sound' built by the engineer. Rudy Van Gelder's (Blue Note) close miking and high-level recording, Sam Phillips' (Sun) slapback, Tom Dowd's (Atlantic) 8-track, Geoff Emerick's (Abbey Road) 4-track devices, the small room of Motown's 'Snake Pit', Capitol's underground echo chamber — each singer's application is attached, with sources, in their detail sheet (applied to {N} singers; the rest were left off because sources could not be secured).", "lensG_p_ja": "名唱の半分は、エンジニアが作った「音の置き場所」。Rudy Van Gelder（Blue Note）のクローズマイキングと高レベル録音、Sam Phillips（Sun）のスラップバック、Tom Dowd（Atlantic）の8トラック、Geoff Emerick（Abbey Road）の4トラックの工夫、Motown「Snake Pit」の狭い部屋、Capitol の地下エコーチェンバー——歌手ごとの適用は各歌手カードの詳細に、出典つきで付けています（適用できたのは {N} 名。残りは出典が確保できず付けていません）。", "lensG_src_en": "Tape Op (Emerick interview) / Pro Sound Web (Martin) / RVG Legacy / NEA Jazz Masters and others. Details in the knowledge library, lenses-supplement.", "lensG_src_ja": "Tape Op（Emerick インタビュー）／Pro Sound Web（Martin）／RVG Legacy／NEA Jazz Masters ほか。詳細は知識ライブラリ lenses-supplement。", "lensH_p_en": "Half of a song's 'greatness' is made by the listening conditions of its time. The age of waiting with the family by the radio; the night 73 million people gathered for a live TV broadcast (the Beatles, 9 February 1964); 1979, when the Walkman turned music into a personal possession. Each singer's detail sheet carries how their era listened, with sources. The famous story that 'Elvis was shown only from the waist up' is true of just one appearance — the third (6 January 1957). Correcting folklore like this is also this lens's job.", "lensH_p_ja": "曲の「凄さ」の半分は、当時の聴き手の条件が作っている。ラジオの前で家族で待つ時代、テレビ生放送に7,300万人が集まった夜（Beatles、1964年2月9日）、Walkman が音楽を個人の持ち物に変えた1979年。各歌手の詳細に、その時代の聴き方を出典つきで付けています。有名な「Elvis は腰から上だけ映された」話は、実は3回目の出演（1957年1月6日）だけの話——俗説の訂正もこのレンズの仕事です。", "lensH_src_en": "TV Academy / Fast Company (45 years of the Walkman) / Sound & Vision and others", "lensH_src_ja": "TV Academy／Fast Company（Walkman 45年）／Sound & Vision ほか", "recordP_en": "Tim Storms: Guinness-certified 'widest vocal range for a man' (2008). The low end includes subharmonic territory below the audible range, so it is kept in a separate frame from singing ranges. Georgia Brown: G2–G10 (96 semitones = 8 octaves, Guinness 2004). The highest notes are measurement records beyond the upper limit of hearing, shown only with this note.", "recordP_ja": "Tim Storms：Guinness 認定「男性で最も広い音域」（2008）。低音側は可聴域以下のサブハーモニック領域を含み、歌の音域とは別枠で扱う。Georgia Brown：G2–G10（96半音＝8オクターブ、Guinness 2004）。最高音は可聴上限を超える測定上の記録で、注記つきでのみ表示する。", "recordSrc_en": "Guinness World Records (vocal-ranges.md §1)", "recordSrc_ja": "Guinness World Records（vocal-ranges.md §1）"};
const lensTx = (base) => LANG === "ja" ? LENS_TX[base + "_ja"] : LENS_TX[base + "_en"];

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
  const face = singer ? `<button class="ms-face" data-sid="${singer.id}" aria-label="${esc(singer.name)}"><img src="img/s${singer.id}.jpg" alt="" loading="lazy" onerror="this.remove()"></button>`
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
function renderSongs() {
  const list = SONGS.filter(rec => {
    if (!query) return true;
    const singer = rec.s ? D.singers.find(s => s.id === rec.s) : null;
    return (rec.t + " " + (singer ? singer.name : (rec.a || "")) + " " + rec.view + " " + (rec.viewEn || "")).toLowerCase().includes(query.toLowerCase());
  });
  const byDec = {};
  list.forEach(rec => { const d = Math.floor(rec.y / 10) * 10 + "s"; (byDec[d] = byDec[d] || []).push(rec); });
  return `<p class="secsub">${SONGS.length} ${esc(t("songsUnit"))}</p>` + Object.keys(byDec).sort().map(d =>
    `<h2 class="sec"><span class="no">${d}</span></h2><div class="grid">${byDec[d].map(songCard).join("")}</div>`).join("") || `<p class="empty">—</p>`;
}
function openSong(id) {
  const rec = SONG_BY_ID[id]; if (!rec) return;
  const singer = rec.s ? D.singers.find(s => s.id === rec.s) : null;
  const artist = singer ? singer.name : (rec.a || "");
  const study = rec.study ? MSTUDY.find(c => c.id === rec.study) : null;
  const sheet = $("#sheet");
  sheet.innerHTML = `<button class="close" id="shClose" aria-label="close">✕</button>
   <div class="head"><span>${songCoverHTML(rec, "") || `<span class=initial>${esc(rec.t.charAt(0))}</span>`}</span>
   <div><h3>${esc(rec.t)}</h3><div style="color:var(--paper-dim);font-size:12.5px">${esc(artist)} · ${rec.y}</div>
   ${singer ? `<div style="margin-top:6px"><button class="chip" data-sid="${singer.id}">${esc(singer.name)}</button></div>` : ""}
   ${rec.j ? `<div style="margin-top:6px"><button class="chip" data-jid="${rec.j}">${esc(t("songCover"))}</button></div>` : ""}</div></div>
   <div class="blk"><h4>${esc(t("songCover"))}</h4>${rec.cov === "none" ? `<p>${esc(t("noCover"))}</p>` : `<p>${esc(L(rec, "col"))}</p>`}</div>
   <div class="blk"><h4>① ${esc(t("songView"))}</h4><p>${esc(L(rec, "view"))}</p></div>
   <div class="blk"><h4>② ${esc(t("songBg"))}</h4><p>${esc(L(rec, "bg"))}</p></div>
   <div class="blk"><h4>③ ${esc(t("songFacts"))}</h4><p>${esc(L(rec, "facts"))}</p></div>
   ${rec.arrows && rec.arrows.length ? `<div class="blk"><h4>④ ${esc(t("songArrows"))}</h4><p>${rec.arrows.map(a => esc(L(a, "arrow")) + esc(kp(a))).join("<br>")}</p></div>` : ""}
   ${study ? `<div class="blk"><h4>${esc(msUI("viewH"))}：${esc(msTx(study.name))}</h4><p>${esc(msTx(study.text))}</p><p style="margin-top:6px">${esc(msTx(study.note))}</p></div>` : ""}`;
  sheet.classList.add("on"); $("#overlay").classList.add("on");
  $("#shClose").addEventListener("click", closeSheet);
  sheet.querySelectorAll("[data-sid]").forEach(b => b.addEventListener("click", () => openSinger(+b.dataset.sid)));
  sheet.querySelectorAll("[data-jid]").forEach(b => b.addEventListener("click", () => openJacket(+b.dataset.jid)));
}
const VIEWS = { river: renderRiver, singers: renderSingers, songs: renderSongs, lineage: renderLineage, ranges: renderRanges, jackets: renderJackets, lenses: renderLenses };
function render() {
  $("#stats").innerHTML =
    `<span class="stat"><b>${D.singers.length}</b> ${esc(t("singersUnit"))}</span><span class="stat"><b>${D.jackets.length}</b> ${esc(t("jacketsUnit"))}</span>` +
    `<span class="stat"><b>${D.lineage.length}</b> ${esc(t("arrowsUnit"))}</span><span class="stat"><b>${Object.keys(D.ranges).length}</b> ${esc(t("rangesUnit"))}</span>`;
  $("#tabs").innerHTML = Object.keys(VIEWS).map(k =>
    `<button class="tab" role="tab" data-tab="${k}" aria-selected="${k === curTab}">${esc(t("t_" + k))}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { curTab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); }));
  $("#main").innerHTML = `<section class="view on">${VIEWS[curTab]()}</section>`;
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
    <div class="rdetail-head">${sid ? `<img src="img/s${sid}.jpg" alt="" onerror="this.remove()">` : ""}<p style="margin:0">${esc(L(r, "range"))}（${r.semitones} ${esc(t("semitones"))} ≒ ${(r.semitones / 12).toFixed(2)} ${esc(t("octaves"))}）</p></div>${keyboardHTML(r)}
    <p class="src">${esc(t("source"))}: ${esc(L(r, "source"))}</p></div>`;
  $("#rangeDetail").scrollIntoView({ behavior: "smooth", block: "center" });
}
function openSinger(id) {
  const s = D.singers.find(x => x.id === id); if (!s) return;
  const r = D.ranges[s.name];
  const dec = decadeOf(s);
  const arrows = D.lineage.filter(l => l.arrow.includes(s.name));
  const sheet = $("#sheet");
  sheet.innerHTML = `<button class="close" id="shClose" aria-label="close">✕</button>
   <div class="head"><span><img src="img/s${s.id}.jpg" alt="" onerror="this.outerHTML='<span class=initial>${esc(s.name.charAt(0))}</span>'"></span>
   <div><h3>${esc(s.name)}</h3><div style="color:var(--paper-dim);font-size:12.5px">${esc(L(s, "years"))} · ${esc(L(s, "country"))} · ${esc(L(s, "genre"))} / ${esc(L(s, "era"))}</div>
   <div style="color:var(--copper2);margin-top:6px">♪ ${esc(L(s, "song"))}</div></div></div>
   <div class="blk"><h4>① ${esc(t("history"))}</h4><p>${esc(L(s, "position"))}</p></div>
   <div class="blk"><h4>② ${esc(t("voice"))}</h4>${r ? `<p>${esc(L(r, "range"))}（${r.semitones} ${esc(t("semitones"))}）</p>${keyboardHTML(r)}<p class="src">${esc(t("source"))}: ${esc(L(r, "source"))}</p>` : `<p>${esc(t("noRange"))}</p>`}</div>
   <div class="blk"><h4>③ ${esc(t("recv"))} / ${esc(t("gave"))}</h4><p>${esc(t("recv"))}: ${esc(L(s, "recv") || "—")}<br>${esc(t("gave"))}: ${esc(L(s, "gave") || "—")}</p>
   ${arrows.length ? `<p class="src">${arrows.map(a => esc(L(a, "arrow")) + esc(kp(a))).join("<br>")}</p>` : ""}</div>
   <div class="blk"><h4>④ ${esc(t("listen"))}</h4><p>「${esc(L(s, "song"))}」</p></div>
   ${(LANG === "ja" ? ENG : ENG_EN)[s.name] ? `<div class="blk"><h4>${esc(t("engLens"))}</h4><p>${esc((LANG === "ja" ? ENG : ENG_EN)[s.name])}</p></div>` : ""}
   ${(() => { const st = studyOfSinger(s.id); return st ? `<div class="blk"><h4>${esc(msUI("viewH"))}：${esc(msTx(st.name))}</h4><p>${esc(msTx(st.text))}</p><p style="margin-top:6px">${esc(msTx(st.note))}</p></div>` : ""; })()}
   ${(() => { const ss = SONGS.filter(x => x.s === s.id); return ss.length ? `<div class="blk"><h4>${esc(t("repSongs"))}</h4><p>${ss.map(x => `<button class="chip" data-songlink="${x.id}">「${esc(x.t)}」 (${x.y})</button>`).join(" ")}</p></div>` : ""; })()}
   <div class="blk"><h4>${esc(t("eraLens"))}</h4><p>${esc((LANG === "ja" ? ERA_LISTEN : ERA_LISTEN_EN)[dec] || "")}</p></div>`;
  sheet.classList.add("on"); $("#overlay").classList.add("on");
  $("#shClose").addEventListener("click", closeSheet);
  sheet.querySelectorAll("[data-songlink]").forEach(b => b.addEventListener("click", () => openSong(+b.dataset.songlink)));
}
function openJacket(id) {
  const j = D.jackets.find(x => x.id === id); if (!j) return;
  const sheet = $("#sheet");
  sheet.innerHTML = `<button class="close" id="shClose" aria-label="close">✕</button>
   <div class="head"><span><img src="img/j${j.id}.jpg" alt="" onerror="this.outerHTML='<span class=initial>${esc(j.album.charAt(0))}</span>'"></span>
   <div><h3>${esc(j.album)}</h3><div style="color:var(--paper-dim);font-size:12.5px">${esc(j.artist)} · ${esc(L(j, "year"))}</div></div></div>
   <div class="blk"><h4>${esc(t("designer"))}</h4><p>${esc(L(j, "designer"))}</p></div>
   <div class="blk"><h4>${esc(t("reading"))}</h4><p>${esc(L(j, "reading"))}</p></div>
   <div class="blk"><h4>${esc(t("story"))}</h4><p>${esc(L(j, "story")) || "—"}</p></div>
   <div class="blk"><h4>${esc(t("countrydiff"))}</h4><p>${esc(L(j, "countrydiff")) || "—"}</p></div>
   ${(() => { const st = studyOfJacket(j.id); return st ? `<div class="blk"><h4>${esc(msUI("viewH"))}：${esc(msTx(st.name))}</h4><p>${esc(msTx(st.text))}</p><p style="margin-top:6px">${esc(msTx(st.note))}</p></div>` : ""; })()}`;
  sheet.classList.add("on"); $("#overlay").classList.add("on");
  $("#shClose").addEventListener("click", closeSheet);
}
function closeSheet() { $("#sheet").classList.remove("on"); $("#overlay").classList.remove("on"); }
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
window.__STUDIO_APPLY_LANG__ = function (lang) { LANG = lang; render(); applyStatic(lang); };
render();
