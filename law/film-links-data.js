/* film-links-data.js — LAW ⇔ FILM cross-room links (pair 09, 2026-12-26)
 * LAW scene card (ID anchor) -> films that depict the real trial, case,
 * person or legal system the card explains. Only pairings verified
 * against an evidence page (Wikipedia, recorded per link) are listed.
 * Era / mood overlap alone was excluded (see pair-09.json).
 * FILM deep link: ../film/#a=<addr> where <addr> is FILM's own address
 * code for the TMDB id (signed base36, addrCodeOf in film/index.html;
 * the receiver parses it as base36, so the decimal TMDB id alone does
 * NOT land). Both ids are recorded per link. */
window.LAW_FILM_LINKS = {
  "crime-trial": [
    {
      tmdb: 407806, addr: "8qny", year: 2016,
      title: { ja: "13th －憲法修正第13条－", en: "13th" },
      note: { ja: "合衆国憲法修正第13条と刑事司法・大量収監の実態を追うドキュメンタリー。刑罰は適正な手続によらなければならない、というこのカードの主題そのものを実在の制度から描く。",
        en: "Documentary on the US Thirteenth Amendment and the real criminal-justice system of mass incarceration — the due-process subject of this card, shown from the actual institution.", ko: "미국 수정헌법 13조와 대량 수감이라는 실제 형사사법 체계를 좇는 다큐멘터리 — 이 카드의 주제인 적법절차 그 자체를 실제 제도에서 그린다.", zh: "一部追踪美国宪法第十三修正案与大规模监禁这一真实刑事司法制度的纪录片——正是本卡片的正当程序主题，从真实制度本身来呈现。", zht: "一部追蹤美國憲法第十三修正案與大規模監禁這一真實刑事司法制度的紀錄片——正是本卡片的正當程序主題，從真實制度本身來呈現。", es: "Documental sobre la Decimotercera Enmienda de EE. UU. y el sistema real de justicia penal del encarcelamiento masivo: el tema del debido proceso de esta tarjeta, mostrado desde la institución real.", fr: "Documentaire sur le treizième amendement américain et le système réel de justice pénale de l'incarcération de masse — le sujet de procédure régulière de cette carte, montré depuis l'institution réelle.", de: "Dokumentarfilm über den 13. Zusatzartikel zur US-Verfassung und das reale Strafjustizsystem der Masseninhaftierung — das Thema des rechtsstaatlichen Verfahrens dieser Karte, gezeigt an der tatsächlichen Institution.", pt: "Documentário sobre a Décima Terceira Emenda dos EUA e o sistema real de justiça criminal do encarceramento em massa — o tema do devido processo deste cartão, mostrado a partir da instituição real.", it: "Documentario sul Tredicesimo Emendamento degli Stati Uniti e sul sistema reale di giustizia penale dell'incarcerazione di massa — il tema del giusto processo di questa carta, mostrato dall'istituzione reale." },
      evidence: "https://en.wikipedia.org/wiki/13th_(film)"
    },
    {
      tmdb: 396371, addr: "8hub", year: 2017,
      title: { ja: "モリーズ・ゲーム", en: "Molly's Game" },
      note: { ja: "実在のモリー・ブルームが違法ポーカー運営で連邦当局に訴追され、有罪答弁と量刑に至るまでを描く。被告人が裁判でどう扱われるかが物語の結末を決める。",
        en: "Depicts the real federal prosecution of Molly Bloom for running illegal poker games, through her guilty plea and sentencing — how an accused person is treated by the court decides the story's ending.", ko: "불법 포커 운영으로 연방 당국에 기소된 실제 몰리 블룸의 사건을 유죄 답변과 선고까지 그린다 — 피고인이 법원에서 어떻게 취급되는지가 이야기의 결말을 정한다.", zh: "描绘莫莉·布鲁姆因经营非法扑克被联邦当局起诉的真实案件，直到她认罪与量刑——被告人在法庭上如何被对待，决定了故事的结局。", zht: "描繪莫莉·布魯姆因經營非法撲克被聯邦當局起訴的真實案件，直到她認罪與量刑——被告人在法庭上如何被對待，決定了故事的結局。", es: "Retrata el proceso federal real contra Molly Bloom por organizar partidas ilegales de póquer, hasta su declaración de culpabilidad y su sentencia: cómo trata el tribunal a un acusado decide el final de la historia.", fr: "Décrit les poursuites fédérales réelles contre Molly Bloom pour avoir organisé des parties de poker illégales, jusqu'à son plaidoyer de culpabilité et sa condamnation — la façon dont un accusé est traité par le tribunal décide de la fin de l'histoire.", de: "Zeigt die echte Bundesanklage gegen Molly Bloom wegen des Betriebs illegaler Pokerspiele bis zu ihrem Schuldbekenntnis und ihrer Verurteilung — wie ein Angeklagter vom Gericht behandelt wird, entscheidet das Ende der Geschichte.", pt: "Retrata o processo federal real contra Molly Bloom por organizar jogos ilegais de póquer, até à sua confissão de culpa e sentença — a forma como um arguido é tratado pelo tribunal decide o final da história.", it: "Ritrae il vero processo federale contro Molly Bloom per aver gestito partite illegali di poker, fino alla sua dichiarazione di colpevolezza e alla sentenza — il modo in cui un imputato è trattato dal tribunale decide il finale della storia." },
      evidence: "https://en.wikipedia.org/wiki/Molly%27s_Game"
    }
  ],
  "crime-fraud": [
    {
      tmdb: 318846, addr: "6u0u", year: 2015,
      title: { ja: "マネー・ショート 華麗なる大逆転", en: "The Big Short" },
      note: { ja: "住宅ローン証券化にまつわる不正と2008年の金融危機を、ノンフィクション原作で描く。人を欺いて財産を得る行為が制度の規模で起きた実例。",
        en: "Based on the non-fiction account of the mortgage-securities fraud behind the 2008 financial crisis — deception for financial gain carried out at institutional scale.", ko: "2008년 금융위기 뒤의 주택담보증권 사기를 논픽션 원작으로 그린다 — 제도적 규모로 일어난, 이익을 위한 기망의 실례.", zh: "改编自关于2008年金融危机背后抵押证券欺诈的非虚构作品——以制度规模发生的、为牟利而欺骗的真实事例。", zht: "改編自關於2008年金融危機背後抵押證券欺詐的非虛構作品——以制度規模發生的、為牟利而欺騙的真實事例。", es: "Basada en el relato de no ficción del fraude de valores hipotecarios tras la crisis financiera de 2008: engaño con fines de lucro llevado a cabo a escala institucional.", fr: "Basé sur le récit non romanesque de la fraude sur les titres hypothécaires derrière la crise financière de 2008 — une tromperie à des fins de gain menée à l'échelle institutionnelle.", de: "Basierend auf dem Sachbuch über den Hypothekenwertpapierbetrug hinter der Finanzkrise von 2008 — Täuschung zum finanziellen Vorteil, ausgeführt in institutionellem Maßstab.", pt: "Baseado no relato de não ficção da fraude de valores hipotecários por trás da crise financeira de 2008 — engano com fins lucrativos levado a cabo à escala institucional.", it: "Basato sul racconto non romanzato della frode sui titoli ipotecari dietro la crisi finanziaria del 2008 — inganno a fini di lucro portato avanti su scala istituzionale." },
      evidence: "https://en.wikipedia.org/wiki/The_Big_Short_(film)"
    }
  ],
  "shop-contract": [
    {
      tmdb: 37799, addr: "t5z", year: 2010,
      title: { ja: "ソーシャル・ネットワーク", en: "The Social Network" },
      note: { ja: "Facebook創業をめぐる実在の訴訟の一つは、共同創業者サベリンとの契約と株式の希釈化をめぐる争い。合意と契約が崩れたとき何が起きるかを描く。",
        en: "One of the real lawsuits over Facebook's founding was co-founder Saverin's claim over his contract and the dilution of his shares — what happens when an agreement and a contract break down.", ko: "페이스북 창업을 둘러싼 실제 소송 중 하나는 공동 창업자 세버린의 계약과 주식 희석을 둘러싼 다툼이다 — 합의와 계약이 무너지면 무슨 일이 일어나는지를 그린다.", zh: "围绕Facebook创立的真实诉讼之一，是联合创始人萨维林就其合同与股份稀释提出的索赔——描绘了协议与合同破裂时会发生什么。", zht: "圍繞Facebook創立的真實訴訟之一，是聯合創始人薩維林就其合約與股份稀釋提出的索賠——描繪了協議與合約破裂時會發生什麼。", es: "Una de las demandas reales sobre la fundación de Facebook fue la reclamación del cofundador Saverin sobre su contrato y la dilución de sus acciones: lo que ocurre cuando un acuerdo y un contrato se rompen.", fr: "L'un des procès réels sur la fondation de Facebook était la réclamation du cofondateur Saverin sur son contrat et la dilution de ses actions — ce qui se passe quand un accord et un contrat s'effondrent.", de: "Einer der echten Rechtsstreite um die Gründung von Facebook war die Klage des Mitgründers Saverin über seinen Vertrag und die Verwässerung seiner Anteile — was geschieht, wenn eine Vereinbarung und ein Vertrag zerbrechen.", pt: "Um dos processos reais sobre a fundação do Facebook foi a reclamação do cofundador Saverin sobre o seu contrato e a diluição das suas ações — o que acontece quando um acordo e um contrato se rompem.", it: "Una delle vere cause sulla fondazione di Facebook era la rivendicazione del cofondatore Saverin sul suo contratto e sulla diluizione delle sue azioni — ciò che accade quando un accordo e un contratto si rompono." },
      evidence: "https://en.wikipedia.org/wiki/The_Social_Network"
    }
  ],
  "create-rights": [
    {
      tmdb: 37799, addr: "t5z", year: 2010,
      title: { ja: "ソーシャル・ネットワーク", en: "The Social Network" },
      note: { ja: "ウィンクルボス兄弟は、Facebookのアイデアと知的財産が盗まれたとして実在の訴訟を起こした。「作ったのは誰か」「権利は誰のものか」の争いそのもの。",
        en: "The Winklevoss twins' real lawsuit claimed their idea and intellectual property for Facebook had been taken — a dispute over exactly who created something and who owns the rights.", ko: "윙클보스 형제의 실제 소송은 페이스북의 아이디어와 지적재산이 빼앗겼다고 주장했다 — 누가 만들었고 권리는 누구의 것인가를 둘러싼 다툼 그 자체.", zh: "温克沃斯兄弟的真实诉讼主张他们关于Facebook的创意和知识产权被夺走——正是“谁创作了它、权利归谁”的争议本身。", zht: "溫克沃斯兄弟的真實訴訟主張他們關於Facebook的創意和知識產權被奪走——正是「誰創作了它、權利歸誰」的爭議本身。", es: "La demanda real de los gemelos Winklevoss alegaba que les habían tomado su idea y su propiedad intelectual para Facebook: una disputa exactamente sobre quién creó algo y quién posee los derechos.", fr: "Le procès réel des jumeaux Winklevoss prétendait que leur idée et leur propriété intellectuelle pour Facebook avaient été prises — un litige portant exactement sur qui a créé quelque chose et qui en possède les droits.", de: "Die echte Klage der Winklevoss-Zwillinge behauptete, ihre Idee und ihr geistiges Eigentum für Facebook seien genommen worden — ein Streit genau darüber, wer etwas geschaffen hat und wem die Rechte gehören.", pt: "O processo real dos gémeos Winklevoss alegava que a sua ideia e propriedade intelectual para o Facebook tinham sido tomadas — uma disputa exatamente sobre quem criou algo e quem detém os direitos.", it: "La vera causa dei gemelli Winklevoss sosteneva che la loro idea e proprietà intellettuale per Facebook fossero state prese — una disputa esattamente su chi ha creato qualcosa e chi ne detiene i diritti." },
      evidence: "https://en.wikipedia.org/wiki/The_Social_Network"
    },
    {
      tmdb: 726759, addr: "fkrr", year: 2023,
      title: { ja: "テトリス", en: "Tetris" },
      note: { ja: "ゲーム『テトリス』の権利とライセンスをめぐり、ソ連側機関と実在の実業家たちが争った実話。著作物を使う権利を誰が持つかが物語の中心。",
        en: "The true story of the fight over the rights and licensing of the game Tetris, between a Soviet agency and real businessmen — who holds the right to use a work is the whole story.", ko: "게임 '테트리스'의 권리와 라이선스를 둘러싸고 소련 측 기관과 실제 사업가들이 다툰 실화. 누가 저작물을 사용할 권리를 가졌는지가 이야기의 중심이다.", zh: "关于游戏《俄罗斯方块》的权利与许可之争的真实故事，发生在苏联机构与真实商人之间——谁持有使用一部作品的权利，是整个故事的核心。", zht: "關於遊戲《俄羅斯方塊》的權利與許可之爭的真實故事，發生在蘇聯機構與真實商人之間——誰持有使用一部作品的權利，是整個故事的核心。", es: "La historia verdadera de la lucha por los derechos y la licencia del juego Tetris, entre una agencia soviética y empresarios reales: quién posee el derecho a usar una obra es toda la historia.", fr: "L'histoire vraie de la lutte pour les droits et la licence du jeu Tetris, entre une agence soviétique et de vrais hommes d'affaires — qui détient le droit d'utiliser une œuvre est toute l'histoire.", de: "Die wahre Geschichte des Kampfes um die Rechte und die Lizenzierung des Spiels Tetris zwischen einer sowjetischen Behörde und echten Geschäftsleuten — wer das Recht hält, ein Werk zu nutzen, ist die ganze Geschichte.", pt: "A história verdadeira da luta pelos direitos e pelo licenciamento do jogo Tetris, entre uma agência soviética e empresários reais — quem detém o direito de usar uma obra é toda a história.", it: "La storia vera della lotta per i diritti e la licenza del gioco Tetris, tra un'agenzia sovietica e veri uomini d'affari — chi detiene il diritto di usare un'opera è l'intera storia." },
      evidence: "https://en.wikipedia.org/wiki/Tetris_(film)"
    }
  ]
};
