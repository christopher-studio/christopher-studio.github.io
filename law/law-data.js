/* law-data.js — LAW「法学の基礎」概念データ (2026-12-26, name-discipline-audit)
 * 六法と場面カードの土台——法学の基礎概念を8つ置く。各概念はこの部屋の
 * 場面カード・六法マップへ接続する。裏取り：条文番号は現行法の実物
 * （民法709条／憲法31条・38条 等）に基づく。本文は ja/en。
 * 他言語は remainder-burndown 管理（翻訳経路へ接続）。
 * 注意：これは法律を学ぶための概念整理であり、法律相談ではない（部屋の disclaimer と同じ）。 */
window.LAW_BASICS = {
  title: { ja: "法学の基礎", en: "Foundations of Law" },
  lead: {
    ja: "六法と場面カードの土台——法という仕組みの、8つの入口。",
    en: "The ground beneath the six codes and the scene cards — eight doors into how law works."
  },
  items: [
    {
      id: "what",
      term: { ja: "法とは何か", en: "What law is" },
      body: {
        ja: "法は、社会のルールの中でも、国が強制力を持って守らせるものの集まりです。道徳やマナーと違い、破れば裁判所や行政が実際に動きます。法学は、そのルールの文面・成り立ち・使い方を研究する学問。この部屋は、条文の順番ではなく暮らしの場面から法に入る図鑑です。",
        en: "Law is the set of social rules that the state enforces. Unlike morality or manners, breaking it moves real machinery — courts and authorities. Jurisprudence studies the text, origins and use of those rules. This room enters law not in the codes' order, but from scenes of everyday life."
      }
    },
    {
      id: "six",
      term: { ja: "六法", en: "The six codes" },
      body: {
        ja: "日本の法の背骨は、憲法・民法・刑法・商法・民事訴訟法・刑事訴訟法の6つの法典です。人と人の約束は民法、犯罪と刑罰は刑法、国のかたちは憲法、争いの進め方は2つの訴訟法、商いの決まりは商法。この部屋の「六法マップ」は、その全体像を1枚にしたものです。",
        en: "The backbone of Japanese law is six codes: the Constitution, the Civil Code, the Penal Code, the Commercial Code, and the two procedure codes (civil and criminal). Promises between people belong to the Civil Code, crimes and punishments to the Penal Code, the shape of the state to the Constitution. This room's Six Codes Map draws that whole structure on one sheet."
      }
    },
    {
      id: "rights",
      term: { ja: "権利と義務", en: "Rights and duties" },
      body: {
        ja: "権利と義務は裏表の関係です。「代金を払ってもらう権利」があるところには、相手の「払う義務」があります。法の文章は、誰が・誰に対して・何を要求でき、何をしなければならないかを配る仕組みとして読むと、条文の意味が見えやすくなります。",
        en: "Rights and duties are two sides of one relation: wherever someone holds a right to be paid, someone else bears the duty to pay. Legal texts read most clearly as a system that distributes who may demand what of whom, and who must do what."
      }
    },
    {
      id: "contract",
      term: { ja: "契約", en: "Contracts" },
      body: {
        ja: "契約は「申込み」と「承諾」が合わさった約束で、法律上の義務を生みます。買い物も、仕事を受けることも、アプリの利用規約への同意も契約。民法は、約束がいつ成立し、破ったらどうなるかの基本ルールを置いています（契約の成立は民法522条）。",
        en: "A contract is a promise formed when an offer meets an acceptance, and it creates legal duties. Shopping, taking a job, agreeing to an app's terms — all are contracts. The Civil Code lays down when a promise becomes binding and what follows if it is broken (formation: Civil Code, Article 522)."
      }
    },
    {
      id: "tort",
      term: { ja: "不法行為と責任", en: "Wrongs and responsibility" },
      body: {
        ja: "わざと（故意）または不注意（過失）で他人の権利を傷つけたら、損害を賠償する——民法709条の「不法行為」です。交通事故も名誉を傷つける投稿も、この枠組みで考えます。「誰のせいか」だけでなく「損害をどう埋め合わせるか」を決める仕組みです。",
        en: "Harm another's rights intentionally or through negligence, and you must compensate the damage — the tort rule of Civil Code Article 709. Traffic accidents and reputation-harming posts alike are thought through in this frame: not only “whose fault”, but how the loss is to be made good."
      }
    },
    {
      id: "nulla",
      term: { ja: "罪刑法定主義", en: "No crime without law" },
      body: {
        ja: "法律に書かれていない行為を、後から犯罪として罰することはできません。これが罪刑法定主義で、憲法31条（法律の定める手続によらなければ刑罰を科されない）がその土台です。「悪いこと」と「犯罪」は別物で、その線引きを先に文字で決めておくことが、権力の暴走への歯止めになります。",
        en: "No act may be punished as a crime unless a law defined it as one beforehand — the principle of legality (nulla poena sine lege), grounded in Article 31 of the Constitution. “Wrong” and “criminal” are different things; fixing the line in writing, in advance, is a brake on power."
      }
    },
    {
      id: "proof",
      term: { ja: "立証責任", en: "The burden of proof" },
      body: {
        ja: "裁判で事実を主張する側には、それを証拠で示す責任（立証責任）があります。刑事裁判では検察官が「被告人が犯人だ」と証明する側で、証明が尽くなければ有罪にはできません——「疑わしきは被告人の利益に」という法理です。民事では、権利を主張する側がその根拠を示します。",
        en: "Whoever asserts a fact in court bears the burden of proving it. In criminal trials the prosecution must prove the defendant did it; if proof falls short, there can be no conviction — the principle that doubt benefits the accused. In civil cases, the side claiming a right shows its grounds."
      }
    },
    {
      id: "natlaw",
      term: { ja: "自然法と法実証主義（法哲学）", en: "Natural law vs legal positivism (philosophy of law)" },
      body: {
        ja: "法哲学の中心の問い：法はなぜ従うべきものになるのか。自然法の考えでは、法は普遍の正しさに適ってこそ法であり、不正な法は法の名に値しません。対する法実証主義では、法は正しく制定されたから法なのであって、善悪の評価とは切り離して考えます。歴史上「悪法」への抵抗が問われた場面で、この対立は何度も顔を出しました。",
        en: "The central question of legal philosophy: what makes law binding at all? Natural law holds that a rule counts as law only if it accords with a universal rightness — an unjust “law” fails the name. Legal positivism separates the two: a rule is law because it was duly enacted, whatever we think of its goodness. The clash resurfaces whenever history asks whether people must resist a wicked law."
      }
    },
    {
      id: "justice",
      term: { ja: "正義（法哲学）", en: "Justice (philosophy of law)" },
      body: {
        ja: "合法であることと、正しいことは同じではありません。ロールズ『正義論』（1971）は、自分が社会のどの立場に生まれるか知らない状態（無知のヴェール）から決めたルールこそ公正だという思考実験で、現代の正義論を組み替えました。この部屋の場面カードを読むとき「このルールは一番弱い立場の人から見てどうか」と問うのが、その使い方です。",
        en: "Being legal and being just are not the same thing. Rawls' A Theory of Justice (1971) rebuilt modern thinking on justice with a thought experiment: rules chosen from behind a “veil of ignorance”, not knowing which position in society you will be born into, are the fair ones. Reading this room's scene cards, ask how each rule looks from the weakest position — that is the experiment in use."
      }
    },
    {
      id: "precedent",
      term: { ja: "判例", en: "Precedent" },
      body: {
        ja: "裁判所の判断、とくに最高裁判所の判断は、後の似た事件の判断を事実上導きます。これが判例の力です。条文の文面だけでは決まらない「この場合はどうか」を、判例が埋めていきます。判例を変えるときは、最高裁判所は大法廷で慎重に扱います。",
        en: "Court decisions — above all those of the Supreme Court — guide how later, similar cases are decided. That is the force of precedent: it fills the gaps that statutory text alone cannot settle. When the Supreme Court changes a precedent, it does so carefully, sitting in Grand Bench."
      }
    }
  ]
};
