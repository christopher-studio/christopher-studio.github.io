/* ling-data.js — VOCAB「言語学の基礎」概念データ (2026-12-26, name-discipline-audit)
 * 単語帳の土台——言語そのものを研究する学問の基礎概念を9つ置く。
 * 裏取り：恣意性はソシュール『一般言語学講義』(1916)／二重分節はマルティネ
 * 『一般言語学要理』(1960)／語族と比較の方法は歴史言語学の標準的枠組み
 * （グリムの法則 1822 等）。本文は ja/en。他言語は remainder-burndown 管理。 */
window.VOCAB_LING = {
  title: { ja: "言語学の基礎", en: "Foundations of Linguistics" },
  lead: {
    ja: "単語帳の土台——ことばそのものを研究する学問の、9つの入口。",
    en: "The ground this word book stands on — nine doors into the study of language itself."
  },
  items: [
    {
      id: "what",
      term: { ja: "言語学とは", en: "What linguistics is" },
      body: {
        ja: "言語学は、ことばを科学的に研究する学問です。「正しい言葉遣い」を決めるのではなく、人が実際にどう話し、ことばがどう変わり、どう身につくかを記述し、その仕組みを説明します。この単語帳に集まった10言語のことばも、言語学の目で見ると一語ごとに仕組みの例になります。",
        en: "Linguistics is the scientific study of language. It does not decree “correct” usage; it describes how people actually speak, how languages change and how they are acquired, and explains the systems underneath. Seen through its eyes, every word in this ten-language book is an example of a mechanism."
      }
    },
    {
      id: "arbitrary",
      term: { ja: "恣意性", en: "Arbitrariness" },
      body: {
        ja: "「犬」をイヌと呼ぶ音の並びと、犬そのものの姿の間には、必然の結びつきがありません。音と意味の結びつきは社会の約束事（恣意性）だという指摘は、ソシュールの『一般言語学講義』（1916）以来、言語学の出発点です。だからこそ言語ごとに単語が違い、翻訳という営みが必要になります。",
        en: "There is no necessary bond between the sound sequence “inu” and the animal it names in Japanese. That the link between sound and meaning is a social convention — arbitrariness — has been a starting point of linguistics since Saussure's Course in General Linguistics (1916). It is exactly why words differ across languages, and why translation exists."
      }
    },
    {
      id: "phoneme",
      term: { ja: "音素", en: "Phonemes" },
      body: {
        ja: "音素は、意味の違いを生む最小の音の単位です。日本語の「か」と「が」、「つ」と「づ」の違いは音素の違い。言語ごとに音素の棚卸しは違い、英語の /l/ と /r/ の区別が日本語話者に難しいのは、日本語の音素体系にその対立がないためです。",
        en: "A phoneme is the smallest unit of sound that can change meaning — in Japanese, the difference between “ka” and “ga”, or “tsu” and “zu”. Each language keeps a different inventory: the English /l/–/r/ contrast is hard for Japanese speakers because Japanese phonology has no such opposition."
      }
    },
    {
      id: "morpheme",
      term: { ja: "形態素", en: "Morphemes" },
      body: {
        ja: "形態素は、意味を持つ最小の部品です。「食べさせられた」は 食べ＋させ＋られ＋た と分解でき、部品の組み替えで新しい形が作れます。単語帳の一語も、掘れば部品の組み合わせでできていることが多く、その部品は他の単語の中にも顔を出します。",
        en: "A morpheme is the smallest part that carries meaning. Japanese tabesaserareta (“was made to eat”) breaks into tabe + sase + rare + ta, and recombining parts makes new forms. Many words in this book, dug into, turn out to be assemblies of parts — and the same parts surface inside other words."
      }
    },
    {
      id: "double",
      term: { ja: "二重分節", en: "Double articulation" },
      body: {
        ja: "言語のすごさは二重の組み立てにあります。意味のない音（音素）を組み合わせて意味のある単位（単語）を作り、その単語を組み合わせて無限の文を作る——マルティネが「二重分節」と呼んだこの二段構えがあるから、有限の材料で無限のことが言えます。",
        en: "Language's power lies in a two-storey construction: meaningless sounds (phonemes) combine into meaningful units (words), and words combine into unlimited sentences. Martinet called this double articulation — the reason finite materials can say infinite things."
      }
    },
    {
      id: "family",
      term: { ja: "語族と比較言語学", en: "Language families" },
      body: {
        ja: "英語の father、ドイツ語の Vater、ラテン語の pater は、共通の祖先から分かれた親戚です。音の対応の規則（グリムの法則など）を手がかりに祖語を復元するのが比較言語学。この単語帳の10言語のうち、英語・ドイツ語・フランス語・スペイン語・イタリア語・ポルトガル語は、みなインド・ヨーロッパ語族の親戚同士です。",
        en: "English father, German Vater and Latin pater are relatives descended from a common ancestor. Comparative linguistics reconstructs ancestral languages from regular sound correspondences such as Grimm's law. Of this book's ten languages, English, German, French, Spanish, Italian and Portuguese are all kin within the Indo-European family."
      }
    },
    {
      id: "loan",
      term: { ja: "借用語", en: "Loanwords" },
      body: {
        ja: "ことばは言語の国境を越えて引っ越します。日本語の「パン」はポルトガル語から、「アルバイト」はドイツ語から来ました。借りた側の音の体系に合わせて形が変わり、意味がずれることもあります（和製英語はその逆向きの例）。単語の旅の記録は、そのまま文化の接触史です。",
        en: "Words emigrate across language borders: Japanese pan (bread) came from Portuguese, arubaito (part-time job) from German. Borrowed words are reshaped to fit the borrowing language's sounds, and their meanings can drift. The itinerary of a word is a record of cultural contact."
      }
    },
    {
      id: "pragmatics",
      term: { ja: "語用論と丁寧さ", en: "Pragmatics and politeness" },
      body: {
        ja: "同じ文でも、場面と相手で意味は変わります。文脈の中の意味を研究するのが語用論。日本語の敬語のように、相手との距離を文法そのものに組み込んだ言語もあり、「何を言うか」と同じくらい「どう言うか」が意味を運びます。",
        en: "The same sentence means different things in different situations and to different listeners; pragmatics studies meaning in context. Some languages, like Japanese with its keigo, build social distance into the grammar itself — how something is said carries as much meaning as what is said."
      }
    },
    {
      id: "semiotics",
      term: { ja: "記号論（情報学への橋）", en: "Semiotics — a bridge to informatics" },
      body: {
        ja: "記号論は、意味を運ぶ「記号」全般を研究する学問です。ことばはもちろん、標識・ジェスチャー・絵文字も記号。パースは記号をイコン（似ている）／インデックス（つながりを示す）／シンボル（約束事）の3種に分けました。コンピュータが扱うデータや符号も記号の体系であり、記号論は言語学と情報学をつなぐ橋でもあります。",
        en: "Semiotics studies signs — everything that carries meaning: words, but also road signs, gestures and emoji. Peirce sorted signs into icons (which resemble), indices (which point by connection) and symbols (which work by convention). The data and codes computers handle are sign systems too, which makes semiotics a bridge between linguistics and informatics."
      }
    },
    {
      id: "writing",
      term: { ja: "文字", en: "Writing systems" },
      body: {
        ja: "文字はことばを目に見える形に留める技術です。漢字のような表語文字、かなのような音節文字、アルファベットのような音素文字——この単語帳の10言語だけでも、3つの仕組みが並んでいます。同じ言語でも文字の選び方が変わる（日本語の漢字・ひらがな・カタカナの使い分け）こともあります。",
        en: "Writing fixes language into visible form. Logographic scripts like kanji, syllabaries like kana, and alphabets that write phonemes — this book's ten languages alone display all three systems side by side. A single language may even switch scripts by purpose, as Japanese does with kanji, hiragana and katakana."
      }
    }
  ]
};
