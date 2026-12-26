/* academy-data.js — PAPERS「学術の仕組み」概念データ (2026-12-26, name-discipline-audit)
 * 論文を読むための土台——学術という仕組み自体の基礎概念を8つ置く。
 * 裏取り：査読と出版倫理は COPE（出版倫理委員会）の枠組み／インパクトファクターの
 * 功罪は DORA（サンフランシスコ宣言, 2013）／再現性の数値は Open Science Collaboration,
 * Science 2015（心理学100研究の追試で有意な再現は36%）／プレプリントは arXiv (1991)。
 * 本文は ja/en。他言語は remainder-burndown 管理（翻訳経路へ接続）。 */
window.PAPERS_ACADEMY = {
  title: { ja: "学術の仕組み", en: "How Scholarship Works" },
  lead: {
    ja: "論文を読むための土台——論文はどう生まれ、どう確かめられ、どう広がるのか。",
    en: "The ground for reading papers — how a paper is born, checked, and spread."
  },
  items: [
    {
      id: "paper",
      term: { ja: "論文とは", en: "What a paper is" },
      body: {
        ja: "論文は、新しく分かったことを世界に正式に届ける記録です。ふつう「問い→方法→結果→考察」の順に書かれ、誰が読んでも同じ手順をたどれることが求められます。この部屋の論文も、まず「つまり何が分かったの？」という結論から読めるように並んでいます。",
        en: "A paper is the formal record that delivers new knowledge to the world. It is usually written in the order question → method → results → discussion, and anyone must be able to retrace the same steps. In this room, every paper is arranged so you can start from its conclusion — what was actually found."
      }
    },
    {
      id: "peerreview",
      term: { ja: "査読", en: "Peer review" },
      body: {
        ja: "論文は、出版される前に同じ分野の専門家（査読者）に読まれ、方法や論理の穴を指摘されます。この関門が「査読」です。完璧な仕組みではありませんが、間違いが世界に出る前に止める、学術の品質管理の中心になっています。出版倫理の国際的な枠組みは COPE（出版倫理委員会）が担います。",
        en: "Before publication, a paper is read by experts in the same field — reviewers — who point out holes in its methods and logic. This gate is peer review: not a perfect system, but the centre of quality control that stops errors before they reach the world. Its international ethics framework is maintained by COPE, the Committee on Publication Ethics."
      }
    },
    {
      id: "citation",
      term: { ja: "引用と被引用", en: "Citations" },
      body: {
        ja: "新しい論文は、先行する論文を「引用」して土台にします。逆に、多くの論文から引用される論文は、それだけ分野に影響を与えた証しです。この部屋では各論文に被引用数を表示しています（出典：Semantic Scholar）。ただし引用数は人気の目安であって、正しさそのものではありません。",
        en: "A new paper builds on earlier papers by citing them. In return, a paper cited by many others has demonstrably influenced its field. This room shows each paper's citation count (source: Semantic Scholar) — a measure of influence, though never a guarantee of correctness."
      }
    },
    {
      id: "journal",
      term: { ja: "学術誌とプレプリント", en: "Journals and preprints" },
      body: {
        ja: "論文の主な発表先は学術誌（ジャーナル）です。一方、査読の前に原稿を公開する「プレプリント」もあります。arXiv（1991年開始）は物理学から広がり、速さと引き換えに「まだ確かめられていない」注意書きが要ります。速報として読むか、査読済みとして読むかで、受け取り方が変わります。",
        en: "Papers mainly appear in academic journals. Alongside them are preprints — manuscripts posted before peer review. arXiv, begun in 1991 in physics, trades speed for a caveat: not yet checked. Whether you read something as a fast report or as reviewed work changes how it should be received."
      }
    },
    {
      id: "impact",
      term: { ja: "インパクトファクター", en: "Impact factor" },
      body: {
        ja: "学術誌の影響度を、掲載論文の平均被引用数で表した指標です。便利な目安ですが、個々の論文や研究者の評価にそのまま使うことへの警告として、2013年に DORA（研究評価に関するサンフランシスコ宣言）が出されました。雑誌の数字ではなく、論文そのものの中身で判断する——この部屋の並べ方もその考えに沿っています。",
        en: "A journal's impact factor expresses its influence as the average citations of its papers. A handy yardstick — but in 2013 the San Francisco Declaration on Research Assessment (DORA) warned against using it to judge individual papers or researchers. Judge the paper itself, not the journal's number; this room's arrangement follows that idea."
      }
    },
    {
      id: "repro",
      term: { ja: "再現性", en: "Reproducibility" },
      body: {
        ja: "科学の結果は、別の研究者が同じ方法で確かめ直せることが前提です。2015年、心理学の有名な研究100本を大規模に追試した報告（Open Science Collaboration, Science誌）では、もとの実験で有意だった結果のうち追試でも有意に再現したのは36%でした。1本の論文を「確定した事実」ではなく「確かめ途中の報告」として読む姿勢が大切な理由です。",
        en: "Science assumes results can be re-checked by others using the same methods. In 2015 a large replication project (Open Science Collaboration, in Science) re-ran 100 prominent psychology studies: of the results originally significant, only 36% replicated as significant. That is why a single paper is best read as a report still being tested, not a settled fact."
      }
    },
    {
      id: "meta",
      term: { ja: "メタアナリシス", en: "Meta-analysis" },
      body: {
        ja: "同じ問いを調べた多数の研究を統計的に束ね、全体として何が言えるかを出す方法です。1本ごとの研究は小さくても、束ねることで見えてくる効果があります。医学などで使われる「エビデンスの階層」では、メタアナリシスや系統的レビューが最上位に置かれます。",
        en: "A meta-analysis statistically combines many studies of the same question to say what holds overall. Single studies may be small, but pooled together an effect can come into focus. In hierarchies of evidence used in medicine and elsewhere, meta-analyses and systematic reviews sit at the top."
      }
    },
    {
      id: "falsify",
      term: { ja: "反証可能性（科学哲学）", en: "Falsifiability (philosophy of science)" },
      body: {
        ja: "科学哲学の問い：何が科学で、何が科学でないのか。ポパーは『科学的発見の論理』（1934）で、反証可能性——「こうなったら間違いだと認める」という観察が原理的にありうること——を科学の条件としました。論文の結論を読むとき「何が見つかればこの主張は崩れるか」と問うのは、この物差しの使い方です。",
        en: "A question from the philosophy of science: what separates science from non-science? In The Logic of Scientific Discovery (1934), Popper proposed falsifiability — a claim is scientific if some possible observation could show it wrong. Reading a paper's conclusion, asking “what finding would break this claim?” is that yardstick in use."
      }
    },
    {
      id: "paradigm",
      term: { ja: "パラダイム（科学哲学）", en: "Paradigms (philosophy of science)" },
      body: {
        ja: "クーン『科学革命の構造』（1962）は、科学は少しずつ積み上がるだけでなく、枠組み（パラダイム）ごと入れ替わると説きました。通常科学の時代に説明できない異常が積もると、枠組み自体が転換します。この部屋の古い論文と新しい論文の見方が食い違うとき、その間にはパラダイム転換があったのかもしれません。",
        en: "Kuhn's The Structure of Scientific Revolutions (1962) argued that science does not only accumulate — its whole frame, the paradigm, is sometimes replaced. When anomalies pile up beyond what normal science can explain, the frame itself shifts. When an old paper and a new one in this room seem to see the world differently, a paradigm shift may lie between them."
      }
    },
    {
      id: "open",
      term: { ja: "オープンアクセス", en: "Open access" },
      body: {
        ja: "研究の成果を、誰でも無料で読める形で公開する動きです。税金や公的資金で生まれた知識を社会に返す考え方から広がりました。この部屋が論文をやさしい言葉に置き換えて届けるのも、知識への入口を広げる同じ流れの上にあります。",
        en: "Open access makes research free for anyone to read. It grew from the idea that publicly funded knowledge should return to the public. This room — retelling papers in plain words — stands in the same current: widening the doorway into knowledge."
      }
    }
  ]
};
