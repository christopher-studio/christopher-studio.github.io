window.MATH_DETAIL = {
 "m01": {
  "numbers": [
   {
    "k": {
     "ja": "年代",
     "en": "Year"
    },
    "v": "628年"
   },
   {
    "k": {
     "ja": "扱った演算",
     "en": "Operations"
    },
    "v": "加減乗除（四則）"
   },
   {
    "k": {
     "ja": "先行する空位記号",
     "en": "Earlier placeholder"
    },
    "v": "バビロニアの空位記号（数そのものではない）"
   }
  ],
  "mechanism": {
   "ja": "位取り記数法では、空の位を示す記号が要る。ブラフマグプタは0を単なる空位ではなく、他の数と足し引き掛け算できる「数」として扱い、負の数とあわせて演算の規則を与えた。0で割る扱いは誤っていたが、0を数の仲間に入れた点が決定的だった。",
   "en": "Place-value notation needs a mark for an empty place. Brahmagupta treated 0 not as a mere placeholder but as a number that could be added, subtracted and multiplied, and gave rules for negative numbers alongside it. His rule for division by zero was wrong, but admitting 0 as a number was the decisive step."
  },
  "story": {
   "ja": "628年、インドの数学者ブラフマグプタは『ブラーマ・スプタ・シッダーンタ』で、0と負の数の演算規則を初めて体系的に書き記した。借金と財産というたとえで負の数を説明したのもこの書である。バビロニアやマヤにも空位を表す記号はあったが、それを数として計算の対象にした記録はここが起点になる。この考えはアラビア語圏を経てヨーロッパへ伝わり、やがて世界中の計算の土台になった。",
   "en": "In 628, the Indian mathematician Brahmagupta set out systematic rules for computing with 0 and negative numbers in his Brahma-sphuta-siddhanta, explaining negatives through the image of debts and fortunes. Babylon and the Maya had symbols for an empty place, but this is the starting point for treating zero itself as a number to calculate with. The idea travelled through the Arabic-speaking world to Europe and became the foundation of calculation everywhere."
  },
  "lens": {
   "ja": "0があるから、無いものを数えて扱える。空位、原点、マイナスの量まで同じ物差しに載るようになり、数は「ものの個数」から「位置と量を表す仕組み」へ広がった。現代の座標も会計も、この拡張の上にある。",
   "en": "With 0, absence itself can be counted and handled. Empty places, origins and negative amounts all sit on the same scale, and number widens from 'how many things' to a system for position and quantity. Modern coordinates and accounting both stand on that widening."
  },
  "related": [
   "m09",
   "m13"
  ],
  "rooms": []
 },
 "m02": {
  "numbers": [
   {
    "k": {
     "ja": "出典",
     "en": "Source"
    },
    "v": "『原論』第9巻 命題20"
   },
   {
    "k": {
     "ja": "証明の型",
     "en": "Type of proof"
    },
    "v": "背理法"
   },
   {
    "k": {
     "ja": "最初の素数",
     "en": "First primes"
    },
    "v": "2, 3, 5, 7, 11, …"
   }
  ],
  "mechanism": {
   "ja": "素数が有限個しかないと仮定し、全部を掛け合わせて1を足した数を作る。その数は、どの素数で割っても1余るので、リストの素数では割り切れない。よって新しい素数が要ることになり、有限という仮定と矛盾する。これが背理法による無限性の証明である。",
   "en": "Assume there are only finitely many primes, multiply them all together and add 1. The result leaves remainder 1 when divided by any prime on the list, so none of them divides it. A new prime is therefore required, contradicting the assumption of finiteness. This is the proof of infinitude by contradiction."
  },
  "story": {
   "ja": "紀元前300年頃、ユークリッドは『原論』第9巻命題20で、素数がどんな有限のリストよりも多く存在することを示した。証明は短く、掛けて1を足すという構成がそのまま反例になる美しさを持つ。2千年以上前のこの証明は今も教科書の最初期に載り、「無限」を有限の操作で確かめる数学の型の原型になった。素数の研究はここから始まり、分布の問題へと続いていく。その問いは今も閉じていない。",
   "en": "Around 300 BCE, Euclid showed in Book IX, Proposition 20 of the Elements that there are more primes than any finite list can contain. The proof is short, and its construction — multiply, then add one — is itself the counterexample. More than two thousand years later it still appears near the start of textbooks, a prototype for confirming infinity by finite means. The study of primes begins here and leads on to questions of distribution. That question remains open today."
  },
  "lens": {
   "ja": "無限は、数え切れないものを眺めることではなく、有限の手順で「まだ先がある」と示すことで掴める。この証明はその姿勢の宣言であり、素数が尽きないからこそ、数の世界にはいつも未踏の先が残る。",
   "en": "Infinity is grasped not by surveying what cannot be counted, but by showing with a finite procedure that there is always further to go. This proof declares that stance, and because primes never run out, the world of numbers always keeps unexplored ground ahead."
  },
  "related": [
   "m16",
   "m05",
   "m06"
  ],
  "rooms": []
 },
 "m03": {
  "numbers": [
   {
    "k": {
     "ja": "アルキメデスの多角形",
     "en": "Archimedes' polygon"
    },
    "v": "正96角形"
   },
   {
    "k": {
     "ja": "アルキメデスの範囲",
     "en": "Archimedes' bounds"
    },
    "v": "223/71 < π < 22/7"
   },
   {
    "k": {
     "ja": "現在の計算記録",
     "en": "Current computed record"
    },
    "v": "314兆桁（2025年）"
   }
  ],
  "mechanism": {
   "ja": "πは円周を直径で割った比で、円の大きさによらず一定である。アルキメデスは円の内側と外側に正多角形を当てはめ、辺を増やして両側から挟んだ。正96角形まで進め、πが223/71より大きく22/7より小さいと確定させた。挟み撃ちで値を絞る方法の古典である。",
   "en": "Pi is the ratio of a circle's circumference to its diameter, the same for every circle. Archimedes placed regular polygons inside and outside a circle and doubled the sides, squeezing pi from both directions. By the 96-gon he had fixed pi between 223/71 and 22/7. It is the classic of narrowing a value by bracketing."
  },
  "story": {
   "ja": "紀元前250年頃、アルキメデスは正6角形から辺を倍々に増やし、正96角形でπを上下から挟んだ。その後も桁を競う追跡は続き、2022年にはGoogleの岩尾エマはるかチームが100兆桁に達した。記録はその後も伸び、2025年11月にはStorageReviewとMicronのチームが単一サーバーで314兆桁を計算し、現在の記録になっている。πそのものに実用の区切りはないが、計算機の性能を測る物差しとして追われ続けている。",
   "en": "Around 250 BCE Archimedes started from a hexagon, kept doubling the sides, and bracketed pi with a 96-gon. The chase for digits continued: in 2022 Emma Haruka Iwao's team at Google reached 100 trillion digits. The record kept moving, and in November 2025 a StorageReview and Micron team computed 314 trillion digits on a single server, the current record. Pi itself needs no such precision in practice, but it endures as a benchmark for computing power."
  },
  "lens": {
   "ja": "πは終わらない小数だが、「分からない」ではなく「ここからここまで」と言える幅を狭め続ける対象になった。近似を誤差つきで管理する姿勢は、測量から数値計算まで、実務の数学の背骨である。",
   "en": "Pi is an endless decimal, yet it became something we handle not as 'unknown' but as a narrowing interval: between here and here. Managing approximations with stated error is the backbone of practical mathematics, from surveying to numerical computation."
  },
  "related": [
   "m17",
   "m26"
  ],
  "rooms": []
 },
 "m04": {
  "numbers": [
   {
    "k": {
     "ja": "出典",
     "en": "Source"
    },
    "v": "『算盤の書』1202年"
   },
   {
    "k": {
     "ja": "数列の始まり",
     "en": "Sequence begins"
    },
    "v": "1, 1, 2, 3, 5, 8, 13, …"
   },
   {
    "k": {
     "ja": "比の極限 φ",
     "en": "Limit of ratios, φ"
    },
    "v": "(1+√5)/2 ≈ 1.618"
   }
  ],
  "mechanism": {
   "ja": "前の2項を足して次の項を作る数列がフィボナッチ数である。隣り合う項の比を取ると、進むにつれて一定の値φに近づく。φは自分に1を足すと自分の2乗になる数で、(1+√5)/2と書ける。単純な足し算の規則から、無理数の比が姿を現す。",
   "en": "The Fibonacci numbers are built by adding the previous two terms to make the next. Take the ratio of neighbouring terms and, as you advance, it approaches a fixed value, phi. Phi is the number that becomes its own square when 1 is added, written (1+√5)/2. From a simple rule of addition, an irrational ratio emerges."
  },
  "story": {
   "ja": "1202年、ピサのレオナルド（フィボナッチ）は『算盤の書』で、つがいのうさぎが増える問題の答えとしてこの数列をヨーロッパに紹介した。ただし数列自体はインド数学に先行例があり、彼の功績は紹介と普及にある。隣接比がφに近づく性質は後に注目され、φは美の基準とも言われるようになったが、その美学的な主張には検証が要る。自然界への現れ方も、実測で確かめられる範囲に限って語るべきものである。",
   "en": "In 1202 Leonardo of Pisa, Fibonacci, presented this sequence in his Liber Abaci as the answer to a problem about breeding pairs of rabbits, introducing it to Europe. The sequence itself has earlier precedents in Indian mathematics; his achievement was transmission. That neighbouring ratios approach phi drew later attention, and phi came to be called a standard of beauty — a claim that needs checking. Its appearances in nature likewise should only be asserted where measurement supports them."
  },
  "lens": {
   "ja": "単純な規則の反復が、予想外の秩序を生む。フィボナッチ数はその最小の実例であり、「単純な生成規則→複雑で美しい構造」という見方は、成長や再帰を考えるあらゆる場面の入口になる。身近な足し算が、その入口になっている。",
   "en": "Repeating a simple rule can generate unexpected order. The Fibonacci numbers are the smallest example, and the viewpoint 'simple generating rule, then complex and beautiful structure' becomes an entry point wherever growth and recursion are at work. An everyday piece of addition is that entry point."
  },
  "related": [
   "m24",
   "m09"
  ],
  "rooms": [
   {
    "href": "../earth/",
    "label": {
     "ja": "地球と生命",
     "en": "EARTH & LIFE"
    },
    "note": {
     "ja": "ひまわりの種の並びなど、自然界に数列が現れるとされる例を、実測で確かめられる範囲で見るために。",
     "en": "To look at claimed appearances of this sequence in nature, such as sunflower seed spirals, within the limits of what measurement can actually confirm."
    }
   }
  ]
 },
 "m05": {
  "numbers": [
   {
    "k": {
     "ja": "証明された年",
     "en": "Year proved"
    },
    "v": "1896年"
   },
   {
    "k": {
     "ja": "主張する近似",
     "en": "The approximation"
    },
    "v": "π(x) ∼ x/ln x"
   },
   {
    "k": {
     "ja": "証明者",
     "en": "Proved by"
    },
    "v": "アダマールとド・ラ・ヴァレ・プーサン（独立）"
   }
  ],
  "mechanism": {
   "ja": "π(x)はx以下の素数の個数である。素数定理は、xが大きくなるにつれてπ(x)がx/ln xに近づく、つまりその比が1に収束すると主張する。大きな数ほど素数はまばらになるが、その薄まり方が対数で正確に記述できるという内容である。",
   "en": "Here pi(x) counts the primes up to x. The prime number theorem says that as x grows, pi(x) approaches x/ln x, in the sense that their ratio tends to 1. Primes grow sparser among larger numbers, and the theorem states that this thinning is described precisely by the logarithm."
  },
  "story": {
   "ja": "素数がどれくらいの密度で現れるかは、ガウスらが数表から予想していたが、証明は長く得られなかった。1896年、フランスのアダマールとベルギーのド・ラ・ヴァレ・プーサンが、リーマンのゼータ関数を用いて独立に証明した。ユークリッドが「無限にある」と示してから約2200年、素数は無限であるだけでなく、その分布に法則があることが確かめられたのである。証明には、複素数を相手にする新しい道具立てが必要だった。",
   "en": "How densely primes occur had been conjectured from tables by Gauss and others, but a proof long resisted. In 1896 Jacques Hadamard in France and Charles Jean de la Vallée Poussin in Belgium proved it independently, using Riemann's zeta function. Some 2,200 years after Euclid showed there are infinitely many, primes were confirmed not only to be endless but to follow a law in their distribution. The proof required a new apparatus: working with complex numbers."
  },
  "lens": {
   "ja": "ばらばらに見える素数の現れ方にも、大きな目で見れば統計の法則がある。個々の予測はできなくても全体の密度は言い当てられる——この「ミクロの不規則とマクロの法則」の同居は、統計的な思考の原型になった。",
   "en": "Primes look irregular one by one, yet seen from far enough away they obey a statistical law. Individual cases cannot be predicted, but the overall density can. This coexistence of microscopic irregularity and macroscopic law became a prototype of statistical thinking."
  },
  "related": [
   "m02",
   "m08",
   "m06"
  ],
  "rooms": []
 },
 "m06": {
  "numbers": [
   {
    "k": {
     "ja": "最大の既知素数",
     "en": "Largest known prime"
    },
    "v": "2^136279841 − 1"
   },
   {
    "k": {
     "ja": "桁数",
     "en": "Digits"
    },
    "v": "41,024,320桁"
   },
   {
    "k": {
     "ja": "発見",
     "en": "Discovery"
    },
    "v": "2024年10月12日、Luke Durant（GIMPS）"
   }
  ],
  "mechanism": {
   "ja": "記録級の素数は、2の累乗から1を引いたメルセンヌ数の形で探される。この形にはリュカ–レーマー判定法という高速な素数判定があり、巨大な数でも検証できるからである。探索は候補を絞り、判定を分散計算で分担する形で進む。",
   "en": "Record-size primes are hunted in the form of Mersenne numbers, one less than a power of two. This form admits the Lucas–Lehmer test, a fast primality test that can verify even enormous numbers. The search narrows candidates and shares the testing across distributed computing."
  },
  "story": {
   "ja": "1996年に始まった分散探索プロジェクトGIMPSは、世界中の参加者の計算機を束ねてメルセンヌ素数を探してきた。2024年10月12日、元NVIDIAの研究者Luke DurantがGPUのネットワークで 2^136279841−1 の素数性を確認した。41,024,320桁で、それまでの記録を1600万桁以上上回り、知られている52番目のメルセンヌ素数となった。発表は同年10月21日である。",
   "en": "GIMPS, the distributed search project begun in 1996, has pooled volunteers' computers worldwide to hunt Mersenne primes. On 12 October 2024, Luke Durant, a former NVIDIA researcher, confirmed with a network of GPUs that 2^136279841−1 is prime. At 41,024,320 digits it beat the previous record by more than 16 million digits and became the 52nd known Mersenne prime. The announcement followed on 21 October."
  },
  "lens": {
   "ja": "最大の素数に直接の実用はない。それでも探し続けるのは、素数が無限にある以上「現在地」を更新し続ける営みであり、余った計算力を束ねる分散計算の力の証明でもある。記録は数学と計算機の共同作業の足跡である。",
   "en": "The largest prime has no direct practical use. The hunt continues because, primes being infinite, it keeps updating our current position, and it demonstrates what pooled spare computing power can do. Each record is a footprint of mathematics and machines working together."
  },
  "related": [
   "m02",
   "m05",
   "m41"
  ],
  "rooms": []
 },
 "m07": {
  "numbers": [
   {
    "k": {
     "ja": "タクシー番号",
     "en": "Taxi number"
    },
    "v": "1729"
   },
   {
    "k": {
     "ja": "2通りの表し方",
     "en": "Two representations"
    },
    "v": "1³+12³ = 9³+10³ = 1729"
   },
   {
    "k": {
     "ja": "ラマヌジャンの生涯",
     "en": "Ramanujan's life"
    },
    "v": "1887–1920年（32歳で死去）"
   }
  ],
  "mechanism": {
   "ja": "1729は、2つの立方数の和として2通りに表せる最小の正の整数である。1の3乗と12の3乗の和でも、9の3乗と10の3乗の和でもある。こうした数をタクシー数と呼び、1729はその2番目の例として知られる。",
   "en": "1729 is the smallest positive integer that can be written as a sum of two cubes in two different ways: 1 cubed plus 12 cubed, and also 9 cubed plus 10 cubed. Numbers of this kind are called taxicab numbers, and 1729 is known as the second of them."
  },
  "story": {
   "ja": "病床のラマヌジャンを見舞ったハーディが「乗ってきたタクシーは1729というつまらない数だった」と言うと、ラマヌジャンは即座に「とても面白い数です。2つの立方数の和に2通りで表せる最小の数です」と返した、という逸話が伝わる。独学で育ち、インドからケンブリッジに招かれた彼は、証明の手続きより先に数の姿が見える直観で、数千の公式を残して32歳で世を去った。この逸話は、ハーディ自身の回想を通じて広く知られるようになった。",
   "en": "The story is told that Hardy, visiting the ailing Ramanujan, remarked that his taxi had borne the dull number 1729, and Ramanujan replied at once that it was very interesting: the smallest number expressible as a sum of two cubes in two ways. Largely self-taught and brought from India to Cambridge, he left thousands of formulas, guided by an intuition that saw the shape of numbers before the machinery of proof, and died at 32. The anecdote became widely known through Hardy's own recollections."
  },
  "lens": {
   "ja": "数に親しむとは、数の「顔」が見えるようになることだという逸話である。1729は、量としてしか見えなかった整数が、構造と個性を持つ対象に見え始める転換を象徴する。数学の直観とは何かを考えさせる一例である。",
   "en": "The anecdote suggests that intimacy with numbers means coming to see their faces. 1729 symbolises the shift by which integers, once mere quantities, begin to look like objects with structure and character. It remains a case study in what mathematical intuition is."
  },
  "related": [
   "m03",
   "m46"
  ],
  "rooms": []
 },
 "m08": {
  "numbers": [
   {
    "k": {
     "ja": "提唱された年",
     "en": "Year proposed"
    },
    "v": "1859年"
   },
   {
    "k": {
     "ja": "零点の実部（予想）",
     "en": "Real part of zeros (conjectured)"
    },
    "v": "すべて 1/2"
   },
   {
    "k": {
     "ja": "懸賞金",
     "en": "Prize"
    },
    "v": "100万ドル（クレイ数学研究所）"
   }
  ],
  "mechanism": {
   "ja": "ゼータ関数は素数の分布と深く結びついた関数である。その自明でない零点がどこにあるかが素数の分布の細部を決める。リーマン予想は、それらの零点がすべて実部1/2の直線上にあるという主張である。これは予想であり、証明も反証もされていない未解決問題である。",
   "en": "The zeta function is deeply tied to the distribution of primes, and the location of its non-trivial zeros governs the fine detail of that distribution. The Riemann hypothesis claims all those zeros lie on the line with real part 1/2. It is a conjecture: an open problem, neither proved nor disproved."
  },
  "story": {
   "ja": "1859年、リーマンはわずか10ページほどの論文でゼータ関数を複素数全体へ広げ、素数定理への道筋とともにこの予想を置いた。素数定理自体は1896年に証明されたが、予想は残った。2000年にはクレイ数学研究所がミレニアム懸賞問題の一つに選び、100万ドルの賞金を懸けた。膨大な零点が数値計算で直線上にあることは確認されているが、一般の証明は今もない。予想は素数定理よりはるかに強く、素数の分布の誤差の大きさまで言い当てる内容を含んでいる。",
   "en": "In 1859 Riemann, in a paper of barely ten pages, extended the zeta function to the complex plane, laying out the route to the prime number theorem and leaving this conjecture. The theorem itself was proved in 1896, but the hypothesis remained. In 2000 the Clay Mathematics Institute made it one of its Millennium Prize Problems, with a prize of one million dollars. Vast numbers of zeros have been checked numerically on the line, but a general proof is still lacking. The hypothesis is far stronger than the theorem, pinning down even the size of the error in how primes are distributed."
  },
  "lens": {
   "ja": "「ほとんど確からしい」と「証明された」の間には、数学では決定的な差がある。リーマン予想はその差を160年以上さらし続け、予想に頼って組み立てられた結果の山とともに、確かさの基準そのものを問い続ける。",
   "en": "Between 'almost certainly true' and 'proved' there is, in mathematics, a decisive gap. The Riemann hypothesis has exposed that gap for over 160 years, and together with the mountain of results built conditionally upon it, it keeps questioning the standard of certainty itself."
  },
  "related": [
   "m05",
   "m29",
   "m28"
  ],
  "rooms": []
 },
 "m09": {
  "numbers": [
   {
    "k": {
     "ja": "出典",
     "en": "Source"
    },
    "v": "『アル・ジャブル』820年頃"
   },
   {
    "k": {
     "ja": "著者",
     "en": "Author"
    },
    "v": "アル＝フワーリズミー"
   },
   {
    "k": {
     "ja": "語源になった語",
     "en": "Words it gave us"
    },
    "v": "algebra（アル・ジャブル）／アルゴリズム（著者名）"
   }
  ],
  "mechanism": {
   "ja": "代数は、未知数を文字のように扱い、方程式を決まった手順で解く方法である。アル＝フワーリズミーは二次方程式を型に分類し、「移項」と「同類項の整理」という操作で解く手順を示した。個別の問題ごとではなく、手順そのものを記述した点が新しい。",
   "en": "Algebra treats an unknown quantity systematically and solves equations by fixed procedures. Al-Khwarizmi classified quadratic equations into types and solved them by the operations of moving terms and combining like terms. What was new was describing the procedure itself, rather than solving each problem ad hoc."
  },
  "story": {
   "ja": "9世紀のバグダードで、アル＝フワーリズミーは『アル・ジャブル』を著し、方程式の解法を体系化した。書名の「アル・ジャブル」がヨーロッパで algebra の語源になり、彼の名のラテン語形は「アルゴリズム」の語源になった。相続の分割など実務の問題を扱いながら、解法は一般の手順として書かれている。未知数を操作するという発想はここから世界へ広がった。インドやギリシャに先行する知も、やがてこの流れに合流していく。",
   "en": "In ninth-century Baghdad, al-Khwarizmi wrote Al-Jabr, systematising the solution of equations. The 'al-jabr' of its title became the source of the word algebra in Europe, and the Latin form of his name gave us 'algorithm'. While treating practical problems such as dividing inheritances, he wrote the methods as general procedures. The idea of operating on an unknown spread from here to the world. Earlier knowledge in India and Greece would in time join this stream."
  },
  "lens": {
   "ja": "答えではなく「解き方の手順」を残すことが、知識を再利用可能にする。代数の誕生は、計算が職人の技から、誰でも辿れる手順へ変わる転換であり、後のアルゴリズムという考え方全体の源流である。",
   "en": "Leaving behind not answers but procedures for solving makes knowledge reusable. The birth of algebra is the turn by which calculation changed from a craftsman's skill into steps anyone can follow — the headwaters of the whole idea of an algorithm."
  },
  "related": [
   "m01",
   "m10"
  ],
  "rooms": []
 },
 "m10": {
  "numbers": [
   {
    "k": {
     "ja": "最初の解法",
     "en": "First solution"
    },
    "v": "デル・フェロ、1515年頃"
   },
   {
    "k": {
     "ja": "公開試合",
     "en": "Public contest"
    },
    "v": "タルタリア対フィオール、1535年"
   },
   {
    "k": {
     "ja": "公表",
     "en": "Publication"
    },
    "v": "カルダーノ『アルス・マグナ』1545年"
   }
  ],
  "mechanism": {
   "ja": "三次方程式の一般解は、未知数を置き換えて二次の項を消し、平方根と立方根を組み合わせる公式で得られる。鍵は、解く途中で負の数の平方根が現れる場合があることだった。この「ありえない数」を通らないと実数の解に届かないことが、後の虚数の導入を迫った。",
   "en": "The general solution of the cubic is obtained by a substitution that removes the quadratic term, then combining square and cube roots in a formula. The key difficulty was that square roots of negative numbers can appear along the way. That real answers could be reached only by passing through such 'impossible' numbers forced the later introduction of imaginary numbers."
  },
  "story": {
   "ja": "ルネサンスのイタリアでは、数学者が解法を秘伝として公開試合で競った。デル・フェロが見つけた三次方程式の解法は弟子を経て、1535年の試合でタルタリアが再発見し勝利する。カルダーノはタルタリアから秘密の誓いのもとで解法を聞き出したが、1545年の『アルス・マグナ』で公表してしまい、激しい争いになった。秘伝の時代から、公開して検証される数学への転換点である。勝敗そのものより、公開された公式の方が長く残った。",
   "en": "In Renaissance Italy, mathematicians kept methods secret and competed in public contests. Del Ferro's solution of the cubic passed to his student, and Tartaglia rediscovered it to win a contest in 1535. Cardano drew the method from Tartaglia under an oath of secrecy, then published it in his Ars Magna of 1545, provoking a bitter dispute. It marks the turn from secret arts toward mathematics that is published and checked. More than the contest itself, it was the published formula that endured."
  },
  "lens": {
   "ja": "知識を隠すか、公開するかで、数学の進み方は変わる。この争いは醜いが、結果として解法は印刷され、誰もが検証し改良できる形になった。学問の公開性という規範が生まれる現場の一つである。検証できることが、信頼を作るのである。",
   "en": "Whether knowledge is hidden or published changes how mathematics advances. The quarrel was ugly, but its outcome put the method into print, where anyone could verify and improve it. It is one of the scenes where the norm of openness in scholarship was born. Verifiability is what creates trust."
  },
  "related": [
   "m09",
   "m11"
  ],
  "rooms": []
 },
 "m11": {
  "numbers": [
   {
    "k": {
     "ja": "整備した書物",
     "en": "Book that systematised them"
    },
    "v": "ボンベリ『代数学』1572年"
   },
   {
    "k": {
     "ja": "単位",
     "en": "Unit"
    },
    "v": "i（i² = −1）"
   },
   {
    "k": {
     "ja": "幾何の姿",
     "en": "Geometric form"
    },
    "v": "複素平面（後に整備）"
   }
  ],
  "mechanism": {
   "ja": "虚数は、2乗すると負になる数である。実数の直線上には居場所がないため長く疑われたが、演算の規則を定めれば矛盾なく計算できる。複素数は実部と虚部の組であり、平面上の点として表すと、掛け算が回転と拡大に対応することが見えるようになった。",
   "en": "An imaginary number is one whose square is negative. Having no place on the real line, such numbers were long doubted, but once rules of calculation are fixed they can be used without contradiction. A complex number is a pair of real and imaginary parts; plotted as a point in the plane, multiplication is seen to correspond to rotation and scaling."
  },
  "story": {
   "ja": "三次方程式の公式は、答えが実数でも途中で負の数の平方根を避けて通れなかった。カルダーノはこれを「精神的拷問」と呼びながら計算し、1572年にボンベリが『代数学』で複素数の演算を整備した。実在を疑われ続けたこの数は、後に複素平面という幾何の居場所を得て、電気工学や量子力学に欠かせない道具へと育っていく。デカルトが「虚数（imaginary）」という名を付けたことも、当時の疑いの深さを映している。",
   "en": "The cubic formula could not avoid square roots of negative numbers even when the answer was real. Cardano calculated with them while calling it a kind of mental torture, and in 1572 Bombelli set out the arithmetic of complex numbers in his Algebra. Long doubted as unreal, these numbers later gained a geometric home in the complex plane and grew into indispensable tools in electrical engineering and quantum mechanics. That Descartes coined the name 'imaginary' also reflects how deep the suspicion ran."
  },
  "lens": {
   "ja": "「実在するか」の答えは、使える規則と居場所が見つかるかどうかで決まった。虚数は、存在の議論より先に計算が進み、後から意味が追いついた例であり、数学の対象が発見だけでなく発明でも広がることを示す。",
   "en": "Whether they 'exist' was settled by finding workable rules and a place for them. Imaginary numbers are a case where calculation ran ahead of meaning and interpretation caught up later, showing that mathematics widens not only by discovery but also by invention."
  },
  "related": [
   "m10",
   "m26"
  ],
  "rooms": []
 },
 "m12": {
  "numbers": [
   {
    "k": {
     "ja": "ガロアの生涯",
     "en": "Galois's life"
    },
    "v": "1811–1832年（20歳で死去）"
   },
   {
    "k": {
     "ja": "解の公式がない次数",
     "en": "Degree with no general formula"
    },
    "v": "5次以上"
   },
   {
    "k": {
     "ja": "先行結果",
     "en": "Earlier result"
    },
    "v": "アーベル、1824年"
   }
  ],
  "mechanism": {
   "ja": "方程式が根号で解けるかどうかは、解の置換が作る「群」の構造で決まる、というのがガロアの考えである。群が段階的にほどける形（可解群）である場合に限り、公式が存在する。五次方程式ではそうならない場合があるため、一般解の公式は存在しない。",
   "en": "Galois's idea was that whether an equation can be solved by radicals is decided by the structure of the group formed by permutations of its roots. A formula exists only when the group can be dismantled step by step, a solvable group. For some quintics this fails, so no general formula exists."
  },
  "story": {
   "ja": "五次方程式の公式探しは300年続いた。アーベルは1824年に一般解の不存在を示したが、ガロアは「なぜ解けないか」を群の考えで深く解明した。数学の外では熱烈な共和主義者でもあり、1830年の七月革命に参加して退学処分を受け、政治活動で2度投獄された。彼は1832年、決闘の前夜に、友人宛ての手紙と数学の原稿を一晩で書き残し、翌日20歳で命を落とした。原稿は長く理解されず、出版されたのは死後14年、1846年である。群論はここから現代数学の中心概念へ育った。手紙では、原稿を当時の数学者たちへ届けてほしいと友人に託している。",
   "en": "The search for a quintic formula lasted three centuries. Abel showed in 1824 that no general solution exists, but Galois explained deeply why, through the idea of groups. Outside mathematics he was a fervent republican: he joined the July Revolution of 1830, was expelled from his school, and was twice imprisoned for his political activity. In 1832, on the night before a duel, he wrote out a letter to a friend and his mathematical manuscripts in a single night, and died the next day at twenty. The papers long went ununderstood and were published only in 1846, fourteen years after his death. Group theory grew from here into a central concept of modern mathematics. In the letter he asked his friend to have the manuscripts passed to the mathematicians of the day."
  },
  "lens": {
   "ja": "「解けない」という否定的な答えが、対称性を扱う群という新しい言語を生んだ。できないことの証明は終わりではなく、問題の見方そのものを作り替える始まりになりうる。ガロアの夜はその象徴である。",
   "en": "The negative answer 'it cannot be solved' gave birth to a new language, groups, for handling symmetry. Proving impossibility is not an ending; it can be the beginning of remaking how a problem is seen. Galois's night is the emblem of that."
  },
  "related": [
   "m09",
   "m30"
  ],
  "rooms": []
 },
 "m13": {
  "numbers": [
   {
    "k": {
     "ja": "発表",
     "en": "Published"
    },
    "v": "ネイピア、1614年"
   },
   {
    "k": {
     "ja": "変える計算",
     "en": "Conversion"
    },
    "v": "掛け算 → 足し算"
   },
   {
    "k": {
     "ja": "生んだ道具",
     "en": "Tool it produced"
    },
    "v": "計算尺"
   }
  ],
  "mechanism": {
   "ja": "対数は、掛け算を足し算に変える仕組みである。大きな数の積を求める代わりに、対数表でそれぞれの対数を引き、足してから表を逆に引けば答えが得られる。累乗の指数を数として扱うことで、桁の大きな計算の手間が劇的に減った。",
   "en": "A logarithm turns multiplication into addition. Instead of multiplying large numbers directly, you look up each logarithm in a table, add them, and read the table backwards for the answer. By treating the exponent in a power as a number in its own right, the labour of large calculations fell dramatically."
  },
  "story": {
   "ja": "1614年、スコットランドのネイピアは20年をかけた対数表を発表した。天文計算のような膨大な掛け算に苦しむ時代に、これは計算の革命だった。「天文学者の寿命を倍にした」という言葉は、後にラプラスに帰される表現として伝えられている。対数は計算尺を生み、電卓が普及する20世紀後半まで、技術者の日常の道具であり続けた。ブリッグスが常用対数を整えたことで、表は航海や測量の現場へも広がっていった。",
   "en": "In 1614 John Napier of Scotland published the logarithm tables he had spent twenty years preparing. In an age burdened by the vast multiplications of astronomy, it was a revolution in calculation. The remark that logarithms doubled the life of the astronomer is traditionally attributed to Laplace. Logarithms gave rise to the slide rule, which remained an engineer's daily tool until calculators spread in the late twentieth century. Briggs's recasting of them as common logarithms carried the tables into navigation and surveying as well."
  },
  "lens": {
   "ja": "難しい操作を易しい操作に翻訳する——対数はその古典的な成功例である。指数的な広がりを足し算の世界に圧縮する見方は、音のデシベルや地震の規模など、桁違いの量を扱う現代の物差しにも受け継がれている。",
   "en": "Translating a hard operation into an easy one: logarithms are the classical success of that idea. The view that compresses exponential spread into the world of addition lives on in modern scales for quantities spanning many orders of magnitude, from decibels to earthquake magnitude."
  },
  "related": [
   "m01",
   "m40"
  ],
  "rooms": []
 },
 "m14": {
  "numbers": [
   {
    "k": {
     "ja": "ネーターの生涯",
     "en": "Noether's life"
    },
    "v": "1882–1935年"
   },
   {
    "k": {
     "ja": "ネーターの定理",
     "en": "Noether's theorem"
    },
    "v": "1918年"
   },
   {
    "k": {
     "ja": "対応",
     "en": "Correspondence"
    },
    "v": "連続対称性 ↔ 保存則"
   }
  ],
  "mechanism": {
   "ja": "ネーターの定理は、物理法則が連続的な対称性を持つとき、それに対応する保存量が必ず存在することを示す。時間をずらしても法則が変わらなければエネルギーが保存し、場所をずらしても変わらなければ運動量が保存する。対称性と保存則は表裏一体なのである。",
   "en": "Noether's theorem shows that whenever a physical law has a continuous symmetry, there is a corresponding conserved quantity. If the laws are unchanged by shifting in time, energy is conserved; if unchanged by shifting in space, momentum is conserved. Symmetry and conservation are two faces of one fact."
  },
  "story": {
   "ja": "エミー・ネーターは、女性であることを理由に長く無給で講義し、正式な地位を得るのに苦労した数学者である。1918年に発表した定理はアインシュタインの一般相対性理論の要請に応えたもので、物理学の最も深い原理の一つになった。同時に彼女は環論など抽象代数を築き、「抽象代数の母」と呼ばれる。1933年にナチスの迫害を逃れてアメリカへ渡り、1935年に世を去った。彼女の仕事は、生前よりも死後にいっそう高く評価されることになった。",
   "en": "Emmy Noether lectured for years without pay because she was a woman, and struggled to gain a formal position. Her theorem of 1918, answering a need in Einstein's general relativity, became one of the deepest principles in physics. At the same time she built abstract algebra, including ring theory, and is called the mother of abstract algebra. In 1933 she fled Nazi persecution for America, and died in 1935. Her work came to be valued even more highly after her death than in her lifetime."
  },
  "lens": {
   "ja": "「何が変わらないか」から「何が保存されるか」が導ける。この視点は、現象の細部ではなく構造を見る抽象代数の考え方そのものであり、現代物理の設計図の書き方を決めた。対称性は美しさではなく、法則の骨格である。",
   "en": "From 'what does not change' one can derive 'what is conserved'. That viewpoint is abstract algebra itself — looking at structure rather than surface detail — and it fixed how modern physics is designed. Symmetry is not decoration; it is the skeleton of law."
  },
  "related": [
   "m12",
   "m19"
  ],
  "rooms": [
   {
    "href": "../stars/",
    "label": {
     "ja": "宇宙",
     "en": "COSMOS"
    },
    "note": {
     "ja": "一般相対性理論や宇宙の法則に、対称性と保存則の考え方がどう生きているかを見るために。",
     "en": "To see how the ideas of symmetry and conservation live inside general relativity and the laws governing the cosmos."
    }
   }
  ]
 },
 "m15": {
  "numbers": [
   {
    "k": {
     "ja": "定理",
     "en": "Theorem"
    },
    "v": "a² + b² = c²（直角三角形）"
   },
   {
    "k": {
     "ja": "先行知識",
     "en": "Earlier knowledge"
    },
    "v": "プリンプトン322、紀元前1800年頃"
   },
   {
    "k": {
     "ja": "ルーミスの証明集",
     "en": "Loomis's collection"
    },
    "v": "370の証明（1940年第2版の内訳合計）"
   }
  ],
  "mechanism": {
   "ja": "直角三角形では、直角をはさむ2辺の長さの2乗の和が、斜辺の長さの2乗に等しい。面積の切り分け、相似、代数など、証明の方法は無数にあり、同じ事実を多くの角度から確かめられる。距離の定義そのものとして、座標平面の2点間の距離もこの定理で与えられる。",
   "en": "In a right triangle, the sum of the squares of the two sides around the right angle equals the square of the hypotenuse. It can be proved in countless ways — by dissecting areas, by similarity, by algebra — confirming one fact from many angles. As the very definition of distance, the gap between two points in the coordinate plane is also given by this theorem."
  },
  "story": {
   "ja": "定理はピタゴラスの名を持つが、関係自体はバビロニアの粘土板プリンプトン322（紀元前1800年頃）など、それ以前の文明でも知られていた。証明を集める営みも長く、ルーミスは『The Pythagorean Proposition』に証明を収録した。その数は371と紹介されることが多いが、本の内訳（代数109・幾何255・四元数4・動力学2）を合計すると370であり、数え方に揺れがある。証明は今も増え続けている。",
   "en": "The theorem bears Pythagoras's name, but the relation was already known to earlier civilisations, as on the Babylonian tablet Plimpton 322 of about 1800 BCE. Collecting proofs also has a long history: Loomis gathered them in The Pythagorean Proposition. The collection is often introduced as 371 proofs, yet its own breakdown — 109 algebraic, 255 geometric, 4 quaternionic and 2 dynamic — totals 370, so the count varies by source. New proofs still appear."
  },
  "lens": {
   "ja": "一つの事実に何百もの証明があることは、数学では「分かった」が一通りではないことを示す。証明ごとに違う構造が見える。ピタゴラスの定理は、答えの正しさだけでなく、理解の多様さそのものを教えてくれる定理である。",
   "en": "That one fact can have hundreds of proofs shows that in mathematics 'understanding' comes in more than one form. Each proof reveals a different structure. The Pythagorean theorem teaches not only that an answer is right, but the diversity of understanding itself."
  },
  "related": [
   "m16",
   "m24"
  ],
  "rooms": []
 },
 "m16": {
  "numbers": [
   {
    "k": {
     "ja": "巻数",
     "en": "Books"
    },
    "v": "全13巻"
   },
   {
    "k": {
     "ja": "命題の総数",
     "en": "Propositions in total"
    },
    "v": "465"
   },
   {
    "k": {
     "ja": "出発点",
     "en": "Starting points"
    },
    "v": "定義・公準5・公理（共通概念）"
   }
  ],
  "mechanism": {
   "ja": "『原論』の方法は、少数の定義と公準（要請）と公理を出発点に置き、そこから命題を一つずつ証明して積み上げることである。前の命題が次の命題の材料になり、全体が依存関係の建物になる。この「公理から演繹する」型が、後のあらゆる数学の書き方の規範になった。",
   "en": "The method of the Elements is to start from a small set of definitions, postulates and common notions, then prove propositions one by one and stack them up. Earlier propositions become material for later ones, and the whole becomes a building of dependencies. This pattern, deduction from axioms, became the norm for writing all later mathematics."
  },
  "story": {
   "ja": "紀元前300年頃、アレクサンドリアのユークリッドは当時の数学を全13巻・465命題の『原論』に編んだ。内容の多くは先人の成果の整理だが、公理から全体を組み立てる構成そのものが革新だった。この書は2000年以上にわたり教科書として読み継がれ、印刷術の発明後も版を重ねた。幾何学だけでなく、「証明とは何か」の基準を文明に刻んだ書物である。アラビア語訳を経てヨーロッパへ戻った伝播の広さも、この書の影響力を示している。",
   "en": "Around 300 BCE, Euclid of Alexandria compiled the mathematics of his time into the Elements: 13 books and 465 propositions. Much of the content organises earlier results, but the innovation was the architecture itself, building everything from axioms. The book served as a textbook for over two thousand years and went through edition after edition after printing. It inscribed into civilisation not only geometry but the very standard of what a proof is. Its transmission, returning to Europe through Arabic translation, also shows the reach of its influence."
  },
  "lens": {
   "ja": "知識は、項目の集まりではなく、依存し合う建物として組める。『原論』はその最初の大規模な実例であり、土台を明示して積むという姿勢は、現代のソフトウェアや制度の設計にも通じる考え方である。",
   "en": "Knowledge can be assembled not as a heap of items but as a building of mutual dependencies. The Elements is the first large-scale example, and its stance — state your foundations, then build — carries through to the design of modern software and institutions."
  },
  "related": [
   "m02",
   "m15",
   "m18"
  ],
  "rooms": []
 },
 "m17": {
  "numbers": [
   {
    "k": {
     "ja": "影の傾き",
     "en": "Angle of the shadow"
    },
    "v": "7.2度（円周の1/50）"
   },
   {
    "k": {
     "ja": "2都市間の距離",
     "en": "Distance between the cities"
    },
    "v": "5,000スタディオン"
   },
   {
    "k": {
     "ja": "地球の周長",
     "en": "Circumference of the Earth"
    },
    "v": "250,000スタディオン（約39,000km）"
   }
  ],
  "mechanism": {
   "ja": "夏至の正午、シエネでは太陽が真上に来て井戸の底まで光が届くのに、アレクサンドリアでは棒の影が傾く。その角度7.2度は円の1/50に当たる。2都市の距離が地球の円周の1/50だと考え、距離に50を掛けて周長を出した。",
   "en": "At noon on the summer solstice, the Sun stood directly overhead at Syene, lighting the bottom of a well, while at Alexandria a stick cast a tilted shadow. That angle, 7.2 degrees, is 1/50 of a circle. Treating the distance between the cities as 1/50 of Earth's circumference, he multiplied it by 50 to get the whole."
  },
  "story": {
   "ja": "紀元前240年頃、アレクサンドリアの図書館長だったエラトステネスは、夏至の日にシエネ（現在のアスワン）では影が消えるという報告を聞いた。同じ時刻にアレクサンドリアで影を測ると7.2度傾いていた。彼はキャラバンの歩測で得た2都市間の距離5,000スタディオンに50を掛け、地球の周長を250,000スタディオンと算出した。スタディオンの換算には幅があるが約39,000km前後となり、実際の約40,075kmにかなり近い。地球を一周せず、影と角度だけで惑星の大きさを測った最初の試みだった。",
   "en": "Around 240 BCE, Eratosthenes, head of the Library of Alexandria, heard that at Syene (modern Aswan) shadows vanished at noon on the summer solstice. Measuring a shadow at Alexandria at the same moment, he found a tilt of 7.2 degrees. Multiplying the caravan-measured distance of 5,000 stadia between the cities by 50, he arrived at a circumference of 250,000 stadia. Depending on the conversion, that is roughly 39,000 km, close to the actual figure of about 40,075 km. It was the first attempt to measure a planet using only a shadow and an angle, without travelling around it."
  },
  "lens": {
   "ja": "惑星の大きさは、旅をして測るものではなく、幾何学で計算できるものになった。局所的な影の角度と距離の比から全体を推す——この「測れないものは比で測る」という発想は、その後の測量と天文学の土台になった。",
   "en": "The size of a planet stopped being something you had to travel to measure and became something geometry could compute. Inferring the whole from a local angle and a ratio — this idea of measuring the unmeasurable through proportions became a foundation of surveying and astronomy."
  },
  "related": [
   "m03",
   "m19"
  ],
  "rooms": [
   {
    "href": "../earth/",
    "label": {
     "ja": "地球と生命",
     "en": "EARTH"
    },
    "note": {
     "ja": "影から周長を出したその惑星そのものの姿と、生命の歴史を地球と生命の部屋でたどる。",
     "en": "Follow the story of the very planet whose circumference was found from a shadow, and of the life it carries, in the Earth & Life room."
    }
   },
   {
    "href": "../stars/",
    "label": {
     "ja": "宇宙",
     "en": "COSMOS"
    },
    "note": {
     "ja": "地球の大きさが分かって初めて、月や太陽までの距離も測れるようになった。宇宙の距離の測り方を宇宙の部屋で見る。",
     "en": "Once Earth's size was known, distances to the Moon and Sun could be measured too. See how cosmic distances are measured in the COSMOS room."
    }
   }
  ]
 },
 "m18": {
  "numbers": [
   {
    "k": {
     "ja": "刊行年",
     "en": "Year of publication"
    },
    "v": "1637年"
   },
   {
    "k": {
     "ja": "付録の数",
     "en": "Appendices to the Discourse"
    },
    "v": "3編（最後が『幾何学』）"
   },
   {
    "k": {
     "ja": "点を表す数",
     "en": "Numbers fixing a point"
    },
    "v": "2つ（xとy）"
   }
  ],
  "mechanism": {
   "ja": "平面上の点に2つの数（xとy）の組を対応させると、直線や円などの図形は方程式で書ける。逆に方程式の解の集まりは図形として描ける。幾何の問題は代数の計算に、代数の結果は図形の性質に、互いに翻訳できるようになった。",
   "en": "Assign each point of a plane a pair of numbers (x and y), and figures such as lines and circles can be written as equations. Conversely, the set of solutions of an equation can be drawn as a figure. Geometry problems could now be translated into algebraic calculation, and algebraic results back into properties of figures."
  },
  "story": {
   "ja": "1637年、デカルトは哲学書『方法序説』の付録として『幾何学』を刊行した。付録3編の最後に置かれたこの小著で、座標による図形と方程式の対応が初めて体系的に示された。ほぼ同時期にフェルマーも同じ着想に独立に到達していたが、刊行の形で広く伝わったのはデカルトの側だった。ラテン語訳を通じてヨーロッパ中に広まり、やがて微積分の発明へつながる土台となった。デカルトの名は直交座標を指す「カルテシアン座標」という呼び名に残っている。",
   "en": "In 1637 Descartes published La Géométrie as an appendix to his philosophical Discourse on Method. Placed last of the three appendices, this short work gave the first systematic account of the correspondence between figures and equations through coordinates. Fermat reached the same idea independently at almost the same time, but it was Descartes' version that spread in print. Through its Latin translation it travelled across Europe and became part of the groundwork for the invention of calculus. Descartes' name survives in the term 'Cartesian coordinates'."
  },
  "lens": {
   "ja": "図形は「見るもの」から「計算するもの」になった。座標は空間に住所を与え、位置・軌道・形をすべて数の問題に変えた。地図、設計、物理学、そして今日の画面上のあらゆる描画は、この翻訳の仕組みの上に成り立っている。",
   "en": "Figures stopped being only things to look at and became things to compute. Coordinates gave every place in space an address and turned position, orbit and shape into problems about numbers. Maps, engineering, physics and every image drawn on a screen today rest on this translation."
  },
  "related": [
   "m16",
   "m25"
  ],
  "rooms": []
 },
 "m19": {
  "numbers": [
   {
    "k": {
     "ja": "ロバチェフスキーの発表",
     "en": "Lobachevsky's publication"
    },
    "v": "1829年"
   },
   {
    "k": {
     "ja": "ボヤイの付録の刊行",
     "en": "Bolyai's appendix"
    },
    "v": "1832年"
   },
   {
    "k": {
     "ja": "リーマンの講演",
     "en": "Riemann's lecture"
    },
    "v": "1854年"
   }
  ],
  "mechanism": {
   "ja": "『原論』の第5公準（平行線公準）を否定しても矛盾しない幾何学が作れる。直線の外の1点を通る平行線が2本以上引ける世界（双曲幾何）や、平行線が存在しない世界（楕円幾何）では、三角形の内角の和は180度からずれる。",
   "en": "Geometries that deny Euclid's fifth postulate — the parallel postulate — can still be consistent. In hyperbolic geometry, more than one parallel passes through a point outside a line; in elliptic geometry, none do. In both, the angles of a triangle no longer add up to 180 degrees."
  },
  "story": {
   "ja": "平行線公準は2千年にわたり、他の公理から証明できるはずだと試され続けた。1829年、ロシアのロバチェフスキーが公準を否定する幾何学を発表し、1832年にはハンガリーのボヤイも独立に同じ境地へ至ったが、当初はほとんど顧みられなかった。1854年、リーマンが曲がった空間そのものを扱う講演を行い、幾何学は空間の形を選ぶ学問になった。半世紀余り後、この枠組みがアインシュタインの一般相対性理論（1915年）を記述する言葉になった。",
   "en": "For two thousand years, mathematicians tried to prove the parallel postulate from the other axioms. In 1829 Lobachevsky in Russia published a geometry that denied it, and in 1832 Bolyai in Hungary independently reached the same ground; both were largely ignored at first. In 1854 Riemann lectured on curved space itself, and geometry became the study of choosing the shape of space. Half a century later, this framework became the language of Einstein's general theory of relativity (1915)."
  },
  "lens": {
   "ja": "「当たり前」の公理は、選べる前提のひとつに過ぎなかった。空間が平らかどうかは論理ではなく実測の問題になり、幾何学は宇宙の形を問う物理学と結びついた。絶対だった土台が相対化された転換点である。",
   "en": "An axiom taken as obvious turned out to be one choice among several. Whether space is flat became a question for measurement, not logic, and geometry joined the physics that asks what shape the universe has. The absolute ground had become relative."
  },
  "related": [
   "m16",
   "m14"
  ],
  "rooms": [
   {
    "href": "../stars/",
    "label": {
     "ja": "宇宙",
     "en": "COSMOS"
    },
    "note": {
     "ja": "曲がった空間の幾何学は、重力で曲がる宇宙を書く言葉になった。一般相対性理論の舞台を宇宙の部屋でたどる。",
     "en": "The geometry of curved space became the language for a universe bent by gravity. Follow the stage of general relativity in the COSMOS room."
    }
   }
  ]
 },
 "m20": {
  "numbers": [
   {
    "k": {
     "ja": "辺の数",
     "en": "Number of sides"
    },
    "v": "17"
   },
   {
    "k": {
     "ja": "証明したガウスの年齢",
     "en": "Gauss's age at the proof"
    },
    "v": "18歳（1796年3月）"
   },
   {
    "k": {
     "ja": "ケレスの軌道計算",
     "en": "Orbit calculation for Ceres"
    },
    "v": "1801年"
   }
  ],
  "mechanism": {
   "ja": "正n角形が定規とコンパスで作図できるのは、nが2の冪と相異なるフェルマー素数の積の形のときに限る。17はフェルマー素数なので作図可能で、ガウスはcos(2π/17)を平方根だけで表す式を導いてこれを証明した。",
   "en": "A regular n-gon can be constructed with straightedge and compass exactly when n is a power of two times a product of distinct Fermat primes. Since 17 is a Fermat prime, construction is possible, and Gauss proved it by deriving an expression for cos(2π/17) using only square roots."
  },
  "story": {
   "ja": "1796年3月、18歳のガウスは正十七角形が定規とコンパスだけで作図できると証明した。古代ギリシャ以来2千年、作図可能と知られた正多角形に新しい例が加わったのは初めてで、彼はこの発見を機に数学の道へ進む決意をしたと伝わる。1801年には、発見直後に行方不明となった小惑星ケレスについて、わずかな観測記録から軌道を計算し、同年12月の再発見を導いた。この方法は1809年の『天体運動論』にまとめられた。",
   "en": "In March 1796, the eighteen-year-old Gauss proved that a regular heptadecagon can be constructed with straightedge and compass alone. It was the first new constructible regular polygon in two thousand years, since Greek antiquity, and the discovery is said to have settled his choice of mathematics as a career. In 1801 he calculated the orbit of the asteroid Ceres, lost soon after its discovery, from a handful of observations, guiding its recovery that December. The method was set out in his Theoria Motus of 1809."
  },
  "lens": {
   "ja": "「作れるかどうか」は腕前ではなく、数の性質で決まる問題だった。作図という職人の技の問いに代数の構造で答える——幾何と代数を往復する近代数学の進み方が、10代の少年の証明にすでに現れている。",
   "en": "Whether something can be constructed turned out to depend not on skill but on the properties of numbers. Answering a craftsman's question about drawing with the structure of algebra — this back-and-forth between geometry and algebra, characteristic of modern mathematics, is already present in a teenager's proof."
  },
  "related": [
   "m15",
   "m35"
  ],
  "rooms": [
   {
    "href": "../stars/",
    "label": {
     "ja": "宇宙",
     "en": "COSMOS"
    },
    "note": {
     "ja": "ガウスの軌道計算が再発見に導いた小惑星ケレスは、準惑星として宇宙の部屋に登場する。",
     "en": "Ceres, the asteroid Gauss's orbit calculation brought back, appears as a dwarf planet in the COSMOS room."
    }
   }
  ]
 },
 "m21": {
  "numbers": [
   {
    "k": {
     "ja": "報告された年",
     "en": "Year reported"
    },
    "v": "1858年"
   },
   {
    "k": {
     "ja": "面の数",
     "en": "Number of sides"
    },
    "v": "1つだけ"
   },
   {
    "k": {
     "ja": "境界（ふち）の数",
     "en": "Number of edges"
    },
    "v": "1本だけ"
   }
  ],
  "mechanism": {
   "ja": "細長い紙の帯の両端を、片方を半回転（180度）ひねってから貼り合わせると、表と裏の区別がない曲面ができる。帯の上を1周すると裏側だった場所へ戻り、2周して初めて元の位置と向きに戻る。向き付け不可能な曲面の代表例である。",
   "en": "Take a long strip of paper, twist one end by half a turn (180 degrees), and join the ends: the result is a surface with no distinction between front and back. One trip around the strip brings you to what was the other side; only after two circuits do you return to your starting point and orientation. It is the classic example of a non-orientable surface."
  },
  "story": {
   "ja": "1858年、ドイツのメビウスとリスティングがほぼ同時期にこの曲面を報告した。メビウスの仕事は生前には注目されず、遺稿の整理を通じて広く知られるようになった。中央線に沿ってハサミを入れると、帯は2つに分かれず、2回ひねれた1本の長い帯になる——手を動かすと予想が外れる面白さから、トポロジー（位相幾何学）の入口として定番になった。1882年には、内と外の区別がない閉曲面「クラインの壺」も発表された。",
   "en": "In 1858, Möbius and Listing in Germany reported this surface at almost the same time. Möbius's work attracted little attention in his lifetime and became widely known through his posthumous papers. Cut along the centre line, the strip does not split in two but becomes one longer strip with two full twists — this hands-on surprise made it a standard doorway into topology. In 1882 came the Klein bottle, a closed surface with no inside or outside."
  },
  "lens": {
   "ja": "「表と裏」「内と外」は、図形に最初から備わった性質ではなく、たどり方次第で崩れる約束事だった。長さや角度ではなく、つながり方そのものを問うトポロジーの視点は、ここから日常の手触りを持って始まった。",
   "en": "'Front and back' and 'inside and outside' turned out not to be built into a shape, but conventions that can collapse depending on how you travel over it. Topology, which asks about connectedness rather than length or angle, begins here with something you can hold in your hands."
  },
  "related": [
   "m22",
   "m31"
  ],
  "rooms": []
 },
 "m22": {
  "numbers": [
   {
    "k": {
     "ja": "「フラクタル」の命名",
     "en": "Coining of 'fractal'"
    },
    "v": "1975年"
   },
   {
    "k": {
     "ja": "コッホ曲線の次元",
     "en": "Dimension of the Koch curve"
    },
    "v": "約1.262次元"
   },
   {
    "k": {
     "ja": "国境線の公表値の食い違い",
     "en": "Disputed border length"
    },
    "v": "987kmと1,214km（約20%差）"
   }
  ],
  "mechanism": {
   "ja": "拡大しても同じような形が繰り返し現れる図形を自己相似という。海岸線は測る物差しを細かくするほど長く測れ、長さが一定の値に収束しない。その複雑さを、整数でない「フラクタル次元」で測るのがマンデルブロの提案だった。",
   "en": "A shape in which similar forms recur at every scale is called self-similar. A coastline measures longer the finer the ruler used, and its length never settles to one value. Mandelbrot's proposal was to measure such complexity with a 'fractal dimension' that need not be a whole number."
  },
  "story": {
   "ja": "気象学者リチャードソンは、国境線の長さの公表値が国によって食い違うことに気づき、測る縮尺によって海岸線の長さが変わることを実測で示した。1975年、IBMの研究者マンデルブロは、ラテン語のfractus（砕けた）に由来する「フラクタル」という語を作り、こうした不規則な形を一つの幾何学としてまとめ上げた。雲、山脈、河川、樹木の枝分かれ——滑らかな図形では書けなかった自然の形に、初めて共通の言葉が与えられた。",
   "en": "The meteorologist Richardson noticed that published lengths of borders disagreed between countries, and showed by measurement that a coastline's length depends on the scale of the ruler. In 1975, Mandelbrot, a researcher at IBM, coined the word 'fractal' from the Latin fractus, 'broken', and gathered such irregular shapes into a single geometry. Clouds, mountain ranges, rivers and the branching of trees — forms that smooth figures could never describe — were given a common language for the first time."
  },
  "lens": {
   "ja": "自然の形は「大まかには丸い」のではなく、どの縮尺でも同じ複雑さを持つことがある。長さすら測り方で変わるという事実は、測定とは何かを問い直し、コンピュータ・グラフィックスで山や雲を描く方法まで変えた。",
   "en": "Natural shapes are not merely 'roughly round'; they can carry the same complexity at every scale. The fact that even length depends on how you measure forced a rethink of measurement itself, and changed how mountains and clouds are drawn in computer graphics."
  },
  "related": [
   "m21",
   "m38"
  ],
  "rooms": [
   {
    "href": "../earth/",
    "label": {
     "ja": "地球と生命",
     "en": "EARTH"
    },
    "note": {
     "ja": "測るほど伸びる海岸線や枝分かれする河川など、地球の表面の複雑な形を地球と生命の部屋で見る。",
     "en": "See the complex shapes of Earth's surface — coastlines that grow as you measure them and branching rivers — in the Earth & Life room."
    }
   }
  ]
 },
 "m23": {
  "numbers": [
   {
    "k": {
     "ja": "橋の数",
     "en": "Number of bridges"
    },
    "v": "7つ"
   },
   {
    "k": {
     "ja": "陸地の数",
     "en": "Number of land masses"
    },
    "v": "4つ"
   },
   {
    "k": {
     "ja": "奇数本の橋が集まる陸地",
     "en": "Land masses with an odd number of bridges"
    },
    "v": "4つすべて"
   }
  ],
  "mechanism": {
   "ja": "橋と陸地を「点（頂点）と線（辺）」だけに置き換えると、一筆書きができるのは、奇数本の線が出る点が0個か2個のときに限る。ケーニヒスベルクでは4つの陸地すべてに奇数本の橋が集まっていたため、7つの橋を一度ずつ渡る道は存在しない。",
   "en": "Replace the land masses with points (vertices) and the bridges with lines (edges), and a route using every edge exactly once exists only when the number of vertices with an odd number of edges is zero or two. At Königsberg all four land masses had an odd count, so no route crosses each of the seven bridges exactly once."
  },
  "story": {
   "ja": "1736年、プロイセンの都市ケーニヒスベルクの人々は、プレーゲル川に架かる7つの橋を一度ずつ渡って戻れるかを話題にしていた。オイラーは橋の位置や距離を捨て、陸地を点、橋を線とする図に落として考え、条件を満たさないため不可能だと証明した。具体的な配置を捨象し、つながり方だけを残すこの方法が、グラフ理論とトポロジーの出発点になった。問いの答えは「できない」だったが、その証明の仕方が新しい数学を生んだ。",
   "en": "In 1736 the citizens of Königsberg in Prussia amused themselves with a puzzle: could one walk through the city crossing each of the seven bridges over the Pregel exactly once? Euler discarded positions and distances, reducing the city to points for land and lines for bridges, and proved it impossible because the condition failed. This method — throwing away the concrete layout and keeping only the connections — became the starting point of graph theory and topology. The answer was 'it cannot be done', but the way of proving it created new mathematics."
  },
  "lens": {
   "ja": "大事なのは距離や形ではなく、つながり方だけ——そう割り切ると、地図、回路、ネットワーク、人間関係まで同じ言葉で扱える。捨てることで見える構造がある、という抽象化の威力を示した最初の成功例である。",
   "en": "What matters is not distance or shape but how things connect — accept that, and maps, circuits, networks and human relationships can all be described in the same language. It is the first great success of abstraction: the structure you can see only by throwing things away."
  },
  "related": [
   "m26",
   "m44"
  ],
  "rooms": []
 },
 "m24": {
  "numbers": [
   {
    "k": {
     "ja": "黄金比φの値",
     "en": "Value of the golden ratio φ"
    },
    "v": "約1.618"
   },
   {
    "k": {
     "ja": "パルテノン神殿の竣工",
     "en": "Completion of the Parthenon"
    },
    "v": "紀元前432年"
   },
   {
    "k": {
     "ja": "美学の説が広がった時期",
     "en": "When the beauty claim spread"
    },
    "v": "19世紀以降（1854年〜）"
   }
  ],
  "mechanism": {
   "ja": "黄金比φ=(1+√5)/2は、全体と大きな部分の比が、大きな部分と小さな部分の比に等しくなる分割点として、数学的には正確に定義できる。一方「φの長方形が最も美しい」「古代建築にφが使われた」という主張は、測る場所の選び方で値が変わり、再現性のある裏付けは乏しい。",
   "en": "The golden ratio φ = (1+√5)/2 is defined exactly in mathematics: it is the division point where the ratio of the whole to the larger part equals the ratio of the larger part to the smaller. By contrast, claims that 'rectangles of ratio φ are the most beautiful' or that 'ancient buildings were designed with φ' depend heavily on where one chooses to measure, and reproducible supporting evidence is scarce."
  },
  "story": {
   "ja": "黄金比と美を結びつける説が広がったのは19世紀以降で、1854年にドイツのツァイジングが自然や芸術の普遍法則として唱えたことが大きな起点とされる。パルテノン神殿の正面にφが隠れているという説もよく知られるが、どの線を基準に測るかで比は変わり、設計にφを使ったことを示す古代の記録は見つかっていない。美しいと感じるかどうかと、その比が実在するかどうかは別の問いとして分けて考える必要がある、というのが現在の慎重な見方である。",
   "en": "The idea linking the golden ratio to beauty spread only from the nineteenth century onward; a major starting point was Zeising's 1854 book in Germany, which proclaimed φ a universal law of nature and art. The claim that φ hides in the façade of the Parthenon is famous, but the ratio changes with the lines chosen for measurement, and no ancient record shows that φ was used in its design. The cautious current view is that whether something feels beautiful and whether the ratio is really there are separate questions, to be kept apart."
  },
  "lens": {
   "ja": "数学的に正しい概念と、その名を借りた物語は分けて扱う。φそのものは代数と数列の中に確かに現れるが、「美の法則」としての流用は検証に耐えていない。数字の権威を借りた俗説を見分ける目こそ、このカードの主題である。",
   "en": "A mathematically sound concept and the stories told in its name must be kept apart. φ genuinely appears in algebra and number sequences, but its use as a 'law of beauty' does not withstand checking. Learning to spot folklore that borrows the authority of numbers is the real subject of this card."
  },
  "related": [
   "m04",
   "m15"
  ],
  "rooms": [
   {
    "href": "../art/",
    "label": {
     "ja": "美術",
     "en": "ART"
    },
    "note": {
     "ja": "黄金比が使われたと語られる名画や建築を、検証の目を持って美術の部屋で見直す。",
     "en": "Revisit the famous paintings and buildings said to use the golden ratio, with a checking eye, in the ART room."
    }
   }
  ]
 },
 "m25": {
  "numbers": [
   {
    "k": {
     "ja": "ニュートンの発明",
     "en": "Newton's invention"
    },
    "v": "1665–66年"
   },
   {
    "k": {
     "ja": "ライプニッツの発表",
     "en": "Leibniz's publication"
    },
    "v": "1684年"
   },
   {
    "k": {
     "ja": "先取権論争の本格化",
     "en": "Priority dispute in earnest"
    },
    "v": "1710年代"
   }
  ],
  "mechanism": {
   "ja": "微分は変化の割合（接線の傾き）を、積分は細かく分けた量の合計（面積）を求める計算で、両者は互いに逆の操作として結びつく（微積分学の基本定理）。運動する物体の速度と位置、曲線と面積といった別々の問題が、一つの道具で解けるようになった。",
   "en": "Differentiation finds rates of change (the slope of a tangent); integration sums up finely divided quantities (areas). The fundamental theorem of calculus ties the two together as inverse operations. Separate problems — the speed and position of a moving body, curves and the areas under them — became solvable with a single tool."
  },
  "story": {
   "ja": "1665–66年、ペストで大学が閉鎖され帰郷していたニュートンは、微積分のもとになる方法を独力で組み立てたが、長く公表しなかった。1684年、ライプニッツが独立に到達した微積分を論文として発表し、その簡潔な記号法（dy/dxや∫）が広まった。後にどちらが先かをめぐる先取権論争が英独の数学界を二分し、イギリス数学の発展を遅らせたとされる。発明は独立でも、記号の使いやすさが普及を決めた例になった。",
   "en": "In 1665–66, with his university closed by plague, Newton returned home and built his method of fluxions in private, but left it unpublished for years. In 1684 Leibniz published his own independently developed calculus, and his compact notation (dy/dx and ∫) is what spread. The ensuing priority dispute split the English and German mathematical worlds and is said to have slowed British mathematics. The invention was independent on both sides; what decided its adoption was the usability of the notation."
  },
  "lens": {
   "ja": "「変化」を計算できるようになったことで、運動、成長、増減そのものが数学の対象になった。静止した図形の学問だった数学は、時間とともに動く世界を書く言葉へと変わり、物理学と工学の標準装備になった。",
   "en": "Once change itself could be calculated, motion, growth and fluctuation became objects of mathematics. A science of static figures turned into a language for a world that moves in time, and became standard equipment for physics and engineering."
  },
  "related": [
   "m18",
   "m27",
   "m26"
  ],
  "rooms": []
 },
 "m26": {
  "numbers": [
   {
    "k": {
     "ja": "登場する定数",
     "en": "Constants appearing"
    },
    "v": "5つ（e・i・π・1・0）"
   },
   {
    "k": {
     "ja": "『無限解析入門』の刊行",
     "en": "Introductio in analysin infinitorum"
    },
    "v": "1748年"
   },
   {
    "k": {
     "ja": "e^{iπ}の値",
     "en": "Value of e^{iπ}"
    },
    "v": "−1"
   }
  ],
  "mechanism": {
   "ja": "オイラーの公式e^{iθ}=cosθ+i sinθにθ=πを入れるとe^{iπ}=−1となり、移項すればe^{iπ}+1=0が得られる。指数関数、三角関数、複素数を結ぶ公式の特別な場合で、代数・幾何・解析の定数が1本の式に集まっている。",
   "en": "Put θ = π into Euler's formula e^{iθ} = cos θ + i sin θ and you get e^{iπ} = −1; rearranging gives e^{iπ} + 1 = 0. It is a special case of the formula linking exponentials, trigonometric functions and complex numbers, and it gathers constants from algebra, geometry and analysis into a single line."
  },
  "story": {
   "ja": "1748年、オイラーは『無限解析入門』を刊行し、指数関数と三角関数を複素数の世界で結ぶ公式を体系的に示した。e^{iπ}+1=0という形は、e（自然対数の底）、i（虚数単位）、π（円周率）、1、0という、由来も役割も異なる5つの定数が最短の式で結ばれるため、「最も美しい等式」としばしば称される。オイラーは後年視力を失いながらも膨大な著作を残し、この公式はその業績を象徴する1行になった。",
   "en": "In 1748 Euler published his Introductio in analysin infinitorum, presenting systematically the formula that joins exponential and trigonometric functions in the complex domain. The form e^{iπ} + 1 = 0 is often called the most beautiful identity, because five constants of entirely different origin and role — e, i, π, 1 and 0 — meet in the shortest possible equation. Euler produced an enormous body of work, continuing even after losing his sight, and this formula became the single line that symbolises it."
  },
  "lens": {
   "ja": "別々に生まれた数が、実は一つの構造の顔違いだった——等式の美しさは、その発見の凝縮にある。複素平面の上では回転と拡大と指数関数が同じ操作として見えるようになり、波や振動の扱い方が根本から変わった。",
   "en": "Numbers born separately turned out to be different faces of one structure — the beauty of the identity is that discovery, condensed. On the complex plane, rotation, scaling and exponentiation come to look like the same operation, and the handling of waves and oscillations changed fundamentally."
  },
  "related": [
   "m11",
   "m23",
   "m03"
  ],
  "rooms": []
 },
 "m27": {
  "numbers": [
   {
    "k": {
     "ja": "『熱の解析的理論』の刊行",
     "en": "Théorie analytique de la chaleur"
    },
    "v": "1822年"
   },
   {
    "k": {
     "ja": "分解の材料",
     "en": "Building blocks of the decomposition"
    },
    "v": "正弦波（sin・cos）の和"
   },
   {
    "k": {
     "ja": "高速フーリエ変換（FFT）",
     "en": "Fast Fourier transform (FFT)"
    },
    "v": "1965年"
   }
  ],
  "mechanism": {
   "ja": "どんな複雑な波形も、異なる周波数の正弦波を重ね合わせれば表せる（フーリエ級数）。逆に波形を周波数ごとの成分に分ける操作がフーリエ変換で、信号を「時間の形」から「周波数の内訳」へと書き換える。熱の伝わり方は、この分解によって解かれた。",
   "en": "Any complex waveform can be represented as a sum of sine waves of different frequencies (a Fourier series). The reverse operation, splitting a waveform into its frequency components, is the Fourier transform: it rewrites a signal from 'shape in time' into 'contents by frequency'. The flow of heat was solved by exactly this decomposition."
  },
  "story": {
   "ja": "フランスの物理学者フーリエは、熱が固体の中をどう伝わるかを研究し、どんな初期の温度分布も正弦波の和で表せると主張した。ラグランジュらの反対で論文の公表は遅れたが、1822年の『熱の解析的理論』で刊行された。当時は乱暴に見えた主張はやがて厳密化され、20世紀には音声、画像、通信の信号処理の基礎になった。1965年の高速フーリエ変換（FFT）の登場で、この分解は実時間で計算できる道具になった。",
   "en": "The French physicist Fourier, studying how heat travels through solids, claimed that any initial distribution of temperature could be expressed as a sum of sine waves. Opposition from Lagrange and others delayed publication, but the claim appeared in his Théorie analytique de la chaleur in 1822. What looked reckless at the time was later made rigorous, and in the twentieth century it became the basis of signal processing for sound, images and communications. With the fast Fourier transform (FFT) of 1965, the decomposition became a tool computable in real time."
  },
  "lens": {
   "ja": "複雑な波は「速い波と遅い波の重なり」と見ると単純になる。音色、画像の圧縮、地震波、医療画像——対象を周波数の内訳で見る視点は、熱の研究から生まれて、あらゆる信号の読み方を根本から変えた。",
   "en": "A complex wave becomes simple when seen as a layering of fast and slow waves. Timbre, image compression, seismic waves, medical imaging — the habit of reading things by their frequency contents was born in the study of heat and changed how every kind of signal is read."
  },
  "related": [
   "m25",
   "m40"
  ],
  "rooms": [
   {
    "href": "../sound/",
    "label": {
     "ja": "音楽",
     "en": "SOUND"
    },
    "note": {
     "ja": "音色とは周波数の内訳のこと。フーリエ分解が耳にどう聞こえるかを、音楽の部屋でたどる。",
     "en": "Timbre is a recipe of frequencies. Follow what Fourier decomposition sounds like to the ear in the SOUND room."
    }
   }
  ]
 },
 "m28": {
  "numbers": [
   {
    "k": {
     "ja": "最初の論文",
     "en": "First paper"
    },
    "v": "1874年"
   },
   {
    "k": {
     "ja": "対角線論法",
     "en": "Diagonal argument"
    },
    "v": "1891年"
   },
   {
    "k": {
     "ja": "連続体仮説の独立性の証明",
     "en": "Independence of the continuum hypothesis"
    },
    "v": "1963年（コーエン）"
   }
  ],
  "mechanism": {
   "ja": "無限集合の大きさ（濃度）は、要素を1対1に対応づけられるかどうかで比べる。自然数と実数をどう対応づけても、対角線論法によって必ず漏れる実数が作れるため、実数の濃度は自然数の濃度より大きい。無限にも大小の階層がある。",
   "en": "The size (cardinality) of an infinite set is compared by whether its elements can be put into one-to-one correspondence with another set's. However the natural numbers and the real numbers are paired, the diagonal argument always constructs a real number that is left out, so the reals are strictly more numerous. Infinity comes in a hierarchy of sizes."
  },
  "story": {
   "ja": "1874年、カントールは実数が自然数より多いことを示し、1891年の対角線論法でその証明を鮮やかにやり直した。無限に大小があるという結論は同時代の数学者から強い反発を受け、カントールは精神を病みながらも集合論を守り続けた。彼が残した連続体仮説——自然数と実数の間に濃度は存在しないという主張——は、ゲーデル（1940年）とコーエン（1963年）によって、通常の公理系では証明も反証もできないことが示された。",
   "en": "In 1874 Cantor showed that the real numbers outnumber the natural numbers, and in 1891 he redid the proof elegantly with the diagonal argument. The conclusion that infinities come in different sizes met fierce resistance from contemporaries, and Cantor defended set theory through periods of mental illness. His continuum hypothesis — that no cardinality lies between those of the naturals and the reals — was shown by Gödel (1940) and Cohen (1963) to be neither provable nor disprovable within the usual axiom system."
  },
  "lens": {
   "ja": "無限は一種類ではなかった。数えられる無限と数えられない無限の区別は、計算可能性や証明の限界といった現代の問いへの入口になり、「数える」とは何かを根本から書き換えた。無限を扱う態度そのものが、ここで現代の形になった。",
   "en": "Infinity was not one thing. The distinction between countable and uncountable infinities became a doorway to modern questions about computability and the limits of proof, and rewrote what 'counting' means from the ground up. Our very attitude toward infinity took its modern form here."
  },
  "related": [
   "m08",
   "m30",
   "m29"
  ],
  "rooms": []
 },
 "m29": {
  "numbers": [
   {
    "k": {
     "ja": "問題の数",
     "en": "Number of problems"
    },
    "v": "23"
   },
   {
    "k": {
     "ja": "発表の年",
     "en": "Year presented"
    },
    "v": "1900年"
   },
   {
    "k": {
     "ja": "リーマン予想の番号",
     "en": "The Riemann hypothesis is problem"
    },
    "v": "第8問題"
   }
  ],
  "mechanism": {
   "ja": "1900年の国際数学者会議でヒルベルトが提示した23の問題は、連続体仮説（第1問題）やリーマン予想（第8問題）のように、その後1世紀の研究の進路を決める問いを束ねたもの。解けた問題、独立性が示された問題、未解決の問題が混在している。",
   "en": "The 23 problems Hilbert presented at the 1900 International Congress of Mathematicians bundled questions that would set the course of a century's research: the continuum hypothesis (Problem 1), the Riemann hypothesis (Problem 8) and more. The list mixes problems since solved, problems shown independent of the axioms, and problems still open."
  },
  "story": {
   "ja": "1900年8月、パリの国際数学者会議で38歳のヒルベルトは、来る世紀に数学が解くべき23の問題を提示した。講演で実際に触れたのは一部だったが、公刊された全リストは世界中の数学者にとっての地図になった。第1問題の連続体仮説は、公理系からの独立性という予想外の形で決着し、第8問題のリーマン予想はいまも未解決のまま残る。問題集そのものが研究の方向を設計できる——その手本となった講演である。",
   "en": "In August 1900, at the International Congress of Mathematicians in Paris, the 38-year-old Hilbert presented 23 problems for the coming century. Only some could be covered in the lecture itself, but the full published list became a map for mathematicians worldwide. Problem 1, the continuum hypothesis, was settled in the unexpected form of independence from the axioms; Problem 8, the Riemann hypothesis, remains unsolved today. The lecture became the model of how a list of questions can itself design the direction of research."
  },
  "lens": {
   "ja": "進歩は答えだけでなく、問いの立て方によっても設計できる。良い問題は解く人を育て、分野を作り、ときに「解けないことの証明」という新しい答えの形まで生む。23問題は、数学が自分自身に課した宿題の原型である。",
   "en": "Progress can be designed not only by answers but by the way questions are posed. A good problem trains its solvers, creates fields, and sometimes produces an entirely new form of answer: a proof that it cannot be solved. The 23 problems are the prototype of homework mathematics set for itself."
  },
  "related": [
   "m28",
   "m08",
   "m30"
  ],
  "rooms": []
 },
 "m30": {
  "numbers": [
   {
    "k": {
     "ja": "発表の年",
     "en": "Year published"
    },
    "v": "1931年"
   },
   {
    "k": {
     "ja": "ゲーデルの年齢",
     "en": "Gödel's age"
    },
    "v": "25歳"
   },
   {
    "k": {
     "ja": "定理の数",
     "en": "Number of theorems"
    },
    "v": "2つ（第一・第二不完全性定理）"
   }
  ],
  "mechanism": {
   "ja": "自然数論を含む十分に強い公理系が無矛盾なら、その体系の中では証明も反証もできない命題が必ず存在する（第一不完全性定理）。さらに、その体系自身の無矛盾性を、体系の内側で証明することもできない（第二不完全性定理）。",
   "en": "If an axiom system strong enough to include arithmetic is consistent, it always contains statements that can be neither proved nor disproved within the system (the first incompleteness theorem). Moreover, such a system cannot prove its own consistency from inside (the second incompleteness theorem)."
  },
  "story": {
   "ja": "1931年、25歳のゲーデルは、数学全体を矛盾なく基礎づけようとしたヒルベルトの計画への決定的な反証となる論文を発表した。命題を数に置き換える「ゲーデル数」の工夫によって、「この命題は証明できない」という自己言及を厳密に構成した。結果は静かに、しかし決定的に受け入れられ、数学の基礎への信頼は「完全な体系」という夢から、限界を正確に知る方向へと切り替わった。ゲーデルは後にアメリカへ渡り、プリンストン高等研究所で研究を続けた。",
   "en": "In 1931 the 25-year-old Gödel published a paper that dealt a decisive blow to Hilbert's programme of grounding all of mathematics without contradiction. Using 'Gödel numbering', which encodes statements as numbers, he rigorously constructed a self-referential statement amounting to 'this statement is unprovable'. The result was accepted quietly but decisively, and trust in foundations shifted from the dream of a complete system toward knowing the limits exactly."
  },
  "lens": {
   "ja": "真であることと、証明できることは同じではない。体系の内側から見通せる範囲には構造的な限界がある——この発見は計算機科学の停止性問題にもつながり、「知ること」の輪郭そのものを描き直した。",
   "en": "Being true and being provable are not the same thing. What can be surveyed from inside a system has structural limits — a discovery that also feeds into the halting problem in computer science and redrew the outline of knowledge itself."
  },
  "related": [
   "m29",
   "m39",
   "m12"
  ],
  "rooms": []
 },
 "m31": {
  "numbers": [
   {
    "k": {
     "ja": "予想の提起",
     "en": "Conjecture posed"
    },
    "v": "1904年"
   },
   {
    "k": {
     "ja": "解決の発表",
     "en": "Solution posted"
    },
    "v": "2002–03年"
   },
   {
    "k": {
     "ja": "辞退した賞金",
     "en": "Prize money declined"
    },
    "v": "100万ドル"
   }
  ],
  "mechanism": {
   "ja": "ポアンカレ予想は「単連結な3次元閉多様体は3次元球面と同相である」という主張である。ペレルマンはリッチフローという、形のゆがみを熱のように均していく方程式を使い、途中で生じる特異点の処理まで含めて証明した。論文は2002–03年に公開された。",
   "en": "The Poincaré conjecture states that every simply connected closed 3-manifold is homeomorphic to the 3-sphere. Perelman proved it using the Ricci flow, an equation that evens out a shape's distortions the way heat spreads, and his proof included a way to handle the singularities that form along the way. The papers were posted in 2002–03."
  },
  "story": {
   "ja": "1904年、フランスのポアンカレが提起したこの予想は、3次元の空間の形を問う問題として1世紀近く未解決だった。ロシアのペレルマンが2002年から03年にかけて証明をインターネット上に公開し、各国の検証を経て正しさが認められた。ところが彼は2006年のフィールズ賞を辞退し、2010年のクレイ研究所の賞金100万ドルも受け取らず、数学界から距離を置いた。世紀の難問の結末は、栄誉を拒む解決者の姿とともに記憶されている。",
   "en": "Posed by Poincaré in France in 1904, the conjecture asked about the shape of three-dimensional space and stayed open for nearly a century. Perelman in Russia posted his proof online between 2002 and 2003, and after verification by teams around the world it was accepted as correct. Yet he declined the Fields Medal in 2006 and the Clay Institute's one-million-dollar prize in 2010, and withdrew from the mathematical community. The end of a century-old problem is remembered together with the solver who refused its honours."
  },
  "lens": {
   "ja": "空間の形は、外から眺めなくても内側の性質から判定できるかもしれない。予想の証明は位相幾何学の到達点であると同時に、業績の評価や栄誉とは何かを、数学界に問い直す出来事にもなった。証明の道具となったリッチフロー自体も、その後の幾何学の標準装備になっている。",
   "en": "The shape of a space might be judged from properties inside it, without stepping outside. The proof was a summit of topology, and at the same time an event that made the mathematical world ask again what recognition and honour are for."
  },
  "related": [
   "m21",
   "m29"
  ],
  "rooms": []
 },
 "m32": {
  "numbers": [
   {
    "k": {
     "ja": "余白への書き込み",
     "en": "The marginal note"
    },
    "v": "1637年頃"
   },
   {
    "k": {
     "ja": "解決までの年数",
     "en": "Years until the solution"
    },
    "v": "358年"
   },
   {
    "k": {
     "ja": "ワイルズの発表",
     "en": "Wiles's announcement"
    },
    "v": "1994年（修正版1995年）"
   }
  ],
  "mechanism": {
   "ja": "xⁿ+yⁿ=zⁿ（n≥3）を満たす正の整数解は存在しない、という主張である。n=4の場合など部分的な結果は積み重なったが、一般の証明には、楕円曲線とモジュラー形式を結ぶ志村–谷山予想の一部の証明が必要だった。",
   "en": "The claim is that xⁿ + yⁿ = zⁿ has no solutions in positive integers for n ≥ 3. Partial results, such as the case n = 4, accumulated over the centuries, but a general proof required proving part of the Shimura–Taniyama conjecture, which links elliptic curves and modular forms."
  },
  "story": {
   "ja": "1637年頃、フェルマーは愛読書『算術』の余白に「驚くべき証明を得たが、余白が狭すぎて書けない」と書き残したとされる。この一文が358年にわたり数学者を引きつけ、挑戦の過程ではクンマーのイデアル論など新しい分野まで生まれた。1994年、ワイルズが7年間の秘密の研究の末に証明を発表し、見つかった隙間をテイラーとの共同研究で埋めて、1995年に修正版が完成した。余白の走り書きは、近代数論の大きな部分を牽引した燃料だった。",
   "en": "Around 1637, Fermat is said to have written in the margin of his copy of Arithmetica that he had found a marvelous proof, but the margin was too narrow to hold it. That one sentence drew mathematicians for 358 years, and the attempts produced whole new fields, such as Kummer's theory of ideals. In 1994 Wiles announced a proof after seven years of secret work; a gap was found and closed in collaboration with Taylor, and the corrected version was completed in 1995. A scribble in a margin had fuelled a large part of modern number theory."
  },
  "lens": {
   "ja": "主張は短く、証明は深い——その落差が数学を前進させることがある。フェルマーの最終定理の本当の遺産は答えそのものより、解こうとする過程で発明された道具の数々であり、未解決問題の価値を示す代表例である。",
   "en": "A short claim and a deep proof — that gap can be what drives mathematics forward. The real legacy of Fermat's Last Theorem is less the answer than the tools invented while trying to reach it, making it the classic example of the value of an unsolved problem."
  },
  "related": [
   "m02",
   "m12"
  ],
  "rooms": []
 },
 "m33": {
  "numbers": [
   {
    "k": {
     "ja": "往復書簡の年",
     "en": "Year of the letters"
    },
    "v": "1654年"
   },
   {
    "k": {
     "ja": "中心人物",
     "en": "Correspondents"
    },
    "v": "2人（パスカルとフェルマー）"
   },
   {
    "k": {
     "ja": "問題の出発点",
     "en": "Starting problem"
    },
    "v": "中断した賭けの分配"
   }
  ],
  "mechanism": {
   "ja": "中断した賭けの賞金を、すでに得た点数だけでなく、続けた場合に各人が勝つ場合の数を数えて分ける。起こりうる続きをすべて同等に数え、その割合で分ける考えが、確率を「場合の数の比」として扱う出発点になった。",
   "en": "A stake from an interrupted game is divided not by points already won, but by counting how each player could still win if play continued. Counting all continuations equally and splitting by their proportion made probability a ratio of cases."
  },
  "story": {
   "ja": "1654年、賭け好きの貴族ド・メレが数学者パスカルに問いを持ち込んだ。途中で終わった賭けの賞金をどう分けるべきか、という問題である。パスカルはフェルマーと手紙を往復させ、起こりうる続きをすべて数え上げる方法で答えを導いた。サイコロや賭けという遊びの相談が、偶然を数で扱う学問の始まりになった転換点である。パスカルは得点の比率から、フェルマーは場合の数の数え上げから解き、二つの方法で同じ答えに届いたことも、この往復書簡の読みどころである。",
   "en": "In 1654 the gambler Chevalier de Méré brought Blaise Pascal a question: how should the stakes of an unfinished game be divided? Pascal exchanged letters with Pierre de Fermat, and they solved it by enumerating every possible continuation. A question from gambling became the starting point of a science of chance."
  },
  "lens": {
   "ja": "偶然は「運」で片づけるものではなく、数えて比べられるものになった。天気、病気、事故、勝敗――身の回りの不確かさを割合で語る言葉は、この往復書簡から始まったと言える。保険や年金のように、大勢の偶然を束ねて備える制度も、この考え方の上に組み立てられていった。",
   "en": "Chance stopped being mere luck and became something that could be counted and compared. The language of percentages for weather, illness, accidents and games traces back to these letters."
  },
  "related": [
   "m34",
   "m37"
  ],
  "rooms": [
   {
    "href": "../games/",
    "label": {
     "ja": "ゲーム",
     "en": "GAMES"
    },
    "note": {
     "ja": "賭けとゲームが確率論の発祥の場だった",
     "en": "Gambling and games were the birthplace of probability theory"
    }
   }
  ]
 },
 "m34": {
  "numbers": [
   {
    "k": {
     "ja": "発表年",
     "en": "Year published"
    },
    "v": "1763年"
   },
   {
    "k": {
     "ja": "著者没年",
     "en": "Author's death"
    },
    "v": "1761年"
   },
   {
    "k": {
     "ja": "式の要素",
     "en": "Terms in the formula"
    },
    "v": "3つ（事前確率・尤度・証拠）"
   }
  ],
  "mechanism": {
   "ja": "新しい証拠を得たとき、もともとの見込み（事前確率）に、証拠がどれだけその仮説らしいか（尤度）を掛けて、見込みを更新する計算規則。結果から原因の確率を逆向きに求める「逆確率」の方法として定式化された。",
   "en": "Bayes' theorem updates a prior belief by multiplying it by how likely the new evidence is under a hypothesis, then normalising. It formalised inverse probability: reasoning backwards from an observed result to the probability of its cause."
  },
  "story": {
   "ja": "イギリスの牧師トーマス・ベイズが残した論文は、彼の死後の1763年に友人リチャード・プライスによって王立協会に提出された。当時は大きな注目を集めなかったが、20世紀以降、統計学の基本的な考え方として再評価され、医学の検査から機械学習まで、証拠で判断を更新する場面の土台になった。ベイズは確率の意味をめぐる当時の哲学的議論にも関心を持っていたとされ、論文はその応答の側面も持っていた。",
   "en": "Thomas Bayes, an English minister, left a paper that his friend Richard Price presented to the Royal Society in 1763, after Bayes's death. Little noticed at first, it was revived in the 20th century and became a foundation for updating judgement with evidence, from medical testing to machine learning."
  },
  "lens": {
   "ja": "「陽性＝病気」とは限らないのは、病気自体のまれさ（事前確率）が結果を左右するからだ。ベイズの定理は、証拠の強さだけでなく、もともとどれくらい起こりやすいかまで含めて考える視点を与えた。",
   "en": "A positive test does not always mean disease, because how rare the disease is in the first place — the prior — shapes the result. Bayes' theorem forces us to weigh both the strength of evidence and the base rate."
  },
  "related": [
   "m33",
   "m35"
  ],
  "rooms": [
   {
    "href": "../medicine-guide/",
    "label": {
     "ja": "医学",
     "en": "MEDICINE"
    },
    "note": {
     "ja": "検査で陽性でも本当に病気とは限らない理由",
     "en": "Why a positive test does not always mean you are ill"
    }
   }
  ]
 },
 "m35": {
  "numbers": [
   {
    "k": {
     "ja": "ド・モアブルの近似",
     "en": "De Moivre's approximation"
    },
    "v": "1738年"
   },
   {
    "k": {
     "ja": "ガウスの誤差論",
     "en": "Gauss on errors"
    },
    "v": "1809年"
   },
   {
    "k": {
     "ja": "平均±1標準偏差",
     "en": "Within one standard deviation"
    },
    "v": "全体の約68%"
   }
  ],
  "mechanism": {
   "ja": "たくさんの小さな偶然が積み重なると、結果は平均の近くに集まり、離れるほど急速に少なくなる釣鐘型の分布に近づく。これが正規分布で、多くの独立な影響の和がこの形に近づくという中心極限定理が、その普遍性の理由である。",
   "en": "When many small chance effects add up, outcomes cluster near the average and thin out rapidly away from it, forming a bell shape: the normal distribution. The central limit theorem — sums of many independent effects approach this shape — explains its universality."
  },
  "story": {
   "ja": "1738年、ド・モアブルがコイン投げの回数の分布を滑らかな曲線で近似したのが始まりとされる。その後ガウスが1809年、天体の観測誤差を扱う中でこの分布を中心に据え、「ガウス分布」とも呼ばれるようになった。身長や測定誤差など、自然と社会のあちこちに同じ山の形が現れることが分かっていった。19世紀にはベルギーのケトレーがこの考えを社会統計に応用し、身長や胸囲の分布にも同じ形を見いだして「平均的人間」という発想を広めた。",
   "en": "In 1738 Abraham de Moivre approximated the distribution of coin-toss counts with a smooth curve. In 1809 Carl Friedrich Gauss placed the same distribution at the centre of his theory of observational errors, giving it his name. The same mountain shape kept appearing, in heights, measurements and much else."
  },
  "lens": {
   "ja": "ばらつきにも形がある。正規分布は「平均からどれだけ外れたら珍しいか」を測る物差しになり、品質管理、世論調査、リスク管理まで、ばらつきを扱うあらゆる分野の基準になった。「普通」と「異常」の線引きが、この山の形を前提に決められている場面も少なくない。",
   "en": "Even scatter has a shape. The normal distribution became the ruler for judging how unusual a deviation from the average is, underpinning quality control, polling and risk management."
  },
  "related": [
   "m34",
   "m20"
  ],
  "rooms": []
 },
 "m36": {
  "numbers": [
   {
    "k": {
     "ja": "扉の数",
     "en": "Doors"
    },
    "v": "3枚"
   },
   {
    "k": {
     "ja": "変えた場合の当選確率",
     "en": "Win rate if you switch"
    },
    "v": "2/3"
   },
   {
    "k": {
     "ja": "変えない場合の当選確率",
     "en": "Win rate if you stay"
    },
    "v": "1/3"
   }
  ],
  "mechanism": {
   "ja": "3枚の扉のうち1枚が当たり。挑戦者が1枚選んだ後、答えを知る司会者が外れの扉を1枚開ける。最初に選んだ扉が当たる確率は1/3のままだが、残りの扉には司会者の情報が集まるため、変えると当たる確率は2/3になる。",
   "en": "Behind one of three doors is a prize. After the contestant picks one, the host, who knows the answer, opens a losing door. The first pick still wins with probability 1/3, but the host's information concentrates on the remaining door, so switching wins with probability 2/3."
  },
  "story": {
   "ja": "1990年、雑誌『パレード』のコラムでマリリン・ヴォス・サヴァントが「扉を変えるべきで、当たる確率は2/3になる」と答えたところ、数学者を含む多くの読者から抗議が殺到した。シミュレーションや実験で確かめられ、正解が受け入れられていった。直感と確率のずれを象徴する問題として今も語られる。問題の舞台は、司会者モンティ・ホールが進行するアメリカのテレビ番組『レッツ・メイク・ア・ディール』の設定をもとにしている。",
   "en": "In 1990 Marilyn vos Savant answered in her Parade column that switching doors wins with probability 2/3. Protests flooded in, including from mathematicians. Simulations and experiments confirmed she was right, and the problem became a symbol of the gap between intuition and probability."
  },
  "lens": {
   "ja": "新しい情報は、選ばなかった選択肢の確率まで書き換える。司会者が「わざわざ外れを開けた」という行動自体が情報になる――確率が、人の知識や行動と切り離せないことを示す小さな問題である。",
   "en": "New information rewrites the odds of options you did not pick. The host's deliberate act of opening a loser is itself information — a small problem showing that probability cannot be separated from knowledge and behaviour."
  },
  "related": [
   "m33",
   "m37"
  ],
  "rooms": [
   {
    "href": "../games/",
    "label": {
     "ja": "ゲーム",
     "en": "GAMES"
    },
    "note": {
     "ja": "テレビのゲーム番組から生まれた確率の逆説",
     "en": "A probability paradox born on a television game show"
    }
   }
  ]
 },
 "m37": {
  "numbers": [
   {
    "k": {
     "ja": "『ゲームの理論と経済行動』",
     "en": "Theory of Games and Economic Behavior"
    },
    "v": "1944年刊"
   },
   {
    "k": {
     "ja": "ナッシュ均衡の論文",
     "en": "Nash equilibrium paper"
    },
    "v": "1950年"
   },
   {
    "k": {
     "ja": "囚人のジレンマの懲役",
     "en": "Prisoner's dilemma sentence"
    },
    "v": "両者自白で各5年（代表的設定）"
   }
  ],
  "mechanism": {
   "ja": "複数の意思決定者が互いの選択を読み合う状況を「ゲーム」として定式化する。ナッシュ均衡は、誰も自分だけの変更では得をできない組み合わせのこと。全員にとって最善でなくても、誰も抜け駆けできないために安定してしまう状態を指す。",
   "en": "Game theory formalises situations where decision-makers read each other's choices. A Nash equilibrium is a combination of strategies from which no single player can gain by changing alone — stable even when it is not the best outcome for everyone."
  },
  "story": {
   "ja": "1944年、フォン・ノイマンとモルゲンシュテルンが『ゲームの理論と経済行動』を出版し、駆け引きを数学の対象にした。1950年にはジョン・ナッシュが均衡の概念を定式化した。代表例の囚人のジレンマでは、各自が合理的に選ぶほど全員が損をする結末に陥ることが示され、経済学や政治学の見方を変えた。ナッシュ自身は後に病と闘いながら研究を続け、1994年にはゲーム理論の業績でノーベル経済学賞を受賞した。",
   "en": "In 1944 John von Neumann and Oskar Morgenstern published Theory of Games and Economic Behavior, making strategic interaction a mathematical subject. In 1950 John Nash formalised equilibrium. The prisoner's dilemma showed how individually rational choices can leave everyone worse off, reshaping economics and political science."
  },
  "lens": {
   "ja": "相手も考えている、という当たり前を数式にしたことで、競争、交渉、価格、軍拡までが同じ枠組みで分析できるようになった。合理的な個人の集まりが、必ずしも合理的な全体にならないことも、この理論が明らかにした。",
   "en": "By putting 'the other side is thinking too' into mathematics, competition, negotiation, pricing and arms races could be analysed in one framework. It also showed that rational individuals do not guarantee a rational whole."
  },
  "related": [
   "m33",
   "m36"
  ],
  "rooms": [
   {
    "href": "../games/",
    "label": {
     "ja": "ゲーム",
     "en": "GAMES"
    },
    "note": {
     "ja": "駆け引きそのものを数学にした理論",
     "en": "The theory that made strategy itself mathematical"
    }
   },
   {
    "href": "../free-atlas/",
    "label": {
     "ja": "経済学",
     "en": "ECONOMICS"
    },
    "note": {
     "ja": "価格や競争を読み解く経済学の土台",
     "en": "A foundation for reading prices and competition in economics"
    }
   }
  ]
 },
 "m38": {
  "numbers": [
   {
    "k": {
     "ja": "ローレンツの論文",
     "en": "Lorenz's paper"
    },
    "v": "1963年"
   },
   {
    "k": {
     "ja": "方程式の変数",
     "en": "Variables in the equations"
    },
    "v": "3つ"
   },
   {
    "k": {
     "ja": "入力し直した初期値",
     "en": "Re-entered initial value"
    },
    "v": "0.506（元の0.506127から丸めた）"
   }
  ],
  "mechanism": {
   "ja": "決まった法則に従う単純な方程式でも、初期値のごく小さな差が時間とともに指数的に広がり、やがて全く違う結果になることがある。これが初期値への鋭敏な依存性で、法則が決定的でも長期の予測が実質不可能になる現象をカオスと呼ぶ。",
   "en": "Even simple equations following fixed laws can amplify tiny differences in starting values exponentially, until outcomes diverge completely. This sensitive dependence on initial conditions is chaos: deterministic laws can still make long-term prediction practically impossible."
  },
  "story": {
   "ja": "気象学者エドワード・ローレンツは1961年頃、天気の計算を途中からやり直すため、数値を小数第3位までで入力し直した。すると結果が元の計算から大きく外れていった。丸めたわずかな差が増幅されたためである。1963年に論文「決定論的非周期流」を発表し、後の講演から「蝶が羽ばたくと竜巻が起こる」という比喩が広まった。この発見は1970年代以降「カオス理論」として体系化され、物理学、生物学、経済学など、予測の難しさを抱える分野へ広がっていった。",
   "en": "Around 1961 meteorologist Edward Lorenz restarted a weather calculation by re-entering numbers rounded to three decimal places — and the result drifted far from the original run, as the tiny rounding was amplified. His 1963 paper 'Deterministic Nonperiodic Flow' founded chaos theory, and a later talk gave us the butterfly metaphor."
  },
  "lens": {
   "ja": "予測できないのは、法則を知らないからとは限らない。正確さの限界が原理に組み込まれている場合がある。カオスは、天気予報に「何日先まで」が存在する理由を説明し、決定論と予測可能性を切り分けた。",
   "en": "Unpredictability does not always mean ignorance of the laws. Limits to precision can be built into the system itself. Chaos explains why weather forecasts have a horizon, separating determinism from predictability."
  },
  "related": [
   "m22",
   "m25"
  ],
  "rooms": [
   {
    "href": "../earth/",
    "label": {
     "ja": "地球と生命",
     "en": "EARTH"
    },
    "note": {
     "ja": "天気予報に限界がある理由",
     "en": "Why weather forecasting has a limit"
    }
   }
  ]
 },
 "m39": {
  "numbers": [
   {
    "k": {
     "ja": "論文の年",
     "en": "Year of the paper"
    },
    "v": "1936年"
   },
   {
    "k": {
     "ja": "著者の年齢",
     "en": "Author's age"
    },
    "v": "24歳"
   },
   {
    "k": {
     "ja": "停止性問題",
     "en": "Halting problem"
    },
    "v": "決定不能（証明済み）"
   }
  ],
  "mechanism": {
   "ja": "無限に長いテープのマスを読み書きしながら、有限の規則表に従って1マスずつ動く抽象的な機械として「計算」を定義した。この単純な仕組みで表せるものが計算可能なものの全体だとする考えが、コンピュータの理論的な設計図になった。",
   "en": "Turing defined computation as an abstract machine that reads and writes symbols on an infinite tape, moving one cell at a time under a finite table of rules. The claim that this simple device captures everything computable became the theoretical blueprint of the computer."
  },
  "story": {
   "ja": "1936年、24歳のアラン・チューリングが論文「計算可能な数について」を発表した。ヒルベルトが提起した「数学のすべての問題に機械的な判定法はあるか」という問いに答えるためで、答えは否だった。停止するかどうかを判定できないプログラムが存在すること（停止性問題）も示された。コンピュータが実物になる前に、その能力と限界が証明されていた。この論文は、計算という行為そのものを初めて厳密な定義の上に置いた仕事として、計算機科学の出発点に位置づけられている。",
   "en": "In 1936 the 24-year-old Alan Turing published 'On Computable Numbers'. It answered Hilbert's question whether a mechanical decision procedure could settle all of mathematics: no. Turing also proved the halting problem — no program can decide in general whether other programs will stop. The computer's powers and limits were proved before the computer existed."
  },
  "lens": {
   "ja": "計算とは何かを、機械の部品ではなく規則として定義したことで、プログラムという考え方が生まれた。あらゆるコンピュータが原理的には同じ能力を持つこと、そして原理的に解けない問題があることの両方がここから来ている。",
   "en": "Defining computation by rules rather than machinery gave birth to the idea of a program. Both facts — that all computers share the same power in principle, and that some problems are unsolvable in principle — flow from this paper."
  },
  "related": [
   "m30",
   "m40"
  ],
  "rooms": [
   {
    "href": "../arcade/",
    "label": {
     "ja": "アーケード",
     "en": "ARCADE"
    },
    "note": {
     "ja": "すべてのゲーム機とコンピュータの設計図",
     "en": "The blueprint behind every game machine and computer"
    }
   }
  ]
 },
 "m40": {
  "numbers": [
   {
    "k": {
     "ja": "シャノンの論文",
     "en": "Shannon's paper"
    },
    "v": "1948年"
   },
   {
    "k": {
     "ja": "情報の単位",
     "en": "Unit of information"
    },
    "v": "ビット（bit）"
   },
   {
    "k": {
     "ja": "エントロピーの単位",
     "en": "Unit of entropy"
    },
    "v": "ビット／記号"
   }
  ],
  "mechanism": {
   "ja": "情報の量を、受け取る前の「驚きの大きさ」で測る。起こりにくい出来事ほど情報量は大きく、その平均がエントロピーである。シャノンは、雑音のある通信路でも、エントロピーで決まる限界以下の速さなら誤りなく送れることを示した。",
   "en": "Shannon measured information by surprise: rarer events carry more information, and its average is entropy. He proved that even over a noisy channel, messages can be sent without error at any rate below a limit set by entropy."
  },
  "story": {
   "ja": "1948年、ベル研究所のクロード・シャノンが論文「通信の数学的理論」を発表した。電話の雑音に悩む通信工学の問題から出発し、情報そのものの量を測る物差しと、圧縮と通信の理論的な限界を一挙に与えた。この論文が情報理論の出発点となり、ビットという単位もここから広く使われるようになった。論文の中でシャノンは、情報源、送信機、通信路、受信機、宛先という通信の基本モデルも提示し、工学の共通言語を作った。",
   "en": "In 1948 Claude Shannon of Bell Labs published 'A Mathematical Theory of Communication'. Starting from the practical problem of noise in telephone lines, it supplied a measure of information itself and the theoretical limits of compression and transmission — the founding paper of information theory, which popularised the bit."
  },
  "lens": {
   "ja": "意味を問わず、情報は量として測れるようになった。写真も音楽も文章も、ビットの列として比べ、圧縮し、送れる――デジタル時代の当たり前は、情報に単位と法則を与えたこの論文の上に成り立っている。",
   "en": "Information became measurable without asking what it means. Photos, music and text could all be compared, compressed and sent as strings of bits — the obvious fact of the digital age rests on this paper giving information a unit and laws."
  },
  "related": [
   "m39",
   "m13",
   "m44"
  ],
  "rooms": []
 },
 "m41": {
  "numbers": [
   {
    "k": {
     "ja": "発表年",
     "en": "Year published"
    },
    "v": "1977年"
   },
   {
    "k": {
     "ja": "RSA-250の大きさ",
     "en": "Size of RSA-250"
    },
    "v": "829ビット（250桁）"
   },
   {
    "k": {
     "ja": "RSA-250の分解",
     "en": "RSA-250 factored"
    },
    "v": "2020年2月"
   }
  ],
  "mechanism": {
   "ja": "2つの大きな素数を掛けることは簡単でも、その積から元の素数を割り出す（素因数分解）ことは、現在の計算では途方もない時間がかかる。この「掛けるのは容易、戻すのは困難」という非対称性を使い、公開鍵で暗号化し秘密鍵でだけ復号できる仕組みを作った。",
   "en": "Multiplying two large primes is easy, but recovering them from the product — factorisation — takes infeasible time with current methods. RSA turns this asymmetry into a system where anyone can encrypt with a public key, but only the holder of the private key can decrypt."
  },
  "story": {
   "ja": "1977年、MITのリベスト、シャミア、エーデルマンが公開鍵暗号RSAを発表した。安全性の根拠は素因数分解の難しさで、挑戦用の数RSA-250（829ビット、10進250桁）は2020年2月に国際チームが約2,700コア年の計算で分解した。実用では2,048ビット以上が使われ、その差が今の安全性を支えている。三人の姓の頭文字を取った「RSA」という名前は、公開鍵暗号を代表する方式の名として、その後世界中に広まった。",
   "en": "In 1977 Rivest, Shamir and Adleman at MIT published the RSA public-key system, whose security rests on the difficulty of factorisation. The challenge number RSA-250 — 829 bits, 250 decimal digits — was factored in February 2020 by an international team using about 2,700 core-years of computation. Practice uses 2,048 bits or more, and that gap is what keeps the system safe."
  },
  "lens": {
   "ja": "秘密を守る鍵を、公に配れるようになった。会ったことのない相手とも安全に通信できる公開鍵暗号は、ネット上の買い物や署名の土台であり、その安全性は「まだ誰も速く解けていない」という数学の未解決の難しさに支えられている。",
   "en": "The key that guards a secret could now be given away in public. Public-key cryptography lets strangers communicate safely and underlies online shopping and signatures — its safety resting on a mathematical difficulty that, so far, no one has overcome."
  },
  "related": [
   "m06",
   "m02"
  ],
  "rooms": []
 },
 "m42": {
  "numbers": [
   {
    "k": {
     "ja": "必要な色数",
     "en": "Colours needed"
    },
    "v": "4色"
   },
   {
    "k": {
     "ja": "提起の年",
     "en": "Year posed"
    },
    "v": "1852年"
   },
   {
    "k": {
     "ja": "証明の年",
     "en": "Year proved"
    },
    "v": "1976年"
   }
  ],
  "mechanism": {
   "ja": "平面上のどんな地図も、隣り合う地域が違う色になるように4色で塗り分けられる、という定理。証明は、地図のパターンを有限の代表的な場合に絞り込み（還元）、そのすべてを確かめる方法で、膨大な場合分けの確認にコンピュータが使われた。",
   "en": "Any map on a plane can be coloured with four colours so that neighbouring regions differ. The proof reduced all maps to a finite set of representative cases and checked every one — a vast case analysis carried out with a computer."
  },
  "story": {
   "ja": "1852年、地図の塗り分けから生まれた問いは、100年以上解けなかった。1976年、アッペルとハーケンがコンピュータを使った証明を発表したが、人間が読み切れない確認に頼る証明を「証明」と呼べるかが論争になった。2005年には証明支援系Coqによる形式的検証も完了し、コンピュータ証明のあり方を問う転機になった。当初の証明では、1,900を超える代表的な図形の場合を一つずつ確かめる必要があったとされ、その量自体が論争の一因にもなった。",
   "en": "Posed in 1852 from map colouring, the problem resisted proof for over a century. In 1976 Kenneth Appel and Wolfgang Haken announced a computer-assisted proof, sparking debate over whether a proof no human can fully read counts as a proof. A formal verification in Coq followed in 2005, making it a landmark for computer proof."
  },
  "lens": {
   "ja": "正しさの保証の形が変わった問題である。紙の上の論証だけでなく、機械による網羅的な確認も証明の一部になりうる――四色定理は、数学における「確かめた」という言葉の意味を広げた。この論争自体が、証明とは何か、確かさとは何かを、数学者たちが考え直す契機にもなった。",
   "en": "This problem changed what a guarantee of correctness can look like. Exhaustive checking by machine, not only argument on paper, could form part of a proof — the four-colour theorem widened what 'verified' means in mathematics."
  },
  "related": [
   "m23",
   "m39"
  ],
  "rooms": []
 },
 "m43": {
  "numbers": [
   {
    "k": {
     "ja": "論文の年",
     "en": "Year of the papers"
    },
    "v": "1973年"
   },
   {
    "k": {
     "ja": "ノーベル経済学賞",
     "en": "Nobel Prize in Economics"
    },
    "v": "1997年（マートンとショールズ）"
   },
   {
    "k": {
     "ja": "式の入力",
     "en": "Inputs to the formula"
    },
    "v": "5つ（株価・行使価格・期間・金利・変動率）"
   }
  ],
  "mechanism": {
   "ja": "オプション（将来買う・売る権利）の適正価格を、株価の変動の大きさなどから計算する式。原資産の売買を組み合わせてリスクを打ち消す複製の考えを使い、将来の株価がどう動くかという予想に頼らずに価格を決める点が革新的だった。",
   "en": "Black–Scholes prices an option — the right to buy or sell in the future — from quantities such as the volatility of the stock. Its breakthrough was replication: by trading the underlying asset to cancel risk, the price can be fixed without forecasting which way the stock will move."
  },
  "story": {
   "ja": "1973年、ブラックとショールズ、そして独立にマートンがオプション価格の式を発表した。ちょうどシカゴにオプション取引所が開設された時期と重なり、式は実務に急速に広がった。1997年のノーベル経済学賞はマートンとショールズが受賞した。ブラックは1995年に亡くなっていたため、存命者だけが対象の賞からは外れた。式の普及は、リスクを数量化して売買するデリバティブ（金融派生商品）市場の拡大と表裏一体で進んだ。",
   "en": "In 1973 Fischer Black and Myron Scholes, and independently Robert Merton, published the option-pricing formula, just as an options exchange opened in Chicago; the formula spread rapidly through practice. The 1997 Nobel Prize in Economics went to Merton and Scholes — Black, who had died in 1995, was ineligible because the prize is not awarded posthumously."
  },
  "lens": {
   "ja": "不確かな未来に、計算で値段を付けられるようになった。金融工学という分野はこの式から始まったとされ、同時に、式が前提とする市場が現実とずれたときの危うさも、その後の金融危機を通じて繰り返し問われてきた。",
   "en": "An uncertain future could now be priced by calculation. Financial engineering is often traced to this formula — while the danger of its assumptions diverging from real markets has been questioned repeatedly, not least after financial crises."
  },
  "related": [
   "m37",
   "m35"
  ],
  "rooms": [
   {
    "href": "../free-atlas/",
    "label": {
     "ja": "経済学",
     "en": "ECONOMICS"
    },
    "note": {
     "ja": "価格の決まり方を式にした金融工学の出発点",
     "en": "Where financial engineering began: pricing written as a formula"
    }
   }
  ]
 },
 "m44": {
  "numbers": [
   {
    "k": {
     "ja": "ハミング符号",
     "en": "Hamming code"
    },
    "v": "1950年"
   },
   {
    "k": {
     "ja": "リード・ソロモン符号",
     "en": "Reed–Solomon code"
    },
    "v": "1960年"
   },
   {
    "k": {
     "ja": "ハミング(7,4)符号",
     "en": "Hamming (7,4) code"
    },
    "v": "4ビットに検査3ビット"
   }
  ],
  "mechanism": {
   "ja": "データに計画的な冗長性（検査用のビット）を付け加え、途中で一部が化けても、矛盾のパターンから元のデータを復元できるようにする仕組み。ハミング符号は1ビットの誤りを直し、リード・ソロモン符号はまとまった傷や欠けにも強い。",
   "en": "Error-correcting codes add planned redundancy — check symbols — so that even if part of the data is corrupted, the pattern of inconsistencies reveals the original. Hamming codes fix single-bit errors; Reed–Solomon codes survive bursts of damage such as scratches."
  },
  "story": {
   "ja": "1950年、ベル研究所のリチャード・ハミングは、週末にコンピュータが誤りで止まることに苛立ち、誤りを自動で直す符号を考案した。1960年のリード・ソロモン符号は後にCDやQRコードに採用され、傷だらけの盤面や汚れたコードでも読み取れる理由になった。情報を守る工夫は、通信から身近な製品の中にまで広がった。ハミングの名は、二つの符号がどれだけ違うかを測る物差し「ハミング距離」にも残り、符号理論の基礎用語になっている。",
   "en": "In 1950 Richard Hamming at Bell Labs, frustrated by computers halting on errors over the weekend, devised codes that correct errors automatically. The Reed–Solomon code of 1960 was later adopted for CDs and QR codes — the reason scratched discs and dirty codes still read. Protection of information spread from communications into everyday products."
  },
  "lens": {
   "ja": "誤りは防ぐものではなく、直せるように設計するものになった。雑音や傷が避けられない現実を前提に、冗長さという無駄に見える部分が信頼性を支えている――QRコードが少し欠けても読めるのは、この数学のおかげである。",
   "en": "Errors stopped being things to prevent and became things to design for correction. On the assumption that noise and damage are unavoidable, apparent waste — redundancy — carries reliability. A chipped QR code still scans because of this mathematics."
  },
  "related": [
   "m40",
   "m23"
  ],
  "rooms": []
 },
 "m45": {
  "numbers": [
   {
    "k": {
     "ja": "生没年",
     "en": "Lifespan"
    },
    "v": "370年頃–415年"
   },
   {
    "k": {
     "ja": "没年齢",
     "en": "Age at death"
    },
    "v": "40代（諸説あり）"
   },
   {
    "k": {
     "ja": "注釈を残した著作",
     "en": "Works she commented on"
    },
    "v": "ディオファントス、アポロニオスら"
   }
  ],
  "mechanism": {
   "ja": "ヒュパティアの仕事は新しい定理よりも、古典の注釈と教育にあった。ディオファントスの算術やアポロニオスの円錐曲線論への注釈は、難解なギリシャ数学を読み解き、次の世代へ伝えるための橋渡しであり、当時の学問の継承そのものだった。",
   "en": "Hypatia's work lay less in new theorems than in commentary and teaching. Her commentaries on Diophantus's arithmetic and Apollonius's conics made difficult Greek mathematics readable and passed it to the next generation — the very mechanism by which ancient learning survived."
  },
  "story": {
   "ja": "アレクサンドリアの数学者テオンの娘ヒュパティアは、数学と天文学を教え、古典への注釈を残した。しばしば「アレクサンドリア最後の数学者」と呼ばれる。415年、都市の政治的・宗教的対立の中で暴徒に殺害された。その死は、古代の学問の中心地だったアレクサンドリアの衰退を象徴する出来事として語り継がれている。彼女の講義は評判が高く、各地から聴講に訪れる学生もいたと伝えられ、市の有力者たちとも学問を通じて交流していた。",
   "en": "Hypatia, daughter of the Alexandrian mathematician Theon, taught mathematics and astronomy and wrote commentaries on the classics; she is often called the last mathematician of Alexandria. In 415 she was murdered by a mob amid the city's political and religious conflicts. Her death has come to symbolise the decline of Alexandria as a centre of ancient learning."
  },
  "lens": {
   "ja": "数学の歴史は、発見だけでなく継承によってもできている。ヒュパティアは、知識を注釈し教えることが、文明の記憶を守る仕事だった時代を示す。また、記録に残る最初期の女性数学者として、誰が数学を担ってきたかを問い直す存在でもある。",
   "en": "Mathematical history is made by transmission as much as by discovery. Hypatia shows an age when annotating and teaching knowledge was how civilisation kept its memory. As one of the earliest women mathematicians on record, she also reopens the question of who has carried mathematics."
  },
  "related": [
   "m16",
   "m01"
  ],
  "rooms": []
 },
 "m46": {
  "numbers": [
   {
    "k": {
     "ja": "生没年",
     "en": "Lifespan"
    },
    "v": "1977–2017年"
   },
   {
    "k": {
     "ja": "フィールズ賞受賞年",
     "en": "Fields Medal year"
    },
    "v": "2014年"
   },
   {
    "k": {
     "ja": "没年齢",
     "en": "Age at death"
    },
    "v": "40歳"
   }
  ],
  "mechanism": {
   "ja": "ミルザハニの研究対象は、曲がった曲面（リーマン面）の形と、その上の測地線と呼ばれる最短路の数え上げだった。異なる分野の道具を組み合わせ、曲面の「体積」にあたる量を計算する漸化式を導くなど、幾何学と力学系を結ぶ成果を上げた。",
   "en": "Mirzakhani studied the shapes of curved surfaces — Riemann surfaces — and the counting of geodesics, their shortest paths. Combining tools from several fields, she derived a recursion for volumes of moduli spaces, linking geometry with dynamical systems."
  },
  "story": {
   "ja": "イランのテヘランに生まれたミルザハニは、数学オリンピックで頭角を現し、スタンフォード大学の教授となった。2014年、リーマン面の幾何学への貢献でフィールズ賞を受賞し、1936年の賞創設以来、女性として初の受賞者となった。2017年、乳がんのため40歳で亡くなった。短い生涯で、曲面の幾何学の地図を大きく書き換えた数学者である。彼女の誕生日である5月12日は、後に国際的な「女性数学者の日」とされ、世界各地で記念の催しが開かれている。",
   "en": "Born in Tehran, Mirzakhani rose through the Mathematical Olympiad and became a professor at Stanford. In 2014 she received the Fields Medal for her work on the geometry of Riemann surfaces — the first woman to win it since the prize began in 1936. She died of breast cancer in 2017, aged 40, having redrawn the map of surface geometry in a short life."
  },
  "lens": {
   "ja": "受賞の顔ぶれが変わることは、数学の担い手の広がりそのものである。ミルザハニの仕事は、純粋な好奇心から出発した幾何学が、力学系や数理物理と深く結びつくことも示した。イランでは彼女の命日が数学の日とされている。",
   "en": "A change in who receives mathematics' highest honour marks a widening of who does mathematics. Mirzakhani's work also showed geometry born of pure curiosity binding deeply to dynamics and mathematical physics; in Iran, the anniversary of her death is observed as a day of mathematics."
  },
  "related": [
   "m48",
   "m07",
   "m19"
  ],
  "rooms": []
 },
 "m47": {
  "numbers": [
   {
    "k": {
     "ja": "生没年",
     "en": "Lifespan"
    },
    "v": "1642年頃–1708年"
   },
   {
    "k": {
     "ja": "『括要算法』刊行",
     "en": "Katsuyō Sanpō published"
    },
    "v": "1712年（死後）"
   },
   {
    "k": {
     "ja": "円理の計算",
     "en": "Enri calculation"
    },
    "v": "級数で円周率を高精度に求めた"
   }
  ],
  "mechanism": {
   "ja": "関孝和は、方程式の係数を並べて消去する「傍書法」を整え、行列式に相当する結果をライプニッツとほぼ同時期に得た。また円の弧の長さなどを級数で計算する「円理」を開き、筆算だけで円周率を高い精度まで求める方法を作った。",
   "en": "Seki systematised the bōsho method of writing equations by their coefficients and elimination, reaching results equivalent to determinants at almost the same time as Leibniz. His enri — computing arcs and circles by infinite series — let him calculate pi to high precision by hand."
  },
  "story": {
   "ja": "江戸時代の日本では、中国から伝わった数学が独自に発展し「和算」と呼ばれた。その頂点が関孝和である。主著『括要算法』は死後の1712年に弟子たちによって刊行された。西洋と交流が限られた環境で、行列式や級数展開にあたる成果へ独立に到達していたことは、数学が複数の場所で並行して育ちうることを示している。関の学統は「関流」として弟子たちに受け継がれ、和算は江戸時代を通じて日本各地の塾や神社の算額文化とともに広がっていった。",
   "en": "In Edo-period Japan, mathematics inherited from China developed independently as wasan, and Seki Takakazu stood at its peak. His Katsuyō Sanpō was published by his disciples in 1712, after his death. Working with limited contact with the West, he independently reached equivalents of determinants and series expansions — proof that mathematics can grow in parallel in separate places."
  },
  "lens": {
   "ja": "数学の歴史は西洋だけの物語ではない。和算は算額（神社に奉納された数学の問題）という独自の文化も生んだ。同じ真理に違う道から届くことがある――関孝和の業績は、知識の育ち方が一つでないことを教えてくれる。",
   "en": "The history of mathematics is not a Western story alone. Wasan even produced its own culture of sangaku — mathematical problems dedicated at shrines. Seki's work teaches that the same truths can be reached by different roads, and knowledge grows in more than one way."
  },
  "related": [
   "m03",
   "m25"
  ],
  "rooms": []
 },
 "m48": {
  "numbers": [
   {
    "k": {
     "ja": "開始年",
     "en": "First awarded"
    },
    "v": "1936年"
   },
   {
    "k": {
     "ja": "授与の間隔",
     "en": "Interval"
    },
    "v": "4年に一度"
   },
   {
    "k": {
     "ja": "対象年齢",
     "en": "Age limit"
    },
    "v": "40歳以下"
   }
  ],
  "mechanism": {
   "ja": "フィールズ賞は、国際数学会議に合わせて4年に一度、40歳以下の数学者に授与される。すでに成し遂げた業績と、将来への期待の両方を評価する点が特徴で、カナダの数学者ジョン・チャールズ・フィールズの遺産をもとに創設された。",
   "en": "The Fields Medal is awarded every four years at the International Congress of Mathematicians to mathematicians aged 40 or under. Unusually, it honours both work already done and the promise of future achievement. It was founded from the estate of Canadian mathematician John Charles Fields."
  },
  "story": {
   "ja": "第1回は1936年、オスロの国際数学会議で授与された。2022年はヘルシンキで授与式が行われ、8次元の球充填を証明したマリーナ・ヴィヤゾフスカ、統計物理の相転移を解いたユーゴー・デュミニル＝コパン、組合せ論にホッジ理論を持ち込んだジューン・ハ、解析的数論のジェームズ・メイナードの4人が受賞した。創設の資金には、1924年のトロントでの国際数学会議で余った資金が充てられたという経緯もあり、賞は国際協力の産物でもあった。",
   "en": "The first medals were awarded in 1936 at the Oslo congress. In 2022, at a ceremony in Helsinki, the four medallists were Maryna Viazovska, who proved the densest sphere packing in eight dimensions; Hugo Duminil-Copin, for phase transitions in statistical physics; June Huh, who brought Hodge theory to combinatorics; and James Maynard, for analytic number theory."
  },
  "lens": {
   "ja": "40歳以下という制限は、賞を「到達点」ではなく「通過点」として設計している。4年ごとの受賞者の顔ぶれは、その時代の数学がどこへ向かっているかを示す地図にもなっている。ノーベル賞のない数学における最高の栄誉とされる。",
   "en": "The under-40 limit designs the medal as a waypoint, not a summit. Each cycle's medallists form a map of where mathematics is heading. It is regarded as the highest honour in mathematics, a field with no Nobel Prize."
  },
  "related": [
   "m46",
   "m31",
   "m29"
  ],
  "rooms": []
 },
 "m49": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1777–1855年"
   },
   {
    "k": {
     "ja": "正十七角形の証明",
     "en": "17-gon construction proved"
    },
    "v": "1796年（18歳）"
   },
   {
    "k": {
     "ja": "主著",
     "en": "Masterwork"
    },
    "v": "『算術研究』1801年"
   }
  ],
  "mechanism": {
   "ja": "ガウスの方法は、ばらばらの計算結果を一つの構造へ束ねることだった。合同式で剰余の世界を整え、正十七角形では作図可能性を方程式の解け方へ帰着させ、小惑星ケレスの軌道計算では観測誤差を最小二乗法で処理した。対象ごとに道具を作り替えるのではなく、共通の骨格で貫く姿勢が一貫している。",
   "en": "Gauss's method was to bind scattered results into a single structure. Congruences ordered the world of remainders; the 17-gon reduced constructibility to how an equation can be solved; and for the orbit of Ceres he handled observational error by least squares. Rather than inventing a new tool for each problem, he ran one common skeleton through them all."
  },
  "story": {
   "ja": "1777年、ブラウンシュヴァイクの労働者の家に生まれたガウスは、幼少期から異常な計算力で知られた。1796年、19歳の誕生日を前に正十七角形が定規とコンパスで作図できると証明し、数学者になる決意を固めたとされる。1801年には『算術研究』で数論を体系化し、同年発見直後に見失われた小惑星ケレスの軌道を計算して再発見に導き、一躍名声を得た。ゲッティンゲン天文台長として測地学や電磁気学にも手を広げ、非ユークリッド幾何の可能性にも早くから気づいていたが、論争を避けて公表しなかった。「数学の王子」と呼ばれ、完成したものだけを出す厳格さでも知られた。",
   "en": "Born in 1777 in Brunswick to a working-class family, Gauss was known from childhood for extraordinary powers of calculation. In 1796, just before his nineteenth birthday, he proved that a regular 17-gon can be constructed with ruler and compass, a result said to have settled his choice of mathematics. In 1801 his Disquisitiones Arithmeticae systematised number theory, and the same year he computed the orbit of the newly found, then lost, asteroid Ceres, guiding its recovery and winning instant fame. As director of the Göttingen observatory he ranged into geodesy and electromagnetism, and he saw early that non-Euclidean geometry was possible, yet avoided controversy by not publishing. Called the Prince of Mathematics, he was known for releasing only finished work."
  },
  "lens": {
   "ja": "ガウスは「数える・測る・予測する」を一つの数学に束ねた。誤差を前提に最良の推定を引き出す最小二乗法は、今も統計と測定の土台であり、観測データから真実を絞るという現代科学の基本姿勢は、彼の仕事の中にすでに形を持っていた。",
   "en": "Gauss bound counting, measuring and predicting into a single mathematics. Least squares — drawing the best estimate while assuming error — remains a foundation of statistics and measurement, and the modern scientific stance of squeezing truth out of observational data already had its shape in his work."
  },
  "related": [
   "m20",
   "m35",
   "m17"
  ],
  "rooms": [
   {
    "href": "../stars/",
    "label": {
     "ja": "宇宙",
     "en": "COSMOS"
    },
    "note": {
     "ja": "ケレスの軌道計算が示した、観測と数学で天体の行方を言い当てる天文学の姿を見るために。",
     "en": "To see astronomy as Gauss's Ceres calculation showed it: locating a body in the sky by observation joined with mathematics."
    }
   }
  ]
 },
 "m50": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1707–1783年"
   },
   {
    "k": {
     "ja": "著作の総数",
     "en": "Total works"
    },
    "v": "866点（標準目録）"
   },
   {
    "k": {
     "ja": "全集の規模",
     "en": "Collected works"
    },
    "v": "『オペラ・オムニア』80巻超"
   }
  ],
  "mechanism": {
   "ja": "オイラーの方法は、具体的な計算を徹底的に推し進め、その中から一般の公式と記号を取り出すことだった。級数を自在に操り、関数を中心に解析を組み立て直し、e、i、π、Σ、f(x)といった記号を定着させた。計算の職人芸を、誰もが使える共通の言語へ変えた点に彼の仕事の骨格がある。",
   "en": "Euler's method was to push concrete calculation as far as it would go and extract general formulas and notation from it. Handling series freely, he rebuilt analysis around the function and fixed symbols such as e, i, pi, the summation sign and f(x) in place. The skeleton of his work is the conversion of calculational craft into a common language anyone could use."
  },
  "story": {
   "ja": "1707年にバーゼルに生まれたオイラーは、サンクトペテルブルクとベルリンのアカデミーを往復しながら、史上最多産とされる866点の論文・著作を残した。1738年には片目の視力をほぼ失い、1766年頃には残る目にも白内障が進んでほぼ失明したが、口述と驚異的な記憶で生産はむしろ衰えなかった。グラフ理論、数論、力学、天文学まで、彼の手が届かなかった分野はほとんどない。1783年、サンクトペテルブルクで、孫と遊んだその日のうちに世を去った。全集『オペラ・オムニア』は今も刊行が続く規模である。",
   "en": "Born in Basel in 1707, Euler moved between the academies of St Petersburg and Berlin and left 866 papers and books, the largest output in the history of mathematics. He nearly lost the sight of one eye in 1738, and around 1766 cataracts left him almost blind in the other as well, yet dictation and a prodigious memory meant his production never flagged. Graph theory, number theory, mechanics, astronomy — almost no field lay beyond his reach. He died in St Petersburg in 1783, on a day spent in part playing with a grandchild. His collected works, the Opera Omnia, run to more than eighty volumes."
  },
  "lens": {
   "ja": "オイラーは、数学を「解ける人の技」から「書ける共通言語」に変えた。今日の教科書の記号の大半が彼の定式化を通っていることは、数学が個人の才能だけでなく、伝わる書き方の上に積み上がる学問だという証しである。失明しても止まらなかった生産は、その言語が頭の中に完全にあったことを示す。",
   "en": "Euler turned mathematics from the private skill of those who could solve into a common written language. That most symbols in today's textbooks passed through his formulations shows mathematics accumulates not on individual talent alone but on ways of writing that travel. His output, unstopped even by blindness, shows how completely that language lived in his mind."
  },
  "related": [
   "m26",
   "m23",
   "m28"
  ],
  "rooms": []
 },
 "m51": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1845–1918年"
   },
   {
    "k": {
     "ja": "対角線論法",
     "en": "Diagonal argument"
    },
    "v": "1891年"
   },
   {
    "k": {
     "ja": "無限の段階",
     "en": "Levels of infinity"
    },
    "v": "可算無限より実数の濃度が大きい"
   }
  ],
  "mechanism": {
   "ja": "カントールの方法は、無限集合の大きさを「一対一対応が作れるか」で比べることだった。自然数と対応すれば可算、できなければそれより大きい。1891年の対角線論法では、実数をどんな一覧にも並べ尽くせないことを、リストの対角をずらした数を作って示した。無限にも大小があるのが結論である。",
   "en": "Cantor's method compared the sizes of infinite sets by whether a one-to-one correspondence could be built. Sets matching the natural numbers are countable; those that cannot are larger. In the diagonal argument of 1891 he showed the real numbers cannot be exhausted by any list, by constructing a number that differs along the list's diagonal. The conclusion: infinities come in different sizes."
  },
  "story": {
   "ja": "1845年にサンクトペテルブルクで生まれ、ハレ大学で教えたカントールは、集合論を築いて無限の段階を切り開いた。だが「無限より大きな無限」は当時の数学界に衝撃を与え、かつての師クロネッカーは彼を激しく批判し、主要な雑誌への掲載も妨げたとされる。連続体仮説——可算無限と実数の濃度の間に中間がないという予想——は彼自身も解けず、晩年は精神の病に苦しみ、療養所で世を去った。後にヒルベルトは「カントールの作った楽園から我々を追い出すことは誰にもできない」と擁護した。",
   "en": "Born in St Petersburg in 1845 and teaching at Halle, Cantor built set theory and opened up the hierarchy of infinities. But an 'infinity larger than infinity' shocked the mathematics of his day: his former teacher Kronecker attacked him fiercely and is said to have blocked his publication in leading journals. The continuum hypothesis — that no cardinality lies between the countable and the reals — resisted Cantor himself, and his last years were troubled by mental illness; he died in a sanatorium. Hilbert later defended him: no one, he said, shall expel us from the paradise Cantor created."
  },
  "lens": {
   "ja": "カントール以前、無限は「数え切れないもの」という一枚岩だった。彼は無限の中に階段を作り、大きさを比べる操作を与えた。現代数学の土台である集合論はここから始まり、「無限を扱う」ことが禁じ手ではなく通常の手続きになった転換点である。",
   "en": "Before Cantor, infinity was a monolith: simply 'what cannot be counted'. He built a staircase inside it and gave a procedure for comparing sizes. Set theory, the foundation of modern mathematics, begins here — the turning point at which handling infinity became not a forbidden move but an ordinary procedure."
  },
  "related": [
   "m28",
   "m30",
   "m29"
  ],
  "rooms": []
 },
 "m52": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1862–1943年"
   },
   {
    "k": {
     "ja": "提示した問題",
     "en": "Problems posed"
    },
    "v": "23問題（1900年パリ）"
   },
   {
    "k": {
     "ja": "引退講演",
     "en": "Farewell lecture"
    },
    "v": "1930年「我々は知らねばならない」"
   }
  ],
  "mechanism": {
   "ja": "ヒルベルトの方法は、数学全体を公理から矛盾なく組み立てる「形式主義」だった。対象の中身ではなく、記号と規則の関係だけを見ることで、数学の正しさを土台から保証しようとした。不変式論では構成的でない存在証明を押し通し、関数解析ではヒルベルト空間という無限次元の舞台を用意した。",
   "en": "Hilbert's programme was formalism: to build all of mathematics from axioms, guaranteed free of contradiction. By looking only at symbols, rules and their relations rather than at what objects 'mean', he sought to secure mathematics from its foundations. In invariant theory he pressed through non-constructive existence proofs, and in analysis he prepared the infinite-dimensional stage of Hilbert space."
  },
  "story": {
   "ja": "1862年にケーニヒスベルクに生まれたヒルベルトは、ゲッティンゲンを世界の数学の中心に押し上げた。1900年のパリ国際数学者会議で提示した23の問題は、20世紀の数学の地図になった。1930年、引退講演の最後に彼は「我々は知らねばならない、我々は知るであろう」と宣言した。だが同じ1930年、ゲーデルが不完全性定理を発表し、無矛盾な公理系だけでは数学のすべてを証明できないことが示された。楽観の宣言とその限界の証明が、同じ年に重なったのである。",
   "en": "Born in Königsberg in 1862, Hilbert raised Göttingen into the centre of the mathematical world. The 23 problems he presented at the Paris congress of 1900 became the map of twentieth-century mathematics. In 1930 his farewell lecture closed with the declaration: we must know, we shall know. But in that same 1930, Gödel announced the incompleteness theorems, showing that no consistent axiom system can prove everything in mathematics. The declaration of optimism and the proof of its limit fell in the same year."
  },
  "lens": {
   "ja": "ヒルベルトは、個々の問題を解く人であると同時に、「次に何を解くべきか」を定める人だった。23問題という形で問いの在庫を公開したことで、数学は個人の発見の集まりから、共有された課題を持つ営みになった。問いの立て方そのものが業績になる、という転換である。",
   "en": "Hilbert solved problems, but he also decided what should be solved next. By publishing an inventory of questions in the 23 problems, he turned mathematics from a collection of individual discoveries into an enterprise with shared tasks. It marks the turn at which posing the question itself counts as an achievement."
  },
  "related": [
   "m29",
   "m30",
   "m28"
  ],
  "rooms": []
 },
 "m53": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1912–1954年（41歳で死去）"
   },
   {
    "k": {
     "ja": "基礎論文",
     "en": "Foundational paper"
    },
    "v": "1936年「計算可能な数について」"
   },
   {
    "k": {
     "ja": "女王恩赦",
     "en": "Royal pardon"
    },
    "v": "2013年"
   }
  ],
  "mechanism": {
   "ja": "チューリングの方法は、「計算する」という曖昧な働きを、テープと読み書きヘッドと規則表だけの単純な機械に落とし込むことだった。この機械で模倣できない計算は存在しない一方、機械自身にも解けない問題（停止性問題）があることを示した。計算可能性の定義と、その限界の証明が同じ道具から出た。",
   "en": "Turing's method was to reduce the vague activity of 'computing' to a simple machine: a tape, a read-write head and a table of rules. He showed both that no computation escapes this machine's imitation and that the machine itself faces problems it cannot solve, the halting problem. The definition of computability and the proof of its limits came from the same device."
  },
  "story": {
   "ja": "1912年にロンドンに生まれたチューリングは、1936年の論文で計算の概念を定式化した。第二次世界大戦ではブレッチリー・パークでドイツのエニグマ暗号の解読にあたり、解読機ボンブの設計を主導した。戦後はACEというコンピュータを設計し、1950年には機械の知能を問うチューリング・テストを提案した。しかし1952年、同性愛の罪で有罪となり、1954年に青酸中毒で死去した。検死は自殺と判定している。死から半世紀以上を経た2013年、異例の女王恩赦が与えられた。",
   "en": "Born in London in 1912, Turing formalised the concept of computation in his paper of 1936. During the Second World War he worked at Bletchley Park on breaking Germany's Enigma cipher, leading the design of the Bombe decoding machine. After the war he designed the ACE computer and in 1950 proposed the Turing test for machine intelligence. In 1952, however, he was convicted of homosexuality, and in 1954 he died of cyanide poisoning; the inquest returned a verdict of suicide. In 2013, more than half a century later, he received an exceptional royal pardon."
  },
  "lens": {
   "ja": "チューリングは、機械が何をできるかを、機械が存在する前に定義した。ソフトウェアという考え方——一つの機械が規則表の交換で何にでもなる——はここに始まる。同時に彼の生涯は、社会の規範が天才の仕事を受け止めきれないことがあるという、苦い実例でもある。",
   "en": "Turing defined what a machine can do before such machines existed. The idea of software — one machine becoming anything by swapping its rule table — begins here. His life is also a bitter case: a reminder that the norms of a society can fail to make room for the work of a genius."
  },
  "related": [
   "m39",
   "m30",
   "m41"
  ],
  "rooms": [
   {
    "href": "../arcade/",
    "label": {
     "ja": "アーケード",
     "en": "ARCADE"
    },
    "note": {
     "ja": "チューリング機械の子孫であるコンピュータの上で動くゲームの部屋。計算可能性の理論が、やがて全てのゲーム機の土台になった。",
     "en": "Games running on computers — descendants of the Turing machine. The theory of computability became the foundation of every game machine."
    }
   }
  ]
 },
 "m54": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1903–1957年"
   },
   {
    "k": {
     "ja": "ミニマックス定理",
     "en": "Minimax theorem"
    },
    "v": "1928年"
   },
   {
    "k": {
     "ja": "ノイマン型の報告",
     "en": "Stored-program report"
    },
    "v": "1945年 EDVAC報告書"
   }
  ],
  "mechanism": {
   "ja": "フォン・ノイマンの方法は、あらゆる分野を公理と形式の言葉に翻訳し直す速さにあった。集合論を公理化し、量子力学にヒルベルト空間の基礎を与え、ゲームでは「最悪の場合を最小にする」ミニマックスを定理にした。コンピュータでは、プログラムをデータとして記憶する方式を設計の中心に据えた。",
   "en": "Von Neumann's method was the speed with which he translated every field into the language of axioms and form. He axiomatised set theory, gave quantum mechanics a rigorous basis in Hilbert space, and made minimax — minimising the worst case — into a theorem for games. For computers he placed the stored program, instructions held as data, at the centre of the design."
  },
  "story": {
   "ja": "1903年にブダペストに生まれたフォン・ノイマンは、幼少期から桁外れの記憶と計算で知られた。1928年にミニマックス定理を証明し、1944年にはモルゲンシュテルンと『ゲームの理論と経済行動』を著してゲーム理論を創設した。1945年のEDVAC報告書は、プログラム内蔵方式——いわゆるノイマン型——の設計を示し、以後のコンピュータの標準になった。量子力学、流体力学、原爆開発への関与まで、その活動は数学の枠をはるかに超えて広がり、1957年に53歳で世を去った。",
   "en": "Born in Budapest in 1903, von Neumann was known from childhood for a prodigious memory and speed of calculation. He proved the minimax theorem in 1928, and in 1944, with Oskar Morgenstern, published Theory of Games and Economic Behavior, founding game theory. His 1945 EDVAC report set out the stored-program design — the so-called von Neumann architecture — which became the standard for computers ever after. His activity ranged across quantum mechanics, fluid dynamics and the atomic bomb project, far beyond the bounds of mathematics, until his death in 1957 at 53."
  },
  "lens": {
   "ja": "ノイマンは、20世紀の主要な知的道具——ゲーム理論、コンピュータ、量子力学の基礎——の設計図に繰り返し名前が現れる人物である。分野を問わず「まず形式で書き直す」という彼の姿勢は、複雑な問題を扱う現代の方法そのものであり、我々は今も彼の設計した機械の上で考えている。",
   "en": "Von Neumann's name recurs in the blueprints of the twentieth century's main intellectual tools: game theory, the computer, the foundations of quantum mechanics. His stance — first rewrite it formally, whatever the field — is the modern method for handling complex problems, and we still think on machines of his design."
  },
  "related": [
   "m37",
   "m39",
   "m40"
  ],
  "rooms": [
   {
    "href": "../games/",
    "label": {
     "ja": "ゲーム",
     "en": "GAMES"
    },
    "note": {
     "ja": "フォン・ノイマンが創始したゲーム理論が読み解く駆け引きを、実際のゲームの側から見る。",
     "en": "See from the side of real games the strategic reasoning that von Neumann's game theory formalised."
    }
   },
   {
    "href": "../arcade/",
    "label": {
     "ja": "アーケード",
     "en": "ARCADE"
    },
    "note": {
     "ja": "EDVAC報告書の設計図（フォン・ノイマン型アーキテクチャ）で動くゲーム機の部屋。",
     "en": "Game machines built on the EDVAC report's blueprint — the von Neumann architecture."
    }
   }
  ]
 },
 "m55": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1928–2014年"
   },
   {
    "k": {
     "ja": "フィールズ賞",
     "en": "Fields Medal"
    },
    "v": "1966年"
   },
   {
    "k": {
     "ja": "IHÉS辞職",
     "en": "Resignation from IHÉS"
    },
    "v": "1970年"
   }
  ],
  "mechanism": {
   "ja": "グロタンディークの方法は、個々の問題を解く前に、その問題が住める世界そのものを作り替えることだった。図形を「点の集まり」ではなく関数の環から捉え直すスキームの理論により、数論と幾何を同じ土台で扱えるようにした。難問は、適切な一般化の前では自然にほどける、というのが彼の信念だった。",
   "en": "Grothendieck's method was to rebuild the world a problem lives in before solving the problem itself. His theory of schemes recast geometric objects not as sets of points but through rings of functions, letting number theory and geometry stand on one foundation. His conviction was that hard problems unravel naturally once the right generalisation is found."
  },
  "story": {
   "ja": "1928年にベルリンに生まれたグロタンディークの父はアウシュヴィッツで死に、自身は無国籍のままフランスで育った。戦後、独学に近い形で数学に入り、IHÉSを拠点にスキーム理論で代数幾何を全面的に書き換え、1966年にフィールズ賞を受けた。だが1970年、研究所が軍事研究の資金を受けていることを知ると抗議して辞職し、数学の中心から退いた。1991年以降はピレネー山中の村で隠遁し、ほとんど誰とも会わず、2014年に世を去った。主著EGAとSGAは今も代数幾何の土台であり続けている。",
   "en": "Born in Berlin in 1928, Grothendieck lost his father at Auschwitz and grew up stateless in France. After the war he entered mathematics almost self-taught, and from IHÉS he comprehensively rewrote algebraic geometry with scheme theory, receiving the Fields Medal in 1966. But in 1970, on learning that the institute accepted military funding, he resigned in protest and withdrew from the centre of mathematics. From 1991 he lived in seclusion in a Pyrenean village, seeing almost no one, until his death in 2014. His EGA and SGA remain foundations of algebraic geometry."
  },
  "lens": {
   "ja": "グロタンディークは「問題を力で解く」のではなく「問題が易しくなる場所まで登る」という解き方を極端まで推し進めた。一般化は逃避ではなく、最も深い理解の形だという彼の仕事は、抽象化の価値を測る物差しになった。権威からの離脱も含め、その生涯は数学者の生き方そのものへの問いになっている。",
   "en": "Grothendieck pushed to the extreme a way of solving: do not force the problem, but climb until the problem becomes easy. His work made generality a measure of abstraction's worth — not evasion but the deepest form of understanding. Including his break with institutions, his life remains a question about how a mathematician should live."
  },
  "related": [
   "m14",
   "m12",
   "m48"
  ],
  "rooms": []
 },
 "m56": {
  "numbers": [
   {
    "k": {
     "ja": "生涯",
     "en": "Life"
    },
    "v": "1906–1978年"
   },
   {
    "k": {
     "ja": "不完全性定理",
     "en": "Incompleteness theorems"
    },
    "v": "1931年（25歳）"
   },
   {
    "k": {
     "ja": "没時の体重",
     "en": "Weight at death"
    },
    "v": "約29kg（衰弱死）"
   }
  ],
  "mechanism": {
   "ja": "ゲーデルの方法は、数学の文に番号を割り当て、数学自身について語る文を数学の中に作ることだった。「この文は証明できない」という文を構成すると、体系が無矛盾ならその文は真だが証明できないことになる。自己言及を厳密な道具に変えたこの手法が、不完全性定理の心臓である。",
   "en": "Gödel's method assigned numbers to mathematical statements, building sentences inside mathematics that speak about mathematics itself. Constructing a sentence that says 'this statement is unprovable', he showed that if the system is consistent, the sentence is true yet unprovable. Turning self-reference into a rigorous instrument is the heart of the incompleteness theorems."
  },
  "story": {
   "ja": "1906年にブルノに生まれたゲーデルは、ウィーン大学で学び、1931年、25歳で不完全性定理を発表した。1938年から40年にかけては連続体仮説が通常の公理系と矛盾しないことも示した。ナチスの台頭を逃れてプリンストン高等研究所に移り、アインシュタインと毎日散歩する親交で知られた。1949年には時間旅行を許す回転宇宙の解も発表している。晩年は毒を盛られるという被害妄想に苦しみ、食事を用意する妻の入院後は食べることを拒み、1978年、体重が約29kgまで落ちて衰弱死した。",
   "en": "Born in Brno in 1906, Gödel studied at Vienna and published the incompleteness theorems in 1931, aged twenty-five. Between 1938 and 1940 he also showed that the continuum hypothesis is consistent with the usual axioms. Fleeing the rise of the Nazis, he settled at the Institute for Advanced Study in Princeton, famous for his daily walks with Einstein. In 1949 he published a rotating-universe solution permitting time travel. In later life he suffered a persecutory delusion that his food was being poisoned; when his wife, who prepared his meals, was hospitalised, he refused to eat, and in 1978 he died of malnutrition, his weight fallen to about 29 kilograms."
  },
  "lens": {
   "ja": "ゲーデルは、理性そのものの限界を理性の内部から証明した。どんなに強い公理系にも、その内側では届かない真理がある。この結果は数学の敗北ではなく、真理が証明より広いことの発見であり、計算や知識の限界を考えるすべての議論の出発点であり続けている。",
   "en": "Gödel proved the limits of reason from inside reason itself: however strong an axiom system, some truths lie beyond its internal reach. The result is not a defeat for mathematics but the discovery that truth is wider than proof, and it remains the starting point of every argument about the limits of computation and knowledge."
  },
  "related": [
   "m30",
   "m28",
   "m29"
  ],
  "rooms": []
 },
 "m57": {
  "numbers": [
   {
    "k": {
     "en": "Cook's paper",
     "ja": "クックの論文"
    },
    "v": "1971年"
   },
   {
    "k": {
     "en": "NP-complete problems shown by Karp",
     "ja": "カープが示したNP完全問題"
    },
    "v": "21個（1972年）"
   },
   {
    "k": {
     "en": "Prize",
     "ja": "懸賞金"
    },
    "v": "100万ドル（2000年、クレイ数学研究所）"
   }
  ],
  "mechanism": {
   "en": "P is the class of problems that can be solved quickly; NP is the class whose answers, once given, can be checked quickly. The P versus NP problem asks whether these two classes coincide. If even one of the hardest problems, the NP-complete ones, could be solved quickly, every problem in NP could be. The problem is unsolved.",
   "ja": "Pは速く解ける問題の集まり、NPは答えが与えられれば速く確かめられる問題の集まりである。P対NP問題は、この2つが一致するかどうかを問う。NP完全と呼ばれる最難関の問題が1つでも速く解ければ、NPの問題はすべて速く解けることになる。これは未解決の問題である。"
  },
  "story": {
   "en": "In 1971 Stephen Cook of the University of Toronto presented the concept of NP-completeness in a paper, showing that the satisfiability problem was its representative case. Leonid Levin, in the Soviet Union, reached the same concept independently. In 1972 Richard Karp showed that 21 further problems, including the travelling salesperson problem, were also NP-complete, and the question moved to the centre of computer science. In 2000 the Clay Mathematics Institute made it a Millennium Prize Problem with one million dollars attached, but there is still neither a proof nor a disproof.",
   "ja": "1971年、トロント大学のスティーブン・クックが論文でNP完全性の概念を提示し、充足可能性問題がその代表であることを示した。レオニード・レヴィンもソ連で独立に同じ概念へ到達した。1972年にはリチャード・カープが、巡回セールスマン問題など21の問題もNP完全であることを示し、この問いは計算機科学の中心に躍り出た。2000年、クレイ数学研究所がミレニアム懸賞問題の一つに選び100万ドルを懸けたが、今も証明も反証もない。"
  },
  "lens": {
   "en": "The asymmetry between solving and checking underlies the security of cryptography, the limits of optimization, and the difficulty of searching for mathematical proofs themselves. If P = NP, even the discovery of proofs might be automated; if P ≠ NP, those limits would for the first time be guaranteed. It is a question about what computation is.",
   "ja": "「解く」ことと「確かめる」ことの非対称は、暗号の安全性、最適化の限界、数学の証明探索そのものの難しさを支えている。もしP=NPなら証明の発見すら自動化されうるし、P≠NPならその限界が初めて保証される。計算とは何かという問いである。"
  },
  "related": [
   "m39",
   "m41",
   "m42"
  ],
  "rooms": [
   {
    "href": "../arcade/",
    "label": {
     "ja": "アーケード",
     "en": "ARCADE"
    },
    "note": {
     "ja": "計算の速さの限界は、ゲームの探索やパズルの難しさにも直結する。P対NPの問いはここにも顔を出す。",
     "en": "The limits of computation also govern game search and puzzle difficulty — the P versus NP question shows up here too."
    }
   }
  ]
 },
 "m58": {
  "numbers": [
   {
    "k": {
     "en": "Conjecture presented",
     "ja": "予想の提示"
    },
    "v": "1950年"
   },
   {
    "k": {
     "en": "Range proved so far",
     "ja": "証明済みの範囲"
    },
    "v": "余次元1の場合（1924年、レフシェッツ）"
   },
   {
    "k": {
     "en": "Prize",
     "ja": "懸賞金"
    },
    "v": "100万ドル（クレイ数学研究所）"
   }
  ],
  "mechanism": {
   "en": "On an algebraic variety — a shape defined by polynomial equations — live cohomology classes carrying topological information about its 'holes'. Those satisfying a special balancing condition are the Hodge classes, and the Hodge conjecture claims that every Hodge class is a sum, with rational coefficients, of the classes of subvarieties (algebraic cycles). It is an unsolved conjecture.",
   "ja": "代数多様体（多項式の方程式で定まる図形）の上には、位相的な「穴」の情報を担うコホモロジー類がある。そのうち特別な条件を満たす類がホッジ類で、ホッジ予想は、すべてのホッジ類が部分多様体（代数的サイクル）の類の有理数係数の和で表せるという主張である。未解決の予想である。"
  },
  "story": {
   "en": "The Scottish mathematician William Hodge spent the 1930s and 1940s bringing his theory of harmonic integrals into algebraic geometry. As its culmination, he presented this conjecture in his address to the International Congress of Mathematicians held in Cambridge, Massachusetts, in 1950. The case of codimension one (divisors) had already been proved by Lefschetz in 1924, but the general case remains largely untouched. In 2000 it became one of the Clay Mathematics Institute's Millennium Prize Problems and is regarded as a central conjecture of algebraic geometry.",
   "ja": "スコットランドの数学者ウィリアム・ホッジは1930年代から40年代にかけ、調和積分の理論を代数幾何へ持ち込む研究を進めた。その集大成として、1950年にアメリカのケンブリッジで開かれた国際数学者会議の講演でこの予想を提示した。余次元1の場合（因子の場合）は1924年のレフシェッツの定理で証明済みだが、一般の場合は今もほとんど手つかずである。2000年にクレイ数学研究所のミレニアム懸賞問題となり、代数幾何学の中心予想の一つとされる。"
  },
  "lens": {
   "en": "How far do the 'holes' measurable by topology and the shapes drawable by equations coincide? The conjecture claims that a class meeting an analytic condition must always have an algebraic substance behind it, placing at the heart of algebraic geometry the dream of capturing a shape's invisible skeleton with equations.",
   "ja": "位相で測れる「穴」の情報と、方程式で描ける図形は、どこまで一致するのか。予想は、解析的な条件を満たす類は必ず代数的な実体を持つと主張し、図形の「見えない骨格」を方程式で捕まえるという夢を、代数幾何学の中心に置いた。"
  },
  "related": [
   "m55",
   "m08",
   "m31"
  ],
  "rooms": []
 },
 "m59": {
  "numbers": [
   {
    "k": {
     "en": "First paper",
     "ja": "最初の論文"
    },
    "v": "1963年（続編は1965年）"
   },
   {
    "k": {
     "en": "Point where the L-function is examined",
     "ja": "L関数を調べる点"
    },
    "v": "s=1"
   },
   {
    "k": {
     "en": "Prize",
     "ja": "懸賞金"
    },
    "v": "100万ドル（クレイ数学研究所）"
   }
  ],
  "mechanism": {
   "en": "The rational points on an elliptic curve form a group, and its 'rank' counts the independent rational points of infinite order. The L-function, built from the numbers of points modulo each prime, concentrates information about the curve in its behaviour at s = 1. The conjecture claims that the rank equals the order of the zero of the L-function at s = 1. It is an unsolved conjecture.",
   "ja": "楕円曲線の有理点全体は群を作り、その「階数」は無限に続く独立な有理点の個数を測る。一方、各素数での点の個数から組み立てられるL関数は、s=1での振る舞いに曲線の情報を集約する。予想は、階数がL関数のs=1における零点の位数と一致するという主張である。未解決の予想である。"
  },
  "story": {
   "en": "In the early 1960s, Bryan Birch and Peter Swinnerton-Dyer at the University of Cambridge used the EDSAC computer of the day to count, prime by prime, the points on many elliptic curves. From that data they published, in papers of 1963 and 1965, the conjecture that the abundance of rational points is mirrored in the behaviour of the L-function. Classical questions such as the congruent number problem are known to be readable through this conjecture. It became a Millennium Prize Problem in 2000, but proof so far covers only special cases, such as rank zero and one.",
   "ja": "1960年代前半、ケンブリッジ大学のブライアン・バーチとピーター・スウィンナートン・ダイアーは、当時の計算機EDSACを使って多数の楕円曲線について素数ごとの点の個数を数える数値実験を行った。そのデータから、有理点の多さがL関数の振る舞いに映るという予想を、1963年と1965年の論文で発表した。合同数問題のような古典的な問いも、この予想を通すと読み解けることが知られている。2000年にミレニアム懸賞問題の一つとなったが、証明されたのは階数0と1の場合など一部にとどまる。"
  },
  "lens": {
   "en": "Local counting at finitely many primes deciding the global shape of a curve — the conjecture states, in its sharpest form, number theory's dream that the data of the parts mirrors the whole. That it was born from numerical experiments on a computer also changed how mathematics itself advances.",
   "ja": "有限個の素数での「局所的」な数え上げが、曲線全体の「大域的」な姿を決める——予想は、部分のデータが全体を映すという数論の夢を、最も鋭い形で述べたものだ。計算機の数値実験から生まれた予想である点も、数学の進み方を変えた。"
  },
  "related": [
   "m32",
   "m08",
   "m05"
  ],
  "rooms": []
 },
 "m60": {
  "numbers": [
   {
    "k": {
     "en": "Yang and Mills's paper",
     "ja": "ヤンとミルズの論文"
    },
    "v": "1954年"
   },
   {
    "k": {
     "en": "The mass gap",
     "ja": "質量ギャップ"
    },
    "v": "Δ>0（最も軽い粒子にも正の質量）"
   },
   {
    "k": {
     "en": "Prize",
     "ja": "懸賞金"
    },
    "v": "100万ドル（クレイ数学研究所）"
   }
  ],
  "mechanism": {
   "en": "Yang–Mills theory extends the gauge theory of electromagnetism to non-abelian symmetry and underlies the Standard Model of particle physics. What is asked is a mathematically rigorous construction of this theory as a quantum theory, together with a proof that even the lightest particle has a positive lower bound on its mass — the mass gap, Δ > 0. The problem is unsolved.",
   "ja": "ヤン＝ミルズ理論は、電磁気学のゲージ理論を非可換な対称性へ広げた場の理論で、素粒子の標準模型の土台である。求められているのは、この理論を量子論として数学的に厳密に構成することと、最も軽い粒子でも質量に正の下限がある（質量ギャップΔ>0）ことの証明である。未解決である。"
  },
  "story": {
   "en": "In 1954 Chen Ning Yang and Robert Mills published a paper generalising the gauge symmetry behind electromagnetism to non-abelian groups. At first the theory seemed to predict massless particles and to clash with experiment, but it later became the foundation for describing the weak and strong forces and the core of the Standard Model of particle physics. For all its physical success, a rigorous construction of the quantum theory still does not exist. In 2000, proving existence and explaining the mass gap were made a Millennium Prize Problem.",
   "ja": "1954年、楊振寧（チェンニン・ヤン）とロバート・ミルズは、電磁気学を支えるゲージ対称性を非可換群へ一般化した論文を発表した。当初は質量ゼロの粒子を予言するように見え、実験と合わないとされたが、後に弱い力と強い力の記述の基礎となり、素粒子の標準模型の中核になった。物理学としては大成功を収めた一方、その量子論の厳密な構成は今も存在しない。2000年、存在の証明と質量ギャップの説明がミレニアム懸賞問題に選ばれた。"
  },
  "lens": {
   "en": "A theory unshaken by experiment still cannot, mathematically, be said to 'exist'. The mass gap sits at the heart of a puzzle — the fields carrying the force may be light, yet the particles that actually appear have a floor to their mass — and the problem measures the distance between physical success and mathematical rigour.",
   "ja": "実験では揺るがない理論が、数学の上ではまだ「存在する」と言えない。質量ギャップは、力を運ぶ場そのものは軽くても、実際に現れる粒子には重さの下限があるという不思議の核心であり、物理の成功と数学の厳密さの距離を測る物差しになっている。"
  },
  "related": [
   "m14",
   "m08",
   "m29"
  ],
  "rooms": [
   {
    "href": "../stars/",
    "label": {
     "ja": "宇宙",
     "en": "COSMOS"
    },
    "note": {
     "ja": "素粒子に質量がある理由は、宇宙の始まりの姿にも関わる。宇宙の部屋で天体と素粒子の世界をたどる。",
     "en": "Why particles have mass also concerns the early universe. Trace the world of celestial bodies and particles in the COSMOS room."
    }
   }
  ]
 },
 "m61": {
  "numbers": [
   {
    "k": {
     "en": "Navier's equations",
     "ja": "ナビエの方程式"
    },
    "v": "1822年"
   },
   {
    "k": {
     "en": "Stokes's formulation",
     "ja": "ストークスの整備"
    },
    "v": "1845年"
   },
   {
    "k": {
     "en": "Dimensions solved",
     "ja": "解決済みの次元"
    },
    "v": "2次元まで（3次元は未解決）"
   }
  ],
  "mechanism": {
   "en": "The Navier–Stokes equations are partial differential equations describing how the velocity and pressure of a viscous fluid — water or air — change. The Clay problem asks, in three dimensions, whether a solution starting from smooth initial conditions remains smooth for all time, or whether the velocity can diverge to infinity in finite time (blow up). It is unsolved.",
   "ja": "ナビエ＝ストークス方程式は、粘性を持つ流体（水や空気）の速度と圧力の変化を書く偏微分方程式である。クレイの問題は、3次元で、なめらかな初期条件から出発した解がいつまでもなめらかなまま存在するか、それとも有限時間で速度が無限大に発散する（爆発する）かを問う。未解決である。"
  },
  "story": {
   "en": "Navier in France derived the equations in 1822, and in 1845 Stokes in England put the treatment of viscosity in order, giving them their modern form. Ever since, from weather forecasting to aircraft design, the equations have been solved numerically every day. Yet in three dimensions mathematics offers no guarantee that a solution never breaks down midway. In two dimensions, existence and smoothness were proved by Ladyzhenskaya and others; the difficulty is specific to three dimensions. In 2000 the problem became one of the Millennium Prize Problems.",
   "ja": "1822年にフランスのナビエが方程式を導き、1845年にイギリスのストークスが粘性の扱いを整えて現在の形になった。以来、天気予報から航空機の設計まで、この方程式は数値計算で日常的に解かれている。しかし3次元では、解が途中で破綻しないという保証が数学的には得られていない。2次元の場合にはラディゼンスカヤらによって解の存在となめらかさが証明済みで、難しさは3次元に特有である。2000年にミレニアム懸賞問題の一つに選ばれた。"
  },
  "lens": {
   "en": "Equations used every day, agreeing well with experiment, have not even been proved to 'always have a solution'. The key to understanding turbulence — the irregular swirling of fluids — lies here too, and the gap between engineering trust and mathematical guarantee survives inside the most familiar of physical phenomena.",
   "ja": "毎日使われ、実験ともよく合う方程式が、「いつも解ける」ことすら証明されていない。乱流——流体の不規則な渦の振る舞い——を理解する鍵もここにあり、工学の信頼と数学の保証の間の溝が、最も身近な物理現象の中に残っている。"
  },
  "related": [
   "m38",
   "m25",
   "m08"
  ],
  "rooms": [
   {
    "href": "../earth/",
    "label": {
     "ja": "地球と生命",
     "en": "Earth & Life"
    },
    "note": {
     "ja": "大気と海の流れはナビエ＝ストークス方程式の領分。天気と気候の限界もこの方程式から来る。",
     "en": "Atmosphere and ocean flows are Navier–Stokes territory; the limits of weather and climate prediction come from these equations."
    }
   }
  ]
 },
 "m62": {
  "numbers": [
   {
    "k": {
     "en": "Verified up to",
     "ja": "検証済みの範囲"
    },
    "v": "2^71 ≈ 2.36×10^21（2025年、バリナ）"
   },
   {
    "k": {
     "en": "Steps for 27",
     "ja": "例：27の歩数"
    },
    "v": "111回の操作で1に到達（最大値9232）"
   },
   {
    "k": {
     "en": "Partial progress",
     "ja": "部分的成果"
    },
    "v": "2019年 タオ「ほとんど全ての軌道」"
   }
  ],
  "mechanism": {
   "en": "Take a positive integer: if it is even, halve it; if it is odd, triple it and add 1, and repeat. Starting from 27, the values swell as high as 9,232 before falling, reaching 1 after 111 steps. The claim that every starting number eventually enters the loop 4 → 2 → 1 is the Collatz conjecture — and it remains unsolved.",
   "ja": "正の整数に、偶数なら2で割り、奇数なら3倍して1を足す操作を繰り返す。27から始めると値は一度9232まで膨らみ、111回の操作の末に1へ届く。どんな数から始めても最後は4→2→1の輪に入る、というのがコラッツ予想であり、未解決である。"
  },
  "story": {
   "en": "In 1937 the German mathematician Lothar Collatz is said to have proposed this process, though its origins are disputed and the exact source is uncertain. The rule is simple enough for a child to follow, yet no proof has been found in over 85 years; Erdős remarked that mathematics was not yet ready for such problems. Computer checks reached 2^68 in 2020, and in 2025 David Barina pushed the verified range to 2^71 (about 2.36×10^21). In 2019 Terence Tao showed that almost all orbits eventually fall to almost bounded values — the closest approach yet, but not a full solution. The conjecture remains unsolved.",
   "ja": "1937年、ドイツのローター・コラッツがこの操作を提示したとされるが、起源には諸説があり、正確な出どころは定かでない。規則は小学生でも追えるのに証明は85年以上見つからず、エルデシュは「数学はまだこの問題の準備ができていない」と評した。計算機による検証は2020年に2の68乗まで進み、2025年にはバリナが2の71乗（約2.36×10の21乗）まで押し広げた。2019年にはテレンス・タオが「ほとんど全ての数」の軌道はほぼ有界な値まで下がると示し、全面解決ではないが予想に最も迫る結果となった。それでも一般の証明はなく、予想は未解決のままである。"
  },
  "lens": {
   "en": "Few problems separate a simple rule from a hard proof so starkly. Values balloon upward, yet always come back down, and no one can explain why; computation alone keeps advancing. It is the most accessible example of unpredictable behaviour arising from a simple rule.",
   "ja": "規則の単純さと証明の難しさがこれほど離れた問題は珍しい。途中で値が大きく膨らむのに必ず落ちてくる——その理由を誰も説明できないまま、計算だけが先へ進んでいく。単純な規則から予測できない振る舞いが生まれることの、最も手近な実例である。"
  },
  "related": [
   "m06",
   "m02",
   "m39"
  ],
  "rooms": []
 },
 "m63": {
  "numbers": [
   {
    "k": {
     "en": "Date of the letter",
     "ja": "手紙の日付"
    },
    "v": "1742年6月7日（ゴールドバッハ→オイラー）"
   },
   {
    "k": {
     "en": "Verified up to",
     "ja": "検証済みの範囲"
    },
    "v": "4×10^18 までの全ての偶数（2014年）"
   },
   {
    "k": {
     "en": "Weak form solved",
     "ja": "弱い形の解決"
    },
    "v": "2013年 エルフゴット"
   }
  ],
  "mechanism": {
   "en": "Every even number greater than 2 can be written as a sum of two primes: 28 = 5 + 23, 100 = 3 + 97, and so on. No pattern is visible in the sequence of primes, yet whenever an even number is split in two, a pair of primes is always waiting. That is the claim — and it is unsolved.",
   "ja": "2より大きい偶数は、必ず2つの素数の和として書ける、という予想である。たとえば28=5+23、100=3+97のように、実際に試すと常に成り立つ。素数の並びには規則が見えないのに、偶数を2つに割る先には必ず素数の組が待っている、という内容で、未解決である。"
  },
  "story": {
   "en": "On 7 June 1742, Christian Goldbach, writing from Moscow, told Euler in Berlin that every integer greater than 2 seemed to be a sum of three primes. Euler replied that this was equivalent to saying every even number is a sum of two primes, and confessed he regarded it as a completely certain theorem, although he could not prove it. The weaker sibling — every odd number greater than 5 is a sum of three primes — was proved by Harald Helfgott in 2013. The strong form has been checked by computer for every even number up to 4×10^18, but no general proof exists: it remains unsolved.",
   "ja": "1742年6月7日、モスクワのゴールドバッハはベルリンのオイラーへ手紙を書き、「2より大きい数は3つの素数の和で書ける」と述べた。オイラーは返信で、これが「偶数は2つの素数の和」と等しいことを示し、「全く確かな定理だと考えるが証明できない」と認めた。姉妹編の弱い形——5より大きい奇数は3つの素数の和——は、2013年にハラルド・エルフゴットが証明を完成させた。強い形は計算機で4×10の18乗までの全ての偶数で確かめられているが、一般の証明はなく未解決である。"
  },
  "lens": {
   "en": "Primes are the atoms of the multiplicative world, yet in the additive world they behave with surprising evenness. This conjecture claims that beneath the apparent randomness of the primes lies an additive order. In more than 280 years, not one counterexample has appeared.",
   "ja": "素数は掛け算の世界の原子だが、足し算の世界では驚くほど均等に振る舞う。この予想は、でたらめに見える素数の分布の底に、足し算についての秩序が隠れていると主張する。280年以上、反例は1つも見つかっていない。"
  },
  "related": [
   "m02",
   "m05",
   "m64"
  ],
  "rooms": []
 },
 "m64": {
  "numbers": [
   {
    "k": {
     "en": "Zhang's bound",
     "ja": "張益唐の間隔"
    },
    "v": "70,000,000 以下（2013年）"
   },
   {
    "k": {
     "en": "Current bound",
     "ja": "現在の間隔"
    },
    "v": "246（2014年、ポリマス8b）"
   },
   {
    "k": {
     "en": "The target gap",
     "ja": "目標の間隔"
    },
    "v": "2（未解決）"
   }
  ],
  "mechanism": {
   "en": "Pairs of primes differing by 2 — (3, 5), (5, 7), (11, 13) — are called twin primes. Primes themselves grow sparser as numbers increase, yet twin pairs are conjectured to keep appearing forever. The conjecture pits that thinning-out, quantified by the prime number theorem, against the pairs' persistence — and it is unsolved.",
   "ja": "（3,5）、（5,7）、（11,13）のように、差が2の素数の組を双子素数という。数が大きくなるにつれて素数自体がまばらになるのに、双子素数は尽きることなく現れ続けると予想されている。素数定理が示す疎らさと、ペアのしぶとさのせめぎ合いがこの予想であり、未解決である。"
  },
  "story": {
   "en": "Whether twin primes are infinite had been wondered since antiquity, but it was Alphonse de Polignac in France who in 1849 conjectured the general form: prime pairs at every even gap 2k occur infinitely often. Little progress followed until 2013, when the little-known Yitang Zhang proved that infinitely many prime pairs are separated by less than 70 million. The gap was not 2, but a finite gap recurring infinitely often was itself a first. The online collaboration Polymath8b then combined his work with Maynard's method and, in 2014, shrank the gap to 246. The crucial gap of 2 is still unreached: the conjecture remains unsolved.",
   "ja": "双子素数が無限にあるかは古代から問われてきたが、一般形——差が2kの素数ペアも無限にある——を1849年に予想したのがフランスのド・ポリニャックである。長く手がかりがなかったが、2013年、無名に近かった張益唐が「間隔が7000万以下の素数ペアが無限にある」と証明し、世界を驚かせた。間隔は2ではないが、「有限の間隔が無限に現れる」こと自体が初めて示されたのである。その後、オンライン共同研究ポリマス8bがメイナードの方法と合わせ、2014年に間隔を246まで縮めた。だが肝心の2には届いておらず、予想は未解決のままである。"
  },
  "lens": {
   "en": "Even as primes scatter ever more thinly toward infinity, do infinitely many keep a partner right beside them? The question asks how thinning out on average can coexist with closeness locally. The bound has come down to 246 — yet the final 2 is the farthest of all.",
   "ja": "素数が無限に遠くまで散らばっていく中でも、すぐ隣に相方がいる組が無限に残るかどうか。この問いは、素数の分布が「平均的には薄まる」ことと「局所的には寄り添う」ことの両立を問うている。246まで来ても、最後の2が最も遠い。"
  },
  "related": [
   "m02",
   "m05",
   "m63"
  ],
  "rooms": []
 },
 "m65": {
  "numbers": [
   {
    "k": {
     "en": "Euler's formula",
     "ja": "多面体公式"
    },
    "v": "V−E+F=2（1750年）"
   },
   {
    "k": {
     "en": "Genus of a doughnut",
     "ja": "ドーナツの穴（種数）"
    },
    "v": "1（コーヒーカップと同じ）"
   },
   {
    "k": {
     "en": "Genus of a sphere",
     "ja": "球の種数"
    },
    "v": "0"
   }
  ],
  "mechanism": {
   "en": "Topology looks only at properties unchanged when a shape is stretched or bent. Cutting and gluing are forbidden, so the number of holes cannot change. A doughnut, with one hole, and a coffee cup, whose handle has one hole, count as the same shape in this view. That hole count, the genus, fixes the shape's skeleton.",
   "ja": "トポロジーでは、図形を伸ばしたり曲げたりしても変わらない性質だけを見る。切ったり貼ったりはしないので、穴の数は変わらない。穴が1つのドーナツと、取っ手の穴が1つのコーヒーカップは、この見方では「同じ形」になる。穴の数を種数といい、形の骨格を決める。"
  },
  "story": {
   "en": "The starting point is Euler's polyhedron formula V − E + F = 2, stated in a 1750 letter from Berlin to Goldbach: for a cube, 8 − 12 + 6 = 2, and the value did not change with the shape. In the later 19th century Riemann and others began classifying surfaces by their number of holes, and this 'geometry without measurement' became a field of its own. It later spread to knot theory and, from the 2010s, to topological data analysis (TDA), forming the common ground beneath problems such as the Möbius strip and the Poincaré conjecture.",
   "ja": "出発点は1750年、ベルリンのオイラーがゴールドバッハへの手紙で述べた多面体公式 V−E+F=2（頂点−辺＋面）である。立方体なら8−12+6=2と、形を変えてもこの量は変わらなかった。19世紀後半、リーマンらが穴の数で曲面を分類し始め、この「量らない幾何学」は独立した分野になった。やがて結び目の分類や、2010年代以降のデータ解析（TDA＝位相的データ解析）へも広がり、メビウスの帯やポアンカレ予想といった個々の問題の共通の土台になっている。"
  },
  "lens": {
   "en": "Discard length and angle, and what remains — connectedness and holes — is the most stubborn part of a shape. The moment you stop measuring, a doughnut and a cup become the same: deciding identity by what survives change is a viewpoint that now informs classification and data analysis far beyond mathematics.",
   "ja": "長さや角度を捨てると、残るのは「つながり方」と「穴」という、形の最も頑固な部分である。測ることをやめた途端、ドーナツとカップが同じに見える——ものの同一性を「何が変わっても残るか」で決める視点は、数学の外の分類やデータの見方にも効いている。"
  },
  "related": [
   "m21",
   "m23",
   "m31"
  ],
  "rooms": []
 }
};
