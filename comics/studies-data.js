/* studies-data.js — COMICS「漫画学の基礎」概念データ (2026-12-26, name-discipline-audit)
 * 漫画学の基礎概念を、この部屋の4視点（漫画学／表現技法／出版・産業史／文化・受容）に
 * 接続する形で置く。works は data-core の作品 i（実測で確認済み）。
 * 出典：日本マンガ学会（2001設立）／学術誌『マンガ研究』／スコット・マクラウド
 * 『マンガの読み方』(Understanding Comics, 1993)／夏目房之介『マンガはなぜ面白いのか』。
 * 本文は ja/en。他言語は remainder-burndown 管理（翻訳経路へ接続）。 */
window.COMICS_STUDIES = {
  title: { ja: "漫画学の基礎", en: "Foundations of Manga Studies" },
  lead: {
    ja: "この部屋の土台——漫画を「表現・産業・社会」から読む学問の、8つの入口。",
    en: "The ground this room stands on — eight doors into the study of manga as expression, industry and society."
  },
  exLabel: { ja: "この部屋の例", en: "In this room" },
  items: [
    {
      id: "what",
      term: { ja: "漫画学とは", en: "What manga studies is" },
      body: {
        ja: "漫画を「面白いかどうか」だけでなく、表現の仕組み・出版の産業・読む社会の側から研究する学問。2001年に日本マンガ学会が設立され、学術誌『マンガ研究』を持つ。文学・美術史・社会学・メディア研究が交わる学際分野で、この部屋の4つの視点（漫画学／表現技法／出版・産業史／文化・受容）は、その主な領域に対応している。",
        en: "The academic study of manga not only as entertainment, but as a system of expression, a publishing industry and a reading society. The Japanese Society for Studies in Cartoons and Comics was founded in 2001 and publishes the journal Manga Studies. An interdisciplinary field where literature, art history, sociology and media studies meet — this room's four viewpoints (Manga Studies / Craft / Industry / Culture) map onto its main areas."
      },
      works: []
    },
    {
      id: "panels",
      term: { ja: "コマと時間", en: "Panels and time" },
      body: {
        ja: "漫画はコマの連なりで時間を運ぶ。読み手はコマとコマの間（間白）に起きたことを頭の中で補ってつなぐ——スコット・マクラウドが『マンガの読み方』で「補完（closure）」と呼んだ働き。コマ割りの大きさと形が、時間の速さと重さを決める。",
        en: "Manga carries time through sequences of panels. Readers mentally supply what happened in the gutter between panels — what Scott McCloud, in Understanding Comics (1993), called “closure”. The size and shape of panels set the speed and the weight of time."
      },
      works: [154, 24]
    },
    {
      id: "balloon",
      term: { ja: "フキダシと描き文字", en: "Balloons and drawn lettering" },
      body: {
        ja: "セリフを包むフキダシの形は声の質を描き分け、手描きの描き文字（オノマトペ）は音を絵として見せる。夏目房之介は、こうした記号の体系こそ漫画の文法だと論じた。日本語の豊富な擬音語・擬態語が、その語彙を広げている。",
        en: "The shape of a speech balloon draws the quality of a voice, and hand-drawn lettering (onomatopoeia) shows sound as picture. Natsume Fusanosuke argued that this system of signs is manga's very grammar — and Japanese's rich stock of sound and mimetic words widens its vocabulary."
      },
      works: [11]
    },
    {
      id: "eye",
      term: { ja: "視線誘導と見開き", en: "Guiding the eye; the spread" },
      body: {
        ja: "日本の漫画は右から左、上から下へ視線が流れる前提で組まれ、ページをめくる直前の「引き」と見開きの「決め」が演出の山場になる。週刊連載の引きの強さは、この紙の構造と一体で発達した。",
        en: "Japanese manga is composed for an eye that flows right to left, top to bottom; the tease just before a page turn and the payoff of a two-page spread are its staged climaxes — a craft that grew together with weekly serialization."
      },
      works: [16]
    },
    {
      id: "character",
      term: { ja: "キャラクターの記号", en: "The character as sign" },
      body: {
        ja: "漫画のキャラクターは少ない線で「誰であるか」を即座に伝える記号として設計される。手塚治虫のスターシステム（同じ描かれた俳優が別作品で別の役を演じる）や、作品を越えて流通するキャラクターの広がりは、キャラクターが物語から独立して生きる文化を示している。",
        en: "Manga characters are designed as signs: a few lines that say instantly who this is. Tezuka Osamu's “star system” — the same drawn actor playing different roles across works — and the way characters circulate beyond their stories show a culture in which characters live independently of any single narrative."
      },
      works: [80]
    },
    {
      id: "line",
      term: { ja: "描線とトーン", en: "Line and tone" },
      body: {
        ja: "ペンとインクの描線、網点のスクリーントーン、ベタと集中線——漫画の画面は印刷技術と結びついた素材の工夫でできている。デジタル制作が主流になっても、この素材感の文法は受け継がれている。（「表現技法の視点」に接続）",
        en: "Pen-and-ink line, screentone dots, solid blacks and focus lines — the manga page is built from devices tied to print technology. Even as production turns digital, that material grammar is inherited. (Connects to this room's Craft viewpoint.)"
      },
      works: [24]
    },
    {
      id: "publishing",
      term: { ja: "出版システム", en: "The publishing system" },
      body: {
        ja: "週刊誌のアンケート至上主義、担当編集者制度、単行本化とメディアミックス——日本の漫画は雑誌を核とする出版システムの中で育った。発行部数と連載の打ち切りが直結する仕組みが、物語の速度と引きの形を決めてきた。（「出版・産業史の視点」に接続）",
        en: "Reader-survey supremacy in weekly magazines, the editor system, collected volumes and media mixes — Japanese manga grew inside a magazine-centred publishing system. A structure in which circulation and cancellation are directly linked shaped the speed of stories and the art of the cliffhanger. (Connects to this room's Industry viewpoint.)"
      },
      works: [210, 14]
    },
    {
      id: "reception",
      term: { ja: "受容とファン文化", en: "Reception and fan culture" },
      body: {
        ja: "同人誌と二次創作、ファンによる翻訳、縦スクロールで読むウェブトゥーンの世界展開——漫画は読者に受け取られ、作り替えられながら広がっていく。受容の研究は、作品だけでなく読む側の文化を対象にする。（「文化・受容の視点」に接続）",
        en: "Dōjinshi and derivative works, fan translation, and the global spread of vertical-scroll webtoons — manga travels by being received and remade. Reception studies take the culture of readers, not only the works, as their object. (Connects to this room's Culture viewpoint.)"
      },
      works: [214, 767]
    }
  ]
};
