/* LAW room card data — 74 cards. JP statutes verified against e-Gov; EN law names/titles from Japanese Law Translation where available (enTitle null = no official EN translation confirmed). World diffs sourced from official statutes of each country. */
const CARDS = [
 {
  "id": "shop-consumer",
  "scene": "shop",
  "motif": "mega",
  "law": "消費者契約法",
  "lawName": {
   "ja": "消費者契約法",
   "en": "Consumer Contract Act",
   "ko": "소비자계약법",
   "zh": "消费者合同法",
   "zht": "消費者合約法",
   "es": "Ley de Contratos del Consumidor",
   "fr": "Loi sur les contrats de consommation",
   "de": "Verbrauchervertragsgesetz",
   "pt": "Lei dos Contratos do Consumidor",
   "it": "Legge sui contratti dei consumatori"
  },
  "articleLabel": {
   "ja": "第4条",
   "en": "Art. 4",
   "ko": "제4조",
   "zh": "第4条",
   "zht": "第4條",
   "es": "art. 4",
   "fr": "art. 4",
   "de": "Art. 4",
   "pt": "art. 4",
   "it": "art. 4"
  },
  "quote": "消費者は、事業者が消費者契約の締結について勧誘をするに際し、当該消費者に対して次の行為をしたことにより誤認をし、それによって当該消費者契約の申込み又はその承諾の意思表示をしたときは、これを取り消すことができる。",
  "enTitle": "Consumer Contract Act — Rescission of Manifestation of Intention to Offer or Accept a Consumer Contract",
  "source": "https://laws.e-gov.go.jp/law/412AC0000000061",
  "title": {
   "ja": "押し切られて結んだ契約",
   "en": "Contracts signed under pressure",
   "ko": "압박 속에서 맺은 계약",
   "zh": "在压力下签下的合同",
   "zht": "在壓力下簽下的合約",
   "es": "Contratos firmados bajo presión",
   "fr": "Contrats signés sous pression",
   "de": "Verträge, unter Druck unterschrieben",
   "pt": "Contratos assinados sob pressão",
   "it": "Contratti firmati sotto pressione"
  },
  "one": {
   "ja": "うその説明で誤解して契約した、帰ってくれない業者に困って契約した——そんな申込みは取り消せる。",
   "en": "Misled by a false explanation, or worn down by a salesperson who won't leave? A contract signed that way can be cancelled.",
   "ko": "거짓 설명에 속아 계약했거나, 돌아가지 않는 판매원에게 시달려 계약했다면? 그런 계약은 취소할 수 있습니다.",
   "zh": "被虚假说明误导，或被赖着不走的推销员磨得签了约？这样签下的合同可以撤销。",
   "zht": "被虛假說明誤導，或被賴著不走的推銷員磨得簽了約？這樣簽下的合約可以撤銷。",
   "es": "¿Engañado por una explicación falsa, o desgastado por un vendedor que no se va? Un contrato firmado así puede cancelarse.",
   "fr": "Trompé par une explication fausse, ou usé par un vendeur qui ne part pas ? Un contrat signé ainsi peut être annulé.",
   "de": "Durch eine falsche Erklärung getäuscht oder von einem Verkäufer zermürbt, der nicht geht? Ein so unterschriebener Vertrag kann angefochten werden.",
   "pt": "Enganado por uma explicação falsa, ou desgastado por um vendedor que não se vai embora? Um contrato assinado assim pode ser cancelado.",
   "it": "Ingannato da una spiegazione falsa, o sfinito da un venditore che non se ne va? Un contratto firmato così può essere annullato."
  },
  "story": {
   "ja": "『絶対に値上がりします』と断定的に言われ、よく分からない投資商品を契約した。後で調べたら説明は事実と違っていた。消費者契約法4条は、重要事項のうそによる誤認や、帰宅を妨げる困惑行為で結んだ契約を、消費者が取り消せるようにしています。",
   "en": "'This will definitely go up in value,' they insisted, and you signed for an investment product you barely understood. Later you learn the claim was false. Article 4 of the Consumer Contract Act lets consumers cancel contracts made through such misrepresentation, or through pressure tactics like refusing to leave your home."
  },
  "view": {
   "ja": "消費者契約法は2000年に生まれた、民法の特別法。事業者と消費者では情報量と交渉力に圧倒的な差がある——その格差を正面から認め、民法の『対等な当事者』という前提を修正した点が画期的だった。2018年改正では霊感商法のような『不安をあおる告知』も取消しの対象に加わり、社会問題に法律が追いつく過程を今も続けている。",
   "en": "The Consumer Contract Act of 2000 is a special law beside the Civil Code. Its breakthrough was to face the overwhelming gap in information and bargaining power between businesses and consumers, revising the Civil Code's fiction of equal parties. The 2018 reform added fear-based pitches such as spiritual sales to the cancellable list — a law still catching up with social problems."
  },
  "world": [
   {
    "c": "CA",
    "text": {
     "ja": "カナダ・オンタリオ州では、不公正な勧誘などで結ばされた契約は、消費者が通知をすれば取り消せると州法が定める。",
     "en": "In Ontario, Canada, provincial law provides that a consumer may rescind an agreement concluded through unfair practices by giving notice."
    },
    "source": "https://www.ontario.ca/laws/statute/02c30"
   }
  ]
 },
 {
  "id": "shop-contract",
  "scene": "shop",
  "motif": "sign",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第522条",
   "en": "Art. 522",
   "ko": "제522조",
   "zh": "第522条",
   "zht": "第522條",
   "es": "art. 522",
   "fr": "art. 522",
   "de": "Art. 522",
   "pt": "art. 522",
   "it": "art. 522"
  },
  "quote": "契約は、契約の内容を示してその締結を申し入れる意思表示（以下「申込み」という。）に対して相手方が承諾をしたときに成立する。",
  "enTitle": "Civil Code — Formation and Formalities of Contracts",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "契約が成立する瞬間",
   "en": "The moment a contract is born",
   "ko": "계약이 태어나는 순간",
   "zh": "合同诞生的瞬间",
   "zht": "合約誕生的瞬間",
   "es": "El momento en que nace un contrato",
   "fr": "Le moment où naît un contrat",
   "de": "Der Moment, in dem ein Vertrag entsteht",
   "pt": "O momento em que nasce um contrato",
   "it": "Il momento in cui nasce un contratto"
  },
  "one": {
   "ja": "契約は「買います」「売ります」の申込みと承諾が合った瞬間に成立する。紙も判子も、原則いらない。",
   "en": "A contract is formed the moment an offer meets an acceptance. No paper, no seal — in principle, neither is required.",
   "ko": "계약은 청약과 승낙이 만나는 순간 성립합니다. 종이도 도장도 원칙적으로 필요 없습니다.",
   "zh": "要约与承诺相遇的瞬间，合同即告成立。原则上既不需要纸，也不需要印章。",
   "zht": "要約與承諾相遇的瞬間，合約即告成立。原則上既不需要紙，也不需要印章。",
   "es": "Un contrato se forma en el momento en que una oferta se encuentra con una aceptación. Sin papel, sin sello: en principio, no hace falta ninguno.",
   "fr": "Un contrat se forme au moment où une offre rencontre une acceptation. Ni papier, ni sceau — en principe, aucun des deux n'est requis.",
   "de": "Ein Vertrag entsteht in dem Moment, in dem ein Angebot auf eine Annahme trifft. Kein Papier, kein Siegel — im Prinzip ist keines von beiden nötig.",
   "pt": "Um contrato forma-se no momento em que uma proposta encontra uma aceitação. Sem papel, sem selo — em princípio, nenhum dos dois é necessário.",
   "it": "Un contratto si forma nel momento in cui un'offerta incontra un'accettazione. Né carta, né sigillo — in principio, nessuno dei due è richiesto."
  },
  "story": {
   "ja": "駅前のパン屋で「このクロワッサンください」と言い、店員が「はい、200円です」と答えた。この何気ないやり取りが、法律上は立派な売買契約。口約束でも契約は成立し、代金を払う義務とパンを受け取る権利が同時に生まれます。",
   "en": "At a bakery you say, 'This croissant, please,' and the clerk answers, 'That'll be 200 yen.' That tiny exchange is a full sales contract in law: your duty to pay and your right to the bread arise at the same instant, even with nothing in writing."
  },
  "view": {
   "ja": "民法522条は2017年の債権法改正で新設され、それまで判例と学説に委ねられていた契約成立のルールを初めて条文に明記した。実は日本の民法は1896年の制定以来、契約の成立時点を正面から書いてこなかった。120年越しの明文化は、電子契約の時代に「いつ約束が固まるか」を誰もが確認できるようにする転換点だった。",
   "en": "Article 522 was only added in the 2017 reform of the law of obligations; until then, when a contract forms was left to case law and scholarship. Since 1896 the Civil Code had never stated the point of formation outright. Writing it down after 120 years was a turning point for the age of electronic contracts, when everyone needs to know the exact moment a promise hardens."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、契約の申込みをした者は、拘束されない旨を除いていない限り申込みに拘束されると民法典が定める。",
     "en": "In Germany, the Civil Code provides that a person who makes an offer is bound by it, unless they excluded being bound."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__145.html"
   },
   {
    "c": "TR",
    "text": {
     "ja": "トルコは1926年、建国直後にスイス民法典をほぼそのまま翻訳して自国の民法典とし、宗教法に基づく身分法から世俗の法典へ一挙に切り替えた。法移植の歴史でも最大級の事例で、「法律は文化ごと輸入できるのか」という問いを今に残す。現在の民法典（4721号）も、その系譜の上に立っている。",
     "en": "In 1926, soon after its founding, Turkey adopted the Swiss Civil Code almost wholesale in translation as its own civil code, switching personal-status law from religious law to a secular code at a stroke. It remains one of the largest legal transplants in history, still posing the question whether a law can be imported together with its culture; today's Civil Code (No. 4721) stands in the same lineage."
    },
    "source": "https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4721.pdf"
   },
   {
    "c": "KR",
    "text": {
     "ja": "韓国では、民法1条が「民事について法律に規定がなければ慣習法による」と定め、成文法の国でありながら慣習法を正式な法源として条文の中に書き込んでいる。日本の民法にはない明文で、法典の隙間を社会の慣行が埋める余地を、制度として残した設計が際立つ。",
     "en": "In South Korea, Article 1 of the Civil Act provides that where no statutory provision governs a civil matter, customary law applies — a codified state writing custom into the code itself as a formal source of law. Japan's Civil Code has no such clause; the Korean design deliberately leaves room for social practice to fill the code's gaps."
    },
    "source": "https://elaw.klri.re.kr/eng_service/lawView.do?hseq=29453&lang=ENG"
   }
  ]
 },
 {
  "id": "shop-cooling",
  "scene": "shop",
  "motif": "door",
  "law": "特定商取引に関する法律",
  "lawName": {
   "ja": "特定商取引に関する法律",
   "en": "Act on Specified Commercial Transactions",
   "ko": "특정 상거래에 관한 법률",
   "zh": "特定商业交易法",
   "zht": "特定商業交易法",
   "es": "Ley de Transacciones Comerciales Especificadas",
   "fr": "Loi sur les transactions commerciales spécifiées",
   "de": "Gesetz über bestimmte Handelsgeschäfte",
   "pt": "Lei das Transações Comerciais Especificadas",
   "it": "Legge sulle transazioni commerciali specificate"
  },
  "articleLabel": {
   "ja": "第9条",
   "en": "Art. 9",
   "ko": "제9조",
   "zh": "第9条",
   "zht": "第9條",
   "es": "art. 9",
   "fr": "art. 9",
   "de": "Art. 9",
   "pt": "art. 9",
   "it": "art. 9"
  },
  "quote": "申込者等は、書面又は電磁的記録によりその売買契約若しくは役務提供契約の申込みの撤回又はその売買契約若しくは役務提供契約の解除を行うことができる。",
  "enTitle": "Act on Specified Commercial Transactions — Withdrawal/Rescission of Contract in Door-to-Door Sales",
  "source": "https://laws.e-gov.go.jp/law/351AC0000000057",
  "title": {
   "ja": "クーリングオフ",
   "en": "Cooling-off: the 8-day rethink",
   "ko": "쿨링오프: 8일의 재고 기간",
   "zh": "冷静期：8天的反悔期",
   "zht": "冷靜期：8天的反悔期",
   "es": "Cooling-off: 8 días para repensarlo",
   "fr": "Cooling-off : 8 jours pour réfléchir",
   "de": "Cooling-off: 8 Tage Bedenkzeit",
   "pt": "Cooling-off: 8 dias para repensar",
   "it": "Cooling-off: 8 giorni per ripensarci"
  },
  "one": {
   "ja": "訪問販売などでは、契約書面を受け取った日から8日以内なら、理由なしで契約をやめられる。",
   "en": "For door-to-door sales and similar deals, you may cancel for any reason within 8 days of receiving the contract documents.",
   "ko": "방문판매 등에서는 계약 서면을 받은 날부터 8일 이내라면 이유 없이 계약을 취소할 수 있습니다.",
   "zh": "上门推销等交易中，自收到合同书面之日起8天内，可以无理由解除合同。",
   "zht": "上門推銷等交易中，自收到合約書面之日起8天內，可以無理由解除合約。",
   "es": "En ventas a domicilio y similares, puedes cancelar sin motivo dentro de los 8 días siguientes a recibir los documentos del contrato.",
   "fr": "Pour la vente à domicile et les opérations similaires, vous pouvez annuler sans motif dans les 8 jours suivant la réception des documents du contrat.",
   "de": "Bei Haustürgeschäften und Ähnlichem können Sie innerhalb von 8 Tagen nach Erhalt der Vertragsurkunden ohne Grund zurücktreten.",
   "pt": "Nas vendas ao domicílio e similares, pode cancelar sem motivo dentro dos 8 dias seguintes à receção dos documentos do contrato.",
   "it": "Nelle vendite a domicilio e simili, puoi annullare senza motivo entro 8 giorni dalla ricezione dei documenti del contratto."
  },
  "story": {
   "ja": "自宅に来た業者に勧められ、その場の勢いで高額な浄水器の契約をしてしまった。でも翌日冷静になって後悔。こんなとき、書面を受け取ってから8日以内なら、書面か電磁的記録で通知するだけで解約でき、支払ったお金も戻ってきます。",
   "en": "A salesperson visits your home and, swept up in the pitch, you sign for an expensive water purifier. The next day you regret it. If the statutory documents reached you within the last 8 days, a notice in writing or electronic form cancels the deal and your money comes back."
  },
  "view": {
   "ja": "クーリングオフは1972年の訪問販売法で生まれた日本独自の消費者保護の仕組みで、語源は英語の 'cooling-off'（頭を冷やす）。「不意打ちの勧誘では人は冷静に判断できない」という人間観察が法律になった例で、後に通信販売以外の多くの取引類型へ広がった。2022年からは紙の書面だけでなく電磁的記録でも解約できるようになっている。",
   "en": "Cooling-off was born in Japan's 1972 Door-to-Door Sales Act, its name borrowed from English. It turns a piece of human observation — people ambushed by a pitch cannot judge calmly — into law, and later spread to many transaction types. Since 2022 the cancellation notice may be sent electronically, not only on paper."
  },
  "world": [
   {
    "c": "EU",
    "text": {
     "ja": "EUでは、通信販売や訪問販売などの契約は、理由を示さなくても14日以内なら撤回できると消費者権利指令が定める。",
     "en": "In the European Union, the Consumer Rights Directive allows withdrawal from distance and off-premises contracts within 14 days, without giving any reason."
    },
    "source": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32011L0083"
   },
   {
    "c": "CA",
    "text": {
     "ja": "カナダ・オンタリオ州では、自宅などで結ぶ直接契約は、書面を受け取ってから10日以内なら理由なく解約できる。",
     "en": "In Ontario, Canada, a direct agreement concluded at home or similar places may be cancelled for any reason within 10 days of receiving the written copy."
    },
    "source": "https://www.ontario.ca/laws/statute/02c30"
   }
  ]
 },
 {
  "id": "shop-defect",
  "scene": "shop",
  "motif": "box",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第562条",
   "en": "Art. 562",
   "ko": "제562조",
   "zh": "第562条",
   "zht": "第562條",
   "es": "art. 562",
   "fr": "art. 562",
   "de": "Art. 562",
   "pt": "art. 562",
   "it": "art. 562"
  },
  "quote": "引き渡された目的物が種類、品質又は数量に関して契約の内容に適合しないものであるときは、買主は、売主に対し、目的物の修補、代替物の引渡し又は不足分の引渡しによる履行の追完を請求することができる。",
  "enTitle": "Civil Code — Buyer's Right to Demand Cure",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "欠陥品と契約不適合",
   "en": "When goods don't match the contract",
   "ko": "상품이 계약과 다를 때",
   "zh": "商品与合同不符时",
   "zht": "商品與合約不符時",
   "es": "Cuando el producto no coincide con el contrato",
   "fr": "Quand le produit ne correspond pas au contrat",
   "de": "Wenn die Ware nicht zum Vertrag passt",
   "pt": "Quando o produto não corresponde ao contrato",
   "it": "Quando il prodotto non corrisponde al contratto"
  },
  "one": {
   "ja": "届いた商品が契約と違う品質・数量なら、買主は直す・交換する・不足分を届けるよう求められる。",
   "en": "If delivered goods differ from the contract in kind, quality or quantity, the buyer can demand repair, replacement or delivery of the missing part.",
   "ko": "배송된 상품이 종류, 품질, 수량에서 계약과 다르면 구매자는 수리, 교환 또는 부족분의 배송을 요구할 수 있습니다.",
   "zh": "交付的商品在种类、品质或数量上与合同不符时，买方可以要求修理、更换或补交不足部分。",
   "zht": "交付的商品在種類、品質或數量上與合約不符時，買方可以要求修理、更換或補交不足部分。",
   "es": "Si lo entregado difiere del contrato en tipo, calidad o cantidad, el comprador puede exigir reparación, sustitución o la entrega de lo que falta.",
   "fr": "Si les biens livrés diffèrent du contrat par leur nature, leur qualité ou leur quantité, l'acheteur peut exiger la réparation, le remplacement ou la livraison de ce qui manque.",
   "de": "Weicht die gelieferte Ware in Art, Qualität oder Menge vom Vertrag ab, kann der Käufer Reparatur, Ersatz oder Lieferung des fehlenden Teils verlangen.",
   "pt": "Se os bens entregues diferirem do contrato em tipo, qualidade ou quantidade, o comprador pode exigir reparação, substituição ou a entrega do que falta.",
   "it": "Se i beni consegnati differiscono dal contratto per tipo, qualità o quantità, l'acquirente può esigere riparazione, sostituzione o la consegna di ciò che manca."
  },
  "story": {
   "ja": "奮発して買った冷蔵庫が、届いたら扉に大きな傷。店に言うと「直すか、新しいものと交換します」と対応してくれた。これは店の善意だけでなく、民法562条が買主に認めた『追完請求』という権利。直らなければ代金の減額や契約解除も視野に入ります。",
   "en": "The refrigerator you splurged on arrives with a big scratch on the door. The shop offers to repair or replace it — not just goodwill: Article 562 of the Civil Code gives buyers a right to demand cure. If cure fails, a price reduction or cancelling the contract can follow."
  },
  "view": {
   "ja": "かつては『瑕疵担保責任』と呼ばれ、隠れた欠陥だけを対象にする仕組みだった。2020年施行の改正で、国際的な売買法（ウィーン売買条約など）の考え方に合わせ『契約不適合責任』へ生まれ変わり、基準が『隠れた欠陥』から『契約の内容に合っているか』へ移った。国内ルールが世界の商取引の文法に接続された大きな転換である。",
   "en": "This used to be 'warranty against hidden defects', covering only concealed flaws. The reform in force since 2020 rebuilt it as liability for non-conformity, aligned with international sales law such as the Vienna Sales Convention: the test moved from 'was the defect hidden?' to 'does it match the contract?' — a major turn connecting domestic rules to the grammar of world trade."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、契約に合わない商品は、消費者が引渡しから30日以内なら短期の拒絶権で返品できると消費者権利法が定める。",
     "en": "In the United Kingdom, the Consumer Rights Act gives consumers a short-term right to reject non-conforming goods within 30 days of delivery and return them."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2015/15/section/22"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、欠陥のある商品の買主は、まず修補や代替品の引渡しによる追完を請求するのが出発点と民法典が定める。",
     "en": "In Germany, the Civil Code makes cure — repair or delivery of a substitute — the buyer's starting point for defective goods."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__437.html"
   }
  ]
 },
 {
  "id": "shop-ec",
  "scene": "shop",
  "motif": "cursor",
  "law": "電子消費者契約に関する民法の特例に関する法律",
  "lawName": {
   "ja": "電子消費者契約に関する民法の特例に関する法律",
   "en": "Act on Special Provisions of the Civil Code Concerning Electronic Consumer Contracts",
   "ko": "전자소비자계약에 관한 민법 특례법",
   "zh": "电子消费者合同民法特例法",
   "zht": "電子消費者合約民法特例法",
   "es": "Ley de Disposiciones Especiales del Código Civil sobre Contratos Electrónicos del Consumidor",
   "fr": "Loi sur les dispositions spéciales du Code civil relatives aux contrats électroniques de consommation",
   "de": "Gesetz über Sonderbestimmungen des Bürgerlichen Gesetzbuchs für elektronische Verbraucherverträge",
   "pt": "Lei das Disposições Especiais do Código Civil sobre Contratos Eletrónicos do Consumidor",
   "it": "Legge sulle disposizioni speciali del Codice civile relative ai contratti elettronici dei consumatori"
  },
  "articleLabel": {
   "ja": "第3条",
   "en": "Art. 3",
   "ko": "제3조",
   "zh": "第3条",
   "zht": "第3條",
   "es": "art. 3",
   "fr": "art. 3",
   "de": "Art. 3",
   "pt": "art. 3",
   "it": "art. 3"
  },
  "quote": "民法第九十五条第三項の規定は、消費者が行う電子消費者契約の申込み又はその承諾の意思表示について、その申込み又はその承諾の意思表示が次に掲げるものである場合には、適用しない。",
  "enTitle": "Act on Special Provisions of the Civil Code Concerning Electronic Consumer Contracts — Special Provisions of the Civil Code for Electronic Consumer Contracts",
  "source": "https://laws.e-gov.go.jp/law/413AC0000000095",
  "title": {
   "ja": "ネット注文のクリックミス",
   "en": "The misclick in online shopping",
   "ko": "온라인 쇼핑의 잘못 클릭",
   "zh": "网购中的误点",
   "zht": "網購中的誤點",
   "es": "El clic equivocado en las compras en línea",
   "fr": "Le mauvais clic dans les achats en ligne",
   "de": "Der Fehlklick beim Online-Einkauf",
   "pt": "O clique errado nas compras em linha",
   "it": "Il clic sbagliato negli acquisti online"
  },
  "one": {
   "ja": "ネット注文で買うつもりがなかった・個数を間違えた。そんな操作ミスは、事業者が確認画面を用意していない場合、取り消せることがある。",
   "en": "Clicked the wrong item or the wrong quantity online? If the business provided no confirmation step, that operating error may be cancellable.",
   "ko": "온라인에서 상품이나 수량을 잘못 클릭했나요? 사업자가 확인 절차를 두지 않았다면 그 조작 실수는 취소할 수 있을지도 모릅니다.",
   "zh": "在网上点错了商品或数量？如果商家没有设置确认环节，这种操作错误或许可以撤销。",
   "zht": "在網上點錯了商品或數量？如果商家沒有設置確認環節，這種操作錯誤或許可以撤銷。",
   "es": "¿Clic en el producto o la cantidad equivocados? Si la empresa no ofreció un paso de confirmación, ese error de operación puede ser cancelable.",
   "fr": "Cliqué sur le mauvais article ou la mauvaise quantité en ligne ? Si l'entreprise n'a prévu aucune étape de confirmation, cette erreur de manipulation peut être annulable.",
   "de": "Falschen Artikel oder falsche Menge angeklickt? Hat das Unternehmen keinen Bestätigungsschritt vorgesehen, kann dieser Bedienfehler anfechtbar sein.",
   "pt": "Clicou no artigo ou na quantidade errados em linha? Se a empresa não ofereceu um passo de confirmação, esse erro de operação pode ser cancelável.",
   "it": "Cliccato l'articolo o la quantità sbagliati online? Se l'azienda non ha offerto un passaggio di conferma, quell'errore di operazione può essere annullabile."
  },
  "story": {
   "ja": "スマホで買い物中、画面がずれて『購入確定』を押してしまった。本当はカートに入れるだけのつもりだった——。電子消費者契約法は、消費者の操作ミスによる申込みについて、事業者が確認措置を講じていない場合、民法の錯誤のルールを緩めて取消しを認めます。",
   "en": "While shopping on your phone, the screen shifted and you tapped 'confirm purchase' when you only meant to add to cart. The Act on Special Provisions to the Civil Code concerning electronic consumer contracts softens the mistake doctrine for such slips, where the business offered no confirmation measure."
  },
  "view": {
   "ja": "2001年に生まれたこの小さな法律は、インターネット商取引の黎明期に作られた。紙の契約書がない世界で『うっかりクリック』をどう扱うか。法律が新しい技術の作法に合わせて自らを書き換えた初期の例で、今や当たり前になった注文確認画面の普及を後押しした。法律とUIデザインが交わる珍しい地点でもある。",
   "en": "This small 2001 statute dates from the dawn of e-commerce. How should the law treat an accidental click in a world without paper contracts? It is an early example of law rewriting itself for new technology, and it helped make the now-universal order-confirmation screen standard — a rare place where statute and UI design meet."
  },
  "world": [
   {
    "c": "CA",
    "text": {
     "ja": "カナダ・オンタリオ州では、ネット契約の前に承諾・拒否と誤りの訂正の機会を明示するよう事業者に義務づける。",
     "en": "In Ontario, Canada, businesses must expressly give internet consumers the opportunity to accept or decline the agreement and to correct errors before it is concluded."
    },
    "source": "https://www.ontario.ca/laws/statute/02c30"
   }
  ]
 },
 {
  "id": "shop-fraud",
  "scene": "shop",
  "motif": "mask",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第96条",
   "en": "Art. 96",
   "ko": "제96조",
   "zh": "第96条",
   "zht": "第96條",
   "es": "art. 96",
   "fr": "art. 96",
   "de": "Art. 96",
   "pt": "art. 96",
   "it": "art. 96"
  },
  "quote": "詐欺又は強迫による意思表示は、取り消すことができる。",
  "enTitle": "Civil Code — Fraud or Duress",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "だまされて結んだ契約",
   "en": "Contracts made by fraud or duress",
   "ko": "사기나 강박으로 맺은 계약",
   "zh": "因欺诈或胁迫订立的合同",
   "zht": "因欺詐或脅迫訂立的合約",
   "es": "Contratos obtenidos por fraude o coacción",
   "fr": "Contrats obtenus par fraude ou contrainte",
   "de": "Verträge durch Betrug oder Drohung",
   "pt": "Contratos obtidos por fraude ou coação",
   "it": "Contratti ottenuti con frode o minacce"
  },
  "one": {
   "ja": "詐欺や脅しでさせられた約束は、取り消すことができる。",
   "en": "A promise extracted by fraud or by threats can be cancelled.",
   "ko": "사기나 협박으로 받아 낸 약속은 취소할 수 있습니다.",
   "zh": "以欺诈或威胁手段取得的承诺，可以撤销。",
   "zht": "以欺詐或威脅手段取得的承諾，可以撤銷。",
   "es": "Una promesa arrancada por fraude o por amenazas puede cancelarse.",
   "fr": "Une promesse arrachée par fraude ou par menaces peut être annulée.",
   "de": "Ein durch Betrug oder Drohungen erlangtes Versprechen kann angefochten werden.",
   "pt": "Uma promessa arrancada por fraude ou por ameaças pode ser cancelada.",
   "it": "Una promessa estorta con frode o minacce può essere annullata."
  },
  "story": {
   "ja": "『この土地は必ず開発されます』とうそを言われ、価値のない山林を高値で買わされた。だまされたと知った後なら、民法96条で契約を取り消し、代金の返還を求められます。ただし、だまされたことに重大な落ち度があった場合など、取り消せない場面もあります。",
   "en": "You were told, falsely, 'This land is sure to be developed,' and bought worthless mountain forest at a high price. Once you learn of the lie, Article 96 of the Civil Code lets you cancel the contract and claim your money back — though cancellation can fail where the victim was grossly careless."
  },
  "view": {
   "ja": "96条は明治の民法から続く、意思表示の自由を守る根幹のルール。興味深いのはただし書きで、詐欺で取り消しても、事情を知らずに取引した第三者（善意無過失の第三者）には対抗できない。だまされた人を守ることと、取引の安全を守ること。法律はこの二つの正義のあいだで、常に綱引きをしている。",
   "en": "Article 96, guarding freedom of the will since the Meiji Civil Code, carries a telling proviso: even after cancelling for fraud, you cannot assert the cancellation against a third party who dealt in good faith without negligence. Protecting the deceived versus protecting the safety of transactions — the law is forever tug-of-war between these two justices."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、悪意の欺罔や違法な脅迫でさせられた意思表示は取り消せると民法典が定め、詐欺の条文を別に置かない。",
     "en": "In Germany, the Civil Code provides that a declaration of intent procured by malicious deception or unlawful threat may be rescinded — there is no separate fraud article."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__123.html"
   }
  ]
 },
 {
  "id": "shop-limitation",
  "scene": "shop",
  "motif": "hourglass",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第166条",
   "en": "Art. 166",
   "ko": "제166조",
   "zh": "第166条",
   "zht": "第166條",
   "es": "art. 166",
   "fr": "art. 166",
   "de": "Art. 166",
   "pt": "art. 166",
   "it": "art. 166"
  },
  "quote": "債権は、次に掲げる場合には、時効によって消滅する。一 債権者が権利を行使することができることを知った時から五年間行使しないとき。二 権利を行使することができる時から十年間行使しないとき。",
  "enTitle": "Civil Code — Extinctive Prescription of Claims",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "請求の時効",
   "en": "The clock on claims",
   "ko": "청구권의 시계",
   "zh": "请求权的时钟",
   "zht": "請求權的時鐘",
   "es": "El reloj de las reclamaciones",
   "fr": "L'horloge des créances",
   "de": "Die Uhr der Ansprüche",
   "pt": "O relógio das reclamações",
   "it": "L'orologio delle pretese"
  },
  "one": {
   "ja": "お金を請求できる権利も、知ってから5年・行使できる時から10年で、使わなければ消えてしまう。",
   "en": "Even a right to demand payment expires if unused: 5 years from when you knew you could exercise it, or 10 years from when it first could be exercised.",
   "ko": "대금을 청구할 권리도 쓰지 않으면 사라집니다. 행사할 수 있음을 안 때부터 5년, 처음 행사할 수 있었던 때부터 10년입니다.",
   "zh": "要求付款的权利若不行使也会消灭：自知道能够行使之日起5年，或自最初能够行使之日起10年。",
   "zht": "要求付款的權利若不行使也會消滅：自知道能夠行使之日起5年，或自最初能夠行使之日起10年。",
   "es": "Hasta el derecho a exigir un pago caduca si no se usa: 5 años desde que supiste que podías ejercerlo, o 10 años desde que pudiste ejercerlo por primera vez.",
   "fr": "Même un droit d'exiger un paiement s'éteint s'il n'est pas utilisé : 5 ans à partir du moment où vous avez su que vous pouviez l'exercer, ou 10 ans à partir du moment où vous avez pu l'exercer pour la première fois.",
   "de": "Auch ein Recht, Zahlung zu verlangen, erlischt ungenutzt: 5 Jahre ab Kenntnis, dass Sie es ausüben konnten, oder 10 Jahre ab dem Zeitpunkt, ab dem es zuerst ausgeübt werden konnte.",
   "pt": "Até o direito de exigir um pagamento caduca se não for usado: 5 anos desde que soube que podia exercê-lo, ou 10 anos desde que pôde exercê-lo pela primeira vez.",
   "it": "Anche un diritto di esigere un pagamento si estingue se non usato: 5 anni da quando hai saputo di poterlo esercitare, o 10 anni da quando hai potuto esercitarlo per la prima volta."
  },
  "story": {
   "ja": "友人に貸したお金の返済期限が来たのに、忙しさで5年以上そのままにしてしまった。民法166条の時効が完成すると、相手が『時効です』と主張（援用）すれば、請求は認められなくなります。催告や承認で時効の完成を止める仕組みもあります。",
   "en": "The repayment date for money you lent a friend passed, and life got in the way for over five years. Once the limitation period in Article 166 completes, if the borrower invokes it, your claim fails. Demands and acknowledgements of the debt can stop the clock, so acting early matters."
  },
  "view": {
   "ja": "2020年施行の改正民法は時効制度を大きく組み替えた。旧法では職業ごとに1年・2年・3年と細かく分かれた短期消滅時効が複雑に絡み合い、専門家でも間違えるほどだった。新制度は『知ってから5年／知らなくても10年』へ統一。時効は、権利の上に眠る者を守らないというローマ法以来の原則と、証拠が散逸する現実への配慮の結晶である。",
   "en": "The 2020 Civil Code reform rebuilt limitation periods. Under the old law, short periods of one, two or three years varied by occupation in a tangle even experts tripped over. The new system unified them: 5 years from knowledge, 10 years regardless. Limitation crystallises a principle as old as Roman law — the law does not protect those who sleep on their rights — tempered by the reality that evidence fades."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、通常の請求権の消滅時効は3年と民法典が定め、日本の原則5年より短い期間になっている。",
     "en": "In Germany, the Civil Code sets the standard limitation period for claims at 3 years — shorter than Japan's general 5 years."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__195.html"
   }
  ]
 },
 {
  "id": "shop-minor",
  "scene": "shop",
  "motif": "child",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第5条",
   "en": "Art. 5",
   "ko": "제5조",
   "zh": "第5条",
   "zht": "第5條",
   "es": "art. 5",
   "fr": "art. 5",
   "de": "Art. 5",
   "pt": "art. 5",
   "it": "art. 5"
  },
  "quote": "未成年者が法律行為をするには、その法定代理人の同意を得なければならない。",
  "enTitle": "Civil Code — Juristic Acts by Minors",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "未成年の買物は取り消せる",
   "en": "A minor's purchase can be undone",
   "ko": "미성년자의 구매는 되돌릴 수 있다",
   "zh": "未成年人的购买可以撤销",
   "zht": "未成年人的購買可以撤銷",
   "es": "La compra de un menor puede deshacerse",
   "fr": "L'achat d'un mineur peut être défait",
   "de": "Der Kauf eines Minderjährigen kann rückgängig gemacht werden",
   "pt": "A compra de um menor pode ser desfeita",
   "it": "L'acquisto di un minore può essere disfatto"
  },
  "one": {
   "ja": "未成年が親などの同意なく結んだ契約は、原則として取り消せる。",
   "en": "A contract a minor makes without a parent's or guardian's consent can, in principle, be cancelled.",
   "ko": "미성년자가 부모나 보호자의 동의 없이 맺은 계약은 원칙적으로 취소할 수 있습니다.",
   "zh": "未成年人未经父母或监护人同意订立的合同，原则上可以撤销。",
   "zht": "未成年人未經父母或監護人同意訂立的合約，原則上可以撤銷。",
   "es": "Un contrato que un menor celebra sin el consentimiento de un padre o tutor puede, en principio, cancelarse.",
   "fr": "Un contrat conclu par un mineur sans le consentement d'un parent ou d'un tuteur peut, en principe, être annulé.",
   "de": "Ein Vertrag, den ein Minderjähriger ohne Zustimmung eines Elternteils oder Vormunds schließt, kann im Prinzip angefochten werden.",
   "pt": "Um contrato que um menor celebra sem o consentimento de um pai ou tutor pode, em princípio, ser cancelado.",
   "it": "Un contratto concluso da un minore senza il consenso di un genitore o tutore può, in principio, essere annullato."
  },
  "story": {
   "ja": "16歳の高校生が、親に内緒で高額なゲーム機を分割払いで契約した。後から親が気づいて販売店に伝えたら、この契約は取り消せるのが原則。小遣いの範囲のような少額のものや、成人だと偽った場合などは例外になります。",
   "en": "A 16-year-old secretly signs an instalment contract for an expensive game console. When the parents find out and tell the shop, the contract can in principle be cancelled. Small purchases within pocket-money range, or cases where the minor lied about being an adult, are exceptions."
  },
  "view": {
   "ja": "未成年者取消権は、判断力が未熟な若者を守る民法の古典的な仕組み。2022年4月に成年年齢が20歳から18歳へ引き下げられたとき、この保護から外れる18・19歳を狙う悪質商法が社会問題になり、消費者教育や新たな取消権（霊感商法等）の議論が加速した。保護の線引きをどこに置くかは、時代ごとに問い直され続けている。",
   "en": "The minor's right of cancellation is a classic Civil Code protection for the inexperienced. When Japan lowered the age of majority from 20 to 18 in April 2022, predatory sales targeting newly unprotected 18- and 19-year-olds became a social issue, spurring consumer education and debate over new cancellation rights. Where to draw the line of protection is re-asked by every era."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、7歳以上の未成年者は制限行為能力者とされ、親権者らの同意の枠内でしか有効に契約できない仕組み。",
     "en": "In Germany, minors aged 7 and over have limited legal capacity and can contract effectively only within the frame of their legal representatives' consent."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__106.html"
   }
  ]
 },
 {
  "id": "shop-pharma",
  "scene": "shop",
  "motif": "shield",
  "law": "医薬品、医療機器等の品質、有効性及び安全性の確保等に関する法律",
  "lawName": {
   "ja": "医薬品医療機器等法（薬機法）",
   "en": "Act on Securing Quality, Efficacy and Safety of Products Including Pharmaceuticals and Medical Devices",
   "ko": "의약품·의료기기 등의 품질, 유효성 및 안전성 확보 등에 관한 법률(약기법)",
   "zh": "药品医疗器械等品质、有效性及安全性确保法（药机法）",
   "zht": "藥品醫療器械等品質、有效性及安全性確保法（藥機法）",
   "es": "Ley de Garantía de Calidad, Eficacia y Seguridad de Productos Farmacéuticos y Dispositivos Médicos",
   "fr": "Loi sur la garantie de la qualité, de l'efficacité et de la sécurité des produits pharmaceutiques et dispositifs médicaux",
   "de": "Gesetz zur Sicherung von Qualität, Wirksamkeit und Sicherheit von Arzneimitteln und Medizinprodukten",
   "pt": "Lei de Garantia de Qualidade, Eficácia e Segurança de Produtos Farmacêuticos e Dispositivos Médicos",
   "it": "Legge sulla garanzia di qualità, efficacia e sicurezza dei prodotti farmaceutici e dei dispositivi medici"
  },
  "articleLabel": {
   "ja": "第66条",
   "en": "Art. 66",
   "ko": "제66조",
   "zh": "第66条",
   "zht": "第66條",
   "es": "art. 66",
   "fr": "art. 66",
   "de": "Art. 66",
   "pt": "art. 66",
   "it": "art. 66"
  },
  "quote": "何人も、医薬品、医薬部外品、化粧品、医療機器又は再生医療等製品の名称、製造方法、効能、効果又は性能に関して、明示的であると暗示的であるとを問わず、虚偽又は誇大な記事を広告し、記述し、又は流布してはならない。",
  "enTitle": "Act on Securing Quality, Efficacy and Safety of Products Including Pharmaceuticals and Medical Devices — Article 66 (Prohibition of false or exaggerated advertising)",
  "source": "https://laws.e-gov.go.jp/law/335AC0000000145",
  "title": {
   "ja": "薬の広告の線引き",
   "en": "Drawing the line in medicine advertising",
   "ko": "의약품 광고의 경계선",
   "zh": "药品广告的界线",
   "zht": "藥品廣告的界線",
   "es": "La línea en la publicidad de medicamentos",
   "fr": "La ligne dans la publicité des médicaments",
   "de": "Die Linie in der Arzneimittelwerbung",
   "pt": "A linha na publicidade de medicamentos",
   "it": "La linea nella pubblicità dei medicinali"
  },
  "one": {
   "ja": "医薬品などの効能について、虚偽や誇大な広告は禁止。『必ず治る』『誰でも痩せる』は、薬機法66条に触れる表現。",
   "en": "False or exaggerated advertising of a medicine's efficacy is prohibited. 'Guaranteed to cure' or 'anyone can slim down' crosses Article 66 of the PMD Act.",
   "ko": "의약품 효능에 대한 거짓·과장 광고는 금지됩니다. '반드시 낫는다'거나 '누구나 살이 빠진다'는 표현은 약기법 66조에 걸립니다.",
   "zh": "虚假或夸大药品功效的广告被禁止。“保证治愈”“谁都能瘦”之类说法触犯了药品医疗器械法第66条。",
   "zht": "虛假或誇大藥品功效的廣告被禁止。「保證治癒」「誰都能瘦」之類說法觸犯了藥品醫療器械法第66條。",
   "es": "La publicidad falsa o exagerada de la eficacia de un medicamento está prohibida. «Cura garantizada» o «cualquiera adelgaza» cruza el artículo 66 de la Ley de Productos Farmacéuticos.",
   "fr": "La publicité fausse ou exagérée sur l'efficacité d'un médicament est interdite. « Guérison garantie » ou « tout le monde peut maigrir » franchit l'article 66 de la loi sur les produits pharmaceutiques.",
   "de": "Falsche oder übertriebene Werbung für die Wirksamkeit eines Arzneimittels ist verboten. «Heilung garantiert» oder «jeder nimmt ab» überschreitet Artikel 66 des Arzneimittelgesetzes.",
   "pt": "A publicidade falsa ou exagerada da eficácia de um medicamento é proibida. «Cura garantida» ou «qualquer um emagrece» cruza o artigo 66 da Lei dos Produtos Farmacêuticos.",
   "it": "La pubblicità falsa o esagerata dell'efficacia di un medicinale è vietata. «Guarigione garantita» o «chiunque può dimagrire» varca l'articolo 66 della legge sui prodotti farmaceutici."
  },
  "story": {
   "ja": "サプリや市販薬の紹介で『飲むだけで治る』と書いたらどうなるか。薬機法66条は、明示でも暗示でも、虚偽・誇大な記事の広告や流布を禁じます。お薬の情報を扱う側にとって、効き目の言い方には法律の物差しがある——紹介文の一文ごとに、その物差しを当てる習慣が要ります。",
   "en": "What if a post on supplements or OTC medicine says 'just take it and you'll be cured'? Article 66 of the PMD Act bans false or exaggerated advertising, explicit or implied. For anyone publishing medicine information, efficacy claims are measured by a legal ruler — one to apply to every sentence you write."
  },
  "view": {
   "ja": "薬機法（旧・薬事法）は1960年、戦後の薬害の経験を背景に整えられた。66条の誇大広告禁止は、承認された効能効果の範囲を超える表現を封じ、医薬品の情報の信頼を守る砦。SNSの口コミ風広告やインフルエンサー紹介が増えるほど、『広告』の範囲と暗示的表現の認定が、法学と実務の最前線になっている。",
   "en": "The PMD Act (formerly the Pharmaceutical Affairs Act) was consolidated in 1960 against a backdrop of drug-induced harm. Article 66's ban on exaggerated advertising seals off claims beyond approved efficacy, defending trust in medicine information. As review-style social ads multiply, the reach of 'advertising' and implied claims sits at the front line of scholarship and practice."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、医薬品の流通は薬局に限定されるものが多く、処方薬は薬局でのみ交付できるなど、医薬品法が販売の形を厳格に定める。",
     "en": "In Germany, many medicines may be dispensed only through pharmacies — prescription medicines exclusively so — with the Medicines Act strictly shaping how drugs are sold."
    },
    "source": "https://www.gesetze-im-internet.de/amg_1976/__43.html"
   }
  ],
  "links": [
   {
    "u": "../medicine-guide/",
    "ja": "お薬ガイド",
    "en": "MEDICINE"
   }
  ]
 },
 {
  "id": "work-bankruptcy",
  "scene": "work",
  "motif": "restart",
  "law": "破産法",
  "lawName": {
   "ja": "破産法",
   "en": "Bankruptcy Act",
   "ko": "파산법",
   "zh": "破产法",
   "zht": "破產法",
   "es": "Ley de Quiebra",
   "fr": "Loi sur la faillite",
   "de": "Insolvenzgesetz",
   "pt": "Lei da Falência",
   "it": "Legge fallimentare"
  },
  "articleLabel": {
   "ja": "第248条・第252条",
   "en": "Arts. 248 & 252",
   "ko": "제248조·제252조",
   "zh": "第248条·第252条",
   "zht": "第248條·第252條",
   "es": "arts. 248 y 252",
   "fr": "art. 248 et 252",
   "de": "Art. 248 und 252",
   "pt": "arts. 248 e 252",
   "it": "artt. 248 e 252"
  },
  "quote": "裁判所は、破産者について、次の各号に掲げる事由のいずれにも該当しない場合には、免責許可の決定をする。",
  "enTitle": "Bankruptcy Act — Petition for a Grant of Discharge / Requirements, etc. for a Grant of Discharge",
  "source": "https://laws.e-gov.go.jp/law/416AC0000000075",
  "title": {
   "ja": "破産と免責",
   "en": "Bankruptcy and discharge",
   "ko": "파산과 면책",
   "zh": "破产与免责",
   "zht": "破產與免責",
   "es": "Quiebra y exoneración",
   "fr": "Faillite et libération",
   "de": "Insolvenz und Restschuldbefreiung",
   "pt": "Falência e exoneração",
   "it": "Fallimento ed esdebitazione"
  },
  "one": {
   "ja": "破産手続のあと、免責が認められれば、原則として借金の支払責任から解放される。ただし税金など免れない債務もある。",
   "en": "After bankruptcy proceedings, a court discharge frees you, in principle, from repaying your debts — though some, like taxes, can never be discharged.",
   "ko": "파산 절차 뒤에 법원의 면책이 있으면 원칙적으로 빚을 갚지 않아도 됩니다. 다만 세금 같은 일부 빚은 면책되지 않습니다.",
   "zh": "破产程序之后，法院的免责原则上使你不再需要偿还债务——但税款等有些债务永远不能免除。",
   "zht": "破產程序之後，法院的免責原則上使你不再需要償還債務——但稅款等有些債務永遠不能免除。",
   "es": "Tras el procedimiento de quiebra, una exoneración judicial te libera, en principio, de devolver tus deudas, aunque algunas, como los impuestos, nunca se exoneran.",
   "fr": "Après la procédure de faillite, une libération judiciaire vous affranchit, en principe, de rembourser vos dettes — même si certaines, comme les impôts, ne peuvent jamais être libérées.",
   "de": "Nach dem Insolvenzverfahren befreit eine gerichtliche Restschuldbefreiung Sie im Prinzip von der Rückzahlung Ihrer Schulden — manche, wie Steuern, können jedoch nie erlassen werden.",
   "pt": "Após o processo de falência, uma exoneração judicial liberta-o, em princípio, de devolver as suas dívidas — embora algumas, como os impostos, nunca possam ser exoneradas.",
   "it": "Dopo la procedura fallimentare, un'esdebitazione giudiziale ti libera, in principio, dal ripagare i tuoi debiti — anche se alcuni, come le tasse, non possono mai essere esdebitati."
  },
  "story": {
   "ja": "事業の失敗で多額の借金を抱え、返済の見通しが立たなくなった。破産法の免責制度は、財産を隠すなどの不許可事由がなければ、裁判所が免責を許可し、再出発の機会を与える仕組み。税金や養育費など、免責されても残る債権（非免責債権）があることには注意が必要です。",
   "en": "A failed business leaves debts far beyond any prospect of repayment. The Bankruptcy Act's discharge system lets the court release the debtor — absent misconduct such as hiding assets — and grants a fresh start. Note that some claims survive discharge: taxes, child support and others are non-dischargeable."
  },
  "view": {
   "ja": "免責制度の思想的源流は、借金で一生を縛ることをやめ『正直な債務者』に再挑戦の機会を与える、19世紀の英米法にある。日本では大正時代の旧破産法から免責の萌芽があり、現行破産法（2004年）で中核制度になった。破産を『人生の終わり』ではなく『経済の再起動』と位置づけるかどうかは、社会の失敗観を映す鏡である。",
   "en": "Discharge descends from a 19th-century Anglo-American idea: stop binding a person to debt for life and give the 'honest debtor' another chance. Japan saw early forms in its Taishō-era Bankruptcy Act, and discharge became central in the current 2004 Act. Whether bankruptcy means the end of a life or a reboot of an economic one mirrors a society's view of failure."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、免責を受けるには差押え可能な収入を3年間、裁判所の選ぶ管財人に譲渡する期間を経る必要がある。",
     "en": "In Germany, discharge requires passing through a period — 3 years — in which attachable income is assigned to a trustee appointed by the court."
    },
    "source": "https://www.gesetze-im-internet.de/inso/__287.html"
   },
   {
    "c": "US",
    "text": {
     "ja": "米国では、過去8年以内に始まった破産事件で免責を受けたことがあると、新たな免責は認められないと連邦法が定める。",
     "en": "In the United States, federal law denies a new discharge if the debtor received one in a case that began within the previous 8 years."
    },
    "source": "https://uscode.house.gov/us/usc/t11/s727"
   }
  ]
 },
 {
  "id": "work-dismiss",
  "scene": "work",
  "motif": "door",
  "law": "労働契約法",
  "lawName": {
   "ja": "労働契約法",
   "en": "Labor Contracts Act",
   "ko": "노동계약법",
   "zh": "劳动合同法",
   "zht": "勞動合約法",
   "es": "Ley de Contratos Laborales",
   "fr": "Loi sur les contrats de travail",
   "de": "Arbeitsvertragsgesetz",
   "pt": "Lei dos Contratos de Trabalho",
   "it": "Legge sui contratti di lavoro"
  },
  "articleLabel": {
   "ja": "第16条",
   "en": "Art. 16",
   "ko": "제16조",
   "zh": "第16条",
   "zht": "第16條",
   "es": "art. 16",
   "fr": "art. 16",
   "de": "Art. 16",
   "pt": "art. 16",
   "it": "art. 16"
  },
  "quote": "解雇は、客観的に合理的な理由を欠き、社会通念上相当であると認められない場合は、その権利を濫用したものとして、無効とする。",
  "enTitle": "Labor Contracts Act — Dismissal",
  "source": "https://laws.e-gov.go.jp/law/419AC0000000128",
  "title": {
   "ja": "解雇のルール",
   "en": "The rules of dismissal",
   "ko": "해고의 규칙",
   "zh": "解雇的规则",
   "zht": "解僱的規則",
   "es": "Las reglas del despido",
   "fr": "Les règles du licenciement",
   "de": "Die Regeln der Kündigung",
   "pt": "As regras do despedimento",
   "it": "Le regole del licenziamento"
  },
  "one": {
   "ja": "解雇は、合理的な理由がなく社会通念上相当でなければ、権利の濫用として無効になる。",
   "en": "A dismissal lacking objectively reasonable grounds, or not proper in light of social convention, is void as an abuse of rights.",
   "ko": "객관적으로 합리적인 이유가 없거나 사회 통념상 적절하지 않은 해고는 권리 남용으로 무효입니다.",
   "zh": "缺乏客观合理理由、或按社会通念不适当的解雇，作为权利滥用而无效。",
   "zht": "缺乏客觀合理理由、或按社會通念不適當的解僱，作為權利濫用而無效。",
   "es": "Un despido sin motivos objetivamente razonables, o impropio según las convenciones sociales, es nulo por abuso de derecho.",
   "fr": "Un licenciement dépourvu de motifs objectivement raisonnables, ou impropre au regard des conventions sociales, est nul comme abus de droit.",
   "de": "Eine Kündigung ohne objektiv vernünftige Gründe oder eine nach gesellschaftlichen Maßstäben unangemessene Kündigung ist als Rechtsmissbrauch nichtig.",
   "pt": "Um despedimento sem motivos objetivamente razoáveis, ou impróprio à luz das convenções sociais, é nulo como abuso de direito.",
   "it": "Un licenziamento privo di motivi oggettivamente ragionevoli, o improprio alla luce delle convenzioni sociali, è nullo come abuso di diritto."
  },
  "story": {
   "ja": "ある日突然『明日から来なくていい』と告げられた。でも日本の法律では、会社は自由に首を切れない。能力不足や勤務態度の問題でも、指導や配置転換などの努力なしの一方的な解雇は、労働契約法16条で無効と判断されやすい。解雇予告（30日前）や予告手当のルールも別にあります。",
   "en": "One day you are suddenly told, 'Don't come in tomorrow.' Under Japanese law, an employer cannot fire at will. Even for poor performance, a unilateral dismissal without guidance or reassignment efforts is likely void under Article 16 of the Labour Contract Act. Separate rules require 30 days' notice or pay in lieu."
  },
  "view": {
   "ja": "解雇権濫用法理は、もともと条文ではなく1970年代の最高裁判例が作り上げたルールで、2003年に労働基準法へ、2007年に労働契約法16条へと明文化された。判例→法律という日本法の進化の典型例。背景には終身雇用を前提とした雇用慣行があり、『解雇の金銭解決』を導入すべきかという議論は今も続いている。",
   "en": "The abuse-of-dismissal doctrine began not as statute but as Supreme Court case law of the 1970s, later codified in the Labour Standards Act in 2003 and as Article 16 of the Labour Contract Act in 2007 — a textbook case of judge-made law becoming statute. Behind it lies lifetime-employment practice, and debate over introducing monetary settlement for dismissal continues today."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、勤続6か月を超えた労働者の解雇は、社会的に正当でない場合は無効になると解雇保護法が定める。",
     "en": "In Germany, the Dismissal Protection Act makes a dismissal of an employee with over 6 months' service invalid if it is socially unjustified."
    },
    "source": "https://www.gesetze-im-internet.de/kschg/__1.html"
   },
   {
    "c": "UK",
    "text": {
     "ja": "英国では、不当解雇の申立てには原則として2年以上の継続勤務が必要と雇用権利法が定めている。",
     "en": "In the United Kingdom, the Employment Rights Act generally requires at least 2 years' continuous service to bring an unfair-dismissal claim."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1996/18/section/108"
   }
  ]
 },
 {
  "id": "work-guarantee",
  "scene": "work",
  "motif": "seal",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第446条・第465条の6",
   "en": "Arts. 446 & 465-6",
   "ko": "제446조·제465-6조",
   "zh": "第446条·第465-6条",
   "zht": "第446條·第465-6條",
   "es": "arts. 446 y 465-6",
   "fr": "art. 446 et 465-6",
   "de": "Art. 446 und 465-6",
   "pt": "arts. 446 e 465-6",
   "it": "artt. 446 e 465-6"
  },
  "quote": "保証人は、主たる債務者がその債務を履行しないときに、その履行をする責任を負う。",
  "enTitle": "Civil Code — Responsibility, etc. of Guarantors / Preparation of a Notarized Deed and Effect of a Guarantee",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "保証人になる前に",
   "en": "Before you guarantee someone's debt",
   "ko": "타인의 빚을 보증하기 전에",
   "zh": "为他人债务担保之前",
   "zht": "為他人債務擔保之前",
   "es": "Antes de avalar la deuda de alguien",
   "fr": "Avant de garantir la dette de quelqu'un",
   "de": "Bevor Sie für fremde Schulden bürgen",
   "pt": "Antes de garantir a dívida de alguém",
   "it": "Prima di garantire il debito di qualcuno"
  },
  "one": {
   "ja": "保証人は、借りた本人が払えないとき代わりに払う責任を負う。事業の借金の個人保証は、公正証書なしでは効力がない。",
   "en": "A guarantor must pay when the borrower cannot. For business loans, a personal guarantee has no effect unless declared before a notary in advance.",
   "ko": "보증인은 채무자가 갚지 못하면 대신 갚아야 합니다. 사업 대출의 개인 보증은 미리 공증인 앞에서 의사 표시를 하지 않으면 효력이 없습니다.",
   "zh": "债务人不能偿还时，保证人必须代为偿还。经营性贷款的个人保证，须事先在公证人面前作出意思表示才有效。",
   "zht": "債務人不能償還時，保證人必須代為償還。經營性貸款的個人保證，須事先在公證人面前作出意思表示才有效。",
   "es": "El avalista debe pagar cuando el deudor no puede. En préstamos empresariales, el aval personal no surte efecto si no se declara antes ante notario.",
   "fr": "Le garant doit payer lorsque l'emprunteur ne le peut pas. Pour les prêts d'entreprise, une garantie personnelle n'a d'effet que si elle est déclarée à l'avance devant notaire.",
   "de": "Ein Bürge muss zahlen, wenn der Kreditnehmer nicht kann. Bei Geschäftskrediten ist eine persönliche Bürgschaft wirkungslos, wenn sie nicht vorher vor einem Notar erklärt wurde.",
   "pt": "O fiador deve pagar quando o devedor não pode. Nos empréstimos empresariais, uma garantia pessoal não produz efeito se não for declarada antecipadamente perante notário.",
   "it": "Il garante deve pagare quando il debitore non può. Per i prestiti aziendali, una garanzia personale non ha effetto se non dichiarata in anticipo davanti a un notaio."
  },
  "story": {
   "ja": "友人に『名前だけ貸して』と頼まれ、借金の保証人になりかけた。保証契約は書面でしなければ無効（民法446条3項）。さらに事業用の借金では、保証する意思を公正証書で示していないと効力が生じません（465条の6）。軽い気持ちの保証が人生を左右してきた歴史への、法律の答えです。",
   "en": "A friend asks you to 'just lend your name' as guarantor for a loan. A guarantee is void unless in writing (Civil Code Art. 446(3)). For business loans, it has no effect at all unless your intent was declared in a notarial deed beforehand (Art. 465-2-6 lineage: Art. 465-6). The law's answer to a history of lives ruined by casual guarantees."
  },
  "view": {
   "ja": "『保証人』は日本の金融慣行の影の主役で、自己破産の大きな原因にもなってきた。2020年施行の改正民法は、事業用融資の個人保証に公正証書を必須とし、根保証には極度額の定めを義務づけた。公証人の前で一度立ち止まらせる仕組みは、『情に流される契約』への制度的なブレーキとして、法学の世界で高く評価されている。",
   "en": "The guarantor is a shadow protagonist of Japanese finance — and a leading cause of personal bankruptcies. The Civil Code reform in force since 2020 requires a notarial deed for personal guarantees of business loans and a maximum amount for revolving guarantees. Making people pause before a notary is an institutional brake on contracts signed out of sentiment, praised by legal scholars."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、保証契約は書面でしなければならず、電子的な形式での保証の意思表示は認められないと民法典が定める。",
     "en": "In Germany, a guarantee contract must be in writing, and the Civil Code does not allow the declaration of guarantee in electronic form."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__766.html"
   }
  ]
 },
 {
  "id": "work-interest",
  "scene": "work",
  "motif": "coin",
  "law": "利息制限法",
  "lawName": {
   "ja": "利息制限法",
   "en": "Interest Rate Restriction Act",
   "ko": "이자제한법",
   "zh": "利息限制法",
   "zht": "利息限制法",
   "es": "Ley de Restricción de los Tipos de Interés",
   "fr": "Loi sur la limitation des taux d'intérêt",
   "de": "Zinsbegrenzungsgesetz",
   "pt": "Lei de Restrição das Taxas de Juro",
   "it": "Legge sulla limitazione dei tassi di interesse"
  },
  "articleLabel": {
   "ja": "第1条",
   "en": "Art. 1",
   "ko": "제1조",
   "zh": "第1条",
   "zht": "第1條",
   "es": "art. 1",
   "fr": "art. 1",
   "de": "Art. 1",
   "pt": "art. 1",
   "it": "art. 1"
  },
  "quote": "金銭を目的とする消費貸借における利息の契約は、その金額が元本の額に応じ次の各号に定める利率により計算した金額を超えるときは、その超過部分について、無効とする。",
  "enTitle": "Interest Rate Restriction Act — Limitation on Interest",
  "source": "https://laws.e-gov.go.jp/law/329AC0000000100",
  "title": {
   "ja": "利息の上限",
   "en": "Caps on interest",
   "ko": "이자의 상한",
   "zh": "利息的上限",
   "zht": "利息的上限",
   "es": "Topes a los intereses",
   "fr": "Plafonds des intérêts",
   "de": "Zinsobergrenzen",
   "pt": "Limites aos juros",
   "it": "Limiti agli interessi"
  },
  "one": {
   "ja": "お金を貸す利息には上限がある。年20%（少額）〜15%（100万円以上）。超えた部分は無効。",
   "en": "Interest on loans is capped: 20% a year for small loans, down to 15% for loans of ¥1 million or more. Anything above the cap is void.",
   "ko": "대출 이자에는 상한이 있습니다. 소액은 연 20%, 100만 엔 이상은 연 15%까지입니다. 상한을 넘는 부분은 무효입니다.",
   "zh": "贷款利息有上限：小额贷款年利率20%，100万日元以上降至15%。超过上限的部分无效。",
   "zht": "貸款利息有上限：小額貸款年利率20%，100萬日元以上降至15%。超過上限的部分無效。",
   "es": "Los intereses de los préstamos tienen tope: 20% anual en préstamos pequeños, hasta 15% en préstamos de un millón de yenes o más. Lo que supere el tope es nulo.",
   "fr": "Les intérêts des prêts sont plafonnés : 20 % par an pour les petits prêts, jusqu'à 15 % pour les prêts d'un million de yens ou plus. Tout ce qui dépasse le plafond est nul.",
   "de": "Kreditzinsen sind gedeckelt: 20 % pro Jahr bei kleinen Krediten, bis hinab zu 15 % bei Krediten von 1 Million Yen oder mehr. Alles über der Obergrenze ist nichtig.",
   "pt": "Os juros dos empréstimos têm um teto: 20% ao ano para empréstimos pequenos, até 15% para empréstimos de um milhão de ienes ou mais. Tudo o que exceda o teto é nulo.",
   "it": "Gli interessi sui prestiti hanno un tetto: 20% annuo per i piccoli prestiti, fino al 15% per prestiti da un milione di yen o più. Tutto ciò che supera il tetto è nullo."
  },
  "story": {
   "ja": "知人に頼まれ、年利30%という条件でお金を貸す約束をしてしまった。利息制限法1条は、元本の額に応じて上限金利を定め、上限を超える利息の約束は無効とします。消費者金融などの貸金業には、さらに別の法律（貸金業法）の規制も重なります。",
   "en": "An acquaintance asks you to lend money at 30% annual interest. Article 1 of the Interest Rate Restriction Act caps rates by principal size and voids any agreement above the cap. Professional moneylenders face further regulation under the Money Lending Business Act on top of this."
  },
  "view": {
   "ja": "利息の上限は古代ローマや中世の教会法にも見られる、人類最古級の金融ルール。日本の利息制限法は1877年（明治10年）に生まれ、現行法は1954年の制定。2006〜2010年の貸金業法改正では、出資法の上限（旧29.2%）とのあいだにあった『グレーゾーン金利』が廃止され、多重債務問題への社会的回答となった。金利の線引きは、信用の自由と生活の防衛の境界線である。",
   "en": "Interest caps are among humanity's oldest financial rules, found in ancient Rome and medieval canon law. Japan's first cap dates to 1877, and the current Act to 1954. The 2006–2010 moneylending reforms abolished the 'grey-zone interest' between this Act and the old 29.2% ceiling of another statute — a social answer to the multiple-debt crisis. The interest line is the border between freedom of credit and defence of livelihood."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、法定利率は年4パーセントと民法典が定め、日本のような市場連動の変動制は採られていない。",
     "en": "In Germany, the Civil Code fixes the statutory interest rate at 4% a year — there is no market-linked floating system like Japan's."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__246.html"
   }
  ]
 },
 {
  "id": "work-leave",
  "scene": "work",
  "motif": "cal",
  "law": "労働基準法",
  "lawName": {
   "ja": "労働基準法",
   "en": "Labor Standards Act",
   "ko": "노동기준법",
   "zh": "劳动标准法",
   "zht": "勞動標準法",
   "es": "Ley de Normas Laborales",
   "fr": "Loi sur les normes du travail",
   "de": "Arbeitsstandards-Gesetz",
   "pt": "Lei das Normas Laborais",
   "it": "Legge sulle norme del lavoro"
  },
  "articleLabel": {
   "ja": "第39条",
   "en": "Art. 39",
   "ko": "제39조",
   "zh": "第39条",
   "zht": "第39條",
   "es": "art. 39",
   "fr": "art. 39",
   "de": "Art. 39",
   "pt": "art. 39",
   "it": "art. 39"
  },
  "quote": "使用者は、その雇入れの日から起算して六箇月間継続勤務し全労働日の八割以上出勤した労働者に対して、継続し、又は分割した十労働日の有給休暇を与えなければならない。",
  "enTitle": "Labor Standards Act — Annual Paid Leave",
  "source": "https://laws.e-gov.go.jp/law/322AC0000000049",
  "title": {
   "ja": "有給休暇",
   "en": "Paid annual leave",
   "ko": "유급 연차휴가",
   "zh": "带薪年休假",
   "zht": "帶薪年休假",
   "es": "Vacaciones anuales pagadas",
   "fr": "Congés annuels payés",
   "de": "Bezahlter Jahresurlaub",
   "pt": "Férias anuais pagas",
   "it": "Ferie annuali retribuite"
  },
  "one": {
   "ja": "半年続けて働き、8割以上出勤したら、10日の有給休暇がもらえる。勤続が長いほど増えていく。",
   "en": "Work continuously for six months with at least 80% attendance, and you earn 10 days of paid annual leave — more as your service lengthens.",
   "ko": "6개월 계속 근무하고 출근율이 80% 이상이면 10일의 유급 연차휴가가 생기고, 근속이 길어질수록 늘어납니다.",
   "zh": "连续工作六个月且出勤率达到80%以上，即可获得10天带薪年休假，工龄越长天数越多。",
   "zht": "連續工作六個月且出勤率達到80%以上，即可獲得10天帶薪年休假，工齡越長天數越多。",
   "es": "Trabaja seis meses seguidos con al menos un 80% de asistencia y ganas 10 días de vacaciones pagadas, y más a medida que crece tu antigüedad.",
   "fr": "Travaillez six mois de suite avec au moins 80 % de présence, et vous gagnez 10 jours de congés annuels payés — davantage à mesure que votre ancienneté grandit.",
   "de": "Arbeiten Sie sechs Monate durchgehend mit mindestens 80 % Anwesenheit, verdienen Sie 10 Tage bezahlten Jahresurlaub — mehr, je länger Ihr Dienst dauert.",
   "pt": "Trabalhe seis meses seguidos com pelo menos 80% de assiduidade e ganha 10 dias de férias anuais pagas — mais à medida que a sua antiguidade cresce.",
   "it": "Lavora sei mesi di seguito con almeno l'80% di presenza e guadagni 10 giorni di ferie annuali retribuite — di più man mano che la tua anzianità cresce."
  },
  "story": {
   "ja": "入社して半年。初めての有給申請に『忙しいから無理』と言われた。でも有給は労働基準法39条が定める労働者の権利で、会社が拒めるのは、ほかの日への変更を求める『時季変更権』だけ。2019年からは、年10日以上の有給がある人に5日分を使わせることが会社の義務にもなりました。",
   "en": "Six months into the job, your first leave request meets 'we're too busy.' But annual leave is a statutory right under Article 39; the employer may only ask you to move the dates, not refuse outright. Since 2019, employers must also ensure workers with 10+ days actually take at least 5 of them."
  },
  "view": {
   "ja": "有給休暇の起源は1936年のILO条約にさかのぼり、日本では1947年の労働基準法で導入された。長く『権利はあるが取りにくい』制度の代表格で、取得率は近年ようやく6割前後まで上がってきた。2019年の取得義務化は、『休むことは個人の権利』から『休ませることは社会の責任』への転換点として、労働法学でも注目される改正だった。",
   "en": "Paid leave traces to a 1936 ILO convention and entered Japanese law with the 1947 Labour Standards Act. Long the emblem of a right that exists but is hard to use, take-up has only recently reached around 60%. The 2019 duty to ensure five days are taken marks a shift scholars note: from rest as an individual right to rest as a social responsibility."
  },
  "world": [
   {
    "c": "EU",
    "text": {
     "ja": "EUでは、すべての労働者に少なくとも4週間の有給年次休暇を認めるよう労働時間指令が加盟国に求めている。",
     "en": "In the European Union, the Working Time Directive requires member states to grant every worker at least 4 weeks of paid annual leave."
    },
    "source": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32003L0088"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、年次休暇は最低24労働日（土曜を含む週6日換算）と連邦休暇法が定め、週5日勤務では20日にあたる。",
     "en": "In Germany, the Federal Leave Act sets annual leave at a minimum of 24 working days on a 6-day-week basis — equivalent to 20 days for a 5-day week."
    },
    "source": "https://www.gesetze-im-internet.de/burlg/__3.html"
   }
  ]
 },
 {
  "id": "work-minwage",
  "scene": "work",
  "motif": "wallet",
  "law": "最低賃金法",
  "lawName": {
   "ja": "最低賃金法",
   "en": "Minimum Wages Act",
   "ko": "최저임금법",
   "zh": "最低工资法",
   "zht": "最低工資法",
   "es": "Ley de Salarios Mínimos",
   "fr": "Loi sur les salaires minimums",
   "de": "Mindestlohngesetz",
   "pt": "Lei dos Salários Mínimos",
   "it": "Legge sui salari minimi"
  },
  "articleLabel": {
   "ja": "第4条",
   "en": "Art. 4",
   "ko": "제4조",
   "zh": "第4条",
   "zht": "第4條",
   "es": "art. 4",
   "fr": "art. 4",
   "de": "Art. 4",
   "pt": "art. 4",
   "it": "art. 4"
  },
  "quote": "使用者は、最低賃金の適用を受ける労働者に対し、その最低賃金額以上の賃金を支払わなければならない。",
  "enTitle": "Minimum Wages Act — Effect of Minimum Wages",
  "source": "https://laws.e-gov.go.jp/law/334AC0000000137",
  "title": {
   "ja": "最低賃金",
   "en": "The minimum wage floor",
   "ko": "최저임금이라는 바닥",
   "zh": "最低工资这条底线",
   "zht": "最低工資這條底線",
   "es": "El suelo del salario mínimo",
   "fr": "Le plancher du salaire minimum",
   "de": "Die Mindestlohn-Untergrenze",
   "pt": "O piso do salário mínimo",
   "it": "Il pavimento del salario minimo"
  },
  "one": {
   "ja": "最低賃金より低い給料の約束は、その部分が無効になり、最低賃金と同額を約束したことになる。",
   "en": "A promise of pay below the minimum wage is void in that part — the contract is read as promising the minimum wage itself.",
   "ko": "최저임금보다 낮은 임금 약속은 그 부분에서 무효이며, 계약은 최저임금 자체를 약속한 것으로 읽힙니다.",
   "zh": "低于最低工资的工资约定在该部分无效——合同会被读作约定了最低工资本身。",
   "zht": "低於最低工資的工資約定在該部分無效——合約會被讀作約定了最低工資本身。",
   "es": "Una promesa de salario por debajo del mínimo es nula en esa parte: el contrato se lee como si prometiera el salario mínimo mismo.",
   "fr": "Une promesse de salaire inférieure au minimum est nulle sur ce point — le contrat se lit comme promettant le salaire minimum lui-même.",
   "de": "Ein Lohnversprechen unter dem Mindestlohn ist in diesem Teil nichtig — der Vertrag wird so gelesen, als verspreche er den Mindestlohn selbst.",
   "pt": "Uma promessa de salário abaixo do mínimo é nula nessa parte — o contrato lê-se como se prometesse o próprio salário mínimo.",
   "it": "Una promessa di salario sotto il minimo è nulla in quella parte — il contratto si legge come se promettesse il salario minimo stesso."
  },
  "story": {
   "ja": "アルバイトの時給が、都道府県の最低賃金を下回っていた。気づいて店長に伝えると差額を支払ってもらえた。最低賃金法4条は、使用者が最低賃金額以上の賃金を払う義務を定め、下回る契約部分を無効とする。地域別に毎年秋ごろ改定されます。",
   "en": "Your part-time hourly wage turns out to be below your prefecture's minimum. You tell the manager and receive the difference. Article 4 of the Minimum Wage Act obliges employers to pay at least the minimum and voids any contract term below it. Regional minimums are revised every year around autumn."
  },
  "view": {
   "ja": "最低賃金制度は、労働者の生存を市場の交渉力だけに委ねないという社会法の思想の象徴。日本では1959年に最低賃金法ができ、当初は業者間協定を認めるなど緩やかな出発だった。近年は政府方針で大幅な引き上げが続き、2025年度は全国加重平均が1,100円台に達した。賃金の『床』をどこに置くかは、経済政策と直結する政治の主題であり続けている。",
   "en": "The minimum wage symbolises social law's idea that survival should not be left to bargaining power alone. Japan's Minimum Wage Act dates to 1959 and began gently, even allowing industry agreements. In recent years, government policy has driven steep rises, and the national weighted average passed the ¥1,100 range in fiscal 2025. Where to set the wage floor remains a theme where law meets economic policy."
  },
  "world": [
   {
    "c": "US",
    "text": {
     "ja": "米国では、連邦の最低賃金は時給7.25ドルと連邦法に明記され、州が上乗せしない限りこの額が下限になる。",
     "en": "In the United States, the federal minimum wage is written into federal law at $7.25 an hour, and that figure is the floor unless a state sets it higher."
    },
    "source": "https://uscode.house.gov/us/usc/t29/s206"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、最低賃金は都道府県別ではなく全国一律の法定額で、政府が法規命令で改定する仕組みになっている。",
     "en": "In Germany, the minimum wage is a single nationwide statutory amount rather than prefecture-by-prefecture, revised by government regulation."
    },
    "source": "https://www.gesetze-im-internet.de/milog/__1.html"
   }
  ]
 },
 {
  "id": "work-overtime",
  "scene": "work",
  "motif": "clock",
  "law": "労働基準法",
  "lawName": {
   "ja": "労働基準法",
   "en": "Labor Standards Act",
   "ko": "노동기준법",
   "zh": "劳动标准法",
   "zht": "勞動標準法",
   "es": "Ley de Normas Laborales",
   "fr": "Loi sur les normes du travail",
   "de": "Arbeitsstandards-Gesetz",
   "pt": "Lei das Normas Laborais",
   "it": "Legge sulle norme del lavoro"
  },
  "articleLabel": {
   "ja": "第32条・第37条",
   "en": "Arts. 32 & 37",
   "ko": "제32조·제37조",
   "zh": "第32条·第37条",
   "zht": "第32條·第37條",
   "es": "arts. 32 y 37",
   "fr": "art. 32 et 37",
   "de": "Art. 32 und 37",
   "pt": "arts. 32 e 37",
   "it": "artt. 32 e 37"
  },
  "quote": "使用者は、労働者に、休憩時間を除き一週間について四十時間を超えて、労働させてはならない。",
  "enTitle": "Labor Standards Act — Working Hours / Premium Wages for Overtime Work, etc.",
  "source": "https://laws.e-gov.go.jp/law/322AC0000000049",
  "title": {
   "ja": "残業と割増賃金",
   "en": "Overtime and premium pay",
   "ko": "초과근무와 할증임금",
   "zh": "加班与加班费",
   "zht": "加班與加班費",
   "es": "Horas extra y recargos",
   "fr": "Heures supplémentaires et majorations",
   "de": "Überstunden und Zuschläge",
   "pt": "Horas extra e acréscimos",
   "it": "Straordinari e maggiorazioni"
  },
  "one": {
   "ja": "労働は原則1日8時間・週40時間まで。それを超えたら25%以上、休日は35%以上の割増賃金がつく。",
   "en": "Work is capped in principle at 8 hours a day and 40 hours a week. Beyond that, premiums apply: at least 25% extra, and 35% or more for holiday work.",
   "ko": "근무는 원칙적으로 하루 8시간, 주 40시간이 상한입니다. 이를 넘으면 최소 25% 할증, 휴일 근무는 35% 이상의 할증이 붙습니다.",
   "zh": "工作时间原则上以每天8小时、每周40小时为上限。超出部分要加付：至少25%，节假日工作则35%以上。",
   "zht": "工作時間原則上以每天8小時、每週40小時為上限。超出部分要加付：至少25%，節假日工作則35%以上。",
   "es": "El trabajo tiene como tope, en principio, 8 horas al día y 40 a la semana. Más allá, se aplican recargos: al menos un 25% extra, y un 35% o más por trabajo en festivo.",
   "fr": "Le travail est plafonné en principe à 8 heures par jour et 40 par semaine. Au-delà, des majorations s'appliquent : au moins 25 % de plus, et 35 % ou plus pour le travail les jours fériés.",
   "de": "Arbeit ist im Prinzip auf 8 Stunden am Tag und 40 in der Woche begrenzt. Darüber hinaus gelten Zuschläge: mindestens 25 % extra und 35 % oder mehr für Feiertagsarbeit.",
   "pt": "O trabalho está limitado, em princípio, a 8 horas por dia e 40 por semana. Para além disso, aplicam-se acréscimos: pelo menos 25% extra, e 35% ou mais pelo trabalho em feriados.",
   "it": "Il lavoro è limitato in principio a 8 ore al giorno e 40 alla settimana. Oltre, si applicano maggiorazioni: almeno il 25% in più, e il 35% o più per il lavoro festivo."
  },
  "story": {
   "ja": "毎日2時間の残業が当たり前の職場。給料明細を見ると、残業分は通常の時給のままだった。労働基準法は、時間外労働に2割5分以上の割増を義務づけ、月60時間を超える残業は5割以上に跳ね上がります。『固定残業代』でも、不足分は請求できます。",
   "en": "Two hours of overtime every day is normal at your workplace, but your payslip shows overtime paid at the plain hourly rate. The Labour Standards Act requires a premium of at least 25% for overtime, rising to 50% beyond 60 hours a month. Even under a 'fixed overtime allowance', any shortfall can be claimed."
  },
  "view": {
   "ja": "労働基準法は1947年、戦後日本の出発点で生まれた。1日8時間労働は、19世紀以来の国際的な労働運動の到達点（1919年のILO第1号条約）を受け継ぐ。2019年の『働き方改革』では、初めて残業時間そのものに罰則つきの上限が設けられた。割増賃金は、長く働かせるほど割高にして長時間労働を経済的に抑える、という設計思想の表れである。",
   "en": "The Labour Standards Act was born in 1947 at postwar Japan's starting line. The 8-hour day inherits the international labour movement's landmark — ILO Convention No. 1 of 1919. The 2019 work-style reform added, for the first time, a penal cap on overtime hours themselves. Premium pay embodies a design idea: make long hours expensive, and economics will restrain them."
  },
  "world": [
   {
    "c": "US",
    "text": {
     "ja": "米国では、週40時間を超える労働には通常賃金の1.5倍以上の支払いが必要と連邦法が定め、日単位の基準はない。",
     "en": "In the United States, federal law requires at least 1.5 times the regular rate for work beyond 40 hours a week, and there is no daily standard."
    },
    "source": "https://uscode.house.gov/us/usc/t29/s207"
   },
   {
    "c": "EU",
    "text": {
     "ja": "EUでは、残業を含む週平均労働時間は48時間を超えてはならないと労働時間指令が加盟国に求めている。",
     "en": "In the European Union, the Working Time Directive requires member states to keep average weekly working time, including overtime, at or below 48 hours."
    },
    "source": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32003L0088"
   }
  ]
 },
 {
  "id": "work-pay",
  "scene": "work",
  "motif": "brief",
  "law": "労働基準法",
  "lawName": {
   "ja": "労働基準法",
   "en": "Labor Standards Act",
   "ko": "노동기준법",
   "zh": "劳动标准法",
   "zht": "勞動標準法",
   "es": "Ley de Normas Laborales",
   "fr": "Loi sur les normes du travail",
   "de": "Arbeitsstandards-Gesetz",
   "pt": "Lei das Normas Laborais",
   "it": "Legge sulle norme del lavoro"
  },
  "articleLabel": {
   "ja": "第24条",
   "en": "Art. 24",
   "ko": "제24조",
   "zh": "第24条",
   "zht": "第24條",
   "es": "art. 24",
   "fr": "art. 24",
   "de": "Art. 24",
   "pt": "art. 24",
   "it": "art. 24"
  },
  "quote": "賃金は、通貨で、直接労働者に、その全額を支払わなければならない。",
  "enTitle": "Labor Standards Act — Payment of Wages",
  "source": "https://laws.e-gov.go.jp/law/322AC0000000049",
  "title": {
   "ja": "給料の払われ方",
   "en": "How wages must be paid",
   "ko": "임금은 어떻게 지급해야 하는가",
   "zh": "工资必须如何支付",
   "zht": "工資必須如何支付",
   "es": "Cómo deben pagarse los salarios",
   "fr": "Comment les salaires doivent être payés",
   "de": "Wie Löhne gezahlt werden müssen",
   "pt": "Como os salários devem ser pagos",
   "it": "Come devono essere pagati i salari"
  },
  "one": {
   "ja": "給料は、現金で、本人に直接、全額を、毎月決まった日に——この5原則が法律で決まっている。",
   "en": "Wages must be paid in cash, directly to the worker, in full, at least monthly on a fixed date — five principles fixed by law.",
   "ko": "임금은 현금으로, 근로자에게 직접, 전액을, 매월 정해진 날짜에 지급해야 합니다. 법이 정한 다섯 가지 원칙입니다.",
   "zh": "工资必须以现金、直接支付给劳动者本人、全额、每月在固定日期支付——这是法律定下的五项原则。",
   "zht": "工資必須以現金、直接支付給勞動者本人、全額、每月在固定日期支付——這是法律定下的五項原則。",
   "es": "Los salarios deben pagarse en efectivo, directamente al trabajador, en su totalidad, al menos una vez al mes en fecha fija: cinco principios fijados por ley.",
   "fr": "Les salaires doivent être payés en espèces, directement au travailleur, en totalité, au moins une fois par mois à date fixe — cinq principes fixés par la loi.",
   "de": "Löhne müssen in bar, direkt an den Arbeitnehmer, in voller Höhe, mindestens monatlich an einem festen Datum gezahlt werden — fünf gesetzlich festgelegte Grundsätze.",
   "pt": "Os salários devem ser pagos em dinheiro, diretamente ao trabalhador, na totalidade, pelo menos mensalmente numa data fixa — cinco princípios fixados por lei.",
   "it": "I salari devono essere pagati in contanti, direttamente al lavoratore, per intero, almeno mensilmente in una data fissa — cinque principi fissati dalla legge."
  },
  "story": {
   "ja": "給料が商品券で支給されたら？　給料日に遅れて払われたら？　労働基準法24条の賃金支払5原則（通貨払い・直接払い・全額払い・毎月1回以上払い・一定期日払い）がこれらを禁じている。天引きできるのは税金や社会保険料など、法令や労使協定に根拠があるものだけです。",
   "en": "What if wages came as gift vouchers, or arrived late? Article 24's five principles of wage payment — in currency, directly, in full, at least monthly, on a fixed date — forbid such practices. Deductions are allowed only where a statute or a labour-management agreement provides the basis, such as taxes and social insurance."
  },
  "view": {
   "ja": "この原則の原点は、19世紀イギリスの『現物給与禁止法（トラック法）』。労働者に自社商品券で給料を払い、割高な社内売店で使わせる搾取への反省から生まれた。日本でも戦前の工場法を経て労働基準法に受け継がれた。近年は銀行振込やデジタル払いが例外として広がり、『直接払い』の姿は時代とともに変わりつつある。",
   "en": "These principles descend from Britain's 19th-century Truck Acts, which banned paying workers in company scrip redeemable only at overpriced company shops. Japan inherited the idea through its prewar Factory Act into the Labour Standards Act. Bank transfers and digital payment have since widened the exceptions, and the shape of 'direct payment' keeps evolving with the times."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、賃金の支払いの際に総額・控除額・手取額などを書いた明細書を渡す権利を雇用権利法が定めている。",
     "en": "In the United Kingdom, the Employment Rights Act guarantees employees an itemised pay statement showing gross pay, deductions and net pay when wages are paid."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1996/18/section/8"
   }
  ]
 },
 {
  "id": "work-food",
  "scene": "work",
  "motif": "shield",
  "law": "食品衛生法",
  "lawName": {
   "ja": "食品衛生法",
   "en": "Food Sanitation Act",
   "ko": "식품위생법",
   "zh": "食品卫生法",
   "zht": "食品衛生法",
   "es": "Ley de Sanidad Alimentaria",
   "fr": "Loi sur l'hygiène alimentaire",
   "de": "Lebensmittelhygienegesetz",
   "pt": "Lei da Higiene Alimentar",
   "it": "Legge sull'igiene alimentare"
  },
  "articleLabel": {
   "ja": "第55条",
   "en": "Art. 55",
   "ko": "제55조",
   "zh": "第55条",
   "zht": "第55條",
   "es": "art. 55",
   "fr": "art. 55",
   "de": "Art. 55",
   "pt": "art. 55",
   "it": "art. 55"
  },
  "quote": "前条に規定する営業を営もうとする者は、厚生労働省令で定めるところにより、都道府県知事の許可を受けなければならない。",
  "enTitle": "Food Sanitation Act — Article 55 (Business license)",
  "source": "https://laws.e-gov.go.jp/law/322AC0000000233",
  "title": {
   "ja": "飲食店の営業許可",
   "en": "The food business licence",
   "ko": "음식점 영업 허가",
   "zh": "餐饮业经营许可",
   "zht": "餐飲業經營許可",
   "es": "La licencia para negocios de alimentación",
   "fr": "La licence d'exploitation alimentaire",
   "de": "Die Gaststättenlizenz",
   "pt": "A licença para negócios de alimentação",
   "it": "La licenza per le attività alimentari"
  },
  "one": {
   "ja": "飲食店などの営業は、都道府県知事の許可制。カウンターの向こう側は、許可と衛生基準で守られている。",
   "en": "Restaurants and similar businesses need a prefectural governor's licence. Behind the counter, permits and hygiene standards stand guard.",
   "ko": "식당 등에는 도도부현지사의 허가가 필요합니다. 카운터 뒤에서는 허가와 위생 기준이 지키고 있습니다.",
   "zh": "餐馆等业态需要都道府县知事的许可。柜台之后，许可与卫生标准在守卫。",
   "zht": "餐館等業態需要都道府縣知事的許可。櫃檯之後，許可與衛生標準在守衛。",
   "es": "Restaurantes y negocios similares necesitan la licencia del gobernador prefectural. Tras el mostrador, los permisos y las normas de higiene hacen guardia.",
   "fr": "Les restaurants et établissements similaires ont besoin d'une licence du gouverneur préfectoral. Derrière le comptoir, permis et normes d'hygiène montent la garde.",
   "de": "Restaurants und ähnliche Betriebe brauchen eine Lizenz des Präfekturgouverneurs. Hinter der Theke wachen Genehmigungen und Hygienestandards.",
   "pt": "Restaurantes e negócios similares precisam de uma licença do governador da prefeitura. Atrás do balcão, licenças e normas de higiene fazem guarda.",
   "it": "Ristoranti e attività simili hanno bisogno di una licenza del governatore prefettizio. Dietro il banco, permessi e norme igieniche fanno la guardia."
  },
  "story": {
   "ja": "バーやカフェで働くとき、店の壁のどこかに営業許可証が掲げられている。食品衛生法55条は、飲食店営業などに都道府県知事の許可を求め、施設が基準に合えば許可しなければならないと定めます。2021年改正では許可業種が見直され、届出制の業種も整理されました。",
   "en": "Work in a bar or café and somewhere on the wall hangs a business licence. Article 55 of the Food Sanitation Act requires a governor's licence for businesses such as restaurants, and says the licence must be granted when the facility meets the standards. The 2021 reform reorganised which trades need licences and which need only notification."
  },
  "view": {
   "ja": "食品衛生法は1947年、戦後の食糧事情の中で生まれた公衆衛生の基幹法。食中毒の防止という目的のために、営業許可・施設基準・食品衛生責任者という仕組みを積み上げてきた。2018年改正ではHACCP（危害分析に基づく衛生管理）が制度化され、許可制の条文の背後にある『予防の科学』が法律に書き込まれた転換点だった。",
   "en": "The Food Sanitation Act of 1947 is the backbone of public-health law, built amid postwar food scarcity. To prevent food poisoning it layered licences, facility standards and hygiene supervisors. The 2018 reform institutionalised HACCP — hazard-analysis-based hygiene management — writing the science of prevention into the law behind articles like this one."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、食品事業は食品安全法のもとで規制され、事業の登録と衛生基準の遵守が求められる。",
     "en": "In the United Kingdom, food businesses are regulated under the Food Safety Act 1990, with registration and hygiene standards required."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1990/16"
   }
  ],
  "links": [
   {
    "u": "../cocktails/",
    "ja": "カクテルの間",
    "en": "COCKTAILS"
   }
  ]
 },
 {
  "id": "work-liquor",
  "scene": "work",
  "motif": "vase",
  "law": "酒税法",
  "lawName": {
   "ja": "酒税法",
   "en": "Liquor Tax Act",
   "ko": "주세법",
   "zh": "酒税法",
   "zht": "酒稅法",
   "es": "Ley del Impuesto sobre el Alcohol",
   "fr": "Loi sur la taxe sur les alcools",
   "de": "Alkoholsteuergesetz",
   "pt": "Lei do Imposto sobre o Álcool",
   "it": "Legge sull'imposta sugli alcolici"
  },
  "articleLabel": {
   "ja": "第9条",
   "en": "Art. 9",
   "ko": "제9조",
   "zh": "第9条",
   "zht": "第9條",
   "es": "art. 9",
   "fr": "art. 9",
   "de": "Art. 9",
   "pt": "art. 9",
   "it": "art. 9"
  },
  "quote": "酒類の販売業又は販売の代理業若しくは媒介業をしようとする者は、政令で定める手続により、販売場ごとにその販売場の所在地の所轄税務署長の免許を受けなければならない。ただし、酒類製造者がその製造免許を受けた製造場においてする酒類の販売業及び酒場、料理店その他酒類をもつぱら自己の営業場において飲用に供する業については、この限りでない。",
  "enTitle": "Liquor Tax Act — Article 9 (License for selling liquor)",
  "source": "https://laws.e-gov.go.jp/law/328AC0000000006",
  "title": {
   "ja": "酒を売る免許、出す免許",
   "en": "Licences to sell liquor — and the bar exception",
   "ko": "주류 판매 면허 — 그리고 술집의 예외",
   "zh": "卖酒的许可——以及酒吧的例外",
   "zht": "賣酒的許可——以及酒吧的例外",
   "es": "Licencias para vender alcohol — y la excepción de los bares",
   "fr": "Licences de vente d'alcool — et l'exception des bars",
   "de": "Lizenzen für den Alkoholverkauf — und die Bar-Ausnahme",
   "pt": "Licenças para vender álcool — e a exceção dos bares",
   "it": "Licenze per vendere alcolici — e l'eccezione dei bar"
  },
  "one": {
   "ja": "酒類の販売には税務署長の免許が必要。ただしバーや料理店が店内で飲ませる業は免許の対象外——この線引きが肝。",
   "en": "Selling liquor requires a tax office licence — but bars and restaurants serving drinks on the premises are expressly outside it. That line is the point.",
   "ko": "주류를 팔려면 세무서의 면허가 필요합니다. 그러나 술을 그 자리에서 제공하는 술집과 식당은 명시적으로 그 대상에서 제외됩니다. 그 경계가 핵심입니다.",
   "zh": "销售酒类需要税务署的许可——但在店内提供酒水的酒吧和餐馆被明文排除在外。这条界线正是关键。",
   "zht": "銷售酒類需要稅務署的許可——但在店內提供酒水的酒吧和餐館被明文排除在外。這條界線正是關鍵。",
   "es": "Vender alcohol requiere una licencia de la oficina fiscal, pero los bares y restaurantes que sirven bebidas en el local están expresamente fuera de ella. Esa línea es el punto.",
   "fr": "Vendre de l'alcool exige une licence du bureau des impôts — mais les bars et restaurants servant des boissons sur place en sont expressément exclus. Cette ligne est le point essentiel.",
   "de": "Alkohol zu verkaufen erfordert eine Lizenz des Finanzamts — aber Bars und Restaurants, die Getränke vor Ort servieren, sind ausdrücklich davon ausgenommen. Diese Linie ist der Punkt.",
   "pt": "Vender álcool requer uma licença da repartição fiscal — mas bares e restaurantes que servem bebidas no local estão expressamente fora dela. Essa linha é o ponto.",
   "it": "Vendere alcolici richiede una licenza dell'ufficio fiscale — ma bar e ristoranti che servono bevande sul posto ne sono espressamente esclusi. Quella linea è il punto."
  },
  "story": {
   "ja": "酒屋を開くには酒類販売業免許が要るのに、バーにはその免許がない。酒税法9条1項ただし書が、酒場・料理店など『営業場で飲用に供する業』を免許の対象から外しているからです。バーテンダーの現場は酒税法の外ではなく、条文の線引きの内側に立っている——知るとカウンターの景色が少し変わります。",
   "en": "A liquor shop needs a sales licence, yet a bar has none. The proviso to Article 9(1) of the Liquor Tax Act excludes businesses that serve liquor for consumption on their own premises. The bartender's workplace is not outside the Act — it stands inside the line the text draws, and knowing that changes how the counter looks."
  },
  "view": {
   "ja": "酒税法は税法でありながら、免許制を通じて酒の流通全体を設計してきた。販売免許の要件（人的・場所的・経営基礎の基準）は、長く小売店の需給調整の道具にもなった。ただし書の『飲用に供する業』の除外は、販売と提供を分ける日本独特の線引きで、コンビニのイートインや角打ちのような境界事例のたびに議論を呼ぶ。税の法律が暮らしの風景を形作る好例である。",
   "en": "Though a tax statute, the Liquor Tax Act has designed the whole distribution of alcohol through licensing. Sales-licence criteria long doubled as tools for balancing shop numbers. The proviso excluding on-premises service is a distinctly Japanese line between selling and serving, debated at every borderline case from convenience-store eat-in corners to standing bars. A tax law quietly shaping everyday scenery."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、酒類の販売には拠点ごとの施設免許と個人免許の仕組みがあり、2003年ライセンシング法がその枠組みを定める。",
     "en": "In the United Kingdom, alcohol sales run on premises and personal licences under the framework of the Licensing Act 2003."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2003/17/section/1"
   }
  ],
  "links": [
   {
    "u": "../cocktails/",
    "ja": "カクテルの間",
    "en": "COCKTAILS"
   },
   {
    "u": "../tobacco/",
    "ja": "タバコの間",
    "en": "TOBACCO"
   }
  ]
 },
 {
  "id": "work-underage",
  "scene": "work",
  "motif": "hourglass",
  "law": "二十歳未満ノ者ノ飲酒ノ禁止ニ関スル法律",
  "lawName": {
   "ja": "二十歳未満ノ者ノ飲酒ノ禁止ニ関スル法律",
   "en": "Act Prohibiting Minors from Drinking Alcohol",
   "ko": "미성년자 음주 금지법",
   "zh": "禁止未成年人饮酒法",
   "zht": "禁止未成年人飲酒法",
   "es": "Ley de Prohibición del Consumo de Alcohol por Menores",
   "fr": "Loi interdisant la consommation d'alcool aux mineurs",
   "de": "Gesetz zum Verbot des Alkoholkonsums Minderjähriger",
   "pt": "Lei de Proibição do Consumo de Álcool por Menores",
   "it": "Legge sul divieto di consumo di alcolici per i minori"
  },
  "articleLabel": {
   "ja": "第1条",
   "en": "Art. 1",
   "ko": "제1조",
   "zh": "第1条",
   "zht": "第1條",
   "es": "art. 1",
   "fr": "art. 1",
   "de": "Art. 1",
   "pt": "art. 1",
   "it": "art. 1"
  },
  "quote": "営業者ニシテ其ノ業態上酒類ヲ販売又ハ供与スル者ハ二十歳未満ノ者ノ飲用ニ供スルコトヲ知リテ酒類ヲ販売又ハ供与スルコトヲ得ス",
  "enTitle": null,
  "source": "https://laws.e-gov.go.jp/law/211AC1000000020",
  "title": {
   "ja": "二十歳未満には出さない",
   "en": "Never serve under twenty",
   "ko": "스무 살 미만에게는 절대 제공하지 않기",
   "zh": "绝不向二十岁以下者售酒",
   "zht": "絕不向二十歲以下者售酒",
   "es": "Nunca servir a menores de veinte",
   "fr": "Ne jamais servir les moins de vingt ans",
   "de": "Niemals unter Zwanzig ausschenken",
   "pt": "Nunca servir a menores de vinte",
   "it": "Mai servire i minori di vent'anni"
  },
  "one": {
   "ja": "二十歳未満の飲酒は禁止（1項）。知りながら酒を売ったり出したりすることも禁止（3項）、年齢確認の措置も求められる（4項）。",
   "en": "Drinking under twenty is prohibited (para. 1); knowingly selling or serving alcohol to them is prohibited (para. 3), and age-check measures are required (para. 4).",
   "ko": "스무 살 미만의 음주는 금지되고(제1항), 알면서 술을 팔거나 제공하는 것도 금지되며(제3항), 나이 확인 조치도 필요합니다(제4항).",
   "zh": "二十岁以下饮酒被禁止（第1项）；明知对方未满二十岁仍售酒或供酒被禁止（第3项），并要求采取年龄确认措施（第4项）。",
   "zht": "二十歲以下飲酒被禁止（第1項）；明知對方未滿二十歲仍售酒或供酒被禁止（第3項），並要求採取年齡確認措施（第4項）。",
   "es": "Beber con menos de veinte años está prohibido (apartado 1); vender o servir alcohol sabiéndolo también (apartado 3), y se exigen medidas de comprobación de edad (apartado 4).",
   "fr": "Boire avant vingt ans est interdit (alinéa 1) ; vendre ou servir sciemment de l'alcool à ces personnes est interdit (alinéa 3), et des mesures de vérification de l'âge sont requises (alinéa 4).",
   "de": "Trinken unter zwanzig ist verboten (Abs. 1); wissentlich Alkohol an sie zu verkaufen oder auszuschenken ist verboten (Abs. 3), und Maßnahmen zur Altersprüfung sind erforderlich (Abs. 4).",
   "pt": "Beber antes dos vinte é proibido (n.º 1); vender ou servir álcool conscientemente a essas pessoas é proibido (n.º 3), e são exigidas medidas de verificação da idade (n.º 4).",
   "it": "Bere sotto i vent'anni è vietato (comma 1); vendere o servire consapevolmente alcolici a queste persone è vietato (comma 3), e sono richieste misure di verifica dell'età (comma 4)."
  },
  "story": {
   "ja": "若く見えるお客さんにカクテルを出す前、年齢確認をするのはなぜか。この法律1条3項は『飲用に供することを知りながら』の販売・供与を禁じ、4項は年齢確認などの措置を求めます。カウンターの『身分証を見せてください』は、接客の作法であると同時に、法律の要請です。",
   "en": "Why check ID before serving a cocktail to a young-looking guest? Article 1(3) of this Act forbids selling or serving alcohol knowing it is for an under-twenty drinker, and paragraph (4) calls for age-verification measures. 'May I see your ID?' at the counter is service etiquette and a legal duty at once."
  },
  "view": {
   "ja": "1922年（大正11年）に生まれた、現行法でも最古級の法律のひとつ。片仮名交じりの文語体がそのまま残り、法律の『生きた化石』とも呼ばれる。2022年の成年年齢引下げでも飲酒年齢は二十歳に据え置かれ、法律名も『未成年者飲酒禁止法』から改められた。百年間、若者の健康を守るという一点で社会の合意を保ち続けた稀有な条文である。",
   "en": "Born in 1922, this is among the oldest statutes still in force, its classical literary style preserved like a living fossil. When the age of majority fell in 2022, the drinking age stayed at twenty and the Act was renamed. For a century it has held society's consensus on a single point: protecting the young from alcohol."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、18歳未満への酒類の販売は犯罪とされ、2003年ライセンシング法146条がこれを定める。",
     "en": "In the United Kingdom, selling alcohol to a person under 18 is an offence under section 146 of the Licensing Act 2003."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2003/17/section/146"
   }
  ],
  "links": [
   {
    "u": "../cocktails/",
    "ja": "カクテルの間",
    "en": "COCKTAILS"
   }
  ]
 },
 {
  "id": "work-smoke",
  "scene": "work",
  "motif": "mask",
  "law": "健康増進法",
  "lawName": {
   "ja": "健康増進法",
   "en": "Health Promotion Act",
   "ko": "건강증진법",
   "zh": "健康增进法",
   "zht": "健康增進法",
   "es": "Ley de Promoción de la Salud",
   "fr": "Loi sur la promotion de la santé",
   "de": "Gesundheitsförderungsgesetz",
   "pt": "Lei de Promoção da Saúde",
   "it": "Legge sulla promozione della salute"
  },
  "articleLabel": {
   "ja": "第29条",
   "en": "Art. 29",
   "ko": "제29조",
   "zh": "第29条",
   "zht": "第29條",
   "es": "art. 29",
   "fr": "art. 29",
   "de": "Art. 29",
   "pt": "art. 29",
   "it": "art. 29"
  },
  "quote": "何人も、正当な理由がなくて、特定施設等においては、次の各号に掲げる特定施設等の区分に応じ、当該特定施設等の当該各号に定める場所で喫煙をしてはならない。",
  "enTitle": "Health Promotion Act — Article 29 (Prohibition of smoking in specified facilities, etc.)",
  "source": "https://laws.e-gov.go.jp/law/414AC0000000103",
  "title": {
   "ja": "店内の喫煙ルール",
   "en": "Smoking rules indoors",
   "ko": "실내 흡연 규칙",
   "zh": "室内吸烟规则",
   "zht": "室內吸煙規則",
   "es": "Reglas de fumadores en interiores",
   "fr": "Règles sur le tabac en intérieur",
   "de": "Rauchregeln in Innenräumen",
   "pt": "Regras de fumo em interiores",
   "it": "Regole sul fumo al chiuso"
  },
  "one": {
   "ja": "飲食店などの第二種施設は、喫煙専用室など決められた場所以外の屋内では喫煙禁止。受動喫煙防止の柱の条文。",
   "en": "In restaurants and other type-2 facilities, indoor smoking is banned outside designated rooms such as smoking-only rooms — the pillar rule against passive smoking.",
   "ko": "식당 등 제2종 시설에서는 흡연 전용실 같은 지정된 방 밖의 실내 흡연이 금지됩니다. 간접흡연 방지의 핵심 규칙입니다.",
   "zh": "餐馆等第二种设施内，除吸烟专用室等指定房间外禁止室内吸烟——这是防止被动吸烟的核心规则。",
   "zht": "餐館等第二種設施內，除吸煙專用室等指定房間外禁止室內吸煙——這是防止被動吸煙的核心規則。",
   "es": "En restaurantes y otros establecimientos de tipo 2, fumar en interiores está prohibido fuera de salas designadas, como las salas solo para fumadores: la regla pilar contra el humo ajeno.",
   "fr": "Dans les restaurants et autres établissements de type 2, il est interdit de fumer en intérieur hors des salles désignées, comme les salles réservées aux fumeurs — la règle pilier contre le tabagisme passif.",
   "de": "In Restaurants und anderen Einrichtungen des Typs 2 ist Rauchen in Innenräumen außerhalb ausgewiesener Räume wie Nur-Raucher-Räumen verboten — die Säulenregel gegen Passivrauchen.",
   "pt": "Em restaurantes e outros estabelecimentos do tipo 2, fumar em interiores é proibido fora de salas designadas, como salas só para fumadores — a regra pilar contra o fumo passivo.",
   "it": "Nei ristoranti e in altre strutture di tipo 2, fumare al chiuso è vietato fuori dalle sale designate, come le sale per soli fumatori — la regola pilastro contro il fumo passivo."
  },
  "story": {
   "ja": "バーや居酒屋の入口に『喫煙専用室あり』『店内禁煙』の表示が増えたのは、2020年4月の改正健康増進法の全面施行から。29条は施設の種類ごとに喫煙禁止場所を定め、飲食店（第二種施設）は喫煙専用室等を除いて屋内禁煙が原則になりました。店の空気の設計は、いま法律と二人三脚です。",
   "en": "The 'smoking room available' and 'no smoking inside' signs at bar entrances spread with the full enforcement of the amended Health Promotion Act in April 2020. Article 29 sets no-smoking areas by facility type; for restaurants (type-2 facilities), indoor smoking is in principle banned outside smoking-only rooms. Designing a venue's air is now a joint work of management and law."
  },
  "view": {
   "ja": "受動喫煙対策は、2002年の健康増進法の『努力義務』から始まり、東京オリンピックを前にした2018年改正で罰則つきの規制へ転じた。喫煙専用室・喫煙目的施設（シガーバー等）・既存小規模店の経過措置という複雑な例外設計は、健康保護と営業の自由の調整の跡。タバコの文化史と公衆衛生が交差する、現代的な法分野である。",
   "en": "Passive-smoking rules began as a mere duty of effort in the 2002 Act, then became enforceable regulation in the 2018 reform ahead of the Tokyo Olympics. The intricate exceptions — smoking rooms, smoking-purpose venues such as cigar bars, transitional measures for small existing shops — trace the negotiation between health protection and business freedom: a very modern field where tobacco's cultural history meets public health."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、2006年健康法により職場や飲食店を含む屋内の公共空間が禁煙となり、違反には罰則がある。",
     "en": "In the United Kingdom, the Health Act 2006 made enclosed public spaces, including workplaces and restaurants, smoke-free, with penalties for breaches."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2006/28"
   }
  ],
  "links": [
   {
    "u": "../tobacco/",
    "ja": "タバコの間",
    "en": "TOBACCO"
   },
   {
    "u": "../cocktails/",
    "ja": "カクテルの間",
    "en": "COCKTAILS"
   }
  ]
 },
 {
  "id": "work-hotel",
  "scene": "work",
  "motif": "house",
  "law": "旅館業法",
  "lawName": {
   "ja": "旅館業法",
   "en": "Ryokan Business Act",
   "ko": "여관업법",
   "zh": "旅馆业法",
   "zht": "旅館業法",
   "es": "Ley de Negocios de Ryokan",
   "fr": "Loi sur les établissements ryokan",
   "de": "Ryokan-Betriebsgesetz",
   "pt": "Lei dos Negócios de Ryokan",
   "it": "Legge sulle attività di ryokan"
  },
  "articleLabel": {
   "ja": "第3条",
   "en": "Art. 3",
   "ko": "제3조",
   "zh": "第3条",
   "zht": "第3條",
   "es": "art. 3",
   "fr": "art. 3",
   "de": "Art. 3",
   "pt": "art. 3",
   "it": "art. 3"
  },
  "quote": "旅館業を営もうとする者は、都道府県知事（保健所を設置する市又は特別区にあつては、市長又は区長。第四項を除き、以下同じ。）の許可を受けなければならない。",
  "enTitle": null,
  "source": "https://laws.e-gov.go.jp/law/323AC0000000138",
  "title": {
   "ja": "ホテルを営む許可",
   "en": "The licence to run a hotel",
   "ko": "호텔 영업 허가",
   "zh": "经营旅馆的许可",
   "zht": "經營旅館的許可",
   "es": "La licencia para gestionar un hotel",
   "fr": "La licence pour exploiter un hôtel",
   "de": "Die Lizenz zum Betrieb eines Hotels",
   "pt": "A licença para gerir um hotel",
   "it": "La licenza per gestire un hotel"
  },
  "one": {
   "ja": "旅館・ホテル営業は都道府県知事の許可制。宿泊という『眠りの安全』を、構造設備の基準で支える法律。",
   "en": "Hotels and ryokan operate under a governor's licence. The safety of sleep is underwritten by structural and equipment standards.",
   "ko": "호텔과 료칸은 지사의 허가로 운영됩니다. 잠의 안전은 구조와 설비 기준이 뒷받침합니다.",
   "zh": "酒店和旅馆在知事许可下经营。睡眠的安全由建筑结构与设备标准来保障。",
   "zht": "酒店和旅館在知事許可下經營。睡眠的安全由建築結構與設備標準來保障。",
   "es": "Hoteles y ryokan operan con licencia del gobernador. La seguridad del sueño la respaldan normas de estructura y equipamiento.",
   "fr": "Hôtels et ryokan fonctionnent sous licence du gouverneur. La sécurité du sommeil est garantie par des normes de structure et d'équipement.",
   "de": "Hotels und Ryokan arbeiten unter einer Lizenz des Gouverneurs. Die Sicherheit des Schlafs wird durch Bau- und Ausstattungsstandards gestützt.",
   "pt": "Hotéis e ryokan operam sob licença do governador. A segurança do sono é sustentada por normas de estrutura e equipamento.",
   "it": "Hotel e ryokan operano con licenza del governatore. La sicurezza del sonno è sostenuta da norme di struttura e attrezzature."
  },
  "story": {
   "ja": "ホスピタリティを学ぶ学生が将来立つホテルのロビー。その営業は、旅館業法3条の許可の上に成り立っています。施設の構造設備が政令の基準に合わなければ許可は出ません。フロントの笑顔の背後には、公衆衛生と安全のための静かな仕組みがあるのです。",
   "en": "The hotel lobby where a hospitality student will one day stand operates on a licence under Article 3 of the Ryokan Business Act. If the facility's structure and equipment fail the cabinet-order standards, no licence issues. Behind the front desk's smile sits a quiet machinery of public health and safety."
  },
  "view": {
   "ja": "旅館業法は1948年、旅館の衛生と風紀を整えるために生まれた。許可制の核は『施設の基準』で、客室の面積から換気・採光まで政令が細かく定める。2018年改正では旅館・ホテル営業の統合や民泊（住宅宿泊事業法）との役割分担が進み、無許可営業への罰則も強化された。観光立国と地域の暮らしの間で、宿のあり方を調整し続ける法律である。",
   "en": "The Ryokan Business Act was born in 1948 to order the hygiene and morals of inns. Its licensing core is facility standards, with cabinet orders detailing everything from room size to ventilation and light. The 2018 reform unified the hotel/ryokan categories, divided labour with the private-lodging (minpaku) act, and stiffened penalties for unlicensed operation — a law still mediating between tourism and neighbourhood life."
  },
  "world": [
   {
    "c": "CA",
    "text": {
     "ja": "カナダ・オンタリオ州には宿屋法（Innkeepers Act）があり、宿泊施設の経営者と宿泊客の権利義務を定めている。",
     "en": "In Ontario, Canada, the Innkeepers Act sets out the rights and duties of innkeepers and their guests."
    },
    "source": "https://www.ontario.ca/laws/statute/90i07"
   }
  ],
  "links": [
   {
    "u": "../manner/",
    "ja": "マナーの間",
    "en": "MANNER"
   }
  ]
 },
 {
  "id": "fam-custody",
  "scene": "fam",
  "motif": "child",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第766条・第819条",
   "en": "Arts. 766 & 819",
   "ko": "제766조·제819조",
   "zh": "第766条·第819条",
   "zht": "第766條·第819條",
   "es": "arts. 766 y 819",
   "fr": "art. 766 et 819",
   "de": "Art. 766 und 819",
   "pt": "arts. 766 e 819",
   "it": "artt. 766 e 819"
  },
  "quote": "父母が協議上の離婚をするときは、子の監護をすべき者、父又は母と子との面会及びその他の交流、子の監護に要する費用の分担その他の子の監護について必要な事項は、その協議で定める。この場合においては、子の利益を最も優先して考慮しなければならない。",
  "enTitle": "Civil Code — Determination of Matters Regarding Custody of Children after Divorce / Holder of Parental Authority in Case of Divorce",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "親権と養育費",
   "en": "Parental authority and child support",
   "ko": "친권과 양육비",
   "zh": "亲权与抚养费",
   "zht": "親權與撫養費",
   "es": "Patria potestad y manutención",
   "fr": "Autorité parentale et pension alimentaire",
   "de": "Elterliche Sorge und Kindesunterhalt",
   "pt": "Responsabilidade parental e pensão de alimentos",
   "it": "Responsabilità genitoriale e mantenimento"
  },
  "one": {
   "ja": "離婚するときは、親権者を決め、養育費や面会交流を取り決める。その際いちばん優先されるのは『子の利益』。",
   "en": "On divorce, parents must settle parental authority, child support and visitation — and the child's interests come first, by law.",
   "ko": "이혼할 때 부모는 친권, 양육비, 면접교섭을 정해야 하며, 법에 따라 아이의 이익이 최우선입니다.",
   "zh": "离婚时，父母必须商定亲权、抚养费和探望安排——而且依法以孩子的利益为先。",
   "zht": "離婚時，父母必須商定親權、撫養費和探望安排——而且依法以孩子的利益為先。",
   "es": "Al divorciarse, los padres deben acordar la patria potestad, la manutención y las visitas, y el interés del niño va primero, por ley.",
   "fr": "Lors d'un divorce, les parents doivent régler l'autorité parentale, la pension alimentaire et les visites — et l'intérêt de l'enfant passe d'abord, selon la loi.",
   "de": "Bei einer Scheidung müssen die Eltern elterliche Sorge, Unterhalt und Umgang regeln — und das Wohl des Kindes steht gesetzlich an erster Stelle.",
   "pt": "No divórcio, os pais devem acordar a responsabilidade parental, a pensão de alimentos e as visitas — e o interesse da criança vem primeiro, por lei.",
   "it": "Nel divorzio, i genitori devono accordarsi su responsabilità genitoriale, mantenimento e visite — e l'interesse del bambino viene prima, per legge."
  },
  "story": {
   "ja": "離婚届を出す前に、夫婦で決めなければならないことがある。どちらが親権者になるか、子どもと離れて暮らす親との面会交流、そして養育費の分担。民法766条は協議で定めるよう求め、819条は親権者を父母の一方に定める仕組みを置く。決まらなければ家庭裁判所が判断します。",
   "en": "Before filing for divorce, the couple must decide: who holds parental authority, how the child will see the other parent, and how child-rearing costs are shared. Article 766 requires these be settled by agreement, and Article 819 assigns parental authority to one parent. If they cannot agree, the family court decides."
  },
  "view": {
   "ja": "『子の利益を最も優先』という文言は、2011年の民法改正で766条に書き込まれた。それまでは親の権利の調整が中心だった家族法が、『子どものための制度』へ軸足を移した転換点。養育費の不払いが社会問題となるなか、裁判所は養育費の算定表を公表し、国も立替えや履行確保の議論を進めている。",
   "en": "The phrase 'the child's interests take top priority' was written into Article 766 in the 2011 reform — a turning point as family law shifted its axis from adjusting parents' rights to serving the child. With unpaid child support a persistent social problem, courts publish calculation tables and the state debates advance-payment schemes."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、子に関する判断で裁判所が最優先に考えるのは子の福祉だと児童法が定め、親権の配分が起点にならない。",
     "en": "In the United Kingdom, the Children Act makes the child's welfare the court's paramount consideration — the starting point is not dividing parental rights."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1989/41/section/1"
   },
   {
    "c": "AU",
    "text": {
     "ja": "オーストラリアでは、子に関する裁判を申し立てる前に、まず家族紛争解決（調停）を試みたことを示す証明書が必要だと家族法が定める（60I条）。裁判より話し合いを先に置く「調停文化」を、制度として義務づけた設計である。背景には、1975年の家族法とともに生まれた家庭裁判所の理念——親同士の対立をあおるのではなく、家族の修復を目指す——があり、今も手続の入口を形づくっている。",
     "en": "In Australia, the Family Law Act (s 60I) requires a certificate showing that family dispute resolution — mediation — was attempted before a parenting case may be filed in court. The design makes a \"mediation culture\" compulsory: talk before litigation. Behind it stands the founding ideal of the family court created under the 1975 Act — to repair families rather than inflame parental conflict — still shaping the doorway into the process today."
    },
    "source": "https://www.legislation.gov.au/C2004A00275"
   }
  ]
 },
 {
  "id": "fam-divorce",
  "scene": "fam",
  "motif": "split",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第763条・第770条",
   "en": "Arts. 763 & 770",
   "ko": "제763조·제770조",
   "zh": "第763条·第770条",
   "zht": "第763條·第770條",
   "es": "arts. 763 y 770",
   "fr": "art. 763 et 770",
   "de": "Art. 763 und 770",
   "pt": "arts. 763 e 770",
   "it": "artt. 763 e 770"
  },
  "quote": "夫婦は、その協議で、離婚をすることができる。",
  "enTitle": "Civil Code — Divorce by Agreement / Judicial Divorce",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "離婚の進み方",
   "en": "How divorce proceeds",
   "ko": "이혼은 어떻게 진행되는가",
   "zh": "离婚如何进行",
   "zht": "離婚如何進行",
   "es": "Cómo procede el divorcio",
   "fr": "Comment se déroule le divorce",
   "de": "Wie eine Scheidung abläuft",
   "pt": "Como decorre o divórcio",
   "it": "Come procede il divorzio"
  },
  "one": {
   "ja": "離婚は夫婦の話し合い（協議）が基本。まとまらなければ調停、それでも駄目なら裁判へ進む。",
   "en": "Divorce begins with the couple's own agreement. If that fails, it goes to mediation, and only then to court.",
   "ko": "이혼은 부부 자신의 합의에서 시작합니다. 합의가 안 되면 조정으로, 그다음에야 재판으로 갑니다.",
   "zh": "离婚从夫妻双方自己的协议开始。协议不成则调解，再不成才上法院。",
   "zht": "離婚從夫妻雙方自己的協議開始。協議不成則調解，再不成才上法院。",
   "es": "El divorcio empieza con el acuerdo de la propia pareja. Si fracasa, pasa a mediación, y solo después a los tribunales.",
   "fr": "Le divorce commence par l'accord du couple lui-même. S'il échoue, il passe en médiation, et seulement ensuite devant le tribunal.",
   "de": "Die Scheidung beginnt mit der eigenen Einigung des Paares. Scheitert sie, geht es in die Mediation und erst dann vor Gericht.",
   "pt": "O divórcio começa com o acordo do próprio casal. Se falhar, vai para mediação, e só depois para o tribunal.",
   "it": "Il divorzio comincia con l'accordo della coppia stessa. Se fallisce, va in mediazione, e solo dopo in tribunale."
  },
  "story": {
   "ja": "夫婦の話し合いで離婚の条件がまとまったら、離婚届を出すだけで協議離婚が成立します（民法763条）。養育費や財産分与で揉める場合は家庭裁判所の調停へ。裁判で離婚が認められるには、不貞行為など770条の5つの事由のいずれかが必要です。日本の離婚の約9割は協議離婚です。",
   "en": "If the couple agrees on terms, filing the divorce notice completes a consensual divorce (Art. 763). Disputes over child support or property division go to family-court mediation. A court divorce requires one of the five grounds in Article 770, such as infidelity. About 90% of divorces in Japan are consensual."
  },
  "view": {
   "ja": "協議離婚の届出だけで離婚できる仕組みは、世界的に見ると珍しい日本の特徴。戸籍制度と結びつき、役所の窓口で完結する手軽さがある一方、養育費の取り決めなしに離婚してしまう問題も指摘されてきた。2024年には離婚後の『共同親権』を可能にする改正民法が成立し（2026年施行）、離婚の制度は今も大きく動いている。",
   "en": "Divorce by simple notification is a Japanese peculiarity worldwide, tied to the family-register system: it completes at a municipal office window. Critics note it lets couples divorce without arranging child support. In 2024 an amended Civil Code enabling joint parental authority after divorce was enacted (effective 2026) — divorce law is still moving."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、婚姻が破綻したときに限り離婚でき、別居1年未満では耐え難い苛酷さがある場合だけが例外とされる。",
     "en": "In Germany, divorce is possible only where the marriage has broken down, and separation of under one year qualifies only in cases of unreasonable hardship."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__1565.html"
   },
   {
    "c": "PH",
    "text": {
     "ja": "フィリピンには一般の離婚法がなく、結婚の解消は原則として認められないが、1977年のムスリム身分法典（大統領令1083号）は、ムスリムの結婚についてイスラム法に基づく離婚（タラークなど）を認めている（45条）。一つの国のなかに宗教法と世俗法が併存する「法の多元性」の実例で、多数派のカトリック文化の影響と、少数派の宗教自治が交差する地点にこの法典はある。",
     "en": "The Philippines has no general divorce law, yet the Code of Muslim Personal Laws of 1977 (Presidential Decree No. 1083) permits divorce under Islamic law — such as talaq — for marriages under the Code (Art. 45). It is a working example of legal pluralism, religious law and secular law side by side in one state, standing where the Catholic culture of the majority meets the religious autonomy of a minority."
    },
    "source": "https://www.officialgazette.gov.ph/1977/02/04/presidential-decree-no-1083-s-1977-2/"
   }
  ]
 },
 {
  "id": "fam-guardian",
  "scene": "fam",
  "motif": "shield",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第7条",
   "en": "Art. 7",
   "ko": "제7조",
   "zh": "第7条",
   "zht": "第7條",
   "es": "art. 7",
   "fr": "art. 7",
   "de": "Art. 7",
   "pt": "art. 7",
   "it": "art. 7"
  },
  "quote": "精神上の障害により事理を弁識する能力を欠く常況にある者については、家庭裁判所は、本人、配偶者、四親等内の親族、未成年後見人、未成年後見監督人、保佐人、保佐監督人、補助人、補助監督人又は検察官の請求により、後見開始の審判をすることができる。",
  "enTitle": "Civil Code — Order for Commencement of Guardianship",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "成年後見",
   "en": "Adult guardianship",
   "ko": "성년후견",
   "zh": "成年监护",
   "zht": "成年監護",
   "es": "Tutela de adultos",
   "fr": "Tutelle des adultes",
   "de": "Vormundschaft für Erwachsene",
   "pt": "Tutela de adultos",
   "it": "Tutela degli adulti"
  },
  "one": {
   "ja": "認知症などで判断能力が欠ける状態が続く人には、家庭裁判所が成年後見人を選び、財産と暮らしを守る。",
   "en": "For a person who persistently lacks capacity to make judgements, the family court appoints a guardian to protect their property and daily life.",
   "ko": "판단 능력이 지속적으로 부족한 사람에게는 가정법원이 후견인을 선임해 재산과 일상생활을 지킵니다.",
   "zh": "对持续缺乏判断能力的人，家庭法院会指定监护人，保护其财产与日常生活。",
   "zht": "對持續缺乏判斷能力的人，家庭法院會指定監護人，保護其財產與日常生活。",
   "es": "Para una persona que carece persistentemente de capacidad de juicio, el tribunal de familia nombra un tutor que protege su patrimonio y su vida diaria.",
   "fr": "Pour une personne qui manque durablement de capacité de jugement, le tribunal des affaires familiales nomme un tuteur qui protège son patrimoine et sa vie quotidienne.",
   "de": "Für eine Person, der dauerhaft die Urteilsfähigkeit fehlt, bestellt das Familiengericht einen Vormund, der ihr Vermögen und ihren Alltag schützt.",
   "pt": "Para uma pessoa que carece persistentemente de capacidade de julgamento, o tribunal de família nomeia um tutor que protege o seu património e a sua vida quotidiana.",
   "it": "Per una persona che manca persistentemente di capacità di giudizio, il tribunale della famiglia nomina un tutore che protegge il suo patrimonio e la sua vita quotidiana."
  },
  "story": {
   "ja": "高齢の母が認知症になり、悪質な訪問販売で不要な契約を繰り返してしまった。民法7条の後見開始の審判を家庭裁判所に申し立てると、成年後見人が選ばれ、本人の代わりに契約を取り消したり財産を管理したりできます。本人の判断能力の程度に応じ、補助・保佐の制度もあります。",
   "en": "An elderly mother with dementia keeps signing unnecessary contracts with pushy door-to-door sellers. A petition under Article 7 leads the family court to appoint an adult guardian, who can cancel contracts and manage assets on her behalf. Lighter forms — curatorship and assistance — match different levels of capacity."
  },
  "view": {
   "ja": "成年後見は2000年に、明治以来の『禁治産』制度を改めて生まれた。『準禁治産者』といった差別的な言葉を排し、本人の残存能力を尊重する設計への転換だった。だが利用率は低く、担い手不足や費用負担が課題に。認知症高齢者が増え続ける社会で、判断能力の衰えた人をどう支えるかは、家族法と福祉の境界にある大きな問いである。",
   "en": "Adult guardianship replaced the Meiji-era 'interdiction' system in 2000, dropping stigmatising labels and redesigning support around respecting remaining capacity. Yet uptake stays low, with shortages of guardians and cost concerns. In a society with ever more dementia patients, supporting those whose capacity fades is a major question on the border of family law and welfare."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、本人の意思決定能力はあるものと推定するのが原則で、能力を欠く場合もより制限の少ない方法が優先される。",
     "en": "In the United Kingdom, the principle is that a person is presumed to have capacity, and even where capacity is lacking, the less restrictive option takes priority."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2005/9/section/1"
   }
  ]
 },
 {
  "id": "fam-inherit",
  "scene": "fam",
  "motif": "tree",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第887条・第889条・第900条",
   "en": "Arts. 887 & 889 & 900",
   "ko": "제887조·제889조·제900조",
   "zh": "第887条·第889条·第900条",
   "zht": "第887條·第889條·第900條",
   "es": "arts. 887 y 889 y 900",
   "fr": "art. 887 et 889 et 900",
   "de": "Art. 887 und 889 und 900",
   "pt": "arts. 887 e 889 e 900",
   "it": "artt. 887 e 889 e 900"
  },
  "quote": "被相続人の子は、相続人となる。",
  "enTitle": "Civil Code — Right of Succession of a Child and Substitute Heirs / Right of Succession of Lineal Ascendants and Siblings / Statutory Share in Succession",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "相続の順位と分け方",
   "en": "Who inherits, and how much",
   "ko": "누가, 얼마나 상속하는가",
   "zh": "谁继承，继承多少",
   "zht": "誰繼承，繼承多少",
   "es": "Quién hereda, y cuánto",
   "fr": "Qui hérite, et combien",
   "de": "Wer erbt, und wie viel",
   "pt": "Quem herda, e quanto",
   "it": "Chi eredita, e quanto"
  },
  "one": {
   "ja": "相続人は配偶者が常に加わり、子→親→兄弟姉妹の順。分け方は配偶者と子で半分ずつ、などが法律で決まっている。",
   "en": "A spouse always inherits, joined by children first, then parents, then siblings. The default shares are fixed by law — spouse and children take half each, and so on.",
   "ko": "배우자는 항상 상속하고, 다음으로 자녀, 부모, 형제자매 순입니다. 기본 상속분은 법으로 정해져 있습니다. 배우자와 자녀가 절반씩, 하는 식입니다.",
   "zh": "配偶总是继承人，其次是子女，再次是父母，再次是兄弟姐妹。法定份额由法律定下——配偶与子女各半，依此类推。",
   "zht": "配偶總是繼承人，其次是子女，再次是父母，再次是兄弟姐妹。法定份額由法律定下——配偶與子女各半，依此類推。",
   "es": "El cónyuge siempre hereda, acompañado primero por los hijos, luego los padres, luego los hermanos. Las cuotas por defecto las fija la ley: cónyuge e hijos se llevan la mitad cada uno, y así sucesivamente.",
   "fr": "Le conjoint hérite toujours, rejoint d'abord par les enfants, puis les parents, puis les frères et sœurs. Les parts par défaut sont fixées par la loi — conjoint et enfants prennent chacun la moitié, et ainsi de suite.",
   "de": "Ein Ehepartner erbt immer, hinzu kommen zuerst die Kinder, dann die Eltern, dann die Geschwister. Die gesetzlichen Anteile sind festgelegt — Ehepartner und Kinder nehmen je die Hälfte, und so weiter.",
   "pt": "O cônjuge herda sempre, juntando-se primeiro os filhos, depois os pais, depois os irmãos. As quotas por defeito são fixadas por lei — cônjuge e filhos levam metade cada um, e assim por diante.",
   "it": "Il coniuge eredita sempre, raggiunto prima dai figli, poi dai genitori, poi dai fratelli. Le quote di default sono fissate dalla legge — coniuge e figli prendono metà ciascuno, e così via."
  },
  "story": {
   "ja": "父親が亡くなり、母親と子ども2人が残された。遺言がなければ、民法の法定相続分どおり、母親が2分の1、子どもたちが残りを分ける（900条）。相続人の範囲は、子（887条）、直系尊属、兄弟姉妹（889条）の順で決まり、配偶者は常に相続人（890条）。話し合いで違う分け方もできます。",
   "en": "A father dies, leaving his wife and two children. Without a will, the statutory shares of Article 900 apply: the wife takes one half, the children split the rest. The circle of heirs runs children (Art. 887), then lineal ascendants, then siblings (Art. 889), with the spouse always an heir (Art. 890). The family may agree on a different division."
  },
  "view": {
   "ja": "法定相続分は、遺された家族の生活を守るための『標準仕様』。現在の配偶者優遇の形は1980年の改正で整えられた。背景には、家督相続（長男が家を継ぐ）から均分相続へという、戦後の家族観の大転換がある。2018年には配偶者居住権が新設されるなど、高齢化社会に合わせた相続法の見直しは今も続いている。",
   "en": "Statutory shares are the 'default settings' protecting the family's livelihood. The spouse-favouring shape dates to the 1980 reform; behind it lies the postwar shift from primogeniture — the eldest son inheriting the house — to equal division. The 2018 creation of the spouse's residence right shows inheritance law still adapting to an ageing society."
  },
  "world": [
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、子らに法律上保障される留保分は遺産そのものの持分で、自由に処分できる部分が子の数で変わる。",
     "en": "In France, the reserved portion guaranteed to children is a share of the estate itself, and the freely disposable part varies with the number of children."
    },
    "source": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006435530"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、遺言で外された子らの遺留分は、法定相続分の半分の額を金銭で請求する権利として構成されている。",
     "en": "In Germany, the compulsory share of a child excluded by will is structured as a monetary claim equal to half the value of the statutory share."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__2303.html"
   }
  ]
 },
 {
  "id": "fam-marry",
  "scene": "fam",
  "motif": "rings",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第731条",
   "en": "Art. 731",
   "ko": "제731조",
   "zh": "第731条",
   "zht": "第731條",
   "es": "art. 731",
   "fr": "art. 731",
   "de": "Art. 731",
   "pt": "art. 731",
   "it": "art. 731"
  },
  "quote": "婚姻は、十八歳にならなければ、することができない。",
  "enTitle": "Civil Code — Marriageable Age",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "結婚できる年齢",
   "en": "The age of marriage",
   "ko": "결혼할 수 있는 나이",
   "zh": "结婚年龄",
   "zht": "結婚年齡",
   "es": "La edad para casarse",
   "fr": "L'âge du mariage",
   "de": "Das Heiratsalter",
   "pt": "A idade para casar",
   "it": "L'età per sposarsi"
  },
  "one": {
   "ja": "結婚は男女とも18歳から。2022年に女性の婚姻年齢も16歳から18歳へ引き上げられ、統一された。",
   "en": "Marriage is open to both men and women from age 18. In 2022 the women's age was raised from 16 to 18, unifying the rule.",
   "ko": "결혼은 남녀 모두 18세부터 가능합니다. 2022년에 여성의 나이가 16세에서 18세로 올라가 규칙이 통일됐습니다.",
   "zh": "男女均自18岁起可以结婚。2022年女性的结婚年龄从16岁提高到18岁，规则得以统一。",
   "zht": "男女均自18歲起可以結婚。2022年女性的結婚年齡從16歲提高到18歲，規則得以統一。",
   "es": "El matrimonio está abierto a hombres y mujeres desde los 18 años. En 2022 la edad de las mujeres subió de 16 a 18, unificando la regla.",
   "fr": "Le mariage est ouvert aux hommes comme aux femmes à partir de 18 ans. En 2022, l'âge des femmes a été relevé de 16 à 18 ans, unifiant la règle.",
   "de": "Die Ehe steht Männern und Frauen ab 18 Jahren offen. 2022 wurde das Alter der Frauen von 16 auf 18 angehoben und die Regel vereinheitlicht.",
   "pt": "O casamento está aberto a homens e mulheres a partir dos 18 anos. Em 2022, a idade das mulheres subiu de 16 para 18, unificando a regra.",
   "it": "Il matrimonio è aperto a uomini e donne dai 18 anni. Nel 2022 l'età delle donne è stata alzata da 16 a 18, unificando la regola."
  },
  "story": {
   "ja": "17歳のカップルが『結婚したい』と言っても、今の日本では婚姻届は受理されません。民法731条は婚姻年齢を男女とも18歳と定める。未成年どうしの結婚に親の同意が必要だった仕組みも、成年年齢の引き下げとともに姿を消しました。",
   "en": "A couple of 17-year-olds who want to marry will find their registration refused in today's Japan: Article 731 of the Civil Code sets the marriage age at 18 for both sexes. The old rule requiring parental consent for minors to marry also disappeared when the age of majority fell to 18."
  },
  "view": {
   "ja": "女性だけ16歳だった婚姻年齢の差は、明治民法以来120年以上続いた。背景には『女性の方が成熟が早い』という当時の通念があったが、男女平等の観点から長く批判の対象だった。2022年の統一は、成年年齢18歳への引き下げとセットで行われた、日本の家族法の大転換の一つ。結婚の入口の年齢ひとつにも、社会の価値観の変化が刻まれている。",
   "en": "The gap — 16 for women, 18 for men — lasted over 120 years from the Meiji Civil Code, resting on the era's assumption that girls mature earlier. Long criticised from the standpoint of gender equality, it was unified in 2022 together with lowering the age of majority to 18: a major turn in Japanese family law. Even a single age threshold records a society's changing values."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国（イングランド・ウェールズ）では、2023年まで16歳でも結婚できたが、2022年の法律で18歳に引き上げられた。",
     "en": "In England and Wales, marriage at 16 was possible until 2023, when a 2022 statute raised the age to 18."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2022/28/enacted/data.htm"
   },
   {
    "c": "CA",
    "text": {
     "ja": "カナダでは、連邦法が定める下限は16歳で、16歳未満の者は絶対に結婚できないと市民婚姻法が定めている。",
     "en": "In Canada, federal law sets the floor at 16, and the Civil Marriage Act provides that no person under 16 may marry."
    },
    "source": "https://laws-lois.justice.gc.ca/eng/acts/C-31.5/page-1.html"
   },
   {
    "c": "ZA",
    "text": {
     "ja": "南アフリカでは、1998年の慣習婚承認法が、先住民族の慣習に基づいて結ばれた結婚を国家法上の婚姻として認め、登録の仕組みや配偶者の平等な地位を定めた。アパルトヘイト期に劣位に置かれた慣習法を、憲法のもとで成文法と並ぶ法源として引き上げた転換点であり、「法は一つではない」という多元的な法文化の宣言でもある。",
     "en": "In South Africa, the Recognition of Customary Marriages Act 120 of 1998 recognises marriages concluded under indigenous customary law as marriages in state law, providing for registration and the equal status and capacity of spouses. It was a turning point that raised customary law — subordinated under apartheid — to a source of law standing alongside statute under the Constitution: a declaration that law is not one."
    },
    "source": "https://www.gov.za/documents/recognition-customary-marriages-act"
   }
  ]
 },
 {
  "id": "fam-renounce",
  "scene": "fam",
  "motif": "hourglass",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第915条",
   "en": "Art. 915",
   "ko": "제915조",
   "zh": "第915条",
   "zht": "第915條",
   "es": "art. 915",
   "fr": "art. 915",
   "de": "Art. 915",
   "pt": "art. 915",
   "it": "art. 915"
  },
  "quote": "相続人は、自己のために相続の開始があったことを知った時から三箇月以内に、相続について、単純若しくは限定の承認又は放棄をしなければならない。",
  "enTitle": "Civil Code — Period during which Acceptance or Renunciation Must Be Made",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "相続放棄の3か月",
   "en": "Three months to renounce an inheritance",
   "ko": "상속 포기는 3개월 안에",
   "zh": "三个月内放弃继承",
   "zht": "三個月內放棄繼承",
   "es": "Tres meses para renunciar a una herencia",
   "fr": "Trois mois pour renoncer à une succession",
   "de": "Drei Monate, um ein Erbe auszuschlagen",
   "pt": "Três meses para renunciar a uma herança",
   "it": "Tre mesi per rinunciare a un'eredità"
  },
  "one": {
   "ja": "借金が多い相続は、相続人になったと知ってから3か月以内なら、家庭裁判所で『相続放棄』ができる。",
   "en": "If an inheritance is heavy with debt, you can renounce it at the family court — within three months of learning you are an heir.",
   "ko": "빚이 많은 상속이라면 가정법원에서 포기할 수 있습니다. 자신이 상속인임을 안 때부터 3개월 이내입니다.",
   "zh": "如果继承的遗产债务沉重，可以向家庭法院放弃继承——须在知道自己是继承人之日起三个月内。",
   "zht": "如果繼承的遺產債務沉重，可以向家庭法院放棄繼承——須在知道自己是繼承人之日起三個月內。",
   "es": "Si una herencia viene cargada de deudas, puedes renunciar a ella ante el tribunal de familia, dentro de los tres meses desde que supiste que eras heredero.",
   "fr": "Si une succession est lourde de dettes, vous pouvez y renoncer devant le tribunal des affaires familiales — dans les trois mois suivant le moment où vous avez appris que vous étiez héritier.",
   "de": "Ist ein Erbe schwer mit Schulden belastet, können Sie es beim Familiengericht ausschlagen — innerhalb von drei Monaten, nachdem Sie erfahren haben, dass Sie Erbe sind.",
   "pt": "Se uma herança vem carregada de dívidas, pode renunciar a ela no tribunal de família — dentro dos três meses desde que soube que era herdeiro.",
   "it": "Se un'eredità è carica di debiti, puoi rinunciarvi presso il tribunale della famiglia — entro tre mesi da quando hai saputo di essere erede."
  },
  "story": {
   "ja": "疎遠だった親戚が亡くなり、自分が相続人だと知らされた。財産より借金が多いらしい。民法915条の3か月の期間内に家庭裁判所へ申述すれば、最初から相続人でなかったことになる（相続放棄）。何もせず期間を過ぎると、借金ごと引き継ぐ『単純承認』とみなされるので要注意です。",
   "en": "A distant relative dies and you learn you are an heir — to more debt than assets. File a renunciation with the family court within the three-month period of Article 915, and you are treated as never having been an heir. Do nothing and the period lapses, and you are deemed to have accepted everything, debts included."
  },
  "view": {
   "ja": "相続放棄の3か月（熟慮期間）は、突然の相続で冷静に判断する余裕を与える仕組み。空き家問題や疎遠な親族の相続が増えるなか、相続放棄の申述件数は年々増え、近年は年間29万件を超えた。故人の財産を調べる手段が限られることが課題で、期間の起算点や延長の運用をめぐる議論が続いている。",
   "en": "The three-month deliberation period gives sudden heirs room to think. As inheritances from distant relatives and vacant-house estates grow, renunciation filings have climbed past 290,000 a year recently. Heirs' limited means of investigating an estate remain an issue, and debate continues over when the clock should start."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、相続の放棄ができる期間は、相続の開始を知ってから6週間と民法典が定め、日本の3か月より短い。",
     "en": "In Germany, the Civil Code allows renunciation of an inheritance within 6 weeks of learning of the succession — shorter than Japan's 3 months."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__1944.html"
   }
  ]
 },
 {
  "id": "fam-survival",
  "scene": "fam",
  "motif": "heart",
  "law": "日本国憲法・生活保護法",
  "lawName": {
   "ja": "日本国憲法・生活保護法",
   "en": "Constitution of Japan / Public Assistance Act",
   "ko": "일본국 헌법 / 생활보호법",
   "zh": "日本国宪法 / 生活保护法",
   "zht": "日本國憲法 / 生活保護法",
   "es": "Constitución de Japón / Ley de Asistencia Pública",
   "fr": "Constitution du Japon / Loi sur l'aide publique",
   "de": "Verfassung Japans / Öffentliche-Hilfe-Gesetz",
   "pt": "Constituição do Japão / Lei da Assistência Pública",
   "it": "Costituzione del Giappone / Legge sull'assistenza pubblica"
  },
  "articleLabel": {
   "ja": "憲法第25条・生活保護法第1条",
   "en": "Art. 25 (Constitution); Art. 1 (Public Assistance Act)",
   "ko": "헌법 제25조; 생활보호법 제1조",
   "zh": "宪法第25条；生活保护法第1条",
   "zht": "憲法第25條；生活保護法第1條",
   "es": "art. 25 (Constitución); art. 1 (Ley de Asistencia Pública)",
   "fr": "art. 25 (Constitution) ; art. 1 (Loi sur l'aide publique)",
   "de": "Art. 25 (Verfassung); Art. 1 (Öffentliche-Hilfe-Gesetz)",
   "pt": "art. 25 (Constituição); art. 1 (Lei da Assistência Pública)",
   "it": "art. 25 (Costituzione); art. 1 (Legge sull'assistenza pubblica)"
  },
  "quote": "すべて国民は、健康で文化的な最低限度の生活を営む権利を有する。",
  "enTitle": "Constitution of Japan / Public Assistance Act — Article 25 (no article heading in the official translation) / Purpose (Public Assistance Act, Article 1)",
  "source": "https://laws.e-gov.go.jp/law/321CONSTITUTION",
  "title": {
   "ja": "生存権と生活保護",
   "en": "The right to life and public assistance",
   "ko": "생존권과 생활보호",
   "zh": "生存权与生活保护",
   "zht": "生存權與生活保護",
   "es": "El derecho a la vida y la asistencia pública",
   "fr": "Le droit à la vie et l'aide publique",
   "de": "Das Recht auf Leben und öffentliche Hilfe",
   "pt": "O direito à vida e a assistência pública",
   "it": "Il diritto alla vita e l'assistenza pubblica"
  },
  "one": {
   "ja": "憲法25条は、すべての人に『健康で文化的な最低限度の生活』を保障する。これを具体化したのが生活保護。",
   "en": "Article 25 of the Constitution guarantees everyone a minimum standard of wholesome and cultured living. Public assistance is that promise made concrete.",
   "ko": "헌법 25조는 모든 사람에게 건강하고 문화적인 최저한의 생활을 보장합니다. 생활보호는 그 약속을 구체화한 것입니다.",
   "zh": "宪法第25条保障人人享有健康而有文化的最低限度生活。生活保护正是这一承诺的具体化。",
   "zht": "憲法第25條保障人人享有健康而有文化的最低限度生活。生活保護正是這一承諾的具體化。",
   "es": "El artículo 25 de la Constitución garantiza a todos un nivel mínimo de vida sana y culta. La asistencia pública es esa promesa hecha realidad.",
   "fr": "L'article 25 de la Constitution garantit à chacun un niveau minimum de vie saine et cultivée. L'aide publique est cette promesse rendue concrète.",
   "de": "Artikel 25 der Verfassung garantiert jedem ein Mindestmaß an gesundem und kultiviertem Leben. Die öffentliche Hilfe ist dieses Versprechen, konkret gemacht.",
   "pt": "O artigo 25 da Constituição garante a todos um nível mínimo de vida saudável e culta. A assistência pública é essa promessa tornada concreta.",
   "it": "L'articolo 25 della Costituzione garantisce a tutti un livello minimo di vita sana e colta. L'assistenza pubblica è quella promessa resa concreta."
  },
  "story": {
   "ja": "病気で働けなくなり、貯金も底をついた。そんなとき最後の受け皿になるのが生活保護。憲法25条の生存権を根拠に、生活保護法は、国が困窮の程度に応じて必要な保護を行い、最低限度の生活を保障すると定めます。申請は福祉事務所ででき、要件を満たせば受給できます。",
   "en": "Illness stops you working and your savings run out. Public assistance is the last safety net: grounded in the constitutional right to life, the Public Assistance Act obliges the state to provide protection according to need and guarantee a minimum standard of living. Applications are made at welfare offices."
  },
  "view": {
   "ja": "25条をめぐっては、1967年の朝日訴訟の最高裁判決が有名で、『健康で文化的な最低限度』の具体的水準は立法・行政の判断に委ねられるとされた。一方で生存権は、年金・医療・福祉など社会保障制度全体の憲法的土台でもある。保護率の低さやスティグマ（偏見）の問題は今も議論され、25条は『紙の上の権利』か『生きた権利』かを問い続けている。",
   "en": "Article 25 is famous for the 1967 Asahi case, where the Supreme Court held that the concrete level of a 'minimum standard of living' is largely for the legislature and administration. Yet the right to life is also the constitutional foundation of pensions, healthcare and welfare. Low take-up and stigma remain debated — is Article 25 a right on paper, or a living one?"
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、生活保護にあたる給付は社会法典の生計援助として置かれ、自分の収入や資産で賄えない人に支給される。",
     "en": "In Germany, the equivalent benefit sits in the Social Code as subsistence assistance, paid to those who cannot cover their needs from their own income or assets."
    },
    "source": "https://www.gesetze-im-internet.de/sgb_12/__27.html"
   }
  ]
 },
 {
  "id": "fam-will",
  "scene": "fam",
  "motif": "scroll",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第968条",
   "en": "Art. 968",
   "ko": "제968조",
   "zh": "第968条",
   "zht": "第968條",
   "es": "art. 968",
   "fr": "art. 968",
   "de": "Art. 968",
   "pt": "art. 968",
   "it": "art. 968"
  },
  "quote": "自筆証書によって遺言をするには、遺言者が、その全文、日付及び氏名を自書し、これに印を押さなければならない。",
  "enTitle": "Civil Code — Holographic Wills",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "遺言書の書き方",
   "en": "Writing a valid will",
   "ko": "유효한 유언 쓰기",
   "zh": "写一份有效的遗嘱",
   "zht": "寫一份有效的遺囑",
   "es": "Escribir un testamento válido",
   "fr": "Rédiger un testament valable",
   "de": "Ein gültiges Testament schreiben",
   "pt": "Escrever um testamento válido",
   "it": "Scrivere un testamento valido"
  },
  "one": {
   "ja": "自筆の遺言は、全文・日付・氏名を自分で書き、印を押す。この形式を外すと無効になる。",
   "en": "A handwritten will must be written entirely in your own hand, with the date and your name, and sealed. Miss the form, and it is void.",
   "ko": "자필 유언은 전부 본인의 손으로 쓰고 날짜와 이름을 적어 도장을 찍어야 합니다. 형식을 빠뜨리면 무효입니다.",
   "zh": "自书遗嘱必须全部由本人亲笔书写，写明日期和姓名并盖章。缺了形式要求，遗嘱即无效。",
   "zht": "自書遺囑必須全部由本人親筆書寫，寫明日期和姓名並蓋章。缺了形式要求，遺囑即無效。",
   "es": "Un testamento manuscrito debe estar escrito enteramente de tu puño y letra, con la fecha y tu nombre, y sellado. Si falta la forma, es nulo.",
   "fr": "Un testament manuscrit doit être entièrement écrit de votre main, avec la date et votre nom, et scellé. Si la forme manque, il est nul.",
   "de": "Ein handschriftliches Testament muss vollständig eigenhändig geschrieben sein, mit Datum und Ihrem Namen, und gesiegelt. Fehlt die Form, ist es nichtig.",
   "pt": "Um testamento manuscrito deve ser escrito inteiramente pela sua mão, com a data e o seu nome, e selado. Faltando a forma, é nulo.",
   "it": "Un testamento manoscritto deve essere interamente scritto di tuo pugno, con la data e il tuo nome, e sigillato. Se manca la forma, è nullo."
  },
  "story": {
   "ja": "父が引き出しに遺した手書きの遺言書。ところが日付が『吉日』としか書かれておらず、無効になってしまった。民法968条は、自筆証書遺言に厳格な形式を求めます。2019年からは法務局で遺言書を保管できる制度が始まり、紛失や形式ミスのリスクを減らせるようになりました。",
   "en": "A father leaves a handwritten will in a drawer — but the date reads only 'an auspicious day', and the will is void. Article 968 imposes strict form on holographic wills. Since 2019, a Legal Affairs Bureau safekeeping system lets you deposit a will, reducing risks of loss and formal mistakes."
  },
  "view": {
   "ja": "遺言の厳しい形式は、偽造を防ぎ、本人の真意を確かめるための知恵。一方で、形式ミスで故人の意思が無駄になる矛盾も抱えてきた。2019年改正で財産目録のパソコン作成が認められ、2020年に法務局保管制度が始まった。デジタル化の波は相続の世界にも届き、『書きやすさと確かさ』のバランス探しが続いている。",
   "en": "Strict form for wills is wisdom against forgery, ensuring the testator's true intent — yet it has also voided genuine wishes over technical slips. The 2019 reform allowed computer-printed property inventories, and 2020 brought the Legal Affairs Bureau deposit system. Digitalisation reaches even inheritance, as the search for balance between ease and certainty continues."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、自筆遺言の日付は記載すべきものにとどまり、欠けても時期が他から分かれば直ちに無効にはならない。",
     "en": "In Germany, the date on a handwritten will is only something that should be included; if it is missing but the time can be determined otherwise, the will is not immediately void."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__2247.html"
   },
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、公証人（ノテール）の前で作る「公正証書遺言」が民法典971条に定められ、遺言者が口述し、公証人が書き取って読み上げる。公証人は中世以来のラテン式公証人文化の担い手で、国家から認証の権限を委ねられた法律家として、文書に強い証明力を与える。日本の公証人が主に公正証書の作成を担うのとは、制度の成り立ちが重なるようでいて役割の広がりが違う。",
     "en": "In France, the Civil Code (Art. 971) provides the notarial will: the testator dictates it, and a notaire writes it down and reads it back. The notaire carries the Latin notarial tradition dating to the Middle Ages — a legal professional delegated public authority, whose instruments carry strong evidentiary force. The institution resembles Japan's notaries, yet the breadth of the role, rooted in that history, is quite different."
    },
    "source": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006070721/LEGISCTA000006150547/?anchor=LEGIARTI000006434040#LEGIARTI000006434040"
   }
  ]
 },
 {
  "id": "tort-animal",
  "scene": "tort",
  "motif": "dog",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第718条",
   "en": "Art. 718",
   "ko": "제718조",
   "zh": "第718条",
   "zht": "第718條",
   "es": "art. 718",
   "fr": "art. 718",
   "de": "Art. 718",
   "pt": "art. 718",
   "it": "art. 718"
  },
  "quote": "動物の占有者は、その動物が他人に加えた損害を賠償する責任を負う。ただし、動物の種類及び性質に従い相当の注意をもってその管理をしたときは、この限りでない。",
  "enTitle": "Civil Code — Article 718 (Liability of Possessor of Animals)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "ペットが他人にけがをさせたら",
   "en": "When your pet injures someone",
   "ko": "키우는 동물이 사람을 다치게 하면",
   "zh": "宠物伤人时",
   "zht": "寵物傷人時",
   "es": "Cuando tu mascota hiere a alguien",
   "fr": "Quand votre animal blesse quelqu'un",
   "de": "Wenn Ihr Haustier jemanden verletzt",
   "pt": "Quando o seu animal fere alguém",
   "it": "Quando il tuo animale ferisce qualcuno"
  },
  "one": {
   "ja": "飼っている動物が他人に損害を与えたら、飼い主が賠償責任を負う。きちんと管理していた場合だけ例外。",
   "en": "If an animal you keep injures someone, you as keeper are liable — unless you managed it with the care its nature requires.",
   "ko": "키우는 동물이 사람을 다치게 하면 사육자인 당신이 책임을 집니다. 동물의 성질에 맞는 관리를 했다면 예외입니다.",
   "zh": "饲养的动物伤了人，作为饲养者的你要承担责任——除非你已尽到与其性质相应的管理注意。",
   "zht": "飼養的動物傷了人，作為飼養者的你要承擔責任——除非你已盡到與其性質相應的管理注意。",
   "es": "Si un animal que tienes hiere a alguien, respondes como su cuidador, salvo que lo hayas gestionado con el cuidado que su naturaleza requiere.",
   "fr": "Si un animal que vous gardez blesse quelqu'un, vous répondez en tant que gardien — sauf si vous l'avez géré avec le soin que sa nature exige.",
   "de": "Verletzt ein Tier, das Sie halten, jemanden, haften Sie als Halter — es sei denn, Sie haben es mit der Sorgfalt verwaltet, die seine Natur erfordert.",
   "pt": "Se um animal que guarda ferir alguém, responde como guardião — salvo se o geriu com o cuidado que a sua natureza requer.",
   "it": "Se un animale che custodisci ferisce qualcuno, rispondi come custode — salvo che tu lo abbia gestito con la cura che la sua natura richiede."
  },
  "story": {
   "ja": "散歩中、大型犬がリードを引っ張って通行人に飛びかかり、けがをさせてしまった。民法718条は動物の占有者（飼い主）に賠償責任を定める。動物は言葉で責任を取れないから、危険を引き受けた人間が責任を負うという考え方。ペット保険が普及した背景にも、この責任の重さがあります。",
   "en": "On a walk, your large dog lunges at a passer-by and injures them. Article 718 places liability on the animal's keeper. Because an animal cannot answer for itself, the human who took on its risks bears the responsibility — a weight that helps explain the spread of pet insurance."
  },
  "view": {
   "ja": "718条はローマ法の『動物訴権』にまで遡る古い系譜を持つ。明治の民法起草では、牛馬が中心の農村社会を念頭に置いていたが、現代では都市のペットが主役になった。犬の咬傷事故のほか、逃げたペットが交通事故を招く事例など、動物と人間の共生が密になるほど、この条文の出番は増えている。",
   "en": "Article 718 descends from Roman law's actions for animal damage. The Meiji drafters pictured a farming society of cattle and horses; today the protagonists are city pets. Beyond dog bites, escaped pets causing traffic accidents and more — the denser our coexistence with animals, the more work this article does."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、動物の飼い主の無過失責任が原則で、注意を尽くした免責は職業などに仕える家畜の場合に限られる。",
     "en": "In Germany, an animal keeper's strict liability is the principle, and the due-care exemption is limited to livestock serving a profession or livelihood."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__833.html"
   }
  ]
 },
 {
  "id": "tort-base",
  "scene": "tort",
  "motif": "gavel",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第709条",
   "en": "Art. 709",
   "ko": "제709조",
   "zh": "第709条",
   "zht": "第709條",
   "es": "art. 709",
   "fr": "art. 709",
   "de": "Art. 709",
   "pt": "art. 709",
   "it": "art. 709"
  },
  "quote": "故意又は過失によって他人の権利又は法律上保護される利益を侵害した者は、これによって生じた損害を賠償する責任を負う。",
  "enTitle": "Civil Code — Article 709 (Compensation for Damages Caused by Tort)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "損害賠償の基本",
   "en": "The basics of damages",
   "ko": "손해배상의 기본",
   "zh": "损害赔偿的基础",
   "zht": "損害賠償的基礎",
   "es": "Lo básico de los daños",
   "fr": "Les bases des dommages-intérêts",
   "de": "Die Grundlagen des Schadensersatzes",
   "pt": "O básico dos danos",
   "it": "Le basi dei danni"
  },
  "one": {
   "ja": "わざと、または不注意で、他人の権利を侵害したら、生じた損害を賠償しなければならない。",
   "en": "Harm another's rights intentionally or by negligence, and you must pay for the damage that results.",
   "ko": "고의나 과실로 타인의 권리를 침해하면 그로 인한 손해를 배상해야 합니다.",
   "zh": "故意或过失侵害他人权利，就必须赔偿由此产生的损害。",
   "zht": "故意或過失侵害他人權利，就必須賠償由此產生的損害。",
   "es": "Daña los derechos de otro con intención o por negligencia, y deberás pagar por el daño resultante.",
   "fr": "Nuisez aux droits d'autrui, intentionnellement ou par négligence, et vous devez payer pour le dommage qui en résulte.",
   "de": "Verletzen Sie die Rechte eines anderen vorsätzlich oder fahrlässig, müssen Sie für den daraus entstehenden Schaden zahlen.",
   "pt": "Prejudique os direitos de outro intencionalmente ou por negligência, e deverá pagar pelo dano resultante.",
   "it": "Danneggia i diritti di un altro intenzionalmente o per negligenza, e dovrai pagare per il danno che ne risulta."
  },
  "story": {
   "ja": "自転車に乗っていてスマホを見ていたら、歩行者にぶつかってけがをさせてしまった。治療費や慰謝料は誰が払うのか。民法709条は、故意・過失による権利侵害に損害賠償責任を定める、社会の『ごめんなさい』の基本ルール。交通事故から名誉毀損まで、あらゆる賠償問題の出発点です。",
   "en": "Riding a bicycle while looking at your phone, you hit a pedestrian and injure them. Who pays the medical bills and solatium? Article 709 of the Civil Code — liability for damage caused by intent or negligence — is society's basic rule of 'making it right', the starting point for everything from traffic accidents to defamation."
  },
  "view": {
   "ja": "709条はわずか一行ほどの短い条文だが、日本の不法行為法の全てを背負う要の規定。明治の起草者はフランス民法の影響を受けつつ、『権利侵害』という要件を置いた。後に判例は、法律上保護される利益全般へと対象を広げ、プライバシー侵害など新しい被害にも対応してきた。短い条文が時代に合わせて育つ好例である。",
   "en": "Article 709 is barely a line long, yet it carries the whole of Japanese tort law. Its Meiji drafters, influenced by the French Civil Code, required infringement of a 'right'; case law later widened it to legally protected interests generally, reaching new harms like privacy invasion. A short text that grows with its era."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、不法行為の一般条文が生命・身体・所有権など保護される権利を列挙する形で民法典に置かれている。",
     "en": "In Germany, the general tort provision of the Civil Code takes the form of enumerating the protected rights: life, body, ownership and others."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__823.html"
   },
   {
    "c": "UK",
    "text": {
     "ja": "イギリスには、不法行為の注意義務を一般条文として書いた法典がなく、1932年のドノヒュー対スティーブンソン判決が「隣人への注意義務」という一般原則を判例のなかから打ち立てた。ジンジャービール瓶の中のカタツムリという一つの事件が、製造物責任の出発点になった。条文ではなく判例の積み重ねで法が育つ——英米法の考え方が凝縮された転換点だった。",
     "en": "Britain has no code article stating a general duty of care in tort; instead, the 1932 judgment in Donoghue v Stevenson built the general \"neighbour principle\" out of precedent. A single snail in a bottle of ginger beer became the starting point of product liability. Law growing case by case rather than from a written article — a turning point that condenses the common-law way of thinking."
    },
    "source": "https://www.bailii.org/uk/cases/UKHL/1932/100.html"
   }
  ]
 },
 {
  "id": "tort-building",
  "scene": "tort",
  "motif": "fallsign",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第717条",
   "en": "Art. 717",
   "ko": "제717조",
   "zh": "第717条",
   "zht": "第717條",
   "es": "art. 717",
   "fr": "art. 717",
   "de": "Art. 717",
   "pt": "art. 717",
   "it": "art. 717"
  },
  "quote": "土地の工作物の設置又は保存に瑕疵があることによって他人に損害を生じたときは、その工作物の占有者は、被害者に対してその損害を賠償する責任を負う。",
  "enTitle": "Civil Code — Article 717",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "建物・看板の落下",
   "en": "Falling signs and defective structures",
   "ko": "떨어지는 간판과 결함 있는 구조물",
   "zh": "坠落的招牌与有缺陷的建筑",
   "zht": "墜落的招牌與有缺陷的建築",
   "es": "Letreros que caen y estructuras defectuosas",
   "fr": "Enseignes qui tombent et structures défectueuses",
   "de": "Fallende Schilder und mangelhafte Bauwerke",
   "pt": "Letreiros que caem e estruturas defeituosas",
   "it": "Insegne che cadono e strutture difettose"
  },
  "one": {
   "ja": "建物や看板の欠陥で他人に損害が出たら、まず占有者が、注意を尽くしていたなら所有者が賠償する。",
   "en": "If a defect in a building or sign on land injures someone, the occupier pays first; if the occupier took due care, the owner pays.",
   "ko": "토지 위 건물이나 간판의 결함으로 사람이 다치면 점유자가 먼저 배상하고, 점유자가 주의를 다했다면 소유자가 배상합니다.",
   "zh": "土地上的建筑或招牌有缺陷而伤人时，先由占有人赔偿；占有人已尽注意时，由所有人赔偿。",
   "zht": "土地上的建築或招牌有缺陷而傷人時，先由佔有人賠償；佔有人已盡注意時，由所有人賠償。",
   "es": "Si un defecto en un edificio o un letrero sobre un terreno hiere a alguien, paga primero el ocupante; si el ocupante actuó con el debido cuidado, paga el propietario.",
   "fr": "Si un défaut dans un bâtiment ou une enseigne sur un terrain blesse quelqu'un, l'occupant paie d'abord ; si l'occupant a pris le soin dû, le propriétaire paie.",
   "de": "Verletzt ein Mangel an einem Gebäude oder Schild auf einem Grundstück jemanden, zahlt zuerst der Besitzer; hat der Besitzer die gebotene Sorgfalt walten lassen, zahlt der Eigentümer.",
   "pt": "Se um defeito num edifício ou letreiro sobre um terreno ferir alguém, paga primeiro o ocupante; se o ocupante tomou o devido cuidado, paga o proprietário.",
   "it": "Se un difetto in un edificio o in un'insegna su un terreno ferisce qualcuno, paga prima l'occupante; se l'occupante ha usato la dovuta cura, paga il proprietario."
  },
  "story": {
   "ja": "商店街を歩いていたら、老朽化した看板が落ちてきてけがをした。民法717条の工作物責任は、まず占有者（店）に責任を問い、占有者が防止に必要な注意をしていたときは所有者（建物の持ち主）が責任を負う二段構え。被害者が欠陥の証明で行き詰まらないよう配慮された仕組みです。",
   "en": "Walking through a shopping street, an aged sign falls and injures you. Liability for structures under Article 717 works in two steps: first the occupier (the shop), and if the occupier exercised due care to prevent the harm, the owner. The design keeps victims from being stranded by proof problems."
  },
  "view": {
   "ja": "工作物責任は、被害者に『欠陥があったこと』の立証を求める点で、通常の過失責任と無過失責任の中間に位置づけられる。高度成長期の建設ラッシュと老朽インフラの時代を経て、笹子トンネル天井板落下事故（2012年）のような事例が、その現代的意味を問い直した。老朽化する社会インフラとともに、この条文の重みは増している。",
   "en": "Structure liability sits between negligence and strict liability, asking victims to prove a defect existed. Through the construction rush and into the era of ageing infrastructure, cases like the 2012 Sasako Tunnel ceiling collapse re-asked its modern meaning. As society's infrastructure ages, this article only grows heavier."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、建物の倒壊は設置や維持の欠陥が前提で、占有者が必要な注意を尽くせば免責されると民法典が定める。",
     "en": "In Germany, building-collapse liability presupposes a defect in construction or maintenance, and the possessor is excused if they exercised the necessary care, as the Civil Code provides."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__836.html"
   }
  ]
 },
 {
  "id": "tort-car",
  "scene": "tort",
  "motif": "car",
  "law": "自動車損害賠償保障法",
  "lawName": {
   "ja": "自動車損害賠償保障法",
   "en": "Automobile Liability Security Act",
   "ko": "자동차손해배상보장법",
   "zh": "汽车损害赔偿保障法",
   "zht": "汽車損害賠償保障法",
   "es": "Ley de Garantía de Responsabilidad Automovilística",
   "fr": "Loi sur la garantie de la responsabilité automobile",
   "de": "Kfz-Haftpflichtsicherungsgesetz",
   "pt": "Lei de Garantia da Responsabilidade Automóvel",
   "it": "Legge sulla garanzia della responsabilità automobilistica"
  },
  "articleLabel": {
   "ja": "第3条",
   "en": "Art. 3",
   "ko": "제3조",
   "zh": "第3条",
   "zht": "第3條",
   "es": "art. 3",
   "fr": "art. 3",
   "de": "Art. 3",
   "pt": "art. 3",
   "it": "art. 3"
  },
  "quote": "自己のために自動車を運行の用に供する者は、その運行によつて他人の生命又は身体を害したときは、これによつて生じた損害を賠償する責に任ずる。",
  "enTitle": "Automobile Liability Security Act — Article 3",
  "source": "https://laws.e-gov.go.jp/law/330AC0000000097",
  "title": {
   "ja": "交通事故の運行供用者責任",
   "en": "The car operator's strict liability",
   "ko": "자동차 운행자의 무과실에 가까운 책임",
   "zh": "汽车运行者的严格责任",
   "zht": "汽車運行者的嚴格責任",
   "es": "La responsabilidad objetiva del operador del coche",
   "fr": "La responsabilité stricte de l'exploitant d'une voiture",
   "de": "Die Gefährdungshaftung des Fahrzeughalters",
   "pt": "A responsabilidade objetiva do operador do carro",
   "it": "La responsabilità oggettiva dell'esercente dell'auto"
  },
  "one": {
   "ja": "自動車の運行で人を死傷させたら、車を運行の用に供していた者（運行供用者）が、原則として賠償責任を負う。",
   "en": "If a car's operation kills or injures someone, the person who put the car to use — its operator — is liable in principle.",
   "ko": "자동차 운행으로 사람이 죽거나 다치면, 그 차를 운행에 제공한 사람, 즉 운행자가 원칙적으로 책임을 집니다.",
   "zh": "汽车运行致人死亡或受伤时，把汽车投入运行的人——运行者——原则上要承担责任。",
   "zht": "汽車運行致人死亡或受傷時，把汽車投入運行的人——運行者——原則上要承擔責任。",
   "es": "Si la circulación de un coche mata o hiere a alguien, la persona que puso el coche en uso —su operador— responde en principio.",
   "fr": "Si la circulation d'une voiture tue ou blesse quelqu'un, la personne qui a mis la voiture en usage — son exploitant — répond en principe.",
   "de": "Tötet oder verletzt der Betrieb eines Autos jemanden, haftet im Prinzip die Person, die das Auto in Gebrauch genommen hat — sein Halter.",
   "pt": "Se a circulação de um carro matar ou ferir alguém, a pessoa que pôs o carro em uso — o seu operador — responde em princípio.",
   "it": "Se la circolazione di un'auto uccide o ferisce qualcuno, la persona che ha messo l'auto in uso — il suo esercente — risponde in principio."
  },
  "story": {
   "ja": "家族が運転する車で事故が起き、歩行者がけがをした。運転者だけでなく、車の所有者など『運行供用者』も責任を負うのが自賠法3条。被害者保護のため、通常の過失責任より厳しい仕組みで、免責されるのは『自分も運転者も無過失』などを全て証明できた場合だけです。",
   "en": "A family member driving the family car injures a pedestrian. Under Article 3 of the Automobile Liability Security Act, not only the driver but the operator — typically the owner — is liable. Designed to protect victims, it is stricter than ordinary negligence liability: escape requires proving no fault on anyone's part and no defect in the car."
  },
  "view": {
   "ja": "自賠法は1955年、モータリゼーションの幕開けに生まれた。それまでの過失責任では、被害者が加害者の過失を証明できず泣き寝入りする例が多かった。運行供用者責任と強制保険（自賠責保険）の組み合わせは、『車を使う利益を得る者が、その危険も引き受ける』という報償責任の考え方を制度化したもの。自動運転時代に誰が『運行供用者』か、議論は今も続く。",
   "en": "The Act dates to 1955, at the dawn of motorisation, when victims often failed to prove a driver's negligence and went uncompensated. Operator liability plus compulsory insurance institutionalised the idea that whoever profits from running a car bears its risks. In the age of self-driving cars, who counts as the 'operator' is debated anew."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、自動車の保有者が運行による事故の責任を負い、免責されるのは不可抗力の場合に限られると道路交通法が定める。",
     "en": "In Germany, the Road Traffic Act makes the vehicle's keeper liable for accidents arising from its operation, excused only in cases of force majeure."
    },
    "source": "https://www.gesetze-im-internet.de/stvg/__7.html"
   }
  ]
 },
 {
  "id": "tort-child",
  "scene": "tort",
  "motif": "child",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第714条",
   "en": "Art. 714",
   "ko": "제714조",
   "zh": "第714条",
   "zht": "第714條",
   "es": "art. 714",
   "fr": "art. 714",
   "de": "Art. 714",
   "pt": "art. 714",
   "it": "art. 714"
  },
  "quote": "その責任無能力者を監督する法定の義務を負う者は、その責任無能力者が第三者に加えた損害を賠償する責任を負う。",
  "enTitle": "Civil Code — Article 714",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "子どもの事故と親の責任",
   "en": "Parents' liability for children",
   "ko": "아이에 대한 부모의 책임",
   "zh": "父母对子女的责任",
   "zht": "父母對子女的責任",
   "es": "La responsabilidad de los padres por los hijos",
   "fr": "La responsabilité des parents pour les enfants",
   "de": "Die Haftung der Eltern für Kinder",
   "pt": "A responsabilidade dos pais pelos filhos",
   "it": "La responsabilità dei genitori per i figli"
  },
  "one": {
   "ja": "判断能力のない子どもが他人に損害を与えたら、監督する義務のある親などが代わりに賠償責任を負う。",
   "en": "If a child who lacks capacity to appreciate responsibility harms another, the parent or other legal supervisor bears the liability instead.",
   "ko": "책임 능력을 갖추지 못한 아이가 타인에게 해를 끼치면 부모 등 법적 감독자가 대신 책임을 집니다.",
   "zh": "缺乏责任辨识能力的孩子伤害他人时，由父母或其他法定监督人代替承担责任。",
   "zht": "缺乏責任辨識能力的孩子傷害他人時，由父母或其他法定監督人代替承擔責任。",
   "es": "Si un niño que carece de capacidad para apreciar la responsabilidad daña a otro, el padre u otro supervisor legal soporta la responsabilidad en su lugar.",
   "fr": "Si un enfant dépourvu de la capacité d'apprécier la responsabilité nuit à autrui, le parent ou un autre superviseur légal en porte la responsabilité à sa place.",
   "de": "Schädigt ein Kind, dem die Einsichtsfähigkeit fehlt, einen anderen, trägt der Elternteil oder ein anderer gesetzlicher Aufseher stattdessen die Haftung.",
   "pt": "Se uma criança sem capacidade de apreciar a responsabilidade prejudicar outro, o pai ou outro supervisor legal suporta a responsabilidade em seu lugar.",
   "it": "Se un bambino privo della capacità di apprezzare la responsabilità danneggia un altro, il genitore o un altro supervisore legale ne sopporta la responsabilità al suo posto."
  },
  "story": {
   "ja": "小学生が公園で投げたボールが、通りがかった高齢者に当たって骨折させてしまった。子ども本人は責任能力がないとして賠償責任を負わない場合、その監督義務者である親が民法714条で責任を負います。ただし、監督を怠らなかった場合などは責任を負いません。",
   "en": "A primary school child's ball strikes an elderly passer-by in the park and breaks a bone. If the child lacks capacity and so bears no liability, the parent as supervisor is liable under Article 714 — unless the parent shows supervision was not neglected."
  },
  "view": {
   "ja": "714条の前提にある『責任能力』は条文に明文がなく、判例が作り上げた概念で、おおむね12歳前後が境目とされる。近年は認知症の高齢者が起こした事故（JR東海の列車事故訴訟など）にも同じ構造が問題になり、最高裁は家族の監督義務を限定的に解した。少子高齢化のなかで『誰が弱い者の事故を引き受けるか』は、社会全体の問いになっている。",
   "en": "The 'capacity' behind Article 714 appears nowhere in the text; case law built the concept, with a rough border around age 12. The same structure recently arose for accidents by people with dementia — the JR Central train case — where the Supreme Court read family supervision duties narrowly. In an ageing society, who bears the accidents of the vulnerable is everyone's question."
  },
  "world": [
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、同居する未成年の子がした損害は親が連帯して責任を負い、免責は行為を防げなかった証明が必要。",
     "en": "In France, parents living with their minor child are jointly liable for the damage the child causes, and exemption requires proving they could not have prevented the act."
    },
    "source": "https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000032041559/2025-05-14"
   }
  ]
 },
 {
  "id": "tort-employer",
  "scene": "tort",
  "motif": "brief",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第715条",
   "en": "Art. 715",
   "ko": "제715조",
   "zh": "第715条",
   "zht": "第715條",
   "es": "art. 715",
   "fr": "art. 715",
   "de": "Art. 715",
   "pt": "art. 715",
   "it": "art. 715"
  },
  "quote": "ある事業のために他人を使用する者は、被用者がその事業の執行について第三者に加えた損害を賠償する責任を負う。",
  "enTitle": "Civil Code — Article 715",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "従業員のミスと会社の責任",
   "en": "The employer's liability",
   "ko": "사용자의 책임",
   "zh": "雇主的责任",
   "zht": "僱主的責任",
   "es": "La responsabilidad del empleador",
   "fr": "La responsabilité de l'employeur",
   "de": "Die Haftung des Arbeitgebers",
   "pt": "A responsabilidade do empregador",
   "it": "La responsabilità del datore di lavoro"
  },
  "one": {
   "ja": "従業員が仕事の中で第三者に損害を与えたら、雇っている会社も一緒に賠償責任を負う。",
   "en": "If an employee harms a third party in the course of the business, the employer shares the liability.",
   "ko": "종업원이 업무 중 제3자에게 해를 끼치면 사용자도 함께 책임을 집니다.",
   "zh": "雇员在业务过程中伤害第三人时，雇主也要分担责任。",
   "zht": "僱員在業務過程中傷害第三人時，僱主也要分擔責任。",
   "es": "Si un empleado daña a un tercero en el curso del negocio, el empleador comparte la responsabilidad.",
   "fr": "Si un employé nuit à un tiers dans le cadre de l'activité, l'employeur partage la responsabilité.",
   "de": "Schädigt ein Arbeitnehmer im Rahmen des Geschäfts einen Dritten, teilt der Arbeitgeber die Haftung.",
   "pt": "Se um empregado prejudicar um terceiro no curso do negócio, o empregador partilha a responsabilidade.",
   "it": "Se un dipendente danneggia un terzo nel corso dell'attività, il datore di lavoro condivide la responsabilità."
  },
  "story": {
   "ja": "配達ドライバーが勤務中に交通事故を起こし、歩行者にけがをさせた。運転手本人だけでなく、会社も民法715条の使用者責任を負います。事業で利益を得る者が、その事業から生じる危険も引き受けるという考え方。会社が選任・監督に相当の注意をしていた場合は免責されることもあります。",
   "en": "A delivery driver injures a pedestrian in a crash while on duty. Not only the driver but the company bears employer liability under Article 715 — whoever profits from a business takes on the risks it generates. An employer that exercised due care in selecting and supervising the employee may be excused."
  },
  "view": {
   "ja": "使用者責任は産業革命後のイギリスで育ち、日本では大正期の判例で確立した。現代では、業務委託やギグワーカーのような『雇用らしくない働き方』が広がり、誰が『使用者』で何が『事業の執行』かが改めて問われている。条文の言葉は変わらなくても、社会の働き方の変化がその射程を動かし続けている好例である。",
   "en": "Employer liability grew in industrial-revolution Britain and was established in Japan by Taishō-era case law. Today, work styles that blur employment — outsourcing, gig work — re-ask who counts as an 'employer' and what counts as 'course of business'. The text never changes, yet the changing world of work keeps moving its reach."
  },
  "world": [
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、使用者は被用者の職務中の行為による損害に責任を負い、条文は使用者に注意を尽くした免責を置かない。",
     "en": "In France, employers are liable for damage caused by employees in the course of their functions, and the article provides no due-care exemption for the employer."
    },
    "source": "https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000032041559/2025-05-14"
   }
  ]
 },
 {
  "id": "tort-limitation",
  "scene": "tort",
  "motif": "hourglass",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第724条",
   "en": "Art. 724",
   "ko": "제724조",
   "zh": "第724条",
   "zht": "第724條",
   "es": "art. 724",
   "fr": "art. 724",
   "de": "Art. 724",
   "pt": "art. 724",
   "it": "art. 724"
  },
  "quote": "不法行為による損害賠償の請求権は、次に掲げる場合には、時効によって消滅する。一 被害者又はその法定代理人が損害及び加害者を知った時から三年間行使しないとき。二 不法行為の時から二十年間行使しないとき。",
  "enTitle": "Civil Code — Article 724 (Prescription)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "損害賠償の時効",
   "en": "Time limits on injury claims",
   "ko": "상해 청구의 기한",
   "zh": "伤害赔偿请求权的期限",
   "zht": "傷害賠償請求權的期限",
   "es": "Plazos para reclamar por lesiones",
   "fr": "Délais pour les demandes d'indemnisation",
   "de": "Fristen für Verletzungsansprüche",
   "pt": "Prazos para reclamações por lesões",
   "it": "Termini per le richieste di risarcimento"
  },
  "one": {
   "ja": "損害賠償の請求は、損害と加害者を知ってから3年（人の生命・身体は5年）、事故から20年で時効になる。",
   "en": "A damages claim expires 3 years after you learn of the damage and who caused it — 5 years for injury to life or body — and 20 years from the act itself.",
   "ko": "손해배상 청구는 손해와 가해자를 안 때부터 3년, 생명·신체 침해는 5년, 행위 자체부터는 20년이 지나면 소멸합니다.",
   "zh": "损害赔偿请求权自知道损害及加害人之日起3年消灭——生命身体受害为5年——自行为之日起则为20年。",
   "zht": "損害賠償請求權自知道損害及加害人之日起3年消滅——生命身體受害為5年——自行為之日起則為20年。",
   "es": "Una reclamación por daños caduca a los 3 años de conocer el daño y quién lo causó —5 años si hay lesión a la vida o al cuerpo— y a los 20 años del acto mismo.",
   "fr": "Une demande de dommages-intérêts s'éteint 3 ans après que vous avez connu le dommage et son auteur — 5 ans pour les atteintes à la vie ou au corps — et 20 ans à partir de l'acte lui-même.",
   "de": "Ein Schadensersatzanspruch erlischt 3 Jahre, nachdem Sie vom Schaden und seinem Verursacher erfahren haben — 5 Jahre bei Verletzung von Leben oder Körper — und 20 Jahre ab der Tat selbst.",
   "pt": "Uma reclamação por danos caduca 3 anos depois de conhecer o dano e quem o causou — 5 anos por lesão à vida ou ao corpo — e 20 anos a partir do próprio ato.",
   "it": "Una richiesta di risarcimento si estingue 3 anni dopo che hai conosciuto il danno e chi lo ha causato — 5 anni per lesioni alla vita o al corpo — e 20 anni dall'atto stesso."
  },
  "story": {
   "ja": "交通事故の後遺症が長引き、相手との交渉も延び延びに。民法724条は、不法行為の損害賠償請求に時効を定めます。特に命や身体の被害は724条の2で5年に伸ばされた。期間を過ぎると、加害者が時効を主張すれば請求できなくなるため、早めの行動が大切です。",
   "en": "After a traffic accident, lingering after-effects drag negotiations on. Article 724 sets the limitation for tort claims; harm to life and body was extended to five years by Article 724-2. Once the period passes and the other side invokes it, the claim is gone — so acting early matters."
  },
  "view": {
   "ja": "724条の20年の期間は『除斥期間』か『時効』かをめぐり、長く学説と判例が対立してきた。旧民法の解釈では除斥期間とされ、被害者の事情で止めることができなかったが、2020年改正で時効と明記され、更新や完成猶予が可能になった。水俣病のような長期潜伏型の被害を念頭に、時間の壁と被害者救済の均衡を探る改正だった。",
   "en": "Whether the 20-year period in Article 724 was a limitation period or an unextendable exclusion period divided scholars and courts for decades. The 2020 reform settled it as a limitation period, allowing interruption and suspension — a reform shaped by latent-harm cases like Minamata disease, balancing time's wall against victims' relief."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、人身傷害の損害賠償請求の期間は、損害を知った日から3年と制限法が定め、日本の原則より短い。",
     "en": "In the United Kingdom, the Limitation Act sets the period for personal-injury damages claims at 3 years from knowledge of the damage — shorter than Japan's general rule."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1980/58/section/11"
   },
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、身体の損害についての責任追及は、損害が固定した日から10年で時効になると民法典が定めている。",
     "en": "In France, the Civil Code provides that actions for bodily-harm liability prescribe 10 years from the date the damage stabilised."
    },
    "source": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019017259"
   }
  ]
 },
 {
  "id": "tort-negligence",
  "scene": "tort",
  "motif": "split",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第722条",
   "en": "Art. 722",
   "ko": "제722조",
   "zh": "第722条",
   "zht": "第722條",
   "es": "art. 722",
   "fr": "art. 722",
   "de": "Art. 722",
   "pt": "art. 722",
   "it": "art. 722"
  },
  "quote": "被害者に過失があったときは、裁判所は、これを考慮して、損害賠償の額を定めることができる。",
  "enTitle": "Civil Code — Article 722 (Comparative Negligence)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "過失相殺",
   "en": "Sharing the blame",
   "ko": "과실 나누기",
   "zh": "分担过错",
   "zht": "分擔過錯",
   "es": "Repartir la culpa",
   "fr": "Partager la faute",
   "de": "Die Schuld teilen",
   "pt": "Partilhar a culpa",
   "it": "Condividere la colpa"
  },
  "one": {
   "ja": "被害者側にも落ち度があったときは、裁判所がその割合を考えて、賠償額を減らすことができる。",
   "en": "If the victim was also partly at fault, the court may reduce the damages to reflect that share.",
   "ko": "피해자에게도 일부 과실이 있었다면 법원은 그 몫만큼 손해배상을 줄일 수 있습니다.",
   "zh": "受害人自身也有部分过错时，法院可以按其份额减少赔偿额。",
   "zht": "受害人自身也有部分過錯時，法院可以按其份額減少賠償額。",
   "es": "Si la víctima también tuvo parte de culpa, el tribunal puede reducir la indemnización para reflejar esa parte.",
   "fr": "Si la victime était aussi en partie fautive, le tribunal peut réduire les dommages-intérêts pour refléter cette part.",
   "de": "War das Opfer ebenfalls teilweise schuld, kann das Gericht den Schadensersatz um diesen Anteil kürzen.",
   "pt": "Se a vítima também teve parte da culpa, o tribunal pode reduzir a indemnização para refletir essa parte.",
   "it": "Se anche la vittima era in parte in colpa, il tribunale può ridurre il risarcimento per riflettere quella parte."
  },
  "story": {
   "ja": "信号のない交差点で、左右を確認せず飛び出した歩行者と、スピードを出しすぎた車が衝突した。両方に過失があるこんな事故では、民法722条2項の過失相殺で、賠償額が過失の割合に応じて調整されます。交通事故の実務では、事故類型ごとの『過失割合』の基準が細かく整備されています。",
   "en": "At an unsignalised crossing, a pedestrian darts out without looking and collides with a speeding car. Where both sides are at fault, comparative negligence under Article 722(2) adjusts damages by each side's share. Traffic practice maintains detailed fault-ratio standards for each accident pattern."
  },
  "view": {
   "ja": "過失相殺は『全部かゼロか』の世界に割合の考えを持ち込む、公平感覚に根ざした仕組み。ローマ法の古い原則に由来し、日本では交通事故の多発とともに実務が精密化した。過失割合の基準表は、裁判所と保険実務が積み上げた『生きた法』の一例。ただし、子どもや高齢者など弱い立場の被害者では、割合の認定が常に論争の的になる。",
   "en": "Comparative negligence brings proportion into an all-or-nothing world, rooted in a sense of fairness reaching back to Roman law. In Japan its practice was refined as traffic accidents multiplied; the fault-ratio tables built by courts and insurers are a fine example of 'living law'. Yet apportioning fault to vulnerable victims — children, the elderly — remains perpetually contested."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、被害者側の過失が損害の発生に寄与した場合、その寄与の程度に応じて賠償の範囲が決まると民法典が定める。",
     "en": "In Germany, the Civil Code provides that where the victim's fault contributed to the damage, the extent of compensation is determined by the degree of that contribution."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__254.html"
   }
  ]
 },
 {
  "id": "crime-attempt",
  "scene": "crime",
  "motif": "sign",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第43条",
   "en": "Art. 43",
   "ko": "제43조",
   "zh": "第43条",
   "zht": "第43條",
   "es": "art. 43",
   "fr": "art. 43",
   "de": "Art. 43",
   "pt": "art. 43",
   "it": "art. 43"
  },
  "quote": "犯罪の実行に着手してこれを遂げなかった者は、その刑を減軽することができる。ただし、自己の意思により犯罪を中止したときは、その刑を減軽し、又は免除する。",
  "enTitle": "Penal Code — Article 43 (Attempt)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "未遂と中止犯",
   "en": "Attempt and voluntary abandonment",
   "ko": "미수와 자발적 중단",
   "zh": "未遂与中止犯",
   "zht": "未遂與中止犯",
   "es": "Tentativa y desistimiento voluntario",
   "fr": "Tentative et renonciation volontaire",
   "de": "Versuch und freiwilliger Rücktritt",
   "pt": "Tentativa e desistência voluntária",
   "it": "Tentativo e desistenza volontaria"
  },
  "one": {
   "ja": "犯罪を始めても遂げなければ未遂。刑は軽くなることがある。自分の意思でやめた『中止未遂』は、刑の減軽か免除。",
   "en": "Starting a crime but not completing it is an attempt; the penalty may be reduced. Stopping of your own will — voluntary abandonment — brings reduction or remission.",
   "ko": "범죄를 시작했지만 완성하지 못하면 미수이며 형이 줄어들 수 있습니다. 스스로 그만두는 중지범은 감경이나 면제를 받습니다.",
   "zh": "着手犯罪却未完成的是未遂，可以减刑。出于自己意愿停手——中止犯——则减刑或免除刑罚。",
   "zht": "著手犯罪卻未完成的是未遂，可以減刑。出於自己意願停手——中止犯——則減刑或免除刑罰。",
   "es": "Empezar un delito sin completarlo es tentativa; la pena puede reducirse. Detenerse por voluntad propia —desistimiento voluntario— trae reducción o exención.",
   "fr": "Commencer un crime sans l'achever est une tentative ; la peine peut être réduite. S'arrêter de son plein gré — renonciation volontaire — apporte réduction ou exemption.",
   "de": "Ein Verbrechen zu beginnen, aber nicht zu vollenden, ist ein Versuch; die Strafe kann gemildert werden. Aus eigenem Willen aufzuhören — freiwilliger Rücktritt — bringt Milderung oder Erlass.",
   "pt": "Começar um crime mas não o completar é tentativa; a pena pode ser reduzida. Parar por vontade própria — desistência voluntária — traz redução ou isenção.",
   "it": "Cominciare un reato ma non completarlo è un tentativo; la pena può essere ridotta. Fermarsi di propria volontà — desistenza volontaria — porta riduzione o esenzione."
  },
  "story": {
   "ja": "空き家に侵入して金品を探したが、何も見つからず逃げた。盗みは未遂でも、窃盗未遂罪として罰せられます（刑法43条・243条）。一方、財布を掴んだところで『やっぱりやめよう』と自ら思い直して置いて逃げた場合は中止未遂として扱われ、刑が減軽または免除されます。",
   "en": "You break into an empty house and search for valuables but find nothing and flee. Even uncompleted, that is punishable attempted theft (Arts. 43, 243). But if, wallet in hand, you think 'no — stop' of your own accord and leave it, that is voluntary abandonment: the penalty is reduced or remitted."
  },
  "view": {
   "ja": "43条の設計思想は、犯罪の完成を思いとどまる『引き返しの橋』を残すことにある。途中で自らやめた者に寛大にすることで、被害の完成を防ぐインセンティブを与える——ドイツ刑法学の影響を受けた議論が今も続く。障害未遂と中止未遂で扱いが違うのは、『外部の事情で失敗した』のか『自ら悔いた』のかという、行為者の心の向きを法律が評価しているからである。",
   "en": "Article 43 leaves a 'bridge back' for those who stop mid-crime: leniency for voluntary abandonment creates an incentive to prevent completed harm — a debate still shaped by German criminal-law scholarship. The difference from frustrated attempts is that the law weighs the direction of the actor's will: stopped by circumstance, or stopped by remorse."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、未遂の法定刑は既遂の罪と同じ刑まで科せられると未遂法が定め、日本のような任意的な減軽の定めがない。",
     "en": "In the United Kingdom, the Criminal Attempts Act sets the maximum penalty for an attempt at the same level as the completed offence — there is no discretionary reduction like Japan's."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1981/47/section/4"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツ刑法24条は、犯行を自らの意思でやめた者（中止犯）を罰しないと定め、日本の刑法43条ただし書が「自己の意思により中止した」場合に刑を減軽・免除する仕組みのモデルになった。明治期にドイツ法を継受した日本では、中止犯をめぐる理論もドイツ刑法学の議論を輸入して育った。一つの条文の背後に、「法の移植」の歴史が透けて見える。",
     "en": "Section 24 of the German Criminal Code exempts from punishment a person who voluntarily abandons the offence — the model for the proviso to Article 43 of Japan's Penal Code, which reduces or exempts punishment where the offender stopped \"of their own volition\". Japan received German law in the Meiji era, and its doctrine of abandonment likewise grew by importing German criminal-law scholarship: behind a single article, one can see the history of a legal transplant."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__24.html"
   }
  ]
 },
 {
  "id": "crime-damage",
  "scene": "crime",
  "motif": "vase",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第261条",
   "en": "Art. 261",
   "ko": "제261조",
   "zh": "第261条",
   "zht": "第261條",
   "es": "art. 261",
   "fr": "art. 261",
   "de": "Art. 261",
   "pt": "art. 261",
   "it": "art. 261"
  },
  "quote": "前三条に規定するもののほか、他人の物を損壊し、又は傷害した者は、三年以下の拘禁刑又は三十万円以下の罰金若しくは科料に処する。",
  "enTitle": "Penal Code — Article 261 (Damage to Property)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "器物損壊罪",
   "en": "Damage to property",
   "ko": "재물 손괴",
   "zh": "毁坏财物",
   "zht": "毀壞財物",
   "es": "Daños a la propiedad",
   "fr": "Dommages aux biens",
   "de": "Sachbeschädigung",
   "pt": "Danos à propriedade",
   "it": "Danni alla proprietà"
  },
  "one": {
   "ja": "他人の物を壊したら器物損壊罪。3年以下の拘禁刑または30万円以下の罰金・科料。親告罪なので告訴がなければ起訴できない。",
   "en": "Destroying or damaging another's property is punishable by up to 3 years' imprisonment or a fine of up to ¥300,000. It is prosecuted only on the victim's complaint.",
   "ko": "타인의 물건을 부수거나 손상하면 3년 이하의 징역 또는 30만 엔 이하의 벌금에 처해집니다. 피해자의 고소가 있어야 기소됩니다.",
   "zh": "毁坏或损坏他人财物，可处3年以下有期徒刑或30万日元以下罚金。此罪须经被害人告诉才起诉。",
   "zht": "毀壞或損壞他人財物，可處3年以下有期徒刑或30萬日元以下罰金。此罪須經被害人告訴才起訴。",
   "es": "Destruir o dañar la propiedad ajena se castiga con hasta 3 años de prisión o una multa de hasta 300.000 yenes. Solo se persigue a denuncia de la víctima.",
   "fr": "Détruire ou endommager le bien d'autrui est puni de jusqu'à 3 ans d'emprisonnement ou d'une amende de jusqu'à 300 000 yens. La poursuite n'a lieu que sur plainte de la victime.",
   "de": "Die Sache eines anderen zu zerstören oder zu beschädigen wird mit bis zu 3 Jahren Freiheitsstrafe oder einer Geldstrafe bis 300.000 Yen bestraft. Verfolgt wird nur auf Antrag des Opfers.",
   "pt": "Destruir ou danificar a propriedade de outro é punido com até 3 anos de prisão ou uma multa até 300.000 ienes. Só é perseguido mediante queixa da vítima.",
   "it": "Distruggere o danneggiare la proprietà di un altro è punito con fino a 3 anni di reclusione o una multa fino a 300.000 yen. È perseguito solo su querela della vittima."
  },
  "story": {
   "ja": "口論の末、相手のスマートフォンを投げて画面を割ってしまった。民法上の損害賠償に加え、刑法261条の器物損壊罪にも当たりえます。ただしこの罪は親告罪（264条）で、被害者が告訴しなければ起訴されません。大切な物を壊された『気持ち』の部分は、民事の慰謝料で別途問題になります。",
   "en": "In a quarrel you throw the other person's phone and crack its screen. Beyond civil damages, Article 261's property-damage offence may apply — but it requires the victim's complaint to prosecute (Art. 264). The emotional wound of losing something precious is handled separately, as civil solatium."
  },
  "view": {
   "ja": "器物損壊罪が親告罪とされるのは、物の被害は当事者どうしの話し合いで解決する余地が大きいという配慮から。ペットの傷害も『物』としてこの条文で扱われる点は、動物の法的地位をめぐる現代的な議論の的になっている。近年では、落書きや建造物への毀損が都市景観の問題として注目され、刑法と条例の役割分担も問われている。",
   "en": "Property damage is complaint-based because such harm leaves wide room for the parties to settle it themselves. That pets' injuries are handled under this article as 'things' is a live modern debate about animals' legal status. Graffiti and damage to buildings have also drawn attention as urban-landscape issues, questioning the division of labour between the Penal Code and local ordinances."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、器物損壊罪の法定刑は2年以下の自由刑または罰金で、日本の3年以下の懲役より上限が低く定められている。",
     "en": "In Germany, criminal damage carries up to 2 years' imprisonment or a fine — a lower ceiling than Japan's 3 years."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__303.html"
   },
   {
    "c": "UK",
    "text": {
     "ja": "英国では、器物損壊は故意だけでなく、壊れるかどうかへの無謀さ（レックラスネス）でも成立すると法律が定める。",
     "en": "In the United Kingdom, criminal damage can be committed not only intentionally but also by recklessness as to whether property is destroyed or damaged, as the statute provides."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1971/48/section/1"
   }
  ]
 },
 {
  "id": "crime-defense",
  "scene": "crime",
  "motif": "shield",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第36条",
   "en": "Art. 36",
   "ko": "제36조",
   "zh": "第36条",
   "zht": "第36條",
   "es": "art. 36",
   "fr": "art. 36",
   "de": "Art. 36",
   "pt": "art. 36",
   "it": "art. 36"
  },
  "quote": "急迫不正の侵害に対して、自己又は他人の権利を防衛するため、やむを得ずにした行為は、罰しない。",
  "enTitle": "Penal Code — Article 36 (Justifiable Defense)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "正当防衛",
   "en": "Self-defence",
   "ko": "정당방위",
   "zh": "正当防卫",
   "zht": "正當防衛",
   "es": "Legítima defensa",
   "fr": "Légitime défense",
   "de": "Notwehr",
   "pt": "Legítima defesa",
   "it": "Legittima difesa"
  },
  "one": {
   "ja": "急迫した不正の侵害から自分や他人を守るため、やむを得ずにした行為は罰しない。行き過ぎれば過剰防衛。",
   "en": "An act unavoidably done to defend yourself or another against an imminent, unlawful attack is not punishable. Going too far is excessive defence, which may reduce or remit the penalty.",
   "ko": "눈앞의 부당한 공격에 맞서 자신이나 타인을 지키기 위해 어쩔 수 없이 한 행위는 처벌되지 않습니다. 도를 넘으면 과잉방위가 되어 형이 줄거나 면제될 수 있습니다.",
   "zh": "为防卫自己或他人免受紧迫的不法侵害而不得已实施的行为，不处罚。防卫过当则可减刑或免除刑罚。",
   "zht": "為防衛自己或他人免受緊迫的不法侵害而不得已實施的行為，不處罰。防衛過當則可減刑或免除刑罰。",
   "es": "Un acto inevitable para defenderte a ti o a otro frente a un ataque inminente e ilegal no es punible. Pasarse es defensa excesiva, que puede reducir o eximir la pena.",
   "fr": "Un acte accompli inévitablement pour vous défendre, vous ou autrui, contre une attaque imminente et illégale n'est pas punissable. Aller trop loin est une défense excessive, qui peut réduire ou exempter la peine.",
   "de": "Eine Handlung, die unvermeidbar geschieht, um sich oder einen anderen gegen einen unmittelbaren, rechtswidrigen Angriff zu verteidigen, ist nicht strafbar. Zu weit zu gehen ist Notwehrexzess, der die Strafe mildern oder erlassen kann.",
   "pt": "Um ato inevitavelmente praticado para defender a si ou a outro contra um ataque iminente e ilegal não é punível. Ir demasiado longe é defesa excessiva, que pode reduzir ou isentar a pena.",
   "it": "Un atto inevitabilmente compiuto per difendere te stesso o un altro da un attacco imminente e illegale non è punibile. Andare troppo oltre è difesa eccessiva, che può ridurre o esentare la pena."
  },
  "story": {
   "ja": "突然殴りかかってきた相手を突き飛ばしたら、相手が転んでけがをした。通常なら傷害罪だが、刑法36条の正当防衛が成立すれば罰せられません。ただし、相手が逃げた後に追いかけて殴り返すような行為は『やむを得ず』の範囲を超え、防衛行為とは認められません。",
   "en": "Someone suddenly swings at you; you shove them off and they fall and are hurt. Normally that risks an injury charge, but self-defence under Article 36 means no punishment. Chasing a fleeing attacker to hit back, however, exceeds 'unavoidable' and is not defence."
  },
  "view": {
   "ja": "正当防衛は『正は不正に譲る必要はない』という法の自己主張の表れで、古代ローマ法以来の普遍的な法理。日本では、逃げることができたのに反撃した事例や、防衛のために過剰な武器を使った事例で、36条の線引きが何度も最高裁で争われてきた。市民に許される『実力による反撃』の範囲は、国家が暴力を独占する近代社会の根本問題でもある。",
   "en": "Self-defence embodies the law's assertion that right need not yield to wrong — a principle universal since Roman law. Japanese courts have repeatedly drawn Article 36's line: counterattacking when escape was possible, using disproportionate weapons. How much force citizens may use is a fundamental question for the modern state that monopolises violence."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、正当防衛は「現在の違法な攻撃をそらすために必要な防衛」と刑法典が定義し、文言の置き方が日本と違う。",
     "en": "In Germany, the Criminal Code defines self-defence as the defence necessary to avert a present, unlawful attack — worded differently from Japan's provision."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__32.html"
   }
  ]
 },
 {
  "id": "crime-fraud",
  "scene": "crime",
  "motif": "phone",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第246条",
   "en": "Art. 246",
   "ko": "제246조",
   "zh": "第246条",
   "zht": "第246條",
   "es": "art. 246",
   "fr": "art. 246",
   "de": "Art. 246",
   "pt": "art. 246",
   "it": "art. 246"
  },
  "quote": "人を欺いて財物を交付させた者は、十年以下の拘禁刑に処する。",
  "enTitle": "Penal Code — Article 246 (Fraud)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "詐欺罪",
   "en": "Fraud",
   "ko": "사기",
   "zh": "诈骗",
   "zht": "詐騙",
   "es": "Fraude",
   "fr": "Escroquerie",
   "de": "Betrug",
   "pt": "Fraude",
   "it": "Truffa"
  },
  "one": {
   "ja": "人をだまして財物を交付させたら詐欺罪。10年以下の拘禁刑。財産上の利益を得た場合も同じ。",
   "en": "Deceiving a person into handing over property is fraud, punishable by up to 10 years' imprisonment. Obtaining a pecuniary benefit the same way is treated alike.",
   "ko": "사람을 속여 재물을 건네받게 하면 사기이며 10년 이하의 징역에 처해집니다. 같은 방법으로 재산상의 이익을 얻는 것도 마찬가지입니다.",
   "zh": "欺骗他人使其交付财物即为诈骗，可处10年以下有期徒刑。以同样方式取得财产性利益的，同样处理。",
   "zht": "欺騙他人使其交付財物即為詐騙，可處10年以下有期徒刑。以同樣方式取得財產性利益的，同樣處理。",
   "es": "Engañar a una persona para que entregue bienes es fraude, castigado con hasta 10 años de prisión. Obtener un beneficio patrimonial del mismo modo se trata igual.",
   "fr": "Tromper une personne pour lui faire remettre un bien est une escroquerie, punie de jusqu'à 10 ans d'emprisonnement. Obtenir un avantage pécuniaire de la même manière est traité de même.",
   "de": "Eine Person zu täuschen, damit sie Vermögen herausgibt, ist Betrug, bestraft mit bis zu 10 Jahren Freiheitsstrafe. Einen Vermögensvorteil auf dieselbe Weise zu erlangen, wird gleich behandelt.",
   "pt": "Enganar uma pessoa para que entregue bens é fraude, punida com até 10 anos de prisão. Obter um benefício patrimonial da mesma forma é tratado da mesma maneira.",
   "it": "Ingannare una persona per farle consegnare beni è truffa, punita con fino a 10 anni di reclusione. Ottenere un beneficio patrimoniale allo stesso modo è trattato allo stesso modo."
  },
  "story": {
   "ja": "『あなたの口座が犯罪に使われています』と電話で信じ込ませ、現金を振り込ませる特殊詐欺。人を欺いて（欺罔）→錯誤に陥らせ→財物を交付させる、という246条の構造そのままの手口です。だます相手が機械の場合は成立せず、電子計算機使用詐欺罪など別の罪が問題になります。",
   "en": "'Your bank account is being used in a crime,' the caller says, and the victim wires cash. That is exactly the structure of Article 246: deceive → induce error → obtain delivery of property. Where the thing deceived is a machine, fraud does not lie — computer fraud under a separate article is the charge instead."
  },
  "view": {
   "ja": "詐欺罪は財産犯の中核だが、その実害は時代とともに姿を変えてきた。オレオレ詐欺から投資詐欺、ロマンス詐欺まで、特殊詐欺の被害額は年間数百億円規模に上る。法律の条文は同じでも、『だます技術』の進化に捜査と予防が追いつけるかが社会の課題。2025年施行の改正で刑法の懲役・禁錮は『拘禁刑』に一本化された。",
   "en": "Fraud is the core property crime, but its real-world harm keeps changing shape: from 'it's me' scams to investment and romance scams, special-fraud losses run to tens of billions of yen a year. The text stays the same; whether investigation and prevention can keep pace with evolving deception is society's problem. The 2025 reform unified imprisonment terms under the single name 'custodial sentence' (拘禁刑)."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、詐欺罪の法定刑は原則5年以下の自由刑または罰金で、日本の10年以下の懲役より上限が低い。",
     "en": "In Germany, fraud carries in principle up to 5 years' imprisonment or a fine — a lower ceiling than Japan's 10 years."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__263.html"
   },
   {
    "c": "UK",
    "text": {
     "ja": "英国では、詐欺は単一の罪として詐欺法にまとめられ、法定刑の上限は10年の拘禁刑と定められている。",
     "en": "In the United Kingdom, fraud is consolidated into a single offence by the Fraud Act, with a maximum of 10 years' imprisonment."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2006/35/section/1"
   }
  ]
 },
 {
  "id": "crime-robbery",
  "scene": "crime",
  "motif": "mask",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第236条",
   "en": "Art. 236",
   "ko": "제236조",
   "zh": "第236条",
   "zht": "第236條",
   "es": "art. 236",
   "fr": "art. 236",
   "de": "Art. 236",
   "pt": "art. 236",
   "it": "art. 236"
  },
  "quote": "暴行又は脅迫を用いて他人の財物を強取した者は、強盗の罪とし、五年以上の有期拘禁刑に処する。",
  "enTitle": "Penal Code — Article 236 (Robbery)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "強盗罪",
   "en": "Robbery",
   "ko": "강도",
   "zh": "抢劫",
   "zht": "搶劫",
   "es": "Robo con violencia",
   "fr": "Vol avec violence",
   "de": "Raub",
   "pt": "Roubo",
   "it": "Rapina"
  },
  "one": {
   "ja": "暴行・脅迫で相手を抵抗できない状態にして財物を奪えば強盗罪。5年以上の拘禁刑という重い罪。",
   "en": "Using assault or threats to make resistance impossible and taking property is robbery — a grave crime punishable by at least 5 years' imprisonment.",
   "ko": "폭행이나 협박으로 반항을 불가능하게 하고 재물을 빼앗으면 강도입니다. 5년 이상의 징역에 처해지는 중죄입니다.",
   "zh": "以暴行或威胁压制对方反抗并夺取财物即为抢劫——可处5年以上有期徒刑的重罪。",
   "zht": "以暴行或威脅壓制對方反抗並奪取財物即為搶劫——可處5年以上有期徒刑的重罪。",
   "es": "Usar violencia o amenazas para hacer imposible la resistencia y apoderarse de bienes es robo con violencia: un delito grave castigado con al menos 5 años de prisión.",
   "fr": "User de violence ou de menaces pour rendre la résistance impossible et prendre un bien est un vol avec violence — un crime grave puni d'au moins 5 ans d'emprisonnement.",
   "de": "Gewalt oder Drohungen anzuwenden, um Widerstand unmöglich zu machen, und Vermögen zu nehmen, ist Raub — ein schweres Verbrechen, bestraft mit mindestens 5 Jahren Freiheitsstrafe.",
   "pt": "Usar violência ou ameaças para tornar a resistência impossível e tomar bens é roubo — um crime grave punido com pelo menos 5 anos de prisão.",
   "it": "Usare violenza o minacce per rendere impossibile la resistenza e prendere beni è rapina — un reato grave punito con almeno 5 anni di reclusione."
  },
  "story": {
   "ja": "夜道で刃物を見せられ『金を出せ』と脅され、財布を渡した。奪う手段が暴行・脅迫にまでエスカレートすると、窃盗（10年以下）ではなく強盗（5年以上の有期拘禁刑）になる。被害者の体や命への危険そのものを重く罰する設計です。コンビニ強盗やひったくりの一部がこれに当たります。",
   "en": "On a night street, a knife is shown: 'Hand over your money,' and you give up your wallet. When the means escalate to assault or threats that suppress resistance, the crime is no longer theft (up to 10 years) but robbery (5 years or more). The design punishes the danger to the victim's body and life itself. Convenience-store robberies fall here."
  },
  "view": {
   "ja": "強盗罪の重さは、財産だけでなく身体の安全を同時に脅かす点にある。江戸時代の『強盗』への厳罰の伝統を引き継ぎつつ、近代刑法は行為の危険性で刑の階段を作った。窃盗・詐欺・強盗・恐喝という財産犯の並びは、『相手の意思をどれだけ踏みにじったか』のグラデーションとして読むことができる。",
   "en": "Robbery's severity lies in threatening bodily safety alongside property. Inheriting Edo-period harshness toward robbery, the modern code grades penalties by the danger of the act. Theft, fraud, robbery, extortion — the property crimes can be read as a gradient of how far the victim's will was overridden."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、強盗罪は1年以上の自由刑と定められ、軽い事案では6か月から5年の範囲になると刑法典が定める。",
     "en": "In Germany, robbery carries at least 1 year's imprisonment, and the Code provides a range of 6 months to 5 years for less serious cases."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__249.html"
   },
   {
    "c": "UK",
    "text": {
     "ja": "英国では、強盗罪の法定刑の上限は終身刑と窃盗法が定め、日本の上限である20年より重く定められている。",
     "en": "In the United Kingdom, the Theft Act sets the maximum for robbery at life imprisonment — heavier than Japan's ceiling of 20 years."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1968/60/section/8"
   }
  ]
 },
 {
  "id": "crime-silence",
  "scene": "crime",
  "motif": "book",
  "law": "日本国憲法・刑事訴訟法",
  "lawName": {
   "ja": "日本国憲法・刑事訴訟法",
   "en": "Constitution of Japan",
   "ko": "일본국 헌법",
   "zh": "日本国宪法",
   "zht": "日本國憲法",
   "es": "Constitución de Japón",
   "fr": "Constitution du Japon",
   "de": "Verfassung Japans",
   "pt": "Constituição do Japão",
   "it": "Costituzione del Giappone"
  },
  "articleLabel": {
   "ja": "憲法第38条・刑事訴訟法第198条",
   "en": "Art. 38 (Constitution); Art. 198 (Code of Criminal Procedure)",
   "ko": "헌법 제38조; 형사소송법 제198조",
   "zh": "宪法第38条；刑事诉讼法第198条",
   "zht": "憲法第38條；刑事訴訟法第198條",
   "es": "art. 38 (Constitución); art. 198 (Código de Procedimiento Penal)",
   "fr": "art. 38 (Constitution) ; art. 198 (Code de procédure pénale)",
   "de": "Art. 38 (Verfassung); Art. 198 (Strafprozessordnung)",
   "pt": "art. 38 (Constituição); art. 198 (Código de Processo Penal)",
   "it": "art. 38 (Costituzione); art. 198 (Codice di procedura penale)"
  },
  "quote": "何人も、自己に不利益な供述を強要されない。",
  "enTitle": "Constitution of Japan — Article 38; Code of Criminal Procedure — Article 198",
  "source": "https://laws.e-gov.go.jp/law/321CONSTITUTION",
  "title": {
   "ja": "黙秘権",
   "en": "The right to remain silent",
   "ko": "침묵할 권리",
   "zh": "保持沉默的权利",
   "zht": "保持沉默的權利",
   "es": "El derecho a guardar silencio",
   "fr": "Le droit de garder le silence",
   "de": "Das Recht zu schweigen",
   "pt": "O direito ao silêncio",
   "it": "Il diritto al silenzio"
  },
  "one": {
   "ja": "何人も、自分に不利益な供述を強要されない。取調べでは、供述しなくてよいことを先に告げなければならない。",
   "en": "No one may be compelled to testify against themselves. Before questioning, a suspect must be told they need not speak against their will.",
   "ko": "누구도 자신에게 불리한 진술을 강요당하지 않습니다. 신문 전에 피의자에게는 원하지 않는 말을 하지 않아도 된다고 알려야 합니다.",
   "zh": "任何人不得被强迫作出对自己不利的供述。讯问前，必须告知嫌疑人可以不违背意愿说话。",
   "zht": "任何人不得被強迫作出對自己不利的供述。訊問前，必須告知嫌疑人可以不違背意願說話。",
   "es": "Nadie puede ser obligado a declarar contra sí mismo. Antes del interrogatorio, hay que decir al sospechoso que no tiene que hablar contra su voluntad.",
   "fr": "Nul ne peut être contraint de témoigner contre soi-même. Avant l'interrogatoire, il faut dire au suspect qu'il n'a pas à parler contre sa volonté.",
   "de": "Niemand darf gezwungen werden, gegen sich selbst auszusagen. Vor der Vernehmung muss einem Verdächtigen gesagt werden, dass er nicht gegen seinen Willen sprechen muss.",
   "pt": "Ninguém pode ser obrigado a depor contra si mesmo. Antes do interrogatório, deve dizer-se ao suspeito que não tem de falar contra a sua vontade.",
   "it": "Nessuno può essere costretto a testimoniare contro se stesso. Prima dell'interrogatorio, bisogna dire al sospettato che non deve parlare contro la sua volontà."
  },
  "story": {
   "ja": "ドラマで警察官が『黙秘権を告知する』場面。あれは憲法38条と刑事訴訟法198条に基づく実際の手続です。黙秘権は、拷問や脅しで無理に自白させる時代への反省から生まれた、被疑者・被告人の最も基本的な盾。自白の強要は、冤罪の入口になってきた歴史があります。",
   "en": "The drama-scene ritual — 'You have the right to remain silent' — reflects real procedure under Article 38 of the Constitution and Article 198 of the Code of Criminal Procedure. The right grew from revulsion at eras of torture-extracted confessions; forced confession has historically been the gateway to wrongful convictions."
  },
  "view": {
   "ja": "黙秘権は、1600年代のイギリスでジョン・リルバーンが特権裁判所への宣誓を拒んだ闘争に起源を持つとされる。自己負罪拒否特権はやがてアメリカ合衆国憲法修正5条に結実し、日本国憲法38条もその系譜にある。『疑わしきは罰せず』の土台として、黙秘権は近代刑事司法の出発点であり、ミランダ警告のような具体的な手続へ世界中に広がった。",
   "en": "The privilege against self-incrimination is traced to 1630s England, where John Lilburne refused the oath before a prerogative court. It crystallised in the Fifth Amendment of the US Constitution, and Japan's Article 38 stands in that lineage. As the foundation beneath 'innocent until proven guilty', the right spread worldwide into concrete procedures like the Miranda warning."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、取調べで黙っていた事実を後に弁護で使うと、裁判所が黙秘から不利な推認をすることが認められている。",
     "en": "In the United Kingdom, if a suspect stays silent in questioning and later relies on that fact in their defence, the court may draw adverse inferences from the silence."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1994/33/section/34"
   },
   {
    "c": "CA",
    "text": {
     "ja": "カナダでは、起訴された者が自分の事件で証人になることを強制されない権利が、憲法の権利章典に明記されている。",
     "en": "In Canada, the constitutional Charter expressly guarantees that a person charged with an offence cannot be compelled to testify in their own case."
    },
    "source": "https://laws-lois.justice.gc.ca/eng/const/page-12.html"
   }
  ]
 },
 {
  "id": "crime-theft",
  "scene": "crime",
  "motif": "bag",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第235条",
   "en": "Art. 235",
   "ko": "제235조",
   "zh": "第235条",
   "zht": "第235條",
   "es": "art. 235",
   "fr": "art. 235",
   "de": "Art. 235",
   "pt": "art. 235",
   "it": "art. 235"
  },
  "quote": "他人の財物を窃取した者は、窃盗の罪とし、十年以下の拘禁刑又は五十万円以下の罰金に処する。",
  "enTitle": "Penal Code — Article 235 (Theft)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "窃盗罪",
   "en": "Theft",
   "ko": "절도",
   "zh": "盗窃",
   "zht": "盜竊",
   "es": "Hurto",
   "fr": "Vol",
   "de": "Diebstahl",
   "pt": "Furto",
   "it": "Furto"
  },
  "one": {
   "ja": "他人の財物を盗んだ者は、10年以下の拘禁刑または50万円以下の罰金。",
   "en": "Stealing another person's property is punishable by up to 10 years' imprisonment or a fine of up to ¥500,000.",
   "ko": "타인의 재물을 훔치면 10년 이하의 징역 또는 50만 엔 이하의 벌금에 처해집니다.",
   "zh": "窃取他人财物，可处10年以下有期徒刑或50万日元以下罚金。",
   "zht": "竊取他人財物，可處10年以下有期徒刑或50萬日元以下罰金。",
   "es": "Robar la propiedad de otra persona se castiga con hasta 10 años de prisión o una multa de hasta 500.000 yenes.",
   "fr": "Voler le bien d'autrui est puni de jusqu'à 10 ans d'emprisonnement ou d'une amende de jusqu'à 500 000 yens.",
   "de": "Das Vermögen einer anderen Person zu stehlen wird mit bis zu 10 Jahren Freiheitsstrafe oder einer Geldstrafe bis 500.000 Yen bestraft.",
   "pt": "Roubar a propriedade de outra pessoa é punido com até 10 anos de prisão ou uma multa até 500.000 ienes.",
   "it": "Rubare la proprietà di un'altra persona è punito con fino a 10 anni di reclusione o una multa fino a 500.000 yen."
  },
  "story": {
   "ja": "自転車置き場で、他人の自転車を無断で持ち去った。たとえ『借りただけ』のつもりでも、自分の物にしようとする意思（不法領得の意思）があれば窃盗罪になりえます。万引きも窃盗罪。刑法235条は、社会の財産を守る最も基本的なルールです。",
   "en": "Someone takes another person's bicycle from the rack without asking. Even 'just borrowing it' can be theft if there is intent to treat it as one's own. Shoplifting is theft too. Article 235 of the Penal Code is the most basic rule protecting property in society."
  },
  "view": {
   "ja": "窃盗罪の法定刑は、明治40年の刑法制定以来ほぼ変わっていない息の長い条文。『財物』に電気が含まれるか（電気窃盗）が大審院時代に争われ、電気は財物とみなす規定（245条）が置かれたエピソードは、技術の進歩と刑法の解釈の関係を考える古典的な教材になっている。",
   "en": "The penalty for theft has barely changed since the Penal Code of 1907. Whether electricity counts as 'property' was litigated in the old Supreme Court era, producing Article 245, which deems electricity a thing — a classic teaching case on how criminal law interprets itself as technology advances."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、窃盗罪の法定刑は5年以下の自由刑または罰金で、日本の10年以下の懲役より上限が低く定められている。",
     "en": "In Germany, theft carries up to 5 years' imprisonment or a fine — a lower ceiling than Japan's 10 years."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__242.html"
   },
   {
    "c": "UK",
    "text": {
     "ja": "英国では、窃盗罪の法定刑の上限は7年の拘禁刑と窃盗法が定め、日本の上限10年より低くなっている。",
     "en": "In the United Kingdom, the Theft Act sets the maximum for theft at 7 years' imprisonment — lower than Japan's 10."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1968/60/section/7"
   },
   {
    "c": "NZ",
    "text": {
     "ja": "ニュージーランドでは、少年が罪を犯すと、家族・被害者・警察が集まる「家族集団会議」が償いの計画を話し合い、法律はその会議が修復的司法の行動を検討すべきことを定める（1989年オランガ・タマリキ法258条）。先住民マオリの集団の話し合いの伝統を取り込んだこの仕組みは、罰より関係の修復を優先する修復的司法の発祥地として、世界の少年司法に広がった。",
     "en": "In New Zealand, when a young person offends, a family group conference — family, victim and police together — meets to agree a plan of repair, and the law requires the conference to consider restorative justice actions (Oranga Tamariki Act 1989, s 258). Drawing on Māori traditions of collective deliberation, the model made New Zealand the birthplace of restorative justice, an approach that has since spread through youth justice worldwide."
    },
    "source": "https://classic.legislation.govt.nz/act/public/1989/0024/178.0/DLM152998.html"
   }
  ]
 },
 {
  "id": "crime-trial",
  "scene": "crime",
  "motif": "gavel",
  "law": "日本国憲法",
  "lawName": {
   "ja": "日本国憲法",
   "en": "Constitution of Japan",
   "ko": "일본국 헌법",
   "zh": "日本国宪法",
   "zht": "日本國憲法",
   "es": "Constitución de Japón",
   "fr": "Constitution du Japon",
   "de": "Verfassung Japans",
   "pt": "Constituição do Japão",
   "it": "Costituzione del Giappone"
  },
  "articleLabel": {
   "ja": "第31条・第37条",
   "en": "Arts. 31 & 37",
   "ko": "제31조·제37조",
   "zh": "第31条·第37条",
   "zht": "第31條·第37條",
   "es": "arts. 31 y 37",
   "fr": "art. 31 et 37",
   "de": "Art. 31 und 37",
   "pt": "arts. 31 e 37",
   "it": "artt. 31 e 37"
  },
  "quote": "何人も、法律の定める手続によらなければ、その生命若しくは自由を奪はれ、又はその他の刑罰を科せられない。",
  "enTitle": "Constitution of Japan — Articles 31 and 37",
  "source": "https://laws.e-gov.go.jp/law/321CONSTITUTION",
  "title": {
   "ja": "適正手続と裁判を受ける権利",
   "en": "Due process and the right to a trial",
   "ko": "적법절차와 재판받을 권리",
   "zh": "正当程序与受审权",
   "zht": "正當程序與受審權",
   "es": "Debido proceso y derecho a un juicio",
   "fr": "Procédure régulière et droit à un procès",
   "de": "Rechtsstaatliches Verfahren und das Recht auf einen Prozess",
   "pt": "Devido processo e o direito a um julgamento",
   "it": "Giusto processo e diritto a un processo"
  },
  "one": {
   "ja": "刑罰は法律の定める手続なしには科せられない。刑事被告人には、公平な裁判所の迅速な公開裁判を受ける権利がある。",
   "en": "No punishment may be imposed except by procedure established by law. The accused has the right to a speedy, public trial by an impartial tribunal.",
   "ko": "법에 정한 절차에 의하지 않고는 처벌할 수 없습니다. 피고인에게는 공정하고 신속한 공개 재판을 받을 권리가 있습니다.",
   "zh": "非依法律规定的程序不得科以刑罚。被告人有权由公正法庭迅速、公开地审判。",
   "zht": "非依法律規定的程序不得科以刑罰。被告人有權由公正法庭迅速、公開地審判。",
   "es": "No puede imponerse pena alguna salvo por el procedimiento establecido por ley. El acusado tiene derecho a un juicio rápido y público ante un tribunal imparcial.",
   "fr": "Aucune peine ne peut être imposée sauf selon la procédure établie par la loi. L'accusé a droit à un procès rapide et public devant un tribunal impartial.",
   "de": "Keine Strafe darf verhängt werden außer durch ein gesetzlich festgelegtes Verfahren. Der Angeklagte hat das Recht auf einen zügigen, öffentlichen Prozess vor einem unparteiischen Gericht.",
   "pt": "Nenhuma pena pode ser imposta senão pelo procedimento estabelecido por lei. O arguido tem direito a um julgamento rápido e público por um tribunal imparcial.",
   "it": "Nessuna pena può essere imposta se non secondo la procedura stabilita dalla legge. L'imputato ha diritto a un processo rapido e pubblico davanti a un tribunale imparziale."
  },
  "story": {
   "ja": "身に覚えのない容疑で逮捕されたら——憲法31条は、逮捕も捜索も刑罰も、法律の手続に従わなければならないと定め、37条は迅速で公開された公平な裁判を保障します。取調べの可視化や裁判員裁判も、『国家の力から個人を守る』というこの憲法の約束を具体化する仕組みです。",
   "en": "Arrested on a charge you know nothing about — Article 31 requires that arrest, search and punishment all follow legal procedure, and Article 37 guarantees a speedy, public, impartial trial. Recording of interrogations and the lay-judge system are concrete machinery for the Constitution's promise to protect the individual from state power."
  },
  "view": {
   "ja": "31条はアメリカ合衆国憲法のデュー・プロセス条項を受け継ぐが、日本の最高裁はその射程を実体法の内容にまで広げるかで慎重な立場を取ってきた。一方、37条の『迅速な裁判』をめぐっては、免田事件など長期化した再審事件が重い問いを投げかけた。手続の保障は地味だが、冤罪という取り返しのつかない失敗を防ぐ、憲法の実務的な心臓部である。",
   "en": "Article 31 inherits the US due-process clause, though Japan's Supreme Court has been cautious about extending it to the substance of laws. On Article 37's 'speedy trial', drawn-out retrials such as the Menda case posed hard questions. Procedural guarantees are unglamorous, but they are the Constitution's working heart, preventing the irreversible failure of wrongful conviction."
  },
  "world": [
   {
    "c": "CA",
    "text": {
     "ja": "カナダでは、公平で公開の審理を受ける権利と無罪の推定が、憲法の権利章典に一体の条文として明記されている。",
     "en": "In Canada, the Charter states the right to a fair and public hearing and the presumption of innocence together in a single constitutional provision."
    },
    "source": "https://laws-lois.justice.gc.ca/eng/const/page-12.html"
   },
   {
    "c": "US",
    "text": {
     "ja": "アメリカでは、刑事裁判で有罪かどうかを決めるのは地域から無作為に選ばれた市民の陪審で、合衆国憲法修正第6条が「公平な陪審による裁判」を権利として保障する。陪審は英国法を受け継いだ制度で、「裁くのは国家ではなく隣人」という民主主義の装置として根づいた。市民と職業裁判官が一緒に評議する日本の裁判員制度とは、設計思想が大きく違う。",
     "en": "In the United States, guilt in a criminal trial is decided by a jury of citizens chosen at random from the community, and the Sixth Amendment guarantees trial \"by an impartial jury\". Inherited from English law, the jury took root as a democratic device — neighbours, not the state, do the judging. Its design philosophy differs sharply from Japan's saiban-in, where citizens deliberate together with professional judges."
    },
    "source": "https://constitution.congress.gov/constitution/amendment-6/"
   },
   {
    "c": "UK",
    "text": {
     "ja": "イギリス（イングランド・ウェールズ）では、重大な刑事事件は選挙人名簿から無作為に選ばれた12人の陪審が審理し、事実の認定と有罪・無罪の評決を担う。陪審は中世以来の伝統で、1670年のブシェル事件で「陪審員は自らの確信に従って評決できる」ことが確立し、市民が国家権力に抗する盾として法文化に刻まれた。",
     "en": "In England and Wales, serious criminal cases are tried by a jury of 12 people chosen at random from the electoral register, who find the facts and deliver the verdict. A tradition reaching back to the Middle Ages, the jury's independence was settled in Bushell's Case in 1670 — jurors may vote their conscience — engraving the jury into legal culture as the citizen's shield against state power."
    },
    "source": "https://www.gov.uk/jury-service"
   }
  ]
 },
 {
  "id": "crime-voyeur",
  "scene": "crime",
  "motif": "eye",
  "law": "性的な姿態を撮影する行為等の処罰及び押収物に記録された性的な姿態の影像に係る電磁的記録の消去等に関する法律",
  "lawName": {
   "ja": "性的姿態撮影等処罰法",
   "en": "Act on Punishment of Photographing Sexual Postures, etc.",
   "ko": "성적 자세 촬영 등의 처벌 및 성적 이미지 기록 몰수 등에 관한 법률",
   "zh": "性姿态拍摄等处罚及性影像记录没收法",
   "zht": "性姿態拍攝等處罰及性影像記錄沒收法",
   "es": "Ley de Castigo de la Fotografía de Posturas Sexuales, etc.",
   "fr": "Loi sur la répression de la photographie de postures sexuelles, etc.",
   "de": "Gesetz zur Bestrafung des Fotografierens sexueller Haltungen u. a.",
   "pt": "Lei de Punição da Fotografia de Posturas Sexuais, etc.",
   "it": "Legge sulla punizione della fotografia di posture sessuali, ecc."
  },
  "articleLabel": {
   "ja": "第2条",
   "en": "Art. 2",
   "ko": "제2조",
   "zh": "第2条",
   "zht": "第2條",
   "es": "art. 2",
   "fr": "art. 2",
   "de": "Art. 2",
   "pt": "art. 2",
   "it": "art. 2"
  },
  "quote": "次の各号のいずれかに掲げる行為をした者は、三年以下の拘禁刑又は三百万円以下の罰金に処する。",
  "enTitle": null,
  "source": "https://laws.e-gov.go.jp/law/505AC0000000067",
  "title": {
   "ja": "盗撮は『撮影罪』",
   "en": "Secret filming is now a crime of its own",
   "ko": "몰래 촬영은 이제 독립된 범죄",
   "zh": "偷拍如今是独立的罪名",
   "zht": "偷拍如今是獨立的罪名",
   "es": "Filmar en secreto ya es un delito propio",
   "fr": "Filmer en secret est désormais un crime à part",
   "de": "Heimliches Filmen ist jetzt ein eigenes Verbrechen",
   "pt": "Filmar em segredo é agora um crime próprio",
   "it": "Filmare di nascosto è ora un reato a sé"
  },
  "one": {
   "ja": "性的な姿態をひそかに撮影する行為は、2023年に新設された『撮影罪』で処罰される。3年以下の拘禁刑または300万円以下の罰金。",
   "en": "Secretly photographing a person in a sexual posture is punishable under the offence created in 2023 — up to three years' imprisonment or a fine of up to three million yen.",
   "ko": "성적인 자세의 사람을 몰래 촬영하면 2023년에 만들어진 범죄로 처벌됩니다. 3년 이하의 징역 또는 300만 엔 이하의 벌금입니다.",
   "zh": "偷拍他人的性姿态，可依2023年新设的罪名处罚——3年以下有期徒刑或300万日元以下罚金。",
   "zht": "偷拍他人的性姿態，可依2023年新設的罪名處罰——3年以下有期徒刑或300萬日元以下罰金。",
   "es": "Fotografiar en secreto a una persona en postura sexual se castiga por el delito creado en 2023: hasta tres años de prisión o una multa de hasta tres millones de yenes.",
   "fr": "Photographier en secret une personne dans une posture sexuelle est puni au titre de l'infraction créée en 2023 — jusqu'à trois ans d'emprisonnement ou une amende de jusqu'à trois millions de yens.",
   "de": "Eine Person in sexueller Haltung heimlich zu fotografieren wird nach dem 2023 geschaffenen Delikt bestraft — bis zu drei Jahren Freiheitsstrafe oder einer Geldstrafe bis zu drei Millionen Yen.",
   "pt": "Fotografar secretamente uma pessoa numa postura sexual é punido ao abrigo do crime criado em 2023 — até três anos de prisão ou uma multa até três milhões de ienes.",
   "it": "Fotografare di nascosto una persona in postura sessuale è punito ai sensi del reato creato nel 2023 — fino a tre anni di reclusione o una multa fino a tre milioni di yen."
  },
  "story": {
   "ja": "カメラを向ける側の責任を、法律は年々重くしています。以前は条例や軽犯罪法でしか捕捉できなかった盗撮を、2023年施行の撮影罪が正面から犯罪にしました。写真を撮ること自体は自由でも、人の尊厳を盗む撮影は別——撮影者の倫理を、法律が条文で宣言した形です。",
   "en": "The responsibility of the person behind the camera grows heavier year by year. Voyeuristic filming, once reachable only through ordinances and minor-offence law, became a crime in its own right in 2023. Photography is free — but filming that steals a person's dignity is something else. The statute declares the photographer's ethics in so many words."
  },
  "view": {
   "ja": "撮影罪は、性犯罪の法体系を『行為の種類ごと』に再編した2023年改正の中核のひとつ。不同意性交等罪の創設と並び、スマートフォンと小型カメラの普及が作った新しい被害の形に、刑法典の外の特別法で応えた。押収した記録の消去まで定める点に、被害の拡散を止めるという現代的な立法の意志が表れている。",
   "en": "The filming offence is a core of the 2023 reorganisation of sexual-offence law by type of act. Alongside the new non-consensual intercourse offence, it answers — in a special act outside the Penal Code — the new shapes of harm made by smartphones and miniature cameras. That it even provides for erasing seized recordings shows a modern legislative will to stop harm from spreading."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、性的満足のために他人を観察・撮影する行為は2003年性犯罪法の『のぞき（voyeurism）』として処罰される。",
     "en": "In the United Kingdom, observing or recording another person for sexual gratification is punishable as voyeurism under the Sexual Offences Act 2003."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2003/42/section/67"
   }
  ],
  "links": [
   {
    "u": "../photo-wall/",
    "ja": "写真美術館",
    "en": "PHOTOS"
   }
  ]
 },
 {
  "id": "crime-cinema",
  "scene": "crime",
  "motif": "eye",
  "law": "映画の盗撮の防止に関する法律",
  "lawName": {
   "ja": "映画の盗撮防止法",
   "en": "Act on Prevention of Camcording of Films",
   "ko": "영화 도촬 방지법",
   "zh": "防止电影偷录法",
   "zht": "防止電影偷錄法",
   "es": "Ley de Prevención de la Grabación de Películas",
   "fr": "Loi sur la prévention de l'enregistrement de films",
   "de": "Gesetz zur Verhinderung des Abfilmens von Filmen",
   "pt": "Lei de Prevenção da Gravação de Filmes",
   "it": "Legge sulla prevenzione della registrazione di film"
  },
  "articleLabel": {
   "ja": "第4条",
   "en": "Art. 4",
   "ko": "제4조",
   "zh": "第4条",
   "zht": "第4條",
   "es": "art. 4",
   "fr": "art. 4",
   "de": "Art. 4",
   "pt": "art. 4",
   "it": "art. 4"
  },
  "quote": "映画の盗撮については、著作権法第三十条第一項の規定は、適用せず、映画の盗撮を行った者に対する同法第百十九条第一項の規定の適用については、同項中「第三十条第一項（第百二条第一項において準用する場合を含む。第三項において同じ。）に定める私的使用の目的をもつて自ら著作物若しくは実演等の複製を行つた者、第百十三条第二項」とあるのは、「第百十三条第二項」とする。",
  "enTitle": null,
  "source": "https://laws.e-gov.go.jp/law/419AC1000000065",
  "title": {
   "ja": "映画館での盗撮",
   "en": "Camcording in the cinema",
   "ko": "영화관에서의 불법 촬영",
   "zh": "在影院偷录电影",
   "zht": "在影院偷錄電影",
   "es": "Grabar en el cine",
   "fr": "Filmer au cinéma",
   "de": "Filmen im Kino",
   "pt": "Filmar no cinema",
   "it": "Filmare al cinema"
  },
  "one": {
   "ja": "映画館で映画を盗撮したら、『私的利用だから』は通用しない。公開後8か月までは著作権法の特例で処罰の対象になる。",
   "en": "Camcord a film in a cinema and 'it was for private use' will not save you. For eight months after release, a special rule of copyright law makes it punishable.",
   "ko": "영화관에서 영화를 촬영하면 '개인적 사용이었다'고 해도 소용없습니다. 개봉 후 8개월 동안은 저작권법의 특별 규칙으로 처벌됩니다.",
   "zh": "在影院偷录电影，“只是私人使用”救不了你。影片上映后八个月内，著作权法的特别规则使之可罚。",
   "zht": "在影院偷錄電影，「只是私人使用」救不了你。影片上映後八個月內，著作權法的特別規則使之可罰。",
   "es": "Graba una película en un cine y el «era para uso privado» no te salvará. Durante ocho meses tras el estreno, una regla especial del derecho de autor lo hace punible.",
   "fr": "Filmez un film au cinéma et « c'était pour un usage privé » ne vous sauvera pas. Pendant huit mois après la sortie, une règle spéciale du droit d'auteur le rend punissable.",
   "de": "Nehmen Sie einen Film im Kino auf, rettet Sie «es war für den privaten Gebrauch» nicht. Acht Monate nach der Veröffentlichung macht eine Sonderregel des Urheberrechts dies strafbar.",
   "pt": "Filme um filme no cinema e o «era para uso privado» não o salvará. Durante oito meses após a estreia, uma regra especial do direito de autor torna-o punível.",
   "it": "Filma un film al cinema e «era per uso privato» non ti salverà. Per otto mesi dopo l'uscita, una regola speciale del diritto d'autore lo rende punibile."
  },
  "story": {
   "ja": "上映中のスクリーンをスマホで撮る行為。映画の盗撮防止法4条は、著作権法30条の私的使用目的の複製を盗撮には認めず、公開から8か月以内の盗撮を罰則の対象に残します。映画館の『NO MORE 映画泥棒』の警告が、法律の条文に裏打ちされているのです。",
   "en": "Filming the screen during a screening. Article 4 of the Camcording Prevention Act denies the private-use copying allowance of Copyright Act Article 30 to camcording, keeping camcording within eight months of release inside the reach of penalties. The 'No More Movie Thieves' warning in Japanese cinemas has a statute behind it."
  },
  "view": {
   "ja": "この法律は2007年、海賊版DVDの出所が映画館の盗撮だった時代に生まれた議員立法。面白いのは、禁止を新設するのではなく『私的使用の例外を外す』という特例の書き方で、著作権法の体系の中に盗撮だけを切り分けた点。技術の変化で被害の形が変わるたび、法律がこうした外科手術的な改正で応じてきた歴史の断面である。",
   "en": "This act was Diet-member legislation born in 2007, when pirated DVDs traced back to cinema camcording. Its technique is elegant: rather than creating a new prohibition, it carves camcording out of the private-use exception inside the Copyright Act's own system. Each shift in technology's harms has been met by surgical amendments like this one."
  },
  "world": [
   {
    "c": "US",
    "text": {
     "ja": "米国では、映画館などの上映施設で映画を無断で録画する行為は連邦法で犯罪とされ、懲役刑の対象になる。",
     "en": "In the United States, recording a motion picture without authorisation in an exhibition facility is a federal crime carrying imprisonment."
    },
    "source": "https://uscode.house.gov/us/usc/t18/s2319B"
   }
  ],
  "links": [
   {
    "u": "../film/",
    "ja": "映画図鑑",
    "en": "FILM"
   }
  ]
 },
 {
  "id": "home-branch",
  "scene": "home",
  "motif": "branch",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第233条",
   "en": "Art. 233",
   "ko": "제233조",
   "zh": "第233条",
   "zht": "第233條",
   "es": "art. 233",
   "fr": "art. 233",
   "de": "Art. 233",
   "pt": "art. 233",
   "it": "art. 233"
  },
  "quote": "土地の所有者は、隣地の竹木の枝が境界線を越えるときは、その竹木の所有者に、その枝を切除させることができる。",
  "enTitle": "Civil Code — Article 233",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "隣の木の枝と根",
   "en": "Overhanging branches and roots",
   "ko": "넘어오는 가지와 뿌리",
   "zh": "越界的树枝与树根",
   "zht": "越界的樹枝與樹根",
   "es": "Ramas y raíces que invaden",
   "fr": "Branches et racines qui dépassent",
   "de": "Überhängende Äste und Wurzeln",
   "pt": "Ramos e raízes que invadem",
   "it": "Rami e radici che sconfinano"
  },
  "one": {
   "ja": "隣の木の枝が越境したら、木の所有者に切除を求められる。催告しても切らなければ、自分で切れる場合もある。根は自分で切り取れる。",
   "en": "Branches crossing from a neighbour's tree: you may demand the owner cut them, and in set cases cut them yourself. Roots you may cut on your own.",
   "ko": "이웃 나무에서 넘어온 가지는 소유자에게 자르라고 요구할 수 있고, 정해진 경우 스스로 자를 수도 있습니다. 뿌리는 스스로 자를 수 있습니다.",
   "zh": "邻居家树木的枝条越界时，你可以要求所有人剪除，在规定的情形下也可以自己剪。树根则可以自行剪除。",
   "zht": "鄰居家樹木的枝條越界時，你可以要求所有人剪除，在規定的情形下也可以自己剪。樹根則可以自行剪除。",
   "es": "Ramas que cruzan desde el árbol del vecino: puedes exigir al propietario que las corte, y en casos determinados cortarlas tú mismo. Las raíces puedes cortarlas por tu cuenta.",
   "fr": "Branches franchissant la limite depuis l'arbre du voisin : vous pouvez exiger du propriétaire qu'il les coupe, et dans des cas déterminés les couper vous-même. Les racines, vous pouvez les couper de vous-même.",
   "de": "Äste, die vom Baum des Nachbarn herüberragen: Sie können vom Eigentümer verlangen, sie zu schneiden, und in festgelegten Fällen selbst schneiden. Wurzeln dürfen Sie aus eigenem Recht schneiden.",
   "pt": "Ramos que cruzam da árvore do vizinho: pode exigir ao proprietário que os corte e, em casos definidos, cortá-los você mesmo. As raízes pode cortá-las por sua conta.",
   "it": "Rami che attraversano dall'albero del vicino: puoi esigere dal proprietario che li tagli e, in casi definiti, tagliarli tu stesso. Le radici puoi tagliarle per conto tuo."
  },
  "story": {
   "ja": "隣家の柿の木の枝が塀を越えて伸び、落ち葉と実で困っている。民法233条は、まず竹木の所有者に枝の切除を求めるのが原則。2023年施行の改正で、催告しても相当期間内に切らない場合などは、自ら切り取ることも可能になりました。境界を越えた根の方は、昔から自分で切り取ってよいとされています。",
   "en": "A neighbour's persimmon tree overhangs your fence, dropping leaves and fruit. Article 233 starts with demanding the tree's owner cut the branches. Since the 2023 reform, if they fail to act within a reasonable time after your demand, you may cut them yourself in defined cases. Roots crossing the boundary have long been yours to cut."
  },
  "view": {
   "ja": "枝と根で扱いが違うのは、枝の切除は木を傷める度合いや所有権への影響が大きいという、明治の起草者の繊細なバランス感覚の表れ。2023年改正は、所有者不明の空き地・空き家の増加で『頼む相手がいない』問題が深刻化したことへの対応。相隣関係のルールは、都市の過密と地方の過疎という、現代日本の二つの顔を映している。",
   "en": "The different treatment of branches and roots reflects the Meiji drafters' fine balance: cutting branches can injure the tree and the owner's rights more deeply. The 2023 reform answers the growing problem of owner-unknown vacant land — 'no one to ask'. Neighbour-relations rules mirror modern Japan's two faces: urban crowding and rural hollowing-out."
  },
  "world": [
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、越境した枝は自分で切ることはできず、隣人に切らせることしかできないと民法典が定めている。",
     "en": "In France, the Civil Code does not allow you to cut overhanging branches yourself — you may only compel the neighbour to cut them."
    },
    "source": "https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000006430148"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、越境した枝は、隣人に相当の期間を定めて除去を求め、それがされなければ自分で切り取れると定める。",
     "en": "In Germany, for overhanging branches you set the neighbour a reasonable deadline to remove them, and if they do not, you may cut them yourself."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__910.html"
   }
  ]
 },
 {
  "id": "home-condo",
  "scene": "home",
  "motif": "house",
  "law": "建物の区分所有等に関する法律",
  "lawName": {
   "ja": "建物の区分所有等に関する法律",
   "en": "Act on Building Unit Ownership, etc.",
   "ko": "건물 구분소유 등에 관한 법률",
   "zh": "建筑物区分所有法",
   "zht": "建築物區分所有法",
   "es": "Ley de Propiedad Horizontal de Edificios",
   "fr": "Loi sur la copropriété des bâtiments",
   "de": "Gesetz über Wohnungseigentum",
   "pt": "Lei da Propriedade Horizontal de Edifícios",
   "it": "Legge sulla proprietà edilizia per piani"
  },
  "articleLabel": {
   "ja": "第3条・第6条",
   "en": "Arts. 3 & 6",
   "ko": "제3조·제6조",
   "zh": "第3条·第6条",
   "zht": "第3條·第6條",
   "es": "arts. 3 y 6",
   "fr": "art. 3 et 6",
   "de": "Art. 3 und 6",
   "pt": "arts. 3 e 6",
   "it": "artt. 3 e 6"
  },
  "quote": "区分所有者は、全員で、建物並びにその敷地及び附属施設の管理を行うための団体を構成し、この法律の定めるところにより、集会を開き、規約を定め、及び管理者を置くことができる。",
  "enTitle": "Act on Building Unit Ownership, etc. — Articles 3 and 6",
  "source": "https://laws.e-gov.go.jp/law/337AC0000000069",
  "title": {
   "ja": "マンションの管理組合",
   "en": "Condominium owners' associations",
   "ko": "맨션 관리조합",
   "zh": "公寓业主管理组合",
   "zht": "公寓業主管理組合",
   "es": "Comunidades de propietarios",
   "fr": "Associations de copropriétaires",
   "de": "Wohnungseigentümergemeinschaften",
   "pt": "Associações de condóminos",
   "it": "Associazioni di condomini"
  },
  "one": {
   "ja": "マンションの区分所有者は全員で管理組合を構成し、集会と規約で建物を管理する。共同の利益に反する行為はできない。",
   "en": "All unit owners together form a management association, running the building through meetings and bylaws. No owner may act against the common interest.",
   "ko": "구분소유자 전원이 함께 관리조합을 이루어 총회와 규약으로 건물을 운영합니다. 어떤 소유자도 공동의 이익에 반해 행동할 수 없습니다.",
   "zh": "全体区分所有人共同组成管理组合，通过大会和规约运营大楼。任何业主不得作出违背共同利益的行为。",
   "zht": "全體區分所有人共同組成管理組合，通過大會和規約運營大樓。任何業主不得作出違背共同利益的行為。",
   "es": "Todos los propietarios forman juntos una asociación de gestión, que administra el edificio mediante reuniones y estatutos. Ningún propietario puede actuar contra el interés común.",
   "fr": "Tous les copropriétaires forment ensemble une association de gestion, qui administre le bâtiment par des réunions et des règlements. Aucun propriétaire ne peut agir contre l'intérêt commun.",
   "de": "Alle Wohnungseigentümer bilden zusammen eine Verwaltungsgemeinschaft, die das Gebäude durch Versammlungen und Satzungen betreibt. Kein Eigentümer darf gegen das gemeinsame Interesse handeln.",
   "pt": "Todos os condóminos formam juntos uma associação de gestão, que administra o edifício através de reuniões e regulamentos. Nenhum proprietário pode agir contra o interesse comum.",
   "it": "Tutti i condomini formano insieme un'associazione di gestione, che amministra l'edificio attraverso riunioni e regolamenti. Nessun proprietario può agire contro l'interesse comune."
  },
  "story": {
   "ja": "マンションで深夜の楽器演奏を繰り返す住人がいる。区分所有法6条は、共同の利益に反する行為を禁じます。管理組合は3条に基づき全区分所有者で構成され、集会の決議と管理規約で、建物の使い方のルールを決めていく。マンションは『買う』と同時に、小さな自治のメンバーになる買い物です。",
   "en": "A resident repeatedly practises an instrument late at night. Article 6 of the Unit Ownership Act forbids acts against the common interest. The association — all owners, under Article 3 — sets the building's rules through meeting resolutions and bylaws. Buying a condominium is also joining a small self-governing community."
  },
  "view": {
   "ja": "区分所有法は1962年、日本のマンション時代の幕開けに生まれた。高度成長期の都市集中が生んだ『垂直の村』をどう治めるかという実験だった。築40年超の老朽マンションが増える現在、建替えや大規模修繕の合意形成の難しさが社会問題化し、2026年4月施行の大改正では決議の要件緩和などが図られた。マンション法制は、都市生活の実験場であり続けている。",
   "en": "The Unit Ownership Act was born in 1962 at the opening of Japan's condominium era — an experiment in governing the 'vertical villages' of high-growth urbanisation. With ageing buildings over 40 years old multiplying, consensus for rebuilding and major repairs has become a social problem, and the major reform effective April 2026 eases resolution requirements. Condominium law remains a laboratory of urban life."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、区分所有者の共同体そのものが権利を持ち訴えられる主体だと法律が定め、共同体が共用部分を管理する。",
     "en": "In Germany, the statute provides that the community of unit owners itself can hold rights and be sued, and the community manages the common parts."
    },
    "source": "https://www.gesetze-im-internet.de/woeigg/__9a.html"
   }
  ]
 },
 {
  "id": "home-deposit",
  "scene": "home",
  "motif": "box",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第622条の2",
   "en": "Art. 622-2",
   "ko": "제622-2조",
   "zh": "第622-2条",
   "zht": "第622-2條",
   "es": "art. 622-2",
   "fr": "art. 622-2",
   "de": "Art. 622-2",
   "pt": "art. 622-2",
   "it": "art. 622-2"
  },
  "quote": "賃貸人は、敷金を受け取っている場合において、賃貸借が終了し、かつ、賃貸物の返還を受けたときは、賃借人に対し、その受け取った敷金の額から…債務の額を控除した残額を返還しなければならない。",
  "enTitle": "Civil Code — Article 622-2 (Security Deposits)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "敷金の返還",
   "en": "Getting the deposit back",
   "ko": "보증금 돌려받기",
   "zh": "退还押金",
   "zht": "退還押金",
   "es": "Recuperar la fianza",
   "fr": "Récupérer le dépôt de garantie",
   "de": "Die Kaution zurückbekommen",
   "pt": "Recuperar a caução",
   "it": "Riavere la cauzione"
  },
  "one": {
   "ja": "賃貸が終わって部屋を返したら、大家は敷金から未払い家賃などを差し引いた残りを返さなければならない。",
   "en": "When the lease ends and the home is returned, the landlord must refund the deposit minus any unpaid rent or other sums owed.",
   "ko": "임대가 끝나고 집을 반환하면 집주인은 미납 임대료 등 받을 금액을 뺀 보증금을 돌려줘야 합니다.",
   "zh": "租期结束并交还房屋时，房东必须退还押金，但可扣除未付租金等欠款。",
   "zht": "租期結束並交還房屋時，房東必須退還押金，但可扣除未付租金等欠款。",
   "es": "Cuando termina el alquiler y se devuelve la vivienda, el arrendador debe devolver la fianza menos los alquileres impagados u otras sumas debidas.",
   "fr": "Lorsque le bail prend fin et que le logement est rendu, le bailleur doit rembourser le dépôt, déduction faite des loyers impayés ou autres sommes dues.",
   "de": "Endet der Mietvertrag und wird die Wohnung zurückgegeben, muss der Vermieter die Kaution abzüglich unbezahlter Miete oder anderer geschuldeter Beträge erstatten.",
   "pt": "Quando o arrendamento termina e a casa é devolvida, o senhorio deve devolver a caução menos rendas não pagas ou outras quantias devidas.",
   "it": "Quando la locazione finisce e la casa viene restituita, il locatore deve rimborsare la cauzione meno gli affitti non pagati o altre somme dovute."
  },
  "story": {
   "ja": "引っ越しで退去したら、敷金から高額な修繕費が引かれていた。2020年の民法改正で新設された622条の2は、敷金の定義と返還ルールを初めて明文化。通常の使用でついた傷や経年変化（通常損耗）の修繕費は、原則として借り手の負担にならないことが、国土交通省のガイドラインでも示されています。",
   "en": "After moving out, a large repair charge is deducted from your deposit. Article 622-2, created by the 2020 Civil Code reform, defined deposits and their refund in statute for the first time. Government guidelines confirm that ordinary wear and ageing are, in principle, not the tenant's cost to restore."
  },
  "view": {
   "ja": "敷金をめぐるトラブルは、長年、国民生活センターへの相談の定番だった。改正前は敷金の定義すら条文になく、判例とガイドラインが実務を支えていた。明文化は『暗黙の慣行を誰もが読めるルールに変える』という2020年民法改正の象徴的な場面。経年変化を誰が負担するかという問いは、物の価値が時間で減るという経済の現実を法律に取り込む作業でもあった。",
   "en": "Deposit disputes were a perennial staple of consumer-centre consultations. Before the reform, 'deposit' was not even defined in the Code; case law and guidelines carried the practice. Codifying it symbolised the 2020 reform's mission of turning tacit custom into rules anyone can read — including the economic reality that things lose value with time."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、敷金にあたる担保は家賃の3か月分が上限で、借主は3回の分割払いができ、家主は分別して運用する。",
     "en": "In Germany, the deposit security is capped at 3 months' rent, the tenant may pay in three instalments, and the landlord must keep the money separate."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__551.html"
   },
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、敷金は家賃の1か月分が上限で、鍵の返還から原則2か月以内、部屋の状態が変わらなければ1か月以内に返す。",
     "en": "In France, the deposit is capped at 1 month's rent and must be returned within 2 months of handing back the keys — within 1 month if the property's condition is unchanged."
    },
    "source": "https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000028806696"
   }
  ]
 },
 {
  "id": "home-lease",
  "scene": "home",
  "motif": "sign",
  "law": "借地借家法",
  "lawName": {
   "ja": "借地借家法",
   "en": "Act on Land and Building Leases",
   "ko": "토지·건물 임대차법",
   "zh": "土地建筑租赁法",
   "zht": "土地建築租賃法",
   "es": "Ley de Arrendamientos de Terrenos y Edificios",
   "fr": "Loi sur les baux fonciers et immobiliers",
   "de": "Gesetz über Grundstücks- und Gebäudemieten",
   "pt": "Lei dos Arrendamentos de Terrenos e Edifícios",
   "it": "Legge sulle locazioni di terreni ed edifici"
  },
  "articleLabel": {
   "ja": "第26条・第28条",
   "en": "Arts. 26 & 28",
   "ko": "제26조·제28조",
   "zh": "第26条·第28条",
   "zht": "第26條·第28條",
   "es": "arts. 26 y 28",
   "fr": "art. 26 et 28",
   "de": "Art. 26 und 28",
   "pt": "arts. 26 e 28",
   "it": "artt. 26 e 28"
  },
  "quote": "当事者が期間の満了の一年前から六月前までの間に相手方に対して更新をしない旨の通知…をしなかったときは、従前の契約と同一の条件で契約を更新したものとみなす。",
  "enTitle": "Act on Land and Building Leases — Articles 26 and 28",
  "source": "https://laws.e-gov.go.jp/law/403AC0000000090",
  "title": {
   "ja": "賃貸の更新と立退き",
   "en": "Lease renewal and eviction protection",
   "ko": "임대 갱신과 퇴거 보호",
   "zh": "租赁续期与解约保护",
   "zht": "租賃續期與解約保護",
   "es": "Renovación del alquiler y protección frente al desahucio",
   "fr": "Renouvellement du bail et protection contre l'expulsion",
   "de": "Mietverlängerung und Kündigungsschutz",
   "pt": "Renovação do arrendamento e proteção contra o despejo",
   "it": "Rinnovo della locazione e protezione dallo sfratto"
  },
  "one": {
   "ja": "賃貸借は、大家が期間満了の1年前〜6か月前に通知しなければ自動的に更新したものとみなされる。大家からの解約には『正当の事由』が必要。",
   "en": "If the landlord gives no notice between one year and six months before the term ends, the lease is deemed renewed. A landlord's termination requires 'just cause'.",
   "ko": "집주인이 기간 종료 1년 전부터 6개월 전까지 통지하지 않으면 임대는 갱신된 것으로 봅니다. 집주인의 해지에는 '정당한 사유'가 필요합니다.",
   "zh": "房东若未在租期届满前一年至六个月之间发出通知，租赁视为续期。房东解约须有“正当理由”。",
   "zht": "房東若未在租期屆滿前一年至六個月之間發出通知，租賃視為續期。房東解約須有「正當理由」。",
   "es": "Si el arrendador no avisa entre un año y seis meses antes del fin del plazo, el alquiler se entiende renovado. La resolución por el arrendador requiere «causa justa».",
   "fr": "Si le bailleur ne donne pas congé entre un an et six mois avant la fin du terme, le bail est réputé renouvelé. La résiliation par le bailleur exige une « juste cause ».",
   "de": "Gibt der Vermieter zwischen einem Jahr und sechs Monaten vor Ablauf keine Kündigung, gilt der Mietvertrag als verlängert. Eine Kündigung des Vermieters erfordert einen «wichtigen Grund».",
   "pt": "Se o senhorio não avisar entre um ano e seis meses antes do fim do prazo, o arrendamento considera-se renovado. A resolução pelo senhorio requer «justa causa».",
   "it": "Se il locatore non dà disdetta tra un anno e sei mesi prima della fine del termine, la locazione si considera rinnovata. La risoluzione da parte del locatore richiede una «giusta causa»."
  },
  "story": {
   "ja": "賃貸マンションの契約満了が近づいたのに、大家から何の連絡もない。この場合、借地借家法26条で契約は従前と同じ条件で更新されたものとみなされます。大家が『出て行ってほしい』と言うには、28条の正当事由——大家自身が使う必要性や立退料の提供など、事情の総合判断が必要です。",
   "en": "Your rental's term is ending and the landlord says nothing. Under Article 26 of the Land and House Lease Act, the lease is deemed renewed on the same terms. For the landlord to ask you to leave, Article 28 requires just cause — the landlord's own need to use the property, an offer of relocation money, and other circumstances weighed together."
  },
  "view": {
   "ja": "借地借家法の正当事由は、大正時代の借家法に始まり、戦時統制を経て『住まいを失う弱さ』への保護として育った。大家の財産権と借り手の居住の安定の衝突は、都市化のたびに燃え上がる古典的な論点。2000年に定期借家制度が導入され、『終わりのある賃貸』も選べるようになったが、普通借家の強い保護は今も日本の賃貸の標準である。",
   "en": "The just-cause doctrine began in the Taishō-era House Lease Act and grew, through wartime controls, into protection against the vulnerability of losing one's home. Owner's property rights versus tenants' housing stability is a classic conflict reignited by every wave of urbanisation. Fixed-term leases arrived in 2000 as an option, but the strong protection of ordinary leases remains Japan's standard."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、家主が賃貸借を解約するには自己使用などの正当な利益が必要で、家賃値上げ目的の解約は認められない。",
     "en": "In Germany, a landlord needs a legitimate interest such as personal use to terminate a tenancy, and termination in order to raise the rent is not permitted."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__573.html"
   }
  ]
 },
 {
  "id": "home-mortgage",
  "scene": "home",
  "motif": "key",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第369条",
   "en": "Art. 369",
   "ko": "제369조",
   "zh": "第369条",
   "zht": "第369條",
   "es": "art. 369",
   "fr": "art. 369",
   "de": "Art. 369",
   "pt": "art. 369",
   "it": "art. 369"
  },
  "quote": "抵当権者は、債務者又は第三者が占有を移転しないで債務の担保に供した不動産について、他の債権者に先立って自己の債権の弁済を受ける権利を有する。",
  "enTitle": "Civil Code — Article 369 (Mortgages)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "抵当権",
   "en": "Mortgages",
   "ko": "저당권",
   "zh": "抵押权",
   "zht": "抵押權",
   "es": "Hipotecas",
   "fr": "Hypothèques",
   "de": "Hypotheken",
   "pt": "Hipotecas",
   "it": "Ipoteche"
  },
  "one": {
   "ja": "抵当権は、家を手放さずに担保に入れ、借りた人が払えなくなったら他の債権者より先に弁済を受けられる権利。",
   "en": "A mortgage lets you pledge a home without giving it up; if the borrower defaults, the mortgagee is repaid ahead of other creditors.",
   "ko": "저당권은 집을 내주지 않고도 담보로 맡길 수 있게 합니다. 채무자가 갚지 못하면 저당권자가 다른 채권자보다 먼저 변제받습니다.",
   "zh": "抵押权让你不必交出房屋即可设押；借款人违约时，抵押权人优先于其他债权人受偿。",
   "zht": "抵押權讓你不必交出房屋即可設押；借款人違約時，抵押權人優先於其他債權人受償。",
   "es": "Una hipoteca te permite pignorar una casa sin entregarla; si el prestatario incumple, el acreedor hipotecario cobra antes que otros acreedores.",
   "fr": "Une hypothèque vous permet de mettre une maison en gage sans la céder ; si l'emprunteur fait défaut, le créancier hypothécaire est remboursé avant les autres créanciers.",
   "de": "Eine Hypothek erlaubt es, ein Haus zu verpfänden, ohne es aufzugeben; zahlt der Kreditnehmer nicht, wird der Hypothekengläubiger vor anderen Gläubigern befriedigt.",
   "pt": "Uma hipoteca permite-lhe penhorar uma casa sem a entregar; se o mutuário não cumprir, o credor hipotecário é reembolsado antes de outros credores.",
   "it": "Un'ipoteca ti permette di impegnare una casa senza consegnarla; se il mutuatario non adempie, il creditore ipotecario viene rimborsato prima degli altri creditori."
  },
  "story": {
   "ja": "住宅ローンで家を買うとき、銀行はその家に抵当権を設定します（民法369条）。住み続けながら担保にできるのが抵当権の発明のすごさで、万一返済が滞れば、銀行は競売で優先的に回収できます。ローンを完済したら、抵当権の抹消登記をして初めて『完全に自分の家』になります。",
   "en": "Buying a home with a housing loan, the bank takes a mortgage over the house (Art. 369). The genius of the mortgage is that you pledge the home while living in it; if payments fail, the bank recovers first through auction. Repay in full and cancel the registration, and the home is wholly yours at last."
  },
  "view": {
   "ja": "抵当権は古代ギリシャの『ヒュポテーケー』に起源を持つ。占有を移さない担保は、農業や商業の資本調達を爆発的に広げ、近代経済の土台になった。日本では明治の民法で整備され、住宅ローンの普及とともに一般家庭にも浸透した。『住みながら借りる』仕組みは、信用経済の最も身近な発明品である。",
   "en": "The mortgage descends from the Greek hypotheke. Non-possessory security explosively widened access to capital for farming and commerce, becoming a foundation of the modern economy. Japan codified it in the Meiji Civil Code, and housing loans carried it into ordinary households. 'Borrowing while you live there' is the credit economy's most familiar invention."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツの抵当権（ヒポテーク）は、特定の金銭債権を土地の価値から満足させる権利として定義され、将来の債権にも設定できる。",
     "en": "In Germany, the mortgage (Hypothek) is defined as a right to have a specific monetary claim satisfied from the land's value, and it can also secure future claims."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__1113.html"
   }
  ]
 },
 {
  "id": "home-noise",
  "scene": "home",
  "motif": "sound",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第709条",
   "en": "Art. 709",
   "ko": "제709조",
   "zh": "第709条",
   "zht": "第709條",
   "es": "art. 709",
   "fr": "art. 709",
   "de": "Art. 709",
   "pt": "art. 709",
   "it": "art. 709"
  },
  "quote": "故意又は過失によって他人の権利又は法律上保護される利益を侵害した者は、これによって生じた損害を賠償する責任を負う。",
  "enTitle": "Civil Code — Article 709 (Compensation for Damages Caused by Tort)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "騒音と受忍限度",
   "en": "Noise and the tolerance limit",
   "ko": "소음과 수인한도",
   "zh": "噪音与容忍限度",
   "zht": "噪音與容忍限度",
   "es": "El ruido y el límite de tolerancia",
   "fr": "Le bruit et la limite de tolérance",
   "de": "Lärm und die Zumutbarkeitsgrenze",
   "pt": "Ruído e o limite de tolerância",
   "it": "Rumore e limite di tolleranza"
  },
  "one": {
   "ja": "騒音で損害を受けたら民法709条で賠償が問題になる。どこまで我慢すべきか（受忍限度）は条文になく、判例が判断する。",
   "en": "Noise damage is handled as a tort under Article 709. How much must be tolerated — the tolerance limit — is not in any statute; case law decides.",
   "ko": "소음 피해는 709조의 불법행위로 다룹니다. 얼마나 참아야 하는지, 즉 수인한도는 어떤 법률에도 적혀 있지 않고 판례가 정합니다.",
   "zh": "噪音损害依第709条作为侵权处理。必须容忍到什么程度——容忍限度——任何法律都没有规定，由判例决定。",
   "zht": "噪音損害依第709條作為侵權處理。必須容忍到什麼程度——容忍限度——任何法律都沒有規定，由判例決定。",
   "es": "El daño por ruido se trata como acto ilícito según el artículo 709. Cuánto hay que tolerar —el límite de tolerancia— no está en ninguna ley; lo deciden los precedentes.",
   "fr": "Le dommage causé par le bruit est traité comme un délit selon l'article 709. Combien faut-il tolérer — la limite de tolérance — ne figure dans aucune loi ; la jurisprudence en décide.",
   "de": "Lärmschäden werden als unerlaubte Handlung nach Artikel 709 behandelt. Wie viel ertragen werden muss — die Zumutbarkeitsgrenze — steht in keinem Gesetz; die Rechtsprechung entscheidet.",
   "pt": "O dano por ruído é tratado como ato ilícito ao abrigo do artigo 709. Quanto se deve tolerar — o limite de tolerância — não está em nenhuma lei; os precedentes decidem.",
   "it": "Il danno da rumore è trattato come atto illecito ai sensi dell'articolo 709. Quanto si debba tollerare — il limite di tolleranza — non è in nessuna legge; decidono i precedenti."
  },
  "story": {
   "ja": "隣の家の深夜の騒音で眠れない日々が続く。法律には『何デシベルまで』という明文の線引きはなく、騒音の程度・地域の性質・被害の様子などを総合して『受忍限度』を超えたかどうかを裁判所が判断します。まずは記録を取り、自治体の相談窓口や調停を使うのも現実的な道です。",
   "en": "Night after night, a neighbour's late noise keeps you awake. No statute draws a line at a set decibel level; courts weigh the noise's degree, the neighbourhood's character and the harm, asking whether the tolerance limit was exceeded. Keeping records and using municipal consultation or mediation are realistic first steps."
  },
  "view": {
   "ja": "受忍限度論は、公害問題が深刻化した昭和の判例が育てた法理。騒音・振動・悪臭のような『量の問題』を、権利侵害の有無という法の言葉に翻訳するための知恵だった。大阪空港訴訟などの公害訴訟で鍛えられ、今は生活騒音やペットの鳴き声といった身近な紛争に使われる。条文のないところに判例が法を作る、日本の私法の柔軟さを示す例である。",
   "en": "The tolerance-limit doctrine was grown by Shōwa-era case law amid severe pollution disputes — wisdom for translating harms of degree (noise, vibration, odour) into law's language of rights. Forged in pollution suits like the Osaka Airport case, it now serves everyday disputes over household noise and barking dogs: Japanese private law making law where no statute speaks."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、騒音などの侵入は基準値や土地の通常の利用の範囲なら受忍し、度を超えれば金銭の調整を求められる。",
     "en": "In Germany, intrusions such as noise must be tolerated within guideline values and the customary use of land; beyond that, monetary adjustment can be claimed."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__906.html"
   },
   {
    "c": "UK",
    "text": {
     "ja": "英国では、健康を害する騒音は法律上の迷惑（ニュイサンス）とされ、自治体が調査して対処する仕組みが法律にある。",
     "en": "In the United Kingdom, noise that harms health is a statutory nuisance, and the law provides a scheme under which local authorities investigate and act."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1990/43/section/79"
   }
  ]
 },
 {
  "id": "home-prescription",
  "scene": "home",
  "motif": "hourglass",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第162条",
   "en": "Art. 162",
   "ko": "제162조",
   "zh": "第162条",
   "zht": "第162條",
   "es": "art. 162",
   "fr": "art. 162",
   "de": "Art. 162",
   "pt": "art. 162",
   "it": "art. 162"
  },
  "quote": "二十年間、所有の意思をもって、平穏に、かつ、公然と他人の物を占有した者は、その所有権を取得する。",
  "enTitle": "Civil Code — Article 162 (Acquisitive Prescription)",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "取得時効",
   "en": "Acquiring ownership by prescription",
   "ko": "취득시효로 소유권 얻기",
   "zh": "以取得时效取得所有权",
   "zht": "以取得時效取得所有權",
   "es": "Adquirir la propiedad por prescripción",
   "fr": "Acquérir la propriété par prescription",
   "de": "Eigentum durch Ersitzung erwerben",
   "pt": "Adquirir a propriedade por prescrição",
   "it": "Acquisire la proprietà per usucapione"
  },
  "one": {
   "ja": "他人の物を『自分の物だ』という意思で20年（善意・無過失なら10年）占有し続けると、所有権を取得する。",
   "en": "Possess another's property as your own, peacefully and openly, for 20 years — 10 if you began in good faith without negligence — and you acquire ownership.",
   "ko": "타인의 물건을 자신의 것으로 평화롭고 공공연히 20년간 점유하면 소유권을 얻습니다. 선의·무과실로 시작했다면 10년입니다.",
   "zh": "以自己的意思、和平而公然地占有他人之物20年，即取得所有权——若开始时善意且无过失，则为10年。",
   "zht": "以自己的意思、和平而公然地佔有他人之物20年，即取得所有權——若開始時善意且無過失，則為10年。",
   "es": "Posee la propiedad ajena como tuya, pacífica y abiertamente, durante 20 años —10 si empezaste de buena fe y sin negligencia— y adquieres la propiedad.",
   "fr": "Possédez le bien d'autrui comme le vôtre, paisiblement et ouvertement, pendant 20 ans — 10 si vous avez commencé de bonne foi et sans négligence — et vous en acquérez la propriété.",
   "de": "Besitzen Sie fremdes Eigentum als Ihr eigenes, friedlich und offen, 20 Jahre lang — 10, wenn Sie gutgläubig und ohne Fahrlässigkeit begannen — und Sie erwerben das Eigentum.",
   "pt": "Possua a propriedade de outro como sua, pacífica e abertamente, durante 20 anos — 10 se começou de boa-fé e sem negligência — e adquire a propriedade.",
   "it": "Possiedi la proprietà di un altro come tua, pacificamente e apertamente, per 20 anni — 10 se hai cominciato in buona fede e senza negligenza — e ne acquisti la proprietà."
  },
  "story": {
   "ja": "代々、自分の土地だと思って畑にしていた場所が、実は登記上は他人の土地だった。民法162条の取得時効が完成していれば、長年の占有の事実が所有権に変わります。境界が曖昧なまま世代を重ねた土地で問題になることが多く、所有者不明土地問題の文脈でも注目される制度です。",
   "en": "A field your family has farmed for generations as its own turns out, on the register, to belong to someone else. If acquisitive prescription under Article 162 has completed, long possession itself becomes ownership. It often surfaces where boundaries blurred across generations, and draws attention amid Japan's owner-unknown land problem."
  },
  "view": {
   "ja": "取得時効はローマ法の『使用取得（ウスカピオ）』以来の古い制度で、長く続いた事実状態を権利に格上げすることで社会の安定を図る知恵。『権利の上に眠る者は保護しない』消滅時効と対の仕組みである。所有者不明土地が国土の約2割に上るとされる現代日本では、時効制度が放置された土地の出口になりうるか、議論が続いている。",
   "en": "Acquisitive prescription descends from Roman usucapio: upgrading a long-standing factual state into a right, for social stability. It pairs with extinctive prescription — the law does not protect those who sleep on their rights. With owner-unknown land said to cover some 20% of Japan's territory, whether prescription can be an exit for neglected land remains debated."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、土地登記簿に所有者として30年間登記され占有を続けた場合に所有権を取得すると民法典が定めている。",
     "en": "In Germany, the Civil Code provides that a person registered as owner in the land register for 30 years while in possession acquires ownership."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__900.html"
   }
  ]
 },
 {
  "id": "home-registry",
  "scene": "home",
  "motif": "book",
  "law": "民法",
  "lawName": {
   "ja": "民法",
   "en": "Civil Code",
   "ko": "민법",
   "zh": "民法",
   "zht": "民法",
   "es": "Código Civil",
   "fr": "Code civil",
   "de": "Bürgerliches Gesetzbuch",
   "pt": "Código Civil",
   "it": "Codice civile"
  },
  "articleLabel": {
   "ja": "第177条",
   "en": "Art. 177",
   "ko": "제177조",
   "zh": "第177条",
   "zht": "第177條",
   "es": "art. 177",
   "fr": "art. 177",
   "de": "Art. 177",
   "pt": "art. 177",
   "it": "art. 177"
  },
  "quote": "不動産に関する物権の得喪及び変更は、不動産登記法その他の登記に関する法律の定めるところに従いその登記をしなければ、第三者に対抗することができない。",
  "enTitle": "Civil Code — Article 177",
  "source": "https://laws.e-gov.go.jp/law/129AC0000000089",
  "title": {
   "ja": "登記の対抗力",
   "en": "Registration and third parties",
   "ko": "등기와 제3자",
   "zh": "登记与第三人",
   "zht": "登記與第三人",
   "es": "Registro y terceros",
   "fr": "Enregistrement et tiers",
   "de": "Registrierung und Dritte",
   "pt": "Registo e terceiros",
   "it": "Registrazione e terzi"
  },
  "one": {
   "ja": "不動産の権利の得失・変更は、登記をしなければ第三者に対抗できない。",
   "en": "Acquiring, losing or changing a right in real property cannot be asserted against third parties unless it is registered.",
   "ko": "부동산 권리의 취득, 소멸, 변경은 등기하지 않으면 제3자에게 주장할 수 없습니다.",
   "zh": "不动产物权的取得、丧失或变更，未经登记不得对抗第三人。",
   "zht": "不動產物權的取得、喪失或變更，未經登記不得對抗第三人。",
   "es": "La adquisición, pérdida o cambio de un derecho sobre un inmueble no puede oponerse a terceros salvo que esté registrado.",
   "fr": "L'acquisition, la perte ou le changement d'un droit sur un bien immobilier ne peut être opposé aux tiers que s'il est enregistré.",
   "de": "Erwerb, Verlust oder Änderung eines Rechts an einem Grundstück können Dritten gegenüber nicht geltend gemacht werden, wenn sie nicht registriert sind.",
   "pt": "A aquisição, perda ou alteração de um direito sobre um imóvel não pode ser oposta a terceiros salvo se estiver registada.",
   "it": "L'acquisto, la perdita o il cambiamento di un diritto su un immobile non può essere opposto ai terzi salvo che sia registrato."
  },
  "story": {
   "ja": "土地を買って代金を払ったのに、売主が同じ土地を別の人にも売ってしまった（二重譲渡）。先に登記をした方が、相手に『自分の土地だ』と主張できる——民法177条の対抗要件のルールです。不動産取引で登記が命綱と言われるのはこのためで、司法書士が担う登記実務の土台でもあります。",
   "en": "You buy land and pay, but the seller sells the same land to someone else too. Whoever registers first can assert ownership against the other — Article 177's rule of perfection by registration. That is why registration is called the lifeline of real-estate deals, and the foundation of the judicial scrivener's craft."
  },
  "view": {
   "ja": "177条は、フランス法の対抗要件主義を受け継ぐ。ドイツ法のような『登記がなければ権利自体が移らない』方式ではなく、『移るが、登記なしでは第三者に言えない』という中間的な設計を選んだ点が日本の特徴。明治の起草期、登記制度の未整備な現実との折り合いの産物だった。この選択は今も、不動産登記に公信力がない（登記を信じても保護されない）という日本法の個性につながっている。",
   "en": "Article 177 inherits the French perfection system. Rather than the German approach — no registration, no transfer at all — Japan chose a middle design: rights transfer, but cannot be asserted against third parties unregistered. It was a compromise with the undeveloped registration system of Meiji Japan, and it still explains why Japanese registration carries no public faith — trusting the register alone does not protect you."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、土地の所有権移転には当事者の合意と土地登記簿への登記の両方が必要で、登記が権利移転の要件になる。",
     "en": "In Germany, transferring land ownership requires both the parties' agreement and entry in the land register — registration is a requirement of the transfer itself."
    },
    "source": "https://www.gesetze-im-internet.de/bgb/__873.html"
   }
  ]
 },
 {
  "id": "home-culture",
  "scene": "home",
  "motif": "tree",
  "law": "文化財保護法",
  "lawName": {
   "ja": "文化財保護法",
   "en": "Act on Protection of Cultural Properties",
   "ko": "문화재보호법",
   "zh": "文化财产保护法",
   "zht": "文化財產保護法",
   "es": "Ley de Protección de Bienes Culturales",
   "fr": "Loi sur la protection des biens culturels",
   "de": "Kulturgutschutzgesetz",
   "pt": "Lei de Proteção dos Bens Culturais",
   "it": "Legge sulla protezione dei beni culturali"
  },
  "articleLabel": {
   "ja": "第93条",
   "en": "Art. 93",
   "ko": "제93조",
   "zh": "第93条",
   "zht": "第93條",
   "es": "art. 93",
   "fr": "art. 93",
   "de": "Art. 93",
   "pt": "art. 93",
   "it": "art. 93"
  },
  "quote": "土木工事その他埋蔵文化財の調査以外の目的で、貝づか、古墳その他埋蔵文化財を包蔵する土地として周知されている土地を発掘しようとする場合には、前条第一項の規定を準用する。この場合において、同項中「三十日前」とあるのは、「六十日前」と読み替えるものとする。",
  "enTitle": "Act on Protection of Cultural Properties — Article 93 (Notification of excavation for civil engineering works, etc.)",
  "source": "https://laws.e-gov.go.jp/law/325AC0100000214",
  "title": {
   "ja": "地面の下の文化財",
   "en": "Cultural property beneath the ground",
   "ko": "땅속의 문화재",
   "zh": "地下的文化财产",
   "zht": "地下的文化財產",
   "es": "Bienes culturales bajo tierra",
   "fr": "Biens culturels sous terre",
   "de": "Kulturgut unter der Erde",
   "pt": "Bens culturais debaixo da terra",
   "it": "Beni culturali sotto terra"
  },
  "one": {
   "ja": "遺跡のある土地（周知の埋蔵文化財包蔵地）を工事で掘るなら、60日前までに届出が必要。開発と保存の接点の条文。",
   "en": "To dig, for construction, in land known to contain buried cultural property, you must notify the authorities 60 days in advance — where development meets preservation.",
   "ko": "매장 문화재가 있는 것으로 알려진 땅에서 공사를 위해 땅을 파려면 60일 전에 당국에 신고해야 합니다. 개발과 보존이 만나는 곳입니다.",
   "zh": "在已知埋藏文化财产的土地上为建设而挖掘，须提前60天向当局申报——这是开发与保护相遇之处。",
   "zht": "在已知埋藏文化財產的土地上為建設而挖掘，須提前60天向當局申報——這是開發與保護相遇之處。",
   "es": "Para excavar, por una obra, en un terreno conocido por contener bienes culturales enterrados, debes avisar a las autoridades con 60 días de antelación: donde el desarrollo se encuentra con la conservación.",
   "fr": "Pour creuser, en vue d'une construction, dans un terrain connu pour contenir des biens culturels enfouis, vous devez avertir les autorités 60 jours à l'avance — là où le développement rencontre la conservation.",
   "de": "Um für Bauarbeiten in einem Grundstück zu graben, von dem bekannt ist, dass es vergrabenes Kulturgut enthält, müssen Sie die Behörden 60 Tage im Voraus benachrichtigen — wo Entwicklung auf Erhaltung trifft.",
   "pt": "Para escavar, para construção, num terreno conhecido por conter bens culturais enterrados, deve avisar as autoridades com 60 dias de antecedência — onde o desenvolvimento encontra a preservação.",
   "it": "Per scavare, per costruzione, in un terreno noto per contenere beni culturali sepolti, devi avvisare le autorità con 60 giorni di anticipo — dove lo sviluppo incontra la conservazione."
  },
  "story": {
   "ja": "マンション建設の現場で土器が出てきたら、工事は止まり発掘調査が始まる。文化財保護法93条は、貝塚や古墳などを含むと知られた土地の発掘に、60日前までの届出を求めます。調査のための発掘（92条、30日前）より長い準備期間が、記録保存の調査の時間を生むのです。",
   "en": "Pottery turns up at an apartment construction site: work stops and an excavation survey begins. Article 93 of the Cultural Properties Act requires 60 days' advance notice before digging land known to hold shell mounds, burial mounds and the like. The longer lead time — against 30 days for research excavation under Article 92 — buys time for record-preserving surveys."
  },
  "view": {
   "ja": "文化財保護法は1950年、法隆寺金堂の火災をきっかけに生まれた。埋蔵文化財の制度は『周知の包蔵地』という考え方で、まだ見ぬ遺跡を地図の上で先回りして守る。開発の自由と保存の公益の調整は、各国の遺跡法が共通して抱える課題で、日本は届出制＋記録保存という穏やかな方式を選んだ。美術館に並ぶ出土品の多くは、この条文の調査を経て来ている。",
   "en": "The Act was born in 1950 after the fire at Hōryū-ji's Golden Hall. Its buried-property system protects unseen sites in advance, on the map, through the concept of 'known containing land'. Balancing development against preservation is every country's heritage-law problem; Japan chose the gentler route of notification plus preservation by record. Many excavated pieces in museums arrived via surveys this article set in motion."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、指定された古代遺跡（スケジュールド・モニュメント）への工事は国の同意が必要で、1979年法がこれを定める。",
     "en": "In the United Kingdom, works affecting scheduled ancient monuments require state consent under the Ancient Monuments and Archaeological Areas Act 1979."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1979/46"
   }
  ],
  "links": [
   {
    "u": "../art/",
    "ja": "世界美術",
    "en": "ART"
   },
   {
    "u": "../free-atlas/",
    "ja": "不思議地図",
    "en": "FREE ATLAS"
   }
  ]
 },
 {
  "id": "net-defame",
  "scene": "net",
  "motif": "phone",
  "law": "刑法・民法",
  "lawName": {
   "ja": "刑法・民法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "刑法第230条・民法第709条",
   "en": "Art. 230 (Penal Code); Art. 709 (Civil Code)",
   "ko": "형법 제230조; 민법 제709조",
   "zh": "刑法第230条；民法第709条",
   "zht": "刑法第230條；民法第709條",
   "es": "art. 230 (Código Penal); art. 709 (Código Civil)",
   "fr": "art. 230 (Code pénal) ; art. 709 (Code civil)",
   "de": "Art. 230 (Strafgesetzbuch); Art. 709 (Bürgerliches Gesetzbuch)",
   "pt": "art. 230 (Código Penal); art. 709 (Código Civil)",
   "it": "art. 230 (Codice penale); art. 709 (Codice civile)"
  },
  "quote": "公然と事実を摘示し、人の名誉を毀損した者は、その事実の有無にかかわらず、三年以下の拘禁刑又は五十万円以下の罰金に処する。",
  "enTitle": "Penal Code — Article 230 (Defamation); Civil Code — Article 709",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "ネットの名誉毀損",
   "en": "Online defamation",
   "ko": "온라인 명예훼손",
   "zh": "网络诽谤",
   "zht": "網絡誹謗",
   "es": "Difamación en línea",
   "fr": "Diffamation en ligne",
   "de": "Online-Verleumdung",
   "pt": "Difamação em linha",
   "it": "Diffamazione online"
  },
  "one": {
   "ja": "SNSで事実を示して人の名誉を傷つけたら、真実でも名誉毀損罪になりうる。民事では損害賠償も。",
   "en": "Posting facts that damage a person's reputation can be criminal defamation — even if true. Civil damages may follow too.",
   "ko": "사람의 명예를 해치는 사실을 게시하면, 사실이라 해도 형사상 명예훼손이 될 수 있습니다. 민사상 손해배상도 따를 수 있습니다.",
   "zh": "发布损害他人名誉的事实，可能构成刑事诽谤——即使内容属实。民事损害赔偿也可能随之而来。",
   "zht": "發佈損害他人名譽的事實，可能構成刑事誹謗——即使內容屬實。民事損害賠償也可能隨之而來。",
   "es": "Publicar hechos que dañan la reputación de una persona puede ser difamación penal, aunque sean ciertos. También pueden seguirse daños civiles.",
   "fr": "Publier des faits qui portent atteinte à la réputation d'une personne peut constituer une diffamation pénale — même s'ils sont vrais. Des dommages-intérêts civils peuvent aussi suivre.",
   "de": "Tatsachen zu posten, die den Ruf einer Person schädigen, kann strafbare Verleumdung sein — selbst wenn sie wahr sind. Zivilrechtlicher Schadensersatz kann ebenfalls folgen.",
   "pt": "Publicar factos que prejudicam a reputação de uma pessoa pode ser difamação criminal — mesmo que sejam verdadeiros. Danos cíveis também podem seguir-se.",
   "it": "Pubblicare fatti che danneggiano la reputazione di una persona può essere diffamazione penale — anche se sono veri. Possono seguire anche danni civili."
  },
  "story": {
   "ja": "匿名アカウントが、ある飲食店について『食中毒を出した』と投稿した。たとえ事実でも、公然と名誉を傷つければ刑法230条の名誉毀損罪が成立しえます（公共の利害に関する真実の事実など、230条の2の例外あり）。お店側は民法709条で損害賠償を求めることもできます。",
   "en": "An anonymous account posts that a restaurant 'caused food poisoning'. Even if true, publicly damaging reputation can constitute defamation under Penal Code Article 230 — subject to the Article 230-2 exception for true statements on matters of public concern. The restaurant may also claim civil damages under Article 709."
  },
  "view": {
   "ja": "『真実でも罰せられる』のは日本の名誉毀損法の大きな特徴で、人の社会的評価を守ることを優先する設計。対照的にアメリカでは、公人については『現実的悪意』がない限り表現が広く保護される。SNS時代、誰もが発信者になったことで、この古い条文の射程は一気に広がった。表現の自由との境界は、各国で今も引き直され続けている。",
   "en": "'Punishable even if true' is a hallmark of Japanese defamation law, prioritising protection of social reputation. The United States, by contrast, broadly protects statements about public figures absent 'actual malice'. In the SNS era, when everyone is a publisher, this old article's reach exploded. The border with freedom of expression is being redrawn in every country."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、名誉毀損はその公表が名声に重大な害を与えたか、そのおそれがある場合でなければ成立しないと法律が定める。",
     "en": "In the United Kingdom, defamation is not established unless the publication has caused, or is likely to cause, serious harm to the claimant's reputation."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2013/26/section/1"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、真実だと証明できない事実を述べて名誉を傷つける行為は刑法の罪となり、公然と行えば上限は2年になる。",
     "en": "In Germany, stating facts that cannot be proven true and thereby damaging a person's honour is a criminal offence, with a maximum of 2 years where done publicly."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__186.html"
   }
  ]
 },
 {
  "id": "net-disclose",
  "scene": "net",
  "motif": "key",
  "law": "特定電気通信による情報の流通によって発生する権利侵害等への対処に関する法律（情報流通プラットフォーム対処法）",
  "lawName": {
   "ja": "特定電気通信による情報の流通によって発生する権利侵害等への対処に関する法律（情報流通プラットフォーム対処法）",
   "en": null,
   "ko": "특정 전기통신을 통한 정보 유통으로 발생한 권리 침해 등에 대한 대처에 관한 법률(정보유통플랫폼대처법)",
   "zh": "关于应对通过特定电信信息流通发生的权利侵害等事项的法律（信息流通平台应对法）",
   "zht": "關於應對通過特定電信信息流通發生的權利侵害等事項的法律（信息流通平台應對法）",
   "es": "Ley sobre el tratamiento de las infracciones de derechos derivadas de la distribución de información por telecomunicaciones especificadas (Ley de Plataformas de Distribución de Información)",
   "fr": "Loi sur le traitement des atteintes aux droits résultant de la distribution d'informations par des télécommunications spécifiées (loi sur les plateformes de distribution d'informations)",
   "de": "Gesetz über den Umgang mit Rechtsverletzungen durch Informationsverbreitung über bestimmte Telekommunikation (Informationsverbreitungsplattform-Gesetz)",
   "pt": "Lei sobre o tratamento das infrações de direitos decorrentes da distribuição de informação por telecomunicações especificadas (Lei das Plataformas de Distribuição de Informação)",
   "it": "Legge sul trattamento delle violazioni dei diritti derivanti dalla distribuzione di informazioni tramite telecomunicazioni specificate (legge sulle piattaforme di distribuzione delle informazioni)"
  },
  "articleLabel": {
   "ja": "第5条",
   "en": "Art. 5",
   "ko": "제5조",
   "zh": "第5条",
   "zht": "第5條",
   "es": "art. 5",
   "fr": "art. 5",
   "de": "Art. 5",
   "pt": "art. 5",
   "it": "art. 5"
  },
  "quote": "特定電気通信による情報の流通によって自己の権利を侵害されたとする者は、当該特定電気通信の用に供される特定電気通信設備を用いる特定電気通信役務提供者に対し、当該特定電気通信役務提供者が保有する当該権利の侵害に係る発信者情報…の開示を請求することができる。",
  "enTitle": null,
  "source": "https://laws.e-gov.go.jp/law/413AC0000000137",
  "title": {
   "ja": "発信者情報開示",
   "en": "Identifying anonymous posters",
   "ko": "익명 게시자 특정하기",
   "zh": "识别匿名发帖者",
   "zht": "識別匿名發帖者",
   "es": "Identificar a autores anónimos",
   "fr": "Identifier les auteurs anonymes",
   "de": "Anonyme Poster identifizieren",
   "pt": "Identificar autores anónimos",
   "it": "Identificare gli autori anonimi"
  },
  "one": {
   "ja": "ネットで権利を侵害された人は、プロバイダ等に発信者情報の開示を求められる。2025年に法律の名前と仕組みが新しくなった。",
   "en": "A person whose rights are infringed online may demand that providers disclose the poster's information. In 2025 the statute itself was renamed and rebuilt.",
   "ko": "온라인에서 권리를 침해당한 사람은 제공자에게 게시자의 정보 공개를 요구할 수 있습니다. 2025년에는 법률 자체의 이름이 바뀌고 구조가 새로 짜였습니다.",
   "zh": "在网上权利受侵害的人，可以要求服务提供者公开出发帖者的信息。2025年，这部法律本身被更名并重构。",
   "zht": "在網上權利受侵害的人，可以要求服務提供者公開出發帖者的信息。2025年，這部法律本身被更名並重構。",
   "es": "Una persona cuyos derechos se infringen en línea puede exigir a los proveedores que revelen la información del autor. En 2025 la propia ley fue renombrada y reconstruida.",
   "fr": "Une personne dont les droits sont violés en ligne peut exiger des fournisseurs qu'ils divulguent les informations sur l'auteur. En 2025, la loi elle-même a été renommée et reconstruite.",
   "de": "Eine Person, deren Rechte online verletzt werden, kann von Anbietern verlangen, die Informationen des Posters offenzulegen. 2025 wurde das Gesetz selbst umbenannt und neu aufgebaut.",
   "pt": "Uma pessoa cujos direitos são infringidos em linha pode exigir aos fornecedores que revelem a informação do autor. Em 2025, a própria lei foi renomeada e reconstruída.",
   "it": "Una persona i cui diritti sono violati online può esigere dai fornitori che rivelino le informazioni sull'autore. Nel 2025, la legge stessa è stata rinominata e ricostruita."
  },
  "story": {
   "ja": "匿名の投稿で名誉を傷つけられ、投稿者を特定して損害賠償を請求したい。情報流通プラットフォーム対処法5条は、権利侵害が明らかで、賠償請求に必要などの正当な理由があるとき、プロバイダ等への発信者情報開示請求を認めます。裁判所の開示命令の申立て（8条）という迅速な手続も用意されています。",
   "en": "An anonymous post damages your reputation, and you want to identify the poster to claim damages. Article 5 of the new platform act allows disclosure demands where infringement is clear and a legitimate reason exists, such as needing the identity to sue. A faster court disclosure-order procedure (Article 8) is also available."
  },
  "view": {
   "ja": "もとの法律は2001年のプロバイダ責任制限法。匿名の言論と被害者救済の均衡を探る制度だったが、開示までに訴訟が二重に必要で時間がかかることが課題だった。2022年に開示命令の非訟手続が新設され、2025年4月には大規模プラットフォームへの対応を軸に法律自体が『情報流通プラットフォーム対処法』へ改称・再編された。ネットの言論空間の設計図は、今も書き換えの最中である。",
   "en": "The original statute was the 2001 Provider Liability Limitation Act, balancing anonymous speech against victims' relief — but disclosure took two rounds of litigation. A non-contentious disclosure-order procedure arrived in 2022, and in April 2025 the Act itself was renamed and rebuilt around duties for large platforms. The blueprint of online speech space is still being redrawn."
  },
  "world": [
   {
    "c": "CA",
    "text": {
     "ja": "カナダでは、発信者の特定は捜査機関の申立てで裁判所が出す通信データの提出命令による刑事手続で進められる。",
     "en": "In Canada, identifying a poster proceeds through criminal process: a court production order for communications data, sought by law-enforcement agencies."
    },
    "source": "https://laws-lois.justice.gc.ca/eng/acts/c-46/section-487.015.html"
   }
  ]
 },
 {
  "id": "net-ecfraud",
  "scene": "net",
  "motif": "cursor",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第246条の2",
   "en": "Art. 246-2",
   "ko": "제246-2조",
   "zh": "第246-2条",
   "zht": "第246-2條",
   "es": "art. 246-2",
   "fr": "art. 246-2",
   "de": "Art. 246-2",
   "pt": "art. 246-2",
   "it": "art. 246-2"
  },
  "quote": "人の事務処理に使用する電子計算機に虚偽の情報若しくは不正な指令を与えて財産権の得喪若しくは変更に係る不実の電磁的記録を作り…財産上不法の利益を得、又は他人にこれを得させた者は、十年以下の拘禁刑に処する。",
  "enTitle": "Penal Code — Article 246-2 (Computer Fraud)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "電子計算機使用詐欺",
   "en": "Computer fraud",
   "ko": "컴퓨터 사기",
   "zh": "计算机诈骗",
   "zht": "電腦詐騙",
   "es": "Fraude informático",
   "fr": "Fraude informatique",
   "de": "Computerbetrug",
   "pt": "Fraude informática",
   "it": "Frode informatica"
  },
  "one": {
   "ja": "コンピュータにうその情報や不正な指令を与えて財産上の利益を得たら、電子計算機使用詐欺罪。10年以下の拘禁刑。",
   "en": "Feeding false information or unauthorised commands to a computer to obtain a pecuniary benefit is computer fraud — up to 10 years' imprisonment.",
   "ko": "컴퓨터에 거짓 정보나 부정한 지령을 입력해 재산상의 이익을 얻으면 컴퓨터 사기로 10년 이하의 징역에 처해집니다.",
   "zh": "向计算机输入虚假信息或不正指令以取得财产性利益，即为计算机诈骗，可处10年以下有期徒刑。",
   "zht": "向電腦輸入虛假信息或不正指令以取得財產性利益，即為電腦詐騙，可處10年以下有期徒刑。",
   "es": "Introducir información falsa o comandos no autorizados en un ordenador para obtener un beneficio patrimonial es fraude informático: hasta 10 años de prisión.",
   "fr": "Introduire de fausses informations ou des commandes non autorisées dans un ordinateur pour obtenir un avantage pécuniaire est une fraude informatique — jusqu'à 10 ans d'emprisonnement.",
   "de": "Falsche Informationen oder unbefugte Befehle in einen Computer einzugeben, um einen Vermögensvorteil zu erlangen, ist Computerbetrug — bis zu 10 Jahren Freiheitsstrafe.",
   "pt": "Introduzir informação falsa ou comandos não autorizados num computador para obter um benefício patrimonial é fraude informática — até 10 anos de prisão.",
   "it": "Introdurre false informazioni o comandi non autorizzati in un computer per ottenere un beneficio patrimoniale è frode informatica — fino a 10 anni di reclusione."
  },
  "story": {
   "ja": "フィッシングで盗んだIDとパスワードを使い、他人のネットバンキングから送金した。機械は『だまされる』ことがないため、通常の詐欺罪は成立しない。そこで刑法246条の2が、コンピュータへの不正な働きかけ自体を処罰する。ネット時代の財産犯の要の条文です。",
   "en": "Using a phished ID and password, someone transfers money from another's online bank account. A machine cannot be 'deceived', so ordinary fraud fails. Article 246-2 instead punishes the unauthorised manipulation of the computer itself — a keystone property crime of the internet age."
  },
  "view": {
   "ja": "246条の2は1987年、コンピュータ犯罪への対応として刑法に加えられた。『人を欺く』ことを前提に作られた詐欺罪の定義が、機械が取引を担う時代に合わなくなったことへの立法の答えである。ATMの不正操作から暗号資産の不正取得まで、その射程は広がり続け、刑法が技術変化に追いつく方法の見本になっている。",
   "en": "Article 246-2 entered the Penal Code in 1987 to answer computer crime. Fraud's definition presumed deceiving a person; as machines took over transactions, the legislature answered with a new offence. From ATM manipulation to stolen crypto-assets, its reach keeps widening — a model of how criminal law catches up with technology."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、コンピュータ詐欺は通常の詐欺と別の罪として置かれ、法定刑の上限は5年の自由刑と定められている。",
     "en": "In Germany, computer fraud is a separate offence from ordinary fraud, with a maximum of 5 years' imprisonment."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__263a.html"
   }
  ]
 },
 {
  "id": "net-insult",
  "scene": "net",
  "motif": "quote",
  "law": "刑法",
  "lawName": {
   "ja": "刑法",
   "en": "Penal Code",
   "ko": "형법",
   "zh": "刑法",
   "zht": "刑法",
   "es": "Código Penal",
   "fr": "Code pénal",
   "de": "Strafgesetzbuch",
   "pt": "Código Penal",
   "it": "Codice penale"
  },
  "articleLabel": {
   "ja": "第231条",
   "en": "Art. 231",
   "ko": "제231조",
   "zh": "第231条",
   "zht": "第231條",
   "es": "art. 231",
   "fr": "art. 231",
   "de": "Art. 231",
   "pt": "art. 231",
   "it": "art. 231"
  },
  "quote": "事実を摘示しなくても、公然と人を侮辱した者は、一年以下の拘禁刑若しくは三十万円以下の罰金又は拘留若しくは科料に処する。",
  "enTitle": "Penal Code — Article 231 (Insult)",
  "source": "https://laws.e-gov.go.jp/law/140AC0000000045",
  "title": {
   "ja": "侮辱罪の厳罰化",
   "en": "The strengthened insult law",
   "ko": "강화 된 모욕죄",
   "zh": "被强化的侮辱罪",
   "zht": "被強化的侮辱罪",
   "es": "La ley de insultos reforzada",
   "fr": "La loi sur l'insulte renforcée",
   "de": "Das verschärfte Beleidigungsgesetz",
   "pt": "A lei do insulto reforçada",
   "it": "La legge sull'insulto rafforzata"
  },
  "one": {
   "ja": "事実を示さなくても、公然と人を侮辱したら侮辱罪。2022年に厳罰化され、1年以下の拘禁刑などが加わった。",
   "en": "Publicly insulting a person, even without stating facts, is the crime of insult. Strengthened in 2022, it now carries up to a year's imprisonment.",
   "ko": "사실을 말하지 않아도 사람을 공공연히 모욕하면 모욕죄입니다. 2022년에 강화되어 이제 1년 이하의 징역까지 가능합니다.",
   "zh": "公开侮辱他人，即使不陈述事实，也构成侮辱罪。2022年强化后，最高可处一年有期徒刑。",
   "zht": "公開侮辱他人，即使不陳述事實，也構成侮辱罪。2022年強化後，最高可處一年有期徒刑。",
   "es": "Insultar públicamente a una persona, incluso sin enunciar hechos, es el delito de insulto. Reforzado en 2022, ahora conlleva hasta un año de prisión.",
   "fr": "Insulter publiquement une personne, même sans énoncer de faits, est le délit d'insulte. Renforcé en 2022, il est désormais passible de jusqu'à un an d'emprisonnement.",
   "de": "Eine Person öffentlich zu beleidigen, selbst ohne Tatsachen zu behaupten, ist das Verbrechen der Beleidigung. 2022 verschärft, trägt es jetzt bis zu einem Jahr Freiheitsstrafe.",
   "pt": "Insultar publicamente uma pessoa, mesmo sem enunciar factos, é o crime de insulto. Reforçado em 2022, comporta agora até um ano de prisão.",
   "it": "Insultare pubblicamente una persona, anche senza enunciare fatti, è il reato di insulto. Rafforzato nel 2022, comporta ora fino a un anno di reclusione."
  },
  "story": {
   "ja": "SNSで特定の人を『無能』『消えろ』と繰り返し罵倒する投稿。事実の摘示がなくても刑法231条の侮辱罪に当たりえます。2022年の改正で法定刑に拘禁刑が加わり、公訴時効も延びた。ネット上の誹謗中傷による痛ましい事件が、改正の直接のきっかけになりました。",
   "en": "Posts repeatedly calling a named person 'incompetent' and telling them to 'disappear'. Even without factual assertions, that can be insult under Article 231. The 2022 reform added imprisonment to the penalty and lengthened the prosecution period — a direct response to a tragic case of online abuse."
  },
  "view": {
   "ja": "侮辱罪の厳罰化は、木村花さんの死をきっかけとした社会の声に押されて実現した。法定刑の引き上げは、ネット上の言葉の暴力に『犯罪である』という明確な信号を送る意味を持つ。一方で、表現の自由を萎縮させないかという懸念も根強く、改正法には施行3年後の見直し規定が置かれた。言葉を罰する線引きは、民主社会の永遠の難問である。",
   "en": "The strengthening of the insult offence was driven by public outcry after the death of Hana Kimura. Raising the penalty sends a clear signal that online verbal violence is crime. Yet fears of chilling free expression ran strong, and the reform carries a review clause three years after taking effect. Drawing the line for punishing words is democracy's perennial puzzle."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、侮辱罪の上限は原則1年だが、ネットでの拡散など内容を広める方法で行うと上限2年になると刑法が定める。",
     "en": "In Germany, the maximum for insult is in principle 1 year, but the Penal Code raises it to 2 years where the insult is disseminated, such as online."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__185.html"
   }
  ]
 },
 {
  "id": "net-privacy",
  "scene": "net",
  "motif": "shield",
  "law": "個人情報の保護に関する法律",
  "lawName": {
   "ja": "個人情報の保護に関する法律",
   "en": "Act on the Protection of Personal Information",
   "ko": "개인정보보호법",
   "zh": "个人信息保护法",
   "zht": "個人信息保護法",
   "es": "Ley de Protección de Datos Personales",
   "fr": "Loi sur la protection des informations personnelles",
   "de": "Gesetz zum Schutz personenbezogener Informationen",
   "pt": "Lei de Proteção da Informação Pessoal",
   "it": "Legge sulla protezione delle informazioni personali"
  },
  "articleLabel": {
   "ja": "第17条・第18条",
   "en": "Arts. 17 & 18",
   "ko": "제17조·제18조",
   "zh": "第17条·第18条",
   "zht": "第17條·第18條",
   "es": "arts. 17 y 18",
   "fr": "art. 17 et 18",
   "de": "Art. 17 und 18",
   "pt": "arts. 17 e 18",
   "it": "artt. 17 e 18"
  },
  "quote": "個人情報取扱事業者は、個人情報を取り扱うに当たっては、その利用の目的をできる限り特定しなければならない。",
  "enTitle": "Act on the Protection of Personal Information — Articles 17 (Specification of Purpose of Use) and 18 (Restriction by Purpose of Use)",
  "source": "https://laws.e-gov.go.jp/law/415AC0000000057",
  "title": {
   "ja": "個人情報の利用目的",
   "en": "Purpose limits on personal information",
   "ko": "개인정보 이용 목적의 제한",
   "zh": "个人信息的目的限制",
   "zht": "個人信息的目的限制",
   "es": "Límites de finalidad para los datos personales",
   "fr": "Limites de finalité pour les informations personnelles",
   "de": "Zweckgrenzen für personenbezogene Informationen",
   "pt": "Limites de finalidade para a informação pessoal",
   "it": "Limiti di finalità per le informazioni personali"
  },
  "one": {
   "ja": "事業者は個人情報の利用目的をできる限り特定し、本人の同意なく目的の範囲を超えて使ってはならない。",
   "en": "Businesses must specify the purposes for using personal information as far as possible, and must not use it beyond those purposes without consent.",
   "ko": "사업자는 개인정보의 이용 목적을 가능한 한 특정해야 하며, 동의 없이 그 목적을 넘어 이용해선 안 됩니다.",
   "zh": "经营者必须尽可能明确个人信息的使用目的，未经同意不得超目的使用。",
   "zht": "經營者必須盡可能明確個人信息的使用目的，未經同意不得超目的使用。",
   "es": "Las empresas deben especificar en lo posible las finalidades de uso de los datos personales, y no deben usarlos más allá de ellas sin consentimiento.",
   "fr": "Les entreprises doivent préciser autant que possible les finalités d'utilisation des informations personnelles, et ne doivent pas les utiliser au-delà sans consentement.",
   "de": "Unternehmen müssen die Zwecke der Verwendung personenbezogener Informationen so weit wie möglich angeben und dürfen sie ohne Zustimmung nicht über diese Zwecke hinaus verwenden.",
   "pt": "As empresas devem especificar tanto quanto possível as finalidades de utilização da informação pessoal e não devem usá-la para além delas sem consentimento.",
   "it": "Le imprese devono specificare per quanto possibile le finalità d'uso delle informazioni personali e non devono usarle oltre quelle finalità senza consenso."
  },
  "story": {
   "ja": "会員登録で預けたメールアドレスが、まったく関係のない広告配信に使われていた。個人情報保護法17条・18条は、利用目的の特定と、目的外利用への本人同意を求めます。私たちの名前や住所が『資源』として流通する時代に、その流れに柵を設ける基本ルールです。",
   "en": "The email address you gave for membership registration turns up in unrelated advertising. Articles 17 and 18 of the Personal Information Protection Act require specified purposes and consent for use beyond them — basic fencing around the flow of our names and addresses in an age when personal data circulates as a resource."
  },
  "view": {
   "ja": "個人情報保護法は2003年に成立し、2005年に全面施行された。住基ネットへの不安や名簿業者の問題が背景にあった。2022年施行の改正では条文の繰り下げとともに、漏えい報告の義務化や本人の権利強化が進んだ。EUのGDPRのような包括的なデータ保護法との比較で、日本法の『利用目的主義』の特徴が際立つ。個人情報は、21世紀の新しい財産権として設計し直されている最中である。",
   "en": "The Act was passed in 2003 and fully enforced in 2005, against a backdrop of anxiety over the resident-registry network and data brokers. The 2022 reform renumbered articles while mandating breach reports and strengthening individuals' rights. Against comprehensive regimes like the EU's GDPR, Japan's purpose-specification approach stands out. Personal information is being redesigned as a new kind of property for the 21st century."
  },
  "world": [
   {
    "c": "EU",
    "text": {
     "ja": "EUでは、個人データは特定された明示的で正当な目的のために集め、その目的と両立しない使い方をしてはならない。",
     "en": "In the European Union, personal data must be collected for specified, explicit and legitimate purposes and not used in ways incompatible with them."
    },
    "source": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679"
   },
   {
    "c": "CA",
    "text": {
     "ja": "カナダでは、連邦の個人情報法は民間の商業活動に適用され、合理的な者が適切と考える目的でのみ収集や利用ができる。",
     "en": "In Canada, the federal personal-information statute applies to private-sector commercial activity, and collection or use is allowed only for purposes a reasonable person would consider appropriate."
    },
    "source": "https://laws-lois.justice.gc.ca/eng/acts/P-8.6/page-1.html"
   }
  ]
 },
 {
  "id": "net-private",
  "scene": "net",
  "motif": "copy",
  "law": "著作権法",
  "lawName": {
   "ja": "著作権法",
   "en": "Copyright Act",
   "ko": "저작권법",
   "zh": "著作权法",
   "zht": "著作權法",
   "es": "Ley de Derecho de Autor",
   "fr": "Loi sur le droit d'auteur",
   "de": "Urheberrechtsgesetz",
   "pt": "Lei do Direito de Autor",
   "it": "Legge sul diritto d'autore"
  },
  "articleLabel": {
   "ja": "第30条",
   "en": "Art. 30",
   "ko": "제30조",
   "zh": "第30条",
   "zht": "第30條",
   "es": "art. 30",
   "fr": "art. 30",
   "de": "Art. 30",
   "pt": "art. 30",
   "it": "art. 30"
  },
  "quote": "著作権の目的となつている著作物は、個人的に又は家庭内その他これに準ずる限られた範囲内において使用することを目的とするときは、次に掲げる場合を除き、その使用する者が複製することができる。",
  "enTitle": "Copyright Act — Article 30 (Reproduction for Private Use)",
  "source": "https://laws.e-gov.go.jp/law/345AC0000000048",
  "title": {
   "ja": "私的複製の範囲",
   "en": "Private copying and its limits",
   "ko": "사적 복제와 그 한계",
   "zh": "私人复制及其限度",
   "zht": "私人複製及其限度",
   "es": "La copia privada y sus límites",
   "fr": "La copie privée et ses limites",
   "de": "Privatkopie und ihre Grenzen",
   "pt": "Cópia privada e os seus limites",
   "it": "Copia privata e i suoi limiti"
  },
  "one": {
   "ja": "個人的・家庭内で使うためのコピーは許される。でも、違法アップロードと知りながらのダウンロード複製は、私的使用でも許されない範囲がある。",
   "en": "Copies for personal or household use are permitted. But downloading copies of material you know was illegally uploaded falls outside private use in defined cases.",
   "ko": "개인이나 가정에서 쓰기 위한 복제는 허용됩니다. 그러나 불법 업로드된 것을 알면서 내려받는 복제는 정해진 경우 사적 사용에서 벗어납니다.",
   "zh": "为个人或家庭使用而复制是允许的。但明知是非法上传仍下载复制的，在规定的情形下不属于私人使用。",
   "zht": "為個人或家庭使用而複製是允許的。但明知是非法上傳仍下載複製的，在規定的情形下不屬於私人使用。",
   "es": "Las copias para uso personal o doméstico están permitidas. Pero descargar copias de material que sabes que se subió ilegalmente queda fuera del uso privado en casos definidos.",
   "fr": "Les copies pour un usage personnel ou domestique sont permises. Mais télécharger des copies de contenus que vous savez avoir été mis en ligne illégalement sort de l'usage privé dans des cas définis.",
   "de": "Kopien für den persönlichen oder häuslichen Gebrauch sind erlaubt. Aber Kopien von Material herunterzuladen, von dem Sie wissen, dass es illegal hochgeladen wurde, fällt in definierten Fällen außerhalb des privaten Gebrauchs.",
   "pt": "As cópias para uso pessoal ou doméstico são permitidas. Mas descarregar cópias de material que sabe ter sido carregado ilegalmente fica fora do uso privado em casos definidos.",
   "it": "Le copie per uso personale o domestico sono permesse. Ma scaricare copie di materiale che sai essere stato caricato illegalmente esce dall'uso privato in casi definiti."
  },
  "story": {
   "ja": "買ったCDをスマホに取り込むのは私的使用としてOK。では、違法にアップロードされた漫画をダウンロードするのは？　著作権法30条は私的複製を認めますが、違法アップロードと知りながら行う録音・録画や、一定のダウンロード複製は対象外（1項3号・4号）。『個人で楽しむだけ』でも線引きがあることに注意です。",
   "en": "Ripping a CD you bought to your phone is fine as private use. Downloading manga you know was uploaded illegally? Article 30 permits private copying, but excludes recordings and downloads made knowing the source was illegal (para. 1, items iii–iv, with carve-outs for minor cases). Even 'just for myself' has a line."
  },
  "view": {
   "ja": "私的複製の例外が広がってきた背景には、海賊版サイトの被害拡大がある。2020年改正ではダウンロード違法化の対象が音楽・映像から全著作物へ広がった（軽微なものや二次創作のパロディ等は除く）。かつては録音・録画への補償金制度が担った『私的領域への課金』の発想も、配信時代に姿を消しつつある。技術と流通の変化が、条文の境界を絶えず動かしている。",
   "en": "The private-copying exceptions widened as pirate-site damage grew. The 2020 reform extended download illegality from music and video to all works, sparing minor cases and parodies. The older idea of charging for the private sphere — the recording levy system — is fading in the streaming era. Technology and distribution keep moving the statute's borders."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、私的使用の複製は認められるが、明らかに違法に作られ公開された元からの複製は認められないと定める。",
     "en": "In Germany, private-use copies are permitted, but not copies made from a source that was obviously unlawfully produced or made publicly available."
    },
    "source": "https://www.gesetze-im-internet.de/urhg/__53.html"
   }
  ]
 },
 {
  "id": "net-quote",
  "scene": "net",
  "motif": "book",
  "law": "著作権法",
  "lawName": {
   "ja": "著作権法",
   "en": "Copyright Act",
   "ko": "저작권법",
   "zh": "著作权法",
   "zht": "著作權法",
   "es": "Ley de Derecho de Autor",
   "fr": "Loi sur le droit d'auteur",
   "de": "Urheberrechtsgesetz",
   "pt": "Lei do Direito de Autor",
   "it": "Legge sul diritto d'autore"
  },
  "articleLabel": {
   "ja": "第32条",
   "en": "Art. 32",
   "ko": "제32조",
   "zh": "第32条",
   "zht": "第32條",
   "es": "art. 32",
   "fr": "art. 32",
   "de": "Art. 32",
   "pt": "art. 32",
   "it": "art. 32"
  },
  "quote": "公表された著作物は、引用して利用することができる。この場合において、その引用は、公正な慣行に合致するものであり、かつ、報道、批評、研究その他の引用の目的上正当な範囲内で行なわれるものでなければならない。",
  "enTitle": "Copyright Act — Article 32 (Quotation)",
  "source": "https://laws.e-gov.go.jp/law/345AC0000000048",
  "title": {
   "ja": "引用のルール",
   "en": "The rules of quotation",
   "ko": "인용의 규칙",
   "zh": "引用的规则",
   "zht": "引用的規則",
   "es": "Las reglas de la cita",
   "fr": "Les règles de la citation",
   "de": "Die Regeln des Zitierens",
   "pt": "As regras da citação",
   "it": "Le regole della citazione"
  },
  "one": {
   "ja": "公表された著作物は、公正な慣行に合い、批評などの目的上正当な範囲内なら、引用して使える。",
   "en": "Published works may be quoted where the quotation accords with fair practice and stays within the scope justified by purposes such as criticism or reporting.",
   "ko": "공표된 저작물은 공정한 관행에 맞고 비평이나 보도 같은 목적에 정당화되는 범위 안에 있으면 인용할 수 있습니다.",
   "zh": "已发表作品，若引用符合公正惯例且处于批评、报道等目的所正当化的范围之内，即可引用。",
   "zht": "已發表作品，若引用符合公正慣例且處於批評、報道等目的所正當化的範圍之內，即可引用。",
   "es": "Las obras publicadas pueden citarse cuando la cita concuerda con la práctica leal y se mantiene dentro del alcance justificado por fines como la crítica o la información.",
   "fr": "Les œuvres publiées peuvent être citées lorsque la citation s'accorde avec les usages honnêtes et reste dans les limites justifiées par des fins telles que la critique ou l'information.",
   "de": "Veröffentlichte Werke dürfen zitiert werden, wo das Zitat der fairen Praxis entspricht und innerhalb des durch Zwecke wie Kritik oder Berichterstattung gerechtfertigten Umfangs bleibt.",
   "pt": "Obras publicadas podem ser citadas quando a citação concorda com a prática leal e se mantém dentro do âmbito justificado por fins como a crítica ou a reportagem.",
   "it": "Le opere pubblicate possono essere citate quando la citazione concorda con la pratica leale e resta entro l'ambito giustificato da fini come la critica o il reportage."
  },
  "story": {
   "ja": "ブログで映画の感想を書くとき、原作小説の一節を引いて批評したい。著作権法32条の引用が認められるには、自分の文章が『主』で引用部分が『従』であること、出所の明示（48条）などが実務上の目安になります。SNSのスクリーンショット投稿も、引用の要件を満たすかが問われます。",
   "en": "Writing a film review on your blog, you want to quote a passage of the source novel. Quotation under Article 32 is accepted in practice where your own text is the main body and the quote subordinate, with the source credited (Art. 48). Posting screenshots on social media raises the same question of whether the requirements are met."
  },
  "view": {
   "ja": "引用は、文化の積み重ねを止めないための著作権法の『呼吸口』。先行作品への言及なしに批評も学問も成り立たない。日本の判例は『主従関係』や『明瞭区分性』といった基準を育ててきたが、SNSのスクショ文化やミームのような新しい引用の形は、条文の想定を超えつつある。2018年の改正で柔軟な権利制限規定が整備されたことも、この流れの一部である。",
   "en": "Quotation is copyright law's breathing hole, keeping culture cumulative — no criticism or scholarship exists without reference to prior works. Japanese case law developed tests like the main-subordinate relationship and clear demarcation, but screenshot culture and memes stretch beyond the text's assumptions. The 2018 reform's flexible limitation provisions are part of the same current."
  },
  "world": [
   {
    "c": "US",
    "text": {
     "ja": "米国では、引用を含む利用はフェアユースとして、利用の目的・著作物の性質・使った量・市場への影響の4要素で判断される。",
     "en": "In the United States, uses including quotation are judged as fair use by four factors: the purpose of the use, the nature of the work, the amount used, and the effect on the market."
    },
    "source": "https://www.govinfo.gov/content/pkg/USCODE-2022-title17/html/USCODE-2022-title17-chap1-sec107.htm"
   }
  ]
 },
 {
  "id": "net-revenge",
  "scene": "net",
  "motif": "eye",
  "law": "私事性的画像記録の提供等による被害の防止に関する法律",
  "lawName": {
   "ja": "私事性的画像記録の提供等による被害の防止に関する法律",
   "en": null,
   "ko": "사적 성적 이미지 기록의 제공 등으로 인한 피해 방지에 관한 법률",
   "zh": "关于防止因提供私密性影像记录等造成损害的法律",
   "zht": "關於防止因提供私密性影像記錄等造成損害的法律",
   "es": "Ley sobre la prevención de daños derivados de la facilitación de registros de imágenes sexuales privadas",
   "fr": "Loi sur la prévention des dommages résultant de la fourniture d'enregistrements d'images sexuelles privées",
   "de": "Gesetz zur Verhinderung von Schäden durch die Bereitstellung privater sexueller Bildaufzeichnungen",
   "pt": "Lei sobre a prevenção de danos decorrentes do fornecimento de registos de imagens sexuais privadas",
   "it": "Legge sulla prevenzione dei danni derivanti dalla fornitura di registrazioni di immagini sessuali private"
  },
  "articleLabel": {
   "ja": "第3条",
   "en": "Art. 3",
   "ko": "제3조",
   "zh": "第3条",
   "zht": "第3條",
   "es": "art. 3",
   "fr": "art. 3",
   "de": "Art. 3",
   "pt": "art. 3",
   "it": "art. 3"
  },
  "quote": "第三者が撮影対象者を特定することができる方法で、電気通信回線を通じて私事性的画像記録を不特定又は多数の者に提供した者は、三年以下の拘禁刑又は五十万円以下の罰金に処する。",
  "enTitle": null,
  "source": "https://laws.e-gov.go.jp/law/426AC1000000126",
  "title": {
   "ja": "リベンジポルノ防止法",
   "en": "The revenge-porn prevention act",
   "ko": "리벤지 포르노 방지법",
   "zh": "防止私密性影像传播的法律",
   "zht": "防止私密性影像傳播的法律",
   "es": "La ley de prevención del porno vengativo",
   "fr": "La loi de prévention du revenge porn",
   "de": "Das Gesetz zur Verhinderung von Rachepornos",
   "pt": "A lei de prevenção da pornografia de vingança",
   "it": "La legge di prevenzione del revenge porn"
  },
  "one": {
   "ja": "私事の性的な画像を、本人の意に反して不特定多数へ提供したら、3年以下の拘禁刑または50万円以下の罰金。告訴が必要。",
   "en": "Providing a private sexual image to the public against the person's will carries up to 3 years' imprisonment or a fine of up to ¥500,000, prosecuted on complaint.",
   "ko": "본인의 의사에 반해 사적인 성적 이미지를 공개하면 3년 이하의 징역 또는 50만 엔 이하의 벌금에 처해지며, 고소가 있어야 기소됩니다.",
   "zh": "违背本人意愿向公众提供私密性影像，可处3年以下有期徒刑或50万日元以下罚金，须经告诉才起诉。",
   "zht": "違背本人意願向公眾提供私密性影像，可處3年以下有期徒刑或50萬日元以下罰金，須經告訴才起訴。",
   "es": "Facilitar una imagen sexual privada al público contra la voluntad de la persona conlleva hasta 3 años de prisión o una multa de hasta 500.000 yenes, a denuncia de la víctima.",
   "fr": "Fournir au public une image sexuelle privée contre la volonté de la personne est passible de jusqu'à 3 ans d'emprisonnement ou d'une amende de jusqu'à 500 000 yens, sur plainte.",
   "de": "Ein privates sexuelles Bild gegen den Willen der Person der Öffentlichkeit bereitzustellen trägt bis zu 3 Jahren Freiheitsstrafe oder eine Geldstrafe bis 500.000 Yen, verfolgt auf Antrag.",
   "pt": "Fornecer uma imagem sexual privada ao público contra a vontade da pessoa comporta até 3 anos de prisão ou uma multa até 500.000 ienes, perseguido mediante queixa.",
   "it": "Fornire un'immagine sessuale privata al pubblico contro la volontà della persona comporta fino a 3 anni di reclusione o una multa fino a 500.000 yen, perseguito su querela."
  },
  "story": {
   "ja": "別れた恋人が、交際中に送った私的な画像をSNSに流出させた。リベンジポルノ防止法3条は、撮影対象者が特定できる形での提供を処罰します。被害の拡大を止めるには、プラットフォームへの削除要請や、プロバイダへの発信者情報開示と組み合わせた迅速な対応が重要です。",
   "en": "A former partner leaks private images sent during the relationship. Article 3 of the Revenge Porn Prevention Act punishes providing such images in a form identifying the person. Stopping the spread requires speed: deletion requests to platforms, combined with poster-identification procedures."
  },
  "view": {
   "ja": "この法律は2014年、三鷹のストーカー殺人事件をきっかけに議員立法で生まれた。デジタル画像は一度広がると回収不能になる——その不可逆性への危機感が立法を動かした。SNSと生成AIの時代には、実在しない人物の性的画像（ディープフェイク）の扱いが新たな論点になり、性的な自己決定権をどう守るかという問いは広がり続けている。",
   "en": "The Act was enacted in 2014 as a members' bill after the Mitaka stalker-murder case. The irreversibility of digital images — once spread, never recalled — drove the legislation. In the age of social media and generative AI, sexual deepfakes of real people pose new questions, and how to protect sexual self-determination keeps expanding as an issue."
  },
  "world": [
   {
    "c": "FR",
    "text": {
     "ja": "フランスでは、性的な画像を本人の同意なく広める行為は刑法の罪で、2年の拘禁刑と6万ユーロの罰金が定められている。",
     "en": "In France, spreading sexual images without the person's consent is a criminal offence carrying 2 years' imprisonment and a €60,000 fine."
    },
    "source": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033207318"
   },
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、私的な場面の画像を本人の許可なく第三者に渡す行為も刑法で罰せられ、上限は2年の自由刑と定められている。",
     "en": "In Germany, passing images from a person's private sphere to a third party without permission is also punishable, with a maximum of 2 years' imprisonment."
    },
    "source": "https://www.gesetze-im-internet.de/stgb/__201a.html"
   }
  ]
 },
 {
  "id": "create-rights",
  "scene": "create",
  "motif": "copy",
  "law": "著作権法",
  "lawName": {
   "ja": "著作権法",
   "en": "Copyright Act",
   "ko": "저작권법",
   "zh": "著作权法",
   "zht": "著作權法",
   "es": "Ley de Derecho de Autor",
   "fr": "Loi sur le droit d'auteur",
   "de": "Urheberrechtsgesetz",
   "pt": "Lei do Direito de Autor",
   "it": "Legge sul diritto d'autore"
  },
  "articleLabel": {
   "ja": "第17条第2項",
   "en": "Art. 17(2)",
   "ko": "제17조 제2항",
   "zh": "第17条第2款",
   "zht": "第17條第2款",
   "es": "art. 17(2)",
   "fr": "art. 17(2)",
   "de": "Art. 17 Abs. 2",
   "pt": "art. 17(2)",
   "it": "art. 17(2)"
  },
  "quote": "著作者人格権及び著作権の享有には、いかなる方式の履行をも要しない。",
  "enTitle": "Copyright Act — Article 17 (Rights of author)",
  "source": "https://laws.e-gov.go.jp/law/345AC0000000048",
  "title": {
   "ja": "作れば、もう権利がある",
   "en": "Created it? The right already exists",
   "ko": "만들었나요? 권리는 이미 있습니다",
   "zh": "创作了？权利已经存在",
   "zht": "創作了？權利已經存在",
   "es": "¿Lo creaste? El derecho ya existe",
   "fr": "Créé ? Le droit existe déjà",
   "de": "Geschaffen? Das Recht besteht bereits",
   "pt": "Criou? O direito já existe",
   "it": "Creato? Il diritto esiste già"
  },
  "one": {
   "ja": "著作権は、作品を作った瞬間に自動で生まれる。登録も申請もいらない——それが著作権法17条2項のルール。",
   "en": "Copyright arises automatically the moment a work is created. No registration, no application — that is the rule of Article 17(2) of the Copyright Act.",
   "ko": "저작권은 저작물을 만든 순간 자동으로 생깁니다. 등록도 신청도 필요 없습니다. 저작권법 17조 2항의 규칙입니다.",
   "zh": "著作权在作品创作完成的瞬间自动产生。无需登记，无需申请——这是著作权法第17条第2款的规则。",
   "zht": "著作權在作品創作完成的瞬間自動產生。無需登記，無需申請——這是著作權法第17條第2款的規則。",
   "es": "El derecho de autor nace automáticamente en el momento en que se crea una obra. Sin registro, sin solicitud: esa es la regla del artículo 17(2) de la Ley de Derecho de Autor.",
   "fr": "Le droit d'auteur naît automatiquement au moment où une œuvre est créée. Ni enregistrement, ni demande — c'est la règle de l'article 17(2) de la loi sur le droit d'auteur.",
   "de": "Das Urheberrecht entsteht automatisch in dem Moment, in dem ein Werk geschaffen wird. Keine Registrierung, kein Antrag — das ist die Regel von Artikel 17(2) des Urheberrechtsgesetzes.",
   "pt": "O direito de autor surge automaticamente no momento em que uma obra é criada. Sem registo, sem candidatura — essa é a regra do artigo 17(2) da Lei do Direito de Autor.",
   "it": "Il diritto d'autore sorge automaticamente nel momento in cui un'opera viene creata. Nessuna registrazione, nessuna domanda — questa è la regola dell'articolo 17(2) della legge sul diritto d'autore."
  },
  "story": {
   "ja": "描いたイラスト、撮った写真、書いた文章。誰かに『登録してないから君のものじゃない』と言われても、心配はいりません。著作権は方式を問わず、創作と同時に発生します。映画もアニメも漫画も音楽も、STUDIOの図鑑に並ぶ作品はすべて、この条文の上に立っています。",
   "en": "An illustration you drew, a photo you took, a text you wrote. If someone says 'you never registered it, so it isn't yours', don't worry. Copyright arises with creation itself, regardless of formalities. Films, anime, manga, music — every work shelved in STUDIO's rooms stands on this article."
  },
  "view": {
   "ja": "著作権法学の出発点は『無方式主義』。特許や商標が登録で権利を生むのに対し、著作権は創作という事実だけで権利を与える。ベルヌ条約（1886年）が採用したこの原則は、表現するすべての人を、専門家でなくても作り手として扱うという思想の表れ。17条1項が著作者人格権と著作権（財産権）の二本立てを宣言し、2項がその発生に手続きを要しないことを定める。",
   "en": "Copyright scholarship starts with the no-formalities principle. Unlike patents and trademarks, which are born by registration, copyright is granted by the mere fact of creation. Adopted by the Berne Convention (1886), this principle treats everyone who expresses something as a creator, expert or not. Article 17(1) declares the two pillars — moral rights and economic copyright — and paragraph (2) frees their birth from any procedure."
  },
  "world": [
   {
    "c": "US",
    "text": {
     "ja": "米国でも、著作権は独創的な作品が有形の媒体に固定された瞬間に発生し、登録は訴訟のための条件にとどまる。",
     "en": "In the United States, too, copyright subsists from the moment an original work is fixed in a tangible medium; registration matters mainly for litigation."
    },
    "source": "https://www.govinfo.gov/content/pkg/USCODE-2022-title17/html/USCODE-2022-title17-chap1-sec102.htm"
   }
  ],
  "links": [
   {
    "u": "../film/",
    "ja": "映画図鑑",
    "en": "FILM"
   },
   {
    "u": "../anime/",
    "ja": "アニメ図鑑",
    "en": "ANIME"
   },
   {
    "u": "../comics/",
    "ja": "漫画の間",
    "en": "COMICS"
   },
   {
    "u": "../sound/",
    "ja": "音楽の間",
    "en": "SOUND"
   },
   {
    "u": "../photo-wall/",
    "ja": "写真美術館",
    "en": "PHOTOS"
   },
   {
    "u": "../art/",
    "ja": "世界美術",
    "en": "ART"
   },
   {
    "u": "../papers/",
    "ja": "論文の間",
    "en": "PAPERS"
   }
  ]
 },
 {
  "id": "create-upload",
  "scene": "create",
  "motif": "cursor",
  "law": "著作権法",
  "lawName": {
   "ja": "著作権法",
   "en": "Copyright Act",
   "ko": "저작권법",
   "zh": "著作权法",
   "zht": "著作權法",
   "es": "Ley de Derecho de Autor",
   "fr": "Loi sur le droit d'auteur",
   "de": "Urheberrechtsgesetz",
   "pt": "Lei do Direito de Autor",
   "it": "Legge sul diritto d'autore"
  },
  "articleLabel": {
   "ja": "第23条",
   "en": "Art. 23",
   "ko": "제23조",
   "zh": "第23条",
   "zht": "第23條",
   "es": "art. 23",
   "fr": "art. 23",
   "de": "Art. 23",
   "pt": "art. 23",
   "it": "art. 23"
  },
  "quote": "著作者は、その著作物について、公衆送信（自動公衆送信の場合にあつては、送信可能化を含む。）を行う権利を専有する。",
  "enTitle": "Copyright Act — Article 23 (Rights of public transmission, etc.)",
  "source": "https://laws.e-gov.go.jp/law/345AC0000000048",
  "title": {
   "ja": "アップロードする権利",
   "en": "The right to upload",
   "ko": "업로드할 권리",
   "zh": "上传的权利",
   "zht": "上傳的權利",
   "es": "El derecho a subir",
   "fr": "Le droit de mettre en ligne",
   "de": "Das Recht hochzuladen",
   "pt": "O direito de carregar",
   "it": "Il diritto di caricare"
  },
  "one": {
   "ja": "他人の作品をネットに上げていいのは、原則その作品の著作者だけ。動画投稿の土台にあるのが公衆送信権。",
   "en": "As a rule, only the author may put a work online for the public. The right of public transmission is the foundation under every video upload.",
   "ko": "원칙적으로 저작자만이 저작물을 대중에게 온라인으로 올릴 수 있습니다. 공중송신권은 모든 동영상 업로드의 토대입니다.",
   "zh": "原则上只有作者能把作品向公众在线发布。公之于众的传播权，是每一次视频上传的根基。",
   "zht": "原則上只有作者能把作品向公眾在線發佈。公之於眾的傳播權，是每一次視頻上傳的根基。",
   "es": "Por regla general, solo el autor puede poner una obra en línea para el público. El derecho de comunicación pública es la base bajo cada subida de vídeo.",
   "fr": "En règle générale, seul l'auteur peut mettre une œuvre en ligne pour le public. Le droit de communication au public est le fondement sous chaque mise en ligne de vidéo.",
   "de": "Im Grundsatz darf nur der Urheber ein Werk online für die Öffentlichkeit bereitstellen. Das Recht der öffentlichen Zugänglichmachung ist das Fundament unter jedem Video-Upload.",
   "pt": "Em regra, só o autor pode pôr uma obra em linha para o público. O direito de comunicação pública é o fundamento sob cada carregamento de vídeo.",
   "it": "Di regola, solo l'autore può mettere un'opera online per il pubblico. Il diritto di comunicazione al pubblico è il fondamento sotto ogni caricamento di video."
  },
  "story": {
   "ja": "好きな曲に合わせて編集した動画を投稿したら、削除通知が届いた。音楽にも映像にも、それぞれ著作者がいて、ネットに送る行為は23条の公衆送信権に触れます。プラットフォームの許諾の仕組み（包括ライセンス等）で適法になる場合もありますが、『バズったから大丈夫』という理屈は条文にはありません。",
   "en": "You edit a video to a favourite song, post it — and a takedown notice arrives. Music and footage each have authors, and sending them to the public engages the Article 23 right of public transmission. Platform licensing schemes can make a use lawful, but 'it went viral, so it's fine' appears nowhere in the statute."
  },
  "view": {
   "ja": "公衆送信権は1997年改正で生まれた、インターネット時代の著作権法の顔。『送信可能化』——サーバーに置いて誰でもアクセスできる状態にすること自体を権利の対象にした点が画期的だった。コピー（複製）ではなく『届ける行為』を捉える発想は、ストリーミングが主役になった現代の著作物流通の設計図になっている。",
   "en": "The right of public transmission was created by the 1997 reform — the face of copyright in the internet age. Its breakthrough was 'making transmittable': placing a work on a server so anyone can access it is itself within the right. Capturing the act of delivery rather than copying became the blueprint for today's streaming-centred distribution."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、作品を公衆が任意の場所と時間にアクセスできる形で提供する権利（公衆提供権）が著作者に専属する。",
     "en": "In Germany, the right to make a work available to the public at a place and time of their choosing belongs exclusively to the author."
    },
    "source": "https://www.gesetze-im-internet.de/urhg/__19a.html"
   }
  ],
  "links": [
   {
    "u": "../sound/",
    "ja": "音楽の間",
    "en": "SOUND"
   },
   {
    "u": "../photo-wall/",
    "ja": "写真美術館",
    "en": "PHOTOS"
   },
   {
    "u": "../film/",
    "ja": "映画図鑑",
    "en": "FILM"
   }
  ]
 },
 {
  "id": "create-derivative",
  "scene": "create",
  "motif": "branch",
  "law": "著作権法",
  "lawName": {
   "ja": "著作権法",
   "en": "Copyright Act",
   "ko": "저작권법",
   "zh": "著作权法",
   "zht": "著作權法",
   "es": "Ley de Derecho de Autor",
   "fr": "Loi sur le droit d'auteur",
   "de": "Urheberrechtsgesetz",
   "pt": "Lei do Direito de Autor",
   "it": "Legge sul diritto d'autore"
  },
  "articleLabel": {
   "ja": "第27条",
   "en": "Art. 27",
   "ko": "제27조",
   "zh": "第27条",
   "zht": "第27條",
   "es": "art. 27",
   "fr": "art. 27",
   "de": "Art. 27",
   "pt": "art. 27",
   "it": "art. 27"
  },
  "quote": "著作者は、その著作物を翻訳し、編曲し、若しくは変形し、又は脚色し、映画化し、その他翻案する権利を専有する。",
  "enTitle": "Copyright Act — Article 27 (Right of translation, adaptation, etc.)",
  "source": "https://laws.e-gov.go.jp/law/345AC0000000048",
  "title": {
   "ja": "二次創作と翻案権",
   "en": "Derivative works and the adaptation right",
   "ko": "2차적 저작물과 번안권",
   "zh": "演绎作品与改编权",
   "zht": "演繹作品與改編權",
   "es": "Obras derivadas y el derecho de adaptación",
   "fr": "Œuvres dérivées et droit d'adaptation",
   "de": "Bearbeitungen und das Bearbeitungsrecht",
   "pt": "Obras derivadas e o direito de adaptação",
   "it": "Opere derivate e diritto di adattamento"
  },
  "one": {
   "ja": "小説を映画に、漫画をアニメに——原作を別の形に作り替える権利は、原著作者のもの。",
   "en": "Turning a novel into a film or a manga into anime — the right to remake a work in another form belongs to the original author.",
   "ko": "소설을 영화로, 만화를 애니메이션으로 — 저작물을 다른 형태로 다시 만드는 권리는 원저작자에게 있습니다.",
   "zh": "把小说改成电影、把漫画改成动画——把作品改作另一种形式的权利属于原作者。",
   "zht": "把小說改成電影、把漫畫改成動畫——把作品改作另一種形式的權利屬於原作者。",
   "es": "Convertir una novela en película o un manga en anime: el derecho a rehacer una obra en otra forma pertenece al autor original.",
   "fr": "Transformer un roman en film ou un manga en anime — le droit de refaire une œuvre sous une autre forme appartient à l'auteur original.",
   "de": "Einen Roman in einen Film oder einen Manga in einen Anime zu verwandeln — das Recht, ein Werk in anderer Form neu zu schaffen, gehört dem ursprünglichen Urheber.",
   "pt": "Transformar um romance num filme ou um manga num anime — o direito de refazer uma obra noutra forma pertence ao autor original.",
   "it": "Trasformare un romanzo in un film o un manga in un anime — il diritto di rifare un'opera in un'altra forma appartiene all'autore originale."
  },
  "story": {
   "ja": "人気漫画のアニメ化も、ファンの二次創作同人誌も、法律の上では同じ『翻案』の土俵にあります。27条は翻訳・編曲・映画化などの権利を原著作者に専有させます。公式の許諾があるアニメ化と、黙認の上に成り立つ同人文化の違いは、この条文の運用のされ方に表れています。",
   "en": "An official anime adaptation of a hit manga and a fan-made derivative doujinshi stand, in law, on the same ground of 'adaptation'. Article 27 reserves translation, arrangement, filming and other adaptations to the original author. The difference between licensed adaptations and doujin culture resting on tacit tolerance shows in how this article is actually applied."
  },
  "view": {
   "ja": "翻案権は、文化が『積み木』のように積み重なる仕組みを権利で支える条文。原作の表現に依拠しながら新しい創作を加えたものが二次的著作物で、その利用には原著作者と二次的著作者の双方の権利が及ぶ（28条）。シェイクスピアの翻案が自由だった時代から、権利の網が細かくなるまでの歴史は、創作の自由と保護の綱引きそのものである。",
   "en": "The adaptation right is the legal scaffolding for culture's building-block nature. A derivative work adds new creation while relying on the original's expression, and using it engages the rights of both the original and the derivative author (Art. 28). From the age when Shakespeare could be freely reworked to today's finer net of rights, the history is the tug-of-war between creative freedom and protection itself."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、著作物の翻案（翻訳・編曲・映像化など）も著作権者の排他的権利に含まれ、権利者の許諾なく行えない。",
     "en": "In the United Kingdom, making an adaptation of a work — translation, arrangement, filming and the like — is among the copyright owner's exclusive rights and requires permission."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1988/48/section/16"
   }
  ],
  "links": [
   {
    "u": "../anime/",
    "ja": "アニメ図鑑",
    "en": "ANIME"
   },
   {
    "u": "../comics/",
    "ja": "漫画の間",
    "en": "COMICS"
   },
   {
    "u": "../film/",
    "ja": "映画図鑑",
    "en": "FILM"
   }
  ]
 },
 {
  "id": "create-trademark",
  "scene": "create",
  "motif": "seal",
  "law": "商標法",
  "lawName": {
   "ja": "商標法",
   "en": "Trademark Act",
   "ko": "상표법",
   "zh": "商标法",
   "zht": "商標法",
   "es": "Ley de Marcas",
   "fr": "Loi sur les marques",
   "de": "Markengesetz",
   "pt": "Lei das Marcas",
   "it": "Legge sui marchi"
  },
  "articleLabel": {
   "ja": "第1条",
   "en": "Art. 1",
   "ko": "제1조",
   "zh": "第1条",
   "zht": "第1條",
   "es": "art. 1",
   "fr": "art. 1",
   "de": "Art. 1",
   "pt": "art. 1",
   "it": "art. 1"
  },
  "quote": "この法律は、商標を保護することにより、商標の使用をする者の業務上の信用の維持を図り、もつて産業の発達に寄与し、あわせて需要者の利益を保護することを目的とする。",
  "enTitle": "Trademark Act — Article 1 (Purpose)",
  "source": "https://laws.e-gov.go.jp/law/334AC0000000127",
  "title": {
   "ja": "ロゴと名前を守る商標",
   "en": "Trademarks guard names and logos",
   "ko": "상표는 이름과 로고를 지킨다",
   "zh": "商标守护名称与标志",
   "zht": "商標守護名稱與標誌",
   "es": "Las marcas protegen nombres y logotipos",
   "fr": "Les marques protègent noms et logos",
   "de": "Marken schützen Namen und Logos",
   "pt": "As marcas protegem nomes e logótipos",
   "it": "I marchi proteggono nomi e loghi"
  },
  "one": {
   "ja": "商標は登録して守る権利。お店の名前やロゴの『信用』を、他人の便乗から守るための法律。",
   "en": "A trademark is a right protected by registration. The Act guards the goodwill in a shop's name or logo against free-riding.",
   "ko": "상표는 등록으로 보호받는 권리입니다. 이 법은 가게 이름과 로고에 쌓인 신용을 무임승차로부터 지킵니다.",
   "zh": "商标是经注册保护的权利。这部法律守护店铺名称或标志所积累的信誉，防止搭便车。",
   "zht": "商標是經註冊保護的權利。這部法律守護店鋪名稱或標誌所積累的信譽，防止搭便車。",
   "es": "Una marca es un derecho protegido por registro. La ley protege el fondo de comercio del nombre o logotipo de una tienda frente al aprovechamiento ajeno.",
   "fr": "Une marque est un droit protégé par l'enregistrement. La loi protège la clientèle attachée au nom ou au logo d'une boutique contre le parasitisme.",
   "de": "Eine Marke ist ein durch Registrierung geschütztes Recht. Das Gesetz schützt den Goodwill im Namen oder Logo eines Geschäfts vor Trittbrettfahrern.",
   "pt": "Uma marca é um direito protegido por registo. A lei protege o valor comercial do nome ou logótipo de uma loja contra o aproveitamento alheio.",
   "it": "Un marchio è un diritto protetto dalla registrazione. La legge protegge l'avviamento nel nome o nel logo di un negozio contro gli approfittatori."
  },
  "story": {
   "ja": "カフェのロゴを作り、サイトや動画の看板に使い始めた。似た名前の店が後から現れても、商標登録があれば『自分の看板』を主張できます。著作権が創作と同時に生まれるのと違い、商標権は特許庁への登録で生まれる——作る側が最初に押さえるべき違いです。",
   "en": "You design a café logo and start using it across your site and videos. If a similar name appears later, a registered trademark lets you claim the sign as yours. Unlike copyright, which arises on creation, trademark rights are born by registration at the Patent Office — a difference creators should grasp first."
  },
  "view": {
   "ja": "商標法1条は、保護の対象が『マークそのもの』ではなく、その裏に蓄積された業務上の信用（グッドウィル）であることを宣言する。老舗の暖簾から世界的ブランドまで、消費者が『あの店のものだ』と見分ける力——出所表示機能——を守ることが、産業の発達と需要者の利益の両方に効く、という設計。登録主義と使用主義の国際的な対比も、法学の視点の見どころである。",
   "en": "Article 1 declares that what is protected is not the mark itself but the business goodwill accumulated behind it. From a century-old shop curtain to a global brand, protecting the source-identifying function — consumers recognising 'that's theirs' — serves both industrial development and consumers. The international contrast between registration-based and use-based systems is a classic point of legal study."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では、登録商標は登録によって得られる財産権であり、商標の所有者に排他的な権利が与えられる。",
     "en": "In the United Kingdom, a registered trade mark is a property right obtained by registration, giving its owner exclusive rights in the mark."
    },
    "source": "https://www.legislation.gov.uk/ukpga/1994/26/section/2"
   }
  ],
  "links": [
   {
    "u": "../",
    "ja": "STUDIO ポータル",
    "en": "STUDIO portal"
   },
   {
    "u": "../cocktails/",
    "ja": "カクテルの間",
    "en": "COCKTAILS"
   }
  ]
 },
 {
  "id": "create-portrait",
  "scene": "create",
  "motif": "eye",
  "law": "日本国憲法",
  "lawName": {
   "ja": "日本国憲法",
   "en": "Constitution of Japan",
   "ko": "일본국 헌법",
   "zh": "日本国宪法",
   "zht": "日本國憲法",
   "es": "Constitución de Japón",
   "fr": "Constitution du Japon",
   "de": "Verfassung Japans",
   "pt": "Constituição do Japão",
   "it": "Costituzione del Giappone"
  },
  "articleLabel": {
   "ja": "第13条",
   "en": "Art. 13",
   "ko": "제13조",
   "zh": "第13条",
   "zht": "第13條",
   "es": "art. 13",
   "fr": "art. 13",
   "de": "Art. 13",
   "pt": "art. 13",
   "it": "art. 13"
  },
  "quote": "すべて国民は、個人として尊重される。生命、自由及び幸福追求に対する国民の権利については、公共の福祉に反しない限り、立法その他の国政の上で、最大の尊重を必要とする。",
  "enTitle": "Constitution of Japan — Article 13",
  "source": "https://laws.e-gov.go.jp/law/321CONSTITUTION",
  "title": {
   "ja": "顔を撮る、顔を出す——肖像権",
   "en": "Faces in frame: the right of portrait",
   "ko": "화면 속 얼굴: 초상권",
   "zh": "画面中的脸：肖像权",
   "zht": "畫面中的臉：肖像權",
   "es": "Rostros en cuadro: el derecho a la propia imagen",
   "fr": "Visages dans le cadre : le droit à l'image",
   "de": "Gesichter im Bild: das Recht am eigenen Bild",
   "pt": "Rostos no enquadramento: o direito de retrato",
   "it": "Volti nell'inquadratura: il diritto di ritratto"
  },
  "one": {
   "ja": "自分の顔や姿を、勝手に撮られたり公開されたりしない権利。条文に『肖像権』とは書かれていないのに存在する、判例が育てた権利。",
   "en": "The right not to have your face photographed or published without permission. The word 'portrait right' appears in no statute — case law grew it.",
   "ko": "허락 없이 얼굴을 촬영하거나 공개당하지 않을 권리입니다. '초상권'이라는 말은 어떤 법률에도 나오지 않고 판례가 키웠습니다.",
   "zh": "不被未经许可拍摄或公开面孔的权利。“肖像权”一词不见于任何法律条文——它由判例培育而成。",
   "zht": "不被未經許可拍攝或公開面孔的權利。「肖像權」一詞不見於任何法律條文——它由判例培育而成。",
   "es": "El derecho a que no te fotografíen ni publiquen tu rostro sin permiso. La expresión «derecho a la propia imagen» no aparece en ninguna ley: la hicieron crecer los precedentes.",
   "fr": "Le droit de ne pas voir votre visage photographié ou publié sans permission. Le mot « droit à l'image » n'apparaît dans aucune loi — la jurisprudence l'a fait grandir.",
   "de": "Das Recht, Ihr Gesicht nicht ohne Erlaubnis fotografieren oder veröffentlichen zu lassen. Das Wort «Recht am eigenen Bild» erscheint in keinem Gesetz — die Rechtsprechung hat es wachsen lassen.",
   "pt": "O direito a não ter o seu rosto fotografado ou publicado sem permissão. A palavra «direito de retrato» não aparece em nenhuma lei — os precedentes fizeram-na crescer.",
   "it": "Il diritto a non avere il tuo volto fotografato o pubblicato senza permesso. La parola «diritto di ritratto» non appare in nessuna legge — i precedenti l'hanno fatta crescere."
  },
  "story": {
   "ja": "街で撮った写真に、通りすがりの人の顔が大きく写っていた。そのまま投稿していいのか。肖像権は憲法13条の幸福追求権を根拠に、判例が認めてきた権利です。撮影の状況や公共性で線引きは変わりますが、『写り込んだから自由』ではない——写真や動画を公開する側の基本の心得です。",
   "en": "A street photo catches a passer-by's face, large and clear. May you post it as-is? The right of portrait rests on the pursuit of happiness in Article 13 of the Constitution, recognised through case law. The line shifts with context and public interest, but 'they walked into frame' is not a free pass — a basic discipline for anyone publishing photos or video."
  },
  "view": {
   "ja": "肖像権は、明文の法律がないのに実在する権利の代表例。1969年の最高裁判決（京都府学連事件）が、個人の私生活の自由として『みだりに容ぼうを撮影されない権利』を認めた。憲法13条を『新しい人権』の源泉と読む解釈が、プライバシー権や環境権と並んでこの権利を生んだ。SNSと顔認識の時代に、その射程はいまも判例で彫り直されている。",
   "en": "The portrait right is the classic right that exists without a statute. A 1969 Supreme Court decision recognised the freedom not to have one's appearance photographed without due cause, as part of private life. Reading Article 13 as a fountainhead of new rights produced this right alongside privacy. In the age of social media and face recognition, its reach is still being re-carved by the courts."
  },
  "world": [
   {
    "c": "DE",
    "text": {
     "ja": "ドイツでは、肖像は本人の同意がなければ頒布・公開できず、歴史上の人物など限られた例外だけが認められる（肖像権法）。",
     "en": "In Germany, portraits may be distributed or publicly displayed only with the subject's consent, with narrow exceptions such as figures of contemporary history."
    },
    "source": "https://www.gesetze-im-internet.de/kunsturhg/__22.html"
   }
  ],
  "links": [
   {
    "u": "../photo-wall/",
    "ja": "写真美術館",
    "en": "PHOTOS"
   },
   {
    "u": "../film/",
    "ja": "映画図鑑",
    "en": "FILM"
   }
  ]
 },
 {
  "id": "create-stema",
  "scene": "create",
  "motif": "mega",
  "law": "不当景品類及び不当表示防止法",
  "lawName": {
   "ja": "景品表示法",
   "en": "Act against Unjustifiable Premiums and Misleading Representations",
   "ko": "부당한 경품류 및 부당한 표시 방지법",
   "zh": "不正当赠品及不正当表示防止法",
   "zht": "不正當贈品及不正當表示防止法",
   "es": "Ley contra Primas Injustificables y Representaciones Engañosas",
   "fr": "Loi contre les primes injustifiables et les représentations trompeuses",
   "de": "Gesetz gegen ungerechtfertigte Prämien und irreführende Darstellungen",
   "pt": "Lei contra Prémios Injustificáveis e Representações Enganosas",
   "it": "Legge contro i premi ingiustificabili e le rappresentazioni ingannevoli"
  },
  "articleLabel": {
   "ja": "第5条",
   "en": "Art. 5",
   "ko": "제5조",
   "zh": "第5条",
   "zht": "第5條",
   "es": "art. 5",
   "fr": "art. 5",
   "de": "Art. 5",
   "pt": "art. 5",
   "it": "art. 5"
  },
  "quote": "事業者は、自己の供給する商品又は役務の取引について、次の各号のいずれかに該当する表示をしてはならない。",
  "enTitle": "Act against Unjustifiable Premiums and Misleading Representations — Article 5 (Prohibition of misleading representations)",
  "source": "https://laws.e-gov.go.jp/law/337AC0000000134",
  "title": {
   "ja": "広告のうそとステマ",
   "en": "Misleading ads and stealth marketing",
   "ko": "오인 광고와 스텔스 마케팅",
   "zh": "误导广告与隐性营销",
   "zht": "誤導廣告與隱性營銷",
   "es": "Publicidad engañosa y marketing encubierto",
   "fr": "Publicité trompeuse et marketing furtif",
   "de": "Irreführende Werbung und Schleichwerbung",
   "pt": "Publicidade enganosa e marketing furtivo",
   "it": "Pubblicità ingannevole e marketing occulto"
  },
  "one": {
   "ja": "実際より著しく良く見せる表示は禁止。広告なのに広告と分からない『ステマ』も、5条3号の指定で規制対象になった。",
   "en": "Representations that make a product look significantly better than it is are banned — and since a 2023 designation under Article 5(iii), so is stealth marketing that hides the fact an ad is an ad.",
   "ko": "상품을 실제보다 훨씬 좋아 보이게 하는 표시는 금지됩니다. 그리고 2023년 제5조 제3호의 지정 이후, 광고임을 숨기는 스텔스 마케팅도 금지됩니다.",
   "zh": "让产品显得远比实际更好的表示被禁止——而且自2023年依第5条第3项作出指定以来，隐藏广告性质的隐性营销也被禁止。",
   "zht": "讓產品顯得遠比實際更好的表示被禁止——而且自2023年依第5條第3項作出指定以來，隱藏廣告性質的隱性營銷也被禁止。",
   "es": "Las representaciones que hacen que un producto parezca significativamente mejor de lo que es están prohibidas, y desde una designación de 2023 bajo el artículo 5(iii), también el marketing encubierto que oculta que un anuncio es un anuncio.",
   "fr": "Les représentations qui font paraître un produit nettement meilleur qu'il n'est sont interdites — et depuis une désignation de 2023 au titre de l'article 5(iii), le marketing furtif qui cache qu'une publicité en est une l'est aussi.",
   "de": "Darstellungen, die ein Produkt deutlich besser aussehen lassen, als es ist, sind verboten — und seit einer Ausweisung von 2023 unter Artikel 5(iii) auch Schleichwerbung, die verbirgt, dass eine Werbung eine Werbung ist.",
   "pt": "Representações que fazem um produto parecer significativamente melhor do que é são proibidas — e desde uma designação de 2023 ao abrigo do artigo 5(iii), também o marketing furtivo que esconde que um anúncio é um anúncio.",
   "it": "Le rappresentazioni che fanno sembrare un prodotto significativamente migliore di quanto è sono vietate — e da una designazione del 2023 ai sensi dell'articolo 5(iii), anche il marketing occulto che nasconde che una pubblicità è una pubblicità."
  },
  "story": {
   "ja": "お店から報酬をもらって紹介動画を作る。『本当に好きだから紹介しています』とだけ言って広告だと明かさなければ、ステルスマーケティングとして景品表示法違反になり得ます。収益化の第一歩は、広告であることを正直に表示すること——法律が求めるのは、見る人の『選ぶ力』を守ることです。",
   "en": "A shop pays you to make a review video. If you say only 'I genuinely love this' and never disclose the payment, that can be stealth marketing in breach of the Premiums and Representations Act. The first step of monetisation is honest labelling — the law protects the viewer's power to choose."
  },
  "view": {
   "ja": "景品表示法は1962年、粉ミルクの不当表示事件などを背景に生まれた消費者保護法。5条は優良誤認（1号）・有利誤認（2号）と、内閣総理大臣の指定による規制（3号）の三段構え。2023年10月、その3号に初めて『ステマ』が指定され、インフルエンサー経済に法律が追いついた転換点になった。独占禁止法の特別法として、公正な競争と消費者の選択を同時に守る設計である。",
   "en": "The Act was born in 1962 amid scandals over misleading product claims. Article 5 has three tiers: quality misrepresentation (i), price misrepresentation (ii), and representations designated by the Prime Minister (iii). In October 2023 stealth marketing was designated under item (iii) for the first time — a turning point where the law caught up with the influencer economy. As a special act beside the Antimonopoly Act, it guards fair competition and consumer choice together."
  },
  "world": [
   {
    "c": "EU",
    "text": {
     "ja": "EUでは、不公正取引慣行指令が誤認を招く商慣行を禁じ、広告であることを隠した編集記事風の宣伝（アドバトリアル）は常に不公正とされる。",
     "en": "In the European Union, the Unfair Commercial Practices Directive bans misleading practices, and advertorials that disguise advertising as editorial content are treated as unfair in all circumstances."
    },
    "source": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32005L0029"
   }
  ],
  "links": [
   {
    "u": "../",
    "ja": "STUDIO ポータル",
    "en": "STUDIO portal"
   },
   {
    "u": "../cocktails/",
    "ja": "カクテルの間",
    "en": "COCKTAILS"
   }
  ]
 },
 {
  "id": "create-mailorder",
  "scene": "create",
  "motif": "box",
  "law": "特定商取引に関する法律",
  "lawName": {
   "ja": "特定商取引法",
   "en": "Act on Specified Commercial Transactions",
   "ko": "특정 상거래에 관한 법률",
   "zh": "特定商业交易法",
   "zht": "特定商業交易法",
   "es": "Ley de Transacciones Comerciales Especificadas",
   "fr": "Loi sur les transactions commerciales spécifiées",
   "de": "Gesetz über bestimmte Handelsgeschäfte",
   "pt": "Lei das Transações Comerciais Especificadas",
   "it": "Legge sulle transazioni commerciali specificate"
  },
  "articleLabel": {
   "ja": "第11条",
   "en": "Art. 11",
   "ko": "제11조",
   "zh": "第11条",
   "zht": "第11條",
   "es": "art. 11",
   "fr": "art. 11",
   "de": "Art. 11",
   "pt": "art. 11",
   "it": "art. 11"
  },
  "quote": "販売業者又は役務提供事業者は、通信販売をする場合の商品若しくは特定権利の販売条件又は役務の提供条件について広告をするときは、主務省令で定めるところにより、当該広告に、当該商品若しくは当該権利又は当該役務に関する次の事項を表示しなければならない。",
  "enTitle": "Act on Specified Commercial Transactions — Article 11 (Advertisements of mail order sales)",
  "source": "https://laws.e-gov.go.jp/law/351AC0000000057",
  "title": {
   "ja": "ネット販売の表示義務",
   "en": "What online sellers must display",
   "ko": "온라인 판매자가 표시해야 할 것",
   "zh": "网上卖家必须标示的事项",
   "zht": "網上賣家必須標示的事項",
   "es": "Lo que los vendedores en línea deben mostrar",
   "fr": "Ce que les vendeurs en ligne doivent afficher",
   "de": "Was Online-Verkäufer anzeigen müssen",
   "pt": "O que os vendedores em linha devem exibir",
   "it": "Ciò che i venditori online devono esporre"
  },
  "one": {
   "ja": "通信販売の広告には、価格・送料・支払時期・引渡時期・解約条件などを表示する義務がある。売る側の名札。",
   "en": "Mail-order advertising must display the price, shipping, payment and delivery timing, and cancellation terms — the seller's name tag.",
   "ko": "통신판매 광고에는 가격, 배송비, 결제와 배송 시기, 취소 조건을 표시해야 합니다. 판매자의 명찰입니다.",
   "zh": "邮购广告必须标示价格、运费、付款与交付时间以及取消条件——这是卖家的名牌。",
   "zht": "郵購廣告必須標示價格、運費、付款與交付時間以及取消條件——這是賣家的名牌。",
   "es": "La publicidad de venta por correo debe mostrar el precio, el envío, el pago y los plazos de entrega, y las condiciones de cancelación: la etiqueta con el nombre del vendedor.",
   "fr": "La publicité de vente par correspondance doit afficher le prix, les frais d'envoi, le paiement et les délais de livraison, ainsi que les conditions d'annulation — l'étiquette du vendeur.",
   "de": "Versandhandelswerbung muss Preis, Versand, Zahlung und Lieferzeitpunkt sowie die Stornierungsbedingungen anzeigen — das Namensschild des Verkäufers.",
   "pt": "A publicidade de venda por correspondência deve exibir o preço, o envio, o pagamento e os prazos de entrega, e as condições de cancelamento — a etiqueta de nome do vendedor.",
   "it": "La pubblicità per corrispondenza deve esporre il prezzo, la spedizione, il pagamento e i tempi di consegna, e le condizioni di annullamento — l'etichetta con il nome del venditore."
  },
  "story": {
   "ja": "自分のサイトで商品やサービスを売り始めた。特定商取引法11条は、通信販売の広告に価格や送料、支払いの時期と方法、解約に関する事項などの表示を求めます。『特定商取引法に基づく表記』というページがECサイトの隅にあるのは、この条文のためです。",
   "en": "You start selling goods or services through your own site. Article 11 of the Act on Specified Commercial Transactions requires mail-order ads to state prices, shipping charges, when and how payment is made, and cancellation terms. The 'legal notice' page tucked into every online shop exists because of this article."
  },
  "view": {
   "ja": "特定商取引法は1976年の訪問販売法が前身。顔の見えない取引ほど、情報の非対称性が大きい——その発想で、通信販売・訪問販売・連鎖販売取引など取引形態ごとに規制を積み上げてきた。11条の表示義務は『クーリング・オフが通信販売にない』ことと対になる設計で、買う前の情報提供で消費者を守る、という日本型のバランスを示している。",
   "en": "The Act descends from the 1976 Door-to-Door Sales Act. The faceless the transaction, the greater the information gap — so rules were layered per transaction type. Article 11's display duties pair with the absence of cooling-off for mail order: Japanese consumer law's characteristic balance of protecting buyers through information before purchase."
  },
  "world": [
   {
    "c": "EU",
    "text": {
     "ja": "EUでは、消費者権利指令により、通信販売では契約前に価格・送料・解約権などの情報を明確に提供しなければならない。",
     "en": "In the European Union, the Consumer Rights Directive requires distance sellers to provide clear pre-contract information on price, delivery charges and withdrawal rights."
    },
    "source": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32011L0083"
   }
  ],
  "links": [
   {
    "u": "../",
    "ja": "STUDIO ポータル",
    "en": "STUDIO portal"
   }
  ]
 },
 {
  "id": "create-freelance",
  "scene": "create",
  "motif": "sign",
  "law": "特定受託事業者に係る取引の適正化等に関する法律",
  "lawName": {
   "ja": "フリーランス保護法",
   "en": "Act on Ensuring Proper Transactions Involving Specified Entrusted Business Operators",
   "ko": "특정 위탁사업자에 관한 거래 적정화 등에 관한 법률(프리랜서법)",
   "zh": "特定受托经营者交易适正化法（自由职业者法）",
   "zht": "特定受託經營者交易適正化法（自由職業者法）",
   "es": "Ley de Garantía de Transacciones Adecuadas con Operadores Comerciales Específicos (ley de autónomos)",
   "fr": "Loi sur la garantie de transactions appropriées avec les opérateurs commerciaux mandatés (loi sur les indépendants)",
   "de": "Gesetz zur Sicherung ordnungsgemäßer Geschäfte mit bestimmten beauftragten Betreibern (Freiberufler-Gesetz)",
   "pt": "Lei de Garantia de Transações Adequadas com Operadores Comerciais Específicos (lei dos freelancers)",
   "it": "Legge sulla garanzia di transazioni adeguate con operatori commerciali incaricati specifici (legge sui liberi professionisti)"
  },
  "articleLabel": {
   "ja": "第3条",
   "en": "Art. 3",
   "ko": "제3조",
   "zh": "第3条",
   "zht": "第3條",
   "es": "art. 3",
   "fr": "art. 3",
   "de": "Art. 3",
   "pt": "art. 3",
   "it": "art. 3"
  },
  "quote": "業務委託事業者は、特定受託事業者に対し業務委託をした場合は、直ちに、公正取引委員会規則で定めるところにより、特定受託事業者の給付の内容、報酬の額、支払期日その他の事項を、書面又は電磁的方法により特定受託事業者に対し明示しなければならない。",
  "enTitle": "Act on Ensuring Proper Transactions Involving Specified Entrusted Business Operators — Article 3 (Clear indication of terms)",
  "source": "https://laws.e-gov.go.jp/law/505AC0000000025",
  "title": {
   "ja": "フリーランスの取引条件",
   "en": "Fair terms for freelancers",
   "ko": "프리랜서를 위한 공정한 조건",
   "zh": "给自由职业者的公平条件",
   "zht": "給自由職業者的公平條件",
   "es": "Condiciones justas para autónomos",
   "fr": "Des conditions équitables pour les indépendants",
   "de": "Faire Bedingungen für Freiberufler",
   "pt": "Condições justas para freelancers",
   "it": "Condizioni eque per i liberi professionisti"
  },
  "one": {
   "ja": "フリーランスに仕事を頼む側は、仕事内容・報酬額・支払期日を書面やメールで明示しなければならない。2024年施行の新しい法律。",
   "en": "Clients commissioning freelancers must state the work, the fee and the payment date in writing or by email — a new Act in force since 2024.",
   "ko": "프리랜서에게 일을 맡기는 발주자는 업무, 보수, 지급 날짜를 서면이나 이메일로 밝혀야 합니다. 2024년부터 시행된 새 법입니다.",
   "zh": "委托自由职业者的发包方必须以书面或邮件明示工作内容、报酬和付款日期——这是2024年起施行的新法。",
   "zht": "委託自由職業者的發包方必須以書面或郵件明示工作內容、報酬和付款日期——這是2024年起施行新法。",
   "es": "Los clientes que encargan trabajo a autónomos deben indicar el trabajo, la remuneración y la fecha de pago por escrito o por correo: una ley nueva en vigor desde 2024.",
   "fr": "Les clients qui commandent du travail à des indépendants doivent indiquer le travail, la rémunération et la date de paiement par écrit ou par courriel — une loi nouvelle en vigueur depuis 2024.",
   "de": "Kunden, die Freiberufler beauftragen, müssen Arbeit, Honorar und Zahlungsdatum schriftlich oder per E-Mail angeben — ein neues Gesetz, in Kraft seit 2024.",
   "pt": "Os clientes que encomendam trabalho a freelancers devem indicar o trabalho, a remuneração e a data de pagamento por escrito ou por correio eletrónico — uma lei nova em vigor desde 2024.",
   "it": "I clienti che commissionano lavoro a liberi professionisti devono indicare il lavoro, il compenso e la data di pagamento per iscritto o per e-mail — una legge nuova in vigore dal 2024."
  },
  "story": {
   "ja": "動画制作の依頼を受けたが、報酬も支払日も口頭だけ。後から条件が変わって揉めた——そんな立場の弱さを減らすため、フリーランス保護法3条は、発注側に取引条件の明示を義務づけました。受ける側も、明示された書面が自分の身を守る盾になります。",
   "en": "You take a video commission, but the fee and payment date are only spoken. When the terms shift later, disputes follow. Article 3 of the Freelance Protection Act obliges the client to state the terms in writing — and for the freelancer, that document becomes a shield."
  },
  "view": {
   "ja": "フリーランス保護法（2024年11月施行）は、労働者ではない働き手に、労働法と独占禁止法の『あいだ』の保護を持ち込んだ転換点。下請法の考え方を個人事業者に広げ、条件明示・期日までの支払い・受領拒否や減額の禁止を定めた。雇用によらない働き方が広がる中で、『契約自由』の前提をどう補正するか——各国が同時に悩むテーマの日本版である。",
   "en": "The Freelance Act (in force November 2024) is a turning point that brought protection 'between' labour law and competition law to non-employee workers. Extending subcontract-law thinking to sole proprietors, it mandates clear terms, timely payment and bans on refusal or fee cuts. As work beyond employment spreads, it is Japan's version of a question every country is asking at once."
  },
  "world": [
   {
    "c": "EU",
    "text": {
     "ja": "EUでは2024年にプラットフォーム労働指令が成立し、ギグワーカーの労働条件の透明性と保護の改善を加盟国に求めている。",
     "en": "In the European Union, the 2024 Platform Work Directive requires member states to improve transparency and protection for gig and platform workers."
    },
    "source": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32024L2831"
   }
  ],
  "links": [
   {
    "u": "../",
    "ja": "STUDIO ポータル",
    "en": "STUDIO portal"
   }
  ]
 },
 {
  "id": "create-sign",
  "scene": "create",
  "motif": "sign",
  "law": "障害者基本法",
  "lawName": {
   "ja": "障害者基本法",
   "en": "Basic Act for Persons with Disabilities",
   "ko": "장애인기본법",
   "zh": "残疾人基本法",
   "zht": "殘疾人基本法",
   "es": "Ley Básica para Personas con Discapacidad",
   "fr": "Loi fondamentale pour les personnes handicapées",
   "de": "Grundgesetz für Menschen mit Behinderungen",
   "pt": "Lei Básica para Pessoas com Deficiência",
   "it": "Legge fondamentale per le persone con disabilità"
  },
  "articleLabel": {
   "ja": "第3条",
   "en": "Art. 3",
   "ko": "제3조",
   "zh": "第3条",
   "zht": "第3條",
   "es": "art. 3",
   "fr": "art. 3",
   "de": "Art. 3",
   "pt": "art. 3",
   "it": "art. 3"
  },
  "quote": "全て障害者は、可能な限り、言語（手話を含む。）その他の意思疎通のための手段についての選択の機会が確保されるとともに、情報の取得又は利用のための手段についての選択の機会の拡大が図られること。",
  "enTitle": "Basic Act for Persons with Disabilities — Article 3 (Coexistence in local communities)",
  "source": "https://laws.e-gov.go.jp/law/345AC1000000084",
  "title": {
   "ja": "手話は『言語』である",
   "en": "Sign language is a language",
   "ko": "수화는 언어이다",
   "zh": "手语是一门语言",
   "zht": "手語是一門語言",
   "es": "La lengua de signos es una lengua",
   "fr": "La langue des signes est une langue",
   "de": "Gebärdensprache ist eine Sprache",
   "pt": "A língua gestual é uma língua",
   "it": "La lingua dei segni è una lingua"
  },
  "one": {
   "ja": "障害者基本法3条は、手話を『言語』と明記する。日本の法律の中で、手話が言語として認められた出発点。",
   "en": "Article 3 of the Basic Act names sign language as a language — the starting point of its legal recognition in Japan.",
   "ko": "기본법 3조는 수화를 언어로 명시합니다. 일본에서 수화가 법적으로 인정되는 출발점입니다.",
   "zh": "基本法第3条把手语明定为一门语言——这是手语在日本获得法律承认的起点。",
   "zht": "基本法第3條把手語明定為一門語言——這是手語在日本獲得法律承認的起點。",
   "es": "El artículo 3 de la Ley Básica nombra la lengua de signos como lengua: el punto de partida de su reconocimiento legal en Japón.",
   "fr": "L'article 3 de la loi fondamentale nomme la langue des signes comme une langue — le point de départ de sa reconnaissance juridique au Japon.",
   "de": "Artikel 3 des Grundgesetzes benennt die Gebärdensprache als eine Sprache — der Ausgangspunkt ihrer rechtlichen Anerkennung in Japan.",
   "pt": "O artigo 3 da Lei Básica nomeia a língua gestual como uma língua — o ponto de partida do seu reconhecimento legal no Japão.",
   "it": "L'articolo 3 della Legge fondamentale nomina la lingua dei segni come una lingua — il punto di partenza del suo riconoscimento legale in Giappone."
  },
  "story": {
   "ja": "手話は、音声言語とは別の文法を持つ独立した言語です。ところが日本の法律に公用語の定めはなく、言語として明記されたのは障害者基本法のこの一節が代表例。2011年の改正で『言語（手話を含む。）』と書き込まれ、自治体の手話言語条例が広がる土台になりました。",
   "en": "Sign languages are independent languages with grammars of their own, distinct from spoken language. Japan has no statute fixing an official language, and this passage of the Basic Act is the representative case of a language being named in law. The 2011 amendment wrote in 'languages (including sign language)', laying the ground for municipal sign-language ordinances."
  },
  "view": {
   "ja": "障害者基本法は1970年の心身障害者対策基本法を源流とし、障害の捉え方を『個人の問題』から『社会の障壁の問題』へ移す（社会モデル）流れの中で育った。3条の共生の理念と手話の言語明記は、国連の障害者権利条約（2006年採択、日本は2014年批准）と響き合う。接客の現場で求められる『合理的配慮』（障害者差別解消法）も、この基本法の理念の具体化である。",
   "en": "The Basic Act descends from 1970 legislation and grew with the shift from seeing disability as an individual problem to seeing it as a problem of social barriers — the social model. Article 3's ideal of coexistence and the naming of sign language resonate with the UN Convention on the Rights of Persons with Disabilities (2006; ratified by Japan in 2014). The 'reasonable accommodation' expected in service settings is this Act's philosophy made concrete."
  },
  "world": [
   {
    "c": "UK",
    "text": {
     "ja": "英国では2022年の英国手話法が、英国手話（BSL）をイングランド・スコットランド・ウェールズの言語として法的に認めた。",
     "en": "In the United Kingdom, the British Sign Language Act 2022 legally recognises BSL as a language of England, Scotland and Wales."
    },
    "source": "https://www.legislation.gov.uk/ukpga/2022/34"
   }
  ],
  "links": [
   {
    "u": "../signs/",
    "ja": "手話の間",
    "en": "HANDS"
   }
  ]
 }
];

/* TRAVEL-MERGE: TRAVEL_LAW (visa/entry/driving; home = LAW) */
const TRAVEL_LAW = {
 "note": "TRAVEL-MERGE: entry/visa/driving facts homed in LAW. Authored in travel-card-2026-12-25/src/law-travel.json + regions.json; do not hand-edit here.",
 "assumption": {
  "en": "These rules assume a Japanese ordinary passport and a short tourist stay. Different nationality or purpose changes the answer. Always check the latest official information before departure.",
  "ja": "日本の一般旅券で、観光目的の短期滞在をする場合のルールです。国籍や滞在目的が違うと結論が変わります。出発前に必ず公式情報で最新を確認してください。",
  "ko": "이 규칙은 일본 일반 여권으로 관광 목적의 단기 체류를 전제로 합니다. 국적이나 목적이 다르면 답이 달라집니다. 출발 전에 반드시 공식 정보로 최신 내용을 확인하세요.",
  "zh": "这些规则以持日本普通护照、短期旅游停留为前提。国籍或目的不同，答案会不同。出发前务必查阅最新官方信息。",
  "zht": "這些規則以持日本普通護照、短期旅遊停留為前提。國籍或目的不同，答案會不同。出發前務必查閱最新官方信息。",
  "es": "Estas reglas suponen un pasaporte ordinario japonés y una estancia turística corta. Otra nacionalidad u otro propósito cambian la respuesta. Comprueba siempre la información oficial más reciente antes de partir.",
  "fr": "Ces règles supposent un passeport ordinaire japonais et un court séjour touristique. Une autre nationalité ou un autre but changent la réponse. Vérifiez toujours les informations officielles les plus récentes avant le départ.",
  "de": "Diese Regeln setzen einen japanischen Reisepass und einen kurzen touristischen Aufenthalt voraus. Eine andere Nationalität oder ein anderer Zweck ändert die Antwort. Prüfen Sie vor der Abreise immer die neuesten amtlichen Informationen.",
  "pt": "Estas regras supõem um passaporte comum japonês e uma estada turística curta. Outra nacionalidade ou outro propósito mudam a resposta. Verifique sempre a informação oficial mais recente antes de partir.",
  "it": "Queste regole presuppongono un passaporto ordinario giapponese e un breve soggiorno turistico. Una diversa nazionalità o un diverso scopo cambiano la risposta. Controlla sempre le informazioni ufficiali più recenti prima della partenza."
 },
 "embassy": {
  "ja": "現地で旅券の紛失や事件・事故に遭ったときは、その国の日本大使館・総領事館が窓口になる。所在地と連絡先は外務省の在外公館リストが正本。緊急時は外務省の領事サービスセンター（+81-3-3580-3311）でも受け付ける。",
  "en": "If you lose your passport or are involved in an incident or accident, the Japanese embassy or consulate in that country is your point of contact. The Ministry of Foreign Affairs official list of diplomatic missions is the canonical source for addresses and phone numbers; in an emergency, the MOFA Consular Service Center (+81-3-3580-3311) also takes calls.",
  "ko": "여권을 잃거나 사건·사고에 휘말리면 그 나라의 일본 대사관·총영사관이 창구가 됩니다. 주소와 연락처의 정본은 외무성의 재외공관 목록이며, 긴급 시에는 외무성 영사서비스센터(+81-3-3580-3311)에서도 접수합니다.",
  "zh": "若遗失护照或卷入事件、事故，该国的日本大使馆或总领事馆是你的联系窗口。地址与电话的正本是外务省的驻外使领馆名单；紧急时，外务省领事服务中心（+81-3-3580-3311）也受理。",
  "zht": "若遺失護照或捲入事件、事故，該國的日本大使館或總領事館是你的聯繫窗口。地址與電話的正本是外務省的駐外使領館名單；緊急時，外務省領事服務中心（+81-3-3580-3311）也受理。",
  "es": "Si pierdes tu pasaporte o te ves envuelto en un incidente o accidente, la embajada o el consulado japonés en ese país es tu punto de contacto. La lista oficial de misiones diplomáticas del Ministerio de Asuntos Exteriores es la fuente canónica de direcciones y teléfonos; en una emergencia, el Centro de Servicios Consulares del Ministerio (+81-3-3580-3311) también atiende llamadas.",
  "fr": "Si vous perdez votre passeport ou êtes impliqué dans un incident ou un accident, l'ambassade ou le consulat du Japon dans ce pays est votre point de contact. La liste officielle des missions diplomatiques du ministère des Affaires étrangères est la source canonique pour les adresses et numéros de téléphone ; en cas d'urgence, le Centre de services consulaires du ministère (+81-3-3580-3311) prend aussi les appels.",
  "de": "Verlieren Sie Ihren Pass oder sind Sie in einen Vorfall oder Unfall verwickelt, ist die japanische Botschaft oder das Konsulat in diesem Land Ihre Anlaufstelle. Die amtliche Liste der Auslandsvertretungen des Außenministeriums ist die maßgebliche Quelle für Adressen und Telefonnummern; in Notfällen nimmt auch das Konsularische Servicezentrum des Ministeriums (+81-3-3580-3311) Anrufe entgegen.",
  "pt": "Se perder o seu passaporte ou estiver envolvido num incidente ou acidente, a embaixada ou o consulado japonês nesse país é o seu ponto de contacto. A lista oficial de missões diplomáticas do Ministério dos Negócios Estrangeiros é a fonte canónica de endereços e telefones; numa emergência, o Centro de Serviços Consulares do Ministério (+81-3-3580-3311) também atende chamadas.",
  "it": "Se perdi il passaporto o sei coinvolto in un incidente, l'ambasciata o il consolato giapponese in quel Paese è il tuo punto di contatto. L'elenco ufficiale delle missioni diplomatiche del Ministero degli Affari Esteri è la fonte canonica per indirizzi e numeri di telefono; in caso di emergenza, anche il Centro Servizi Consolari del Ministero (+81-3-3580-3311) riceve chiamate.",
  "url": "https://www.mofa.go.jp/mofaj/annai/zaigai/list/index.html"
 },
 "countries": {
  "BR": {
   "driving": {
    "en": "Traffic keeps right. How IDPs are treated varies by authority and state — if you plan to drive, confirm in advance with the rental company and official sources. In cities, ride-hailing apps are the norm.",
    "ja": "右側通行。国際運転免許証の扱いは機関・州で確認が要るため、運転する場合はレンタカー会社と公式情報で事前に確認する。都市部では配車アプリの利用が一般的。",
    "ko": "우측 통행. 국제운전면허증의 취급은 기관·주마다 다릅니다. 운전할 계획이면 렌터카 회사와 공식 정보로 미리 확인하세요. 도시에서는 배차 앱 이용이 일반적입니다.",
    "zh": "靠右行驶。国际驾照的待遇因主管机关和州而异——如计划驾驶，请提前向租车公司和官方来源确认。在城市里，网约车是常态。",
    "zht": "靠右行駛。國際駕照的待遇因主管機關和州而異——如計劃駕駛，請提前向租車公司和官方來源確認。在城市裡，網約車是常態。",
    "es": "Se circula por la derecha. El trato de los permisos internacionales varía según la autoridad y el estado: si piensas conducir, confírmalo antes con la empresa de alquiler y fuentes oficiales. En las ciudades, lo normal son las apps de transporte.",
    "fr": "On conduit à droite. Le traitement des permis internationaux varie selon l'autorité et l'État — si vous comptez conduire, confirmez à l'avance auprès de la société de location et de sources officielles. En ville, les applications de transport sont la norme.",
    "de": "Rechtsverkehr. Wie internationale Führerscheine behandelt werden, variiert je nach Behörde und Bundesstaat — wenn Sie fahren wollen, bestätigen Sie dies vorab bei der Mietwagenfirma und aus amtlichen Quellen. In Städten sind Fahrdienst-Apps die Norm.",
    "pt": "Conduz-se pela direita. O tratamento das cartas internacionais varia conforme a autoridade e o estado — se planeia conduzir, confirme antecipadamente com a empresa de aluguer e fontes oficiais. Nas cidades, o normal são as aplicações de transporte.",
    "it": "Si guida a destra. Il trattamento delle patenti internazionali varia a seconda dell'autorità e dello stato — se intendi guidare, conferma in anticipo con la società di noleggio e fonti ufficiali. In città, le app di ride-hailing sono la norma."
   },
   "entry": {
    "en": "A yellow fever vaccination certificate may be required when arriving from a country with yellow fever risk.",
    "ja": "黄熱病の流行国から入国する場合は黄熱予防接種証明書（イエローカード）が必要になることがある。",
    "ko": "황열 위험국에서 입국하는 경우 황열 예방접종 증명서가 필요할 수 있습니다.",
    "zh": "自黄热病风险国家入境时，可能要求出示黄热病疫苗接种证明。",
    "zht": "自黃熱病風險國家入境時，可能要求出示黃熱病疫苗接種證明。",
    "es": "Puede exigirse un certificado de vacunación contra la fiebre amarilla al llegar desde un país con riesgo de fiebre amarilla.",
    "fr": "Un certificat de vaccination contre la fièvre jaune peut être exigé à l'arrivée depuis un pays à risque de fièvre jaune.",
    "de": "Bei Ankunft aus einem Gelbfieber-Risikoland kann ein Gelbfieber-Impfnachweis verlangt werden.",
    "pt": "Pode ser exigido um certificado de vacinação contra a febre amarela ao chegar de um país com risco de febre amarela.",
    "it": "Può essere richiesto un certificato di vaccinazione contro la febbre gialla arrivando da un Paese a rischio di febbre gialla."
   },
   "insurance": {
    "en": "Private hospital care is expensive. Travel insurance is strongly recommended.",
    "ja": "私立病院の医療費は高額。海外旅行保険の加入を強く推奨。",
    "ko": "사립 병원 진료비는 비쌉니다. 여행 보험 가입을 강력히 권장합니다.",
    "zh": "私立医院费用昂贵。强烈建议购买旅行保险。",
    "zht": "私立醫院費用昂貴。強烈建議購買旅行保險。",
    "es": "La atención hospitalaria privada es cara. Se recomienda encarecidamente un seguro de viaje.",
    "fr": "Les soins hospitaliers privés sont coûteux. Une assurance voyage est vivement recommandée.",
    "de": "Private Krankenhausversorgung ist teuer. Eine Reiseversicherung wird dringend empfohlen.",
    "pt": "Os cuidados hospitalares privados são caros. Recomenda-se vivamente um seguro de viagem.",
    "it": "L'assistenza ospedaliera privata è costosa. Si raccomanda vivamente un'assicurazione di viaggio."
   },
   "passport": {
    "en": "Passport valid on entry (at least 6 months' validity recommended).",
    "ja": "入国時に有効な旅券（6か月以上の残存が推奨される）。",
    "ko": "입국 시 유효한 여권(잔여 유효기간 6개월 이상 권장).",
    "zh": "入境时有效的护照（建议剩余有效期至少6个月）。",
    "zht": "入境時有效的護照（建議剩餘有效期至少6個月）。",
    "es": "Pasaporte válido al entrar (se recomienda una validez de al menos 6 meses).",
    "fr": "Passeport valable à l'entrée (une validité d'au moins 6 mois est recommandée).",
    "de": "Bei der Einreise gültiger Pass (mindestens 6 Monate Gültigkeit empfohlen).",
    "pt": "Passaporte válido à entrada (recomenda-se uma validade de pelo menos 6 meses).",
    "it": "Passaporto valido all'ingresso (si raccomanda una validità di almeno 6 mesi)."
   },
   "sources": [
    "https://www.gov.br/mre/pt-br",
    "https://www.gov.br/anvisa/pt-br"
   ],
   "visa": {
    "en": "Since 30 Sep 2023 a reciprocal exemption applies: Japanese ordinary passport holders may stay up to 90 days for tourism without a visa.",
    "ja": "2023年9月30日から日本とブラジルの相互免除が始まり、日本の一般旅券で90日まで観光滞在がビザ不要。",
    "ko": "2023년 9월 30일부터 상호 면제가 적용됩니다. 일본 일반 여권 소지자는 관광으로 90일까지 비자 없이 체류할 수 있습니다.",
    "zh": "自2023年9月30日起适用互惠免签：持日本普通护照者可免签旅游停留最多90天。",
    "zht": "自2023年9月30日起適用互惠免簽：持日本普通護照者可免簽旅遊停留最多90天。",
    "es": "Desde el 30 de septiembre de 2023 se aplica una exención recíproca: los titulares de pasaporte ordinario japonés pueden permanecer hasta 90 días por turismo sin visado.",
    "fr": "Depuis le 30 septembre 2023, une exemption réciproque s'applique : les titulaires d'un passeport ordinaire japonais peuvent séjourner jusqu'à 90 jours pour le tourisme sans visa.",
    "de": "Seit dem 30. September 2023 gilt eine gegenseitige Befreiung: Inhaber japanischer Reisepässe dürfen bis zu 90 Tage für Tourismus ohne Visum bleiben.",
    "pt": "Desde 30 de setembro de 2023 aplica-se uma isenção recíproca: os titulares de passaporte comum japonês podem permanecer até 90 dias por turismo sem visto.",
    "it": "Dal 30 settembre 2023 si applica un'esenzione reciproca: i titolari di passaporto ordinario giapponese possono soggiornare fino a 90 giorni per turismo senza visto."
   }
  },
  "CA": {
   "driving": {
    "en": "Traffic keeps right. Most provinces allow short-term driving with a Geneva IDP plus your Japanese licence. Note winter-tire rules (designated BC highways, Quebec, etc.).",
    "ja": "右側通行。州により異なるが、国際運転免許証（ジュネーブ条約）と日本の免許証で短期運転が認められる州が多い。冬季は冬タイヤ規制のある州（BC州の指定道路、ケベック州など）に注意。",
    "ko": "우측 통행. 대부분의 주에서는 제네바 국제운전면허증과 일본 면허증으로 단기 운전이 가능합니다. 겨울용 타이어 규칙(BC 지정 고속도로, 퀘벡 등)에 주의하세요.",
    "zh": "靠右行驶。大多数省份允许持日内瓦国际驾照加日本驾照短期驾驶。注意冬季轮胎规则（BC省指定公路、魁北克等）。",
    "zht": "靠右行駛。大多數省份允許持日內瓦國際駕照加日本駕照短期駕駛。注意冬季輪胎規則（BC省指定公路、魁北克等）。",
    "es": "Se circula por la derecha. La mayoría de las provincias permiten conducir a corto plazo con un permiso internacional de Ginebra más tu licencia japonesa. Atención a las reglas de neumáticos de invierno (carreteras designadas de BC, Quebec, etc.).",
    "fr": "On conduit à droite. La plupart des provinces permettent la conduite de courte durée avec un permis international de Genève plus votre permis japonais. Attention aux règles sur les pneus d'hiver (routes désignées de la Colombie-Britannique, Québec, etc.).",
    "de": "Rechtsverkehr. Die meisten Provinzen erlauben kurzfristiges Fahren mit einem Genfer internationalen Führerschein plus Ihrem japanischen Führerschein. Beachten Sie Winterreifenregeln (ausgewiesene BC-Highways, Quebec usw.).",
    "pt": "Conduz-se pela direita. A maioria das províncias permite conduzir a curto prazo com uma carta internacional de Genebra mais a sua carta japonesa. Atenção às regras de pneus de inverno (estradas designadas da BC, Quebeque, etc.).",
    "it": "Si guida a destra. La maggior parte delle province permette la guida a breve termine con una patente internazionale di Ginevra più la tua patente giapponese. Attenzione alle regole sugli pneumatici invernali (autostrade designate della BC, Quebec, ecc.)."
   },
   "entry": {
    "en": "Apply for the eTA only on the official Government of Canada site (fee CA$7). Declarations can be made at airport kiosks or in advance with the ArriveCAN app.",
    "ja": "eTA はカナダ政府公式サイトからのみ申請する（手数料 CA$7）。申告は空港のキオスクまたは ArriveCAN アプリで事前にできる。",
    "ko": "eTA는 캐나다 정부 공식 사이트에서만 신청하세요(수수료 CA$7). 신고는 공항 키오스크 또는 ArriveCAN 앱으로 미리 할 수 있습니다.",
    "zh": "eTA只能在加拿大政府官方网站申请（费用CA$7）。申报可在机场自助机办理，或提前用ArriveCAN应用办理。",
    "zht": "eTA只能在加拿大政府官方網站申請（費用CA$7）。申報可在機場自助機辦理，或提前用ArriveCAN應用辦理。",
    "es": "Solicita la eTA solo en el sitio oficial del Gobierno de Canadá (tasa de 7 CA$). Las declaraciones pueden hacerse en quioscos del aeropuerto o por adelantado con la app ArriveCAN.",
    "fr": "Demandez l'AVE uniquement sur le site officiel du gouvernement du Canada (frais de 7 CA$). Les déclarations peuvent se faire aux bornes de l'aéroport ou à l'avance avec l'application ArriveCAN.",
    "de": "Beantragen Sie die eTA nur auf der offiziellen Website der Regierung Kanadas (Gebühr 7 CA$). Erklärungen können an Flughafenkiosken oder vorab mit der ArriveCAN-App abgegeben werden.",
    "pt": "Peça a eTA apenas no site oficial do Governo do Canadá (taxa de 7 CA$). As declarações podem ser feitas em quiosques do aeroporto ou antecipadamente com a aplicação ArriveCAN.",
    "it": "Richiedi l'eTA solo sul sito ufficiale del Governo del Canada (costo 7 CA$). Le dichiarazioni possono essere fatte ai chioschi in aeroporto o in anticipo con l'app ArriveCAN."
   },
   "insurance": {
    "en": "Medical costs are high. Travel insurance is strongly recommended.",
    "ja": "医療費は高額。海外旅行保険の加入を強く推奨。",
    "ko": "의료비가 비쌉니다. 여행 보험 가입을 강력히 권장합니다.",
    "zh": "医疗费用高昂。强烈建议购买旅行保险。",
    "zht": "醫療費用高昂。強烈建議購買旅行保險。",
    "es": "Los costes médicos son altos. Se recomienda encarecidamente un seguro de viaje.",
    "fr": "Les coûts médicaux sont élevés. Une assurance voyage est vivement recommandée.",
    "de": "Medizinische Kosten sind hoch. Eine Reiseversicherung wird dringend empfohlen.",
    "pt": "Os custos médicos são altos. Recomenda-se vivamente um seguro de viagem.",
    "it": "I costi medici sono alti. Si raccomanda vivamente un'assicurazione di viaggio."
   },
   "passport": {
    "en": "Passport valid for the stay (6 months' validity recommended).",
    "ja": "滞在期間中有効な旅券（6か月以上の残存が推奨）。",
    "ko": "체류 기간 동안 유효한 여권(6개월 유효 권장).",
    "zh": "停留期间有效的护照（建议有效期6个月）。",
    "zht": "停留期間有效的護照（建議有效期6個月）。",
    "es": "Pasaporte válido durante la estancia (se recomienda una validez de 6 meses).",
    "fr": "Passeport valable pendant le séjour (une validité de 6 mois est recommandée).",
    "de": "Für den Aufenthalt gültiger Pass (6 Monate Gültigkeit empfohlen).",
    "pt": "Passaporte válido durante a estada (recomenda-se uma validade de 6 meses).",
    "it": "Passaporto valido per il soggiorno (si raccomanda una validità di 6 mesi)."
   },
   "sources": [
    "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html"
   ],
   "visa": {
    "en": "Visa-exempt for tourism, up to 6 months (decided at inspection). An eTA is required to fly in; it is valid for 5 years and linked to your passport. Not needed for land/sea entry.",
    "ja": "観光はビザ不要で最長6か月まで滞在可（入国審査で決まる）。空路で入国する場合は eTA（電子渡航認証）が必須。eTA は5年間有効（旅券に紐づく）。陸路・海路の入国では eTA 不要。",
    "ko": "관광은 비자 면제로 최대 6개월까지(입국 심사에서 결정). 항공 입국에는 eTA가 필요하며 5년간 유효하고 여권에 연결됩니다. 육로·해로 입국에는 필요 없습니다.",
    "zh": "旅游免签，最多6个月（由入境审查决定）。乘飞机入境须持eTA；eTA有效期5年，与护照绑定。陆路/海路入境不需要。",
    "zht": "旅遊免簽，最多6個月（由入境審查決定）。乘飛機入境須持eTA；eTA有效期5年，與護照綁定。陸路/海路入境不需要。",
    "es": "Exento de visado para turismo, hasta 6 meses (se decide en la inspección). Se requiere una eTA para entrar en avión; es válida 5 años y está vinculada a tu pasaporte. No hace falta para entrar por tierra o mar.",
    "fr": "Exempté de visa pour le tourisme, jusqu'à 6 mois (décidé à l'inspection). Une AVE est requise pour arriver en avion ; elle est valable 5 ans et liée à votre passeport. Inutile pour une entrée par terre ou par mer.",
    "de": "Visumfrei für Tourismus, bis zu 6 Monate (wird bei der Kontrolle entschieden). Für die Einreise per Flugzeug ist eine eTA erforderlich; sie ist 5 Jahre gültig und an Ihren Pass gebunden. Für die Einreise auf dem Land- oder Seeweg nicht nötig.",
    "pt": "Isento de visto para turismo, até 6 meses (decidido na inspeção). É necessária uma eTA para entrar de avião; é válida por 5 anos e está ligada ao seu passaporte. Não é necessária para entrada por terra ou mar.",
    "it": "Esente da visto per turismo, fino a 6 mesi (deciso all'ispezione). Per arrivare in aereo è richiesta un'eTA; è valida 5 anni ed è collegata al passaporto. Non serve per l'ingresso via terra o mare."
   }
  },
  "CN": {
   "driving": {
    "en": "Traffic keeps right. China belongs to neither the Geneva nor Vienna convention, so foreign licences and IDPs are not valid; a Chinese licence (including a temporary driving permit) is required.",
    "ja": "右側通行。中国はジュネーブ・ウィーン両条約とも未加盟で、外国の免許証・国際運転免許証では運転できない。運転するには中国の免許（短期の臨時運転許可を含む）が必要。",
    "ko": "우측 통행. 중국은 제네바·빈 어느 협약에도 가입하지 않아 외국 면허증과 국제운전면허증이 유효하지 않습니다. 중국 면허(임시 운전 허가 포함)가 필요합니다.",
    "zh": "靠右行驶。中国既不是日内瓦公约也不是维也纳公约的缔约国，外国驾照和国际驾照无效；需要中国驾照（包括临时驾驶许可）。",
    "zht": "靠右行駛。中國既不是日內瓦公約也不是維也納公約的締約國，外國駕照和國際駕照無效；需要中國駕照（包括臨時駕駛許可）。",
    "es": "Se circula por la derecha. China no pertenece ni a la convención de Ginebra ni a la de Viena, así que las licencias extranjeras y los permisos internacionales no son válidos; se requiere una licencia china (incluido un permiso temporal de conducción).",
    "fr": "On conduit à droite. La Chine n'appartient ni à la convention de Genève ni à celle de Vienne, donc les permis étrangers et les permis internationaux ne sont pas valables ; un permis chinois (y compris un permis de conduire temporaire) est requis.",
    "de": "Rechtsverkehr. China gehört weder der Genfer noch der Wiener Konvention an, daher sind ausländische Führerscheine und internationale Führerscheine nicht gültig; ein chinesischer Führerschein (einschließlich einer vorübergehenden Fahrerlaubnis) ist erforderlich.",
    "pt": "Conduz-se pela direita. A China não pertence nem à convenção de Genebra nem à de Viena, pelo que as cartas estrangeiras e as cartas internacionais não são válidas; é necessária uma carta chinesa (incluindo uma licença temporária de condução).",
    "it": "Si guida a destra. La Cina non appartiene né alla convenzione di Ginevra né a quella di Vienna, quindi le patenti straniere e le patenti internazionali non sono valide; è richiesta una patente cinese (incluso un permesso temporaneo di guida)."
   },
   "entry": {
    "en": "An arrival card is required (online pre-filing is being introduced). Hotels report guests to police; fingerprints are taken on entry.",
    "ja": "入国カードの記入が必要（オンラインで事前入力できる仕組みが始まっている）。宿泊はホテルが公安へ届け出る。指紋採取が入国時にある。",
    "ko": "입국 카드가 필요합니다(온라인 사전 입력이 도입 중). 호텔은 숙박객을 공안에 신고하고, 입국 시 지문을 채취합니다.",
    "zh": "需要填写入境卡（正在推行在线预填）。酒店会向公安报告住客；入境时采集指纹。",
    "zht": "需要填寫入境卡（正在推行在線預填）。酒店會向公安報告住客；入境時採集指紋。",
    "es": "Se requiere una tarjeta de llegada (se está introduciendo la presentación previa en línea). Los hoteles comunican los huéspedes a la policía; se toman huellas dactilares al entrar.",
    "fr": "Une carte d'arrivée est requise (le dépôt préalable en ligne est en cours d'introduction). Les hôtels déclarent leurs clients à la police ; les empreintes digitales sont prises à l'entrée.",
    "de": "Eine Ankunftskarte ist erforderlich (Online-Vorausfüllung wird eingeführt). Hotels melden Gäste bei der Polizei; bei der Einreise werden Fingerabdrücke genommen.",
    "pt": "É necessário um cartão de chegada (está a ser introduzida a apresentação prévia em linha). Os hotéis comunicam os hóspedes à polícia; as impressões digitais são recolhidas à entrada.",
    "it": "È richiesta una carta di arrivo (è in corso di introduzione la compilazione anticipata online). Gli hotel segnalano gli ospiti alla polizia; all'ingresso vengono prese le impronte digitali."
   },
   "insurance": {
    "en": "International hospitals in big cities can be expensive for foreigners. Travel insurance is recommended.",
    "ja": "外国人は都市部の国際病院等では高額になる。海外旅行保険を推奨。",
    "ko": "대도시의 국제 병원은 외국인에게 비쌀 수 있습니다. 여행 보험을 권장합니다.",
    "zh": "大城市的国际医院对外国人可能很贵。建议购买旅行保险。",
    "zht": "大城市的國際醫院對外國人可能很貴。建議購買旅行保險。",
    "es": "Los hospitales internacionales de las grandes ciudades pueden ser caros para extranjeros. Se recomienda un seguro de viaje.",
    "fr": "Les hôpitaux internationaux des grandes villes peuvent être coûteux pour les étrangers. Une assurance voyage est recommandée.",
    "de": "Internationale Krankenhäuser in Großstädten können für Ausländer teuer sein. Eine Reiseversicherung wird empfohlen.",
    "pt": "Os hospitais internacionais das grandes cidades podem ser caros para estrangeiros. Recomenda-se um seguro de viagem.",
    "it": "Gli ospedali internazionali nelle grandi città possono essere costosi per gli stranieri. Si raccomanda un'assicurazione di viaggio."
   },
   "passport": {
    "en": "Passport valid on entry (at least 6 months' validity recommended).",
    "ja": "入国時に有効な旅券（残存6か月以上が推奨される）。",
    "ko": "입국 시 유효한 여권(잔여 유효기간 6개월 이상 권장).",
    "zh": "入境时有效的护照（建议剩余有效期至少6个月）。",
    "zht": "入境時有效的護照（建議剩餘有效期至少6個月）。",
    "es": "Pasaporte válido al entrar (se recomienda una validez de al menos 6 meses).",
    "fr": "Passeport valable à l'entrée (une validité d'au moins 6 mois est recommandée).",
    "de": "Bei der Einreise gültiger Pass (mindestens 6 Monate Gültigkeit empfohlen).",
    "pt": "Passaporte válido à entrada (recomenda-se uma validade de pelo menos 6 meses).",
    "it": "Passaporto valido all'ingresso (si raccomanda una validità di almeno 6 mesi)."
   },
   "sources": [
    "https://www.nia.gov.cn/n741440/n741577/c1829757/content.html",
    "https://www.mfa.gov.cn/"
   ],
   "visa": {
    "en": "Under China's unilateral visa-free policy, Japanese ordinary passport holders may stay up to 30 days for tourism/business without a visa. The policy has been extended to 24:00 Beijing time, 31 Dec 2028 (MFA Consular Department notice). Longer stays, work or study require a visa.",
    "ja": "中国の一方的なビザ免除措置により、日本の一般旅券で30日以内の観光・商用等の滞在はビザ不要。この措置は2028年12月31日24時（北京時間）まで延長された（中国外交部領事司の通知）。30日を超える場合や就労・留学等はビザが必要。",
    "ko": "중국의 일방적 비자 면제 정책에 따라 일본 일반 여권 소지자는 관광·상용으로 30일까지 비자 없이 체류할 수 있습니다. 이 정책은 베이징 시간 2028년 12월 31일 24시까지 연장됐습니다(외교부 영사사 공지). 더 긴 체류, 취업, 유학에는 비자가 필요합니다.",
    "zh": "根据中国的单方面免签政策，持日本普通护照者可免签旅游/商务停留最多30天。该政策已延长至北京时间2028年12月31日24时（外交部领事司通知）。更长停留、工作或学习需要签证。",
    "zht": "根據中國的單方面免簽政策，持日本普通護照者可免簽旅遊/商務停留最多30天。該政策已延長至北京時間2028年12月31日24時（外交部領事司通知）。更長停留、工作或學習需要簽證。",
    "es": "Bajo la política unilateral china de exención de visado, los titulares de pasaporte ordinario japonés pueden permanecer hasta 30 días por turismo o negocios sin visado. La política se ha extendido hasta las 24:00, hora de Pekín, del 31 de diciembre de 2028 (aviso del Departamento Consular del Ministerio de Exteriores). Estancias más largas, trabajo o estudios requieren visado.",
    "fr": "En vertu de la politique unilatérale chinoise d'exemption de visa, les titulaires d'un passeport ordinaire japonais peuvent séjourner jusqu'à 30 jours pour le tourisme ou les affaires sans visa. La politique a été prolongée jusqu'à 24 h, heure de Pékin, le 31 décembre 2028 (avis du département consulaire du ministère des Affaires étrangères). Les séjours plus longs, le travail ou les études exigent un visa.",
    "de": "Nach Chinas einseitiger Visumbefreiungspolitik dürfen Inhaber japanischer Reisepässe bis zu 30 Tage für Tourismus oder Geschäfte ohne Visum bleiben. Die Politik wurde bis 24:00 Uhr Pekinger Zeit am 31. Dezember 2028 verlängert (Mitteilung der Konsularabteilung des Außenministeriums). Längere Aufenthalte, Arbeit oder Studium erfordern ein Visum.",
    "pt": "Ao abrigo da política unilateral chinesa de isenção de visto, os titulares de passaporte comum japonês podem permanecer até 30 dias por turismo ou negócios sem visto. A política foi prolongada até às 24:00, hora de Pequim, de 31 de dezembro de 2028 (aviso do Departamento Consular do Ministério dos Negócios Estrangeiros). Estadas mais longas, trabalho ou estudos requerem visto.",
    "it": "In base alla politica unilaterale cinese di esenzione dal visto, i titolari di passaporto ordinario giapponese possono soggiornare fino a 30 giorni per turismo o affari senza visto. La politica è stata estesa fino alle 24:00, ora di Pechino, del 31 dicembre 2028 (avviso del Dipartimento Consolare del Ministero degli Esteri). Soggiorni più lunghi, lavoro o studio richiedono un visto."
   }
  },
  "DE": {
   "driving": {
    "en": "Traffic keeps right. Your Japanese licence is valid for 6 months with a Geneva IDP or an official German translation. Parts of the Autobahn have no speed limit, with a 130 km/h advisory speed.",
    "ja": "右側通行。日本の免許証は国際運転免許証（ジュネーブ条約）またはドイツ語の公的翻訳と一緒であれば6か月まで有効。アウトバーンの一部は速度無制限だが推奨速度130km/hがある。",
    "ko": "우측 통행. 일본 면허증은 제네바 국제운전면허증 또는 독일어 공식 번역과 함께 6개월간 유효합니다. 아우토반 일부 구간은 속도 제한이 없으며 권장 속도는 130km/h입니다.",
    "zh": "靠右行驶。日本驾照配日内瓦国际驾照或德语官方译本，有效期6个月。高速公路部分路段不限速，建议速度130公里/小时。",
    "zht": "靠右行駛。日本駕照配日內瓦國際駕照或德語官方譯本，有效期6個月。高速公路部分路段不限速，建議速度130公里/小時。",
    "es": "Se circula por la derecha. Tu licencia japonesa es válida 6 meses con un permiso internacional de Ginebra o una traducción oficial al alemán. Partes de la Autobahn no tienen límite de velocidad, con una velocidad recomendada de 130 km/h.",
    "fr": "On conduit à droite. Votre permis japonais est valable 6 mois avec un permis international de Genève ou une traduction officielle en allemand. Certaines parties de l'Autobahn n'ont pas de limite de vitesse, avec une vitesse conseillée de 130 km/h.",
    "de": "Rechtsverkehr. Ihr japanischer Führerschein ist 6 Monate mit einem Genfer internationalen Führerschein oder einer amtlichen deutschen Übersetzung gültig. Teile der Autobahn haben kein Tempolimit, mit einer Richtgeschwindigkeit von 130 km/h.",
    "pt": "Conduz-se pela direita. A sua carta japonesa é válida por 6 meses com uma carta internacional de Genebra ou uma tradução oficial para alemão. Partes da Autobahn não têm limite de velocidade, com uma velocidade recomendada de 130 km/h.",
    "it": "Si guida a destra. La tua patente giapponese è valida 6 mesi con una patente internazionale di Ginevra o una traduzione ufficiale in tedesco. Parti dell'Autobahn non hanno limite di velocità, con una velocità consigliata di 130 km/h."
   },
   "entry": {
    "en": "The Entry/Exit System (EES) began phased rollout in October 2025; biometric registration may occur on entry.",
    "ja": "2025年10月から出入国システム（EES）の段階運用が始まり、入国時に生体情報の登録がある場合がある。",
    "ko": "출입국 시스템(EES)이 2025년 10월부터 단계적으로 시작됐습니다. 입국 시 생체 정보 등록이 있을 수 있습니다.",
    "zh": "出入境系统（EES）已于2025年10月起分阶段推行；入境时可能登记生物信息。",
    "zht": "出入境系統（EES）已於2025年10月起分階段推行；入境時可能登記生物信息。",
    "es": "El Sistema de Entradas y Salidas (EES) comenzó su despliegue por fases en octubre de 2025; puede haber registro biométrico al entrar.",
    "fr": "Le système d'entrées et de sorties (EES) a commencé son déploiement par phases en octobre 2025 ; un enregistrement biométrique peut avoir lieu à l'entrée.",
    "de": "Das Einreise-/Ausreisesystem (EES) begann im Oktober 2025 mit der schrittweisen Einführung; bei der Einreise kann eine biometrische Registrierung erfolgen.",
    "pt": "O Sistema de Entradas e Saídas (EES) começou a sua implementação faseada em outubro de 2025; pode ocorrer registo biométrico à entrada.",
    "it": "Il Sistema di Ingressi/Uscite (EES) ha iniziato il suo dispiegamento graduale nell'ottobre 2025; all'ingresso può avvenire una registrazione biometrica."
   },
   "insurance": {
    "en": "Medical care can be expensive. Travel insurance is recommended.",
    "ja": "医療費は高額になりうる。海外旅行保険の加入を推奨。",
    "ko": "의료비가 비쌀 수 있습니다. 여행 보험을 권장합니다.",
    "zh": "医疗可能很贵。建议购买旅行保险。",
    "zht": "醫療可能很貴。建議購買旅行保險。",
    "es": "La atención médica puede ser cara. Se recomienda un seguro de viaje.",
    "fr": "Les soins médicaux peuvent être coûteux. Une assurance voyage est recommandée.",
    "de": "Medizinische Versorgung kann teuer sein. Eine Reiseversicherung wird empfohlen.",
    "pt": "Os cuidados médicos podem ser caros. Recomenda-se um seguro de viagem.",
    "it": "L'assistenza medica può essere costosa. Si raccomanda un'assicurazione di viaggio."
   },
   "passport": {
    "en": "Passport issued within the last 10 years and valid at least 3 months beyond your planned departure from the Schengen area.",
    "ja": "シェンゲン域を出る予定日から3か月以上の残存有効期間があり、発行から10年以内の旅券。",
    "ko": "최근 10년 이내에 발급되고 솅겐 지역 출국 예정일 이후 최소 3개월 유효한 여권.",
    "zh": "近10年内签发、且在计划离开申根区后仍至少有效3个月的护照。",
    "zht": "近10年內簽發、且在計劃離開申根區後仍至少有效3個月的護照。",
    "es": "Pasaporte expedido en los últimos 10 años y válido al menos 3 meses más allá de tu salida prevista del espacio Schengen.",
    "fr": "Passeport délivré au cours des 10 dernières années et valable au moins 3 mois au-delà de votre départ prévu de l'espace Schengen.",
    "de": "Pass, der innerhalb der letzten 10 Jahre ausgestellt wurde und mindestens 3 Monate über Ihre geplante Ausreise aus dem Schengen-Raum hinaus gültig ist.",
    "pt": "Passaporte emitido nos últimos 10 anos e válido pelo menos 3 meses para além da sua partida planeada do espaço Schengen.",
    "it": "Passaporto rilasciato negli ultimi 10 anni e valido almeno 3 mesi oltre la partenza prevista dall'area Schengen."
   },
   "sources": [
    "https://www.auswaertiges-amt.de/en/visa-service",
    "https://travel-europe.europa.eu/etias_en"
   ],
   "visa": {
    "en": "Under Schengen rules, visa-free stays of up to 90 days in any 180-day period. ETIAS has not started yet (expected in late 2026).",
    "ja": "シェンゲン協定により、180日間のうち最長90日までビザなしで滞在可。ETIAS はまだ開始されていない（2026年後半の開始見込みとされる）。",
    "ko": "솅겐 규칙에 따라 180일 기간 중 최대 90일까지 비자 없이 체류할 수 있습니다. ETIAS는 아직 시작되지 않았습니다(2026년 말 예상).",
    "zh": "按申根规则，在任意180天内可免签停留最多90天。ETIAS尚未开始（预计2026年末）。",
    "zht": "按申根規則，在任意180天內可免簽停留最多90天。ETIAS尚未開始（預計2026年末）。",
    "es": "Bajo las reglas Schengen, estancias sin visado de hasta 90 días en cualquier periodo de 180 días. ETIAS aún no ha empezado (previsto para finales de 2026).",
    "fr": "Selon les règles Schengen, séjours sans visa jusqu'à 90 jours sur toute période de 180 jours. ETIAS n'a pas encore commencé (prévu fin 2026).",
    "de": "Nach den Schengen-Regeln visumfreie Aufenthalte bis zu 90 Tagen in jedem Zeitraum von 180 Tagen. ETIAS hat noch nicht begonnen (für Ende 2026 erwartet).",
    "pt": "Ao abrigo das regras de Schengen, estadas sem visto até 90 dias em qualquer período de 180 dias. O ETIAS ainda não começou (previsto para o final de 2026).",
    "it": "Secondo le regole Schengen, soggiorni senza visto fino a 90 giorni in qualsiasi periodo di 180 giorni. L'ETIAS non è ancora iniziato (previsto per la fine del 2026)."
   }
  },
  "ES": {
   "driving": {
    "en": "Traffic keeps right. Spain is a Geneva-convention party; short-term driving is allowed with an IDP plus your Japanese licence.",
    "ja": "右側通行。スペインはジュネーブ条約の締約国で、国際運転免許証と日本の免許証で短期運転が可。",
    "ko": "우측 통행. 스페인은 제네바 협약 가입국입니다. 국제운전면허증과 일본 면허증으로 단기 운전이 가능합니다.",
    "zh": "靠右行驶。西班牙是日内瓦公约缔约国；持国际驾照加日本驾照可短期驾驶。",
    "zht": "靠右行駛。西班牙是日內瓦公約締約國；持國際駕照加日本駕照可短期駕駛。",
    "es": "Se circula por la derecha. España es parte de la convención de Ginebra; se permite conducir a corto plazo con un permiso internacional más tu licencia japonesa.",
    "fr": "On conduit à droite. L'Espagne est partie à la convention de Genève ; la conduite de courte durée est permise avec un permis international plus votre permis japonais.",
    "de": "Rechtsverkehr. Spanien ist Vertragspartei der Genfer Konvention; kurzfristiges Fahren ist mit einem internationalen Führerschein plus Ihrem japanischen Führerschein erlaubt.",
    "pt": "Conduz-se pela direita. A Espanha é parte da convenção de Genebra; a condução a curto prazo é permitida com uma carta internacional mais a sua carta japonesa.",
    "it": "Si guida a destra. La Spagna è parte della convenzione di Ginevra; la guida a breve termine è permessa con una patente internazionale più la tua patente giapponese."
   },
   "entry": {
    "en": "The Entry/Exit System (EES) began phased rollout in October 2025; biometric registration may occur on entry.",
    "ja": "2025年10月から出入国システム（EES）の段階運用が始まり、入国時に生体情報の登録がある場合がある。",
    "ko": "출입국 시스템(EES)이 2025년 10월부터 단계적으로 시작됐습니다. 입국 시 생체 정보 등록이 있을 수 있습니다.",
    "zh": "出入境系统（EES）已于2025年10月起分阶段推行；入境时可能登记生物信息。",
    "zht": "出入境系統（EES）已於2025年10月起分階段推行；入境時可能登記生物信息。",
    "es": "El Sistema de Entradas y Salidas (EES) comenzó su despliegue por fases en octubre de 2025; puede haber registro biométrico al entrar.",
    "fr": "Le système d'entrées et de sorties (EES) a commencé son déploiement par phases en octobre 2025 ; un enregistrement biométrique peut avoir lieu à l'entrée.",
    "de": "Das Einreise-/Ausreisesystem (EES) begann im Oktober 2025 mit der schrittweisen Einführung; bei der Einreise kann eine biometrische Registrierung erfolgen.",
    "pt": "O Sistema de Entradas e Saídas (EES) começou a sua implementação faseada em outubro de 2025; pode ocorrer registo biométrico à entrada.",
    "it": "Il Sistema di Ingressi/Uscite (EES) ha iniziato il suo dispiegamento graduale nell'ottobre 2025; all'ingresso può avvenire una registrazione biometrica."
   },
   "insurance": {
    "en": "Medical care can be expensive. Travel insurance is recommended.",
    "ja": "医療費は高額になりうる。海外旅行保険の加入を推奨。",
    "ko": "의료비가 비쌀 수 있습니다. 여행 보험을 권장합니다.",
    "zh": "医疗可能很贵。建议购买旅行保险。",
    "zht": "醫療可能很貴。建議購買旅行保險。",
    "es": "La atención médica puede ser cara. Se recomienda un seguro de viaje.",
    "fr": "Les soins médicaux peuvent être coûteux. Une assurance voyage est recommandée.",
    "de": "Medizinische Versorgung kann teuer sein. Eine Reiseversicherung wird empfohlen.",
    "pt": "Os cuidados médicos podem ser caros. Recomenda-se um seguro de viagem.",
    "it": "L'assistenza medica può essere costosa. Si raccomanda un'assicurazione di viaggio."
   },
   "passport": {
    "en": "Passport issued within the last 10 years and valid at least 3 months beyond your planned departure from the Schengen area.",
    "ja": "シェンゲン域を出る予定日から3か月以上の残存有効期間があり、発行から10年以内の旅券。",
    "ko": "최근 10년 이내에 발급되고 솅겐 지역 출국 예정일 이후 최소 3개월 유효한 여권.",
    "zh": "近10年内签发、且在计划离开申根区后仍至少有效3个月的护照。",
    "zht": "近10年內簽發、且在計劃離開申根區後仍至少有效3個月的護照。",
    "es": "Pasaporte expedido en los últimos 10 años y válido al menos 3 meses más allá de tu salida prevista del espacio Schengen.",
    "fr": "Passeport délivré au cours des 10 dernières années et valable au moins 3 mois au-delà de votre départ prévu de l'espace Schengen.",
    "de": "Pass, der innerhalb der letzten 10 Jahre ausgestellt wurde und mindestens 3 Monate über Ihre geplante Ausreise aus dem Schengen-Raum hinaus gültig ist.",
    "pt": "Passaporte emitido nos últimos 10 anos e válido pelo menos 3 meses para além da sua partida planeada do espaço Schengen.",
    "it": "Passaporto rilasciato negli ultimi 10 anni e valido almeno 3 mesi oltre la partenza prevista dall'area Schengen."
   },
   "sources": [
    "https://www.exteriores.gob.es/en/ServiciosAlCiudadano/Paginas/visados.aspx",
    "https://travel-europe.europa.eu/etias_en"
   ],
   "visa": {
    "en": "Under Schengen rules, visa-free stays of up to 90 days in any 180-day period. ETIAS has not started yet (expected in late 2026).",
    "ja": "シェンゲン協定により、180日間のうち最長90日までビザなしで滞在可。ETIAS はまだ開始されていない（2026年後半の開始見込みとされる）。",
    "ko": "솅겐 규칙에 따라 180일 기간 중 최대 90일까지 비자 없이 체류할 수 있습니다. ETIAS는 아직 시작되지 않았습니다(2026년 말 예상).",
    "zh": "按申根规则，在任意180天内可免签停留最多90天。ETIAS尚未开始（预计2026年末）。",
    "zht": "按申根規則，在任意180天內可免簽停留最多90天。ETIAS尚未開始（預計2026年末）。",
    "es": "Bajo las reglas Schengen, estancias sin visado de hasta 90 días en cualquier periodo de 180 días. ETIAS aún no ha empezado (previsto para finales de 2026).",
    "fr": "Selon les règles Schengen, séjours sans visa jusqu'à 90 jours sur toute période de 180 jours. ETIAS n'a pas encore commencé (prévu fin 2026).",
    "de": "Nach den Schengen-Regeln visumfreie Aufenthalte bis zu 90 Tagen in jedem Zeitraum von 180 Tagen. ETIAS hat noch nicht begonnen (für Ende 2026 erwartet).",
    "pt": "Ao abrigo das regras de Schengen, estadas sem visto até 90 dias em qualquer período de 180 dias. O ETIAS ainda não começou (previsto para o final de 2026).",
    "it": "Secondo le regole Schengen, soggiorni senza visto fino a 90 giorni in qualsiasi periodo di 180 giorni. L'ETIAS non è ancora iniziato (previsto per la fine del 2026)."
   }
  },
  "FR": {
   "driving": {
    "en": "Traffic keeps right. Short-term driving is allowed with your Japanese licence plus a Geneva IDP or an official translation.",
    "ja": "右側通行。日本の免許証に国際運転免許証（ジュネーブ条約）または公的翻訳を添えれば短期運転が可。",
    "ko": "우측 통행. 일본 면허증과 제네바 국제운전면허증 또는 공식 번역으로 단기 운전이 가능합니다.",
    "zh": "靠右行驶。持日本驾照加日内瓦国际驾照或官方译本可短期驾驶。",
    "zht": "靠右行駛。持日本駕照加日內瓦國際駕照或官方譯本可短期駕駛。",
    "es": "Se circula por la derecha. Se permite conducir a corto plazo con tu licencia japonesa más un permiso internacional de Ginebra o una traducción oficial.",
    "fr": "On conduit à droite. La conduite de courte durée est permise avec votre permis japonais plus un permis international de Genève ou une traduction officielle.",
    "de": "Rechtsverkehr. Kurzfristiges Fahren ist mit Ihrem japanischen Führerschein plus einem Genfer internationalen Führerschein oder einer amtlichen Übersetzung erlaubt.",
    "pt": "Conduz-se pela direita. A condução a curto prazo é permitida com a sua carta japonesa mais uma carta internacional de Genebra ou uma tradução oficial.",
    "it": "Si guida a destra. La guida a breve termine è permessa con la tua patente giapponese più una patente internazionale di Ginevra o una traduzione ufficiale."
   },
   "entry": {
    "en": "The Entry/Exit System (EES) began phased rollout in October 2025; your photo and fingerprints may be registered on entry. Proof of accommodation or a return ticket may be requested.",
    "ja": "2025年10月から出入国システム（EES）の段階運用が始まり、入国時に顔写真・指紋の登録がある場合がある。滞在先の証明や帰りの航空券を求められることがある。",
    "ko": "출입국 시스템(EES)이 2025년 10월부터 단계적으로 시작됐습니다. 입국 시 사진과 지문이 등록될 수 있습니다. 숙박 증명이나 귀국 항공권을 요구받을 수 있습니다.",
    "zh": "出入境系统（EES）已于2025年10月起分阶段推行；入境时可能登记照片和指纹。可能要求出示住宿证明或返程机票。",
    "zht": "出入境系統（EES）已於2025年10月起分階段推行；入境時可能登記照片和指紋。可能要求出示住宿證明或返程機票。",
    "es": "El Sistema de Entradas y Salidas (EES) comenzó su despliegue por fases en octubre de 2025; tu foto y tus huellas pueden registrarse al entrar. Puede pedirse prueba de alojamiento o un billete de vuelta.",
    "fr": "Le système d'entrées et de sorties (EES) a commencé son déploiement par phases en octobre 2025 ; votre photo et vos empreintes peuvent être enregistrées à l'entrée. Une preuve d'hébergement ou un billet de retour peuvent être demandés.",
    "de": "Das Einreise-/Ausreisesystem (EES) begann im Oktober 2025 mit der schrittweisen Einführung; Ihr Foto und Ihre Fingerabdrücke können bei der Einreise registriert werden. Ein Unterkunftsnachweis oder ein Rückflugticket kann verlangt werden.",
    "pt": "O Sistema de Entradas e Saídas (EES) começou a sua implementação faseada em outubro de 2025; a sua foto e impressões digitais podem ser registadas à entrada. Pode ser pedida prova de alojamento ou um bilhete de regresso.",
    "it": "Il Sistema di Ingressi/Uscite (EES) ha iniziato il suo dispiegamento graduale nell'ottobre 2025; la tua foto e le tue impronte possono essere registrate all'ingresso. Può essere richiesta una prova di alloggio o un biglietto di ritorno."
   },
   "insurance": {
    "en": "Medical care can be expensive. Travel insurance is recommended (as across Schengen).",
    "ja": "医療費は高額になりうる。海外旅行保険の加入を推奨（シェンゲン各国共通）。",
    "ko": "의료비가 비쌀 수 있습니다. 여행 보험을 권장합니다(솅겐 전역과 마찬가지).",
    "zh": "医疗可能很贵。建议购买旅行保险（申根全境皆然）。",
    "zht": "醫療可能很貴。建議購買旅行保險（申根全境皆然）。",
    "es": "La atención médica puede ser cara. Se recomienda un seguro de viaje (como en todo Schengen).",
    "fr": "Les soins médicaux peuvent être coûteux. Une assurance voyage est recommandée (comme dans tout l'espace Schengen).",
    "de": "Medizinische Versorgung kann teuer sein. Eine Reiseversicherung wird empfohlen (wie in ganz Schengen).",
    "pt": "Os cuidados médicos podem ser caros. Recomenda-se um seguro de viagem (como em todo o espaço Schengen).",
    "it": "L'assistenza medica può essere costosa. Si raccomanda un'assicurazione di viaggio (come in tutto lo spazio Schengen)."
   },
   "passport": {
    "en": "Passport issued within the last 10 years and valid at least 3 months beyond your planned departure from the Schengen area.",
    "ja": "シェンゲン域を出る予定日から3か月以上の残存有効期間があり、発行から10年以内の旅券。",
    "ko": "최근 10년 이내에 발급되고 솅겐 지역 출국 예정일 이후 최소 3개월 유효한 여권.",
    "zh": "近10年内签发、且在计划离开申根区后仍至少有效3个月的护照。",
    "zht": "近10年內簽發、且在計劃離開申根區後仍至少有效3個月的護照。",
    "es": "Pasaporte expedido en los últimos 10 años y válido al menos 3 meses más allá de tu salida prevista del espacio Schengen.",
    "fr": "Passeport délivré au cours des 10 dernières années et valable au moins 3 mois au-delà de votre départ prévu de l'espace Schengen.",
    "de": "Pass, der innerhalb der letzten 10 Jahre ausgestellt wurde und mindestens 3 Monate über Ihre geplante Ausreise aus dem Schengen-Raum hinaus gültig ist.",
    "pt": "Passaporte emitido nos últimos 10 anos e válido pelo menos 3 meses para além da sua partida planeada do espaço Schengen.",
    "it": "Passaporto rilasciato negli ultimi 10 anni e valido almeno 3 mesi oltre la partenza prevista dall'area Schengen."
   },
   "sources": [
    "https://www.diplomatie.gouv.fr/en/coming-to-france/",
    "https://travel-europe.europa.eu/etias_en"
   ],
   "visa": {
    "en": "Under Schengen rules, visa-free stays of up to 90 days in any 180-day period. ETIAS has not started yet (expected in late 2026).",
    "ja": "シェンゲン協定により、180日間のうち最長90日までビザなしで滞在可。ETIAS（欧州渡航情報・認証制度）はまだ開始されていない（2026年後半の開始見込みとされる）。",
    "ko": "솅겐 규칙에 따라 180일 기간 중 최대 90일까지 비자 없이 체류할 수 있습니다. ETIAS는 아직 시작되지 않았습니다(2026년 말 예상).",
    "zh": "按申根规则，在任意180天内可免签停留最多90天。ETIAS尚未开始（预计2026年末）。",
    "zht": "按申根規則，在任意180天內可免簽停留最多90天。ETIAS尚未開始（預計2026年末）。",
    "es": "Bajo las reglas Schengen, estancias sin visado de hasta 90 días en cualquier periodo de 180 días. ETIAS aún no ha empezado (previsto para finales de 2026).",
    "fr": "Selon les règles Schengen, séjours sans visa jusqu'à 90 jours sur toute période de 180 jours. ETIAS n'a pas encore commencé (prévu fin 2026).",
    "de": "Nach den Schengen-Regeln visumfreie Aufenthalte bis zu 90 Tagen in jedem Zeitraum von 180 Tagen. ETIAS hat noch nicht begonnen (für Ende 2026 erwartet).",
    "pt": "Ao abrigo das regras de Schengen, estadas sem visto até 90 dias em qualquer período de 180 dias. O ETIAS ainda não começou (previsto para o final de 2026).",
    "it": "Secondo le regole Schengen, soggiorni senza visto fino a 90 giorni in qualsiasi periodo di 180 giorni. L'ETIAS non è ancora iniziato (previsto per la fine del 2026)."
   }
  },
  "GB": {
   "driving": {
    "en": "Traffic keeps left, as in Japan. You may drive for up to 12 months from entry on your Japanese licence (an IDP smooths checks).",
    "ja": "左側通行（日本と同じ側）。日本の免許証で入国から12か月まで運転できる（国際運転免許証があると確認が円滑）。"
   },
   "entry": {
    "en": "Apply for the ETA via the official UK ETA app or GOV.UK. You may be asked about onward travel and accommodation at the border.",
    "ja": "ETA は英国政府公式アプリまたは GOV.UK から申請する。入国審査で帰りの予定や宿泊先を聞かれることがある。"
   },
   "insurance": {
    "en": "NHS emergency care is available, but some treatment is chargeable for visitors. Travel insurance is recommended.",
    "ja": "NHS の緊急治療は受けられるが、外国人には請求される治療もある。海外旅行保険を推奨。"
   },
   "passport": {
    "en": "Passport valid for the duration of the stay.",
    "ja": "滞在期間中有効な旅券。"
   },
   "sources": [
    "https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta"
   ],
   "visa": {
    "en": "Visa-free tourism for up to 6 months. Since 8 Jan 2025, visa-exempt nationals including Japanese citizens must hold an ETA before travel; it is valid for 2 years. Some routes (e.g. via Ireland) differ — check officially.",
    "ja": "観光はビザ不要で最長6か月まで滞在可。2025年1月8日から、日本を含むビザ免除国籍者は ETA（電子渡航認証）の事前取得が必須になった。ETA は2年間有効。アイルランド経由など対象外の経路もあるため公式確認を。"
   }
  },
  "IT": {
   "driving": {
    "en": "Traffic keeps right. Short-term driving is allowed with a Geneva IDP plus your Japanese licence. Watch for ZTL limited-traffic zones in city centres — entering by mistake means a fine.",
    "ja": "右側通行。国際運転免許証（ジュネーブ条約）と日本の免許証で短期運転が可。市街地の ZTL（交通制限区域）に誤って入ると罰金になるため標識に注意。",
    "ko": "우측 통행. 제네바 국제운전면허증과 일본 면허증으로 단기 운전이 가능합니다. 도심의 ZTL 교통 제한 구역에 주의하세요. 실수로 진입하면 벌금이 부과됩니다.",
    "zh": "靠右行驶。持日内瓦国际驾照加日本驾照可短期驾驶。注意市中心的ZTL限行区——误入即罚款。",
    "zht": "靠右行駛。持日內瓦國際駕照加日本駕照可短期駕駛。注意市中心的ZTL限行區——誤入即罰款。",
    "es": "Se circula por la derecha. Se permite conducir a corto plazo con un permiso internacional de Ginebra más tu licencia japonesa. Atención a las zonas de tráfico limitado ZTL en los centros urbanos: entrar por error significa una multa.",
    "fr": "On conduit à droite. La conduite de courte durée est permise avec un permis international de Genève plus votre permis japonais. Attention aux zones à trafic limité ZTL dans les centres-villes — y entrer par erreur signifie une amende.",
    "de": "Rechtsverkehr. Kurzfristiges Fahren ist mit einem Genfer internationalen Führerschein plus Ihrem japanischen Führerschein erlaubt. Achten Sie auf ZTL-Verkehrsbeschränkungszonen in Stadtzentren — versehentliches Einfahren bedeutet eine Geldstrafe.",
    "pt": "Conduz-se pela direita. A condução a curto prazo é permitida com uma carta internacional de Genebra mais a sua carta japonesa. Atenção às zonas de tráfego limitado ZTL nos centros urbanos — entrar por engano significa uma multa.",
    "it": "Si guida a destra. La guida a breve termine è permessa con una patente internazionale di Ginevra più la tua patente giapponese. Attenzione alle zone a traffico limitato ZTL nei centri urbani — entrarci per errore significa una multa."
   },
   "entry": {
    "en": "The Entry/Exit System (EES) began phased rollout in October 2025; biometric registration may occur on entry. Accommodation providers must register guests with the authorities.",
    "ja": "2025年10月から出入国システム（EES）の段階運用が始まり、入国時に生体情報の登録がある場合がある。宿泊施設は宿泊客を当局へ届け出る義務がある。",
    "ko": "출입국 시스템(EES)이 2025년 10월부터 단계적으로 시작됐습니다. 입국 시 생체 정보 등록이 있을 수 있습니다. 숙박 제공자는 숙박객을 당국에 등록해야 합니다.",
    "zh": "出入境系统（EES）已于2025年10月起分阶段推行；入境时可能登记生物信息。住宿提供者必须向当局登记住客。",
    "zht": "出入境系統（EES）已於2025年10月起分階段推行；入境時可能登記生物信息。住宿提供者必須向當局登記住客。",
    "es": "El Sistema de Entradas y Salidas (EES) comenzó su despliegue por fases en octubre de 2025; puede haber registro biométrico al entrar. Los proveedores de alojamiento deben registrar a los huéspedes ante las autoridades.",
    "fr": "Le système d'entrées et de sorties (EES) a commencé son déploiement par phases en octobre 2025 ; un enregistrement biométrique peut avoir lieu à l'entrée. Les hébergeurs doivent enregistrer leurs clients auprès des autorités.",
    "de": "Das Einreise-/Ausreisesystem (EES) begann im Oktober 2025 mit der schrittweisen Einführung; bei der Einreise kann eine biometrische Registrierung erfolgen. Unterkunftsanbieter müssen Gäste bei den Behörden registrieren.",
    "pt": "O Sistema de Entradas e Saídas (EES) começou a sua implementação faseada em outubro de 2025; pode ocorrer registo biométrico à entrada. Os fornecedores de alojamento devem registar os hóspedes junto das autoridades.",
    "it": "Il Sistema di Ingressi/Uscite (EES) ha iniziato il suo dispiegamento graduale nell'ottobre 2025; all'ingresso può avvenire una registrazione biometrica. I fornitori di alloggio devono registrare gli ospiti presso le autorità."
   },
   "insurance": {
    "en": "Medical care can be expensive. Travel insurance is recommended.",
    "ja": "医療費は高額になりうる。海外旅行保険の加入を推奨。",
    "ko": "의료비가 비쌀 수 있습니다. 여행 보험을 권장합니다.",
    "zh": "医疗可能很贵。建议购买旅行保险。",
    "zht": "醫療可能很貴。建議購買旅行保險。",
    "es": "La atención médica puede ser cara. Se recomienda un seguro de viaje.",
    "fr": "Les soins médicaux peuvent être coûteux. Une assurance voyage est recommandée.",
    "de": "Medizinische Versorgung kann teuer sein. Eine Reiseversicherung wird empfohlen.",
    "pt": "Os cuidados médicos podem ser caros. Recomenda-se um seguro de viagem.",
    "it": "L'assistenza medica può essere costosa. Si raccomanda un'assicurazione di viaggio."
   },
   "passport": {
    "en": "Passport issued within the last 10 years and valid at least 3 months beyond your planned departure from the Schengen area.",
    "ja": "シェンゲン域を出る予定日から3か月以上の残存有効期間があり、発行から10年以内の旅券。",
    "ko": "최근 10년 이내에 발급되고 솅겐 지역 출국 예정일 이후 최소 3개월 유효한 여권.",
    "zh": "近10年内签发、且在计划离开申根区后仍至少有效3个月的护照。",
    "zht": "近10年內簽發、且在計劃離開申根區後仍至少有效3個月的護照。",
    "es": "Pasaporte expedido en los últimos 10 años y válido al menos 3 meses más allá de tu salida prevista del espacio Schengen.",
    "fr": "Passeport délivré au cours des 10 dernières années et valable au moins 3 mois au-delà de votre départ prévu de l'espace Schengen.",
    "de": "Pass, der innerhalb der letzten 10 Jahre ausgestellt wurde und mindestens 3 Monate über Ihre geplante Ausreise aus dem Schengen-Raum hinaus gültig ist.",
    "pt": "Passaporte emitido nos últimos 10 anos e válido pelo menos 3 meses para além da sua partida planeada do espaço Schengen.",
    "it": "Passaporto rilasciato negli ultimi 10 anni e valido almeno 3 mesi oltre la partenza prevista dall'area Schengen."
   },
   "sources": [
    "https://www.esteri.it/en/servizi-consolari-e-visti/",
    "https://travel-europe.europa.eu/etias_en"
   ],
   "visa": {
    "en": "Under Schengen rules, visa-free stays of up to 90 days in any 180-day period. ETIAS has not started yet (expected in late 2026).",
    "ja": "シェンゲン協定により、180日間のうち最長90日までビザなしで滞在可。ETIAS はまだ開始されていない（2026年後半の開始見込みとされる）。",
    "ko": "솅겐 규칙에 따라 180일 기간 중 최대 90일까지 비자 없이 체류할 수 있습니다. ETIAS는 아직 시작되지 않았습니다(2026년 말 예상).",
    "zh": "按申根规则，在任意180天内可免签停留最多90天。ETIAS尚未开始（预计2026年末）。",
    "zht": "按申根規則，在任意180天內可免簽停留最多90天。ETIAS尚未開始（預計2026年末）。",
    "es": "Bajo las reglas Schengen, estancias sin visado de hasta 90 días en cualquier periodo de 180 días. ETIAS aún no ha empezado (previsto para finales de 2026).",
    "fr": "Selon les règles Schengen, séjours sans visa jusqu'à 90 jours sur toute période de 180 jours. ETIAS n'a pas encore commencé (prévu fin 2026).",
    "de": "Nach den Schengen-Regeln visumfreie Aufenthalte bis zu 90 Tagen in jedem Zeitraum von 180 Tagen. ETIAS hat noch nicht begonnen (für Ende 2026 erwartet).",
    "pt": "Ao abrigo das regras de Schengen, estadas sem visto até 90 dias em qualquer período de 180 dias. O ETIAS ainda não começou (previsto para o final de 2026).",
    "it": "Secondo le regole Schengen, soggiorni senza visto fino a 90 giorni in qualsiasi periodo di 180 giorni. L'ETIAS non è ancora iniziato (previsto per la fine del 2026)."
   }
  },
  "JP": {
   "driving": {
    "en": "Traffic keeps left. Your Japanese licence is valid as-is.",
    "ja": "左側通行。日本の運転免許証でそのまま運転できる。",
    "ko": "좌측 통행. 일본 면허증이 그대로 유효합니다.",
    "zh": "靠左行驶。日本驾照直接有效。",
    "zht": "靠左行駛。日本駕照直接有效。",
    "es": "Se circula por la izquierda. Tu licencia japonesa es válida tal cual.",
    "fr": "On conduit à gauche. Votre permis japonais est valable tel quel.",
    "de": "Linksverkehr. Ihr japanischer Führerschein ist unverändert gültig.",
    "pt": "Conduz-se pela esquerda. A sua carta japonesa é válida tal como está.",
    "it": "Si guida a sinistra. La tua patente giapponese è valida così com'è."
   },
   "entry": {
    "en": "On return, a customs declaration is needed if you carry dutiable items; Visit Japan Web allows pre-registration.",
    "ja": "帰国時は税関申告（携帯品・別送品申告書）が対象品目がある場合に必要。Visit Japan Web で事前登録できる。",
    "ko": "귀국 시 과세 대상 물품을 소지하면 세관 신고가 필요합니다. Visit Japan Web으로 사전 등록할 수 있습니다.",
    "zh": "回国时若携带应税物品需要海关申报；可用Visit Japan Web预先登记。",
    "zht": "回國時若攜帶應稅物品需要海關申報；可用Visit Japan Web預先登記。",
    "es": "Al regresar, se necesita una declaración de aduanas si llevas artículos sujetos a impuestos; Visit Japan Web permite el registro previo.",
    "fr": "Au retour, une déclaration en douane est nécessaire si vous transportez des articles passibles de droits ; Visit Japan Web permet l'enregistrement préalable.",
    "de": "Bei der Rückkehr ist eine Zollerklärung nötig, wenn Sie zollpflichtige Gegenstände mitführen; Visit Japan Web erlaubt die Vorregistrierung.",
    "pt": "No regresso, é necessária uma declaração aduaneira se transportar artigos sujeitos a direitos; o Visit Japan Web permite o registo prévio.",
    "it": "Al ritorno, è necessaria una dichiarazione doganale se trasporti articoli soggetti a dazi; Visit Japan Web permette la registrazione anticipata."
   },
   "insurance": {
    "en": "Domestic public health insurance applies. When meeting family coming from abroad, check the other country's section.",
    "ja": "国内の公的医療保険が使える。海外に出る家族を迎える場合などは相手国の欄を見る。",
    "ko": "국내 공적 건강보험이 적용됩니다. 해외에서 오는 가족과 만날 때는 상대국 항목을 확인하세요.",
    "zh": "适用国内公共医疗保险。与从海外来的家人会面时，请查看对方国家的栏目。",
    "zht": "適用國內公共醫療保險。與從海外來的家人會面時，請查看對方國家的欄目。",
    "es": "Se aplica el seguro sanitario público nacional. Cuando te reúnas con familia que viene del extranjero, consulta la sección del otro país.",
    "fr": "L'assurance maladie publique nationale s'applique. Lorsque vous retrouvez de la famille venant de l'étranger, consultez la section de l'autre pays.",
    "de": "Die inländische öffentliche Krankenversicherung gilt. Wenn Sie Familie treffen, die aus dem Ausland kommt, prüfen Sie den Abschnitt des anderen Landes.",
    "pt": "Aplica-se o seguro de saúde público nacional. Quando se encontrar com família vinda do estrangeiro, consulte a secção do outro país.",
    "it": "Si applica l'assicurazione sanitaria pubblica nazionale. Quando incontri familiari provenienti dall'estero, consulta la sezione dell'altro Paese."
   },
   "passport": {
    "en": "Passport valid until your return. Keep a note of its number and issue date in case of loss.",
    "ja": "滞在中（帰国まで）有効な旅券。紛失に備えて番号と発行日を控えておく。",
    "ko": "귀국까지 유효한 여권. 분실에 대비해 번호와 발급일을 메모해 두세요.",
    "zh": "有效期至回国之日的护照。请记下护照号码和签发日期，以防遗失。",
    "zht": "有效期至回國之日的護照。請記下護照號碼和簽發日期，以防遺失。",
    "es": "Pasaporte válido hasta tu regreso. Anota su número y su fecha de expedición por si lo pierdes.",
    "fr": "Passeport valable jusqu'à votre retour. Notez son numéro et sa date de délivrance en cas de perte.",
    "de": "Pass, der bis zu Ihrer Rückkehr gültig ist. Notieren Sie seine Nummer und sein Ausstellungsdatum für den Verlustfall.",
    "pt": "Passaporte válido até ao seu regresso. Anote o seu número e a data de emissão para o caso de perda.",
    "it": "Passaporto valido fino al tuo ritorno. Annotane il numero e la data di rilascio in caso di smarrimento."
   },
   "sources": [
    "https://www.mofa.go.jp/mofaj/"
   ],
   "visa": {
    "en": "Your home country — no visa needed; re-entry with your passport only.",
    "ja": "自国のためビザは不要。再入国も旅券のみで可。",
    "ko": "본국 — 비자는 필요 없습니다. 여권만으로 재입국할 수 있습니다.",
    "zh": "本国——无需签证；凭护照即可再入境。",
    "zht": "本國——無需簽證；憑護照即可再入境。",
    "es": "Tu país de origen: no hace falta visado; reentrada solo con tu pasaporte.",
    "fr": "Votre pays d'origine — aucun visa n'est nécessaire ; la réentrée se fait avec votre passeport seul.",
    "de": "Ihr Heimatland — kein Visum nötig; Wiedereinreise nur mit Ihrem Pass.",
    "pt": "O seu país de origem — não é necessário visto; reentrada apenas com o seu passaporte.",
    "it": "Il tuo Paese d'origine — nessun visto necessario; rientro solo con il passaporto."
   }
  },
  "KR": {
   "driving": {
    "en": "Traffic keeps right. South Korea is a Geneva-convention party; short-term driving is allowed with an IDP plus your Japanese licence.",
    "ja": "右側通行。韓国はジュネーブ条約の締約国で、国際運転免許証と日本の免許証で短期運転が可。"
   },
   "entry": {
    "en": "The electronic Arrival Card (e-Arrival Card) is required even for Japanese passports; submit free of charge on the official site (www.e-arrivalcard.go.kr) from 3 days before arrival. Fee-charging lookalike sites are not official. Quarantine declaration (Q-CODE) may also apply.",
    "ja": "電子入国申告書（e-Arrival Card）の提出が日本の旅券でも必要。到着3日前から公式サイト（www.e-arrivalcard.go.kr）で無料で提出できる。手数料を取る類似サイトは公式ではない。検疫申告（Q-CODE）の対象になる場合がある。"
   },
   "insurance": {
    "en": "Care is comparatively affordable, but foreign visitors are billed differently. Travel insurance is recommended.",
    "ja": "医療費は比較的抑えめだが外国人料金は別体系。海外旅行保険を推奨。"
   },
   "passport": {
    "en": "Passport valid on entry (validity covering your stay is recommended).",
    "ja": "入国時に有効な旅券（滞在期間をカバーする残存期間が推奨）。"
   },
   "sources": [
    "https://www.k-eta.go.kr/",
    "https://www.e-arrivalcard.go.kr/"
   ],
   "visa": {
    "en": "Visa-free stays up to 90 days. Japanese nationals are temporarily exempt from K-ETA, and the exemption has been extended to 31 Dec 2027 (Korean Ministry of Justice). Voluntary application remains possible.",
    "ja": "90日までビザなしで滞在可。K-ETA（電子旅行許可）は日本国籍者が一時免除の対象で、免除は2027年12月31日まで延長された（韓国法務部発表）。免除期間中も任意で申請はできる。"
   }
  },
  "TW": {
   "driving": {
    "en": "Traffic keeps right. Japan and Taiwan have a reciprocal arrangement: you may drive with your Japanese licence plus a Chinese translation (e.g. from JAF); no IDP is needed.",
    "ja": "右側通行。台湾と日本は相互承認があり、日本の免許証に JAF 等の中国語翻訳文を添えれば運転できる（国際運転免許証は不要）。",
    "ko": "우측 통행. 일본과 대만에는 상호 협정이 있습니다. 일본 면허증과 중국어 번역본(예: JAF 발급)으로 운전할 수 있으며 국제운전면허증은 필요 없습니다.",
    "zh": "靠右行驶。日本与台湾有互惠安排：持日本驾照加中文译本（例如JAF出具）即可驾驶；不需要国际驾照。",
    "zht": "靠右行駛。日本與台灣有互惠安排：持日本駕照加中文譯本（例如JAF出具）即可駕駛；不需要國際駕照。",
    "es": "Se circula por la derecha. Japón y Taiwán tienen un acuerdo recíproco: puedes conducir con tu licencia japonesa más una traducción al chino (p. ej., de la JAF); no hace falta permiso internacional.",
    "fr": "On conduit à droite. Le Japon et Taïwan ont un accord réciproque : vous pouvez conduire avec votre permis japonais plus une traduction en chinois (p. ex. de la JAF) ; aucun permis international n'est nécessaire.",
    "de": "Rechtsverkehr. Japan und Taiwan haben eine gegenseitige Vereinbarung: Sie dürfen mit Ihrem japanischen Führerschein plus einer chinesischen Übersetzung (z. B. von der JAF) fahren; kein internationaler Führerschein ist nötig.",
    "pt": "Conduz-se pela direita. O Japão e Taiwan têm um acordo recíproco: pode conduzir com a sua carta japonesa mais uma tradução para chinês (p. ex., da JAF); não é necessária carta internacional.",
    "it": "Si guida a destra. Giappone e Taiwan hanno un accordo reciproco: puoi guidare con la tua patente giapponese più una traduzione in cinese (p. es. della JAF); non serve la patente internazionale."
   },
   "entry": {
    "en": "Arrival cards are now online-only (TWAC), submittable from 3 days before arrival; paper cards were abolished, so file online before departure.",
    "ja": "入国カードはオンライン（TWAC）での事前提出に一本化された（到着3日前から提出可）。紙のカードは廃止されたため、出発前にオンラインで済ませる。",
    "ko": "입국 카드는 이제 온라인 전용(TWAC)이며 도착 3일 전부터 제출할 수 있습니다. 종이 카드는 폐지됐으므로 출발 전에 온라인으로 제출하세요.",
    "zh": "入境卡现已改为仅在线填写（TWAC），可自抵达前3天起提交；纸质卡已废除，请在出发前在线提交。",
    "zht": "入境卡現已改為僅在線填寫（TWAC），可自抵達前3天起提交；紙質卡已廢除，請在出發前在線提交。",
    "es": "Las tarjetas de llegada ahora son solo en línea (TWAC), presentables desde 3 días antes de la llegada; las tarjetas en papel fueron abolidas, así que preséntala en línea antes de partir.",
    "fr": "Les cartes d'arrivée sont désormais uniquement en ligne (TWAC), soumissibles dès 3 jours avant l'arrivée ; les cartes papier ont été abolies, déposez donc la vôtre en ligne avant le départ.",
    "de": "Ankunftskarten sind jetzt nur noch online (TWAC), einreichbar ab 3 Tagen vor der Ankunft; Papierkarten wurden abgeschafft, reichen Sie sie also vor der Abreise online ein.",
    "pt": "Os cartões de chegada são agora apenas em linha (TWAC), submissíveis a partir de 3 dias antes da chegada; os cartões em papel foram abolidos, por isso submeta o seu em linha antes de partir.",
    "it": "Le carte di arrivo sono ora solo online (TWAC), presentabili da 3 giorni prima dell'arrivo; le carte cartacee sono state abolite, quindi presentala online prima della partenza."
   },
   "insurance": {
    "en": "Care is high-quality and comparatively affordable; travel insurance is still recommended.",
    "ja": "医療水準は高く費用も比較的抑えめだが、海外旅行保険を推奨。",
    "ko": "의료 수준이 높고 비교적 저렴합니다. 그래도 여행 보험을 권장합니다.",
    "zh": "医疗质量高且相对便宜；仍建议购买旅行保险。",
    "zht": "醫療質量高且相對便宜；仍建議購買旅行保險。",
    "es": "La atención es de alta calidad y comparativamente asequible; aun así se recomienda un seguro de viaje.",
    "fr": "Les soins sont de haute qualité et comparativement abordables ; une assurance voyage reste recommandée.",
    "de": "Die Versorgung ist hochwertig und vergleichsweise erschwinglich; eine Reiseversicherung wird dennoch empfohlen.",
    "pt": "Os cuidados são de alta qualidade e comparativamente acessíveis; ainda assim recomenda-se um seguro de viagem.",
    "it": "L'assistenza è di alta qualità e comparativamente accessibile; si raccomanda comunque un'assicurazione di viaggio."
   },
   "passport": {
    "en": "Passport with at least 6 months' validity on entry.",
    "ja": "入国時に6か月以上の残存有効期間がある旅券。",
    "ko": "입국 시 잔여 유효기간이 6개월 이상인 여권.",
    "zh": "入境时剩余有效期至少6个月的护照。",
    "zht": "入境時剩餘有效期至少6個月的護照。",
    "es": "Pasaporte con al menos 6 meses de validez al entrar.",
    "fr": "Passeport avec au moins 6 mois de validité à l'entrée.",
    "de": "Pass mit mindestens 6 Monaten Gültigkeit bei der Einreise.",
    "pt": "Passaporte com pelo menos 6 meses de validade à entrada.",
    "it": "Passaporto con almeno 6 mesi di validità all'ingresso."
   },
   "sources": [
    "https://www.boca.gov.tw/",
    "https://twac.immigration.gov.tw/"
   ],
   "visa": {
    "en": "Visa-free stays up to 90 days (not extendable).",
    "ja": "90日までビザなしで滞在可（滞在期間の延長はできない）。",
    "ko": "비자 없이 최대 90일까지 체류할 수 있습니다(연장 불가).",
    "zh": "免签停留最多90天（不可延期）。",
    "zht": "免簽停留最多90天（不可延期）。",
    "es": "Estancias sin visado de hasta 90 días (no prorrogables).",
    "fr": "Séjours sans visa jusqu'à 90 jours (non prolongeables).",
    "de": "Visumfreie Aufenthalte bis zu 90 Tagen (nicht verlängerbar).",
    "pt": "Estadas sem visto até 90 dias (não prorrogáveis).",
    "it": "Soggiorni senza visto fino a 90 giorni (non prorogabili)."
   }
  },
  "US": {
   "driving": {
    "en": "Traffic keeps right. Rules vary by state, but most states allow driving with a Geneva-convention IDP plus your Japanese licence. Confirm with the rental company too.",
    "ja": "右側通行。州法により扱いが異なるが、多くの州で国際運転免許証（ジュネーブ条約）と日本の免許証の携帯で運転できる。レンタカー会社にも事前確認を。"
   },
   "entry": {
    "en": "At inspection you may be asked your purpose, address and return ticket. Apply for ESTA only on the official site (esta.cbp.dhs.gov) — avoid overcharging intermediaries.",
    "ja": "入国審査で滞在目的・宿泊先・帰りの航空券を聞かれることがある。ESTA は公式サイト（esta.cbp.dhs.gov）からのみ申請する（代行サイトの高額請求に注意）。"
   },
   "insurance": {
    "en": "Medical care is extremely expensive. Travel insurance is effectively essential — choose generous medical coverage limits.",
    "ja": "医療費が非常に高額な国。海外旅行保険は実質必須級（治療費の上限が高いプランを選ぶ）。"
   },
   "passport": {
    "en": "Japan is in the US 'six-month club', so the passport only needs to be valid for the stay (no 6-month rule). Extra margin is still wise.",
    "ja": "日本は米国の「6か月クラブ」対象国のため、旅券は滞在期間中有効であればよい（6か月の残存は不要）。ただし余裕を持った期限が無難。"
   },
   "sources": [
    "https://esta.cbp.dhs.gov/",
    "https://jp.usembassy.gov/ja/visas-ja/"
   ],
   "visa": {
    "en": "Visa Waiver Program (VWP): stays up to 90 days. ESTA approval is required before travel; ESTA is valid for 2 years (or until your passport expires).",
    "ja": "ビザ免除プログラム（VWP）で90日まで滞在可。渡航前に ESTA（電子渡航認証）の承認が必須。ESTA は2年間有効（旅券の期限が先に来ればその時点まで）。"
   }
  }
 },
 "regions": {
  "CA": [
   {
    "id": "bc",
    "name": {
     "ja": "ブリティッシュコロンビア",
     "en": "British Columbia",
     "ko": "브리티시컬럼비아",
     "zh": "不列颠哥伦比亚省",
     "zht": "不列顛哥倫比亞省",
     "es": "Columbia Británica",
     "fr": "Colombie-Britannique",
     "de": "British Columbia",
     "pt": "Colúmbia Britânica",
     "it": "Columbia Britannica"
    },
    "lawDelta": {
     "en": "On designated BC highways, winter tires (snowflake symbol) or chains are mandatory from 1 October to 30 April. Taxes are two-tier: GST 5% plus provincial PST 7%.",
     "ja": "BC州の指定道路では冬タイヤ（スノーフレークマーク）またはチェーンの携帯が10月1日〜4月30日に義務。消費税は GST 5%＋州税 PST 7% の二段構造。",
     "ko": "BC의 지정 고속도로에서는 10월 1일부터 4월 30일까지 겨울용 타이어(눈송이 표시) 또는 체인이 의무입니다. 세금은 GST 5%에 주세 PST 7%를 더한 2단 구조입니다.",
     "zh": "在BC省指定公路上，10月1日至4月30日必须使用冬季轮胎（雪花标志）或防滑链。税为两层：GST 5%加省PST 7%。",
     "zht": "在BC省指定公路上，10月1日至4月30日必須使用冬季輪胎（雪花標誌）或防滑鏈。稅為兩層：GST 5%加省PST 7%。",
     "es": "En las carreteras designadas de BC, los neumáticos de invierno (símbolo del copo de nieve) o las cadenas son obligatorios del 1 de octubre al 30 de abril. Los impuestos son de dos niveles: GST del 5% más PST provincial del 7%.",
     "fr": "Sur les routes désignées de la Colombie-Britannique, les pneus d'hiver (symbole du flocon de neige) ou les chaînes sont obligatoires du 1er octobre au 30 avril. Les taxes sont à deux niveaux : TPS de 5 % plus TVP provinciale de 7 %.",
     "de": "Auf ausgewiesenen BC-Highways sind Winterreifen (Schneeflockensymbol) oder Ketten vom 1. Oktober bis 30. April Pflicht. Die Steuern sind zweistufig: GST 5 % plus Provinz-PST 7 %.",
     "pt": "Nas estradas designadas da BC, pneus de inverno (símbolo do floco de neve) ou correntes são obrigatórios de 1 de outubro a 30 de abril. Os impostos têm dois níveis: GST de 5% mais PST provincial de 7%.",
     "it": "Sulle autostrade designate della BC, pneumatici invernali (simbolo del fiocco di neve) o catene sono obbligatori dal 1° ottobre al 30 aprile. Le imposte sono a due livelli: GST 5% più PST provinciale 7%."
    },
    "override": null
   },
   {
    "id": "ontario",
    "name": {
     "ja": "オンタリオ",
     "en": "Ontario",
     "ko": "온타리오",
     "zh": "安大略省",
     "zht": "安大略省",
     "es": "Ontario",
     "fr": "Ontario",
     "de": "Ontario",
     "pt": "Ontário",
     "it": "Ontario"
    },
    "lawDelta": {
     "en": "Sales tax is the harmonised HST at 13%. Highway 407 ETR (toward Niagara) is fully electronic tolling; in a rental car, later billing may add fees.",
     "ja": "消費税は HST（連邦・州の統合税）13%。ナイアガラ方面の有料道路 407 ETR は完全自動課金で、レンタカーでは後日請求に手数料が乗ることがある。",
     "ko": "판매세는 통합 HST 13%입니다. 나이아가라 방면의 407 ETR 고속도로는 완전 전자 요금 징수이며, 렌터카에서는 나중에 청구될 때 수수료가 붙을 수 있습니다.",
     "zh": "销售税为统一的HST 13%。往尼亚加拉方向的407 ETR高速公路为全电子收费；租车时事后账单可能加收费用。",
     "zht": "銷售稅為統一的HST 13%。往尼亞加拉方向的407 ETR高速公路為全電子收費；租車時事後賬單可能加收費用。",
     "es": "El impuesto sobre las ventas es el HST armonizado del 13%. La autopista 407 ETR (hacia Niagara) es de peaje totalmente electrónico; en un coche de alquiler, la facturación posterior puede añadir cargos.",
     "fr": "La taxe de vente est la TVH harmonisée de 13 %. L'autoroute 407 ETR (vers Niagara) est à péage entièrement électronique ; en voiture de location, la facturation ultérieure peut ajouter des frais.",
     "de": "Die Verkaufssteuer ist die harmonisierte HST von 13 %. Der Highway 407 ETR (Richtung Niagara) ist vollständig elektronische Maut; bei einem Mietwagen kann die spätere Abrechnung Gebühren hinzufügen.",
     "pt": "O imposto sobre vendas é o HST harmonizado de 13%. A autoestrada 407 ETR (em direção a Niagara) tem portagem totalmente eletrónica; num carro de aluguer, a faturação posterior pode acrescentar taxas.",
     "it": "L'imposta sulle vendite è la HST armonizzata del 13%. L'autostrada 407 ETR (verso Niagara) ha pedaggio interamente elettronico; con un'auto a noleggio, la fatturazione successiva può aggiungere costi."
    },
    "override": null
   },
   {
    "id": "quebec",
    "name": {
     "ja": "ケベック",
     "en": "Quebec",
     "ko": "퀘벡",
     "zh": "魁北克省",
     "zht": "魁北克省",
     "es": "Quebec",
     "fr": "Québec",
     "de": "Quebec",
     "pt": "Quebeque",
     "it": "Quebec"
    },
    "lawDelta": {
     "en": "Quebec's official language is French — signage and service start in French (Charter of the French Language). Its legal system is civil law (Civil Code of Québec), distinct within Canada. Winter tires are mandatory for all vehicles from 1 December to 15 March. Taxes: GST 5% plus QST 9.975%.",
     "ja": "ケベック州はフランス語が公用語で、看板や接客はフランス語が先に来る（仏語憲章）。法体系も英米法でなく民法系（ケベック民法典）という、カナダの中で別系統の州。冬タイヤの装着が12月1日〜3月15日に全車両へ義務付けられる。消費税は GST 5%＋州税 QST 9.975%。",
     "ko": "퀘벡의 공용어는 프랑스어입니다. 간판과 서비스는 프랑스어부터 시작합니다(프랑스어 헌장). 법체계도 캐나다 안에서 구별되는 민법(퀘벡 민법전)입니다. 겨울용 타이어는 12월 1일부터 3월 15일까지 전 차량에 의무입니다. 세금은 GST 5%에 QST 9.975%입니다.",
     "zh": "魁北克的官方语言是法语——标识和服务从法语开始（《法语宪章》）。其法律体系是民法（《魁北克民法典》），在加拿大独树一帜。12月1日至3月15日所有车辆必须使用冬季轮胎。税：GST 5%加QST 9.975%。",
     "zht": "魁北克的官方語言是法語——標識和服務從法語開始（《法語憲章》）。其法律體系是民法（《魁北克民法典》），在加拿大獨樹一幟。12月1日至3月15日所有車輛必須使用冬季輪胎。稅：GST 5%加QST 9.975%。",
     "es": "La lengua oficial de Quebec es el francés: la señalización y el servicio empiezan en francés (Carta de la Lengua Francesa). Su sistema jurídico es el derecho civil (Código Civil de Quebec), distinto dentro de Canadá. Los neumáticos de invierno son obligatorios para todos los vehículos del 1 de diciembre al 15 de marzo. Impuestos: GST del 5% más QST del 9,975%.",
     "fr": "La langue officielle du Québec est le français — la signalisation et le service commencent en français (Charte de la langue française). Son système juridique est le droit civil (Code civil du Québec), distinct au sein du Canada. Les pneus d'hiver sont obligatoires pour tous les véhicules du 1er décembre au 15 mars. Taxes : TPS de 5 % plus TVQ de 9,975 %.",
     "de": "Quebecs Amtssprache ist Französisch — Beschilderung und Service beginnen auf Französisch (Charta der französischen Sprache). Sein Rechtssystem ist Zivilrecht (Zivilgesetzbuch von Québec), eigenständig innerhalb Kanadas. Winterreifen sind für alle Fahrzeuge vom 1. Dezember bis 15. März Pflicht. Steuern: GST 5 % plus QST 9,975 %.",
     "pt": "A língua oficial do Quebeque é o francês — a sinalização e o serviço começam em francês (Carta da Língua Francesa). O seu sistema jurídico é o direito civil (Código Civil do Quebeque), distinto dentro do Canadá. Os pneus de inverno são obrigatórios para todos os veículos de 1 de dezembro a 15 de março. Impostos: GST de 5% mais QST de 9,975%.",
     "it": "La lingua ufficiale del Quebec è il francese — la segnaletica e il servizio iniziano in francese (Carta della lingua francese). Il suo sistema giuridico è il diritto civile (Codice civile del Québec), distinto all'interno del Canada. Gli pneumatici invernali sono obbligatori per tutti i veicoli dal 1° dicembre al 15 marzo. Imposte: GST 5% più QST 9,975%."
    },
    "override": null
   }
  ],
  "CN": [
   {
    "id": "hong-kong",
    "name": {
     "ja": "香港",
     "en": "Hong Kong",
     "ko": "홍콩",
     "zh": "香港",
     "zht": "香港",
     "es": "Hong Kong",
     "fr": "Hong Kong",
     "de": "Hongkong",
     "pt": "Hong Kong",
     "it": "Hong Kong"
    },
    "lawDelta": {
     "en": "Hong Kong is a Special Administrative Region under 'one country, two systems', with a common-law legal system. Currency, immigration and customs are separate from the mainland, and crossing the boundary counts as an international move.Hong Kong is a Special Administrative Region with an immigration system separate from mainland China; holders of ordinary Japanese passports may stay visa-free for up to 90 days for short visits such as tourism. The currency is the Hong Kong dollar (HKD), distinct from the renminbi, traffic drives on the left, and plugs are the British-style Type G. One country, two systems appears concretely in entry, currency and transport.",
     "ja": "香港は「一国二制度」の特別行政区で、法体系は英米法系。本土とは通貨・入国・関税が別で、境界を越える移動は国際移動として扱われる。香港は中国本土とは別の入境制度を持つ特別行政区で、日本の一般旅券保持者は観光等の短期滞在であれば90日までビザなしで滞在できます。通貨は香港ドル（HKD）で人民元とは別であり、車は左側通行、電源プラグは英国式のGタイプです。本土とは制度が異なる「一国二制度」の具体例が、入境・通貨・交通の各面に表れています。",
     "ko": "홍콩은 '일국양제' 아래의 특별행정구로 법체계는 영미법입니다. 통화, 출입국, 관세는 본토와 별개이며 경계를 넘는 이동은 국제 이동으로 취급됩니다. 홍콩은 중국 본토와 별개의 출입국 제도를 가진 특별행정구로, 일본 일반 여권 소지자는 관광 등 단기 방문으로 90일까지 비자 없이 체류할 수 있습니다. 통화는 인민폐와 다른 홍콩 달러(HKD)이고, 차량은 좌측 통행이며, 플러그는 영국식 G타입입니다. 일국양제는 입국, 통화, 교통에 구체적으로 나타납니다.",
     "zh": "香港是“一国两制”下的特别行政区，法律体系为普通法。货币、出入境和海关与内地分开，越过边界算作国际移动。香港的出入境制度与中国内地分开；持日本普通护照者可免签作旅游等短期访问停留最多90天。货币是港元（HKD），与人民币不同，车辆靠左行驶，插头为英式G型。一国两制具体体现在入境、货币和交通上。",
     "zht": "香港是「一國兩制」下的特別行政區，法律體系為普通法。貨幣、出入境和海關與內地分開，越過邊界算作國際移動。香港的出入境制度與中國內地分開；持日本普通護照者可免簽作旅遊等短期訪問停留最多90天。貨幣是港元（HKD），與人民幣不同，車輛靠左行駛，插頭為英式G型。一國兩制具體體現在入境、貨幣和交通上。",
     "es": "Hong Kong es una Región Administrativa Especial bajo «un país, dos sistemas», con un sistema jurídico de common law. La moneda, la inmigración y las aduanas son separadas del continente, y cruzar la frontera cuenta como un movimiento internacional. Hong Kong tiene un sistema de inmigración separado de la China continental; los titulares de pasaporte ordinario japonés pueden permanecer sin visado hasta 90 días para visitas cortas como el turismo. La moneda es el dólar de Hong Kong (HKD), distinto del renminbi, se circula por la izquierda y los enchufes son de tipo G británico. Un país, dos sistemas aparece concretamente en la entrada, la moneda y el transporte.",
     "fr": "Hong Kong est une Région administrative spéciale sous « un pays, deux systèmes », avec un système juridique de common law. La monnaie, l'immigration et les douanes sont séparées du continent, et franchir la frontière compte comme un déplacement international. Hong Kong a un système d'immigration séparé de la Chine continentale ; les titulaires d'un passeport ordinaire japonais peuvent séjourner sans visa jusqu'à 90 jours pour de courtes visites comme le tourisme. La monnaie est le dollar de Hong Kong (HKD), distinct du renminbi, on conduit à gauche, et les prises sont de type G britannique. Un pays, deux systèmes apparaît concrètement dans l'entrée, la monnaie et les transports.",
     "de": "Hongkong ist eine Sonderverwaltungszone unter «ein Land, zwei Systeme» mit einem Common-Law-Rechtssystem. Währung, Einwanderung und Zoll sind vom Festland getrennt, und das Überqueren der Grenze zählt als internationaler Grenzübertritt. Hongkong hat ein vom chinesischen Festland getrenntes Einwanderungssystem; Inhaber japanischer Reisepässe dürfen für kurze Besuche wie Tourismus bis zu 90 Tage visumfrei bleiben. Die Währung ist der Hongkong-Dollar (HKD), anders als der Renminbi, der Verkehr fährt links, und die Stecker sind vom britischen Typ G. Ein Land, zwei Systeme zeigt sich konkret in Einreise, Währung und Verkehr.",
     "pt": "Hong Kong é uma Região Administrativa Especial sob «um país, dois sistemas», com um sistema jurídico de common law. A moeda, a imigração e as alfândegas são separadas do continente, e atravessar a fronteira conta como um movimento internacional. Hong Kong tem um sistema de imigração separado da China continental; os titulares de passaporte comum japonês podem permanecer sem visto até 90 dias para visitas curtas como o turismo. A moeda é o dólar de Hong Kong (HKD), distinto do renminbi, conduz-se pela esquerda e as fichas são do tipo G britânico. Um país, dois sistemas aparece concretamente na entrada, na moeda e nos transportes.",
     "it": "Hong Kong è una Regione Amministrativa Speciale sotto «un Paese, due sistemi», con un sistema giuridico di common law. Valuta, immigrazione e dogane sono separate dalla terraferma, e attraversare il confine conta come un movimento internazionale. Hong Kong ha un sistema di immigrazione separato dalla Cina continentale; i titolari di passaporto ordinario giapponese possono soggiornare senza visto fino a 90 giorni per visite brevi come il turismo. La valuta è il dollaro di Hong Kong (HKD), distinto dal renminbi, si guida a sinistra e le spine sono di tipo G britannico. Un Paese, due sistemi appare concretamente nell'ingresso, nella valuta e nei trasporti."
    },
    "override": {
     "visa": {
      "en": "Hong Kong has an immigration system separate from mainland China: Japanese ordinary passport holders may stay up to 90 days without a visa (a separate allowance from the mainland's 30-day policy). Travelling between the mainland and Hong Kong involves separate exit/entry procedures.",
      "ja": "香港は中国本土と別の入国制度。日本の一般旅券では90日までビザなしで滞在できる（本土の30日免除とは別枠）。本土と香港の間を移動すると出入国の手続きがそれぞれ発生する。",
      "ko": "홍콩은 중국 본토와 별개의 출입국 제도를 가집니다. 일본 일반 여권 소지자는 비자 없이 90일까지 체류할 수 있습니다(본토의 30일 정책과는 별도 한도). 본토와 홍콩 사이의 이동에는 별도의 출국·입국 절차가 따릅니다.",
      "zh": "香港的出入境制度与中国内地分开：持日本普通护照者可免签停留最多90天（与内地的30天政策是分开的额度）。在内地与香港之间往来涉及分开的出入境手续。",
      "zht": "香港的出入境制度與中國內地分開：持日本普通護照者可免簽停留最多90天（與內地的30天政策是分開的額度）。在內地與香港之間往來涉及分開的出入境手續。",
      "es": "Hong Kong tiene un sistema de inmigración separado de la China continental: los titulares de pasaporte ordinario japonés pueden permanecer hasta 90 días sin visado (una franquicia separada de la política de 30 días del continente). Viajar entre el continente y Hong Kong implica procedimientos separados de salida y entrada.",
      "fr": "Hong Kong a un système d'immigration séparé de la Chine continentale : les titulaires d'un passeport ordinaire japonais peuvent séjourner jusqu'à 90 jours sans visa (une franchise séparée de la politique de 30 jours du continent). Voyager entre le continent et Hong Kong implique des procédures séparées de sortie et d'entrée.",
      "de": "Hongkong hat ein vom chinesischen Festland getrenntes Einwanderungssystem: Inhaber japanischer Reisepässe dürfen bis zu 90 Tage ohne Visum bleiben (ein separates Kontingent neben der 30-Tage-Politik des Festlands). Reisen zwischen Festland und Hongkong umfassen getrennte Aus- und Einreiseverfahren.",
      "pt": "Hong Kong tem um sistema de imigração separado da China continental: os titulares de passaporte comum japonês podem permanecer até 90 dias sem visto (uma franquia separada da política de 30 dias do continente). Viajar entre o continente e Hong Kong envolve procedimentos separados de saída e entrada.",
      "it": "Hong Kong ha un sistema di immigrazione separato dalla Cina continentale: i titolari di passaporto ordinario giapponese possono soggiornare fino a 90 giorni senza visto (una franchigia separata dalla politica di 30 giorni della terraferma). Viaggiare tra la terraferma e Hong Kong comporta procedure separate di uscita e ingresso."
     },
     "driving": {
      "en": "Traffic keeps left (opposite of the mainland). A Japanese licence is generally used together with an IDP, but dense public transport makes driving rarely necessary.",
      "ja": "左側通行（本土の右側通行と逆）。日本の免許証は国際運転免許証と併せて使う形が基本だが、市街地は公共交通が密で運転の必要性は低い。",
      "ko": "좌측 통행(본토와 반대). 일본 면허증은 보통 국제운전면허증과 함께 쓰지만, 대중교통이 촘촘해 운전이 필요한 경우는 드뭅니다.",
      "zh": "靠左行驶（与内地相反）。日本驾照一般与国际驾照并用，但公共交通密集，很少需要驾驶。",
      "zht": "靠左行駛（與內地相反）。日本駕照一般與國際駕照並用，但公共交通密集，很少需要駕駛。",
      "es": "Se circula por la izquierda (lo contrario del continente). Una licencia japonesa se usa generalmente junto con un permiso internacional, pero el denso transporte público hace que conducir rara vez sea necesario.",
      "fr": "On conduit à gauche (l'inverse du continent). Un permis japonais s'utilise généralement avec un permis international, mais les transports publics denses rendent la conduite rarement nécessaire.",
      "de": "Linksverkehr (das Gegenteil des Festlands). Ein japanischer Führerschein wird in der Regel zusammen mit einem internationalen Führerschein benutzt, aber dichter öffentlicher Verkehr macht Fahren selten nötig.",
      "pt": "Conduz-se pela esquerda (o contrário do continente). Uma carta japonesa usa-se geralmente juntamente com uma carta internacional, mas os transportes públicos densos tornam a condução raramente necessária.",
      "it": "Si guida a sinistra (il contrario della terraferma). Una patente giapponese si usa generalmente insieme a una patente internazionale, ma i trasporti pubblici densi rendono la guida raramente necessaria."
     }
    }
   },
   {
    "id": "beijing",
    "name": {
     "ja": "北京",
     "en": "Beijing",
     "ko": "베이징",
     "zh": "北京",
     "zht": "北京",
     "es": "Pekín",
     "fr": "Pékin",
     "de": "Peking",
     "pt": "Pequim",
     "it": "Pechino"
    },
    "lawDelta": {
     "en": "As the capital, Beijing may change traffic controls and booking quotas during major events. Major sights such as the Forbidden City basically require real-name reservations.",
     "ja": "北京は首都として大規模行事の際に交通規制や参観予約の枠が変わることがある。故宮など主要観光地は実名予約制が基本。",
     "ko": "수도로서 베이징은 큰 행사 기간에 교통 통제와 예약枠이 바뀔 수 있습니다. 자금성 같은 주요 명소는 기본적으로 실명 예약이 필요합니다.",
     "zh": "作为首都，北京在重大活动期间可能改变交通管制和预约额度。故宫等主要景点基本需要实名预约。",
     "zht": "作為首都，北京在重大活動期間可能改變交通管制和預約額度。故宮等主要景點基本需要實名預約。",
     "es": "Como capital, Pekín puede cambiar los controles de tráfico y las cuotas de reserva durante grandes eventos. Los principales lugares, como la Ciudad Prohibida, requieren básicamente reservas con nombre real.",
     "fr": "En tant que capitale, Pékin peut modifier les contrôles de circulation et les quotas de réservation lors de grands événements. Les grands sites comme la Cité interdite exigent en principe des réservations nominatives.",
     "de": "Als Hauptstadt kann Peking bei Großveranstaltungen Verkehrskontrollen und Buchungskontingente ändern. Große Sehenswürdigkeiten wie die Verbotene Stadt verlangen grundsätzlich Reservierungen mit echtem Namen.",
     "pt": "Como capital, Pequim pode alterar controlos de tráfego e quotas de reserva durante grandes eventos. Os principais locais, como a Cidade Proibida, requerem basicamente reservas com nome real.",
     "it": "Come capitale, Pechino può modificare controlli del traffico e quote di prenotazione durante i grandi eventi. I principali siti come la Città Proibita richiedono in linea di principio prenotazioni con nome reale."
    },
    "override": null
   },
   {
    "id": "shanghai",
    "name": {
     "ja": "上海",
     "en": "Shanghai",
     "ko": "상하이",
     "zh": "上海",
     "zht": "上海",
     "es": "Shanghái",
     "fr": "Shanghai",
     "de": "Shanghai",
     "pt": "Xangai",
     "it": "Shanghai"
    },
    "lawDelta": {
     "en": "Shanghai is among the cities covered by 144-hour transit exemption schemes, though Japanese passports normally use the standard 30-day policy instead. The maglev links Pudong Airport with the city.",
     "ja": "上海は144時間トランジット免除などの対象都市だが、日本の旅券では通常の免除（30日）が使えるため実務上は関係が薄い。浦東空港と市内を結ぶリニアモーターカー（磁浮）が営業している。",
     "ko": "상하이는 144시간 경유 면제 대상 도시에 포함되지만, 일본 여권은 보통 표준 30일 정책을 대신 사용합니다. 자기부상열차가 푸둥공항과 시내를 잇습니다.",
     "zh": "上海属于144小时过境免签覆盖的城市，不过日本护照通常改用标准的30天政策。磁悬浮连接浦东机场与市区。",
     "zht": "上海屬於144小時過境免簽覆蓋的城市，不過日本護照通常改用標準的30天政策。磁懸浮連接浦東機場與市區。",
     "es": "Shanghái está entre las ciudades cubiertas por esquemas de exención de tránsito de 144 horas, aunque los pasaportes japoneses usan normalmente la política estándar de 30 días. El maglev conecta el aeropuerto de Pudong con la ciudad.",
     "fr": "Shanghai fait partie des villes couvertes par les régimes d'exemption de transit de 144 heures, bien que les passeports japonais utilisent normalement la politique standard de 30 jours. Le maglev relie l'aéroport de Pudong à la ville.",
     "de": "Shanghai gehört zu den Städten, die von 144-Stunden-Transitbefreiungen abgedeckt sind, obwohl japanische Pässe normalerweise stattdessen die übliche 30-Tage-Politik nutzen. Die Magnetschwebebahn verbindet den Flughafen Pudong mit der Stadt.",
     "pt": "Xangai está entre as cidades abrangidas por esquemas de isenção de trânsito de 144 horas, embora os passaportes japoneses usem normalmente a política padrão de 30 dias. O maglev liga o aeroporto de Pudong à cidade.",
     "it": "Shanghai è tra le città coperte dagli schemi di esenzione di transito di 144 ore, anche se i passaporti giapponesi usano normalmente la politica standard di 30 giorni. Il maglev collega l'aeroporto di Pudong alla città."
    },
    "override": null
   }
  ],
  "GB": [
   {
    "id": "scotland",
    "name": {
     "ja": "スコットランド",
     "en": "Scotland"
    },
    "lawDelta": {
     "en": "Scotland has its own legal system (Scots law) within the UK, with civil rules such as contract and property differing from England. Alcohol rules are also distinct, including minimum unit pricing.",
     "ja": "スコットランドは英国の中でも別の法体系（スコットランド法）を持ち、契約や不動産などの民事ルールがイングランドと違う。飲酒の最低価格制度（ミニマム・ユニット・プライシング）など、アルコール規制も独自。"
    },
    "override": null
   }
  ],
  "JP": [
   {
    "id": "okinawa",
    "name": {
     "ja": "沖縄",
     "en": "Okinawa",
     "ko": "오키나와",
     "zh": "冲绳",
     "zht": "沖繩",
     "es": "Okinawa",
     "fr": "Okinawa",
     "de": "Okinawa",
     "pt": "Okinawa",
     "it": "Okinawa"
    },
    "lawDelta": {
     "en": "The legal system is the same as mainland Japan. Local cautions: US military facilities have off-limits areas scattered around — do not cross marked boundaries. Some waters restrict collecting coral and shells under local ordinances and fishing rights.Okinawa has reduced liquor taxes under special measures following its reversion to Japan, keeping taxes on awamori and prefecture-brewed beer lower than on the mainland, though rates and coverage are being reviewed. The system is known for supporting local producers such as awamori distilleries and Orion Breweries. Together with island brewing culture, it is an area where institutional differences from the mainland show in food and industry.",
     "ja": "法制度は本土と同じ。固有の注意として、米軍施設の立入禁止区域が点在し、境界の標識を越えないこと。サンゴや貝などの自然物の採取が条例・漁業権で制限される海域がある。沖縄県には復帰特別措置に基づく酒税の軽減があり、泡盛や県産ビールにかかる酒税が本土より低く抑えられてきました（軽減の割合や対象は見直しが進んでいます）。この制度は泡盛の蔵元やオリオンビールなど県産酒類の産業を支える仕組みとして知られます。あわせて離島の酒造文化とも結びつき、食と産業の面で本土との制度差が表れる分野です。",
     "ko": "법체계는 일본 본토와 같습니다. 현지 주의점: 미군 시설의 출입 금지 구역이 곳곳에 흩어져 있으니 표시된 경계를 넘지 마세요. 일부 해역에서는 지역 조례와 어업권에 따라 산호와 조개 채취가 제한됩니다. 오키나와는 일본 복귀 이후의 특별 조치로 주세가 경감되어 아와모리와 현산 맥주에 대한 세금이 본토보다 낮게 유지돼 왔지만, 세율과 대상은 재검토 중입니다. 이 제도는 아와모리 양조장과 오리온 맥주 같은 지역 생산자를 뒷받침하는 것으로 알려져 있습니다. 섬의 양조 문화와 함께, 제도적 차이가 음식과 산업에 나타나는 분야입니다.",
     "zh": "法律制度与日本本土相同。本地注意事项：美军设施的禁区散布各地——不要越过标示的边界。部分海域依地方条例和渔业权限制采集珊瑚和贝壳。冲绳在回归日本后的特别措施下酒税有所减轻，使泡盛和县产啤酒的税负低于本土，但税率与范围正在复核中。这一制度以扶持泡盛酒造和Orion啤酒等本地生产者而闻名。与岛屿酿酒文化一道，这是制度差异在本土之间显现于饮食与产业的领域。",
     "zht": "法律制度與日本本土相同。本地注意事項：美軍設施的禁區散布各地——不要越過標示的邊界。部分海域依地方條例和漁業權限制採集珊瑚和貝殼。沖繩在回歸日本後的特別措施下酒稅有所減輕，使泡盛和縣產啤酒的稅負低於本土，但稅率與範圍正在複核中。這一制度以扶持泡盛酒造和Orion啤酒等本地生產者而聞名。與島嶼釀酒文化一道，這是制度差異在本土之間顯現於飲食與產業的領域。",
     "es": "El sistema jurídico es el mismo que el del Japón continental. Precauciones locales: las instalaciones militares de EE. UU. tienen zonas prohibidas dispersas — no cruces los límites marcados. Algunas aguas restringen la recogida de corales y conchas bajo ordenanzas locales y derechos de pesca. Okinawa tiene impuestos sobre el alcohol reducidos bajo medidas especiales tras su reversión a Japón, manteniendo los impuestos sobre el awamori y la cerveza elaborada en la prefectura más bajos que en el continente, aunque las tasas y la cobertura están en revisión. El sistema es conocido por apoyar a productores locales como las destilerías de awamori y Orion Breweries. Junto con la cultura cervecera isleña, es un ámbito donde las diferencias institucionales con el continente se muestran en la comida y la industria.",
     "fr": "Le système juridique est le même que celui du Japon continental. Précautions locales : les installations militaires américaines comportent des zones interdites dispersées — ne franchissez pas les limites marquées. Certaines eaux restreignent la collecte de coraux et de coquillages en vertu d'ordonnances locales et de droits de pêche. Okinawa bénéficie de taxes réduites sur l'alcool dans le cadre de mesures spéciales suivant sa réversion au Japon, maintenant les taxes sur l'awamori et la bière brassée dans la préfecture plus basses que sur le continent, bien que les taux et la couverture soient en cours de révision. Le système est connu pour soutenir les producteurs locaux comme les distilleries d'awamori et Orion Breweries. Avec la culture brassicole insulaire, c'est un domaine où les différences institutionnelles avec le continent se montrent dans la nourriture et l'industrie.",
     "de": "Das Rechtssystem ist dasselbe wie auf dem japanischen Festland. Lokale Hinweise: US-Militäreinrichtungen haben verstreute Sperrgebiete — überschreiten Sie markierte Grenzen nicht. Manche Gewässer beschränken das Sammeln von Korallen und Muscheln nach lokalen Verordnungen und Fischereirechten. Okinawa hat nach seiner Rückkehr zu Japan ermäßigte Alkoholsteuern nach Sondermaßnahmen, die die Steuern auf Awamori und in der Präfektur gebrautes Bier niedriger halten als auf dem Festland, obwohl Sätze und Umfang überprüft werden. Das System ist dafür bekannt, lokale Produzenten wie Awamori-Brennereien und Orion Breweries zu unterstützen. Zusammen mit der Inselbraukultur ist es ein Bereich, in dem sich institutionelle Unterschiede zum Festland in Essen und Industrie zeigen.",
     "pt": "O sistema jurídico é o mesmo que o do Japão continental. Precauções locais: as instalações militares dos EUA têm zonas interditas dispersas — não atravesse os limites marcados. Algumas águas restringem a recolha de corais e conchas ao abrigo de portarias locais e direitos de pesca. Okinawa tem impostos sobre o álcool reduzidos ao abrigo de medidas especiais após a sua reversão para o Japão, mantendo os impostos sobre o awamori e a cerveja produzida na prefeitura mais baixos do que no continente, embora as taxas e a cobertura estejam em revisão. O sistema é conhecido por apoiar produtores locais como as destilarias de awamori e a Orion Breweries. Juntamente com a cultura cervejeira insular, é um domínio onde as diferenças institucionais face ao continente se mostram na comida e na indústria.",
     "it": "Il sistema giuridico è lo stesso del Giappone continentale. Precauzioni locali: le installazioni militari statunitensi hanno zone vietate sparse — non oltrepassare i limiti segnati. Alcune acque limitano la raccolta di coralli e conchiglie in base a ordinanze locali e diritti di pesca. Okinawa ha imposte sugli alcolici ridotte in base a misure speciali successive alla sua restituzione al Giappone, mantenendo le imposte sull'awamori e sulla birra prodotta nella prefettura più basse che sulla terraferma, anche se aliquote e copertura sono in revisione. Il sistema è noto per sostenere produttori locali come le distillerie di awamori e Orion Breweries. Insieme alla cultura birraria insulare, è un ambito in cui le differenze istituzionali con la terraferma si mostrano nel cibo e nell'industria."
    },
    "override": null
   },
   {
    "id": "hokkaido",
    "name": {
     "ja": "北海道",
     "en": "Hokkaido",
     "ko": "홋카이도",
     "zh": "北海道",
     "zht": "北海道",
     "es": "Hokkaido",
     "fr": "Hokkaido",
     "de": "Hokkaido",
     "pt": "Hokkaido",
     "it": "Hokkaido"
    },
    "lawDelta": {
     "en": "The legal system is the same as the mainland. Local cautions are winter driving (winter tires are effectively mandatory) and brown-bear safety rules in bear country, per municipal advisories.",
     "ja": "法制度は本土と同じ。冬季は雪道の運転規則（冬タイヤ必須級）と、ヒグマ出没地域での行動ルール（自治体の注意喚起）が現地固有の注意になる。",
     "ko": "법체계는 본토와 같습니다. 현지 주의점은 겨울 운전(겨울용 타이어가 사실상 의무)과 곰 서식 지역에서의 안전 규칙(지자체 권고)입니다.",
     "zh": "法律制度与本土相同。本地注意事项是冬季驾驶（冬季轮胎实际上是必须的）和棕熊出没地区的熊安全规则（依市町村的提示）。",
     "zht": "法律制度與本土相同。本地注意事項是冬季駕駛（冬季輪胎實際上是必須的）和棕熊出沒地區的熊安全規則（依市町村的提示）。",
     "es": "El sistema jurídico es el mismo que el del continente. Las precauciones locales son la conducción invernal (los neumáticos de invierno son efectivamente obligatorios) y las reglas de seguridad frente a osos pardos en zonas de osos, según los avisos municipales.",
     "fr": "Le système juridique est le même que celui du continent. Les précautions locales sont la conduite hivernale (les pneus d'hiver sont effectivement obligatoires) et les règles de sécurité face aux ours bruns en pays d'ours, selon les avis municipaux.",
     "de": "Das Rechtssystem ist dasselbe wie auf dem Festland. Lokale Hinweise sind Winterfahren (Winterreifen sind praktisch Pflicht) und Braunbär-Sicherheitsregeln in Bärenland, nach kommunalen Hinweisen.",
     "pt": "O sistema jurídico é o mesmo que o do continente. As precauções locais são a condução no inverno (os pneus de inverno são efetivamente obrigatórios) e as regras de segurança face a ursos-pardos em território de ursos, segundo os avisos municipais.",
     "it": "Il sistema giuridico è lo stesso della terraferma. Le precauzioni locali sono la guida invernale (gli pneumatici invernali sono di fatto obbligatori) e le regole di sicurezza per gli orsi bruni nelle zone con orsi, secondo gli avvisi municipali."
    },
    "override": null
   }
  ],
  "US": [
   {
    "id": "hawaii",
    "name": {
     "ja": "ハワイ",
     "en": "Hawaii"
    },
    "lawDelta": {
     "en": "Hawaii-specific rules: state law bans the sale of sunscreens containing oxybenzone and similar chemicals to protect coral reefs (in force since 2021). An agriculture declaration form must be completed on the arriving flight; fruits and plants are subject to declaration and inspection. The state levy is a general excise tax (GET) of about 4% (plus county surcharges).Hawaii state law restricts the sale of sunscreens containing ingredients such as oxybenzone, noted for effects on coral, and reef-safe products are widely sold locally. On arrival, travellers must declare agricultural items and plants, and quarantine also applies when taking produce to the mainland. The drinking age is 21. Regulations protecting nature and agriculture directly affect visitors.",
     "ja": "ハワイ州の固有ルール：サンゴへの有害性から、オキシベンゾン等を含む日焼け止めの販売が州法で禁止されている（2021年施行）。到着便の機内で農産物申告書の記入が必要で、果物・植物の持ち込みは申告・検査の対象。州の消費税は一般消費税（GET）として約4%台（郡の追加あり）。ハワイ州ではサンゴへの影響が指摘されるオキシベンゾン等を含む日焼け止めの販売が州法で制限されており、現地では「リーフセーフ」と表示される製品が広く売られています。また到着時には農産物や植物の持ち込みに関する申告が求められ、本土への持ち出しにも検疫があります。飲酒は21歳からで、州として自然と農業を守る規制が旅行者にも直接関わります。"
    },
    "override": null
   },
   {
    "id": "guam",
    "name": {
     "ja": "グアム",
     "en": "Guam"
    },
    "lawDelta": {
     "en": "Guam is a US territory with entry procedures separate from the mainland: Japanese passport holders enter under the Guam-CNMI Visa Waiver Program (up to 45 days) or with ESTA/a visa. Customs and quarantine are handled by Guam's own counters, and a customs declaration is required on arrival.Guam has the Guam-CNMI Visa Waiver Program, under which passport holders of eligible countries including Japan may stay for tourism for up to 45 days, a scheme separate from ESTA. Customs and quarantine are operated separately from the US mainland, with its own declaration and inspection for animals and plants. The drinking age is 21, combining US systems with island quarantine.",
     "ja": "グアムは米国の準州で、入国は米国本土と別扱い。日本の旅券では Guam-CNMI ビザ免除プログラム（45日まで）か、ESTA／ビザでの入国になる。税関・検疫も米国本土とは別にグアムの窓口で受ける。到着時に税関申告書の提出が必要。グアムには日本など対象国の旅券保持者が短期観光で利用できるGuam-CNMIビザ免除プログラムがあり、45日以内の滞在が認められる枠組みがあります（ESTA等とは別の制度です）。税関と検疫は米国本土とは別に運用され、動植物の持ち込みには独自の申告と検査があります。飲酒は21歳からで、米国の制度と島の検疫が重なる点が特徴です。"
    },
    "override": null
   },
   {
    "id": "california",
    "name": {
     "ja": "カリフォルニア",
     "en": "California"
    },
    "lawDelta": {
     "en": "State sales tax is topped up by city/county taxes, so rates vary by city (roughly 7-10%). Cannabis is legal for adults under state law but remains illegal under federal law; public use and any attempt to bring it to Japan are strictly prohibited — note the dual structure.",
     "ja": "州の売上税に市・郡の税が上乗せされ、税率は都市で違う（おおむね7〜10%台）。大麻は州法で成人に合法だが、連邦法では違法で、公共の場での使用や日本への持ち帰りは厳禁という二重構造に注意。"
    },
    "override": null
   },
   {
    "id": "new-york",
    "name": {
     "ja": "ニューヨーク",
     "en": "New York"
    },
    "lawDelta": {
     "en": "New York City introduced Manhattan congestion pricing in January 2025, charging vehicles entering the zone. City sales tax is about 8.875%. Traffic rules include city-specific exceptions (e.g. no turn on red within NYC in principle).",
     "ja": "ニューヨーク市はマンハッタンの混雑課金（コンジェスチョン・プライシング）を2025年1月から開始し、対象区域に入る車両に課金される。市の売上税は約8.875%。州内では右折の扱いなど交通ルールに市の独自規制がある（NY市内は原則、赤信号での右折禁止）。"
    },
    "override": null
   }
  ]
 }
};
