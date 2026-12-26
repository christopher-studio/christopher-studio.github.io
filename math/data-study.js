window.MATH_STUDY = [
 {
  "id": "s1",
  "kind": "genealogy",
  "title": {
   "ja": "数の系譜",
   "en": "The Genealogy of Numbers"
  },
  "body": {
   "ja": "数は、足りなくなるたびに拡張されてきた。物を数える自然数だけでは引き算が閉じず、負の数を加えた整数が生まれた。割り算のために分数（有理数）が要り、直線上の長さを表すには無理数まで含む実数が要った。さらに「2乗して−1になる数」は実数にはなく、虚数単位 i を認めて複素数へ広がった。自然数⊂整数⊂有理数⊂実数⊂複素数という入れ子の系譜は、できない計算に出会うたびに、ルールを保ったまま数の世界を広げてきた記録である。拡張のたびに、それまでの数の性質――大小の順序や演算の法則――がそのまま引き継がれるよう設計されてきた点も、この系譜の特徴である。",
   "en": "Numbers have expanded whenever they fell short. Natural numbers for counting could not close subtraction, so integers added the negatives. Division required fractions — the rationals — and lengths on a line required the real numbers, including irrationals. No real number squares to −1, so admitting the unit i opened the complex numbers. The nested genealogy naturals ⊂ integers ⊂ rationals ⊂ reals ⊂ complex numbers records how each impossible calculation widened the world of number while keeping its rules. At each expansion, the new system was designed so that the old properties — ordering and the laws of arithmetic — carried over unchanged."
  },
  "source": {
   "ja": "ブラフマグプタ『ブラーマ・スプタ・シッダーンタ』（628年）／ボンベリ『代数学』（1572年）",
   "en": "Brahmagupta, Brāhmasphuṭasiddhānta (628) / Bombelli, L'Algebra (1572)"
  },
  "cards": [
   "m01",
   "m11",
   "m28"
  ]
 },
 {
  "id": "s2",
  "kind": "foundation",
  "title": {
   "ja": "証明という方法",
   "en": "Proof as a Method"
  },
  "body": {
   "ja": "数学の出発点は、疑う余地のない前提として置く公理と、言葉の意味を定める定義である。そこから論理だけで導かれた主張が定理になる。証明の道具には、結論を否定すると矛盾が出る背理法と、最初の段と「次へ進む段」を示して無限の段を覆う数学的帰納法がある。他の学問が観測や実験で確かめるのに対し、数学は前提さえ受け入れれば結論が必然になる。この「前提からの必然」こそ、数学だけが絶対に正しいと言える理由である。ただし、この絶対さが及ぶのは前提から結論までのつながりについてであり、前提自体が現実を正しく写しているかは、数学の外で問われる問題である。",
   "en": "Mathematics starts from axioms — premises placed beyond doubt — and definitions that fix the meanings of words. A claim derived from them by logic alone becomes a theorem. Its tools include proof by contradiction, where denying the conclusion yields an absurdity, and mathematical induction, which covers infinitely many steps by proving the first step and the step from each case to the next. Where other sciences test claims by observation and experiment, mathematics makes conclusions necessary once the premises are accepted. That necessity is why mathematics alone can claim absolute correctness. This absoluteness, however, covers only the link from premises to conclusion; whether the premises themselves describe reality is a question asked outside mathematics."
  },
  "source": {
   "ja": "ユークリッド『原論』（紀元前300年頃）",
   "en": "Euclid, Elements (c. 300 BCE)"
  },
  "cards": [
   "m02",
   "m16",
   "m30"
  ]
 },
 {
  "id": "s3",
  "kind": "foundation",
  "title": {
   "ja": "無限の扱い方",
   "en": "Handling the Infinite"
  },
  "body": {
   "ja": "無限は、正面から掴むのではなく、近づき方を定めて扱う。極限は「限りなく近づく」過程を厳密な定義に置き換え、無限級数は無限個の和を部分和の極限として定義した。一方カントールは、無限同士の大きさを比べる物差し「濃度」を作った。1対1に対応づけられる無限は同じ濃度で、自然数と実数は対応づけられず、実数の濃度の方が大きい。無限にも大きさの違いがある――対角線論法が示したこの事実は、無限を数える学問の始まりだった。連続体仮説のように、無限をめぐる問いの中には、通常の公理系では証明も反証もできないものがあることも、後に明らかになった。",
   "en": "Infinity is handled not by grasping it directly but by defining how to approach it. Limits turned 'getting arbitrarily close' into a rigorous definition, and infinite series were defined as limits of partial sums. Cantor went further, creating cardinality as a measure for comparing infinities: two infinite sets have the same cardinality if they can be paired one-to-one. The natural numbers and the real numbers cannot be so paired — the reals are strictly larger. That infinities come in different sizes, shown by the diagonal argument, began the mathematics of the infinite. Later work showed that some questions about infinity, such as the continuum hypothesis, can be neither proved nor disproved within the usual axioms."
  },
  "source": {
   "ja": "カントール「対角線論法」を含む論文（1891年）",
   "en": "Cantor, paper containing the diagonal argument (1891)"
  },
  "cards": [
   "m28",
   "m03",
   "m25"
  ]
 },
 {
  "id": "s4",
  "kind": "foundation",
  "title": {
   "ja": "対称性と群",
   "en": "Symmetry and Groups"
  },
  "body": {
   "ja": "群とは、ある操作の集まりに備わった最小の約束事である。操作を続けて行うことができ（演算）、何もしない操作（単位元）があり、どの操作にも元に戻す操作（逆元）がある。この三つがそろえば群と呼ぶ。正多角形を回す操作も、方程式の解を入れ替える操作も、同じ群の言葉で表せる。対称性を群として捉えると、図形、結晶、物理法則、方程式の解け方まで、一見無関係な現象を同じ構造で読めるようになる。ネーターの定理は、物理法則に連続な対称性があれば対応する保存量が存在することを示し、群の考え方が自然法則の読み方にまで届くことを証明した。",
   "en": "A group is the minimal set of rules obeyed by a collection of operations: operations can be composed, there is an operation that does nothing (the identity), and every operation has one that undoes it (its inverse). Rotations of a regular polygon and permutations of the roots of an equation are both described in this same language. Treating symmetry as a group lets one structure illuminate figures, crystals, physical laws and even whether an equation can be solved by formula. Noether's theorem showed that every continuous symmetry of a physical law yields a conserved quantity, proving that group thinking reaches all the way into how natural laws are read."
  },
  "source": {
   "ja": "ガロアの群論に関する遺稿（1832年）／ネーター「不変量論と保存則」に関する論文（1918年）",
   "en": "Galois, posthumous manuscripts on group theory (1832) / Noether, paper on invariants and conservation laws (1918)"
  },
  "cards": [
   "m12",
   "m14"
  ]
 },
 {
  "id": "s5",
  "kind": "foundation",
  "title": {
   "ja": "確率と情報",
   "en": "Probability and Information"
  },
  "body": {
   "ja": "不確かさを数にする方法は二つある。一つは確率で、出来事の起こりやすさを0から1の数で表し、期待値はその重みつきの平均、条件付き確率は新しい情報で起こりやすさを更新する。もう一つは情報量で、出来事の「驚きの大きさ」を測る。起こりにくい出来事ほど情報量は大きく、その平均がエントロピーである。前者は「どれくらい起こりそうか」、後者は「知ったときにどれだけ驚くか」。同じ不確かさを、賭けの側と通信の側から測った二つの物差しである。天気予報の「降水確率30%」と、データ圧縮の「何ビットまで小さくできるか」は、この二つの物差しが日常に届いた姿である。",
   "en": "There are two ways to turn uncertainty into numbers. Probability assigns each event a value between 0 and 1; the expected value is its weighted average, and conditional probability updates likelihoods with new information. Information measures something else: the size of the surprise. Rarer events carry more information, and its average is entropy. The first asks 'how likely is it to happen?', the second 'how much do I learn when it does?' — two rulers for the same uncertainty, one from gambling, one from communication. A forecast's '30% chance of rain' and data compression's 'how many bits can this shrink to?' are these two rulers at work in daily life."
  },
  "source": {
   "ja": "シャノン「通信の数学的理論」（1948年）／パスカルとフェルマーの往復書簡（1654年）",
   "en": "Shannon, 'A Mathematical Theory of Communication' (1948) / Pascal–Fermat correspondence (1654)"
  },
  "cards": [
   "m33",
   "m34",
   "m40"
  ]
 },
 {
  "id": "s6",
  "kind": "genealogy",
  "title": {
   "ja": "他の学問の中の数学",
   "en": "Mathematics Inside Other Fields"
  },
  "body": {
   "ja": "数学は、他の学問の土台として姿を隠して働いている。音楽では、複雑な波を単純な波の和に分けるフーリエ変換が音の分析を支える。美術では、比例の計算と遠近法の幾何が画面に奥行きを作った。宇宙では、幾何学と軌道の計算が天体の動きを予言する。経済では、ゲーム理論が価格や競争の駆け引きを読み、医学では、確率が検査の意味と治療の効果を判定する。部屋ごとに違う学問に見えて、その足元では同じ数学が流れている。この部屋のカードから他の部屋へ橋が架かっているのは、その土台が共有されていることの表れでもある。",
   "en": "Mathematics works invisibly as the foundation of other fields. In music, the Fourier transform, which splits complex waves into sums of simple ones, underlies the analysis of sound. In art, calculations of proportion and the geometry of perspective gave paintings depth. For the cosmos, geometry and orbital computation predict the motions of celestial bodies. In economics, game theory reads the strategies behind prices and competition; in medicine, probability judges what a test result means and whether a treatment works. Fields that look separate room by room share the same mathematics flowing beneath them. The bridges from this room's cards into other rooms are themselves a sign of that shared foundation."
  },
  "source": {
   "ja": "フーリエ『熱の解析的理論』（1822年）／フォン・ノイマンとモルゲンシュテルン『ゲームの理論と経済行動』（1944年）",
   "en": "Fourier, Théorie analytique de la chaleur (1822) / von Neumann & Morgenstern, Theory of Games and Economic Behavior (1944)"
  },
  "cards": [
   "m27",
   "m19",
   "m37"
  ]
 },
 {
  "id": "s7",
  "kind": "genealogy",
  "title": {
   "ja": "ミレニアム懸賞問題",
   "en": "The Millennium Prize Problems"
  },
  "body": {
   "ja": "2000年、クレイ数学研究所は7つの未解決問題にそれぞれ100万ドルの懸賞をかけた。素数の分布を問うリーマン予想（1859年）、3次元球面の形を問うポアンカレ予想、計算の速さの限界を問うP対NP問題、流体の滑らかな流れを問うナビエ＝ストークス方程式、素粒子に質量がある理由を問うヤン＝ミルズ理論、楕円曲線の有理点を問うバーチ＝スウィンナートン・ダイアー予想、代数幾何のホッジ予想である。解けたのはポアンカレ予想だけで、ペレルマンは賞金を辞退した。残る6問は、数学の地図の端に残された「ここから先は未踏」の標識であり、この部屋の未解決カードはそのままこの系譜につながっている。",
   "en": "In 2000 the Clay Mathematics Institute offered a million dollars for each of seven unsolved problems: the Riemann Hypothesis (1859) on the distribution of primes, the Poincaré Conjecture on the shape of the 3-sphere, P versus NP on the limits of computation, Navier–Stokes on the smoothness of fluid flow, Yang–Mills on why particles have mass, the Birch and Swinnerton-Dyer Conjecture on rational points of elliptic curves, and the Hodge Conjecture in algebraic geometry. Only the Poincaré Conjecture has fallen, and Perelman declined the prize. The remaining six stand at the edge of the map of mathematics as markers of the unexplored — and the unsolved cards of this room belong to exactly this lineage."
  },
  "source": {
   "ja": "クレイ数学研究所「ミレニアム懸賞問題」（2000年）",
   "en": "Clay Mathematics Institute, Millennium Prize Problems (2000)"
  },
  "cards": [
   "m08",
   "m31",
   "m57",
   "m61"
  ]
 }
];
