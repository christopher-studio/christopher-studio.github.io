/* film-links-data.js — CIV ⇔ FILM cross-room links (pair 09, 2026-12-26)
 * CIV node (ID anchor) -> films that depict the real person, event or
 * machine the card describes (the card's own birth / steps text names
 * several of them: Apollo 11, the Apollo guidance computer, Apollo's
 * heat shield). Only pairings verified against an evidence page
 * (Wikipedia, recorded per link) are listed. Era / mood overlap alone
 * was excluded (see pair-09.json).
 * FILM deep link: ../film/#a=<addr> where <addr> is FILM's own address
 * code for the TMDB id (signed base36, addrCodeOf in film/index.html;
 * the receiver parses it as base36, so the decimal TMDB id alone does
 * NOT land). Both ids are recorded per link. */
window.CIV_FILM_LINKS = {
  "spaceship": [
    {
      tmdb: 549559, addr: "bs1j", year: 2019,
      title: { ja: "アポロ11 完全版", en: "Apollo 11" },
      note: {
        ja: "このカードの「誕生」が完成形として挙げるアポロ11号の月面着陸（1969年）そのものを、当時の記録映像だけで構成したドキュメンタリー。",
        en: "A documentary built entirely from period footage of the Apollo 11 lunar landing of 1969 — the very event this card's Birth section names as the type's completion."
      },
      evidence: "https://en.wikipedia.org/wiki/Apollo_11_(2019_film)"
    }
  ],
  "guidance": [
    {
      tmdb: 549559, addr: "bs1j", year: 2019,
      title: { ja: "アポロ11 完全版", en: "Apollo 11" },
      note: {
        ja: "このカードが「船に頭脳が載る転換」として挙げるアポロ誘導コンピュータを積んだ飛行の記録映像。誘導と管制のやり取りがそのまま残る。",
        en: "Period footage of the flights that carried the Apollo guidance computer — the 'brain aboard the ship' turn this card describes — with the guidance and control exchanges intact."
      },
      evidence: "https://en.wikipedia.org/wiki/Apollo_11_(2019_film)"
    }
  ],
  "reentry": [
    {
      tmdb: 549559, addr: "bs1j", year: 2019,
      title: { ja: "アポロ11 完全版", en: "Apollo 11" },
      note: {
        ja: "このカードが挙げるアポロの溶融式熱シールドによる大気圏再突入と洋上回収までを、記録映像でたどる。",
        en: "Follows, in period footage, the atmospheric re-entry behind Apollo's ablative heat shield — the answer this card names — through to splashdown and recovery."
      },
      evidence: "https://en.wikipedia.org/wiki/Apollo_11_(2019_film)"
    }
  ],
  "orbit": [
    {
      tmdb: 381284, addr: "8678", year: 2016,
      title: { ja: "ドリーム", en: "Hidden Figures" },
      note: {
        ja: "NASAの実在の計算者キャサリン・ジョンソンが、ジョン・グレンの地球周回飛行（1962年）の軌道計算を担った実話。軌道に乗るための計算が物語の山場。",
        en: "The true story of NASA calculator Katherine Johnson working out the orbital trajectory for John Glenn's 1962 flight around the Earth — the calculation that puts a craft into orbit is the climax."
      },
      evidence: "https://en.wikipedia.org/wiki/Hidden_Figures"
    }
  ],
  "computer": [
    {
      tmdb: 381284, addr: "8678", year: 2016,
      title: { ja: "ドリーム", en: "Hidden Figures" },
      note: {
        ja: "「人間コンピュータ」と呼ばれた実在の女性計算者たちと、NASAに導入された電子計算機が並んで描かれる、計算機械への移行の実話。",
        en: "The true story of the women called 'human computers' working alongside the electronic computer newly installed at NASA — the handover to computing machines, as it happened."
      },
      evidence: "https://en.wikipedia.org/wiki/Hidden_Figures"
    },
    {
      tmdb: 205596, addr: "4en0", year: 2014,
      title: { ja: "イミテーション・ゲーム／エニグマと天才数学者の秘密", en: "The Imitation Game" },
      note: {
        ja: "実在のアラン・チューリングがブレッチリー・パークで解読機ボンベを作り、エニグマ解読に挑んだ実話。計算機械の原点の一つ。",
        en: "The true story of Alan Turing building the Bombe decoding machine at Bletchley Park to break Enigma — one of the starting points of the computing machine."
      },
      evidence: "https://en.wikipedia.org/wiki/The_Imitation_Game"
    },
    {
      tmdb: 321697, addr: "6w81", year: 2015,
      title: { ja: "スティーブ・ジョブズ", en: "Steve Jobs" },
      note: {
        ja: "実在のスティーブ・ジョブズがMacintosh（1984年）などパーソナルコンピュータの製品発表に臨む姿を描く。このカードの「誕生」が挙げるパソコンの時代の当事者。",
        en: "Depicts the real Steve Jobs at the launches of personal computers including the Macintosh (1984) — a principal of the personal-computer era this card's Birth section dates."
      },
      evidence: "https://en.wikipedia.org/wiki/Steve_Jobs_(film)"
    }
  ],
  "car": [
    {
      tmdb: 359724, addr: "7pkc", year: 2019,
      title: { ja: "フォードVSフェラーリ", en: "Ford v Ferrari" },
      note: {
        ja: "フォードが実在のキャロル・シェルビーとケン・マイルズと共にGT40を開発し、1966年のル・マンに挑んだ実話。自動車を「作る」側の物語。",
        en: "The true story of Ford developing the GT40 with Carroll Shelby and Ken Miles for the 1966 Le Mans — a story of actually building an automobile, not only racing one."
      },
      evidence: "https://en.wikipedia.org/wiki/Ford_v_Ferrari"
    }
  ]
};
