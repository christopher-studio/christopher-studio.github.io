/* studies-data.js — COMICS「漫画学の基礎」概念データ (2026-12-26, name-discipline-audit)
 * 漫画学の基礎概念を、この部屋の4視点（漫画学／表現技法／出版・産業史／文化・受容）に
 * 接続する形で置く。works は data-core の作品 i（実測で確認済み）。
 * 出典：日本マンガ学会（2001設立）／学術誌『マンガ研究』／スコット・マクラウド
 * 『マンガの読み方』(Understanding Comics, 1993)／夏目房之介『マンガはなぜ面白いのか』。
 * 本文は全10言語（ja/en/ko/es/fr/zh/zht/pt/de/it）。2026-12-29 U10 i18n 修正で他8言語を追加。 */
window.COMICS_STUDIES = {
  title: { ja: "漫画学の基礎", en: "Foundations of Manga Studies", ko: "만화 연구의 기초", es: "Fundamentos de los estudios del manga", fr: "Fondements des études sur le manga", zh: "漫画学基础", zht: "漫畫學基礎", pt: "Fundamentos dos estudos de mangá", de: "Grundlagen der Manga-Forschung", it: "Fondamenti degli studi sul manga" },
  lead: {
    ja: "この部屋の土台——漫画を「表現・産業・社会」から読む学問の、8つの入口。",
    en: "The ground this room stands on — eight doors into the study of manga as expression, industry and society.",
    ko: "이 방이 서 있는 토대 — 표현, 산업, 사회의 측면에서 만화를 읽는 학문으로 들어가는 여덟 개의 문.",
    es: "El suelo sobre el que se sostiene esta sala: ocho puertas al estudio del manga como expresión, industria y sociedad.",
    fr: "Le sol sur lequel repose cette salle — huit portes vers l'étude du manga comme expression, industrie et société.",
    zh: "这间房所立足的根基——从表现、产业与社会三个角度解读漫画的学问的八扇门。",
    zht: "這間房所立足的根基——從表現、產業與社會三個角度解讀漫畫的學問的八扇門。",
    pt: "O chão sobre o qual esta sala se apoia — oito portas para o estudo do mangá como expressão, indústria e sociedade.",
    de: "Der Boden, auf dem dieser Raum steht — acht Türen in die Erforschung von Manga als Ausdruck, Industrie und Gesellschaft.",
    it: "Il terreno su cui poggia questa stanza — otto porte allo studio del manga come espressione, industria e società."
  },
  exLabel: { ja: "この部屋の例", en: "In this room", ko: "이 방의 예", es: "En esta sala", fr: "Dans cette salle", zh: "本房间的例子", zht: "本房間的例子", pt: "Nesta sala", de: "In diesem Raum", it: "In questa stanza" },
  items: [
    {
      id: "what",
      term: { ja: "漫画学とは", en: "What manga studies is", ko: "만화 연구란 무엇인가", es: "Qué son los estudios del manga", fr: "Ce que sont les études sur le manga", zh: "什么是漫画学", zht: "什麼是漫畫學", pt: "O que são os estudos de mangá", de: "Was Manga-Forschung ist", it: "Che cosa sono gli studi sul manga" },
      body: {
        ja: "漫画を「面白いかどうか」だけでなく、表現の仕組み・出版の産業・読む社会の側から研究する学問。2001年に日本マンガ学会が設立され、学術誌『マンガ研究』を持つ。文学・美術史・社会学・メディア研究が交わる学際分野で、この部屋の4つの視点（漫画学／表現技法／出版・産業史／文化・受容）は、その主な領域に対応している。",
        en: "The academic study of manga not only as entertainment, but as a system of expression, a publishing industry and a reading society. The Japanese Society for Studies in Cartoons and Comics was founded in 2001 and publishes the journal Manga Studies. An interdisciplinary field where literature, art history, sociology and media studies meet — this room's four viewpoints (Manga Studies / Craft / Industry / Culture) map onto its main areas.",
        ko: "만화를 단순한 오락이 아니라 표현의 체계, 출판 산업, 그리고 읽는 사회의 측면에서 연구하는 학문. 2001년에 일본만화학회(日本マンガ学会)가 설립되었고 학술지 『만화 연구(マンガ研究)』를 발행한다. 문학, 미술사, 사회학, 미디어 연구가 만나는 학제적 분야로, 이 방의 네 가지 시점(만화 연구 / 표현 기법 / 출판·산업사 / 문화·수용)은 그 주요 영역에 대응한다.",
        es: "El estudio académico del manga no solo como entretenimiento, sino como sistema de expresión, industria editorial y sociedad lectora. La Sociedad Japonesa de Estudios de Caricaturas y Cómics se fundó en 2001 y publica la revista Manga Studies. Es un campo interdisciplinario donde se encuentran la literatura, la historia del arte, la sociología y los estudios de medios; los cuatro puntos de vista de esta sala (Estudios del manga / Técnica / Industria / Cultura) corresponden a sus áreas principales.",
        fr: "L'étude académique du manga, non seulement comme divertissement, mais comme système d'expression, industrie éditoriale et société de lecteurs. La Société japonaise pour les études de la bande dessinée et du manga a été fondée en 2001 et publie la revue Manga Studies. Un champ interdisciplinaire où se rencontrent la littérature, l'histoire de l'art, la sociologie et les études des médias — les quatre points de vue de cette salle (Études sur le manga / Technique / Industrie / Culture) correspondent à ses principaux domaines.",
        zh: "从学术上研究漫画,不仅把它看作娱乐,还看作一种表现体系、一个出版产业和一个阅读社会。日本漫画学会成立于2001年,并出版学术期刊《漫画研究》。这是一个文学、美术史、社会学与媒介研究交汇的跨学科领域——本房间的四个视角(漫画学/表现技法/出版·产业史/文化·接受)正对应其主要领域。",
        zht: "從學術上研究漫畫,不僅把它看作娛樂,還看作一種表現體系、一個出版產業和一個閱讀社會。日本漫畫學會成立於2001年,並出版學術期刊《漫畫研究》。這是一個文學、美術史、社會學與媒介研究交匯的跨學科領域——本房間的四個視角(漫畫學/表現技法/出版·產業史/文化·接受)正對應其主要領域。",
        pt: "O estudo acadêmico do mangá não apenas como entretenimento, mas como sistema de expressão, indústria editorial e sociedade de leitores. A Sociedade Japonesa de Estudos de Cartuns e Quadrinhos foi fundada em 2001 e publica a revista Manga Studies. É um campo interdisciplinar onde se encontram a literatura, a história da arte, a sociologia e os estudos de mídia — os quatro pontos de vista desta sala (Estudos de mangá / Técnica / Indústria / Cultura) correspondem às suas principais áreas.",
        de: "Die wissenschaftliche Erforschung von Manga nicht nur als Unterhaltung, sondern als Ausdruckssystem, Verlagsindustrie und lesende Gesellschaft. Die Japanische Gesellschaft für Comic- und Manga-Studien wurde 2001 gegründet und gibt die Zeitschrift Manga Studies heraus. Ein interdisziplinäres Feld, in dem Literatur, Kunstgeschichte, Soziologie und Medienwissenschaft zusammentreffen — die vier Blickwinkel dieses Raums (Manga-Forschung / Handwerk / Industrie / Kultur) entsprechen seinen Hauptgebieten.",
        it: "Lo studio accademico del manga non solo come intrattenimento, ma come sistema di espressione, industria editoriale e società di lettori. La Società giapponese per gli studi sui fumetti è stata fondata nel 2001 e pubblica la rivista Manga Studies. Un campo interdisciplinare in cui si incontrano letteratura, storia dell'arte, sociologia e studi sui media — i quattro punti di vista di questa stanza (Studi sul manga / Tecnica / Industria / Cultura) corrispondono alle sue aree principali."
      },
      works: []
    },
    {
      id: "panels",
      term: { ja: "コマと時間", en: "Panels and time", ko: "칸과 시간", es: "Viñetas y tiempo", fr: "Cases et temps", zh: "分格与时间", zht: "分格與時間", pt: "Quadros e tempo", de: "Panels und Zeit", it: "Vignette e tempo" },
      body: {
        ja: "漫画はコマの連なりで時間を運ぶ。読み手はコマとコマの間（間白）に起きたことを頭の中で補ってつなぐ——スコット・マクラウドが『マンガの読み方』で「補完（closure）」と呼んだ働き。コマ割りの大きさと形が、時間の速さと重さを決める。",
        en: "Manga carries time through sequences of panels. Readers mentally supply what happened in the gutter between panels — what Scott McCloud, in Understanding Comics (1993), called “closure”. The size and shape of panels set the speed and the weight of time.",
        ko: "만화는 칸의 연속으로 시간을 나른다. 독자는 칸과 칸 사이의 빈틈에서 일어난 일을 머릿속으로 보충해 이어 붙인다 — 스콧 맥클라우드가 『Understanding Comics』(1993)에서 'closure(완결)'라고 부른 작용이다. 칸의 크기와 모양이 시간의 속도와 무게를 정한다.",
        es: "El manga transporta el tiempo mediante secuencias de viñetas. El lector completa mentalmente lo que ocurrió en el espacio entre viñetas — lo que Scott McCloud, en Understanding Comics (1993), llamó «closure» (cierre). El tamaño y la forma de las viñetas fijan la velocidad y el peso del tiempo.",
        fr: "Le manga fait passer le temps par des suites de cases. Le lecteur complète mentalement ce qui s'est passé dans l'espace entre les cases — ce que Scott McCloud, dans Understanding Comics (1993), a appelé la « closure » (l'ellipse complétée). La taille et la forme des cases règlent la vitesse et le poids du temps.",
        zh: "漫画通过一格接一格的画面来运载时间。读者会在脑海中补全画格之间(格间)发生的事情——这正是斯科特·麦克劳德在《理解漫画》(1993)中称为“闭合(closure)”的作用。画格的大小与形状决定了时间的速度与分量。",
        zht: "漫畫通過一格接一格的畫面來運載時間。讀者會在腦海中補全畫格之間(格間)發生的事情——這正是斯科特·麥克勞德在《理解漫畫》(1993)中稱為「閉合(closure)」的作用。畫格的大小與形狀決定了時間的速度與分量。",
        pt: "O mangá carrega o tempo por meio de sequências de quadros. O leitor completa mentalmente o que aconteceu no espaço entre os quadros — o que Scott McCloud, em Understanding Comics (1993), chamou de “closure” (fechamento). O tamanho e a forma dos quadros definem a velocidade e o peso do tempo.",
        de: "Manga transportiert Zeit durch Abfolgen von Panels. Die Leser ergänzen im Kopf, was im Zwischenraum zwischen den Panels geschehen ist — das, was Scott McCloud in Understanding Comics (1993) „Closure“ nannte. Größe und Form der Panels bestimmen die Geschwindigkeit und das Gewicht der Zeit.",
        it: "Il manga trasporta il tempo attraverso sequenze di vignette. Il lettore completa mentalmente ciò che è accaduto nello spazio tra una vignetta e l'altra — ciò che Scott McCloud, in Understanding Comics (1993), ha chiamato “closure” (chiusura). Le dimensioni e la forma delle vignette stabiliscono la velocità e il peso del tempo."
      },
      works: [154, 24]
    },
    {
      id: "balloon",
      term: { ja: "フキダシと描き文字", en: "Balloons and drawn lettering", ko: "말풍선과 그려진 문자", es: "Bocadillos y letras dibujadas", fr: "Bulles et lettrage dessiné", zh: "对话框与手绘字", zht: "對話框與手繪字", pt: "Balões e letras desenhadas", de: "Sprechblasen und gezeichnete Schrift", it: "Nuvolette e lettering disegnato" },
      body: {
        ja: "セリフを包むフキダシの形は声の質を描き分け、手描きの描き文字（オノマトペ）は音を絵として見せる。夏目房之介は、こうした記号の体系こそ漫画の文法だと論じた。日本語の豊富な擬音語・擬態語が、その語彙を広げている。",
        en: "The shape of a speech balloon draws the quality of a voice, and hand-drawn lettering (onomatopoeia) shows sound as picture. Natsume Fusanosuke argued that this system of signs is manga's very grammar — and Japanese's rich stock of sound and mimetic words widens its vocabulary.",
        ko: "대사를 감싸는 말풍선의 모양은 목소리의 질을 그려 내고, 손으로 그린 문자(의성어·의태어)는 소리를 그림으로 보여 준다. 나쓰메 후사노스케는 이러한 기호의 체계야말로 만화의 문법이라고 논했다 — 그리고 일본어의 풍부한 의성어·의태어가 그 어휘를 넓혀 준다.",
        es: "La forma del bocadillo dibuja la cualidad de una voz, y las letras dibujadas a mano (onomatopeyas) muestran el sonido como imagen. Natsume Fusanosuke sostuvo que este sistema de signos es la gramática misma del manga, y el rico repertorio japonés de palabras sonoras y miméticas amplía su vocabulario.",
        fr: "La forme d'une bulle dessine la qualité d'une voix, et le lettrage dessiné à la main (onomatopées) montre le son comme une image. Natsume Fusanosuke a soutenu que ce système de signes est la grammaire même du manga — et le riche stock japonais de mots sonores et mimétiques en élargit le vocabulaire.",
        zh: "包裹台词的对话框形状描绘出声音的质感,手绘的描字(拟声词)把声音呈现为画面。夏目房之介认为,这套符号体系正是漫画的语法——而日语丰富的拟声词与拟态词拓宽了它的词汇。",
        zht: "包裹台詞的對話框形狀描繪出聲音的質感,手繪的描字(擬聲詞)把聲音呈現為畫面。夏目房之介認為,這套符號體系正是漫畫的文法——而日語豐富的擬聲詞與擬態詞拓寬了它的詞彙。",
        pt: "A forma do balão de fala desenha a qualidade de uma voz, e as letras desenhadas à mão (onomatopeias) mostram o som como imagem. Natsume Fusanosuke argumentou que esse sistema de signos é a própria gramática do mangá — e o rico repertório japonês de palavras sonoras e miméticas amplia seu vocabulário.",
        de: "Die Form einer Sprechblase zeichnet die Qualität einer Stimme, und handgezeichnete Schrift (Onomatopoetika) zeigt Klang als Bild. Natsume Fusanosuke vertrat die Ansicht, dass dieses Zeichensystem die eigentliche Grammatik des Manga ist — und der reiche Bestand des Japanischen an Laut- und Klangworten erweitert sein Vokabular.",
        it: "La forma di una nuvoletta disegna la qualità di una voce, e le lettere disegnate a mano (onomatopee) mostrano il suono come immagine. Natsume Fusanosuke sostenne che questo sistema di segni è la grammatica stessa del manga — e il ricco repertorio giapponese di parole sonore e mimetiche ne amplia il vocabolario."
      },
      works: [11]
    },
    {
      id: "eye",
      term: { ja: "視線誘導と見開き", en: "Guiding the eye; the spread", ko: "시선 유도와 펼침면", es: "Guiar la mirada; la doble página", fr: "Guider le regard ; la double page", zh: "视线引导与跨页", zht: "視線引導與跨頁", pt: "Guiar o olhar; a página dupla", de: "Blickführung; die Doppelseite", it: "Guidare lo sguardo; la doppia pagina" },
      body: {
        ja: "日本の漫画は右から左、上から下へ視線が流れる前提で組まれ、ページをめくる直前の「引き」と見開きの「決め」が演出の山場になる。週刊連載の引きの強さは、この紙の構造と一体で発達した。",
        en: "Japanese manga is composed for an eye that flows right to left, top to bottom; the tease just before a page turn and the payoff of a two-page spread are its staged climaxes — a craft that grew together with weekly serialization.",
        ko: "일본 만화는 오른쪽에서 왼쪽으로, 위에서 아래로 흐르는 시선을 전제로 구성되며, 페이지를 넘기기 직전의 '끌림'과 펼침면의 '결정타'가 연출의 정점이 된다 — 주간 연재와 함께 자라난 기법이다.",
        es: "El manga japonés se compone para una mirada que fluye de derecha a izquierda y de arriba abajo; la expectativa justo antes de pasar la página y el golpe de efecto de la doble página son sus clímax escénicos — un oficio que creció junto con la serialización semanal.",
        fr: "Le manga japonais est composé pour un regard qui coule de droite à gauche et de haut en bas ; le suspense juste avant de tourner la page et l'effet de la double page en sont les sommets mis en scène — un art qui a grandi avec la sérialisation hebdomadaire.",
        zh: "日本漫画是按照视线从右向左、从上向下流动的前提来构图的;翻页前一刻的“悬念”与跨页的“高潮一击”是其演出的顶点——这是与周刊连载共同成长起来的技艺。",
        zht: "日本漫畫是按照視線從右向左、從上向下流動的前提來構圖的;翻頁前一刻的「懸念」與跨頁的「高潮一擊」是其演出的頂點——這是與週刊連載共同成長起來的技藝。",
        pt: "O mangá japonês é composto para um olhar que flui da direita para a esquerda, de cima para baixo; a provocação logo antes da virada de página e o impacto da página dupla são seus clímax encenados — um ofício que cresceu junto com a serialização semanal.",
        de: "Japanischer Manga ist für einen Blick komponiert, der von rechts nach links und von oben nach unten fließt; der Anreiz kurz vor dem Umblättern und die Wirkung der Doppelseite sind seine inszenierten Höhepunkte — ein Handwerk, das zusammen mit der wöchentlichen Fortsetzung gewachsen ist.",
        it: "Il manga giapponese è composto per uno sguardo che scorre da destra a sinistra e dall'alto in basso; l'attesa subito prima di voltare pagina e l'effetto della doppia pagina sono i suoi culmini scenici — un mestiere cresciuto insieme alla serializzazione settimanale."
      },
      works: [16]
    },
    {
      id: "character",
      term: { ja: "キャラクターの記号", en: "The character as sign", ko: "기호로서의 캐릭터", es: "El personaje como signo", fr: "Le personnage comme signe", zh: "作为符号的角色", zht: "作為符號的角色", pt: "O personagem como signo", de: "Die Figur als Zeichen", it: "Il personaggio come segno" },
      body: {
        ja: "漫画のキャラクターは少ない線で「誰であるか」を即座に伝える記号として設計される。手塚治虫のスターシステム（同じ描かれた俳優が別作品で別の役を演じる）や、作品を越えて流通するキャラクターの広がりは、キャラクターが物語から独立して生きる文化を示している。",
        en: "Manga characters are designed as signs: a few lines that say instantly who this is. Tezuka Osamu's “star system” — the same drawn actor playing different roles across works — and the way characters circulate beyond their stories show a culture in which characters live independently of any single narrative.",
        ko: "만화 캐릭터는 몇 개의 선으로 '누구인지'를 즉시 전달하는 기호로 설계된다. 데즈카 오사무의 '스타 시스템'(같은 그려진 배우가 다른 작품에서 다른 역을 연기하는 방식)과, 캐릭터가 작품을 넘어 유통되는 모습은 캐릭터가 하나의 이야기에서 독립해 살아가는 문화를 보여 준다.",
        es: "Los personajes del manga se diseñan como signos: unas pocas líneas que dicen al instante quién es. El «star system» de Tezuka Osamu — el mismo actor dibujado interpretando papeles distintos en obras diferentes — y la manera en que los personajes circulan más allá de sus historias muestran una cultura en la que los personajes viven con independencia de cualquier relato concreto.",
        fr: "Les personnages de manga sont conçus comme des signes : quelques traits qui disent aussitôt qui c'est. Le « star system » de Tezuka Osamu — le même acteur dessiné jouant des rôles différents d'une œuvre à l'autre — et la façon dont les personnages circulent au-delà de leurs histoires montrent une culture où les personnages vivent indépendamment de tout récit particulier.",
        zh: "漫画角色被设计成符号:用寥寥几条线立刻传达“这是谁”。手塚治虫的“明星系统”(同一个被画出的演员在不同作品中扮演不同角色),以及角色超越作品本身流通的现象,都显示出一种角色独立于单一故事而存活的文化。",
        zht: "漫畫角色被設計成符號:用寥寥幾條線立刻傳達「這是誰」。手塚治虫的「明星系統」(同一個被畫出的演員在不同作品中扮演不同角色),以及角色超越作品本身流通的現象,都顯示出一種角色獨立於單一故事而存活的文化。",
        pt: "Os personagens de mangá são desenhados como signos: algumas linhas que dizem instantaneamente quem é. O “star system” de Tezuka Osamu — o mesmo ator desenhado interpretando papéis diferentes em obras distintas — e o modo como os personagens circulam além de suas histórias mostram uma cultura em que os personagens vivem independentemente de qualquer narrativa específica.",
        de: "Manga-Figuren sind als Zeichen entworfen: wenige Linien, die sofort sagen, wer das ist. Tezuka Osamus „Star-System“ — derselbe gezeichnete Schauspieler in verschiedenen Rollen über mehrere Werke hinweg — und die Art, wie Figuren über ihre Geschichten hinaus zirkulieren, zeigen eine Kultur, in der Figuren unabhängig von jeder einzelnen Erzählung leben.",
        it: "I personaggi dei manga sono progettati come segni: poche linee che dicono all'istante chi è. Lo “star system” di Tezuka Osamu — lo stesso attore disegnato che interpreta ruoli diversi in opere diverse — e il modo in cui i personaggi circolano oltre le loro storie mostrano una cultura in cui i personaggi vivono indipendentemente da qualsiasi singola narrazione."
      },
      works: [80]
    },
    {
      id: "line",
      term: { ja: "描線とトーン", en: "Line and tone", ko: "선과 톤", es: "Línea y tono", fr: "Trait et trame", zh: "线条与网点", zht: "線條與網點", pt: "Traço e tom", de: "Linie und Ton", it: "Linea e tono" },
      body: {
        ja: "ペンとインクの描線、網点のスクリーントーン、ベタと集中線——漫画の画面は印刷技術と結びついた素材の工夫でできている。デジタル制作が主流になっても、この素材感の文法は受け継がれている。（「表現技法の視点」に接続）",
        en: "Pen-and-ink line, screentone dots, solid blacks and focus lines — the manga page is built from devices tied to print technology. Even as production turns digital, that material grammar is inherited. (Connects to this room's Craft viewpoint.)",
        ko: "펜과 잉크의 선, 스크린톤의 망점, 베타(검은 칠)와 집중선 — 만화 페이지는 인쇄 기술과 결부된 소재의 장치로 이루어져 있다. 제작이 디지털로 전환되어도 그 소재의 문법은 이어진다. (이 방의 '표현 기법' 시점에 연결된다.)",
        es: "Línea de pluma y tinta, puntos de trama, negros sólidos y líneas de enfoque: la página de manga se construye con recursos ligados a la tecnología de impresión. Aunque la producción se vuelva digital, esa gramática material se hereda. (Conecta con el punto de vista de la Técnica de esta sala.)",
        fr: "Trait de plume et d'encre, points de trame, noirs pleins et lignes de concentration — la page de manga est faite de procédés liés à la technologie d'impression. Même quand la production devient numérique, cette grammaire matérielle se transmet. (Relié au point de vue Technique de cette salle.)",
        zh: "钢笔与墨水的线条、网点纸的网点、涂黑与集中线——漫画页面由与印刷技术相连的素材手法构成。即使制作转向数字化,这种素材的语法也被继承下来。(与本房间的“表现技法”视角相连接。)",
        zht: "鋼筆與墨水的線條、網點紙的網點、塗黑與集中線——漫畫頁面由與印刷技術相連的素材手法構成。即使製作轉向數位化,這種素材的文法也被繼承下來。(與本房間的「表現技法」視角相連接。)",
        pt: "Traço de pena e tinta, pontos de retícula, pretos sólidos e linhas de foco — a página de mangá é construída com recursos ligados à tecnologia de impressão. Mesmo com a produção se tornando digital, essa gramática material é herdada. (Conecta-se ao ponto de vista da Técnica desta sala.)",
        de: "Feder- und Tintenlinie, Rasterfolienpunkte, Vollschwarz und Fokuslinien — die Mangaseite ist aus Mitteln gebaut, die mit der Drucktechnik verbunden sind. Auch wenn die Produktion digital wird, wird diese materielle Grammatik weitervererbt. (Verbindet sich mit dem Blickwinkel Handwerk dieses Raums.)",
        it: "Linea a penna e inchiostro, punti di retino, neri pieni e linee di concentrazione — la pagina del manga è costruita con espedienti legati alla tecnologia di stampa. Anche con la produzione ormai digitale, quella grammatica materiale viene ereditata. (Si collega al punto di vista della Tecnica di questa stanza.)"
      },
      works: [24]
    },
    {
      id: "publishing",
      term: { ja: "出版システム", en: "The publishing system", ko: "출판 시스템", es: "El sistema editorial", fr: "Le système éditorial", zh: "出版系统", zht: "出版系統", pt: "O sistema editorial", de: "Das Verlagssystem", it: "Il sistema editoriale" },
      body: {
        ja: "週刊誌のアンケート至上主義、担当編集者制度、単行本化とメディアミックス——日本の漫画は雑誌を核とする出版システムの中で育った。発行部数と連載の打ち切りが直結する仕組みが、物語の速度と引きの形を決めてきた。（「出版・産業史の視点」に接続）",
        en: "Reader-survey supremacy in weekly magazines, the editor system, collected volumes and media mixes — Japanese manga grew inside a magazine-centred publishing system. A structure in which circulation and cancellation are directly linked shaped the speed of stories and the art of the cliffhanger. (Connects to this room's Industry viewpoint.)",
        ko: "주간지의 독자 앙케트 지상주의, 담당 편집자 제도, 단행본화와 미디어 믹스 — 일본 만화는 잡지를 핵으로 하는 출판 시스템 안에서 자랐다. 발행 부수와 연재 중단이 직결되는 구조가 이야기의 속도와 '끌림'의 형태를 결정해 왔다. (이 방의 '출판·산업사' 시점에 연결된다.)",
        es: "La supremacía de las encuestas de lectores en las revistas semanales, el sistema de editores responsables, los volúmenes recopilatorios y los media mix: el manga japonés creció dentro de un sistema editorial centrado en las revistas. Una estructura en la que la tirada y la cancelación están directamente ligadas moldeó la velocidad de las historias y el arte del cliffhanger. (Conecta con el punto de vista de la Industria de esta sala.)",
        fr: "La suprématie des enquêtes auprès des lecteurs dans les magazines hebdomadaires, le système de l'éditeur responsable, les volumes reliés et les media mix — le manga japonais a grandi dans un système éditorial centré sur les magazines. Une structure où tirage et arrêt de la série sont directement liés a façonné la vitesse des récits et l'art du cliffhanger. (Relié au point de vue Industrie de cette salle.)",
        zh: "周刊杂志的读者问卷至上主义、责任编辑制度、单行本化与媒体组合——日本漫画是在以杂志为核心的出版系统中成长起来的。发行量与连载腰斩直接挂钩的结构,决定了故事的速度与“悬念收尾”的形态。(与本房间的“出版·产业史”视角相连接。)",
        zht: "週刊雜誌的讀者問卷至上主義、責任編輯制度、單行本化與媒體組合——日本漫畫是在以雜誌為核心的出版系統中成長起來的。發行量與連載腰斬直接掛鉤的結構,決定了故事的速度與「懸念收尾」的形態。(與本房間的「出版·產業史」視角相連接。)",
        pt: "A supremacia das enquetes de leitores nas revistas semanais, o sistema de editores responsáveis, os volumes encadernados e os media mixes — o mangá japonês cresceu dentro de um sistema editorial centrado em revistas. Uma estrutura em que tiragem e cancelamento estão diretamente ligados moldou a velocidade das histórias e a arte do cliffhanger. (Conecta-se ao ponto de vista da Indústria desta sala.)",
        de: "Die Vorherrschaft der Leserumfragen in Wochenmagazinen, das System der verantwortlichen Redakteure, Sammelbände und Media-Mixes — japanischer Manga wuchs in einem magazinzentrierten Verlagssystem heran. Eine Struktur, in der Auflage und Absetzung direkt verknüpft sind, prägte das Tempo der Geschichten und die Kunst des Cliffhangers. (Verbindet sich mit dem Blickwinkel Industrie dieses Raums.)",
        it: "La supremazia dei sondaggi tra i lettori nelle riviste settimanali, il sistema dell'editor responsabile, i volumi raccolti e i media mix — il manga giapponese è cresciuto dentro un sistema editoriale centrato sulle riviste. Una struttura in cui tiratura e cancellazione sono direttamente collegate ha plasmato la velocità delle storie e l'arte del cliffhanger. (Si collega al punto di vista dell'Industria di questa stanza.)"
      },
      works: [210, 14]
    },
    {
      id: "reception",
      term: { ja: "受容とファン文化", en: "Reception and fan culture", ko: "수용과 팬 문화", es: "Recepción y cultura fan", fr: "Réception et culture des fans", zh: "接受与粉丝文化", zht: "接受與粉絲文化", pt: "Recepção e cultura de fãs", de: "Rezeption und Fankultur", it: "Ricezione e cultura dei fan" },
      body: {
        ja: "同人誌と二次創作、ファンによる翻訳、縦スクロールで読むウェブトゥーンの世界展開——漫画は読者に受け取られ、作り替えられながら広がっていく。受容の研究は、作品だけでなく読む側の文化を対象にする。（「文化・受容の視点」に接続）",
        en: "Dōjinshi and derivative works, fan translation, and the global spread of vertical-scroll webtoons — manga travels by being received and remade. Reception studies take the culture of readers, not only the works, as their object. (Connects to this room's Culture viewpoint.)",
        ko: "동인지와 2차 창작, 팬 번역, 세로 스크롤 웹툰의 세계적 확산 — 만화는 받아들여지고 다시 만들어지며 퍼져 나간다. 수용 연구는 작품만이 아니라 읽는 쪽의 문화를 대상으로 삼는다. (이 방의 '문화·수용' 시점에 연결된다.)",
        es: "Dōjinshi y obras derivadas, traducción de fans y la expansión global de los webtoons de desplazamiento vertical: el manga viaja al ser recibido y rehecho. Los estudios de recepción toman como objeto la cultura de los lectores, no solo las obras. (Conecta con el punto de vista de la Cultura de esta sala.)",
        fr: "Dōjinshi et œuvres dérivées, traduction par les fans et diffusion mondiale des webtoons à défilement vertical — le manga voyage en étant reçu et refait. Les études de réception prennent pour objet la culture des lecteurs, pas seulement les œuvres. (Relié au point de vue Culture de cette salle.)",
        zh: "同人志与二次创作、粉丝翻译、纵向滚动网络漫画在全球的传播——漫画在被接受、被再创作的过程中旅行。接受研究的对象不仅是作品,也是读者一方的文化。(与本房间的“文化·接受”视角相连接。)",
        zht: "同人誌與二次創作、粉絲翻譯、縱向滾動網路漫畫在全球的傳播——漫畫在被接受、被再創作的過程中旅行。接受研究的對象不僅是作品,也是讀者一方的文化。(與本房間的「文化·接受」視角相連接。)",
        pt: "Dōjinshi e obras derivadas, tradução de fãs e a expansão global dos webtoons de rolagem vertical — o mangá viaja ao ser recebido e refeito. Os estudos de recepção tomam como objeto a cultura dos leitores, não apenas as obras. (Conecta-se ao ponto de vista da Cultura desta sala.)",
        de: "Dōjinshi und derivative Werke, Fan-Übersetzungen und die weltweite Verbreitung vertikal scrollender Webtoons — Manga reist, indem er aufgenommen und neu gemacht wird. Die Rezeptionsforschung nimmt nicht nur die Werke, sondern die Kultur der Leser zum Gegenstand. (Verbindet sich mit dem Blickwinkel Kultur dieses Raums.)",
        it: "Dōjinshi e opere derivate, traduzioni dei fan e la diffusione globale dei webtoon a scorrimento verticale — il manga viaggia venendo accolto e rifatto. Gli studi sulla ricezione prendono come oggetto la cultura dei lettori, non solo le opere. (Si collega al punto di vista della Cultura di questa stanza.)"
      },
      works: [214, 767]
    }
  ]
};
