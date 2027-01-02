/* mechcards.js — 仕組みカード（体の仕組み）データ for MEDICINE（お薬ガイド）学習モード.
   Added 2026-12-22 (ED-explanation adoption lane).
   All text fields are L10 objects {ja,en,ko,es,fr,zh,zht,pt,de,it}, following the
   guide's L() convention. Facts were verified against the primary/official
   sources listed in each card's `src` field (StatPearls / NCBI Bookshelf,
   FDA-approved label via DailyMed, Japan MHLW caution). The originating
   YouTube Shorts was the topic trigger only and is NOT a fact source.
   Rendered by the §MC block appended to index.html (see mechcards-block.html). */
window.__MECHCARDS__ = [
  {
    "id": "autonomic-ed",
    "tag": {
      "ja": "体の仕組み",
      "en": "How the body works",
      "ko": "몸의 작동 원리",
      "es": "Cómo funciona el cuerpo",
      "fr": "Comment le corps fonctionne",
      "zh": "身体的工作原理",
      "zht": "身體的工作原理",
      "pt": "Como o corpo funciona",
      "de": "So funktioniert der Körper",
      "it": "Come funziona il corpo"
    },
    "title": {
      "ja": "自律神経と血流 — EDの2つの仕組み",
      "en": "Autonomic nerves & blood flow — the two mechanisms of ED",
      "ko": "자율신경과 혈류 — ED의 두 가지 메커니즘",
      "es": "Nervios autónomos y flujo sanguíneo: los dos mecanismos de la disfunción eréctil",
      "fr": "Nerfs autonomes et flux sanguin : les deux mécanismes de la dysfonction érectile",
      "zh": "自主神经与血流——ED的两种机制",
      "zht": "自主神經與血流——ED的兩種機制",
      "pt": "Nervos autônomos e fluxo sanguíneo — os dois mecanismos da disfunção erétil",
      "de": "Autonomes Nervensystem und Blutfluss — die zwei Mechanismen der ED",
      "it": "Nervi autonomi e flusso sanguigno — i due meccanismi della disfunzione erettile"
    },
    "en": "Autonomic nerves & blood flow — the two mechanisms of ED",
    "twoLabel": {
      "ja": "2つのタイプ（心因性と器質性）",
      "en": "The two patterns (psychogenic & organic)",
      "ko": "두 가지 유형 (심인성과 기질성)",
      "es": "Los dos tipos (psicógeno y orgánico)",
      "fr": "Les deux types (psychogène et organique)",
      "zh": "两种类型（心理性与器质性）",
      "zht": "兩種類型（心理性與器質性）",
      "pt": "Os dois tipos (psicogênico e orgânico)",
      "de": "Die zwei Typen (psychogen und organisch)",
      "it": "I due tipi (psicogeno e organico)"
    },
    "mech": {
      "ja": "体は自律神経によって自動で調節されている。交感神経は「緊張」の担当で、血管を締めて血を体の中心へ集める（強い動物に襲われたとき、傷ついても出血しにくくするための備え）。副交感神経は「休息」の担当で、血管をゆるめる。勃起は副交感神経の信号で始まる：一酸化窒素（NO）が出て cGMP という物質が増え、海綿体の平滑筋がゆるんで血が流れ込み、膨らんだ組織が流出する静脈を圧迫して血を溜める。緊張で交感神経が優位になると血管が締まったままになり、この流れが始まらない。cGMP は PDE5 という酵素に分解されて終わる。ED治療薬（PDE5阻害薬）は、この分解を遅らせることで効く。",
      "en": "The body is regulated automatically by the autonomic nervous system. The sympathetic nerves are the \"tension\" side: they tighten blood vessels and pull blood toward the core of the body (a safeguard, so that if a predator injures you, you bleed less). The parasympathetic nerves are the \"rest\" side: they relax blood vessels. An erection begins with a parasympathetic signal: nitric oxide (NO) is released, a messenger called cGMP increases, the smooth muscle of the corpora cavernosa relaxes so blood flows in, and the swollen tissue presses on the veins that carry blood away, trapping it. When tension makes the sympathetic side dominant, the vessels stay tight and this flow never starts. cGMP is broken down by an enzyme called PDE5, which ends the process. ED medicines (PDE5 inhibitors) work by slowing that breakdown.",
      "ko": "몸은 자율신경에 의해 자동으로 조절됩니다. 교감신경은 '긴장' 담당으로, 혈관을 조여 혈액을 몸의 중심으로 모읍니다(강한 동물에게 습격당했을 때 상처를 입어도 출혈이 적도록 하는 대비). 부교감신경은 '휴식' 담당으로, 혈관을 이완시킵니다. 발기는 부교감신경의 신호로 시작됩니다: 일산화질소(NO)가 나오고 cGMP라는 물질이 늘어나 해면체의 평활근이 이완되어 혈액이 흘러들고, 부풀어 오른 조직이 혈액이 빠져나가는 정맥을 눌러 혈액을 가둡니다. 긴장으로 교감신경이 우세해지면 혈관이 조여진 채로 있어 이 흐름이 시작되지 않습니다. cGMP는 PDE5라는 효소에 의해 분해되어 과정이 끝납니다. ED 치료제(PDE5 억제제)는 이 분해를 늦추어 작용합니다.",
      "es": "El cuerpo se regula automáticamente mediante el sistema nervioso autónomo. Los nervios simpáticos son el lado de la «tensión»: estrechan los vasos sanguíneos y llevan la sangre hacia el centro del cuerpo (una protección para sangrar menos si un depredador te hiere). Los nervios parasimpáticos son el lado del «descanso»: relajan los vasos. La erección comienza con una señal parasimpática: se libera óxido nítrico (NO), aumenta un mensajero llamado cGMP, el músculo liso de los cuerpos cavernosos se relaja y la sangre entra, y el tejido hinchado presiona las venas que drenan la sangre, atrapándola. Cuando la tensión hace dominar el lado simpático, los vasos permanecen estrechos y este flujo nunca comienza. El cGMP es descompuesto por una enzima llamada PDE5, lo que termina el proceso. Los medicamentos para la disfunción eréctil (inhibidores de la PDE5) actúan frenando esa descomposición.",
      "fr": "Le corps est régulé automatiquement par le système nerveux autonome. Les nerfs sympathiques sont le côté « tension » : ils resserrent les vaisseaux sanguins et ramènent le sang vers le centre du corps (une protection pour saigner moins si un prédateur vous blesse). Les nerfs parasympathiques sont le côté « repos » : ils relâchent les vaisseaux. L'érection commence par un signal parasympathique : le monoxyde d'azote (NO) est libéré, un messager appelé cGMP augmente, le muscle lisse des corps caverneux se relâche et le sang afflue, et le tissu gonflé comprime les veines qui drainent le sang, le piégeant. Quand la tension fait dominer le côté sympathique, les vaisseaux restent resserrés et ce flux ne démarre jamais. Le cGMP est dégradé par une enzyme appelée PDE5, ce qui met fin au processus. Les médicaments contre la dysfonction érectile (inhibiteurs de la PDE5) agissent en ralentissant cette dégradation.",
      "zh": "身体由自主神经系统自动调节。交感神经负责\"紧张\"：它使血管收缩，把血液集中到身体核心（这是一种保护，万一被猛兽咬伤，出血会更少）。副交感神经负责\"休息\"：它使血管放松。勃起始于副交感神经的信号：一氧化氮（NO）释放，一种叫 cGMP 的信使增多，海绵体平滑肌放松、血液流入，膨胀的组织压迫流出血液的静脉，把血液留住。当紧张使交感神经占主导时，血管保持收缩，这一流程就无法启动。cGMP 会被一种叫 PDE5 的酶分解，过程随之结束。ED治疗药（PDE5抑制剂）正是通过减慢这种分解来起效。",
      "zht": "身體由自主神經系統自動調節。交感神經負責「緊張」：它使血管收縮，把血液集中到身體核心（這是一種保護，萬一被猛獸咬傷，出血會更少）。副交感神經負責「休息」：它使血管放鬆。勃起始於副交感神經的信號：一氧化氮（NO）釋放，一種叫 cGMP 的信使增多，海綿體平滑肌放鬆、血液流入，膨脹的組織壓迫流出血液的靜脈，把血液留住。當緊張使交感神經佔主導時，血管保持收縮，這一流程就無法啟動。cGMP 會被一種叫 PDE5 的酶分解，過程隨之結束。ED治療藥（PDE5抑制劑）正是通過減慢這種分解來起效。",
      "pt": "O corpo é regulado automaticamente pelo sistema nervoso autônomo. Os nervos simpáticos são o lado da «tensão»: eles estreitam os vasos sanguíneos e levam o sangue para o centro do corpo (uma proteção para sangrar menos se um predador ferir você). Os nervos parassimpáticos são o lado do «repouso»: eles relaxam os vasos. A ereção começa com um sinal parassimpático: o óxido nítrico (NO) é liberado, um mensageiro chamado cGMP aumenta, o músculo liso dos corpos cavernosos relaxa e o sangue entra, e o tecido inchado pressiona as veias que drenam o sangue, prendendo-o. Quando a tensão faz o lado simpático dominar, os vasos permanecem estreitos e esse fluxo nunca começa. O cGMP é decomposto por uma enzima chamada PDE5, o que encerra o processo. Os medicamentos para disfunção eréctil (inibidores da PDE5) atuam retardando essa decomposição.",
      "de": "Der Körper wird vom autonomen Nervensystem automatisch reguliert. Die sympathischen Nerven sind die „Spannungs“-Seite: Sie verengen die Blutgefäße und ziehen das Blut zur Körpermitte (ein Schutz, damit man bei einer Verletzung durch ein Raubtier weniger blutet). Die parasympathischen Nerven sind die „Ruhe“-Seite: Sie entspannen die Gefäße. Eine Erektion beginnt mit einem parasympathischen Signal: Stickstoffmonoxid (NO) wird freigesetzt, ein Botenstoff namens cGMP steigt an, die glatte Muskulatur der Schwellkörper entspannt sich und Blut strömt ein, und das geschwollene Gewebe drückt auf die Venen, die das Blut abführen, und hält es fest. Wenn Anspannung die sympathische Seite dominieren lässt, bleiben die Gefäße eng und dieser Fluss beginnt nie. cGMP wird von einem Enzym namens PDE5 abgebaut, was den Vorgang beendet. ED-Medikamente (PDE5-Hemmer) wirken, indem sie diesen Abbau verlangsamen.",
      "it": "Il corpo è regolato automaticamente dal sistema nervoso autonomo. I nervi simpatici sono il lato «tensione»: restringono i vasi sanguigni e portano il sangue verso il centro del corpo (una protezione per sanguinare meno se un predatore ti ferisce). I nervi parasimpatici sono il lato «riposo»: rilassano i vasi. L'erezione inizia con un segnale parasimpatico: viene rilasciato ossido nitrico (NO), aumenta un messaggero chiamato cGMP, il muscolo liscio dei corpi cavernosi si rilassa e il sangue affluisce, e il tessuto gonfio preme sulle vene che drenano il sangue, intrappolandolo. Quando la tensione fa dominare il lato simpatico, i vasi restano stretti e questo flusso non parte mai. Il cGMP viene scomposto da un enzima chiamato PDE5, che conclude il processo. I farmaci per la disfunzione erettile (inibitori della PDE5) agiscono rallentando questa scomposizione."
    },
    "two": {
      "ja": "心因性（若い世代に多い）：緊張・不安・ストレスで交感神経が優位になり、血管が開かないタイプ。体の部品自体は壊れていないため、状況によっては勃起する（睡眠中や朝の勃起が残る）ことが目安になる。器質性（年齢とともに増える）：動脈硬化や糖尿病で血管の内側（内皮）が傷み、NOが出にくく血も流れにくくなるタイプ。公園に置きっぱなしのゴムホースが硬くなるように、硬くなった血管は簡単には開かない。血管が原因のEDは、心臓や脳の血管の病気より数年早く現れることがあり、全身の血管の「早期警告」として受診のきっかけになる。",
      "en": "Psychogenic (more common in younger men): tension, anxiety and stress keep the sympathetic side dominant, so the vessels do not open. The machinery itself is intact, so erections can still occur in some situations (during sleep, or on waking) — a useful clue. Organic (increases with age): atherosclerosis and diabetes damage the inner lining of the vessels (the endothelium), so less NO is released and blood flows less easily. Like a rubber hose left out in a park that has gone stiff, a hardened vessel no longer opens readily. Vessel-caused ED can appear several years before disease of the heart or brain vessels, so it serves as an \"early warning\" for the whole circulation — and a reason to see a doctor.",
      "ko": "심인성(젊은 세대에 많음): 긴장·불안·스트레스로 교감신경이 우세해져 혈관이 열리지 않는 유형. 몸의 부품 자체는 망가지지 않았기 때문에, 상황에 따라 발기가 되는(수면 중이나 아침 발기가 남아 있는) 것이 단서가 됩니다. 기질성(나이가 들수록 증가): 동맥경화나 당뇨병으로 혈관 안쪽(내피)이 손상되어 NO가 나오기 어렵고 혈액도 흐르기 어려워지는 유형. 공원에 방치된 고무호스가 굳어지는 것처럼, 굳어진 혈관은 쉽게 열리지 않습니다. 혈관이 원인인 ED는 심장이나 뇌 혈관의 병보다 몇 년 먼저 나타날 수 있어, 전신 혈관의 '조기 경고'로서 진료를 받는 계기가 됩니다.",
      "es": "Psicógeno (más frecuente en hombres jóvenes): la tensión, la ansiedad y el estrés mantienen dominante el lado simpático, así que los vasos no se abren. La maquinaria en sí está intacta, por lo que aún puede haber erecciones en algunas situaciones (durante el sueño o al despertar), una pista útil. Orgánico (aumenta con la edad): la aterosclerosis y la diabetes dañan el revestimiento interno de los vasos (el endotelio), así que se libera menos NO y la sangre fluye con más dificultad. Como una manguera de goma dejada en un parque que se ha endurecido, un vaso endurecido ya no se abre fácilmente. La disfunción eréctil de causa vascular puede aparecer varios años antes que la enfermedad de los vasos del corazón o del cerebro, por lo que sirve como «alerta temprana» de toda la circulación y como motivo para consultar al médico.",
      "fr": "Psychogène (plus fréquent chez les hommes jeunes) : la tension, l'anxiété et le stress maintiennent la dominance du côté sympathique, donc les vaisseaux ne s'ouvrent pas. Le mécanisme lui-même est intact, donc des érections peuvent encore survenir dans certaines situations (pendant le sommeil ou au réveil) — un indice utile. Organique (augmente avec l'âge) : l'athérosclérose et le diabète abîment la paroi interne des vaisseaux (l'endothélium), donc moins de NO est libéré et le sang circule moins facilement. Comme un tuyau en caoutchouc laissé dans un parc devenu rigide, un vaisseau durci ne s'ouvre plus facilement. La dysfonction érectile d'origine vasculaire peut apparaître plusieurs années avant la maladie des vaisseaux du cœur ou du cerveau : c'est un « signal d'alerte précoce » pour toute la circulation, et une raison de consulter.",
      "zh": "心理性（在年轻一代中较常见）：紧张、焦虑和压力使交感神经占主导，血管无法打开。这类情况身体部件本身没有损坏，因此在某些情况下仍能勃起（睡眠中或晨勃保留）是一个参考线索。器质性（随年龄增长而增多）：动脉硬化或糖尿病损伤血管内层（内皮），NO释放减少，血液也更难流动。就像放在公园里变硬的橡胶水管，硬化的血管不再容易打开。血管原因引起的ED可能比心脏或脑血管疾病早出现数年，因此它是全身血管的\"早期警告\"，也是就诊的契机。",
      "zht": "心理性（在年輕一代中較常見）：緊張、焦慮和壓力使交感神經佔主導，血管無法打開。這類情況身體部件本身沒有損壞，因此在某些情況下仍能勃起（睡眠中或晨勃保留）是一個參考線索。器質性（隨年齡增長而增多）：動脈硬化或糖尿病損傷血管內層（內皮），NO釋放減少，血液也更難流動。就像放在公園裡變硬的橡膠水管，硬化的血管不再容易打開。血管原因引起的ED可能比心臟或腦血管疾病早出現數年，因此它是全身血管的「早期警告」，也是就診的契機。",
      "pt": "Psicogênico (mais comum em homens jovens): tensão, ansiedade e estresse mantêm o lado simpático dominante, então os vasos não se abrem. O mecanismo em si está intacto, por isso ereções ainda podem ocorrer em algumas situações (durante o sono ou ao acordar) — uma pista útil. Orgânico (aumenta com a idade): a aterosclerose e o diabetes danificam o revestimento interno dos vasos (o endotélio), então menos NO é liberado e o sangue flui com mais dificuldade. Como uma mangueira de borracha deixada em um parque que endureceu, um vaso endurecido já não se abre facilmente. A disfunção eréctil de causa vascular pode aparecer vários anos antes da doença dos vasos do coração ou do cérebro, servindo como um «alerta precoce» para toda a circulação — e um motivo para procurar um médico.",
      "de": "Psychogen (bei jüngeren Männern häufiger): Anspannung, Angst und Stress lassen die sympathische Seite dominieren, sodass sich die Gefäße nicht öffnen. Die Maschinerie selbst ist intakt, daher können Erektionen in manchen Situationen weiterhin auftreten (im Schlaf oder beim Aufwachen) — ein nützlicher Hinweis. Organisch (nimmt mit dem Alter zu): Arteriosklerose und Diabetes schädigen die Innenwand der Gefäße (das Endothel), sodass weniger NO freigesetzt wird und das Blut schlechter fließt. Wie ein im Park liegengelassener Gummischlauch, der steif geworden ist, öffnet sich ein verhärtetes Gefäß nicht mehr leicht. Gefäßbedingte ED kann mehrere Jahre vor Erkrankungen der Herz- oder Hirngefäße auftreten und dient damit als „Frühwarnung“ für den gesamten Kreislauf — und als Grund, einen Arzt aufzusuchen.",
      "it": "Psicogeno (più comune negli uomini giovani): tensione, ansia e stress mantengono dominante il lato simpatico, così i vasi non si aprono. Il meccanismo in sé è intatto, quindi le erezioni possono ancora verificarsi in alcune situazioni (durante il sonno o al risveglio) — un indizio utile. Organico (aumenta con l'età): aterosclerosi e diabete danneggiano il rivestimento interno dei vasi (l'endotelio), così viene rilasciato meno NO e il sangue scorre con più difficoltà. Come un tubo di gomma lasciato in un parco che si è irrigidito, un vaso indurito non si apre più facilmente. La disfunzione erettile di causa vascolare può comparire diversi anni prima delle malattie dei vasi del cuore o del cervello: è un «avviso precoce» per l'intera circolazione, e un motivo per rivolgersi a un medico."
    },
    "note": {
      "ja": "ED治療薬（シルデナフィルなどのPDE5阻害薬）は処方薬で、このガイドが扱う市販薬の範囲外。日本・カナダ・米国では医師の処方が必要。狭心症などに使う硝酸薬（ニトログリセリン等）と一緒に使うと血圧が大きく下がって危険なため併用は禁忌——飲み合わせは必ず医師・薬剤師に伝えること。インターネットの個人輸入品には偽造品が混ざることが公的に警告されており、成分の分からないものは使わない。EDは糖尿病や心血管の病気の最初のサインのこともあるので、薬の前にまず受診を。",
      "en": "ED medicines (PDE5 inhibitors such as sildenafil) are prescription-only and outside the over-the-counter scope of this guide; a doctor's prescription is required in Japan, Canada and the US. They must never be combined with nitrate medicines used for chest pain (such as nitroglycerin): together they can lower blood pressure dangerously, so the combination is contraindicated — always tell your doctor or pharmacist everything you take. Official warnings note that products sold via personal-import websites may be counterfeit; do not use anything of unknown content. ED can also be the first sign of diabetes or cardiovascular disease, so see a doctor before reaching for medicine.",
      "ko": "ED 치료제(실데나필 등의 PDE5 억제제)는 처방약으로, 이 가이드가 다루는 일반의약품의 범위 밖에 있습니다. 일본·캐나다·미국에서는 의사의 처방이 필요합니다. 협심증 등에 사용하는 질산염 제제(니트로글리세린 등)와 함께 사용하면 혈압이 크게 떨어져 위험하므로 병용은 금기——복용 중인 약은 반드시 의사·약사에게 알리세요. 인터넷 개인 수입품에는 위조품이 섞일 수 있다고 공적으로 경고되어 있으니, 성분을 알 수 없는 것은 사용하지 마세요. ED는 당뇨병이나 심혈관 질환의 첫 신호일 수도 있으므로, 약보다 먼저 진료를 받으세요.",
      "es": "Los medicamentos para la disfunción eréctil (inhibidores de la PDE5 como el sildenafilo) son de prescripción y quedan fuera del ámbito de venta libre de esta guía; se requiere receta médica en Japón, Canadá y EE. UU. Nunca deben combinarse con nitratos usados para el dolor torácico (como la nitroglicerina): juntos pueden bajar la presión arterial peligrosamente, por lo que la combinación está contraindicada — informe siempre a su médico o farmacéutico de todo lo que toma. Las advertencias oficiales señalan que los productos vendidos por sitios de importación personal pueden ser falsificados; no use nada de contenido desconocido. La disfunción eréctil también puede ser el primer signo de diabetes o enfermedad cardiovascular, así que consulte a un médico antes de recurrir a medicamentos.",
      "fr": "Les médicaments contre la dysfonction érectile (inhibiteurs de la PDE5 comme le sildénafil) sont délivrés uniquement sur ordonnance et sortent du cadre en vente libre de ce guide ; une ordonnance est requise au Japon, au Canada et aux États-Unis. Ils ne doivent jamais être associés aux dérivés nitrés utilisés pour les douleurs thoraciques (comme la nitroglycérine) : ensemble, ils peuvent faire chuter dangereusement la tension, l'association est donc contre-indiquée — dites toujours à votre médecin ou pharmacien tout ce que vous prenez. Les avertissements officiels signalent que les produits vendus via des sites d'importation personnelle peuvent être contrefaits ; n'utilisez rien au contenu inconnu. La dysfonction érectile peut aussi être le premier signe d'un diabète ou d'une maladie cardiovasculaire : consultez un médecin avant de penser aux médicaments.",
      "zh": "ED治疗药（如西地那非等PDE5抑制剂）为处方药，不在本指南的非处方药范围内；在日本、加拿大和美国都需要医生处方。绝不能与用于胸痛的硝酸酯类药物（如硝酸甘油）合用：两者合用可使血压危险地大幅下降，属于禁忌——务必把正在服用的所有药物告诉医生或药剂师。官方警告指出，通过个人进口网站购买的产品可能为假药；成分不明的东西不要使用。ED也可能是糖尿病或心血管疾病的第一个信号，因此在用药之前应先就诊。",
      "zht": "ED治療藥（如西地那非等PDE5抑制劑）為處方藥，不在本指南的非處方藥範圍內；在日本、加拿大和美國都需要醫生處方。絕不能與用於胸痛的硝酸酯類藥物（如硝酸甘油）合用：兩者合用可使血壓危險地大幅下降，屬於禁忌——務必把正在服用的所有藥物告訴醫生或藥劑師。官方警告指出，通過個人進口網站購買的產品可能為假藥；成分不明的東西不要使用。ED也可能是糖尿病或心血管疾病的第一個信號，因此在用藥之前應先就診。",
      "pt": "Os medicamentos para disfunção eréctil (inibidores da PDE5, como o sildenafil) são sujeitos a receita e estão fora do âmbito de venda livre deste guia; é necessária receita médica no Japão, no Canadá e nos EUA. Nunca devem ser combinados com nitratos usados para dor no peito (como a nitroglicerina): juntos podem baixar a pressão arterial perigosamente, por isso a combinação é contraindicada — informe sempre o seu médico ou farmacêutico de tudo o que toma. Avisos oficiais observam que produtos vendidos por sites de importação pessoal podem ser falsificados; não use nada de conteúdo desconhecido. A disfunção eréctil também pode ser o primeiro sinal de diabetes ou doença cardiovascular, por isso consulte um médico antes de recorrer a medicamentos.",
      "de": "ED-Medikamente (PDE5-Hemmer wie Sildenafil) sind verschreibungspflichtig und liegen außerhalb des rezeptfreien Rahmens dieses Ratgebers; in Japan, Kanada und den USA ist ein ärztliches Rezept erforderlich. Sie dürfen niemals mit Nitraten gegen Brustschmerzen (wie Nitroglycerin) kombiniert werden: Gemeinsam können sie den Blutdruck gefährlich senken, die Kombination ist daher kontraindiziert — sagen Sie Ihrem Arzt oder Apotheker immer alles, was Sie einnehmen. Offizielle Warnungen weisen darauf hin, dass Produkte von Eigenimport-Websites gefälscht sein können; verwenden Sie nichts mit unbekanntem Inhalt. ED kann auch das erste Zeichen von Diabetes oder Herz-Kreislauf-Erkrankungen sein — suchen Sie daher einen Arzt auf, bevor Sie zu Medikamenten greifen.",
      "it": "I farmaci per la disfunzione erettile (inibitori della PDE5 come il sildenafil) sono soggetti a prescrizione e sono fuori dall'ambito da banco di questa guida; serve la ricetta medica in Giappone, Canada e Stati Uniti. Non devono mai essere associati ai nitrati usati per il dolore toracico (come la nitroglicerina): insieme possono abbassare pericolosamente la pressione, quindi l'associazione è controindicata — dite sempre al medico o al farmacista tutto ciò che assumete. Gli avvisi ufficiali segnalano che i prodotti venduti tramite siti di importazione personale possono essere contraffatti; non usate nulla dal contenuto sconosciuto. La disfunzione erettile può anche essere il primo segno di diabete o malattie cardiovascolari, quindi rivolgetevi a un medico prima di pensare ai farmaci."
    },
    "traps": [
      {
        "ja": "「興奮（交感神経）で勃起する」は逆。勃起は副交感神経＝リラックス側の働きで、緊張はむしろ妨げる",
        "en": "\"Arousal (sympathetic nerves) causes erections\" is backwards. Erections are driven by the parasympathetic — relaxing — side; tension actually works against them",
        "ko": "'흥분(교감신경)으로 발기한다'는 반대입니다. 발기는 부교감신경=이완 측의 작용이며, 긴장은 오히려 방해합니다",
        "es": "«La excitación (nervios simpáticos) causa la erección» es al revés. Las erecciones las impulsa el lado parasimpático, el de la relajación; la tensión en realidad las obstaculiza",
        "fr": "« L'excitation (nerfs sympathiques) provoque l'érection » est l'inverse. Les érections sont l'œuvre du côté parasympathique, celui de la détente ; la tension les gêne au contraire",
        "zh": "\"兴奋（交感神经）导致勃起\"的说法正好相反。勃起由副交感神经即放松一侧驱动；紧张反而会妨碍它",
        "zht": "「興奮（交感神經）導致勃起」的說法正好相反。勃起由副交感神經即放鬆一側驅動；緊張反而會妨礙它",
        "pt": "«A excitação (nervos simpáticos) causa a ereção» é o contrário. As ereções são impulsionadas pelo lado parassimpático, o do relaxamento; a tensão na verdade as atrapalha",
        "de": "„Erregung (Sympathikus) verursacht die Erektion“ ist verkehrt. Erektionen werden von der parasympathischen — entspannenden — Seite angetrieben; Anspannung wirkt ihnen entgegen",
        "it": "«L'eccitazione (nervi simpatici) causa l'erezione» è il contrario. Le erezioni sono guidate dal lato parasimpatico, quello del rilassamento; la tensione in realtà le ostacola"
      },
      {
        "ja": "若い人のEDは「年のせい」ではない。多くは緊張・ストレス側。ただし若くても血管やホルモンなどの器質性はありうるので、続く場合は受診を",
        "en": "ED in young men is not \"just age\". It is usually on the tension/stress side — but organic causes (vessels, hormones) are possible at any age, so get checked if it persists",
        "ko": "젊은 사람의 ED는 '나이 탓'이 아닙니다. 대부분은 긴장·스트레스 쪽입니다. 다만 젊어도 혈관이나 호르몬 등 기질성이 있을 수 있으니, 계속되면 진료를 받으세요",
        "es": "La disfunción eréctil en hombres jóvenes no es «cosa de la edad». Suele estar del lado de la tensión y el estrés, pero las causas orgánicas (vasos, hormonas) son posibles a cualquier edad: consulte si persiste",
        "fr": "La dysfonction érectile chez les jeunes n'est pas « une question d'âge ». Elle est le plus souvent du côté tension/stress, mais des causes organiques (vaisseaux, hormones) sont possibles à tout âge : consultez si cela persiste",
        "zh": "年轻人的ED不是\"上了年纪\"。多数属于紧张、压力一侧；但任何年龄都可能有器质性原因（血管、激素等），若持续应就诊",
        "zht": "年輕人的ED不是「上了年紀」。多數屬於緊張、壓力一側；但任何年齡都可能有器質性原因（血管、激素等），若持續應就診",
        "pt": "A disfunção eréctil em jovens não é «coisa da idade». Geralmente está do lado da tensão e do estresse, mas causas orgânicas (vasos, hormônios) são possíveis em qualquer idade: procure avaliação se persistir",
        "de": "ED bei jungen Männern ist nicht „einfach das Alter“. Sie liegt meist auf der Anspannungs-/Stressseite — aber organische Ursachen (Gefäße, Hormone) sind in jedem Alter möglich; bei Anhalten abklären lassen",
        "it": "La disfunzione erettile nei giovani non è «questione di età». Di solito è dal lato tensione/stress, ma cause organiche (vasi, ormoni) sono possibili a qualsiasi età: fatevi valutare se persiste"
      },
      {
        "ja": "ED治療薬を飲めば自動で勃起するわけではない。性的刺激でNOが出て初めて効く（添付文書の説明どおり）",
        "en": "ED medicine does not produce an erection by itself. It works only when sexual stimulation triggers NO release (as the official label explains)",
        "ko": "ED 치료제를 먹는다고 자동으로 발기하는 것은 아닙니다. 성적 자극으로 NO가 나와야 비로소 효과가 있습니다(첨부문서의 설명대로)",
        "es": "El medicamento para la disfunción eréctil no produce una erección por sí solo. Solo actúa cuando la estimulación sexual desencadena la liberación de NO (como explica el prospecto oficial)",
        "fr": "Le médicament contre la dysfonction érectile ne provoque pas d'érection à lui seul. Il n'agit que lorsque la stimulation sexuelle déclenche la libération de NO (comme l'explique la notice officielle)",
        "zh": "ED治疗药并不会自行引起勃起。只有当性刺激引发NO释放时它才起效（如官方说明书所述）",
        "zht": "ED治療藥並不會自行引起勃起。只有當性刺激引發NO釋放時它才起效（如官方說明書所述）",
        "pt": "O medicamento para disfunção eréctil não produz uma ereção por si só. Ele só atua quando a estimulação sexual desencadeia a liberação de NO (como explica a bula oficial)",
        "de": "Ein ED-Medikament erzeugt keine Erektion von selbst. Es wirkt nur, wenn sexuelle Stimulation die NO-Freisetzung auslöst (wie die offizielle Packungsbeilage erklärt)",
        "it": "Il farmaco per la disfunzione erettile non produce un'erezione da solo. Agisce solo quando la stimolazione sessuale innesca il rilascio di NO (come spiega il foglietto ufficiale)"
      }
    ],
    "src": {
      "ja": "StatPearls『Physiology, Erection』『Erectile Dysfunction』（NCBI Bookshelf）／ 米国FDA承認添付文書（シルデナフィル、DailyMed）／ 厚生労働省：医薬品の個人輸入に関する注意喚起",
      "en": "StatPearls, \"Physiology, Erection\" and \"Erectile Dysfunction\" (NCBI Bookshelf) / FDA-approved drug label for sildenafil (DailyMed) / Japan Ministry of Health, Labour and Welfare: cautions on personal import of medicines",
      "ko": "StatPearls 『Physiology, Erection』『Erectile Dysfunction』(NCBI Bookshelf) / 미국 FDA 승인 첨부문서(실데나필, DailyMed) / 일본 후생노동성: 의약품 개인 수입에 관한 주의 환기",
      "es": "StatPearls, «Physiology, Erection» y «Erectile Dysfunction» (NCBI Bookshelf) / Prospecto aprobado por la FDA para sildenafilo (DailyMed) / Ministerio de Salud, Trabajo y Bienestar de Japón: advertencias sobre la importación personal de medicamentos",
      "fr": "StatPearls, « Physiology, Erection » et « Erectile Dysfunction » (NCBI Bookshelf) / Notice approuvée par la FDA pour le sildénafil (DailyMed) / Ministère japonais de la Santé, du Travail et des Affaires sociales : mises en garde sur l'importation personnelle de médicaments",
      "zh": "StatPearls《Physiology, Erection》《Erectile Dysfunction》（NCBI Bookshelf）／ 美国FDA批准说明书（西地那非，DailyMed）／ 日本厚生劳动省：关于个人进口药品的注意事项",
      "zht": "StatPearls《Physiology, Erection》《Erectile Dysfunction》（NCBI Bookshelf）／ 美國FDA批准說明書（西地那非，DailyMed）／ 日本厚生勞動省：關於個人進口藥品的注意事項",
      "pt": "StatPearls, «Physiology, Erection» e «Erectile Dysfunction» (NCBI Bookshelf) / Bula aprovada pela FDA para sildenafil (DailyMed) / Ministério da Saúde, Trabalho e Bem-Estar do Japão: avisos sobre importação pessoal de medicamentos",
      "de": "StatPearls, „Physiology, Erection“ und „Erectile Dysfunction“ (NCBI Bookshelf) / FDA-zugelassene Fachinformation für Sildenafil (DailyMed) / Japanisches Ministerium für Gesundheit, Arbeit und Soziales: Hinweise zum Eigenimport von Arzneimitteln",
      "it": "StatPearls, «Physiology, Erection» e «Erectile Dysfunction» (NCBI Bookshelf) / Foglio illustrativo approvato dalla FDA per il sildenafil (DailyMed) / Ministero giapponese della Salute, del Lavoro e del Welfare: avvertenze sull'importazione personale di medicinali"
    }
  },
  {
    "en": "Dosage forms — why tablets, OD tablets, extended-release and suppositories exist",
    "id": "dosage-forms",
    "mech": {
      "en": "A dosage form is engineering: it controls when, where and how fast the ingredient is absorbed. A plain tablet dissolves in the stomach. An enteric-coated tablet survives stomach acid and dissolves in the intestine to protect the ingredient. An extended-release tablet releases the drug slowly to keep the effect going. An orally disintegrating (OD) tablet melts with saliva, so it can be taken without water. A suppository delivers the drug through the rectum when swallowing is impossible or nausea is present. Eye drops and inhalers exist to deliver the drug directly to the site that needs it.",
      "ja": "薬の形（剤形）は、成分を「いつ・どこで・どの速さで」吸収させるかを設計した結果です。普通の錠剤は胃で溶けて吸収されます。腸溶錠は胃酸で壊れる成分を守るため腸で溶けるコーティングがされ、徐放錠は成分をゆっくり放出して効き目を長く保ちます。OD錠（口腔内崩壊錠）は口の水分で溶けるので水なしで飲め、坐薬は飲めないときや吐き気があるとき、直腸から吸収させるための形です。点眼薬や吸入薬は、効かせたい場所に直接届けるためにあります。"
    },
    "note": {
      "en": "The per-form instructions on this guide's ingredient pages are the flip side of this design. Suppositories often need refrigeration and eye drops expire quickly after opening — storage and handling rules change with the form because the form is part of the design.",
      "ja": "このガイドの成分ページにある「剤形ごとの飲み方」は、この設計の裏返しです。坐薬は冷蔵保存のものが多く、点眼薬は開封後の期限が短い——形ごとに保管と使い方の注意が変わるのも、剤形が設計の一部だからです。"
    },
    "src": {
      "en": "FDA-approved labels via DailyMed (dosage forms and administration) / PMDA package inserts / this guide's own FORMHOW data",
      "ja": "米国FDA 添付文書（DailyMed）の剤形・用法記載／ PMDA 医薬品添付文書の剤形欄／ このガイド FORMHOW データの整理"
    },
    "tag": {
      "en": "Reading medicines",
      "ja": "薬の読み方"
    },
    "title": {
      "en": "Dosage forms — why tablets, OD tablets, extended-release and suppositories exist",
      "ja": "剤形の違い — なぜ錠剤・OD錠・徐放・坐薬があるのか"
    },
    "traps": [
      {
        "en": "\"Extended-release means strong, so I'll split it\" is wrong — splitting destroys the release mechanism",
        "ja": "「徐放錠は強い薬だから半分に割って調整」は誤り。割ると徐放の仕組みが壊れる"
      },
      {
        "en": "\"OD tablets must not be taken with water\" is wrong — water is fine; they simply don't require it",
        "ja": "「OD錠は水で飲んではいけない」は誤り。水で飲んでも問題ない（水なしでも飲める、という意味）"
      },
      {
        "en": "\"Suppositories are for children\" is wrong — they are an absorption route also used for adults who cannot swallow or are vomiting",
        "ja": "「坐薬は子どもの薬」は誤り。飲めない・吐く成人にも使う、吸収経路の選択肢"
      }
    ],
    "two": {
      "en": "Forms you must not crush: extended-release and enteric-coated tablets. Crushing an extended-release tablet can release a whole day's dose at once; crushing an enteric coating exposes the ingredient to stomach acid or the stomach to the ingredient. If swallowing is hard, ask the pharmacist before crushing — the same ingredient often exists in another form. Only tablets with a score line are designed to be split.",
      "ja": "噛み砕いてはいけない形：徐放錠と腸溶錠は、砕くと設計が壊れます。徐放錠を砕くと1日分が一気に吸収されて危険なことがあり、腸溶錠を砕くと胃酸で成分が壊れたり胃を荒らしたりします。飲みにくいときは、砕く前に薬剤師へ（同じ成分で別の剤形があることが多い）。半分に割るための線（割線）がある錠剤だけが、分割を想定されています。"
    },
    "twoLabel": {
      "en": "Common forms, and why each has its shape",
      "ja": "代表的な剤形と、その形である理由"
    }
  },
  {
    "en": "Reading lab values — what HbA1c, CRP, eGFR and LDL actually measure",
    "id": "lab-values",
    "mech": {
      "en": "A lab value measures the amount of some substance in blood or urine to infer how an organ is doing. HbA1c is the share of haemoglobin with sugar attached, reflecting average blood glucose over the past 1–2 months (today's meals do not move it). CRP is a protein the liver makes when there is inflammation somewhere — it tells you inflammation exists, not where. eGFR is an estimate of the kidneys' filtering capacity, calculated from creatinine. LDL cholesterol is the risk-side lipid for arterial disease. None of these names a disease alone; each is read together with symptoms and other tests.",
      "ja": "検査値は「体のどこかから出てくる物質の量」を測って、臓器の働きを間接的に推し測る道具です。HbA1cは赤血球のヘモグロビンに付いた糖の割合で、過去1〜2か月の平均血糖を映します（その日の食事では動きません）。CRPは炎症があると肝臓が作るタンパクで、「どこかに炎症がある」ことは分かりますが場所までは特定しません。eGFRはクレアチニンの値から計算した腎臓のろ過能力の推定値。LDLコレステロールは動脈硬化のリスク側の脂質です。どれも単独で病名を決めるのではなく、症状や他の検査と合わせて読むものです。"
    },
    "note": {
      "en": "Lab values and medicines are connected. When kidney function (eGFR) falls, drugs cleared by the kidneys may need dose adjustment; liver enzymes (AST, ALT) are often measured to watch a medicine's effect on the liver. Frequently the point is not \"taking medicine for a number\" but \"using numbers to take medicine safely.\"",
      "ja": "薬と検査値は無関係ではありません。腎機能（eGFR）が下がると、腎臓から出ていく薬は量の調整が必要になりますし、肝臓の数値（AST・ALT）は薬の影響を見るためにも測られます。「検査値のために薬を飲む」のではなく、「薬を安全に使うために検査値を見る」場面が多いのです。"
    },
    "src": {
      "en": "MedlinePlus — Laboratory Tests (US National Library of Medicine) / CDC — Diabetes and A1C",
      "ja": "MedlinePlus — Laboratory Tests（米国国立医学図書館）／ CDC — 糖尿病とA1Cの解説"
    },
    "tag": {
      "en": "Reading test results",
      "ja": "検査の読み方"
    },
    "title": {
      "en": "Reading lab values — what HbA1c, CRP, eGFR and LDL actually measure",
      "ja": "検査値の読み方 — HbA1c・CRP・eGFR・LDLは何を見ているか"
    },
    "traps": [
      {
        "en": "\"Yesterday's meal raised my HbA1c\" is wrong — it reflects the average of the past 1–2 months",
        "ja": "「HbA1cは昨日の食事で上がる」は誤り。映すのは過去1〜2か月の平均"
      },
      {
        "en": "\"High CRP means bacterial infection\" is wrong — viruses, injuries and autoimmune inflammation raise it too",
        "ja": "「CRPが高い＝細菌感染」は誤り。ウイルス感染やケガ、自己免疫の炎症でも上がる"
      },
      {
        "en": "\"Inside the range = healthy, outside = disease\" is wrong — the range is a statistical band covering about 95% of healthy people",
        "ja": "「基準範囲内なら全て正常、範囲外なら病気」は誤り。範囲は健康な人の約95%が入る統計的な幅"
      }
    ],
    "two": {
      "en": "A reference range is the interval containing about 95% of healthy people — not a line between safe and dangerous. Some healthy people sit just outside it, and some in-range changes still matter. What counts is the change from your previous result and why the test was ordered. Ranges also differ slightly between laboratories and methods, so read your result against the range printed on your own report.",
      "ja": "基準範囲は「健康な人の多く（約95%）が入る範囲」であって、安全と危険の境界線ではありません。範囲をわずかに外れた健康な人もいれば、範囲内でも注意が要る変化もあります。大切なのは1回の値より「前回からの変化」と「なぜその検査をしたか」です。また基準範囲は検査機関や測定法で少しずつ違うため、結果票に印刷された範囲で読むのが原則です。"
    },
    "twoLabel": {
      "en": "How to read a reference range",
      "ja": "「基準範囲」をどう読むか"
    }
  },
  {
    "en": "How to read a package insert and label — indications, dosage, contraindications",
    "id": "reading-leaflet",
    "mech": {
      "en": "Medicine information follows a fixed layout. On an OTC box or label, the skeleton is: indications (what it treats), directions (how much, how often), and warnings (do not use / ask a doctor). A prescription package insert is the formal document for professionals, with separate headings for contraindications (who must never use it), indications, dosage, interactions and side effects. The practical trick: first check whether your own situation — pregnancy, breastfeeding, conditions, other medicines — appears under contraindications or cautions.",
      "ja": "薬の情報は、決まった並びで書かれています。市販薬の箱・ラベルでは「効能・効果（何に効くか）」「用法・用量（何回・いくつ）」「使用上の注意（してはいけないこと・相談すること）」が骨格です。処方薬の添付文書は医療者向けの正式文書で、「禁忌（絶対に使ってはいけない人）」「効能又は効果」「用法及び用量」「相互作用」「副作用」が独立した見出しで並びます。読み方のコツは、まず自分の条件（妊娠・授乳、持病、併用薬）が「禁忌」と「注意」に触れていないかを確認することです。"
    },
    "note": {
      "en": "Japan's package inserts are publicly searchable on the PMDA website, and US approved labels are published on DailyMed. This guide's ingredient pages are built on those primary documents — when a summary online disagrees with the insert, the insert wins.",
      "ja": "日本の添付文書はPMDAのサイトで誰でも検索でき、米国の承認ラベルはDailyMedで公開されています。このガイドの成分ページの情報も、こうした一次文書を土台にしています。「ネットのまとめ」と食い違うときは、添付文書が正です。"
    },
    "src": {
      "en": "PMDA package-insert search and writing standards / FDA DailyMed approved labels",
      "ja": "PMDA 医薬品添付文書の検索・記載要領／ 米国FDA DailyMed（承認ラベル）"
    },
    "tag": {
      "en": "Reading medicines",
      "ja": "薬の読み方"
    },
    "title": {
      "en": "How to read a package insert and label — indications, dosage, contraindications",
      "ja": "添付文書・薬のラベルの読み方 — 効能・用法・禁忌はどこを見る"
    },
    "traps": [
      {
        "en": "\"My symptom is close to the indication, so it should work\" is wrong — indications declare the approved scope",
        "ja": "「効能に近い症状だから効くはず」は誤り。効能は承認された範囲の宣言"
      },
      {
        "en": "\"A listed side effect will definitely happen\" is wrong — the rule is to list everything, including the very rare",
        "ja": "「副作用欄に書いてある症状は必ず出る」は誤り。まれなものも含めて全部載せるのがルール"
      },
      {
        "en": "\"Contraindications are just cautions for the elderly\" is wrong — they are absolute: people meeting the condition must not use the drug",
        "ja": "「禁忌は高齢者向けの注意」は誤り。禁忌は年齢を問わず、その条件の人は使ってはいけないという宣言"
      }
    ],
    "two": {
      "en": "\"Listed in the indications\" does not guarantee it fits your case — the same headache has many causes, and the indications state the approved scope. The side-effects section mixes common effects with extremely rare ones; read it together with the frequency information rather than fearing the list itself. If a listed symptom actually happens to you, take the document to your pharmacist or doctor.",
      "ja": "「効能に書いてある＝自分の症状にも効く」とは限りません。同じ頭痛でも原因は違い、効能は承認された範囲を書いたものです。また「副作用」欄に並ぶ症状は、頻度が高いものから極めてまれなものまで混ざって書かれています。並んでいること自体に怯えるのではなく、頻度の表示とセットで読むのが読み方です。気になる症状が実際に起きたら、文書を持って薬剤師・医師へ。"
    },
    "twoLabel": {
      "en": "OTC labels vs prescription package inserts",
      "ja": "市販薬のラベルと、処方薬の添付文書の違い"
    }
  },
  {
    "en": "Types of pain — why the same word \"pain\" needs different medicines",
    "id": "pain-types",
    "mech": {
      "en": "Pain is not one thing. Pain from a cut or bruise (nociceptive pain) is picked up by damage sensors in the tissue, usually with inflammation — this is where anti-inflammatory painkillers such as NSAIDs work. The burning, tingling pain after shingles or in diabetic neuropathy (neuropathic pain) comes from damaged nerves themselves; ordinary painkillers often fail, and a different class that calms nerve excitability is used. Visceral pain comes from inner organs, and for cramping pain an antispasmodic is an option. \"The painkiller didn't work\" is often a mismatch of type, not of strength.",
      "ja": "痛みは1種類ではありません。切り傷や打ち身の痛み（侵害受容性疼痛）は、組織の傷をセンサー（侵害受容器）が拾う痛みで、炎症を伴うことが多く、NSAIDsなどの抗炎症の痛み止めが効きます。帯状疱疹のあとのピリピリや糖尿病のしびれ痛（神経障害性疼痛）は、神経そのものの障害による痛みで、普通の痛み止めが効きにくく、神経の興奮を抑える別の系統の薬が使われます。内臓痛は胃腸などの内側の痛みで、けいれん性の痛みには鎮痙薬という選択肢があります。「痛み止めが効かない」は、薬の強さより種類のミスマッチが原因のことがあります。"
    },
    "note": {
      "en": "OTC medicines mainly cover nociceptive pain. Neuropathic-pain medicines are prescription-only, and taking more OTC painkiller does not get you closer. When a painkiller keeps failing, the right move is reviewing the type — that means a consultation — not raising the dose.",
      "ja": "市販薬で扱えるのは主に侵害受容性疼痛の範囲です。神経障害性疼痛に使う薬は処方が前提で、市販の痛み止めを増量しても近づけません。「痛み止めを飲んでも効かない痛み」が続くときは、量を増やす前に種類の見直し（＝受診）が正解です。"
    },
    "src": {
      "en": "StatPearls, \"Pain Pathways\" and \"Neuropathic Pain\" (NCBI Bookshelf) / IASP pain classification",
      "ja": "StatPearls『Pain Pathways』『Neuropathic Pain』（NCBI Bookshelf）／ 国際疼痛学会（IASP）の痛みの分類"
    },
    "tag": {
      "en": "How the body works",
      "ja": "体の仕組み"
    },
    "title": {
      "en": "Types of pain — why the same word \"pain\" needs different medicines",
      "ja": "痛みの種類 — 同じ「痛い」でも薬が違う理由"
    },
    "traps": [
      {
        "en": "\"If it doesn't work I need a stronger one\" is wrong — it may be the wrong type, not a weak dose",
        "ja": "「痛み止めが効かない＝もっと強い薬が要る」は誤り。種類の違いで効かないことがある"
      },
      {
        "en": "\"Rest and painkillers will fix nerve pain too\" is wrong — neuropathic pain needs a different class of medicine",
        "ja": "「湿布や痛み止めで様子を見れば神経の痛みも治る」は誤り。神経障害性疼痛は別の系統の薬が要る"
      },
      {
        "en": "\"Stronger pain means a worse injury\" is wrong — visceral and nerve pain can be severe with no visible damage",
        "ja": "「痛みの強さとケガの重さは比例する」は誤り。内臓痛や神経の痛みは、見た目の傷と無関係に強く出る"
      }
    ],
    "two": {
      "en": "Clues to tell them apart: neuropathic pain is described as burning, electric shocks, or pain from a light touch. Nociceptive pain throbs or aches, is well localised, and worsens with movement. Visceral pain is vague in location and may come with nausea or cold sweat. The words a patient uses lead directly to the choice of medicine.",
      "ja": "見分けの手がかり：神経障害性疼痛は「焼けるような」「電気が走る」「触れただけでも痛い」という表現と結びつきます。侵害受容性疼痛は「ずきずき」「うずく」で、場所がはっきりし、動かすと悪化するのが典型です。内臓痛は場所がぼんやりして、吐き気や冷汗を伴うことがあります。表現の違いが、そのまま薬の選択の違いにつながります。"
    },
    "twoLabel": {
      "en": "Three kinds of pain (nociceptive, neuropathic, visceral)",
      "ja": "3つの痛み（侵害受容性・神経障害性・内臓痛）"
    }
  },
  {
    "en": "Medicines with food and drink — grapefruit, natto, alcohol",
    "id": "food-interactions",
    "mech": {
      "en": "Food affects medicines through three main routes. (1) Blocking metabolism: compounds in grapefruit inhibit an intestinal enzyme (CYP3A4), so some medicines are not broken down and blood levels climb too high — the FDA's flagship example, and spacing the timing does not avoid it. (2) Opposing the drug's purpose: vitamin K (natto, green juices) works directly against warfarin's goal. (3) Blocking absorption: minerals such as calcium and iron bind certain antibiotics and thyroid medicines and reduce uptake. Alcohol stands apart, amplifying drowsiness, low blood sugar and liver strain across many medicines.",
      "ja": "食べ物が薬に影響する経路は主に3つあります。①代謝を止める：グレープフルーツの成分は小腸の酵素（CYP3A4）を妨げ、一部の薬が分解されず血中濃度が上がりすぎます（FDAが注意喚起する代表例で、時間を空けても避けきれません）。②効き目を打ち消す：ワルファリン服用中のビタミンK（納豆・青汁など）は、薬の目的そのものと逆向きに働きます。③吸収を邪魔する：カルシウムや鉄などのミネラルは、一部の抗菌薬や甲状腺薬とくっついて吸収を下げます。お酒は眠気・低血糖・肝臓への負担など、多くの薬の副作用を増幅する別格の存在です。"
    },
    "note": {
      "en": "This guide's Interactions tab checks medicine-versus-medicine pairs. Food interactions are also written into ingredient pages — search them for \"grapefruit,\" \"natto\" or \"alcohol.\" Supplements count too: St John's wort is known for strong interactions by moving the same metabolic enzymes.",
      "ja": "このガイドの「飲み合わせ」タブは薬同士の組み合わせを調べる道具です。食べ物との組み合わせは成分ページの注意書きにも散らばっているので、「グレープフルーツ」「納豆」「アルコール」の語で探すと見つかります。セント・ジョーンズ・ワート（西洋オトギリソウ）のようなサプリメントも、代謝酵素を動かす強い相互作用で知られます。"
    },
    "src": {
      "en": "FDA Consumer Update, \"Grapefruit Juice and Some Drugs Don't Mix\" / FDA, \"Avoiding Drug Interactions\"",
      "ja": "米国FDA Consumer Update「Grapefruit Juice and Some Drugs Don't Mix」／ 米国FDA「Avoiding Drug Interactions」"
    },
    "tag": {
      "en": "Reading medicines",
      "ja": "薬の読み方"
    },
    "title": {
      "en": "Medicines with food and drink — grapefruit, natto, alcohol",
      "ja": "薬と食べ物・飲み物 — グレープフルーツ、納豆、お酒"
    },
    "traps": [
      {
        "en": "\"Grapefruit in the morning, medicine at night\" is wrong — the enzyme effect lasts over a day",
        "ja": "「グレープフルーツは朝、薬は夜なら大丈夫」は誤り。酵素への影響は1日以上続く"
      },
      {
        "en": "\"Natto is healthy, so it's fine with warfarin\" is wrong — its vitamin K opposes the drug's purpose",
        "ja": "「納豆は体に良いから、ワルファリン中でも問題ない」は誤り。ビタミンKが薬の目的と逆に働く"
      },
      {
        "en": "\"Supplements are food, so interactions don't apply\" is wrong — enzyme-moving supplements change drug levels",
        "ja": "「サプリメントは食品だから飲み合わせは関係ない」は誤り。酵素を動かすサプリは薬の濃度を変える"
      }
    ],
    "two": {
      "en": "Whether \"just separate the timing\" works depends on the route. Absorption blocking (3) can often be managed by spacing 2–4 hours. Grapefruit's enzyme effect (1) lasts a day or more, so spacing does not solve it. Vitamin K (2) is about amount and consistency, not timing. To find which route applies to your medicine, check the interactions section of the insert, or ask a pharmacist.",
      "ja": "「時間をずらせば大丈夫」が通用するかどうかは経路で違います。吸収の邪魔（③）は、2〜4時間空けることで避けられる場合があります。一方グレープフルーツ（①）の酵素への影響は1日以上続くため、ずらしても解決しません。納豆（②）も「量と継続」の問題で、時間の問題ではありません。自分の薬がどの経路に当たるかは、添付文書の「相互作用」と薬剤師への確認が確実です。"
    },
    "twoLabel": {
      "en": "Combinations that make medicines too strong — and too weak",
      "ja": "効きすぎる組み合わせと、効かなくなる組み合わせ"
    }
  }
];
