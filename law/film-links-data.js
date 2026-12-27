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
      note: {
        ja: "合衆国憲法修正第13条と刑事司法・大量収監の実態を追うドキュメンタリー。刑罰は適正な手続によらなければならない、というこのカードの主題そのものを実在の制度から描く。",
        en: "Documentary on the US Thirteenth Amendment and the real criminal-justice system of mass incarceration — the due-process subject of this card, shown from the actual institution."
      },
      evidence: "https://en.wikipedia.org/wiki/13th_(film)"
    },
    {
      tmdb: 396371, addr: "8hub", year: 2017,
      title: { ja: "モリーズ・ゲーム", en: "Molly's Game" },
      note: {
        ja: "実在のモリー・ブルームが違法ポーカー運営で連邦当局に訴追され、有罪答弁と量刑に至るまでを描く。被告人が裁判でどう扱われるかが物語の結末を決める。",
        en: "Depicts the real federal prosecution of Molly Bloom for running illegal poker games, through her guilty plea and sentencing — how an accused person is treated by the court decides the story's ending."
      },
      evidence: "https://en.wikipedia.org/wiki/Molly%27s_Game"
    }
  ],
  "crime-fraud": [
    {
      tmdb: 318846, addr: "6u0u", year: 2015,
      title: { ja: "マネー・ショート 華麗なる大逆転", en: "The Big Short" },
      note: {
        ja: "住宅ローン証券化にまつわる不正と2008年の金融危機を、ノンフィクション原作で描く。人を欺いて財産を得る行為が制度の規模で起きた実例。",
        en: "Based on the non-fiction account of the mortgage-securities fraud behind the 2008 financial crisis — deception for financial gain carried out at institutional scale."
      },
      evidence: "https://en.wikipedia.org/wiki/The_Big_Short_(film)"
    }
  ],
  "shop-contract": [
    {
      tmdb: 37799, addr: "t5z", year: 2010,
      title: { ja: "ソーシャル・ネットワーク", en: "The Social Network" },
      note: {
        ja: "Facebook創業をめぐる実在の訴訟の一つは、共同創業者サベリンとの契約と株式の希釈化をめぐる争い。合意と契約が崩れたとき何が起きるかを描く。",
        en: "One of the real lawsuits over Facebook's founding was co-founder Saverin's claim over his contract and the dilution of his shares — what happens when an agreement and a contract break down."
      },
      evidence: "https://en.wikipedia.org/wiki/The_Social_Network"
    }
  ],
  "create-rights": [
    {
      tmdb: 37799, addr: "t5z", year: 2010,
      title: { ja: "ソーシャル・ネットワーク", en: "The Social Network" },
      note: {
        ja: "ウィンクルボス兄弟は、Facebookのアイデアと知的財産が盗まれたとして実在の訴訟を起こした。「作ったのは誰か」「権利は誰のものか」の争いそのもの。",
        en: "The Winklevoss twins' real lawsuit claimed their idea and intellectual property for Facebook had been taken — a dispute over exactly who created something and who owns the rights."
      },
      evidence: "https://en.wikipedia.org/wiki/The_Social_Network"
    },
    {
      tmdb: 726759, addr: "fkrr", year: 2023,
      title: { ja: "テトリス", en: "Tetris" },
      note: {
        ja: "ゲーム『テトリス』の権利とライセンスをめぐり、ソ連側機関と実在の実業家たちが争った実話。著作物を使う権利を誰が持つかが物語の中心。",
        en: "The true story of the fight over the rights and licensing of the game Tetris, between a Soviet agency and real businessmen — who holds the right to use a work is the whole story."
      },
      evidence: "https://en.wikipedia.org/wiki/Tetris_(film)"
    }
  ]
};
