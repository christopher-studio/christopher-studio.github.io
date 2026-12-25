/* relations-data.js — 共通正本: 作品レベルの人物・相関データ (2026-12-24 設計)
 *
 * 設計 (本人の決定 2026-12-24 22:05「相関データから共通化」):
 * - 作品レベルの事実 (人物・相関) はこのファイルに 1 作品 1 レコードだけ置く。
 *   COMICS / ANIME はコピーを持たず、ここを参照する。
 * - works: 正本ID (slug) -> { titles{ja,en}, year (原作開始年), ids{kitsu,anilist,mal},
 *   chart{nodes[{id,nameJa,nameEn,role}], edges[{a,b,rel,relEn}], sourceUrl} }
 * - byComics: COMICS の作品 index -> 正本ID / byAnime: ANIME の作品 id -> 正本ID。
 * - 媒体固有の情報 (巻数・連載は COMICS、話数・放送・制作は ANIME) は正本に入れない。
 * - 関係は実データで裏取りできたものだけ。出典は各 chart.sourceUrl。
 * - COMICS 互換: 読み込み時に COMICS_EXTRAS があれば chart を正本から注入する
 *   (extras-data.js 側に chart のコピーは持たない = 二重持ちなし)。
 */
window.WORK_RELATIONS = {
 "version": 1,
 "works": {
  "kimetsu-no-yaiba": {
   "titles": {
    "ja": "鬼滅の刃",
    "en": "Demon Slayer: Kimetsu no Yaiba"
   },
   "year": 2016,
   "ids": {
    "kitsu": 37280
   },
   "chart": {
    "nodes": [
     {
      "id": "tanjiro",
      "nameJa": "竈門炭治郎",
      "nameEn": "Tanjiro Kamado",
      "role": "主人公"
     },
     {
      "id": "nezuko",
      "nameJa": "竈門禰豆子",
      "nameEn": "Nezuko Kamado",
      "role": "妹"
     },
     {
      "id": "zenitsu",
      "nameJa": "我妻善逸",
      "nameEn": "Zenitsu Agatsuma",
      "role": "同期隊士"
     },
     {
      "id": "inosuke",
      "nameJa": "嘴平伊之助",
      "nameEn": "Inosuke Hashibira",
      "role": "同期隊士"
     },
     {
      "id": "giyu",
      "nameJa": "冨岡義勇",
      "nameEn": "Giyu Tomioka",
      "role": "水柱"
     },
     {
      "id": "urokodaki",
      "nameJa": "鱗滝左近次",
      "nameEn": "Sakonji Urokodaki",
      "role": "育手・師匠"
     },
     {
      "id": "shinobu",
      "nameJa": "胡蝶しのぶ",
      "nameEn": "Shinobu Kocho",
      "role": "蟲柱"
     },
     {
      "id": "kanao",
      "nameJa": "栗花落カナヲ",
      "nameEn": "Kanao Tsuyuri",
      "role": "継子"
     },
     {
      "id": "rengoku",
      "nameJa": "煉獄杏寿郎",
      "nameEn": "Kyojuro Rengoku",
      "role": "炎柱"
     },
     {
      "id": "ubuyashiki",
      "nameJa": "産屋敷耀哉",
      "nameEn": "Kagaya Ubuyashiki",
      "role": "鬼殺隊当主"
     },
     {
      "id": "muzan",
      "nameJa": "鬼舞辻無惨",
      "nameEn": "Muzan Kibutsuji",
      "role": "鬼の始祖"
     },
     {
      "id": "akaza",
      "nameJa": "猗窩座",
      "nameEn": "Akaza",
      "role": "上弦の参"
     }
    ],
    "edges": [
     {
      "a": "tanjiro",
      "b": "nezuko",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "tanjiro",
      "b": "zenitsu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tanjiro",
      "b": "inosuke",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tanjiro",
      "b": "giyu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tanjiro",
      "b": "urokodaki",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "giyu",
      "b": "urokodaki",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "tanjiro",
      "b": "kanao",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shinobu",
      "b": "kanao",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "tanjiro",
      "b": "rengoku",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rengoku",
      "b": "akaza",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "tanjiro",
      "b": "muzan",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "ubuyashiki",
      "b": "giyu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ubuyashiki",
      "b": "muzan",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "akaza",
      "b": "muzan",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "zenitsu",
      "b": "nezuko",
      "rel": "恋愛",
      "relEn": "romance"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Demon_Slayer:_Kimetsu_no_Yaiba_characters"
   }
  },
  "jujutsu-kaisen": {
   "titles": {
    "ja": "呪術廻戦",
    "en": "Jujutsu Kaisen"
   },
   "year": 2018,
   "ids": {
    "kitsu": 40815
   },
   "chart": {
    "nodes": [
     {
      "id": "yuji",
      "nameJa": "虎杖悠仁",
      "nameEn": "Yuji Itadori",
      "role": "主人公"
     },
     {
      "id": "megumi",
      "nameJa": "伏黒恵",
      "nameEn": "Megumi Fushiguro",
      "role": "同級生"
     },
     {
      "id": "nobara",
      "nameJa": "釘崎野薔薇",
      "nameEn": "Nobara Kugisaki",
      "role": "同級生"
     },
     {
      "id": "gojo",
      "nameJa": "五条悟",
      "nameEn": "Satoru Gojo",
      "role": "担任教師"
     },
     {
      "id": "sukuna",
      "nameJa": "両面宿儺",
      "nameEn": "Ryomen Sukuna",
      "role": "呪いの王"
     },
     {
      "id": "yuta",
      "nameJa": "乙骨憂太",
      "nameEn": "Yuta Okkotsu",
      "role": "先輩"
     },
     {
      "id": "maki",
      "nameJa": "禪院真希",
      "nameEn": "Maki Zenin",
      "role": "先輩"
     },
     {
      "id": "mai",
      "nameJa": "禪院真依",
      "nameEn": "Mai Zenin",
      "role": "真希の双子の妹"
     },
     {
      "id": "toji",
      "nameJa": "伏黒甚爾",
      "nameEn": "Toji Fushiguro",
      "role": "恵の父"
     },
     {
      "id": "geto",
      "nameJa": "夏油傑",
      "nameEn": "Suguru Geto",
      "role": "呪詛師"
     },
     {
      "id": "nanami",
      "nameJa": "七海建人",
      "nameEn": "Kento Nanami",
      "role": "呪術師"
     },
     {
      "id": "todo",
      "nameJa": "東堂葵",
      "nameEn": "Aoi Todo",
      "role": "京都校生徒"
     },
     {
      "id": "mahito",
      "nameJa": "真人",
      "nameEn": "Mahito",
      "role": "呪霊"
     }
    ],
    "edges": [
     {
      "a": "yuji",
      "b": "megumi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "yuji",
      "b": "nobara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "yuji",
      "b": "gojo",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "yuji",
      "b": "sukuna",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "yuji",
      "b": "nanami",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "yuji",
      "b": "todo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "yuji",
      "b": "mahito",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "megumi",
      "b": "nobara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "megumi",
      "b": "toji",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "megumi",
      "b": "gojo",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "gojo",
      "b": "geto",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "gojo",
      "b": "yuta",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "maki",
      "b": "mai",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "maki",
      "b": "yuta",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sukuna",
      "b": "mahito",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "geto",
      "b": "mahito",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Jujutsu_Kaisen_characters"
   }
  },
  "shingeki-no-kyojin": {
   "titles": {
    "ja": "進撃の巨人",
    "en": "Attack on Titan"
   },
   "year": 2009,
   "ids": {
    "kitsu": 14916
   },
   "chart": {
    "nodes": [
     {
      "id": "eren",
      "nameJa": "エレン・イェーガー",
      "nameEn": "Eren Yeager",
      "role": "主人公"
     },
     {
      "id": "mikasa",
      "nameJa": "ミカサ・アッカーマン",
      "nameEn": "Mikasa Ackerman",
      "role": "幼なじみ"
     },
     {
      "id": "armin",
      "nameJa": "アルミン・アルレルト",
      "nameEn": "Armin Arlert",
      "role": "幼なじみ"
     },
     {
      "id": "levi",
      "nameJa": "リヴァイ・アッカーマン",
      "nameEn": "Levi Ackerman",
      "role": "調査兵団兵士長"
     },
     {
      "id": "erwin",
      "nameJa": "エルヴィン・スミス",
      "nameEn": "Erwin Smith",
      "role": "調査兵団団長"
     },
     {
      "id": "hange",
      "nameJa": "ハンジ・ゾエ",
      "nameEn": "Hange Zoë",
      "role": "調査兵団分隊長"
     },
     {
      "id": "jean",
      "nameJa": "ジャン・キルシュタイン",
      "nameEn": "Jean Kirstein",
      "role": "同期"
     },
     {
      "id": "reiner",
      "nameJa": "ライナー・ブラウン",
      "nameEn": "Reiner Braun",
      "role": "マーレの戦士"
     },
     {
      "id": "bertholdt",
      "nameJa": "ベルトルト・フーバー",
      "nameEn": "Bertholdt Hoover",
      "role": "マーレの戦士"
     },
     {
      "id": "annie",
      "nameJa": "アニ・レオンハート",
      "nameEn": "Annie Leonhart",
      "role": "マーレの戦士"
     },
     {
      "id": "zeke",
      "nameJa": "ジーク・イェーガー",
      "nameEn": "Zeke Yeager",
      "role": "異母兄・マーレの戦士"
     },
     {
      "id": "grisha",
      "nameJa": "グリシャ・イェーガー",
      "nameEn": "Grisha Yeager",
      "role": "父"
     },
     {
      "id": "historia",
      "nameJa": "ヒストリア・レイス",
      "nameEn": "Historia Reiss",
      "role": "王族"
     }
    ],
    "edges": [
     {
      "a": "eren",
      "b": "mikasa",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "eren",
      "b": "armin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "eren",
      "b": "grisha",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "eren",
      "b": "zeke",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "eren",
      "b": "jean",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "eren",
      "b": "reiner",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "mikasa",
      "b": "levi",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "levi",
      "b": "erwin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "erwin",
      "b": "hange",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "levi",
      "b": "hange",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "reiner",
      "b": "bertholdt",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "reiner",
      "b": "annie",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "bertholdt",
      "b": "annie",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "reiner",
      "b": "zeke",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "armin",
      "b": "bertholdt",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "historia",
      "b": "eren",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://ja.wikipedia.org/wiki/%E9%80%B2%E6%92%83%E3%81%AE%E5%B7%A8%E4%BA%BA%E3%81%AE%E7%99%BB%E5%A0%B4%E4%BA%BA%E7%89%A9"
   }
  },
  "boku-no-hero-academia": {
   "titles": {
    "ja": "僕のヒーローアカデミア",
    "en": "My Hero Academia"
   },
   "year": 2014,
   "ids": {
    "kitsu": 26004
   },
   "chart": {
    "nodes": [
     {
      "id": "midoriya",
      "nameJa": "緑谷出久",
      "nameEn": "Izuku Midoriya",
      "role": "主人公"
     },
     {
      "id": "bakugo",
      "nameJa": "爆豪勝己",
      "nameEn": "Katsuki Bakugo",
      "role": "ライバル"
     },
     {
      "id": "uraraka",
      "nameJa": "麗日お茶子",
      "nameEn": "Ochaco Uraraka",
      "role": "クラスメイト"
     },
     {
      "id": "iida",
      "nameJa": "飯田天哉",
      "nameEn": "Tenya Iida",
      "role": "クラスメイト"
     },
     {
      "id": "todoroki",
      "nameJa": "轟焦凍",
      "nameEn": "Shoto Todoroki",
      "role": "クラスメイト"
     },
     {
      "id": "allmight",
      "nameJa": "オールマイト",
      "nameEn": "All Might",
      "role": "師匠"
     },
     {
      "id": "aizawa",
      "nameJa": "相澤消太",
      "nameEn": "Shota Aizawa",
      "role": "担任教師"
     },
     {
      "id": "endeavor",
      "nameJa": "エンデヴァー",
      "nameEn": "Endeavor",
      "role": "プロヒーロー"
     },
     {
      "id": "shigaraki",
      "nameJa": "死柄木弔",
      "nameEn": "Tomura Shigaraki",
      "role": "敵幹部"
     },
     {
      "id": "allforone",
      "nameJa": "オール・フォー・ワン",
      "nameEn": "All For One",
      "role": "最大の敵"
     },
     {
      "id": "dabi",
      "nameJa": "荼毘",
      "nameEn": "Dabi",
      "role": "敵"
     },
     {
      "id": "kirishima",
      "nameJa": "切島鋭児郎",
      "nameEn": "Eijiro Kirishima",
      "role": "クラスメイト"
     }
    ],
    "edges": [
     {
      "a": "midoriya",
      "b": "bakugo",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "midoriya",
      "b": "allmight",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "midoriya",
      "b": "uraraka",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "midoriya",
      "b": "iida",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "midoriya",
      "b": "todoroki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "midoriya",
      "b": "aizawa",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "midoriya",
      "b": "shigaraki",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "bakugo",
      "b": "kirishima",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "bakugo",
      "b": "todoroki",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "todoroki",
      "b": "endeavor",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "todoroki",
      "b": "dabi",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "endeavor",
      "b": "allmight",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "shigaraki",
      "b": "allforone",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "allmight",
      "b": "allforone",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "shigaraki",
      "b": "dabi",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_My_Hero_Academia_characters"
   }
  },
  "hunter-x-hunter": {
   "titles": {
    "ja": "HUNTER×HUNTER",
    "en": "Hunter x Hunter"
   },
   "year": 1998,
   "ids": {
    "kitsu": 68
   },
   "chart": {
    "nodes": [
     {
      "id": "gon",
      "nameJa": "ゴン＝フリークス",
      "nameEn": "Gon Freecss",
      "role": "主人公"
     },
     {
      "id": "killua",
      "nameJa": "キルア＝ゾルディック",
      "nameEn": "Killua Zoldyck",
      "role": "親友"
     },
     {
      "id": "kurapika",
      "nameJa": "クラピカ",
      "nameEn": "Kurapika",
      "role": "仲間"
     },
     {
      "id": "leorio",
      "nameJa": "レオリオ＝パラディナイト",
      "nameEn": "Leorio Paradinight",
      "role": "仲間"
     },
     {
      "id": "ging",
      "nameJa": "ジン＝フリークス",
      "nameEn": "Ging Freecss",
      "role": "父"
     },
     {
      "id": "kite",
      "nameJa": "カイト",
      "nameEn": "Kite",
      "role": "師匠"
     },
     {
      "id": "hisoka",
      "nameJa": "ヒソカ＝モロウ",
      "nameEn": "Hisoka Morow",
      "role": "敵"
     },
     {
      "id": "illumi",
      "nameJa": "イルミ＝ゾルディック",
      "nameEn": "Illumi Zoldyck",
      "role": "キルアの兄"
     },
     {
      "id": "alluka",
      "nameJa": "アルカ＝ゾルディック",
      "nameEn": "Alluka Zoldyck",
      "role": "キルアの妹"
     },
     {
      "id": "chrollo",
      "nameJa": "クロロ＝ルシルフル",
      "nameEn": "Chrollo Lucilfer",
      "role": "幻影旅団団長"
     },
     {
      "id": "netero",
      "nameJa": "アイザック＝ネテロ",
      "nameEn": "Isaac Netero",
      "role": "ハンター協会会長"
     },
     {
      "id": "meruem",
      "nameJa": "メルエム",
      "nameEn": "Meruem",
      "role": "キメラアントの王"
     },
     {
      "id": "bisky",
      "nameJa": "ビスケット＝クルーガー",
      "nameEn": "Biscuit Krueger",
      "role": "師匠"
     }
    ],
    "edges": [
     {
      "a": "gon",
      "b": "killua",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "gon",
      "b": "kurapika",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "gon",
      "b": "leorio",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "gon",
      "b": "ging",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "gon",
      "b": "kite",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "gon",
      "b": "hisoka",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "gon",
      "b": "bisky",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "killua",
      "b": "illumi",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "killua",
      "b": "alluka",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "killua",
      "b": "bisky",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "kurapika",
      "b": "chrollo",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "kurapika",
      "b": "leorio",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "netero",
      "b": "meruem",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "hisoka",
      "b": "chrollo",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "kite",
      "b": "ging",
      "rel": "師弟",
      "relEn": "mentor"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Hunter_%C3%97_Hunter_characters"
   }
  },
  "haikyu": {
   "titles": {
    "ja": "ハイキュー!!",
    "en": "Haikyu!!"
   },
   "year": 2012,
   "ids": {
    "kitsu": 12619
   },
   "chart": {
    "nodes": [
     {
      "id": "hinata",
      "nameJa": "日向翔陽",
      "nameEn": "Shoyo Hinata",
      "role": "主人公"
     },
     {
      "id": "kageyama",
      "nameJa": "影山飛雄",
      "nameEn": "Tobio Kageyama",
      "role": "セッター"
     },
     {
      "id": "daichi",
      "nameJa": "澤村大地",
      "nameEn": "Daichi Sawamura",
      "role": "主将"
     },
     {
      "id": "sugawara",
      "nameJa": "菅原孝支",
      "nameEn": "Koshi Sugawara",
      "role": "副主将"
     },
     {
      "id": "asahi",
      "nameJa": "東峰旭",
      "nameEn": "Asahi Azumane",
      "role": "エース"
     },
     {
      "id": "nishinoya",
      "nameJa": "西谷夕",
      "nameEn": "Yu Nishinoya",
      "role": "リベロ"
     },
     {
      "id": "tanaka",
      "nameJa": "田中龍之介",
      "nameEn": "Ryunosuke Tanaka",
      "role": "ウイングスパイカー"
     },
     {
      "id": "tsukishima",
      "nameJa": "月島蛍",
      "nameEn": "Kei Tsukishima",
      "role": "ミドルブロッカー"
     },
     {
      "id": "yamaguchi",
      "nameJa": "山口忠",
      "nameEn": "Tadashi Yamaguchi",
      "role": "ピンチサーバー"
     },
     {
      "id": "ukai",
      "nameJa": "烏養繋心",
      "nameEn": "Keishin Ukai",
      "role": "監督"
     },
     {
      "id": "oikawa",
      "nameJa": "及川徹",
      "nameEn": "Toru Oikawa",
      "role": "青葉城西主将"
     },
     {
      "id": "kenma",
      "nameJa": "孤爪研磨",
      "nameEn": "Kenma Kozume",
      "role": "音駒セッター"
     },
     {
      "id": "kuroo",
      "nameJa": "黒尾鉄朗",
      "nameEn": "Tetsuro Kuroo",
      "role": "音駒主将"
     }
    ],
    "edges": [
     {
      "a": "hinata",
      "b": "kageyama",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "hinata",
      "b": "daichi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hinata",
      "b": "sugawara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hinata",
      "b": "asahi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hinata",
      "b": "nishinoya",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hinata",
      "b": "tanaka",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hinata",
      "b": "tsukishima",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hinata",
      "b": "ukai",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "hinata",
      "b": "kenma",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "hinata",
      "b": "oikawa",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "kageyama",
      "b": "sugawara",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "kageyama",
      "b": "oikawa",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "tsukishima",
      "b": "yamaguchi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kenma",
      "b": "kuroo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "daichi",
      "b": "sugawara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "daichi",
      "b": "ukai",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Haikyu!!_characters"
   }
  },
  "berserk": {
   "titles": {
    "ja": "ベルセルク",
    "en": "Berserk"
   },
   "year": 1989,
   "ids": {
    "kitsu": 8
   },
   "chart": {
    "nodes": [
     {
      "id": "guts",
      "nameJa": "ガッツ",
      "nameEn": "Guts",
      "role": "主人公"
     },
     {
      "id": "griffith",
      "nameJa": "グリフィス",
      "nameEn": "Griffith",
      "role": "鷹の団団長"
     },
     {
      "id": "casca",
      "nameJa": "キャスカ",
      "nameEn": "Casca",
      "role": "鷹の団幹部"
     },
     {
      "id": "puck",
      "nameJa": "パック",
      "nameEn": "Puck",
      "role": "妖精"
     },
     {
      "id": "judeau",
      "nameJa": "ジュドー",
      "nameEn": "Judeau",
      "role": "鷹の団団員"
     },
     {
      "id": "pippin",
      "nameJa": "ピピン",
      "nameEn": "Pippin",
      "role": "鷹の団団員"
     },
     {
      "id": "rickert",
      "nameJa": "リッケルト",
      "nameEn": "Rickert",
      "role": "鷹の団団員"
     },
     {
      "id": "corkus",
      "nameJa": "コルカス",
      "nameEn": "Corkus",
      "role": "鷹の団団員"
     },
     {
      "id": "farnese",
      "nameJa": "ファルネーゼ",
      "nameEn": "Farnese",
      "role": "旅の仲間"
     },
     {
      "id": "serpico",
      "nameJa": "セルピコ",
      "nameEn": "Serpico",
      "role": "ファルネーゼの従者"
     },
     {
      "id": "schierke",
      "nameJa": "シールケ",
      "nameEn": "Schierke",
      "role": "魔女"
     },
     {
      "id": "flora",
      "nameJa": "フローラ",
      "nameEn": "Flora",
      "role": "シールケの師匠"
     },
     {
      "id": "zodd",
      "nameJa": "ゾッド",
      "nameEn": "Nosferatu Zodd",
      "role": "使徒"
     },
     {
      "id": "skullknight",
      "nameJa": "髑髏の騎士",
      "nameEn": "Skull Knight",
      "role": "謎の騎士"
     }
    ],
    "edges": [
     {
      "a": "guts",
      "b": "griffith",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "guts",
      "b": "casca",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "guts",
      "b": "puck",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "griffith",
      "b": "casca",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "griffith",
      "b": "judeau",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "griffith",
      "b": "pippin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "griffith",
      "b": "rickert",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "griffith",
      "b": "corkus",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "guts",
      "b": "judeau",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "guts",
      "b": "farnese",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "guts",
      "b": "serpico",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "farnese",
      "b": "serpico",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "guts",
      "b": "schierke",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "schierke",
      "b": "flora",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "guts",
      "b": "zodd",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "guts",
      "b": "skullknight",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "griffith",
      "b": "zodd",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Berserk_characters"
   }
  },
  "nanatsu-no-taizai": {
   "titles": {
    "ja": "七つの大罪",
    "en": "The Seven Deadly Sins"
   },
   "year": 2012,
   "ids": {
    "kitsu": 24208
   },
   "chart": {
    "nodes": [
     {
      "id": "meliodas",
      "nameJa": "メリオダス",
      "nameEn": "Meliodas",
      "role": "団長"
     },
     {
      "id": "elizabeth",
      "nameJa": "エリザベス・リオネス",
      "nameEn": "Elizabeth Liones",
      "role": "王女"
     },
     {
      "id": "ban",
      "nameJa": "バン",
      "nameEn": "Ban",
      "role": "大罪メンバー"
     },
     {
      "id": "king",
      "nameJa": "キング",
      "nameEn": "King",
      "role": "大罪メンバー"
     },
     {
      "id": "diane",
      "nameJa": "ディアンヌ",
      "nameEn": "Diane",
      "role": "大罪メンバー"
     },
     {
      "id": "gowther",
      "nameJa": "ゴウセル",
      "nameEn": "Gowther",
      "role": "大罪メンバー"
     },
     {
      "id": "merlin",
      "nameJa": "マーリン",
      "nameEn": "Merlin",
      "role": "大罪メンバー"
     },
     {
      "id": "escanor",
      "nameJa": "エスカノール",
      "nameEn": "Escanor",
      "role": "大罪メンバー"
     },
     {
      "id": "hawk",
      "nameJa": "ホーク",
      "nameEn": "Hawk",
      "role": "仲間"
     },
     {
      "id": "elaine",
      "nameJa": "エレイン",
      "nameEn": "Elaine",
      "role": "妖精"
     },
     {
      "id": "zeldris",
      "nameJa": "ゼルドリス",
      "nameEn": "Zeldris",
      "role": "弟・十戒"
     },
     {
      "id": "demonking",
      "nameJa": "魔神王",
      "nameEn": "Demon King",
      "role": "父"
     }
    ],
    "edges": [
     {
      "a": "meliodas",
      "b": "elizabeth",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "meliodas",
      "b": "ban",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "meliodas",
      "b": "king",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "meliodas",
      "b": "diane",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "meliodas",
      "b": "gowther",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "meliodas",
      "b": "merlin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "meliodas",
      "b": "escanor",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "meliodas",
      "b": "hawk",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "meliodas",
      "b": "zeldris",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "meliodas",
      "b": "demonking",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "zeldris",
      "b": "demonking",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "ban",
      "b": "elaine",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "king",
      "b": "diane",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "king",
      "b": "elaine",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "merlin",
      "b": "escanor",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_The_Seven_Deadly_Sins_characters"
   }
  },
  "tokyo-ghoul": {
   "titles": {
    "ja": "東京喰種トーキョーグール",
    "en": "Tokyo Ghoul"
   },
   "year": 2011,
   "ids": {
    "kitsu": 7176
   },
   "chart": {
    "nodes": [
     {
      "id": "kaneki",
      "nameJa": "金木研",
      "nameEn": "Ken Kaneki",
      "role": "主人公"
     },
     {
      "id": "touka",
      "nameJa": "霧嶋董香",
      "nameEn": "Touka Kirishima",
      "role": "ヒロイン"
     },
     {
      "id": "hide",
      "nameJa": "永近英良",
      "nameEn": "Hideyoshi Nagachika",
      "role": "親友"
     },
     {
      "id": "rize",
      "nameJa": "神代利世",
      "nameEn": "Rize Kamishiro",
      "role": "喰種"
     },
     {
      "id": "yoshimura",
      "nameJa": "芳村",
      "nameEn": "Yoshimura",
      "role": "あんていく店長"
     },
     {
      "id": "ayato",
      "nameJa": "霧嶋絢都",
      "nameEn": "Ayato Kirishima",
      "role": "董香の弟"
     },
     {
      "id": "hinami",
      "nameJa": "笛口雛実",
      "nameEn": "Hinami Fueguchi",
      "role": "喰種の少女"
     },
     {
      "id": "amon",
      "nameJa": "亜門鋼太朗",
      "nameEn": "Kotaro Amon",
      "role": "CCG捜査官"
     },
     {
      "id": "mado",
      "nameJa": "真戸呉緒",
      "nameEn": "Kureo Mado",
      "role": "CCG捜査官"
     },
     {
      "id": "akira",
      "nameJa": "真戸暁",
      "nameEn": "Akira Mado",
      "role": "CCG捜査官"
     },
     {
      "id": "arima",
      "nameJa": "有馬貴将",
      "nameEn": "Kishou Arima",
      "role": "CCG特等捜査官"
     },
     {
      "id": "eto",
      "nameJa": "エト",
      "nameEn": "Eto Yoshimura",
      "role": "アオギリの樹幹部"
     },
     {
      "id": "tsukiyama",
      "nameJa": "月山習",
      "nameEn": "Shuu Tsukiyama",
      "role": "喰種"
     }
    ],
    "edges": [
     {
      "a": "kaneki",
      "b": "touka",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "kaneki",
      "b": "hide",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kaneki",
      "b": "rize",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "kaneki",
      "b": "yoshimura",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "kaneki",
      "b": "amon",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "kaneki",
      "b": "arima",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "kaneki",
      "b": "tsukiyama",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "touka",
      "b": "ayato",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "touka",
      "b": "yoshimura",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "touka",
      "b": "hinami",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "yoshimura",
      "b": "eto",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "eto",
      "b": "ayato",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "mado",
      "b": "akira",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "amon",
      "b": "akira",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "amon",
      "b": "mado",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "kaneki",
      "b": "hinami",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Tokyo_Ghoul_characters"
   }
  },
  "one-punch-man": {
   "titles": {
    "ja": "ワンパンマン",
    "en": "One-Punch Man"
   },
   "year": 2012,
   "ids": {
    "kitsu": 24147
   },
   "chart": {
    "nodes": [
     {
      "id": "saitama",
      "nameJa": "サイタマ",
      "nameEn": "Saitama",
      "role": "主人公"
     },
     {
      "id": "genos",
      "nameJa": "ジェノス",
      "nameEn": "Genos",
      "role": "弟子"
     },
     {
      "id": "king",
      "nameJa": "キング",
      "nameEn": "King",
      "role": "S級ヒーロー"
     },
     {
      "id": "tatsumaki",
      "nameJa": "タツマキ",
      "nameEn": "Tatsumaki",
      "role": "S級ヒーロー"
     },
     {
      "id": "fubuki",
      "nameJa": "フブキ",
      "nameEn": "Fubuki",
      "role": "B級ヒーロー"
     },
     {
      "id": "bang",
      "nameJa": "バング",
      "nameEn": "Bang",
      "role": "S級ヒーロー"
     },
     {
      "id": "garou",
      "nameJa": "ガロウ",
      "nameEn": "Garou",
      "role": "ヒーロー狩り"
     },
     {
      "id": "mumen",
      "nameJa": "無免ライダー",
      "nameEn": "Mumen Rider",
      "role": "C級ヒーロー"
     },
     {
      "id": "sonic",
      "nameJa": "音速のソニック",
      "nameEn": "Speed-o'-Sound Sonic",
      "role": "忍者"
     },
     {
      "id": "boros",
      "nameJa": "ボロス",
      "nameEn": "Boros",
      "role": "宇宙海賊首領"
     },
     {
      "id": "atomic",
      "nameJa": "アトミック侍",
      "nameEn": "Atomic Samurai",
      "role": "S級ヒーロー"
     },
     {
      "id": "metalbat",
      "nameJa": "金属バット",
      "nameEn": "Metal Bat",
      "role": "S級ヒーロー"
     }
    ],
    "edges": [
     {
      "a": "saitama",
      "b": "genos",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "saitama",
      "b": "king",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "saitama",
      "b": "fubuki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "saitama",
      "b": "mumen",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "saitama",
      "b": "sonic",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "saitama",
      "b": "boros",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "saitama",
      "b": "garou",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "genos",
      "b": "tatsumaki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tatsumaki",
      "b": "fubuki",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "bang",
      "b": "garou",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "bang",
      "b": "atomic",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "bang",
      "b": "metalbat",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "genos",
      "b": "bang",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_One-Punch_Man_characters"
   }
  },
  "death-note": {
   "titles": {
    "ja": "DEATH NOTE",
    "en": "Death Note"
   },
   "year": 2003,
   "ids": {
    "kitsu": 57
   },
   "chart": {
    "nodes": [
     {
      "id": "light",
      "nameJa": "夜神月",
      "nameEn": "Light Yagami",
      "role": "主人公・キラ"
     },
     {
      "id": "l",
      "nameJa": "L",
      "nameEn": "L Lawliet",
      "role": "探偵"
     },
     {
      "id": "ryuk",
      "nameJa": "リューク",
      "nameEn": "Ryuk",
      "role": "死神"
     },
     {
      "id": "misa",
      "nameJa": "弥海砂",
      "nameEn": "Misa Amane",
      "role": "第二のキラ"
     },
     {
      "id": "rem",
      "nameJa": "レム",
      "nameEn": "Rem",
      "role": "死神"
     },
     {
      "id": "near",
      "nameJa": "ニア",
      "nameEn": "Near",
      "role": "Lの後継者"
     },
     {
      "id": "mello",
      "nameJa": "メロ",
      "nameEn": "Mello",
      "role": "Lの後継者候補"
     },
     {
      "id": "soichiro",
      "nameJa": "夜神総一郎",
      "nameEn": "Soichiro Yagami",
      "role": "父・捜査本部長"
     },
     {
      "id": "matsuda",
      "nameJa": "松田桃太",
      "nameEn": "Touta Matsuda",
      "role": "捜査員"
     },
     {
      "id": "mikami",
      "nameJa": "魅上照",
      "nameEn": "Teru Mikami",
      "role": "キラ信奉者"
     },
     {
      "id": "takada",
      "nameJa": "高田清美",
      "nameEn": "Kiyomi Takada",
      "role": "キラの代弁者"
     },
     {
      "id": "watari",
      "nameJa": "ワタリ",
      "nameEn": "Watari",
      "role": "Lの世話人"
     }
    ],
    "edges": [
     {
      "a": "light",
      "b": "l",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "light",
      "b": "ryuk",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "light",
      "b": "misa",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "light",
      "b": "soichiro",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "light",
      "b": "near",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "light",
      "b": "mikami",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "light",
      "b": "takada",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "misa",
      "b": "rem",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "l",
      "b": "watari",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "l",
      "b": "near",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "l",
      "b": "mello",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "near",
      "b": "mello",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "soichiro",
      "b": "matsuda",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "l",
      "b": "soichiro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "mikami",
      "b": "takada",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Death_Note_characters"
   }
  },
  "ansatsu-kyoshitsu": {
   "titles": {
    "ja": "暗殺教室",
    "en": "Assassination Classroom"
   },
   "year": 2012,
   "ids": {
    "kitsu": 19682
   },
   "chart": {
    "nodes": [
     {
      "id": "koro",
      "nameJa": "殺せんせー",
      "nameEn": "Koro-sensei",
      "role": "担任・暗殺対象"
     },
     {
      "id": "nagisa",
      "nameJa": "潮田渚",
      "nameEn": "Nagisa Shiota",
      "role": "主人公・生徒"
     },
     {
      "id": "karma",
      "nameJa": "赤羽業",
      "nameEn": "Karma Akabane",
      "role": "生徒"
     },
     {
      "id": "kayano",
      "nameJa": "茅野カエデ",
      "nameEn": "Kaede Kayano",
      "role": "生徒"
     },
     {
      "id": "karasuma",
      "nameJa": "烏間惟臣",
      "nameEn": "Tadaomi Karasuma",
      "role": "副担任"
     },
     {
      "id": "irina",
      "nameJa": "イリーナ・イェラビッチ",
      "nameEn": "Irina Jelavić",
      "role": "英語教師"
     },
     {
      "id": "gakushu",
      "nameJa": "浅野学秀",
      "nameEn": "Gakushu Asano",
      "role": "A組生徒"
     },
     {
      "id": "gakuho",
      "nameJa": "浅野學峯",
      "nameEn": "Gakuho Asano",
      "role": "理事長"
     },
     {
      "id": "itona",
      "nameJa": "堀部糸成",
      "nameEn": "Itona Horibe",
      "role": "転入生"
     },
     {
      "id": "shiro",
      "nameJa": "シロ",
      "nameEn": "Shiro",
      "role": "研究者"
     },
     {
      "id": "yanagisawa",
      "nameJa": "柳澤小太郎",
      "nameEn": "Kotaro Yanagisawa",
      "role": "研究者"
     },
     {
      "id": "aguri",
      "nameJa": "雪村あぐり",
      "nameEn": "Aguri Yukimura",
      "role": "元担任"
     }
    ],
    "edges": [
     {
      "a": "koro",
      "b": "nagisa",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "koro",
      "b": "karma",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "koro",
      "b": "kayano",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "koro",
      "b": "karasuma",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "koro",
      "b": "irina",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "koro",
      "b": "aguri",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "koro",
      "b": "yanagisawa",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "nagisa",
      "b": "karma",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "nagisa",
      "b": "kayano",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "karasuma",
      "b": "irina",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "gakushu",
      "b": "gakuho",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "gakushu",
      "b": "nagisa",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "itona",
      "b": "shiro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "itona",
      "b": "koro",
      "rel": "師弟",
      "relEn": "mentor"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Assassination_Classroom_characters"
   }
  },
  "one-piece": {
   "titles": {
    "ja": "ONE PIECE",
    "en": "One Piece"
   },
   "year": 1997,
   "ids": {
    "kitsu": 38
   },
   "chart": {
    "nodes": [
     {
      "id": "luffy",
      "nameJa": "モンキー・D・ルフィ",
      "nameEn": "Monkey D. Luffy",
      "role": "主人公・船長"
     },
     {
      "id": "zoro",
      "nameJa": "ロロノア・ゾロ",
      "nameEn": "Roronoa Zoro",
      "role": "剣士"
     },
     {
      "id": "nami",
      "nameJa": "ナミ",
      "nameEn": "Nami",
      "role": "航海士"
     },
     {
      "id": "usopp",
      "nameJa": "ウソップ",
      "nameEn": "Usopp",
      "role": "狙撃手"
     },
     {
      "id": "sanji",
      "nameJa": "サンジ",
      "nameEn": "Sanji",
      "role": "コック"
     },
     {
      "id": "chopper",
      "nameJa": "トニートニー・チョッパー",
      "nameEn": "Tony Tony Chopper",
      "role": "船医"
     },
     {
      "id": "robin",
      "nameJa": "ニコ・ロビン",
      "nameEn": "Nico Robin",
      "role": "考古学者"
     },
     {
      "id": "franky",
      "nameJa": "フランキー",
      "nameEn": "Franky",
      "role": "船大工"
     },
     {
      "id": "brook",
      "nameJa": "ブルック",
      "nameEn": "Brook",
      "role": "音楽家"
     },
     {
      "id": "jinbe",
      "nameJa": "ジンベエ",
      "nameEn": "Jimbei",
      "role": "操舵手"
     },
     {
      "id": "ace",
      "nameJa": "ポートガス・D・エース",
      "nameEn": "Portgas D. Ace",
      "role": "義兄"
     },
     {
      "id": "shanks",
      "nameJa": "シャンクス",
      "nameEn": "Shanks",
      "role": "四皇・恩人"
     },
     {
      "id": "garp",
      "nameJa": "モンキー・D・ガープ",
      "nameEn": "Monkey D. Garp",
      "role": "祖父・海軍中将"
     },
     {
      "id": "dragon",
      "nameJa": "モンキー・D・ドラゴン",
      "nameEn": "Monkey D. Dragon",
      "role": "父・革命軍総司令官"
     }
    ],
    "edges": [
     {
      "a": "luffy",
      "b": "zoro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "nami",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "usopp",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "sanji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "chopper",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "robin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "franky",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "brook",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "jinbe",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luffy",
      "b": "ace",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "luffy",
      "b": "shanks",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "luffy",
      "b": "garp",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "luffy",
      "b": "dragon",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "garp",
      "b": "dragon",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "zoro",
      "b": "sanji",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "ace",
      "b": "garp",
      "rel": "家族",
      "relEn": "family"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_One_Piece_characters"
   }
  },
  "koe-no-katachi": {
   "titles": {
    "ja": "聲の形",
    "en": "A Silent Voice"
   },
   "year": 2013,
   "ids": {
    "kitsu": 16554
   },
   "chart": {
    "nodes": [
     {
      "id": "shoya",
      "nameJa": "石田将也",
      "nameEn": "Shoya Ishida",
      "role": "主人公"
     },
     {
      "id": "shoko",
      "nameJa": "西宮硝子",
      "nameEn": "Shoko Nishimiya",
      "role": "ヒロイン"
     },
     {
      "id": "yuzuru",
      "nameJa": "西宮結絃",
      "nameEn": "Yuzuru Nishimiya",
      "role": "硝子の妹"
     },
     {
      "id": "yaeko",
      "nameJa": "西宮八重子",
      "nameEn": "Yaeko Nishimiya",
      "role": "硝子の母"
     },
     {
      "id": "miyako",
      "nameJa": "石田美也子",
      "nameEn": "Miyako Ishida",
      "role": "将也の母"
     },
     {
      "id": "nagatsuka",
      "nameJa": "永束友宏",
      "nameEn": "Tomohiro Nagatsuka",
      "role": "友人"
     },
     {
      "id": "ueno",
      "nameJa": "植野直花",
      "nameEn": "Naoka Ueno",
      "role": "元同級生"
     },
     {
      "id": "sahara",
      "nameJa": "佐原みよこ",
      "nameEn": "Miyoko Sahara",
      "role": "元同級生"
     },
     {
      "id": "kawai",
      "nameJa": "川井みき",
      "nameEn": "Miki Kawai",
      "role": "元同級生"
     },
     {
      "id": "mashiba",
      "nameJa": "真柴智",
      "nameEn": "Satoshi Mashiba",
      "role": "同級生"
     },
     {
      "id": "shimada",
      "nameJa": "島田一旗",
      "nameEn": "Kazuki Shimada",
      "role": "元友人"
     }
    ],
    "edges": [
     {
      "a": "shoya",
      "b": "shoko",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shoko",
      "b": "yuzuru",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "shoko",
      "b": "yaeko",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "yuzuru",
      "b": "yaeko",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "shoya",
      "b": "miyako",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "shoya",
      "b": "nagatsuka",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shoya",
      "b": "ueno",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shoya",
      "b": "sahara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shoko",
      "b": "sahara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shoko",
      "b": "ueno",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "shoya",
      "b": "kawai",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shoya",
      "b": "mashiba",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shoya",
      "b": "shimada",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "ueno",
      "b": "shimada",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/A_Silent_Voice_(manga)"
   }
  },
  "superman": {
   "titles": {
    "ja": "Superman",
    "en": "Superman"
   },
   "year": 1938,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "superman",
      "nameJa": "スーパーマン",
      "nameEn": "Superman",
      "role": "主人公"
     },
     {
      "id": "lois",
      "nameJa": "ロイス・レイン",
      "nameEn": "Lois Lane",
      "role": "恋人・記者"
     },
     {
      "id": "jimmy",
      "nameJa": "ジミー・オルセン",
      "nameEn": "Jimmy Olsen",
      "role": "写真記者"
     },
     {
      "id": "perry",
      "nameJa": "ペリー・ホワイト",
      "nameEn": "Perry White",
      "role": "編集長"
     },
     {
      "id": "jonathan",
      "nameJa": "ジョナサン・ケント",
      "nameEn": "Jonathan Kent",
      "role": "養父"
     },
     {
      "id": "martha",
      "nameJa": "マーサ・ケント",
      "nameEn": "Martha Kent",
      "role": "養母"
     },
     {
      "id": "kara",
      "nameJa": "スーパーガール",
      "nameEn": "Supergirl",
      "role": "従妹"
     },
     {
      "id": "lana",
      "nameJa": "ラナ・ラング",
      "nameEn": "Lana Lang",
      "role": "幼なじみ"
     },
     {
      "id": "luthor",
      "nameJa": "レックス・ルーサー",
      "nameEn": "Lex Luthor",
      "role": "宿敵"
     },
     {
      "id": "zod",
      "nameJa": "ゾッド将軍",
      "nameEn": "General Zod",
      "role": "敵将"
     },
     {
      "id": "batman",
      "nameJa": "バットマン",
      "nameEn": "Batman",
      "role": "盟友"
     }
    ],
    "edges": [
     {
      "a": "superman",
      "b": "lois",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "superman",
      "b": "jimmy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "superman",
      "b": "perry",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "lois",
      "b": "jimmy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "lois",
      "b": "perry",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "superman",
      "b": "jonathan",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "superman",
      "b": "martha",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "jonathan",
      "b": "martha",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "superman",
      "b": "kara",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "superman",
      "b": "lana",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "superman",
      "b": "luthor",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "superman",
      "b": "zod",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "superman",
      "b": "batman",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Superman_supporting_characters"
   }
  },
  "batman": {
   "titles": {
    "ja": "Batman",
    "en": "Batman"
   },
   "year": 1939,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "bruce",
      "nameJa": "バットマン",
      "nameEn": "Batman",
      "role": "主人公"
     },
     {
      "id": "alfred",
      "nameJa": "アルフレッド・ペニーワース",
      "nameEn": "Alfred Pennyworth",
      "role": "執事"
     },
     {
      "id": "gordon",
      "nameJa": "ジェームズ・ゴードン",
      "nameEn": "James Gordon",
      "role": "警視総監"
     },
     {
      "id": "dick",
      "nameJa": "ディック・グレイソン",
      "nameEn": "Dick Grayson",
      "role": "初代ロビン"
     },
     {
      "id": "barbara",
      "nameJa": "バーバラ・ゴードン",
      "nameEn": "Barbara Gordon",
      "role": "バットガール"
     },
     {
      "id": "jason",
      "nameJa": "ジェイソン・トッド",
      "nameEn": "Jason Todd",
      "role": "二代目ロビン"
     },
     {
      "id": "damian",
      "nameJa": "ダミアン・ウェイン",
      "nameEn": "Damian Wayne",
      "role": "息子"
     },
     {
      "id": "talia",
      "nameJa": "タリア・アル・グール",
      "nameEn": "Talia al Ghul",
      "role": "ダミアンの母"
     },
     {
      "id": "selina",
      "nameJa": "キャットウーマン",
      "nameEn": "Catwoman",
      "role": "怪盗"
     },
     {
      "id": "joker",
      "nameJa": "ジョーカー",
      "nameEn": "Joker",
      "role": "宿敵"
     },
     {
      "id": "dent",
      "nameJa": "トゥーフェイス",
      "nameEn": "Two-Face",
      "role": "元地方検事"
     }
    ],
    "edges": [
     {
      "a": "bruce",
      "b": "alfred",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "bruce",
      "b": "gordon",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "bruce",
      "b": "dick",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "bruce",
      "b": "jason",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "bruce",
      "b": "damian",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "talia",
      "b": "damian",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "bruce",
      "b": "talia",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "bruce",
      "b": "selina",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "dick",
      "b": "barbara",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "gordon",
      "b": "barbara",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "bruce",
      "b": "barbara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "dick",
      "b": "jason",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "bruce",
      "b": "joker",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "bruce",
      "b": "dent",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Batman_supporting_characters"
   }
  },
  "asterix": {
   "titles": {
    "ja": "Asterix",
    "en": "Asterix"
   },
   "year": 1959,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "asterix",
      "nameJa": "アステリックス",
      "nameEn": "Asterix",
      "role": "主人公"
     },
     {
      "id": "obelix",
      "nameJa": "オベリックス",
      "nameEn": "Obelix",
      "role": "親友"
     },
     {
      "id": "dogmatix",
      "nameJa": "イデフィックス",
      "nameEn": "Dogmatix",
      "role": "オベリックスの愛犬"
     },
     {
      "id": "getafix",
      "nameJa": "パノラミックス",
      "nameEn": "Getafix",
      "role": "ドルイド"
     },
     {
      "id": "vitalstatistix",
      "nameJa": "アブララルクルス",
      "nameEn": "Vitalstatistix",
      "role": "村長"
     },
     {
      "id": "impedimenta",
      "nameJa": "インペディメンタ",
      "nameEn": "Impedimenta",
      "role": "村長の妻"
     },
     {
      "id": "cacofonix",
      "nameJa": "カコフォニックス",
      "nameEn": "Cacofonix",
      "role": "吟遊詩人"
     },
     {
      "id": "unhygienix",
      "nameJa": "アンハイジーニクス",
      "nameEn": "Unhygienix",
      "role": "魚屋"
     },
     {
      "id": "geriatrix",
      "nameJa": "ゲリアトリックス",
      "nameEn": "Geriatrix",
      "role": "村の最長老"
     },
     {
      "id": "caesar",
      "nameJa": "ユリウス・カエサル",
      "nameEn": "Julius Caesar",
      "role": "ローマ皇帝"
     }
    ],
    "edges": [
     {
      "a": "asterix",
      "b": "obelix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "obelix",
      "b": "dogmatix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "asterix",
      "b": "dogmatix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "asterix",
      "b": "getafix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "asterix",
      "b": "vitalstatistix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "vitalstatistix",
      "b": "impedimenta",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "asterix",
      "b": "cacofonix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "getafix",
      "b": "cacofonix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "vitalstatistix",
      "b": "unhygienix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "asterix",
      "b": "geriatrix",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "asterix",
      "b": "caesar",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "obelix",
      "b": "caesar",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Asterix_characters"
   }
  },
  "spider-man": {
   "titles": {
    "ja": "Spider-Man",
    "en": "Spider-Man"
   },
   "year": 1962,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "peter",
      "nameJa": "ピーター・パーカー",
      "nameEn": "Peter Parker",
      "role": "主人公"
     },
     {
      "id": "may",
      "nameJa": "メイ・パーカー",
      "nameEn": "May Parker",
      "role": "叔母"
     },
     {
      "id": "ben",
      "nameJa": "ベン・パーカー",
      "nameEn": "Ben Parker",
      "role": "叔父"
     },
     {
      "id": "mj",
      "nameJa": "メリー・ジェーン・ワトソン",
      "nameEn": "Mary Jane Watson",
      "role": "恋人"
     },
     {
      "id": "gwen",
      "nameJa": "グウェン・ステイシー",
      "nameEn": "Gwen Stacy",
      "role": "初恋の人"
     },
     {
      "id": "harry",
      "nameJa": "ハリー・オズボーン",
      "nameEn": "Harry Osborn",
      "role": "親友"
     },
     {
      "id": "norman",
      "nameJa": "ノーマン・オズボーン",
      "nameEn": "Norman Osborn",
      "role": "宿敵"
     },
     {
      "id": "jameson",
      "nameJa": "J・ジョナ・ジェイムソン",
      "nameEn": "J. Jonah Jameson",
      "role": "編集長"
     },
     {
      "id": "flash",
      "nameJa": "フラッシュ・トンプソン",
      "nameEn": "Flash Thompson",
      "role": "同級生"
     },
     {
      "id": "docock",
      "nameJa": "ドクター・オクトパス",
      "nameEn": "Doctor Octopus",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "peter",
      "b": "may",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "peter",
      "b": "ben",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "ben",
      "b": "may",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "peter",
      "b": "mj",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "peter",
      "b": "gwen",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "peter",
      "b": "harry",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "harry",
      "b": "norman",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "peter",
      "b": "norman",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "peter",
      "b": "jameson",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "peter",
      "b": "flash",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "peter",
      "b": "docock",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Spider-Man_supporting_characters"
   }
  },
  "spike-and-suzy": {
   "titles": {
    "ja": "Spike and Suzy",
    "en": "Spike and Suzy"
   },
   "year": 1945,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "spike",
      "nameJa": "スパイク",
      "nameEn": "Spike",
      "role": "主人公"
     },
     {
      "id": "suzy",
      "nameJa": "スージー",
      "nameEn": "Suzy",
      "role": "主人公"
     },
     {
      "id": "sidonia",
      "nameJa": "シドニア",
      "nameEn": "Aunt Sidonia",
      "role": "叔母"
     },
     {
      "id": "lambik",
      "nameJa": "ランビク",
      "nameEn": "Lambik",
      "role": "友人"
     },
     {
      "id": "jerom",
      "nameJa": "イェロム",
      "nameEn": "Jerom",
      "role": "最強の友人"
     },
     {
      "id": "barabas",
      "nameJa": "バラバス教授",
      "nameEn": "Professor Barabas",
      "role": "教授"
     },
     {
      "id": "krimson",
      "nameJa": "クリムソン",
      "nameEn": "Krimson",
      "role": "宿敵"
     }
    ],
    "edges": [
     {
      "a": "spike",
      "b": "suzy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "spike",
      "b": "sidonia",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "suzy",
      "b": "sidonia",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "spike",
      "b": "lambik",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "suzy",
      "b": "lambik",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "lambik",
      "b": "jerom",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "spike",
      "b": "barabas",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "suzy",
      "b": "barabas",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sidonia",
      "b": "lambik",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "krimson",
      "b": "spike",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "krimson",
      "b": "lambik",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Suske_en_Wiske"
   }
  },
  "doraemon": {
   "titles": {
    "ja": "ドラえもん",
    "en": "Doraemon"
   },
   "year": 1969,
   "ids": {
    "kitsu": 2247
   },
   "chart": {
    "nodes": [
     {
      "id": "doraemon",
      "nameJa": "ドラえもん",
      "nameEn": "Doraemon",
      "role": "主人公"
     },
     {
      "id": "nobita",
      "nameJa": "野比のび太",
      "nameEn": "Nobita Nobi",
      "role": "主人公"
     },
     {
      "id": "shizuka",
      "nameJa": "源静香",
      "nameEn": "Shizuka Minamoto",
      "role": "ヒロイン"
     },
     {
      "id": "gian",
      "nameJa": "剛田武",
      "nameEn": "Takeshi Goda",
      "role": "ガキ大将"
     },
     {
      "id": "suneo",
      "nameJa": "骨川スネ夫",
      "nameEn": "Suneo Honekawa",
      "role": "友人"
     },
     {
      "id": "dorami",
      "nameJa": "ドラミ",
      "nameEn": "Dorami",
      "role": "妹"
     },
     {
      "id": "nobisuke",
      "nameJa": "野比のび助",
      "nameEn": "Nobisuke Nobi",
      "role": "父"
     },
     {
      "id": "tamako",
      "nameJa": "野比玉子",
      "nameEn": "Tamako Nobi",
      "role": "母"
     },
     {
      "id": "dekisugi",
      "nameJa": "出木杉英才",
      "nameEn": "Hidetoshi Dekisugi",
      "role": "優等生"
     },
     {
      "id": "sewashi",
      "nameJa": "セワシ",
      "nameEn": "Sewashi Nobi",
      "role": "子孫"
     }
    ],
    "edges": [
     {
      "a": "doraemon",
      "b": "nobita",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "doraemon",
      "b": "dorami",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "nobita",
      "b": "shizuka",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "nobita",
      "b": "gian",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "nobita",
      "b": "suneo",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "gian",
      "b": "suneo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "nobita",
      "b": "nobisuke",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "nobita",
      "b": "tamako",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "nobisuke",
      "b": "tamako",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "nobita",
      "b": "dekisugi",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "nobita",
      "b": "sewashi",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "doraemon",
      "b": "sewashi",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Doraemon_characters"
   }
  },
  "golgo-13": {
   "titles": {
    "ja": "ゴルゴ13",
    "en": "Golgo 13"
   },
   "year": 1968,
   "ids": {
    "kitsu": 2838
   },
   "chart": {
    "nodes": [
     {
      "id": "togo",
      "nameJa": "ゴルゴ13（デューク・東郷）",
      "nameEn": "Duke Togo",
      "role": "主人公"
     },
     {
      "id": "hume",
      "nameJa": "ヒューム",
      "nameEn": "Hume",
      "role": "MI6部長・依頼人"
     },
     {
      "id": "omalley",
      "nameJa": "オマイリー",
      "nameEn": "O'Malley",
      "role": "フランス情報部長"
     },
     {
      "id": "hoover",
      "nameJa": "フーバー",
      "nameEn": "Hoover",
      "role": "CIA長官"
     },
     {
      "id": "kinisky",
      "nameJa": "キニスキー",
      "nameEn": "Kinisky",
      "role": "KGB部長"
     },
     {
      "id": "dave",
      "nameJa": "デイブ・マッカートニー",
      "nameEn": "Dave McCartney",
      "role": "専属ガンスミス"
     },
     {
      "id": "greenhill",
      "nameJa": "ドワイト・D・グリンヒル",
      "nameEn": "Dwight D. Greenhill",
      "role": "資産管理者・依頼人"
     },
     {
      "id": "todo",
      "nameJa": "藤堂伍一",
      "nameEn": "Goichi Todo",
      "role": "依頼人"
     }
    ],
    "edges": [
     {
      "a": "togo",
      "b": "hume",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "togo",
      "b": "omalley",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "togo",
      "b": "hoover",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "togo",
      "b": "kinisky",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "hume",
      "b": "omalley",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hume",
      "b": "hoover",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "togo",
      "b": "dave",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "togo",
      "b": "greenhill",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "togo",
      "b": "todo",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://ja.wikipedia.org/wiki/%E3%82%B4%E3%83%AB%E3%82%B413%E3%81%AE%E7%99%BB%E5%A0%B4%E4%BA%BA%E7%89%A9"
   }
  },
  "lucky-luke": {
   "titles": {
    "ja": "Lucky Luke",
    "en": "Lucky Luke"
   },
   "year": 1946,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "luke",
      "nameJa": "ラッキー・ルーク",
      "nameEn": "Lucky Luke",
      "role": "主人公"
     },
     {
      "id": "jolly",
      "nameJa": "ジョリー・ジャンパー",
      "nameEn": "Jolly Jumper",
      "role": "愛馬"
     },
     {
      "id": "joe",
      "nameJa": "ジョー・ダルトン",
      "nameEn": "Joe Dalton",
      "role": "宿敵"
     },
     {
      "id": "william",
      "nameJa": "ウィリアム・ダルトン",
      "nameEn": "William Dalton",
      "role": "ダルトン兄弟"
     },
     {
      "id": "jack",
      "nameJa": "ジャック・ダルトン",
      "nameEn": "Jack Dalton",
      "role": "ダルトン兄弟"
     },
     {
      "id": "averell",
      "nameJa": "アヴレル・ダルトン",
      "nameEn": "Averell Dalton",
      "role": "ダルトン兄弟"
     },
     {
      "id": "ma",
      "nameJa": "マー・ダルトン",
      "nameEn": "Ma Dalton",
      "role": "ダルトン兄弟の母"
     },
     {
      "id": "billy",
      "nameJa": "ビリー・ザ・キッド",
      "nameEn": "Billy the Kid",
      "role": "敵"
     },
     {
      "id": "jane",
      "nameJa": "カラミティ・ジェーン",
      "nameEn": "Calamity Jane",
      "role": "仲間"
     },
     {
      "id": "rantanplan",
      "nameJa": "ランタンプラン",
      "nameEn": "Rantanplan",
      "role": "番犬"
     }
    ],
    "edges": [
     {
      "a": "luke",
      "b": "jolly",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luke",
      "b": "joe",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "joe",
      "b": "william",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "joe",
      "b": "jack",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "joe",
      "b": "averell",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "ma",
      "b": "joe",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "ma",
      "b": "averell",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "luke",
      "b": "billy",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "luke",
      "b": "jane",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "luke",
      "b": "rantanplan",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Lucky_Luke"
   }
  },
  "peanuts": {
   "titles": {
    "ja": "Peanuts",
    "en": "Peanuts"
   },
   "year": 1950,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "charlie",
      "nameJa": "チャーリー・ブラウン",
      "nameEn": "Charlie Brown",
      "role": "主人公"
     },
     {
      "id": "snoopy",
      "nameJa": "スヌーピー",
      "nameEn": "Snoopy",
      "role": "愛犬"
     },
     {
      "id": "woodstock",
      "nameJa": "ウッドストック",
      "nameEn": "Woodstock",
      "role": "小鳥の親友"
     },
     {
      "id": "linus",
      "nameJa": "ライナス・ヴァン・ペルト",
      "nameEn": "Linus van Pelt",
      "role": "親友"
     },
     {
      "id": "lucy",
      "nameJa": "ルーシー・ヴァン・ペルト",
      "nameEn": "Lucy van Pelt",
      "role": "ライナスの姉"
     },
     {
      "id": "schroeder",
      "nameJa": "シュローダー",
      "nameEn": "Schroeder",
      "role": "音楽家"
     },
     {
      "id": "sally",
      "nameJa": "サリー・ブラウン",
      "nameEn": "Sally Brown",
      "role": "妹"
     },
     {
      "id": "patty",
      "nameJa": "ペパーミント・パティ",
      "nameEn": "Peppermint Patty",
      "role": "友人"
     },
     {
      "id": "marcie",
      "nameJa": "マーシー",
      "nameEn": "Marcie",
      "role": "パティの親友"
     }
    ],
    "edges": [
     {
      "a": "charlie",
      "b": "snoopy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "snoopy",
      "b": "woodstock",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "linus",
      "b": "lucy",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "charlie",
      "b": "lucy",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "lucy",
      "b": "schroeder",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "charlie",
      "b": "sally",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "sally",
      "b": "linus",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "charlie",
      "b": "patty",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "patty",
      "b": "marcie",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "charlie",
      "b": "linus",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "charlie",
      "b": "schroeder",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Peanuts"
   }
  },
  "detective-conan": {
   "titles": {
    "ja": "名探偵コナン",
    "en": "Detective Conan"
   },
   "year": 1994,
   "ids": {
    "kitsu": 2299
   },
   "chart": {
    "nodes": [
     {
      "id": "conan",
      "nameJa": "江戸川コナン",
      "nameEn": "Conan Edogawa",
      "role": "主人公"
     },
     {
      "id": "ran",
      "nameJa": "毛利蘭",
      "nameEn": "Ran Mouri",
      "role": "ヒロイン"
     },
     {
      "id": "kogoro",
      "nameJa": "毛利小五郎",
      "nameEn": "Kogoro Mouri",
      "role": "探偵"
     },
     {
      "id": "agasa",
      "nameJa": "阿笠博士",
      "nameEn": "Hiroshi Agasa",
      "role": "発明家"
     },
     {
      "id": "haibara",
      "nameJa": "灰原哀",
      "nameEn": "Ai Haibara",
      "role": "元組織員"
     },
     {
      "id": "ayumi",
      "nameJa": "吉田歩美",
      "nameEn": "Ayumi Yoshida",
      "role": "少年探偵団"
     },
     {
      "id": "genta",
      "nameJa": "小嶋元太",
      "nameEn": "Genta Kojima",
      "role": "少年探偵団"
     },
     {
      "id": "mitsuhiko",
      "nameJa": "円谷光彦",
      "nameEn": "Mitsuhiko Tsuburaya",
      "role": "少年探偵団"
     },
     {
      "id": "heiji",
      "nameJa": "服部平次",
      "nameEn": "Heiji Hattori",
      "role": "西の高校生探偵"
     },
     {
      "id": "kazuha",
      "nameJa": "遠山和葉",
      "nameEn": "Kazuha Toyama",
      "role": "平次の幼なじみ"
     },
     {
      "id": "sonoko",
      "nameJa": "鈴木園子",
      "nameEn": "Sonoko Suzuki",
      "role": "蘭の親友"
     },
     {
      "id": "kid",
      "nameJa": "怪盗キッド",
      "nameEn": "Kaito Kid",
      "role": "好敵手"
     },
     {
      "id": "gin",
      "nameJa": "ジン",
      "nameEn": "Gin",
      "role": "黒ずくめの組織"
     }
    ],
    "edges": [
     {
      "a": "conan",
      "b": "ran",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "ran",
      "b": "kogoro",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "conan",
      "b": "kogoro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "agasa",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "haibara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "haibara",
      "b": "gin",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "conan",
      "b": "gin",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "conan",
      "b": "ayumi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "genta",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "mitsuhiko",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "heiji",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "heiji",
      "b": "kazuha",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "ran",
      "b": "sonoko",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "kid",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Case_Closed_characters"
   }
  },
  "tintin": {
   "titles": {
    "ja": "The Adventures of Tintin",
    "en": "The Adventures of Tintin"
   },
   "year": 1929,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "tintin",
      "nameJa": "タンタン",
      "nameEn": "Tintin",
      "role": "主人公"
     },
     {
      "id": "snowy",
      "nameJa": "スノーウィ",
      "nameEn": "Snowy",
      "role": "愛犬"
     },
     {
      "id": "haddock",
      "nameJa": "ハドック船長",
      "nameEn": "Captain Haddock",
      "role": "親友"
     },
     {
      "id": "calculus",
      "nameJa": "ビーカー教授",
      "nameEn": "Professor Calculus",
      "role": "発明家"
     },
     {
      "id": "thompsons",
      "nameJa": "デュポンとデュボン",
      "nameEn": "Thomson and Thompson",
      "role": "刑事コンビ"
     },
     {
      "id": "castafiore",
      "nameJa": "カスタフィオーレ",
      "nameEn": "Bianca Castafiore",
      "role": "歌姫"
     },
     {
      "id": "chang",
      "nameJa": "チャン",
      "nameEn": "Chang Chong-Chen",
      "role": "友人"
     },
     {
      "id": "nestor",
      "nameJa": "ネストル",
      "nameEn": "Nestor",
      "role": "執事"
     },
     {
      "id": "rastapopoulos",
      "nameJa": "ラスタポプロス",
      "nameEn": "Rastapopoulos",
      "role": "宿敵"
     }
    ],
    "edges": [
     {
      "a": "tintin",
      "b": "snowy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tintin",
      "b": "haddock",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "snowy",
      "b": "haddock",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tintin",
      "b": "calculus",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "haddock",
      "b": "calculus",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tintin",
      "b": "thompsons",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tintin",
      "b": "castafiore",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tintin",
      "b": "chang",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "haddock",
      "b": "nestor",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tintin",
      "b": "rastapopoulos",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_The_Adventures_of_Tintin_characters"
   }
  },
  "dragon-ball": {
   "titles": {
    "ja": "ドラゴンボール",
    "en": "Dragon Ball"
   },
   "year": 1984,
   "ids": {
    "kitsu": 111
   },
   "chart": {
    "nodes": [
     {
      "id": "goku",
      "nameJa": "孫悟空",
      "nameEn": "Son Goku",
      "role": "主人公"
     },
     {
      "id": "chichi",
      "nameJa": "チチ",
      "nameEn": "Chi-Chi",
      "role": "妻"
     },
     {
      "id": "gohan",
      "nameJa": "孫悟飯",
      "nameEn": "Son Gohan",
      "role": "長男"
     },
     {
      "id": "goten",
      "nameJa": "孫悟天",
      "nameEn": "Son Goten",
      "role": "次男"
     },
     {
      "id": "bulma",
      "nameJa": "ブルマ",
      "nameEn": "Bulma",
      "role": "仲間"
     },
     {
      "id": "vegeta",
      "nameJa": "ベジータ",
      "nameEn": "Vegeta",
      "role": "ライバル"
     },
     {
      "id": "trunks",
      "nameJa": "トランクス",
      "nameEn": "Trunks",
      "role": "ベジータの息子"
     },
     {
      "id": "krillin",
      "nameJa": "クリリン",
      "nameEn": "Krillin",
      "role": "親友"
     },
     {
      "id": "piccolo",
      "nameJa": "ピッコロ",
      "nameEn": "Piccolo",
      "role": "仲間"
     },
     {
      "id": "roshi",
      "nameJa": "亀仙人",
      "nameEn": "Master Roshi",
      "role": "師匠"
     },
     {
      "id": "frieza",
      "nameJa": "フリーザ",
      "nameEn": "Frieza",
      "role": "宿敵"
     },
     {
      "id": "cell",
      "nameJa": "セル",
      "nameEn": "Cell",
      "role": "敵"
     },
     {
      "id": "buu",
      "nameJa": "魔人ブウ",
      "nameEn": "Majin Buu",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "goku",
      "b": "chichi",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "goku",
      "b": "gohan",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "goku",
      "b": "goten",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "chichi",
      "b": "gohan",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "goku",
      "b": "bulma",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "goku",
      "b": "vegeta",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "vegeta",
      "b": "bulma",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "vegeta",
      "b": "trunks",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "bulma",
      "b": "trunks",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "goku",
      "b": "krillin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "goku",
      "b": "piccolo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "gohan",
      "b": "piccolo",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "goku",
      "b": "roshi",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "krillin",
      "b": "roshi",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "goku",
      "b": "frieza",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "gohan",
      "b": "cell",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "goku",
      "b": "buu",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Dragon_Ball_characters"
   }
  },
  "x-men": {
   "titles": {
    "ja": "X-Men",
    "en": "X-Men"
   },
   "year": 1963,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "xavier",
      "nameJa": "プロフェッサーX",
      "nameEn": "Professor X",
      "role": "創設者"
     },
     {
      "id": "magneto",
      "nameJa": "マグニートー",
      "nameEn": "Magneto",
      "role": "宿敵"
     },
     {
      "id": "cyclops",
      "nameJa": "サイクロプス",
      "nameEn": "Cyclops",
      "role": "リーダー"
     },
     {
      "id": "jean",
      "nameJa": "ジーン・グレイ",
      "nameEn": "Jean Grey",
      "role": "仲間"
     },
     {
      "id": "wolverine",
      "nameJa": "ウルヴァリン",
      "nameEn": "Wolverine",
      "role": "仲間"
     },
     {
      "id": "storm",
      "nameJa": "ストーム",
      "nameEn": "Storm",
      "role": "仲間"
     },
     {
      "id": "beast",
      "nameJa": "ビースト",
      "nameEn": "Beast",
      "role": "仲間"
     },
     {
      "id": "iceman",
      "nameJa": "アイスマン",
      "nameEn": "Iceman",
      "role": "仲間"
     },
     {
      "id": "angel",
      "nameJa": "エンジェル",
      "nameEn": "Angel",
      "role": "仲間"
     },
     {
      "id": "rogue",
      "nameJa": "ローグ",
      "nameEn": "Rogue",
      "role": "仲間"
     },
     {
      "id": "gambit",
      "nameJa": "ガンビット",
      "nameEn": "Gambit",
      "role": "仲間"
     },
     {
      "id": "mystique",
      "nameJa": "ミスティーク",
      "nameEn": "Mystique",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "xavier",
      "b": "magneto",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "xavier",
      "b": "cyclops",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "xavier",
      "b": "jean",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "xavier",
      "b": "beast",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "xavier",
      "b": "iceman",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "xavier",
      "b": "angel",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "xavier",
      "b": "wolverine",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "xavier",
      "b": "storm",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "xavier",
      "b": "rogue",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "cyclops",
      "b": "jean",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "wolverine",
      "b": "cyclops",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "rogue",
      "b": "gambit",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "magneto",
      "b": "mystique",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/X-Men"
   }
  },
  "naruto": {
   "titles": {
    "ja": "NARUTO―ナルト―",
    "en": "Naruto"
   },
   "year": 1999,
   "ids": {
    "kitsu": 35
   },
   "chart": {
    "nodes": [
     {
      "id": "naruto",
      "nameJa": "うずまきナルト",
      "nameEn": "Naruto Uzumaki",
      "role": "主人公"
     },
     {
      "id": "sasuke",
      "nameJa": "うちはサスケ",
      "nameEn": "Sasuke Uchiha",
      "role": "ライバル"
     },
     {
      "id": "sakura",
      "nameJa": "春野サクラ",
      "nameEn": "Sakura Haruno",
      "role": "仲間"
     },
     {
      "id": "kakashi",
      "nameJa": "はたけカカシ",
      "nameEn": "Kakashi Hatake",
      "role": "師"
     },
     {
      "id": "hinata",
      "nameJa": "日向ヒナタ",
      "nameEn": "Hinata Hyuga",
      "role": "恋人"
     },
     {
      "id": "jiraiya",
      "nameJa": "自来也",
      "nameEn": "Jiraiya",
      "role": "師"
     },
     {
      "id": "tsunade",
      "nameJa": "綱手",
      "nameEn": "Tsunade",
      "role": "五代目火影"
     },
     {
      "id": "gaara",
      "nameJa": "我愛羅",
      "nameEn": "Gaara",
      "role": "五代目風影"
     },
     {
      "id": "shikamaru",
      "nameJa": "奈良シカマル",
      "nameEn": "Shikamaru Nara",
      "role": "仲間"
     },
     {
      "id": "itachi",
      "nameJa": "うちはイタチ",
      "nameEn": "Itachi Uchiha",
      "role": "サスケの兄"
     },
     {
      "id": "orochimaru",
      "nameJa": "大蛇丸",
      "nameEn": "Orochimaru",
      "role": "敵"
     },
     {
      "id": "madara",
      "nameJa": "うちはマダラ",
      "nameEn": "Madara Uchiha",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "naruto",
      "b": "sasuke",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "naruto",
      "b": "sakura",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sasuke",
      "b": "sakura",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "naruto",
      "b": "kakashi",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "sasuke",
      "b": "kakashi",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "sakura",
      "b": "kakashi",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "naruto",
      "b": "hinata",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "naruto",
      "b": "jiraiya",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "naruto",
      "b": "tsunade",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sakura",
      "b": "tsunade",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "naruto",
      "b": "gaara",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "naruto",
      "b": "shikamaru",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sasuke",
      "b": "itachi",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "sasuke",
      "b": "orochimaru",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "naruto",
      "b": "orochimaru",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "naruto",
      "b": "madara",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Naruto_characters"
   }
  },
  "captain-america": {
   "titles": {
    "ja": "Captain America",
    "en": "Captain America"
   },
   "year": 1941,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "steve",
      "nameJa": "スティーブ・ロジャース",
      "nameEn": "Steve Rogers",
      "role": "主人公"
     },
     {
      "id": "bucky",
      "nameJa": "バッキー・バーンズ",
      "nameEn": "Bucky Barnes",
      "role": "相棒"
     },
     {
      "id": "peggy",
      "nameJa": "ペギー・カーター",
      "nameEn": "Peggy Carter",
      "role": "恋人"
     },
     {
      "id": "sam",
      "nameJa": "サム・ウィルソン",
      "nameEn": "Sam Wilson",
      "role": "相棒"
     },
     {
      "id": "sharon",
      "nameJa": "シャロン・カーター",
      "nameEn": "Sharon Carter",
      "role": "仲間"
     },
     {
      "id": "fury",
      "nameJa": "ニック・フューリー",
      "nameEn": "Nick Fury",
      "role": "協力者"
     },
     {
      "id": "isaiah",
      "nameJa": "イザイア・ブラッドリー",
      "nameEn": "Isaiah Bradley",
      "role": "超人兵士"
     },
     {
      "id": "redskull",
      "nameJa": "レッドスカル",
      "nameEn": "Red Skull",
      "role": "宿敵"
     }
    ],
    "edges": [
     {
      "a": "steve",
      "b": "bucky",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "steve",
      "b": "peggy",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "steve",
      "b": "sam",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "steve",
      "b": "sharon",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "peggy",
      "b": "sharon",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "steve",
      "b": "fury",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "steve",
      "b": "isaiah",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "steve",
      "b": "redskull",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Captain_America"
   }
  },
  "slam-dunk": {
   "titles": {
    "ja": "SLAM DUNK",
    "en": "Slam Dunk"
   },
   "year": 1990,
   "ids": {
    "kitsu": 133
   },
   "chart": {
    "nodes": [
     {
      "id": "hanamichi",
      "nameJa": "桜木花道",
      "nameEn": "Hanamichi Sakuragi",
      "role": "主人公"
     },
     {
      "id": "rukawa",
      "nameJa": "流川楓",
      "nameEn": "Kaede Rukawa",
      "role": "ライバル"
     },
     {
      "id": "akagi",
      "nameJa": "赤木剛憲",
      "nameEn": "Takenori Akagi",
      "role": "主将"
     },
     {
      "id": "haruko",
      "nameJa": "赤木晴子",
      "nameEn": "Haruko Akagi",
      "role": "剛憲の妹"
     },
     {
      "id": "miyagi",
      "nameJa": "宮城リョータ",
      "nameEn": "Ryota Miyagi",
      "role": "仲間"
     },
     {
      "id": "mitsui",
      "nameJa": "三井寿",
      "nameEn": "Hisashi Mitsui",
      "role": "仲間"
     },
     {
      "id": "kogure",
      "nameJa": "木暮公延",
      "nameEn": "Kiminobu Kogure",
      "role": "副主将"
     },
     {
      "id": "ayako",
      "nameJa": "彩子",
      "nameEn": "Ayako",
      "role": "マネージャー"
     },
     {
      "id": "anzai",
      "nameJa": "安西先生",
      "nameEn": "Mitsuyoshi Anzai",
      "role": "監督"
     },
     {
      "id": "sendoh",
      "nameJa": "仙道彰",
      "nameEn": "Akira Sendoh",
      "role": "好敵手"
     }
    ],
    "edges": [
     {
      "a": "hanamichi",
      "b": "rukawa",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "hanamichi",
      "b": "akagi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "akagi",
      "b": "haruko",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "hanamichi",
      "b": "haruko",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "haruko",
      "b": "rukawa",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hanamichi",
      "b": "miyagi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hanamichi",
      "b": "mitsui",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "akagi",
      "b": "kogure",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "miyagi",
      "b": "ayako",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hanamichi",
      "b": "anzai",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "akagi",
      "b": "anzai",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "hanamichi",
      "b": "sendoh",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Slam_Dunk_characters"
   }
  },
  "kochikame": {
   "titles": {
    "ja": "KochiKame: Tokyo Beat Cops",
    "en": "KochiKame: Tokyo Beat Cops"
   },
   "year": 1976,
   "ids": {
    "kitsu": 1618
   },
   "chart": {
    "nodes": [
     {
      "id": "ryotsu",
      "nameJa": "両津勘吉",
      "nameEn": "Kankichi Ryotsu",
      "role": "主人公"
     },
     {
      "id": "nakagawa",
      "nameJa": "中川圭一",
      "nameEn": "Keiichi Nakagawa",
      "role": "同僚"
     },
     {
      "id": "reiko",
      "nameJa": "秋本・カトリーヌ・麗子",
      "nameEn": "Reiko Katherine Akimoto",
      "role": "同僚"
     },
     {
      "id": "ohara",
      "nameJa": "大原大次郎",
      "nameEn": "Daijiro Ohara",
      "role": "部長"
     },
     {
      "id": "honda",
      "nameJa": "本田速人",
      "nameEn": "Hayato Honda",
      "role": "同僚"
     },
     {
      "id": "terai",
      "nameJa": "寺井洋一",
      "nameEn": "Yoichi Terai",
      "role": "同僚"
     }
    ],
    "edges": [
     {
      "a": "ryotsu",
      "b": "nakagawa",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ryotsu",
      "b": "reiko",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ryotsu",
      "b": "ohara",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "ryotsu",
      "b": "honda",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ryotsu",
      "b": "terai",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "nakagawa",
      "b": "reiko",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ohara",
      "b": "nakagawa",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/KochiKame:_Tokyo_Beat_Cops"
   }
  },
  "fantastic-four": {
   "titles": {
    "ja": "Fantastic Four",
    "en": "Fantastic Four"
   },
   "year": 1961,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "reed",
      "nameJa": "リード・リチャーズ",
      "nameEn": "Reed Richards",
      "role": "主人公"
     },
     {
      "id": "sue",
      "nameJa": "スー・ストーム",
      "nameEn": "Sue Storm",
      "role": "妻"
     },
     {
      "id": "johnny",
      "nameJa": "ジョニー・ストーム",
      "nameEn": "Johnny Storm",
      "role": "スーの弟"
     },
     {
      "id": "ben",
      "nameJa": "ベン・グリム",
      "nameEn": "Ben Grimm",
      "role": "親友"
     },
     {
      "id": "franklin",
      "nameJa": "フランクリン・リチャーズ",
      "nameEn": "Franklin Richards",
      "role": "息子"
     },
     {
      "id": "valeria",
      "nameJa": "ヴァレリア・リチャーズ",
      "nameEn": "Valeria Richards",
      "role": "娘"
     },
     {
      "id": "alicia",
      "nameJa": "アリシア・マスターズ",
      "nameEn": "Alicia Masters",
      "role": "ベンの恋人"
     },
     {
      "id": "doom",
      "nameJa": "ドクター・ドゥーム",
      "nameEn": "Doctor Doom",
      "role": "宿敵"
     },
     {
      "id": "galactus",
      "nameJa": "ギャラクタス",
      "nameEn": "Galactus",
      "role": "敵"
     },
     {
      "id": "surfer",
      "nameJa": "シルバーサーファー",
      "nameEn": "Silver Surfer",
      "role": "元使者"
     },
     {
      "id": "namor",
      "nameJa": "ネイモア",
      "nameEn": "Namor",
      "role": "海底王"
     }
    ],
    "edges": [
     {
      "a": "reed",
      "b": "sue",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "sue",
      "b": "johnny",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "reed",
      "b": "johnny",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "reed",
      "b": "ben",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sue",
      "b": "franklin",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "reed",
      "b": "franklin",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "sue",
      "b": "valeria",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "reed",
      "b": "valeria",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "ben",
      "b": "alicia",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "reed",
      "b": "doom",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "galactus",
      "b": "surfer",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "surfer",
      "b": "reed",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "namor",
      "b": "reed",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "namor",
      "b": "sue",
      "rel": "恋愛",
      "relEn": "romance"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Fantastic_Four"
   }
  },
  "spawn": {
   "titles": {
    "ja": "Spawn",
    "en": "Spawn"
   },
   "year": 1992,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "spawn",
      "nameJa": "スポーン",
      "nameEn": "Spawn",
      "role": "主人公"
     },
     {
      "id": "wanda",
      "nameJa": "ワンダ・ブレイク",
      "nameEn": "Wanda Blake",
      "role": "妻"
     },
     {
      "id": "terry",
      "nameJa": "テリー・フィッツジェラルド",
      "nameEn": "Terry Fitzgerald",
      "role": "旧友"
     },
     {
      "id": "cyan",
      "nameJa": "シアン・フィッツジェラルド",
      "nameEn": "Cyan Fitzgerald",
      "role": "ワンダの娘"
     },
     {
      "id": "cog",
      "nameJa": "コグリオストロ",
      "nameEn": "Cogliostro",
      "role": "師"
     },
     {
      "id": "angela",
      "nameJa": "アンジェラ",
      "nameEn": "Angela",
      "role": "天使の戦士"
     },
     {
      "id": "sam",
      "nameJa": "サム・バーク",
      "nameEn": "Sam Burke",
      "role": "刑事"
     },
     {
      "id": "twitch",
      "nameJa": "トゥイッチ・ウィリアムズ",
      "nameEn": "Twitch Williams",
      "role": "刑事"
     },
     {
      "id": "violator",
      "nameJa": "バイオレーター",
      "nameEn": "Violator",
      "role": "敵"
     },
     {
      "id": "malebolgia",
      "nameJa": "マルボルギア",
      "nameEn": "Malebolgia",
      "role": "地獄の王"
     },
     {
      "id": "jason",
      "nameJa": "ジェイソン・ウィン",
      "nameEn": "Jason Wynn",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "spawn",
      "b": "wanda",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "wanda",
      "b": "terry",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "terry",
      "b": "cyan",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "wanda",
      "b": "cyan",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "spawn",
      "b": "terry",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "spawn",
      "b": "cog",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "spawn",
      "b": "angela",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "sam",
      "b": "twitch",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "spawn",
      "b": "sam",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "spawn",
      "b": "violator",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "spawn",
      "b": "malebolgia",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "spawn",
      "b": "jason",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Spawn_(character)"
   }
  },
  "the-phantom": {
   "titles": {
    "ja": "The Phantom",
    "en": "The Phantom"
   },
   "year": 1936,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "phantom",
      "nameJa": "ファントム",
      "nameEn": "The Phantom",
      "role": "主人公"
     },
     {
      "id": "father",
      "nameJa": "先代ファントム",
      "nameEn": "The 20th Phantom",
      "role": "父"
     },
     {
      "id": "diana",
      "nameJa": "ダイアナ・パーマー",
      "nameEn": "Diana Palmer",
      "role": "妻"
     },
     {
      "id": "kitjr",
      "nameJa": "キット・ウォーカー",
      "nameEn": "Kit Walker Jr.",
      "role": "息子"
     },
     {
      "id": "heloise",
      "nameJa": "ヘロイーズ・ウォーカー",
      "nameEn": "Heloise Walker",
      "role": "娘"
     },
     {
      "id": "devil",
      "nameJa": "デビル",
      "nameEn": "Devil",
      "role": "狼の相棒"
     },
     {
      "id": "hero",
      "nameJa": "ヒーロー",
      "nameEn": "Hero",
      "role": "愛馬"
     },
     {
      "id": "luaga",
      "nameJa": "ラマンダ・ルアガ",
      "nameEn": "Lamanda Luaga",
      "role": "大統領"
     }
    ],
    "edges": [
     {
      "a": "phantom",
      "b": "father",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "phantom",
      "b": "diana",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "phantom",
      "b": "kitjr",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "phantom",
      "b": "heloise",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "diana",
      "b": "kitjr",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "kitjr",
      "b": "heloise",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "phantom",
      "b": "devil",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "phantom",
      "b": "hero",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "phantom",
      "b": "luaga",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/The_Phantom"
   }
  },
  "diabolik": {
   "titles": {
    "ja": "Diabolik",
    "en": "Diabolik"
   },
   "year": 1962,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "diabolik",
      "nameJa": "ディアボリック",
      "nameEn": "Diabolik",
      "role": "主人公"
     },
     {
      "id": "eva",
      "nameJa": "エヴァ・カント",
      "nameEn": "Eva Kant",
      "role": "相棒"
     },
     {
      "id": "elisabeth",
      "nameJa": "エリザベス・ニュートン",
      "nameEn": "Elisabeth Newton",
      "role": "元妻"
     },
     {
      "id": "ginko",
      "nameJa": "ジンコ警部",
      "nameEn": "Ginko",
      "role": "宿敵"
     },
     {
      "id": "altea",
      "nameJa": "アルテア・ディ・ヴァレンベルク",
      "nameEn": "Altea di Vallenberg",
      "role": "ジンコの婚約者"
     }
    ],
    "edges": [
     {
      "a": "diabolik",
      "b": "eva",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "diabolik",
      "b": "elisabeth",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "diabolik",
      "b": "ginko",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "ginko",
      "b": "altea",
      "rel": "恋愛",
      "relEn": "romance"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Diabolik"
   }
  },
  "crayon-shin-chan": {
   "titles": {
    "ja": "クレヨンしんちゃん",
    "en": "Crayon Shin-chan"
   },
   "year": 1990,
   "ids": {
    "kitsu": 4991
   },
   "chart": {
    "nodes": [
     {
      "id": "shinnosuke",
      "nameJa": "野原しんのすけ",
      "nameEn": "Shinnosuke Nohara",
      "role": "主人公"
     },
     {
      "id": "misae",
      "nameJa": "野原みさえ",
      "nameEn": "Misae Nohara",
      "role": "母"
     },
     {
      "id": "hiroshi",
      "nameJa": "野原ひろし",
      "nameEn": "Hiroshi Nohara",
      "role": "父"
     },
     {
      "id": "himawari",
      "nameJa": "野原ひまわり",
      "nameEn": "Himawari Nohara",
      "role": "妹"
     },
     {
      "id": "shiro",
      "nameJa": "シロ",
      "nameEn": "Shiro",
      "role": "愛犬"
     },
     {
      "id": "kazama",
      "nameJa": "風間トオル",
      "nameEn": "Toru Kazama",
      "role": "友人"
     },
     {
      "id": "nene",
      "nameJa": "桜田ネネ",
      "nameEn": "Nene Sakurada",
      "role": "友人"
     },
     {
      "id": "masao",
      "nameJa": "佐藤マサオ",
      "nameEn": "Masao Sato",
      "role": "友人"
     },
     {
      "id": "bo",
      "nameJa": "ボーちゃん",
      "nameEn": "Bo Suzuki",
      "role": "友人"
     }
    ],
    "edges": [
     {
      "a": "shinnosuke",
      "b": "misae",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "shinnosuke",
      "b": "hiroshi",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "shinnosuke",
      "b": "himawari",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "misae",
      "b": "hiroshi",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "shinnosuke",
      "b": "shiro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shinnosuke",
      "b": "kazama",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shinnosuke",
      "b": "nene",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shinnosuke",
      "b": "masao",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shinnosuke",
      "b": "bo",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Crayon_Shin-chan_characters"
   }
  },
  "oishinbo": {
   "titles": {
    "ja": "美味しんぼ",
    "en": "The Gourmet"
   },
   "year": 1983,
   "ids": {
    "kitsu": 17883
   },
   "chart": {
    "nodes": [
     {
      "id": "shiro",
      "nameJa": "山岡士郎",
      "nameEn": "Shirō Yamaoka",
      "role": "主人公"
     },
     {
      "id": "yuko",
      "nameJa": "栗田ゆう子",
      "nameEn": "Yūko Kurita",
      "role": "パートナー"
     },
     {
      "id": "kaibara",
      "nameJa": "海原雄山",
      "nameEn": "Yūzan Kaibara",
      "role": "父"
     },
     {
      "id": "tomii",
      "nameJa": "富井富雄",
      "nameEn": "Tomio Tomii",
      "role": "副部長"
     },
     {
      "id": "mariko",
      "nameJa": "二木まり子",
      "nameEn": "Mariko Niki",
      "role": "同僚"
     }
    ],
    "edges": [
     {
      "a": "shiro",
      "b": "yuko",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "shiro",
      "b": "kaibara",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "shiro",
      "b": "tomii",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "yuko",
      "b": "tomii",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shiro",
      "b": "mariko",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "yuko",
      "b": "mariko",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Oishinbo"
   }
  },
  "garfield": {
   "titles": {
    "ja": "Garfield",
    "en": "Garfield"
   },
   "year": 1978,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "garfield",
      "nameJa": "ガーフィールド",
      "nameEn": "Garfield",
      "role": "主人公"
     },
     {
      "id": "odie",
      "nameJa": "オーディ",
      "nameEn": "Odie",
      "role": "同居犬"
     },
     {
      "id": "jon",
      "nameJa": "ジョン・アーバックル",
      "nameEn": "Jon Arbuckle",
      "role": "飼い主"
     },
     {
      "id": "nermal",
      "nameJa": "ナーマル",
      "nameEn": "Nermal",
      "role": "子猫"
     },
     {
      "id": "arlene",
      "nameJa": "アーリーン",
      "nameEn": "Arlene",
      "role": "恋人"
     },
     {
      "id": "pooky",
      "nameJa": "プーキー",
      "nameEn": "Pooky",
      "role": "テディベア"
     },
     {
      "id": "liz",
      "nameJa": "リズ・ウィルソン",
      "nameEn": "Liz Wilson",
      "role": "獣医"
     }
    ],
    "edges": [
     {
      "a": "garfield",
      "b": "odie",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "garfield",
      "b": "jon",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "garfield",
      "b": "nermal",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "garfield",
      "b": "arlene",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "garfield",
      "b": "pooky",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "jon",
      "b": "liz",
      "rel": "恋愛",
      "relEn": "romance"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Garfield_characters"
   }
  },
  "bleach": {
   "titles": {
    "ja": "BLEACH",
    "en": "BLEACH"
   },
   "year": 2001,
   "ids": {
    "kitsu": 37
   },
   "chart": {
    "nodes": [
     {
      "id": "ichigo",
      "nameJa": "黒崎一護",
      "nameEn": "Ichigo Kurosaki",
      "role": "主人公"
     },
     {
      "id": "rukia",
      "nameJa": "朽木ルキア",
      "nameEn": "Rukia Kuchiki",
      "role": "仲間"
     },
     {
      "id": "orihime",
      "nameJa": "井上織姫",
      "nameEn": "Orihime Inoue",
      "role": "仲間"
     },
     {
      "id": "uryu",
      "nameJa": "石田雨竜",
      "nameEn": "Uryū Ishida",
      "role": "ライバル"
     },
     {
      "id": "chad",
      "nameJa": "茶渡泰虎",
      "nameEn": "Yasutora Sado",
      "role": "親友"
     },
     {
      "id": "renji",
      "nameJa": "阿散井恋次",
      "nameEn": "Renji Abarai",
      "role": "ライバル"
     },
     {
      "id": "byakuya",
      "nameJa": "朽木白哉",
      "nameEn": "Byakuya Kuchiki",
      "role": "ルキアの義兄"
     },
     {
      "id": "kisuke",
      "nameJa": "浦原喜助",
      "nameEn": "Kisuke Urahara",
      "role": "師"
     },
     {
      "id": "yoruichi",
      "nameJa": "四楓院夜一",
      "nameEn": "Yoruichi Shihōin",
      "role": "師"
     },
     {
      "id": "aizen",
      "nameJa": "藍染惣右介",
      "nameEn": "Sōsuke Aizen",
      "role": "宿敵"
     }
    ],
    "edges": [
     {
      "a": "ichigo",
      "b": "rukia",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ichigo",
      "b": "orihime",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "ichigo",
      "b": "uryu",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "ichigo",
      "b": "chad",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ichigo",
      "b": "renji",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "rukia",
      "b": "renji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rukia",
      "b": "byakuya",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "ichigo",
      "b": "kisuke",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "kisuke",
      "b": "yoruichi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ichigo",
      "b": "aizen",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Bleach_characters"
   }
  },
  "kingdom": {
   "titles": {
    "ja": "キングダム",
    "en": "Kingdom"
   },
   "year": 2006,
   "ids": {
    "kitsu": 3480
   },
   "chart": {
    "nodes": [
     {
      "id": "xin",
      "nameJa": "信",
      "nameEn": "Xin",
      "role": "主人公"
     },
     {
      "id": "zheng",
      "nameJa": "嬴政",
      "nameEn": "Ying Zheng",
      "role": "秦王"
     },
     {
      "id": "piao",
      "nameJa": "漂",
      "nameEn": "Piao",
      "role": "親友"
     },
     {
      "id": "heliaodiao",
      "nameJa": "河了貂",
      "nameEn": "He Liao Diao",
      "role": "軍師"
     },
     {
      "id": "qianglei",
      "nameJa": "羌瘣",
      "nameEn": "Qiang Lei",
      "role": "仲間"
     },
     {
      "id": "wangqi",
      "nameJa": "王騎",
      "nameEn": "Wang Qi",
      "role": "大将軍"
     }
    ],
    "edges": [
     {
      "a": "xin",
      "b": "zheng",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "xin",
      "b": "piao",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "zheng",
      "b": "piao",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "xin",
      "b": "heliaodiao",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "xin",
      "b": "qianglei",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "xin",
      "b": "wangqi",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "zheng",
      "b": "wangqi",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Kingdom_(manga)"
   }
  },
  "hajime-no-ippo": {
   "titles": {
    "ja": "はじめの一歩",
    "en": "Hajime no Ippo"
   },
   "year": 1989,
   "ids": {
    "kitsu": 23
   },
   "chart": {
    "nodes": [
     {
      "id": "ippo",
      "nameJa": "幕之内一歩",
      "nameEn": "Ippo Makunouchi",
      "role": "主人公"
     },
     {
      "id": "miyata",
      "nameJa": "宮田一郎",
      "nameEn": "Ichiro Miyata",
      "role": "ライバル"
     },
     {
      "id": "takamura",
      "nameJa": "鷹村守",
      "nameEn": "Mamoru Takamura",
      "role": "先輩"
     },
     {
      "id": "kamogawa",
      "nameJa": "鴨川源二",
      "nameEn": "Genji Kamogawa",
      "role": "会長"
     },
     {
      "id": "kumi",
      "nameJa": "間柴久美",
      "nameEn": "Kumi Mashiba",
      "role": "恋人"
     },
     {
      "id": "mashiba",
      "nameJa": "間柴了",
      "nameEn": "Ryo Mashiba",
      "role": "久美の兄"
     },
     {
      "id": "sendo",
      "nameJa": "千堂武士",
      "nameEn": "Takeshi Sendo",
      "role": "ライバル"
     },
     {
      "id": "volg",
      "nameJa": "ヴォルグ・ザンギエフ",
      "nameEn": "Alexander Volg Zangief",
      "role": "ライバル"
     }
    ],
    "edges": [
     {
      "a": "ippo",
      "b": "miyata",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "ippo",
      "b": "takamura",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ippo",
      "b": "kamogawa",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "takamura",
      "b": "kamogawa",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "ippo",
      "b": "kumi",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "kumi",
      "b": "mashiba",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "ippo",
      "b": "mashiba",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "ippo",
      "b": "sendo",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "ippo",
      "b": "volg",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Hajime_no_Ippo_characters"
   }
  },
  "hokuto-no-ken": {
   "titles": {
    "ja": "北斗の拳",
    "en": "Fist of the North Star"
   },
   "year": 1983,
   "ids": {
    "kitsu": 2470
   },
   "chart": {
    "nodes": [
     {
      "id": "kenshiro",
      "nameJa": "ケンシロウ",
      "nameEn": "Kenshiro",
      "role": "主人公"
     },
     {
      "id": "yuria",
      "nameJa": "ユリア",
      "nameEn": "Yuria",
      "role": "恋人"
     },
     {
      "id": "toki",
      "nameJa": "トキ",
      "nameEn": "Toki",
      "role": "義兄"
     },
     {
      "id": "raoh",
      "nameJa": "ラオウ",
      "nameEn": "Raoh",
      "role": "義兄"
     },
     {
      "id": "jagi",
      "nameJa": "ジャギ",
      "nameEn": "Jagi",
      "role": "義兄"
     },
     {
      "id": "rei",
      "nameJa": "レイ",
      "nameEn": "Rei",
      "role": "盟友"
     },
     {
      "id": "mamiya",
      "nameJa": "マミーヤ",
      "nameEn": "Mamiya",
      "role": "仲間"
     },
     {
      "id": "lin",
      "nameJa": "リン",
      "nameEn": "Lin",
      "role": "仲間"
     },
     {
      "id": "bat",
      "nameJa": "バット",
      "nameEn": "Bat",
      "role": "仲間"
     },
     {
      "id": "shin",
      "nameJa": "シン",
      "nameEn": "Shin",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "kenshiro",
      "b": "yuria",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "kenshiro",
      "b": "toki",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "kenshiro",
      "b": "raoh",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "kenshiro",
      "b": "jagi",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "toki",
      "b": "raoh",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "kenshiro",
      "b": "rei",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rei",
      "b": "mamiya",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "kenshiro",
      "b": "lin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kenshiro",
      "b": "bat",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kenshiro",
      "b": "shin",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Fist_of_the_North_Star_characters"
   }
  },
  "baki": {
   "titles": {
    "ja": "グラップラー刃牙",
    "en": "Baki the Grappler"
   },
   "year": 1991,
   "ids": {
    "kitsu": 21437
   },
   "chart": {
    "nodes": [
     {
      "id": "baki",
      "nameJa": "範馬刃牙",
      "nameEn": "Baki Hanma",
      "role": "主人公"
     },
     {
      "id": "yujiro",
      "nameJa": "範馬勇次郎",
      "nameEn": "Yujiro Hanma",
      "role": "父"
     },
     {
      "id": "doppo",
      "nameJa": "愚地独歩",
      "nameEn": "Doppo Orochi",
      "role": "空手の達人"
     },
     {
      "id": "retsu",
      "nameJa": "烈海王",
      "nameEn": "Retsu Kaioh",
      "role": "ライバル"
     },
     {
      "id": "kaoru",
      "nameJa": "花山薫",
      "nameEn": "Kaoru Hanayama",
      "role": "ライバル"
     },
     {
      "id": "kozue",
      "nameJa": "松本梢江",
      "nameEn": "Kozue Matsumoto",
      "role": "恋人"
     }
    ],
    "edges": [
     {
      "a": "baki",
      "b": "yujiro",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "baki",
      "b": "doppo",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "baki",
      "b": "retsu",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "baki",
      "b": "kaoru",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "baki",
      "b": "kozue",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "yujiro",
      "b": "doppo",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Baki_the_Grappler"
   }
  },
  "touch": {
   "titles": {
    "ja": "タッチ",
    "en": "Touch"
   },
   "year": 1981,
   "ids": {
    "kitsu": 2207
   },
   "chart": {
    "nodes": [
     {
      "id": "tatsuya",
      "nameJa": "上杉達也",
      "nameEn": "Tatsuya Uesugi",
      "role": "主人公"
     },
     {
      "id": "kazuya",
      "nameJa": "上杉和也",
      "nameEn": "Kazuya Uesugi",
      "role": "双子の弟"
     },
     {
      "id": "minami",
      "nameJa": "浅倉南",
      "nameEn": "Minami Asakura",
      "role": "幼なじみ"
     },
     {
      "id": "harada",
      "nameJa": "原田正平",
      "nameEn": "Shohei Harada",
      "role": "友人"
     },
     {
      "id": "kuroki",
      "nameJa": "黒木武",
      "nameEn": "Takeshi Kuroki",
      "role": "野球部の先輩"
     },
     {
      "id": "nitta",
      "nameJa": "新田明男",
      "nameEn": "Akio Nitta",
      "role": "ライバル"
     }
    ],
    "edges": [
     {
      "a": "tatsuya",
      "b": "kazuya",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "tatsuya",
      "b": "minami",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "kazuya",
      "b": "minami",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "tatsuya",
      "b": "harada",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tatsuya",
      "b": "nitta",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Touch_(manga)"
   }
  },
  "tetsuwan-atom": {
   "titles": {
    "ja": "鉄腕アトム",
    "en": "Tetsuwan Atom"
   },
   "year": 1952,
   "ids": {
    "kitsu": 1607
   },
   "chart": {
    "nodes": [
     {
      "id": "atom",
      "nameJa": "アトム",
      "nameEn": "Astro Boy",
      "role": "主人公"
     },
     {
      "id": "uran",
      "nameJa": "ウラン",
      "nameEn": "Uran",
      "role": "妹"
     },
     {
      "id": "cobalt",
      "nameJa": "コバルト",
      "nameEn": "Cobalt",
      "role": "兄"
     },
     {
      "id": "chitan",
      "nameJa": "チータン",
      "nameEn": "Chi-Tan",
      "role": "弟"
     },
     {
      "id": "tenma",
      "nameJa": "天馬博士",
      "nameEn": "Dr. Tenma",
      "role": "生みの親"
     },
     {
      "id": "ochanomizu",
      "nameJa": "お茶の水博士",
      "nameEn": "Dr. Ochanomizu",
      "role": "育ての親"
     }
    ],
    "edges": [
     {
      "a": "atom",
      "b": "uran",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "atom",
      "b": "cobalt",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "atom",
      "b": "chitan",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "atom",
      "b": "tenma",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "atom",
      "b": "ochanomizu",
      "rel": "家族",
      "relEn": "family"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Astro_Boy"
   }
  },
  "kindaichi": {
   "titles": {
    "ja": "金田一少年の事件簿",
    "en": "The Kindaichi Case Files: File Series"
   },
   "year": 1992,
   "ids": {
    "kitsu": 890
   },
   "chart": {
    "nodes": [
     {
      "id": "hajime",
      "nameJa": "金田一一",
      "nameEn": "Hajime Kindaichi",
      "role": "主人公"
     },
     {
      "id": "miyuki",
      "nameJa": "七瀬美雪",
      "nameEn": "Miyuki Nanase",
      "role": "幼なじみ"
     },
     {
      "id": "akechi",
      "nameJa": "明智健悟",
      "nameEn": "Kengo Akechi",
      "role": "警部"
     },
     {
      "id": "saki",
      "nameJa": "佐木竜太",
      "nameEn": "Ryuta Saki",
      "role": "助手"
     }
    ],
    "edges": [
     {
      "a": "hajime",
      "b": "miyuki",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hajime",
      "b": "akechi",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "hajime",
      "b": "saki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "miyuki",
      "b": "saki",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/The_Kindaichi_Case_Files"
   }
  },
  "casper": {
   "titles": {
    "ja": "Casper the Friendly Ghost",
    "en": "Casper the Friendly Ghost"
   },
   "year": 1949,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "casper",
      "nameJa": "キャスパー",
      "nameEn": "Casper",
      "role": "主人公"
     },
     {
      "id": "wendy",
      "nameJa": "ウェンディ",
      "nameEn": "Wendy",
      "role": "友人"
     },
     {
      "id": "fatso",
      "nameJa": "ファッツォ",
      "nameEn": "Fatso",
      "role": "叔父"
     },
     {
      "id": "stretch",
      "nameJa": "ストレッチ",
      "nameEn": "Stretch",
      "role": "叔父"
     },
     {
      "id": "stinkie",
      "nameJa": "スティンキー",
      "nameEn": "Stinkie",
      "role": "叔父"
     },
     {
      "id": "kibosh",
      "nameJa": "カイボッシュ",
      "nameEn": "Kibosh",
      "role": "幽霊の王"
     }
    ],
    "edges": [
     {
      "a": "casper",
      "b": "fatso",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "casper",
      "b": "stretch",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "casper",
      "b": "stinkie",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "fatso",
      "b": "stretch",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "stretch",
      "b": "stinkie",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "casper",
      "b": "wendy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "casper",
      "b": "kibosh",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Ghostly_Trio"
   }
  },
  "fullmetal-alchemist": {
   "titles": {
    "ja": "鋼の錬金術師",
    "en": "Fullmetal Alchemist"
   },
   "year": 2001,
   "ids": {
    "kitsu": 66
   },
   "chart": {
    "nodes": [
     {
      "id": "edward",
      "nameJa": "エドワード・エルリック",
      "nameEn": "Edward Elric",
      "role": "主人公"
     },
     {
      "id": "alphonse",
      "nameJa": "アルフォンス・エルリック",
      "nameEn": "Alphonse Elric",
      "role": "弟"
     },
     {
      "id": "winry",
      "nameJa": "ウィンリィ・ロックベル",
      "nameEn": "Winry Rockbell",
      "role": "幼なじみ"
     },
     {
      "id": "roy",
      "nameJa": "ロイ・マスタング",
      "nameEn": "Roy Mustang",
      "role": "大佐"
     },
     {
      "id": "riza",
      "nameJa": "リザ・ホークアイ",
      "nameEn": "Riza Hawkeye",
      "role": "中尉"
     },
     {
      "id": "hughes",
      "nameJa": "マース・ヒューズ",
      "nameEn": "Maes Hughes",
      "role": "親友"
     },
     {
      "id": "hohenheim",
      "nameJa": "ヴァン・ホーエンハイム",
      "nameEn": "Van Hohenheim",
      "role": "父"
     },
     {
      "id": "scar",
      "nameJa": "スカー",
      "nameEn": "Scar",
      "role": "敵"
     },
     {
      "id": "lust",
      "nameJa": "ラスト",
      "nameEn": "Lust",
      "role": "敵"
     },
     {
      "id": "envy",
      "nameJa": "エンヴィー",
      "nameEn": "Envy",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "edward",
      "b": "alphonse",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "edward",
      "b": "winry",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "edward",
      "b": "roy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "roy",
      "b": "riza",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "roy",
      "b": "hughes",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "edward",
      "b": "hohenheim",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "alphonse",
      "b": "hohenheim",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "edward",
      "b": "scar",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "edward",
      "b": "lust",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "edward",
      "b": "envy",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Fullmetal_Alchemist"
   }
  },
  "captain-tsubasa": {
   "titles": {
    "ja": "キャプテン翼",
    "en": "Captain Tsubasa"
   },
   "year": 1981,
   "ids": {
    "kitsu": 3779
   },
   "chart": {
    "nodes": [
     {
      "id": "tsubasa",
      "nameJa": "大空翼",
      "nameEn": "Tsubasa Oozora",
      "role": "主人公"
     },
     {
      "id": "misaki",
      "nameJa": "岬太郎",
      "nameEn": "Taro Misaki",
      "role": "相棒"
     },
     {
      "id": "hyuga",
      "nameJa": "日向小次郎",
      "nameEn": "Kojiro Hyuga",
      "role": "ライバル"
     },
     {
      "id": "wakabayashi",
      "nameJa": "若林源三",
      "nameEn": "Genzo Wakabayashi",
      "role": "ライバル"
     },
     {
      "id": "roberto",
      "nameJa": "ロベルト本郷",
      "nameEn": "Roberto Hongo",
      "role": "師"
     },
     {
      "id": "sanae",
      "nameJa": "中沢早苗",
      "nameEn": "Sanae Nakazawa",
      "role": "恋人"
     },
     {
      "id": "ishizaki",
      "nameJa": "石崎了",
      "nameEn": "Ryo Ishizaki",
      "role": "親友"
     },
     {
      "id": "wakashimazu",
      "nameJa": "若島津健",
      "nameEn": "Ken Wakashimazu",
      "role": "ライバル"
     }
    ],
    "edges": [
     {
      "a": "tsubasa",
      "b": "misaki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tsubasa",
      "b": "hyuga",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "tsubasa",
      "b": "wakabayashi",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "tsubasa",
      "b": "roberto",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "tsubasa",
      "b": "sanae",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "tsubasa",
      "b": "ishizaki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hyuga",
      "b": "wakashimazu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tsubasa",
      "b": "wakashimazu",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Captain_Tsubasa"
   }
  },
  "sazae-san": {
   "titles": {
    "ja": "サザエさん",
    "en": "Sazae-san"
   },
   "year": 1946,
   "ids": {
    "kitsu": 23791
   },
   "chart": {
    "nodes": [
     {
      "id": "sazae",
      "nameJa": "フグ田サザエ",
      "nameEn": "Sazae Fuguta",
      "role": "主人公"
     },
     {
      "id": "masuo",
      "nameJa": "フグ田マスオ",
      "nameEn": "Masuo Fuguta",
      "role": "夫"
     },
     {
      "id": "tarao",
      "nameJa": "フグ田タラオ",
      "nameEn": "Tarao Fuguta",
      "role": "息子"
     },
     {
      "id": "katsuo",
      "nameJa": "磯野カツオ",
      "nameEn": "Katsuo Isono",
      "role": "弟"
     },
     {
      "id": "wakame",
      "nameJa": "磯野ワカメ",
      "nameEn": "Wakame Isono",
      "role": "妹"
     },
     {
      "id": "namihei",
      "nameJa": "磯野波平",
      "nameEn": "Namihei Isono",
      "role": "父"
     },
     {
      "id": "fune",
      "nameJa": "磯野フネ",
      "nameEn": "Fune Isono",
      "role": "母"
     },
     {
      "id": "norisuke",
      "nameJa": "波野ノリスケ",
      "nameEn": "Norisuke Namino",
      "role": "従兄弟"
     },
     {
      "id": "taiko",
      "nameJa": "波野タイ子",
      "nameEn": "Taiko Namino",
      "role": "ノリスケの妻"
     }
    ],
    "edges": [
     {
      "a": "sazae",
      "b": "masuo",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "sazae",
      "b": "tarao",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "masuo",
      "b": "tarao",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "sazae",
      "b": "katsuo",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "sazae",
      "b": "wakame",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "sazae",
      "b": "namihei",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "sazae",
      "b": "fune",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "namihei",
      "b": "fune",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "sazae",
      "b": "norisuke",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "norisuke",
      "b": "taiko",
      "rel": "恋愛",
      "relEn": "romance"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Sazae-san"
   }
  },
  "kinnikuman": {
   "titles": {
    "ja": "キン肉マン",
    "en": "Muscleman"
   },
   "year": 1979,
   "ids": {
    "kitsu": 6011
   },
   "chart": {
    "nodes": [
     {
      "id": "kinnikuman",
      "nameJa": "キン肉マン",
      "nameEn": "Kinnikuman",
      "role": "主人公"
     },
     {
      "id": "meat",
      "nameJa": "ミートくん",
      "nameEn": "Meat Alexandria",
      "role": "相棒"
     },
     {
      "id": "terryman",
      "nameJa": "テリーマン",
      "nameEn": "Terryman",
      "role": "盟友"
     },
     {
      "id": "robin",
      "nameJa": "ロビンマスク",
      "nameEn": "Robin Mask",
      "role": "盟友"
     },
     {
      "id": "ramenman",
      "nameJa": "ラーメンマン",
      "nameEn": "Ramenman",
      "role": "盟友"
     },
     {
      "id": "warsman",
      "nameJa": "ウォーズマン",
      "nameEn": "Warsman",
      "role": "盟友"
     },
     {
      "id": "brocken",
      "nameJa": "ブロッケンJr.",
      "nameEn": "Brocken Jr.",
      "role": "盟友"
     },
     {
      "id": "buffaloman",
      "nameJa": "バッファローマン",
      "nameEn": "Buffaloman",
      "role": "元敵"
     }
    ],
    "edges": [
     {
      "a": "kinnikuman",
      "b": "meat",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kinnikuman",
      "b": "terryman",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kinnikuman",
      "b": "robin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kinnikuman",
      "b": "ramenman",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kinnikuman",
      "b": "warsman",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kinnikuman",
      "b": "brocken",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kinnikuman",
      "b": "buffaloman",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Kinnikuman_characters"
   }
  },
  "vagabond": {
   "titles": {
    "ja": "バガボンド",
    "en": "Vagabond"
   },
   "year": 1998,
   "ids": {
    "kitsu": 1482
   },
   "chart": {
    "nodes": [
     {
      "id": "musashi",
      "nameJa": "宮本武蔵",
      "nameEn": "Miyamoto Musashi",
      "role": "主人公"
     },
     {
      "id": "kojiro",
      "nameJa": "佐々木小次郎",
      "nameEn": "Sasaki Kojirō",
      "role": "宿敵"
     },
     {
      "id": "takuan",
      "nameJa": "沢庵宗彭",
      "nameEn": "Takuan Sōhō",
      "role": "師"
     },
     {
      "id": "otsu",
      "nameJa": "おつう",
      "nameEn": "Otsū",
      "role": "想い人"
     },
     {
      "id": "matahachi",
      "nameJa": "本位田又八",
      "nameEn": "Matahachi Honiden",
      "role": "幼なじみ"
     },
     {
      "id": "baiken",
      "nameJa": "宍戸梅軒",
      "nameEn": "Baiken Shishido",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "musashi",
      "b": "kojiro",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "musashi",
      "b": "takuan",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "musashi",
      "b": "otsu",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "otsu",
      "b": "matahachi",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "musashi",
      "b": "matahachi",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "musashi",
      "b": "baiken",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Vagabond_(manga)"
   }
  },
  "tokyo-revengers": {
   "titles": {
    "ja": "東京卍リベンジャーズ",
    "en": "Tokyo Revengers"
   },
   "year": 2017,
   "ids": {
    "kitsu": 40278
   },
   "chart": {
    "nodes": [
     {
      "id": "takemichi",
      "nameJa": "花垣武道",
      "nameEn": "Takemichi Hanagaki",
      "role": "主人公"
     },
     {
      "id": "mikey",
      "nameJa": "佐野万次郎",
      "nameEn": "Manjiro Sano",
      "role": "総長"
     },
     {
      "id": "draken",
      "nameJa": "龍宮寺堅",
      "nameEn": "Ken Ryuguji",
      "role": "副総長"
     },
     {
      "id": "baji",
      "nameJa": "場地圭介",
      "nameEn": "Keisuke Baji",
      "role": "壱番隊隊長"
     },
     {
      "id": "chifuyu",
      "nameJa": "松野千冬",
      "nameEn": "Chifuyu Matsuno",
      "role": "仲間"
     },
     {
      "id": "mitsuya",
      "nameJa": "三ツ谷隆",
      "nameEn": "Takashi Mitsuya",
      "role": "弐番隊隊長"
     },
     {
      "id": "hinata",
      "nameJa": "橘日向",
      "nameEn": "Hinata Tachibana",
      "role": "恋人"
     },
     {
      "id": "naoto",
      "nameJa": "橘直人",
      "nameEn": "Naoto Tachibana",
      "role": "日向の弟"
     },
     {
      "id": "kisaki",
      "nameJa": "稀咲鉄太",
      "nameEn": "Tetta Kisaki",
      "role": "敵"
     }
    ],
    "edges": [
     {
      "a": "takemichi",
      "b": "mikey",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "mikey",
      "b": "draken",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "takemichi",
      "b": "baji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "takemichi",
      "b": "chifuyu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "baji",
      "b": "chifuyu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "takemichi",
      "b": "mitsuya",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "takemichi",
      "b": "hinata",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hinata",
      "b": "naoto",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "takemichi",
      "b": "naoto",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "takemichi",
      "b": "kisaki",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "mikey",
      "b": "kisaki",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Tokyo_Revengers"
   }
  },
  "sangokushi": {
   "titles": {
    "ja": "三国志",
    "en": "Romance of the Three Kingdoms"
   },
   "year": 1971,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "liu-bei",
      "nameJa": "劉備",
      "nameEn": "Liu Bei",
      "role": "主人公・蜀漢の昭烈帝"
     },
     {
      "id": "guan-yu",
      "nameJa": "関羽",
      "nameEn": "Guan Yu",
      "role": "義兄弟・武将"
     },
     {
      "id": "zhang-fei",
      "nameJa": "張飛",
      "nameEn": "Zhang Fei",
      "role": "義兄弟・武将"
     },
     {
      "id": "zhuge-liang",
      "nameJa": "諸葛亮",
      "nameEn": "Zhuge Liang",
      "role": "軍師"
     },
     {
      "id": "zhao-yun",
      "nameJa": "趙雲",
      "nameEn": "Zhao Yun",
      "role": "武将"
     },
     {
      "id": "cao-cao",
      "nameJa": "曹操",
      "nameEn": "Cao Cao",
      "role": "魏の創始者"
     },
     {
      "id": "sun-quan",
      "nameJa": "孫権",
      "nameEn": "Sun Quan",
      "role": "呉の大帝"
     },
     {
      "id": "zhou-yu",
      "nameJa": "周瑜",
      "nameEn": "Zhou Yu",
      "role": "呉の都督"
     },
     {
      "id": "lu-bu",
      "nameJa": "呂布",
      "nameEn": "Lu Bu",
      "role": "最強の武将"
     },
     {
      "id": "diaochan",
      "nameJa": "貂蝉",
      "nameEn": "Diaochan",
      "role": "絶世の美女"
     }
    ],
    "edges": [
     {
      "a": "liu-bei",
      "b": "guan-yu",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "liu-bei",
      "b": "zhang-fei",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "guan-yu",
      "b": "zhang-fei",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "liu-bei",
      "b": "zhuge-liang",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "liu-bei",
      "b": "zhao-yun",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "liu-bei",
      "b": "cao-cao",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "liu-bei",
      "b": "sun-quan",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "sun-quan",
      "b": "zhou-yu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "cao-cao",
      "b": "sun-quan",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "liu-bei",
      "b": "lu-bu",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "lu-bu",
      "b": "diaochan",
      "rel": "恋愛",
      "relEn": "romance"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Sangokushi_(manga)"
   }
  },
  "gintama": {
   "titles": {
    "ja": "銀魂",
    "en": "Gin Tama"
   },
   "year": 2003,
   "ids": {
    "kitsu": 116
   },
   "chart": {
    "nodes": [
     {
      "id": "gintoki",
      "nameJa": "坂田銀時",
      "nameEn": "Gintoki Sakata",
      "role": "主人公・万事屋"
     },
     {
      "id": "shinpachi",
      "nameJa": "志村新八",
      "nameEn": "Shinpachi Shimura",
      "role": "万事屋"
     },
     {
      "id": "kagura",
      "nameJa": "神楽",
      "nameEn": "Kagura",
      "role": "万事屋"
     },
     {
      "id": "sadaharu",
      "nameJa": "定春",
      "nameEn": "Sadaharu",
      "role": "万事屋の犬神"
     },
     {
      "id": "katsura",
      "nameJa": "桂小太郎",
      "nameEn": "Kotaro Katsura",
      "role": "攘夷志士"
     },
     {
      "id": "takasugi",
      "nameJa": "高杉晋助",
      "nameEn": "Shinsuke Takasugi",
      "role": "鬼兵隊総督"
     },
     {
      "id": "hijikata",
      "nameJa": "土方十四郎",
      "nameEn": "Toshiro Hijikata",
      "role": "真選組副長"
     },
     {
      "id": "okita",
      "nameJa": "沖田総悟",
      "nameEn": "Sougo Okita",
      "role": "真選組一番隊隊長"
     },
     {
      "id": "kondo",
      "nameJa": "近藤勲",
      "nameEn": "Isao Kondo",
      "role": "真選組局長"
     },
     {
      "id": "tae",
      "nameJa": "志村妙",
      "nameEn": "Tae Shimura",
      "role": "新八の姉"
     }
    ],
    "edges": [
     {
      "a": "gintoki",
      "b": "shinpachi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "gintoki",
      "b": "kagura",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shinpachi",
      "b": "kagura",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "gintoki",
      "b": "sadaharu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "shinpachi",
      "b": "tae",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "gintoki",
      "b": "katsura",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "gintoki",
      "b": "takasugi",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "gintoki",
      "b": "hijikata",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "hijikata",
      "b": "okita",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hijikata",
      "b": "kondo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kagura",
      "b": "okita",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Gintama_characters"
   }
  },
  "fairy-tail": {
   "titles": {
    "ja": "FAIRY TAIL+",
    "en": "Fairy Tail Plus"
   },
   "year": 2006,
   "ids": {
    "kitsu": 26002
   },
   "chart": {
    "nodes": [
     {
      "id": "natsu",
      "nameJa": "ナツ・ドラグニル",
      "nameEn": "Natsu Dragneel",
      "role": "主人公・滅竜魔導士"
     },
     {
      "id": "lucy",
      "nameJa": "ルーシィ・ハートフィリア",
      "nameEn": "Lucy Heartfilia",
      "role": "星霊魔導士"
     },
     {
      "id": "happy",
      "nameJa": "ハッピー",
      "nameEn": "Happy",
      "role": "エクシード"
     },
     {
      "id": "erza",
      "nameJa": "エルザ・スカーレット",
      "nameEn": "Erza Scarlet",
      "role": "S級魔導士"
     },
     {
      "id": "gray",
      "nameJa": "グレイ・フルバスター",
      "nameEn": "Gray Fullbuster",
      "role": "氷の造形魔導士"
     },
     {
      "id": "wendy",
      "nameJa": "ウェンディ・マーベル",
      "nameEn": "Wendy Marvell",
      "role": "天空の滅竜魔導士"
     },
     {
      "id": "juvia",
      "nameJa": "ジュビア・ロクサー",
      "nameEn": "Juvia Lockser",
      "role": "水の魔導士"
     },
     {
      "id": "gajeel",
      "nameJa": "ガジル・レッドフォックス",
      "nameEn": "Gajeel Redfox",
      "role": "鉄の滅竜魔導士"
     },
     {
      "id": "laxus",
      "nameJa": "ラクサス・ドレアー",
      "nameEn": "Laxus Dreyar",
      "role": "雷の滅竜魔導士"
     },
     {
      "id": "makarov",
      "nameJa": "マカロフ・ドレアー",
      "nameEn": "Makarov Dreyar",
      "role": "ギルドマスター"
     },
     {
      "id": "zeref",
      "nameJa": "ゼレフ・ドラグニル",
      "nameEn": "Zeref Dragneel",
      "role": "黒魔導士"
     }
    ],
    "edges": [
     {
      "a": "natsu",
      "b": "lucy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "natsu",
      "b": "happy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "lucy",
      "b": "happy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "natsu",
      "b": "erza",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "natsu",
      "b": "gray",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "gray",
      "b": "juvia",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "natsu",
      "b": "wendy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "natsu",
      "b": "gajeel",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "natsu",
      "b": "laxus",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "makarov",
      "b": "laxus",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "natsu",
      "b": "zeref",
      "rel": "家族",
      "relEn": "family"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Fairy_Tail_characters"
   }
  },
  "rurouni-kenshin": {
   "titles": {
    "ja": "るろうに剣心 -明治剣客浪漫譚-",
    "en": "Rurouni Kenshin: Meiji Swordsman Romantic Story"
   },
   "year": 1994,
   "ids": {
    "kitsu": 60
   },
   "chart": {
    "nodes": [
     {
      "id": "kenshin",
      "nameJa": "緋村剣心",
      "nameEn": "Kenshin Himura",
      "role": "主人公・流浪人"
     },
     {
      "id": "kaoru",
      "nameJa": "神谷薫",
      "nameEn": "Kaoru Kamiya",
      "role": "神谷活心流師範代"
     },
     {
      "id": "sanosuke",
      "nameJa": "相楽左之助",
      "nameEn": "Sanosuke Sagara",
      "role": "喧嘩屋"
     },
     {
      "id": "yahiko",
      "nameJa": "明神弥彦",
      "nameEn": "Yahiko Myojin",
      "role": "薫の弟子"
     },
     {
      "id": "megumi",
      "nameJa": "高荷恵",
      "nameEn": "Megumi Takani",
      "role": "女医"
     },
     {
      "id": "aoshi",
      "nameJa": "四乃森蒼紫",
      "nameEn": "Aoshi Shinomori",
      "role": "御庭番衆御頭"
     },
     {
      "id": "shishio",
      "nameJa": "志々雄真実",
      "nameEn": "Makoto Shishio",
      "role": "影の人斬り"
     },
     {
      "id": "saito",
      "nameJa": "斎藤一",
      "nameEn": "Hajime Saito",
      "role": "元新選組三番隊組長"
     },
     {
      "id": "misao",
      "nameJa": "巻町操",
      "nameEn": "Misao Makimachi",
      "role": "御庭番衆"
     },
     {
      "id": "tomoe",
      "nameJa": "雪代巴",
      "nameEn": "Tomoe Yukishiro",
      "role": "剣心の亡き妻"
     }
    ],
    "edges": [
     {
      "a": "kenshin",
      "b": "kaoru",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "kenshin",
      "b": "sanosuke",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kenshin",
      "b": "yahiko",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "kaoru",
      "b": "yahiko",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "kenshin",
      "b": "megumi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kenshin",
      "b": "aoshi",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "kenshin",
      "b": "shishio",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "kenshin",
      "b": "saito",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "aoshi",
      "b": "misao",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kenshin",
      "b": "tomoe",
      "rel": "恋愛",
      "relEn": "romance"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Rurouni_Kenshin_characters"
   }
  },
  "major": {
   "titles": {
    "ja": "MAJOR",
    "en": "Major"
   },
   "year": 1994,
   "ids": {
    "kitsu": 20820
   },
   "chart": {
    "nodes": [
     {
      "id": "goro",
      "nameJa": "茂野吾郎",
      "nameEn": "Goro Shigeno",
      "role": "主人公・投手"
     },
     {
      "id": "shigeharu",
      "nameJa": "本田茂治",
      "nameEn": "Shigeharu Honda",
      "role": "父・プロ野球選手"
     },
     {
      "id": "chiaki",
      "nameJa": "本田千秋",
      "nameEn": "Chiaki Honda",
      "role": "母"
     },
     {
      "id": "momoko",
      "nameJa": "茂野桃子",
      "nameEn": "Momoko Shigeno",
      "role": "養母"
     },
     {
      "id": "hideki",
      "nameJa": "茂野英毅",
      "nameEn": "Hideki Shigeno",
      "role": "養父"
     },
     {
      "id": "toshiya",
      "nameJa": "佐藤寿也",
      "nameEn": "Toshiya Sato",
      "role": "幼なじみ・捕手"
     },
     {
      "id": "kaoru",
      "nameJa": "清水薫",
      "nameEn": "Kaoru Shimizu",
      "role": "幼なじみ"
     },
     {
      "id": "gibson",
      "nameJa": "ジョー・ギブソン",
      "nameEn": "Joe Gibson",
      "role": "メジャーリーガー"
     },
     {
      "id": "sawamura",
      "nameJa": "沢村涼太",
      "nameEn": "Ryota Sawamura",
      "role": "チームメイト"
     },
     {
      "id": "komori",
      "nameJa": "小森大介",
      "nameEn": "Daisuke Komori",
      "role": "捕手"
     }
    ],
    "edges": [
     {
      "a": "goro",
      "b": "shigeharu",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "goro",
      "b": "chiaki",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "goro",
      "b": "momoko",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "goro",
      "b": "hideki",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "goro",
      "b": "toshiya",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "goro",
      "b": "kaoru",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "shigeharu",
      "b": "gibson",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "goro",
      "b": "gibson",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "goro",
      "b": "sawamura",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "goro",
      "b": "komori",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Major_(manga)"
   }
  },
  "blue-lock": {
   "titles": {
    "ja": "ブルーロック",
    "en": "Blue Lock"
   },
   "year": 2018,
   "ids": {
    "kitsu": 53928
   },
   "chart": {
    "nodes": [
     {
      "id": "isagi",
      "nameJa": "潔世一",
      "nameEn": "Yoichi Isagi",
      "role": "主人公"
     },
     {
      "id": "bachira",
      "nameJa": "蜂楽廻",
      "nameEn": "Meguru Bachira",
      "role": "ドリブラー"
     },
     {
      "id": "kunigami",
      "nameJa": "國神錬介",
      "nameEn": "Rensuke Kunigami",
      "role": "ストライカー"
     },
     {
      "id": "chigiri",
      "nameJa": "千切豹馬",
      "nameEn": "Hyoma Chigiri",
      "role": "快足のストライカー"
     },
     {
      "id": "baro",
      "nameJa": "馬狼照英",
      "nameEn": "Shoei Baro",
      "role": "王様"
     },
     {
      "id": "nagi",
      "nameJa": "凪誠士郎",
      "nameEn": "Seishiro Nagi",
      "role": "天才"
     },
     {
      "id": "reo",
      "nameJa": "御影玲王",
      "nameEn": "Reo Mikage",
      "role": "御曹司"
     },
     {
      "id": "rin",
      "nameJa": "糸師凛",
      "nameEn": "Rin Itoshi",
      "role": "ブルーロック最上位"
     },
     {
      "id": "sae",
      "nameJa": "糸師冴",
      "nameEn": "Sae Itoshi",
      "role": "凛の兄・天才MF"
     },
     {
      "id": "ego",
      "nameJa": "絵心甚八",
      "nameEn": "Jinpachi Ego",
      "role": "ブルーロック主宰"
     }
    ],
    "edges": [
     {
      "a": "isagi",
      "b": "bachira",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "isagi",
      "b": "kunigami",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "isagi",
      "b": "chigiri",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "isagi",
      "b": "baro",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "isagi",
      "b": "nagi",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "nagi",
      "b": "reo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "isagi",
      "b": "rin",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "rin",
      "b": "sae",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "isagi",
      "b": "ego",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "isagi",
      "b": "sae",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Blue_Lock_characters"
   }
  },
  "tensei-shitara-slime-datta-ken": {
   "titles": {
    "ja": "転生したらスライムだった件",
    "en": "That Time I Got Reincarnated as a Slime"
   },
   "year": 2015,
   "ids": {
    "kitsu": 35483
   },
   "chart": {
    "nodes": [
     {
      "id": "rimuru",
      "nameJa": "リムル・テンペスト",
      "nameEn": "Rimuru Tempest",
      "role": "主人公・魔王"
     },
     {
      "id": "veldora",
      "nameJa": "ヴェルドラ・テンペスト",
      "nameEn": "Veldora Tempest",
      "role": "暴風竜"
     },
     {
      "id": "shizue",
      "nameJa": "井沢静江",
      "nameEn": "Shizue Izawa",
      "role": "勇者・リムルの運命の人"
     },
     {
      "id": "benimaru",
      "nameJa": "ベニマル",
      "nameEn": "Benimaru",
      "role": "侍大将"
     },
     {
      "id": "shuna",
      "nameJa": "シュナ",
      "nameEn": "Shuna",
      "role": "ベニマルの妹・巫女"
     },
     {
      "id": "shion",
      "nameJa": "シオン",
      "nameEn": "Shion",
      "role": "秘書"
     },
     {
      "id": "souei",
      "nameJa": "ソウエイ",
      "nameEn": "Souei",
      "role": "諜報員"
     },
     {
      "id": "hakuro",
      "nameJa": "ハクロウ",
      "nameEn": "Hakuro",
      "role": "剣術指南"
     },
     {
      "id": "diablo",
      "nameJa": "ディアブロ",
      "nameEn": "Diablo",
      "role": "原初の黒"
     },
     {
      "id": "milim",
      "nameJa": "ミリム・ナーヴァ",
      "nameEn": "Milim Nava",
      "role": "魔王"
     }
    ],
    "edges": [
     {
      "a": "rimuru",
      "b": "veldora",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rimuru",
      "b": "shizue",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rimuru",
      "b": "benimaru",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "benimaru",
      "b": "shuna",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "rimuru",
      "b": "shuna",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rimuru",
      "b": "shion",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rimuru",
      "b": "souei",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rimuru",
      "b": "hakuro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rimuru",
      "b": "diablo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "rimuru",
      "b": "milim",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_That_Time_I_Got_Reincarnated_as_a_Slime_characters"
   }
  },
  "hana-yori-dango": {
   "titles": {
    "ja": "花より男子",
    "en": "Boys Over Flowers"
   },
   "year": 1992,
   "ids": {
    "kitsu": 1908
   },
   "chart": {
    "nodes": [
     {
      "id": "tsukushi",
      "nameJa": "牧野つくし",
      "nameEn": "Tsukushi Makino",
      "role": "主人公"
     },
     {
      "id": "tsukasa",
      "nameJa": "道明寺司",
      "nameEn": "Tsukasa Domyoji",
      "role": "F4リーダー"
     },
     {
      "id": "rui",
      "nameJa": "花沢類",
      "nameEn": "Rui Hanazawa",
      "role": "F4"
     },
     {
      "id": "sojiro",
      "nameJa": "西門総二郎",
      "nameEn": "Sojiro Nishikado",
      "role": "F4"
     },
     {
      "id": "akira",
      "nameJa": "美作あきら",
      "nameEn": "Akira Mimasaka",
      "role": "F4"
     },
     {
      "id": "shizuka",
      "nameJa": "藤堂静",
      "nameEn": "Shizuka Todo",
      "role": "類の初恋の人"
     },
     {
      "id": "tsubaki",
      "nameJa": "道明寺椿",
      "nameEn": "Tsubaki Domyoji",
      "role": "司の姉"
     },
     {
      "id": "kaede",
      "nameJa": "道明寺楓",
      "nameEn": "Kaede Domyoji",
      "role": "司の母"
     },
     {
      "id": "yuki",
      "nameJa": "松岡優紀",
      "nameEn": "Yuki Matsuoka",
      "role": "つくしの親友"
     }
    ],
    "edges": [
     {
      "a": "tsukushi",
      "b": "tsukasa",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "tsukushi",
      "b": "rui",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "rui",
      "b": "shizuka",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "tsukasa",
      "b": "rui",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tsukasa",
      "b": "sojiro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tsukasa",
      "b": "akira",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tsukasa",
      "b": "tsubaki",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "tsukasa",
      "b": "kaede",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "tsukushi",
      "b": "yuki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tsukushi",
      "b": "kaede",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Boys_Over_Flowers"
   }
  },
  "tennis-no-oujisama": {
   "titles": {
    "ja": "テニスの王子様",
    "en": "Tennis no Ouji-sama"
   },
   "year": 1999,
   "ids": {
    "kitsu": 128
   },
   "chart": {
    "nodes": [
     {
      "id": "ryoma",
      "nameJa": "越前リョーマ",
      "nameEn": "Ryoma Echizen",
      "role": "主人公"
     },
     {
      "id": "tezuka",
      "nameJa": "手塚国光",
      "nameEn": "Kunimitsu Tezuka",
      "role": "青学部長"
     },
     {
      "id": "fuji",
      "nameJa": "不二周助",
      "nameEn": "Shusuke Fuji",
      "role": "天才"
     },
     {
      "id": "kikumaru",
      "nameJa": "菊丸英二",
      "nameEn": "Eiji Kikumaru",
      "role": "ゴールデンペア"
     },
     {
      "id": "oishi",
      "nameJa": "大石秀一郎",
      "nameEn": "Shuichiro Oishi",
      "role": "青学副部長"
     },
     {
      "id": "kawamura",
      "nameJa": "河村隆",
      "nameEn": "Takashi Kawamura",
      "role": "パワープレイヤー"
     },
     {
      "id": "inui",
      "nameJa": "乾貞治",
      "nameEn": "Sadaharu Inui",
      "role": "データテニス"
     },
     {
      "id": "kaidoh",
      "nameJa": "海堂薫",
      "nameEn": "Kaoru Kaido",
      "role": "スネーク"
     },
     {
      "id": "momoshiro",
      "nameJa": "桃城武",
      "nameEn": "Takeshi Momoshiro",
      "role": "パワープレイヤー"
     },
     {
      "id": "atobe",
      "nameJa": "跡部景吾",
      "nameEn": "Keigo Atobe",
      "role": "氷帝部長"
     },
     {
      "id": "nanjiro",
      "nameJa": "越前南次郎",
      "nameEn": "Nanjiro Echizen",
      "role": "リョーマの父"
     }
    ],
    "edges": [
     {
      "a": "ryoma",
      "b": "tezuka",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "ryoma",
      "b": "fuji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ryoma",
      "b": "momoshiro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ryoma",
      "b": "kaidoh",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "oishi",
      "b": "kikumaru",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ryoma",
      "b": "atobe",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "ryoma",
      "b": "nanjiro",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "tezuka",
      "b": "fuji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "tezuka",
      "b": "atobe",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "momoshiro",
      "b": "kaidoh",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_The_Prince_of_Tennis_characters"
   }
  },
  "rokudenashi-blues": {
   "titles": {
    "ja": "ろくでなしBLUES",
    "en": "Good-For-Nothing Blues"
   },
   "year": 1988,
   "ids": {
    "kitsu": 9613
   },
   "chart": {
    "nodes": [
     {
      "id": "taison",
      "nameJa": "前田太尊",
      "nameEn": "Taison Maeda",
      "role": "主人公・四天王"
     },
     {
      "id": "yoneji",
      "nameJa": "沢村米示",
      "nameEn": "Yoneji Sawamura",
      "role": "親友"
     },
     {
      "id": "katsuji",
      "nameJa": "山下勝嗣",
      "nameEn": "Katsuji Yamashita",
      "role": "親友"
     },
     {
      "id": "chiaki",
      "nameJa": "七瀬千秋",
      "nameEn": "Chiaki Nanase",
      "role": "ヒロイン"
     },
     {
      "id": "hatanaka",
      "nameJa": "畑中優太郎",
      "nameEn": "Yutaro Hatanaka",
      "role": "ボクサー"
     },
     {
      "id": "onizuka",
      "nameJa": "鬼塚",
      "nameEn": "Onizuka",
      "role": "四天王・渋谷"
     },
     {
      "id": "yakushiji",
      "nameJa": "薬師寺",
      "nameEn": "Yakushiji",
      "role": "四天王・浅草"
     },
     {
      "id": "kasai",
      "nameJa": "葛西",
      "nameEn": "Kasai",
      "role": "四天王・池袋"
     }
    ],
    "edges": [
     {
      "a": "taison",
      "b": "yoneji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "taison",
      "b": "katsuji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "yoneji",
      "b": "katsuji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "taison",
      "b": "chiaki",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "chiaki",
      "b": "yakushiji",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "taison",
      "b": "onizuka",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "taison",
      "b": "kasai",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "taison",
      "b": "yakushiji",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "taison",
      "b": "hatanaka",
      "rel": "ライバル",
      "relEn": "rival"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Rokudenashi_Blues"
   }
  },
  "gatchaman": {
   "titles": {
    "ja": "科学忍者隊ガッチャマン",
    "en": "Science Ninja Team Gatchaman"
   },
   "year": 1972,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "ken",
      "nameJa": "鷲尾健",
      "nameEn": "Ken Washio",
      "role": "リーダー・大鷲の健"
     },
     {
      "id": "joe",
      "nameJa": "コンドルのジョー",
      "nameEn": "Joe Asakura",
      "role": "サブリーダー"
     },
     {
      "id": "jun",
      "nameJa": "白鳥のジュン",
      "nameEn": "Jun",
      "role": "紅一点"
     },
     {
      "id": "jinpei",
      "nameJa": "燕の甚平",
      "nameEn": "Jinpei",
      "role": "最年少"
     },
     {
      "id": "ryu",
      "nameJa": "みみずくの竜",
      "nameEn": "Ryu Nakanishi",
      "role": "ゴッドフェニックス操縦士"
     },
     {
      "id": "nambu",
      "nameJa": "南部考三郎",
      "nameEn": "Kozaburo Nambu",
      "role": "博士・司令"
     },
     {
      "id": "katse",
      "nameJa": "ベルク・カッツェ",
      "nameEn": "Berg Katse",
      "role": "ギャラクター幹部"
     },
     {
      "id": "sosai-x",
      "nameJa": "総裁X",
      "nameEn": "Sosai X",
      "role": "ギャラクターの首領"
     }
    ],
    "edges": [
     {
      "a": "ken",
      "b": "joe",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ken",
      "b": "jun",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ken",
      "b": "jinpei",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ken",
      "b": "ryu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ken",
      "b": "nambu",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "ken",
      "b": "katse",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "katse",
      "b": "sosai-x",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "joe",
      "b": "jun",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Science_Ninja_Team_Gatchaman"
   }
  },
  "future-boy-conan": {
   "titles": {
    "ja": "未来少年コナン",
    "en": "Future Boy Conan"
   },
   "year": 1978,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "conan",
      "nameJa": "コナン",
      "nameEn": "Conan",
      "role": "主人公"
     },
     {
      "id": "lana",
      "nameJa": "ラナ",
      "nameEn": "Lana",
      "role": "ヒロイン"
     },
     {
      "id": "jimsy",
      "nameJa": "ジムシー",
      "nameEn": "Jimsy",
      "role": "相棒"
     },
     {
      "id": "lao",
      "nameJa": "ラオ博士",
      "nameEn": "Briac Lao",
      "role": "ラナの祖父・科学者"
     },
     {
      "id": "monsley",
      "nameJa": "モンスリー",
      "nameEn": "Monsley",
      "role": "インダストリア行政局長代理"
     },
     {
      "id": "lepka",
      "nameJa": "レプカ",
      "nameEn": "Lepka",
      "role": "インダストリア行政局長"
     },
     {
      "id": "dyce",
      "nameJa": "ダイス",
      "nameEn": "Dyce",
      "role": "バラクーダ号船長"
     }
    ],
    "edges": [
     {
      "a": "conan",
      "b": "lana",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "jimsy",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "lana",
      "b": "lao",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "conan",
      "b": "lao",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "conan",
      "b": "monsley",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "conan",
      "b": "lepka",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "conan",
      "b": "dyce",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "monsley",
      "b": "lepka",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Future_Boy_Conan"
   }
  },
  "macross": {
   "titles": {
    "ja": "超時空要塞マクロス",
    "en": "Super Dimension Fortress Macross"
   },
   "year": 1982,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "hikaru",
      "nameJa": "一条輝",
      "nameEn": "Hikaru Ichijyo",
      "role": "主人公・バルキリー隊長"
     },
     {
      "id": "minmay",
      "nameJa": "リン・ミンメイ",
      "nameEn": "Lynn Minmay",
      "role": "歌手"
     },
     {
      "id": "misa",
      "nameJa": "早瀬未沙",
      "nameEn": "Misa Hayase",
      "role": "マクロス航宙艦長代理"
     },
     {
      "id": "roy",
      "nameJa": "ロイ・フォッカー",
      "nameEn": "Roy Focker",
      "role": "スカル小隊隊長"
     },
     {
      "id": "claudia",
      "nameJa": "クローディア・ラサール",
      "nameEn": "Claudia LaSalle",
      "role": "オペレーター"
     },
     {
      "id": "global",
      "nameJa": "ブルーノ・グローバル",
      "nameEn": "Bruno Global",
      "role": "マクロス艦長"
     },
     {
      "id": "max",
      "nameJa": "マクシミリアン・ジーナス",
      "nameEn": "Maximilian Jenius",
      "role": "天才パイロット"
     },
     {
      "id": "milia",
      "nameJa": "ミリア・ファリーナ",
      "nameEn": "Milia Fallyna",
      "role": "ゼントラーディのエース"
     },
     {
      "id": "quamzin",
      "nameJa": "カムジン・クラヴシェラ",
      "nameEn": "Quamzin Kravshera",
      "role": "ゼントラーディ指揮官"
     }
    ],
    "edges": [
     {
      "a": "hikaru",
      "b": "minmay",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hikaru",
      "b": "misa",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hikaru",
      "b": "roy",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "roy",
      "b": "claudia",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hikaru",
      "b": "global",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "max",
      "b": "milia",
      "rel": "恋愛",
      "relEn": "romance"
     },
     {
      "a": "hikaru",
      "b": "max",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "milia",
      "b": "quamzin",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "hikaru",
      "b": "quamzin",
      "rel": "敵対",
      "relEn": "enemy"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Macross_characters"
   }
  },
  "patlabor": {
   "titles": {
    "ja": "機動警察パトレイバー",
    "en": "Patlabor: The TV Series"
   },
   "year": 1989,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "noa",
      "nameJa": "泉野明",
      "nameEn": "Noa Izumi",
      "role": "主人公・特車二課パイロット"
     },
     {
      "id": "asuma",
      "nameJa": "篠原遊馬",
      "nameEn": "Asuma Shinohara",
      "role": "指揮担当"
     },
     {
      "id": "ohta",
      "nameJa": "太田功",
      "nameEn": "Isao Ohta",
      "role": "パイロット"
     },
     {
      "id": "shinshi",
      "nameJa": "進士幹泰",
      "nameEn": "Mikiyasu Shinshi",
      "role": "指揮担当"
     },
     {
      "id": "yamazaki",
      "nameJa": "山崎弘道",
      "nameEn": "Hiromi Yamazaki",
      "role": "キャリア運転手"
     },
     {
      "id": "kanuka",
      "nameJa": "香貫花・クランシー",
      "nameEn": "Kanuka Clancy",
      "role": "ニューヨーク市警からの出向"
     },
     {
      "id": "goto",
      "nameJa": "後藤喜一",
      "nameEn": "Kiichi Goto",
      "role": "第二小隊長"
     },
     {
      "id": "nagumo",
      "nameJa": "南雲しのぶ",
      "nameEn": "Shinobu Nagumo",
      "role": "第一小隊長"
     },
     {
      "id": "sakaki",
      "nameJa": "榊清太郎",
      "nameEn": "Seitaro Sakaki",
      "role": "整備班長"
     }
    ],
    "edges": [
     {
      "a": "noa",
      "b": "asuma",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "noa",
      "b": "ohta",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "asuma",
      "b": "ohta",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "noa",
      "b": "shinshi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "noa",
      "b": "yamazaki",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "noa",
      "b": "kanuka",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "goto",
      "b": "nagumo",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "noa",
      "b": "goto",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "noa",
      "b": "sakaki",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Patlabor_characters"
   }
  },
  "pokemon-anime": {
   "titles": {
    "ja": "ポケットモンスター",
    "en": "Pokémon"
   },
   "year": 1997,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "ash",
      "nameJa": "サトシ",
      "nameEn": "Ash Ketchum",
      "role": "主人公"
     },
     {
      "id": "pikachu",
      "nameJa": "ピカチュウ",
      "nameEn": "Pikachu",
      "role": "相棒ポケモン"
     },
     {
      "id": "misty",
      "nameJa": "カスミ",
      "nameEn": "Misty",
      "role": "旅の仲間"
     },
     {
      "id": "brock",
      "nameJa": "タケシ",
      "nameEn": "Brock",
      "role": "旅の仲間"
     },
     {
      "id": "jessie",
      "nameJa": "ムサシ",
      "nameEn": "Jessie",
      "role": "ロケット団"
     },
     {
      "id": "james",
      "nameJa": "コジロウ",
      "nameEn": "James",
      "role": "ロケット団"
     },
     {
      "id": "meowth",
      "nameJa": "ニャース",
      "nameEn": "Meowth",
      "role": "ロケット団のポケモン"
     },
     {
      "id": "oak",
      "nameJa": "オーキド博士",
      "nameEn": "Professor Oak",
      "role": "ポケモン研究者"
     },
     {
      "id": "tracey",
      "nameJa": "ケンジ",
      "nameEn": "Tracey Sketchit",
      "role": "ポケモンウォッチャー"
     }
    ],
    "edges": [
     {
      "a": "ash",
      "b": "pikachu",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ash",
      "b": "misty",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ash",
      "b": "brock",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "misty",
      "b": "brock",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "jessie",
      "b": "james",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "jessie",
      "b": "meowth",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "james",
      "b": "meowth",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ash",
      "b": "jessie",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "ash",
      "b": "oak",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "ash",
      "b": "tracey",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Pok%C3%A9mon_(TV_series)"
   }
  },
  "serial-experiments-lain": {
   "titles": {
    "ja": "serial experiments lain",
    "en": "Serial Experiments Lain"
   },
   "year": 1998,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "lain",
      "nameJa": "岩倉玲音",
      "nameEn": "Lain Iwakura",
      "role": "主人公"
     },
     {
      "id": "alice",
      "nameJa": "瑞城ありす",
      "nameEn": "Alice Mizuki",
      "role": "親友"
     },
     {
      "id": "mika",
      "nameJa": "岩倉美香",
      "nameEn": "Mika Iwakura",
      "role": "姉"
     },
     {
      "id": "yasuo",
      "nameJa": "岩倉康男",
      "nameEn": "Yasuo Iwakura",
      "role": "父"
     },
     {
      "id": "miho",
      "nameJa": "岩倉美穂",
      "nameEn": "Miho Iwakura",
      "role": "母"
     },
     {
      "id": "eiri",
      "nameJa": "英利政美",
      "nameEn": "Masami Eiri",
      "role": "プロトコル7の設計者"
     },
     {
      "id": "taro",
      "nameJa": "タロウ",
      "nameEn": "Taro",
      "role": "ネット仲間"
     }
    ],
    "edges": [
     {
      "a": "lain",
      "b": "alice",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "lain",
      "b": "mika",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "lain",
      "b": "yasuo",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "lain",
      "b": "miho",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "yasuo",
      "b": "miho",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "lain",
      "b": "eiri",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "lain",
      "b": "taro",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Serial_Experiments_Lain"
   }
  },
  "psycho-pass": {
   "titles": {
    "ja": "PSYCHO-PASS サイコパス",
    "en": "Psycho-Pass"
   },
   "year": 2012,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "akane",
      "nameJa": "常守朱",
      "nameEn": "Akane Tsunemori",
      "role": "主人公・監視官"
     },
     {
      "id": "kogami",
      "nameJa": "狡噛慎也",
      "nameEn": "Shinya Kogami",
      "role": "執行官"
     },
     {
      "id": "ginoza",
      "nameJa": "宜野座伸元",
      "nameEn": "Nobuchika Ginoza",
      "role": "監視官"
     },
     {
      "id": "masaoka",
      "nameJa": "征陸智己",
      "nameEn": "Tomomi Masaoka",
      "role": "執行官・最古参"
     },
     {
      "id": "makishima",
      "nameJa": "槙島聖護",
      "nameEn": "Shogo Makishima",
      "role": "犯罪者"
     },
     {
      "id": "kagari",
      "nameJa": "縢秀星",
      "nameEn": "Shusei Kagari",
      "role": "執行官"
     },
     {
      "id": "yayoi",
      "nameJa": "六合塚弥生",
      "nameEn": "Yayoi Kunizuka",
      "role": "執行官"
     },
     {
      "id": "shion",
      "nameJa": "唐之杜志恩",
      "nameEn": "Shion Karanomori",
      "role": "分析官"
     }
    ],
    "edges": [
     {
      "a": "akane",
      "b": "kogami",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "akane",
      "b": "ginoza",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "kogami",
      "b": "ginoza",
      "rel": "ライバル",
      "relEn": "rival"
     },
     {
      "a": "kogami",
      "b": "masaoka",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "akane",
      "b": "makishima",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "kogami",
      "b": "makishima",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "akane",
      "b": "kagari",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "akane",
      "b": "yayoi",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "akane",
      "b": "shion",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/List_of_Psycho-Pass_characters"
   }
  },
  "shirobako": {
   "titles": {
    "ja": "SHIROBAKO",
    "en": "SHIROBAKO"
   },
   "year": 2014,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "aoi",
      "nameJa": "宮森あおい",
      "nameEn": "Aoi Miyamori",
      "role": "主人公・制作進行"
     },
     {
      "id": "ema",
      "nameJa": "安原絵麻",
      "nameEn": "Ema Yasuhara",
      "role": "原画マン"
     },
     {
      "id": "misa",
      "nameJa": "藤堂美沙",
      "nameEn": "Misa Todo",
      "role": "3Dクリエイター"
     },
     {
      "id": "shizuka",
      "nameJa": "坂木しずか",
      "nameEn": "Shizuka Sakaki",
      "role": "声優志望"
     },
     {
      "id": "midori",
      "nameJa": "今井みどり",
      "nameEn": "Midori Imai",
      "role": "設定考証志望"
     },
     {
      "id": "kinoshita",
      "nameJa": "木下誠一",
      "nameEn": "Seiichi Kinoshita",
      "role": "監督"
     },
     {
      "id": "sugie",
      "nameJa": "杉江茂",
      "nameEn": "Shigeru Sugie",
      "role": "ベテラン原画マン"
     },
     {
      "id": "yano",
      "nameJa": "矢野エリカ",
      "nameEn": "Erika Yano",
      "role": "制作進行の先輩"
     },
     {
      "id": "takanashi",
      "nameJa": "高梨太郎",
      "nameEn": "Tarou Takanashi",
      "role": "制作進行"
     }
    ],
    "edges": [
     {
      "a": "aoi",
      "b": "ema",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "aoi",
      "b": "misa",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "aoi",
      "b": "shizuka",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "aoi",
      "b": "midori",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "ema",
      "b": "misa",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "aoi",
      "b": "kinoshita",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "aoi",
      "b": "sugie",
      "rel": "師弟",
      "relEn": "mentor"
     },
     {
      "a": "aoi",
      "b": "yano",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "aoi",
      "b": "takanashi",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Shirobako"
   }
  },
  "castle-in-the-sky": {
   "titles": {
    "ja": "天空の城ラピュタ",
    "en": "Castle in the Sky"
   },
   "year": 1986,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "pazu",
      "nameJa": "パズー",
      "nameEn": "Pazu",
      "role": "主人公・見習い機械工"
     },
     {
      "id": "sheeta",
      "nameJa": "シータ",
      "nameEn": "Sheeta",
      "role": "ヒロイン・ラピュタ王家末裔"
     },
     {
      "id": "dola",
      "nameJa": "ドーラ",
      "nameEn": "Dola",
      "role": "空中海賊の女頭目"
     },
     {
      "id": "muska",
      "nameJa": "ムスカ",
      "nameEn": "Muska",
      "role": "政府の特務機関員"
     },
     {
      "id": "pom",
      "nameJa": "ポムじい",
      "nameEn": "Uncle Pom",
      "role": "炭鉱の老人"
     }
    ],
    "edges": [
     {
      "a": "pazu",
      "b": "sheeta",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "pazu",
      "b": "dola",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sheeta",
      "b": "muska",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "pazu",
      "b": "muska",
      "rel": "敵対",
      "relEn": "enemy"
     },
     {
      "a": "pazu",
      "b": "pom",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "sheeta",
      "b": "pom",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/Castle_in_the_Sky"
   }
  },
  "my-neighbor-totoro": {
   "titles": {
    "ja": "となりのトトロ",
    "en": "My Neighbor Totoro"
   },
   "year": 1988,
   "ids": {},
   "chart": {
    "nodes": [
     {
      "id": "satsuki",
      "nameJa": "草壁サツキ",
      "nameEn": "Satsuki Kusakabe",
      "role": "長女"
     },
     {
      "id": "mei",
      "nameJa": "草壁メイ",
      "nameEn": "Mei Kusakabe",
      "role": "次女"
     },
     {
      "id": "tatsuo",
      "nameJa": "草壁タツオ",
      "nameEn": "Tatsuo Kusakabe",
      "role": "父"
     },
     {
      "id": "yasuko",
      "nameJa": "草壁靖子",
      "nameEn": "Yasuko Kusakabe",
      "role": "母"
     },
     {
      "id": "totoro",
      "nameJa": "トトロ",
      "nameEn": "Totoro",
      "role": "森の主"
     },
     {
      "id": "kanta",
      "nameJa": "カンタ",
      "nameEn": "Kanta",
      "role": "近所の少年"
     },
     {
      "id": "granny",
      "nameJa": "おばあちゃん",
      "nameEn": "Granny",
      "role": "近所のおばあちゃん"
     }
    ],
    "edges": [
     {
      "a": "satsuki",
      "b": "mei",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "satsuki",
      "b": "tatsuo",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "mei",
      "b": "tatsuo",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "satsuki",
      "b": "yasuko",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "mei",
      "b": "yasuko",
      "rel": "家族",
      "relEn": "family"
     },
     {
      "a": "satsuki",
      "b": "totoro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "mei",
      "b": "totoro",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "satsuki",
      "b": "kanta",
      "rel": "仲間",
      "relEn": "ally"
     },
     {
      "a": "satsuki",
      "b": "granny",
      "rel": "仲間",
      "relEn": "ally"
     }
    ],
    "sourceUrl": "https://en.wikipedia.org/wiki/My_Neighbor_Totoro"
   }
  }
 },
 "byComics": {
  "0": "superman",
  "1": "batman",
  "2": "asterix",
  "3": "spider-man",
  "4": "spike-and-suzy",
  "5": "doraemon",
  "6": "golgo-13",
  "7": "lucky-luke",
  "8": "peanuts",
  "9": "detective-conan",
  "10": "tintin",
  "11": "dragon-ball",
  "12": "x-men",
  "13": "naruto",
  "14": "kimetsu-no-yaiba",
  "15": "captain-america",
  "16": "slam-dunk",
  "17": "kochikame",
  "18": "jujutsu-kaisen",
  "19": "fantastic-four",
  "20": "spawn",
  "21": "the-phantom",
  "22": "diabolik",
  "23": "crayon-shin-chan",
  "24": "shingeki-no-kyojin",
  "25": "oishinbo",
  "26": "garfield",
  "27": "bleach",
  "28": "kingdom",
  "29": "boku-no-hero-academia",
  "30": "hunter-x-hunter",
  "31": "hajime-no-ippo",
  "32": "hokuto-no-ken",
  "33": "baki",
  "34": "touch",
  "35": "tetsuwan-atom",
  "36": "kindaichi",
  "38": "casper",
  "39": "fullmetal-alchemist",
  "40": "captain-tsubasa",
  "41": "sazae-san",
  "42": "kinnikuman",
  "43": "vagabond",
  "44": "tokyo-revengers",
  "46": "sangokushi",
  "47": "haikyu",
  "48": "gintama",
  "49": "fairy-tail",
  "50": "rurouni-kenshin",
  "51": "berserk",
  "52": "major",
  "53": "blue-lock",
  "54": "tensei-shitara-slime-datta-ken",
  "55": "hana-yori-dango",
  "56": "tennis-no-oujisama",
  "57": "rokudenashi-blues",
  "61": "nanatsu-no-taizai",
  "81": "tokyo-ghoul",
  "97": "one-punch-man",
  "115": "death-note",
  "136": "ansatsu-kyoshitsu",
  "210": "one-piece",
  "211": "koe-no-katachi"
 },
 "byAnime": {
  "w8": "gatchaman",
  "w15": "future-boy-conan",
  "w20": "macross",
  "w26": "patlabor",
  "w33": "pokemon-anime",
  "w36": "serial-experiments-lain",
  "w61": "psycho-pass",
  "w65": "shirobako",
  "w84": "castle-in-the-sky",
  "w86": "my-neighbor-totoro",
  "w70": "kimetsu-no-yaiba",
  "w745": "kimetsu-no-yaiba",
  "w784": "kimetsu-no-yaiba",
  "w785": "kimetsu-no-yaiba",
  "w826": "kimetsu-no-yaiba",
  "w850": "kimetsu-no-yaiba",
  "w72": "jujutsu-kaisen",
  "w62": "shingeki-no-kyojin",
  "w647": "shingeki-no-kyojin",
  "w707": "shingeki-no-kyojin",
  "w724": "shingeki-no-kyojin",
  "w759": "shingeki-no-kyojin",
  "w175": "boku-no-hero-academia",
  "w691": "boku-no-hero-academia",
  "w702": "boku-no-hero-academia",
  "w715": "boku-no-hero-academia",
  "w729": "boku-no-hero-academia",
  "w764": "boku-no-hero-academia",
  "w794": "boku-no-hero-academia",
  "w831": "boku-no-hero-academia",
  "w852": "boku-no-hero-academia",
  "w153": "haikyu",
  "w688": "haikyu",
  "w751": "haikyu",
  "w66": "one-punch-man",
  "w682": "one-punch-man",
  "w744": "one-punch-man",
  "w865": "one-punch-man",
  "w47": "death-note",
  "w37": "one-piece",
  "w541": "one-piece",
  "w547": "one-piece",
  "w548": "one-piece",
  "w549": "one-piece",
  "w554": "one-piece",
  "w559": "one-piece",
  "w563": "one-piece",
  "w571": "one-piece",
  "w576": "one-piece",
  "w592": "one-piece",
  "w593": "one-piece",
  "w601": "one-piece",
  "w602": "one-piece",
  "w623": "one-piece",
  "w643": "one-piece",
  "w663": "one-piece",
  "w678": "one-piece",
  "w694": "one-piece",
  "w705": "one-piece",
  "w740": "one-piece",
  "w741": "one-piece",
  "w845": "one-piece",
  "w877": "one-piece",
  "w134": "hunter-x-hunter",
  "w456": "hunter-x-hunter",
  "w160": "nanatsu-no-taizai",
  "w661": "nanatsu-no-taizai",
  "w712": "nanatsu-no-taizai",
  "w727": "nanatsu-no-taizai",
  "w763": "nanatsu-no-taizai",
  "w119": "bleach",
  "w561": "bleach",
  "w453": "detective-conan",
  "w23": "dragon-ball",
  "w40": "naruto",
  "w30": "slam-dunk",
  "w22": "hokuto-no-ken",
  "w459": "baki",
  "w1": "tetsuwan-atom",
  "w42": "fullmetal-alchemist",
  "w288": "tokyo-revengers",
  "w32": "rurouni-kenshin",
  "w325": "blue-lock",
  "w230": "tensei-shitara-slime-datta-ken"
 }
};

/* COMICS shim: inject canonical charts into COMICS_EXTRAS (single source of truth). */
(function () {
  try {
    var WR = window.WORK_RELATIONS;
    if (!WR || !window.COMICS_EXTRAS) return;
    var EX = window.COMICS_EXTRAS;
    EX.works = EX.works || {};
    Object.keys(WR.byComics).forEach(function (k) {
      var rec = WR.works[WR.byComics[k]];
      if (rec && rec.chart) {
        var e = EX.works[k] || (EX.works[k] = {});
        e.chart = rec.chart;
      }
    });
  } catch (e) {}
})();
