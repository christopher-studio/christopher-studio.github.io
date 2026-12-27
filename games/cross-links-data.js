/* GAMES cross-room links data (pairs 03/04/05, 2026-12-26) — generated mechanically
 * from the canonical pair records:
 *   cross-room-links-2026-12-26/work/pair-03.json (GAMES<->ANIME, confirmed 4)
 *   cross-room-links-2026-12-26/work/pair-04.json (GAMES<->COMICS, confirmed 6)
 *   cross-room-links-2026-12-26/work/pair-05.json (SOUND<->GAMES, confirmed 2 + addition candidates)
 * Identification is by unique ID anchors only: GAMES g<RAWG id> (this file's keys),
 * ANIME w<number> (href ../anime/?card=w<n>), COMICS i<number> (href ../comics/?card=i<n>),
 * SOUND song id (href ../sound/?card=song-<N>, the sound elements-addon receiver).
 * Pair-05 candidate entries were resolved to the SOUND-side game-music records
 * published by the SOUND lane (songs 270-324; mapping read from the repo's
 * sound/data-media-use.js kind='game' entries, keyed by gameId). Any entry left
 * with status 'pending' has no published SOUND record yet and renders as a text
 * chip (no dead link). */
window.GAMES_CROSS_LINKS = {
 "g23762": {
  "anime": [
   {
    "room": "anime",
    "animeId": "w33",
    "href": "../anime/?card=w33",
    "title": "ポケットモンスター (Pokémon)",
    "relation": "anime-adaptation",
    "direction": "game-to-anime",
    "scope": "franchise",
    "relatedCount": 26,
    "evidence": "https://vgsources.com/top-10-anime-adaptations-of-video-games-ranked-from-cyberpunk-to-pokemon/",
    "note": "ANIME側は同一 tmdbId 60572 のシーズン分割エントリが計26件（w33＋w537〜w779）。正本ペアは代表エントリ w33 に集約し、残り25件は relatedAnimeIds として保持。アニメはゲームシリーズ（1996）を原作とするフランチャイズ映像化で、特定1作品の劇物語の再現ではない。"
   }
  ],
  "comics": [
   {
    "room": "comics",
    "comicsId": "i120",
    "href": "../comics/?card=i120",
    "title": "ポケットモンスターSPECIAL (Pokémon Adventures)",
    "relation": "manga-adaptation",
    "direction": "game-to-manga",
    "scope": "franchise",
    "relatedCount": 19,
    "evidence": "https://en.wikipedia.org/wiki/Pok%C3%A9mon_Adventures",
    "note": "Wikipedia／Bulbapedia: ゲーム本編の世代ごとの物語を最も忠実に漫画化した長期連載（1997–）。relatedComicsIds は劇場版ポケモンの映画コミカライズ／アニマンガ計19件（i450 ほか）で、フランチャイズ接続として実装時に併記可能。代表ペアは i120。"
   }
  ],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 295,
    "href": "../sound/?card=song-295",
    "track": "ポケットモンスター タイトルテーマ / マサラタウン",
    "soundTitle": "ポケットモンスター タイトルテーマ",
    "trackYear": 1996,
    "composerJa": "増田順一",
    "composerEn": "Junichi Masuda",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g41494": {
  "anime": [
   {
    "room": "anime",
    "animeId": "w315",
    "href": "../anime/?card=w315",
    "title": "Cyberpunk: Edgerunners / サイバーパンク エッジランナーズ",
    "relation": "anime-adaptation",
    "direction": "game-to-anime",
    "scope": "work",
    "relatedCount": 3,
    "evidence": "https://en.wikipedia.org/wiki/Cyberpunk:_Edgerunners",
    "note": "w801 は同一 tmdbId 105248 の重複エントリ、w871 は続編 Cyberpunk: Edgerunners 2（2026）。Wikipedia インフォボックスの Based on が Cyberpunk 2077 by CD Projekt Red。ゲームの前日譚にあたる同一世界観の独立ストーリー。"
   }
  ],
  "comics": [],
  "sound": []
 },
 "g57842": {
  "anime": [
   {
    "room": "anime",
    "animeId": "w332",
    "href": "../anime/?card=w332",
    "title": "Tekken: Bloodline",
    "relation": "anime-adaptation",
    "direction": "game-to-anime",
    "scope": "work",
    "relatedCount": 1,
    "evidence": "https://en.wikipedia.org/wiki/Tekken:_Bloodline",
    "note": "Wikipedia: 本作は Tekken シリーズ原作で、1997年の Tekken 3 の出来事を緩やかに翻案し、三島平八のもとで修行する風間仁とオーガへの復讐を描く。GAMES側の収録作が Tekken 3 そのものであるため work 級で確定。"
   }
  ],
  "comics": [],
  "sound": []
 },
 "g3449": {
  "anime": [
   {
    "room": "anime",
    "animeId": "w290",
    "href": "../anime/?card=w290",
    "title": "バイオハザード: インフィニット ダークネス (RESIDENT EVIL: Infinite Darkness)",
    "relation": "anime-adaptation",
    "direction": "game-to-anime",
    "scope": "franchise",
    "relatedCount": 1,
    "evidence": "https://en.wikipedia.org/wiki/Resident_Evil:_Infinite_Darkness",
    "note": "Wikipedia: カプコンの Resident Evil ビデオゲームシリーズと同一ユニバースのCGアニメ。物語の時間軸は Resident Evil 4 と 5 の間で、GAMES収録の g56184 Resident Evil 4 (2005) の直後編にあたる（g56184 とのフランチャイズ接続も実装時に併記可能）。代表ペアはシリーズ起点 g3449 とした。"
   }
  ],
  "comics": [],
  "sound": []
 },
 "g54821": {
  "anime": [],
  "comics": [
   {
    "room": "comics",
    "comicsId": "i184",
    "href": "../comics/?card=i184",
    "title": "Dragon Quest: The Mark of Erdick / ドラゴンクエスト列伝 ロトの紋章",
    "relation": "game-original-manga",
    "direction": "game-to-manga",
    "scope": "work",
    "relatedCount": 1,
    "evidence": "https://dragon-quest.org/w/index.php?title=Emblem_of_Roto",
    "note": "DQ Wiki／ニコニコ大百科: 舞台はロト三部作の時系列で DQIII と第1作の間、世界観のベースは『ドラゴンクエストIII』そのもの（地名・呪文・ロトの血統がゲーム本編と直結）。GAMES収録作が DQIII であるため work 級で確定。"
   },
   {
    "room": "comics",
    "comicsId": "i75",
    "href": "../comics/?card=i75",
    "title": "Dragon Quest: The Adventure of Dai / DRAGON QUEST –ダイの大冒険–",
    "relation": "game-original-manga",
    "direction": "game-to-manga",
    "scope": "franchise",
    "relatedCount": 1,
    "evidence": "https://en.wikipedia.org/wiki/Dragon_Quest:_The_Adventure_of_Dai",
    "note": "Wikipedia: ドラゴンクエストのビデオゲームフランチャイズを基にした漫画。Dragon Quest Wiki によれば世界観は主に DQIII・IV・V を基盤とする。単一作品の翻案ではなくフランチャイズ級の接続として確定。"
   }
  ],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 276,
    "href": "../sound/?card=song-276",
    "track": "序曲 (Overture / ロトのテーマ)",
    "soundTitle": "序曲 (Overture)",
    "trackYear": 1988,
    "composerJa": "すぎやまこういち",
    "composerEn": "Koichi Sugiyama",
    "useType": "original",
    "priority": "A",
    "evidence": "https://dragon-quest.org/wiki/K%C5%8Dichi_Sugiyama"
   }
  ]
 },
 "g4123": {
  "anime": [],
  "comics": [
   {
    "room": "comics",
    "comicsId": "i1",
    "href": "../comics/?card=i1",
    "title": "Batman",
    "relation": "game-adaptation",
    "direction": "manga-to-game",
    "scope": "franchise",
    "relatedCount": 2,
    "evidence": "https://en.wikipedia.org/wiki/Batman_Arkham_Asylum",
    "note": "Wikipedia: Arkham Asylum は DC Comics のスーパーヒーロー Batman を基にしたゲームで、コミックの神話体系にインスパイアされている。relatedComicsIds の i344 Batman: Year One は同一キャラクターの代表コミックとして併記可能。原作は COMICS i1 の Batman（1939–）が正。"
   }
  ],
  "sound": []
 },
 "g58134": {
  "anime": [],
  "comics": [
   {
    "room": "comics",
    "comicsId": "i3",
    "href": "../comics/?card=i3",
    "title": "Spider-Man",
    "relation": "game-adaptation",
    "direction": "manga-to-game",
    "scope": "franchise",
    "relatedCount": 1,
    "evidence": "https://en.wikipedia.org/wiki/Batman:_Arkham",
    "note": "Insomniac Games の Marvel's Spider-Man シリーズは Marvel Comics のキャラクターを基にしたゲームシリーズ（Wikipedia Batman: Arkham 記事の See also 等で確認）。原作は COMICS i3 の Spider-Man（1962–）。"
   }
  ],
  "sound": []
 },
 "g23027": {
  "anime": [],
  "comics": [
   {
    "room": "comics",
    "comicsId": "i361",
    "href": "../comics/?card=i361",
    "title": "The Walking Dead",
    "relation": "game-adaptation",
    "direction": "manga-to-game",
    "scope": "work",
    "relatedCount": 1,
    "evidence": "https://en.wikipedia.org/wiki/The_Walking_Dead_(video_game_series)",
    "note": "Wikipedia: Telltale のゲームは Robert Kirkman らの同名コミックシリーズを基にし、コミックと同一ユニバースで並行する物語。COMICS i361 は Kitsu ID が空欄のため同定は i 番号アンカーのみで行うこと。"
   }
  ],
  "sound": []
 },
 "g3192": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "confirmed",
    "soundSongId": 120,
    "href": "../sound/?card=song-120",
    "track": "Take On Me",
    "artist": "Morten Harket (a-ha)",
    "useType": "licensed song used in-game (music cassette tape collectible)",
    "evidence": "https://kraken-stg.ignimgs.com/wikis/metal-gear-solid-5-the-phantom-pain/Cassette_Tapes",
    "note": "映画版 media-use の cm/film と同型の『既存曲の作中使用』。カセットテープとして作中で再生可能。"
   }
  ]
 },
 "g54403": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "confirmed",
    "soundSongId": 229,
    "href": "../sound/?card=song-229",
    "track": "James Bond Theme",
    "artist": "(映画音楽枠 203-233、歌手レコードなし。作曲 Monty Norman)",
    "useType": "theme adaptation in game score (title song)",
    "evidence": "https://en.wikipedia.org/wiki/James_Bond_music",
    "note": "原録音の使用ではなくゲームスコアへの主題編曲。media-use には useType=adaptation と明記して実装すること。作曲家側は追加候補 Kirkhope/Norgate と相互参照になる。"
   },
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 285,
    "href": "../sound/?card=song-285",
    "track": "James Bond Theme (GoldenEye 007 ver.) / Facility",
    "soundTitle": "Facility",
    "trackYear": 1997,
    "composerJa": "Grant Kirkhope & Graeme Norgate",
    "composerEn": "Grant Kirkhope / Graeme Norgate",
    "useType": "original",
    "priority": "A",
    "evidence": "https://www.discogs.com/release/18253819-Graeme-Norgate-Grant-Kirkhope-Robin-Beanland-GoldenEye-007"
   }
  ]
 },
 "g25080": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 270,
    "href": "../sound/?card=song-270",
    "track": "地上BGM (Ground Theme)",
    "soundTitle": "Ground Theme",
    "trackYear": 1985,
    "composerJa": "近藤浩治",
    "composerEn": "Koji Kondo",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Super_Mario_Bros._theme"
   }
  ]
 },
 "g25096": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 271,
    "href": "../sound/?card=song-271",
    "track": "神々のトライフォース – Hyrule Castle / Dark World Theme",
    "soundTitle": "Dark World Theme",
    "trackYear": 1991,
    "composerJa": "近藤浩治",
    "composerEn": "Koji Kondo",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Super_Mario_Bros._theme"
   }
  ]
 },
 "g24072": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 272,
    "href": "../sound/?card=song-272",
    "track": "ゼルダの伝説 メインテーマ (Main Theme)",
    "soundTitle": "The Legend of Zelda Theme",
    "trackYear": 1986,
    "composerJa": "近藤浩治",
    "composerEn": "Koji Kondo",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Super_Mario_Bros._theme"
   }
  ]
 },
 "g24899": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 273,
    "href": "../sound/?card=song-273",
    "track": "Super Mario World – Athletic Theme",
    "soundTitle": "Athletic Theme",
    "trackYear": 1990,
    "composerJa": "近藤浩治",
    "composerEn": "Koji Kondo",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Super_Mario_Bros._theme"
   }
  ]
 },
 "g54528": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 274,
    "href": "../sound/?card=song-274",
    "track": "Super Mario 64 – Dire, Dire Docks",
    "soundTitle": "Dire, Dire Docks",
    "trackYear": 1996,
    "composerJa": "近藤浩治",
    "composerEn": "Koji Kondo",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Super_Mario_Bros._theme"
   }
  ]
 },
 "g25097": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 275,
    "href": "../sound/?card=song-275",
    "track": "時のオカリナ – Zelda's Lullaby / Title Theme",
    "soundTitle": "Zelda's Lullaby",
    "trackYear": 1998,
    "composerJa": "近藤浩治",
    "composerEn": "Koji Kondo",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Super_Mario_Bros._theme"
   }
  ]
 },
 "g52936": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 277,
    "href": "../sound/?card=song-277",
    "track": "プレリュード / Final Fantasy Main Theme",
    "soundTitle": "Prelude",
    "trackYear": 1987,
    "composerJa": "植松伸夫",
    "composerEn": "Nobuo Uematsu",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Music_of_the_Final_Fantasy_VII_series"
   }
  ]
 },
 "g52939": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 278,
    "href": "../sound/?card=song-278",
    "track": "片翼の天使 (One-Winged Angel)",
    "soundTitle": "One-Winged Angel",
    "trackYear": 1997,
    "composerJa": "植松伸夫",
    "composerEn": "Nobuo Uematsu",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Music_of_the_Final_Fantasy_VII_series"
   }
  ]
 },
 "g53551": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 279,
    "href": "../sound/?card=song-279",
    "track": "Green Hill Zone",
    "soundTitle": "Green Hill Zone",
    "trackYear": 1991,
    "composerJa": "中村正人",
    "composerEn": "Masato Nakamura",
    "useType": "original",
    "priority": "A",
    "evidence": "https://vgmwiki.com/wiki/Game:Sonic_the_Hedgehog_(1991)"
   }
  ]
 },
 "g55132": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 280,
    "href": "../sound/?card=song-280",
    "track": "Guile's Theme",
    "soundTitle": "Guile's Theme",
    "trackYear": 1991,
    "composerJa": "下村陽子",
    "composerEn": "Yoko Shimomura",
    "useType": "original",
    "priority": "A",
    "evidence": "https://musicbrainz.org/release/bb1b29d8-6df6-4931-b8bb-e6d954af413f"
   }
  ]
 },
 "g59184": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 281,
    "href": "../sound/?card=song-281",
    "track": "Dearly Beloved",
    "soundTitle": "Dearly Beloved",
    "trackYear": 2002,
    "composerJa": "下村陽子",
    "composerEn": "Yoko Shimomura",
    "useType": "original",
    "priority": "A",
    "evidence": "https://musicbrainz.org/release/bb1b29d8-6df6-4931-b8bb-e6d954af413f"
   },
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 323,
    "href": "../sound/?card=song-323",
    "track": "光 (Hikari / Simple and Clean)",
    "soundTitle": "光",
    "trackYear": 2002,
    "composerJa": "宇多田ヒカル",
    "composerEn": "Hikaru Utada",
    "useType": "theme",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g52800": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 282,
    "href": "../sound/?card=song-282",
    "track": "風の憧憬 (Wind Scene) / Chrono Trigger Main Theme",
    "soundTitle": "Wind Scene",
    "trackYear": 1995,
    "composerJa": "光田康典",
    "composerEn": "Yasunori Mitsuda",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Music_of_Chrono_Trigger"
   }
  ]
 },
 "g5538": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 283,
    "href": "../sound/?card=song-283",
    "track": "Firelink Shrine / Gwyn, Lord of Cinder",
    "soundTitle": "Gwyn, Lord of Cinder",
    "trackYear": 2011,
    "composerJa": "桜庭統",
    "composerEn": "Motoi Sakuraba",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Dark_Souls_(video_game)"
   }
  ]
 },
 "g28448": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 284,
    "href": "../sound/?card=song-284",
    "track": "Halo Theme",
    "soundTitle": "Halo Theme",
    "trackYear": 2001,
    "composerJa": "Martin O'Donnell & Michael Salvatori",
    "composerEn": "Martin O'Donnell / Michael Salvatori",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Halo_Original_Soundtrack"
   }
  ]
 },
 "g13536": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 286,
    "href": "../sound/?card=song-286",
    "track": "Still Alive",
    "soundTitle": "Still Alive",
    "trackYear": 2007,
    "composerJa": "Jonathan Coulton",
    "composerEn": "Jonathan Coulton",
    "useType": "ending",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Still_Alive"
   }
  ]
 },
 "g4200": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 287,
    "href": "../sound/?card=song-287",
    "track": "Want You Gone",
    "soundTitle": "Want You Gone",
    "trackYear": 2011,
    "composerJa": "Jonathan Coulton",
    "composerEn": "Jonathan Coulton",
    "useType": "ending",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Still_Alive"
   }
  ]
 },
 "g3254": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 288,
    "href": "../sound/?card=song-288",
    "track": "Apotheosis / Nascence",
    "soundTitle": "Apotheosis",
    "trackYear": 2012,
    "composerJa": "Austin Wintory",
    "composerEn": "Austin Wintory",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Journey_%282012_video_game%29"
   }
  ]
 },
 "g22509": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 289,
    "href": "../sound/?card=song-289",
    "track": "Sweden",
    "soundTitle": "Sweden",
    "trackYear": 2011,
    "composerJa": "C418",
    "composerEn": "Daniel Rosenfeld (C418)",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Minecraft_OST"
   }
  ]
 },
 "g5679": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 290,
    "href": "../sound/?card=song-290",
    "track": "Dragonborn",
    "soundTitle": "Dragonborn",
    "trackYear": 2011,
    "composerJa": "Jeremy Soule",
    "composerEn": "Jeremy Soule",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Dragonborn_(song)"
   }
  ]
 },
 "g13627": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 291,
    "href": "../sound/?card=song-291",
    "track": "Megalovania (Undertale ver.)",
    "soundTitle": "Megalovania",
    "trackYear": 2015,
    "composerJa": "Toby Fox",
    "composerEn": "Toby Fox",
    "useType": "original",
    "priority": "A",
    "evidence": "https://en.wikipedia.org/wiki/Megalovania"
   }
  ]
 },
 "g53938": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 292,
    "href": "../sound/?card=song-292",
    "track": "Cut Man Stage Theme",
    "soundTitle": "Cut Man Stage Theme",
    "trackYear": 1987,
    "composerJa": "松前真奈美",
    "composerEn": "Manami Matsumae",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g52884": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 293,
    "href": "../sound/?card=song-293",
    "track": "At Doom's Gate (E1M1)",
    "soundTitle": "At Doom's Gate",
    "trackYear": 1993,
    "composerJa": "Bobby Prince",
    "composerEn": "Robert Prince",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g27022": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 294,
    "href": "../sound/?card=song-294",
    "track": "Theme of Samus Aran / Brinstar",
    "soundTitle": "Theme of Samus Aran",
    "trackYear": 1994,
    "composerJa": "山本健誌",
    "composerEn": "Kenji Yamamoto",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g52790": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 296,
    "href": "../sound/?card=song-296",
    "track": "Dracula's Castle",
    "soundTitle": "Dracula's Castle",
    "trackYear": 1997,
    "composerJa": "山根ミチル",
    "composerEn": "Michiru Yamane",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g57607": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 297,
    "href": "../sound/?card=song-297",
    "track": "Metal Gear Solid Main Theme",
    "soundTitle": "Metal Gear Solid Main Theme",
    "trackYear": 1998,
    "composerJa": "TAPPY (岩瀬立飛)",
    "composerEn": "Tappi Iwase (TAPPY)",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g22512": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 298,
    "href": "../sound/?card=song-298",
    "track": "Tristram",
    "soundTitle": "Tristram",
    "trackYear": 2000,
    "composerJa": "Matt Uelmen",
    "composerEn": "Matt Uelmen",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g25057": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 299,
    "href": "../sound/?card=song-299",
    "track": "Wii Sports Theme",
    "soundTitle": "Wii Sports Theme",
    "trackYear": 2006,
    "composerJa": "戸高一生",
    "composerEn": "Kazumi Totaka",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g4286": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 300,
    "href": "../sound/?card=song-300",
    "track": "The Ocean on His Shoulders (BioShock Main Theme)",
    "soundTitle": "The Ocean on His Shoulders",
    "trackYear": 2007,
    "composerJa": "Garry Schyman",
    "composerEn": "Garry Schyman",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g4062": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 301,
    "href": "../sound/?card=song-301",
    "track": "Lighter Than Air",
    "soundTitle": "Lighter Than Air",
    "trackYear": 2013,
    "composerJa": "Garry Schyman",
    "composerEn": "Garry Schyman",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g27024": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 302,
    "href": "../sound/?card=song-302",
    "track": "Gusty Garden Galaxy",
    "soundTitle": "Gusty Garden Galaxy",
    "trackYear": 2007,
    "composerJa": "横田真人 (共作: 近藤浩治)",
    "composerEn": "Mahito Yokota",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g28568": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 303,
    "href": "../sound/?card=song-303",
    "track": "Ezio's Family",
    "soundTitle": "Ezio's Family",
    "trackYear": 2009,
    "composerJa": "Jesper Kyd",
    "composerEn": "Jesper Kyd",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g5562": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 304,
    "href": "../sound/?card=song-304",
    "track": "Fallout 3 Main Theme",
    "soundTitle": "Fallout 3 Main Theme",
    "trackYear": 2008,
    "composerJa": "Inon Zur",
    "composerEn": "Inon Zur",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g5563": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 324,
    "href": "../sound/?card=song-324",
    "track": "Fallout: New Vegas Main Theme",
    "soundTitle": "Fallout: New Vegas Main Theme",
    "trackYear": 2010,
    "composerJa": "Inon Zur",
    "composerEn": "Inon Zur",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g3070": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 305,
    "href": "../sound/?card=song-305",
    "track": "Fallout 4 Main Theme",
    "soundTitle": "Fallout 4 Main Theme",
    "trackYear": 2015,
    "composerJa": "Inon Zur",
    "composerEn": "Inon Zur",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g4806": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 306,
    "href": "../sound/?card=song-306",
    "track": "Suicide Mission",
    "soundTitle": "Suicide Mission",
    "trackYear": 2010,
    "composerJa": "Jack Wall",
    "composerEn": "Jack Wall",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g3990": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 307,
    "href": "../sound/?card=song-307",
    "track": "The Last of Us (Main Theme)",
    "soundTitle": "The Last of Us (Main Theme)",
    "trackYear": 2013,
    "composerJa": "Gustavo Santaolalla",
    "composerEn": "Gustavo Santaolalla",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g2454": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 308,
    "href": "../sound/?card=song-308",
    "track": "Rip & Tear / BFG Division",
    "soundTitle": "BFG Division",
    "trackYear": 2016,
    "composerJa": "Mick Gordon",
    "composerEn": "Mick Gordon",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g2551": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 309,
    "href": "../sound/?card=song-309",
    "track": "Dark Souls III – メインテーマ / Pontiff Sulyvahn",
    "soundTitle": "Pontiff Sulyvahn",
    "trackYear": 2016,
    "composerJa": "北村友香",
    "composerEn": "Yuka Kitamura",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g50734": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 310,
    "href": "../sound/?card=song-310",
    "track": "SEKIRO メインテーマ",
    "soundTitle": "SEKIRO メインテーマ",
    "trackYear": 2019,
    "composerJa": "北村友香",
    "composerEn": "Yuka Kitamura",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g49": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 311,
    "href": "../sound/?card=song-311",
    "track": "Last Surprise",
    "soundTitle": "Last Surprise",
    "trackYear": 2016,
    "composerJa": "目黒将司",
    "composerEn": "Shoji Meguro",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g654": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 312,
    "href": "../sound/?card=song-312",
    "track": "Stardew Valley Overture",
    "soundTitle": "Stardew Valley Overture",
    "trackYear": 2016,
    "composerJa": "Eric Barone (ConcernedApe)",
    "composerEn": "Eric Barone",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g9767": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 313,
    "href": "../sound/?card=song-313",
    "track": "City of Tears",
    "soundTitle": "City of Tears",
    "trackYear": 2017,
    "composerJa": "Christopher Larkin",
    "composerEn": "Christopher Larkin",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g10141": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 314,
    "href": "../sound/?card=song-314",
    "track": "Weight of the World / 壊レタ世界ノ歌",
    "soundTitle": "Weight of the World",
    "trackYear": 2017,
    "composerJa": "岡部啓一",
    "composerEn": "Keiichi Okabe",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g22511": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 315,
    "href": "../sound/?card=song-315",
    "track": "Breath of the Wild Main Theme",
    "soundTitle": "Breath of the Wild Main Theme",
    "trackYear": 2017,
    "composerJa": "片岡真央",
    "composerEn": "Manaka Kataoka",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g3328": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 316,
    "href": "../sound/?card=song-316",
    "track": "Geralt of Rivia / The Fields of Ard Skellig",
    "soundTitle": "Geralt of Rivia",
    "trackYear": 2015,
    "composerJa": "Marcin Przybyłowicz",
    "composerEn": "Marcin Przybyłowicz",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g58175": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 317,
    "href": "../sound/?card=song-317",
    "track": "God of War (Main Theme)",
    "soundTitle": "God of War (Main Theme)",
    "trackYear": 2018,
    "composerJa": "Bear McCreary",
    "composerEn": "Bear McCreary",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g274755": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 318,
    "href": "../sound/?card=song-318",
    "track": "Good Riddance / No Escape",
    "soundTitle": "No Escape",
    "trackYear": 2020,
    "composerJa": "Darren Korb",
    "composerEn": "Darren Korb",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g401805": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 319,
    "href": "../sound/?card=song-319",
    "track": "原神 メインテーマ (Main Theme)",
    "soundTitle": "原神 メインテーマ",
    "trackYear": 2020,
    "composerJa": "陳致逸 (Yu-Peng Chen)",
    "composerEn": "Yu-Peng Chen",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g23599": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 320,
    "href": "../sound/?card=song-320",
    "track": "A Call to Arms / Seasons of War",
    "soundTitle": "A Call to Arms",
    "trackYear": 2004,
    "composerJa": "Jason Hayes",
    "composerEn": "Jason Hayes",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g324997": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 321,
    "href": "../sound/?card=song-321",
    "track": "Down by the River",
    "soundTitle": "Down by the River",
    "trackYear": 2023,
    "composerJa": "Borislav Slavov",
    "composerEn": "Borislav Slavov",
    "useType": "original",
    "priority": "B",
    "evidence": null
   }
  ]
 },
 "g28": {
  "anime": [],
  "comics": [],
  "sound": [
   {
    "room": "sound",
    "status": "linked",
    "soundSongId": 322,
    "href": "../sound/?card=song-322",
    "track": "Unshaken",
    "soundTitle": "Unshaken",
    "trackYear": 2018,
    "composerJa": "D'Angelo",
    "composerEn": "D'Angelo",
    "useType": "original-song",
    "priority": "B",
    "evidence": null
   }
  ]
 }
};
