/* ARCADE service worker (Wave 5, BN-179; BN-792 perf round 2;
   two-tier full precache added 2026-12-22) — GitHub Pages only.
   This file is a standalone repo file (never baked into the
   single-file build); module 77 registers it only on *.github.io
   hosts.

   Strategy (BN-792): stale-while-revalidate for same-origin GETs. A
   repeat visit renders instantly from the runtime cache while a
   background fetch refreshes the entry, so the NEXT load is current.
   [AMENDED 2026-12-31, catch-up fix — documents, scripts and JSON
   data are now network-first within a 3000 ms budget
   (networkFirstBudget in the fetch handler): the one-load lag let a
   device stay on an old build indefinitely whenever the background
   refresh kept being cut off (iOS app suspension). Media keeps the
   SWR path below, which revalidates on every hit. The cache name is
   deliberately NOT bumped for this sync: the bump convention existed
   to force freshness, which the new strategy provides without
   discarding the cache — bumping would delete the saved offline
   library at activate and force a full re-precache.]
   The cache name carries the build round: every sync ships this file
   with a bumped round, the new worker installs with a fresh cache
   (CORE precached from the network at install time), activates
   immediately (skipWaiting + clients.claim) and deletes every older
   arcade-pwa cache. Freshness contract: after a publish, no visitor
   stays on a stale build beyond one load — either the new worker's
   empty cache forces a network fetch, or the old worker's SWR
   refresh lands the new bytes for the following load. Offline
   behaviour: the last good copy still opens, with the shell as the
   navigation fallback.

   Two-tier precache (2026-12-22, owner decision: CORE auto, FULL
   only from the portal's download button — the same split as the
   root STUDIO worker):
   - CORE tier: the shell plus every code file of the ARCADE subtree
     (pages, scripts, styles, data). Rounds start at install and
     resume on navigations, never delaying a page.
   - FULL tier: every remaining file — game artwork, the chess 3D
     models, sounds, the buzan-slot machine's media, the Astra
     build. FULL rounds start once the FULL tier has been started on
     this device: the root worker writes a marker entry into its
     cache when the portal's download button starts the tier there,
     and this worker checks for that marker on every round. An
     "arcade-progress-query" message only reports and resumes; it
     never starts the tier by itself. After the tier has started,
     FULL rounds resume on navigations and queries like CORE rounds.
   Image bytes are verified before they count as saved (length +
   magic + decode where available), the same gate as the root
   worker: a truncated transfer is a failed attempt, never a saved
   picture.
   The root STUDIO worker precaches the same files into its own
   cache for portal-first visitors; a round here treats a file
   already stored in ANY cache of this origin as saved (the fetch
   handler's lookup is a global caches.match(), so either copy
   serves), which keeps the two workers from storing the subtree
   twice. Online-only features stay online-only: cross-origin
   traffic (PeerJS versus, Firebase) is passed through untouched,
   exactly as before. */
var CACHE = "arcade-pwa-v4-offlineall-bn818";
var CORE = ["./space-6.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
var PRECACHE_URLS = [
 "./",
 "./assets/capsuleclub/components/claw/",
 "./assets/capsuleclub/components/dropzone/",
 "./assets/capsuleclub/components/loader/",
 "./assets/capsuleclub/components/plunger/",
 "./assets/capsuleclub/components/star-pull/",
 "./assets/capsuleclub/components/toggle/",
 "./assets/yoibarai/",
 "./astra/",
 "./buzan-slot/",
 "./chibi-tts-lab/",
 "./assets/aipredict/aipredict-core-v2.js",
 "./assets/album/album-core-v2.js",
 "./assets/arrow/arrow-core-v2.js",
 "./assets/baccarat/baccarat-core-v2.js",
 "./assets/backgammon/backgammon-core-v2.js",
 "./assets/baseball/baseball-core-v2.js",
 "./assets/bgm-data.js",
 "./assets/bigsix/bigsix-core-v2.js",
 "./assets/billiards/billiards-core-v2.js",
 "./assets/blackjack/blackjack-core-v2.js",
 "./assets/bn-meta.js",
 "./assets/board-data.js",
 "./assets/board/board-core-v2.js",
 "./assets/brain-data.js",
 "./assets/brain/brain-core-v2.js",
 "./assets/breakout/breakout-core-v2.js",
 "./assets/bytebeat/bytebeat-core-v2.js",
 "./assets/capsule/capsule-core-v2.js",
 "./assets/capsuleclub/components/claw/index.html",
 "./assets/capsuleclub/components/claw/sound.js",
 "./assets/capsuleclub/components/dropzone/index.html",
 "./assets/capsuleclub/components/dropzone/sound.js",
 "./assets/capsuleclub/components/loader/index.html",
 "./assets/capsuleclub/components/loader/sound.js",
 "./assets/capsuleclub/components/plunger/index.html",
 "./assets/capsuleclub/components/plunger/sound.js",
 "./assets/capsuleclub/components/star-pull/index.html",
 "./assets/capsuleclub/components/toggle/index.html",
 "./assets/capsuleclub/engine/cc-engine.js",
 "./assets/capsuleclub/vendor/addons/loaders/GLTFLoader.js",
 "./assets/capsuleclub/vendor/addons/utils/BufferGeometryUtils.js",
 "./assets/capsuleclub/vendor/three.module.min.js",
 "./assets/casinowar/casinowar-core-v2.js",
 "./assets/chaos/chaos-core-v2.js",
 "./assets/checkers/checkers-core-v2.js",
 "./assets/chess-drill-data.js",
 "../shared/gltf-loader.js",
 "./assets/chess/assets/js/OrbitControls.js",
 "./assets/chess/assets/js/three.min.js",
 "./assets/chess/chess-engine-v2.js",
 "./assets/chess/chess-main.js",
 "./assets/chess/chess.css",
 "./assets/chess/triangular-chess-engine.js",
 "./assets/chess/trichess-core-v2.js",
 "./assets/connect4/connect4-core-v2.js",
 "./assets/craps/craps-core-v2.js",
 "./assets/crossword/crossword-core-v2.js",
 "./assets/cubefall/cubefall-core-v2.js",
 "./assets/domino/domino-core-v2.js",
 "./assets/drillderby/drill-derby.js",
 "./assets/egghunt/egghunt-core-v2.js",
 "./assets/fishing/fishing-core-v2.js",
 "./assets/flap/flap-core-v2.js",
 "./assets/fourier/fourier-core-v2.js",
 "./assets/g2048/g2048-core-v2.js",
 "./assets/games/08-rubik-cube-math.js",
 "./assets/games/100-bytebeat.js",
 "./assets/games/101-nobellab.js",
 "./assets/games/124-wave2-titles1.js",
 "./assets/games/125-wave2-titles2.js",
 "./assets/games/126-wave2-titles3.js",
 "./assets/games/127-wave2-titles4.js",
 "./assets/games/128-wave2-titles5.js",
 "./assets/games/13-billiards.js",
 "./assets/games/14-wave1-minigames.js",
 "./assets/games/145-ai-series-spectate.js",
 "./assets/games/146-ai-predict.js",
 "./assets/games/149-shogi-lab.js",
 "./assets/games/15-wave2-minigames.js",
 "./assets/games/150-checkers-lab.js",
 "./assets/games/151-reversi-lab.js",
 "./assets/games/152-connect4-lab.js",
 "./assets/games/153-gomoku-lab.js",
 "./assets/games/155-chaos-lab.js",
 "./assets/games/157-rubik-lab.js",
 "./assets/games/158-mines-lab.js",
 "./assets/games/159-g2048-lab.js",
 "./assets/games/16-casino-games.js",
 "./assets/games/160-memory-lab.js",
 "./assets/games/162-ai-persona-display.js",
 "./assets/games/167-hitokaki-lab.js",
 "./assets/games/168-arrow-lab.js",
 "./assets/games/17-wave3-minigames.js",
 "./assets/games/170-qrmaze-lab.js",
 "./assets/games/175-shooter-lab.js",
 "./assets/games/176-billiards-lab.js",
 "./assets/games/178-pcbfarm-lab.js",
 "./assets/games/179-kartgp-lab.js",
 "./assets/games/18-sudoku.js",
 "./assets/games/180-smashdown-lab.js",
 "./assets/games/181-tunnelrush-lab.js",
 "./assets/games/182-rusharmy-lab.js",
 "./assets/games/183-holes-lab.js",
 "./assets/games/184-patapin-lab.js",
 "./assets/games/185-blackjack-lab.js",
 "./assets/games/186-roulette-lab.js",
 "./assets/games/187-slots-lab.js",
 "./assets/games/188-baccarat-lab.js",
 "./assets/games/189-videopoker-lab.js",
 "./assets/games/190-holdem-lab.js",
 "./assets/games/191-craps-lab.js",
 "./assets/games/192-casinowar-lab.js",
 "./assets/games/193-sicbo-lab.js",
 "./assets/games/194-bigsix-lab.js",
 "./assets/games/199-lottery-lab.js",
 "./assets/games/201-keiba-lab.js",
 "./assets/games/202-keirin-lab.js",
 "./assets/games/203-kyotei-lab.js",
 "./assets/games/204-autorace-lab.js",
 "./assets/games/205-sportsbet-lab.js",
 "./assets/games/206-stocks-lab.js",
 "./assets/games/21-language-quiz-engine.js",
 "./assets/games/210-pitch-lab.js",
 "./assets/games/211-bytebeat-lab.js",
 "./assets/games/212-nobellab-lab.js",
 "./assets/games/213-board-lab.js",
 "./assets/games/224-turntable-lab.js",
 "./assets/games/227-baseball.js",
 "./assets/games/237-mines-core-v2.js",
 "./assets/games/239-g2048-core-v2.js",
 "./assets/games/240-snake-core-v2.js",
 "./assets/games/244-kart-core-v2.js",
 "./assets/games/263-pacman.js",
 "./assets/games/267-checkers-core-v2.js",
 "./assets/games/268-connect4-core-v2.js",
 "./assets/games/269-gomoku-core-v2.js",
 "./assets/games/270-tictactoe-core-v2.js",
 "./assets/games/271-chaos-core-v2.js",
 "./assets/games/272-memory-core-v2.js",
 "./assets/games/273-hitokaki-core-v2.js",
 "./assets/games/274-arrow-core-v2.js",
 "./assets/games/275-qrmaze-core-v2.js",
 "./assets/games/283-fourier-theater.js",
 "./assets/games/284-synapse-forge.js",
 "./assets/games/289-shooter-core-v2.js",
 "./assets/games/290-fishing-core-v2.js",
 "./assets/games/291-pcbfarm-core-v2.js",
 "./assets/games/292-smashdown-core-v2.js",
 "./assets/games/293-tunnelrush-core-v2.js",
 "./assets/games/294-rusharmy-core-v2.js",
 "./assets/games/295-holes-core-v2.js",
 "./assets/games/296-patapin-core-v2.js",
 "./assets/games/297-langquiz-core-v2.js",
 "./assets/games/298-gquiz-core-v2.js",
 "./assets/games/299-pitch-core-v2.js",
 "./assets/games/300-bytebeat-core-v2.js",
 "./assets/games/301-board-core-v2.js",
 "./assets/games/314-craps-core-v2.js",
 "./assets/games/315-casinowar-core-v2.js",
 "./assets/games/316-sicbo-core-v2.js",
 "./assets/games/321-stocks-core-v2.js",
 "./assets/games/322-hanafuda-core-v2.js",
 "./assets/games/325-shanghai-core-v2.js",
 "./assets/games/328-tangram-core-v2.js",
 "./assets/games/329-nonogram-core-v2.js",
 "./assets/games/331-wordguess-core-v2.js",
 "./assets/games/332-baseball-core-v2.js",
 "./assets/games/334-rhythm-core-v2.js",
 "./assets/games/335-typing-core-v2.js",
 "./assets/games/336-mapquiz-core-v2.js",
 "./assets/games/338-aipredict-core-v2.js",
 "./assets/games/34-general-quiz-engine.js",
 "./assets/games/340-fourier-core-v2.js",
 "./assets/games/341-synapse-core-v2.js",
 "./assets/games/35-meet-the-board.js",
 "./assets/games/357-node-guess.js",
 "./assets/games/36-gomoku-fishing.js",
 "./assets/games/372-yoibarai.js",
 "./assets/games/374-hacklab.js",
 "./assets/games/41-holdem.js",
 "./assets/games/43-holdem-mp.js",
 "./assets/games/48-craps.js",
 "./assets/games/49-casinowar.js",
 "./assets/games/50-sicbo.js",
 "./assets/games/51-bigsix.js",
 "./assets/games/52-lottery.js",
 "./assets/games/54-racing-common.js",
 "./assets/games/55-keiba.js",
 "./assets/games/56-keirin.js",
 "./assets/games/57-kyotei.js",
 "./assets/games/58-autorace.js",
 "./assets/games/59-sportsbet.js",
 "./assets/games/69-checkers.js",
 "./assets/games/70-shogi.js",
 "./assets/games/71-pcb-farm.js",
 "./assets/games/73-kartgp.js",
 "./assets/games/76-wave4.js",
 "./assets/games/78-chaos-board.js",
 "./assets/games/79-stocks.js",
 "./assets/games/81-hitokaki.js",
 "./assets/games/82-arrowpuzzle.js",
 "./assets/games/83-tictactoe.js",
 "./assets/games/84-smashdown.js",
 "./assets/games/85-tunnelrush.js",
 "./assets/games/86-rusharmy.js",
 "./assets/games/87-holes.js",
 "./assets/games/88-patapin.js",
 "./assets/games/98-pitch-quiz.js",
 "./assets/games/99-qrmaze.js",
 "./assets/gomoku/gomoku-core-v2.js",
 "./assets/gquiz/gquiz-core-v2.js",
 "./assets/hanafuda/hanafuda-core-v2.js",
 "./assets/historysort/historysort-core-v2.js",
 "./assets/hitokaki/hitokaki-core-v2.js",
 "./assets/holdem/holdem-core-v2.js",
 "./assets/holes/holes-core-v2.js",
 "./assets/i18n/chunk-de.js",
 "./assets/i18n/chunk-en.js",
 "./assets/i18n/chunk-es.js",
 "./assets/i18n/chunk-fr.js",
 "./assets/i18n/chunk-it.js",
 "./assets/i18n/chunk-ko.js",
 "./assets/i18n/chunk-pt.js",
 "./assets/i18n/chunk-zh.js",
 "./assets/i18n/chunk-zht.js",
 "./assets/jigsaw/jigsaw-core-v2.js",
 "./assets/kart/kart-core-v2.js",
 "./assets/langquiz/langquiz-core-v2.js",
 "./assets/league/league-core-v2.js",
 "./assets/library-data.js",
 "./assets/library-i18n.js",
 "./assets/linedraw/linedraw-core-v2.js",
 "./assets/lottery/lottery-core-v2.js",
 "./assets/mahjong/app-merged.css",
 "./assets/mahjong/app-merged.js",
 "./assets/mahjong/mahjong-core-v2.js",
 "./assets/mapquiz/mapquiz-core-v2.js",
 "./assets/memory/memory-core-v2.js",
 "./assets/mines/mines-core-v2.js",
 "./assets/minigames/minigames-core-v2.js",
 "./assets/mole/mole-core-v2.js",
 "./assets/museum.js",
 "./assets/myroom/myroom-core-v2.js",
 "./assets/nobel-data.js",
 "./assets/nobellab/nobellab-core-v2.js",
 "./assets/nobelwall/nobelwall-core-v2.js",
 "./assets/nonogram/nonogram-core-v2.js",
 "./assets/notes/notes-core-v2.js",
 "./assets/pachinko/pachinko-core-v2.js",
 "./assets/pachinko/pachinko-hane-core.js",
 "./assets/patapin/patapin-core-v2.js",
 "./assets/pcbfarm/pcbfarm-core-v2.js",
 "./assets/pinball/pinball-core-v2.js",
 "./assets/pitch/pitch-core-v2.js",
 "./assets/poker/poker-core-v2.js",
 "./assets/qrmaze/qrmaze-core-v2.js",
 "./assets/racing/race-core-v2.js",
 "./assets/remote/remote-core-v2.js",
 "./assets/retro/retro-core-v2.js",
 "./assets/reversi/reversi-core-v2.js",
 "./assets/rhythm/rhythm-core-v2.js",
 "./assets/roulette/roulette-core-v2.js",
 "./assets/rubik/rubik-core-v2.js",
 "./assets/rusharmy/rusharmy-core-v2.js",
 "./assets/shanghai/shanghai-core-v2.js",
 "./assets/shogi/shogi-core-v2.js",
 "./assets/shooter/shooter-core-v2.js",
 "./assets/sicbo/sicbo-core-v2.js",
 "./assets/simon/simon-core-v2.js",
 "./assets/slots/slot-core-v2.js",
 "./assets/smashdown/smashdown-core-v2.js",
 "./assets/snake/snake-core-v2.js",
 "./assets/sokoban/sokoban-core-v2.js",
 "./assets/sportsbet/sportsbet-core-v2.js",
 "./assets/stocks/stocks-core-v2.js",
 "./assets/stocks/stocks-seed-real.js",
 "./assets/sudoku/sudoku-core-v2.js",
 "./assets/synapse/synth-core-v2.js",
 "./assets/tangram/tangram-core-v2.js",
 "./assets/tictactoe/tictactoe-core-v2.js",
 "./assets/trophies/trophies-core-v2.js",
 "./assets/tunnelrush/tunnelrush-core-v2.js",
 "./assets/turntable/turntable-core-v2.js",
 "./assets/typing/typing-core-v2.js",
 "./assets/videopoker/videopoker-core-v2.js",
 "./assets/vip/vip-core-v2.js",
 "./assets/wordguess/wordguess-core-v2.js",
 "./assets/yoibarai/game.js",
 "./assets/yoibarai/index.html",
 "../shared/three.module.js",
 "./astra/index.html",
 "./astra/js/core.js",
 "./astra/js/data.js",
 "./astra/js/main.js",
 "./astra/js/render.js",
 "./buzan-slot/assets/buzan-fit.js",
 "./buzan-slot/assets/buzan-i18n.js",
 "./buzan-slot/assets/gh-shim.js",
 "./buzan-slot/assets/index-ZvJ7Ny-0.js",
 "./buzan-slot/assets/index-fY7J7hs9.js",
 "./buzan-slot/assets/index-h0nf2tf3.css",
 "./buzan-slot/assets/index-y4gfjyh9.js",
 "./buzan-slot/assets/kouka-layer.js",
 "./buzan-slot/index.html",
 "./chibi-tts-lab/index.html",
 "./index.html",
 "./manifest.webmanifest",
 "./space-6.html",
 "./staging-bn806-MANIFEST.sha256"
];
var PRECACHE_FULL_URLS = [
 "./assets/bgm-radio-blues.mp3",
 "./assets/capsuleclub/LICENSE",
 "./assets/capsuleclub/components/claw/sounds/claw-grab.wav",
 "./assets/capsuleclub/components/claw/sounds/claw-open.wav",
 "./assets/capsuleclub/components/claw/sounds/drawer-close.wav",
 "./assets/capsuleclub/components/claw/sounds/drawer-open.wav",
 "./assets/capsuleclub/components/claw/sounds/gantry-bed.wav",
 "./assets/capsuleclub/components/claw/sounds/hover-1.wav",
 "./assets/capsuleclub/components/claw/sounds/hover-2.wav",
 "./assets/capsuleclub/components/claw/sounds/hover-3.wav",
 "./assets/capsuleclub/components/claw/sounds/pop-1.wav",
 "./assets/capsuleclub/components/claw/sounds/pop-2.wav",
 "./assets/capsuleclub/components/claw/sounds/pop-3.wav",
 "./assets/capsuleclub/components/claw/sounds/pop-4.wav",
 "./assets/capsuleclub/components/claw/sounds/pop-5.wav",
 "./assets/capsuleclub/components/claw/sounds/return-drop.wav",
 "./assets/capsuleclub/components/claw/sounds/toy-bounce.wav",
 "./assets/capsuleclub/components/claw/sounds/winch-down.wav",
 "./assets/capsuleclub/components/claw/sounds/winch-up.wav",
 "./assets/capsuleclub/components/dropzone/sample-duck.png",
 "./assets/capsuleclub/components/dropzone/sounds/bounce.wav",
 "./assets/capsuleclub/components/dropzone/sounds/charge-bed.wav",
 "./assets/capsuleclub/components/dropzone/sounds/file-swoosh.wav",
 "./assets/capsuleclub/components/dropzone/sounds/lid-close.wav",
 "./assets/capsuleclub/components/dropzone/sounds/lid-open.wav",
 "./assets/capsuleclub/components/dropzone/sounds/pop-1.wav",
 "./assets/capsuleclub/components/dropzone/sounds/pop-2.wav",
 "./assets/capsuleclub/components/dropzone/sounds/pop-3.wav",
 "./assets/capsuleclub/components/dropzone/sounds/pop-4.wav",
 "./assets/capsuleclub/components/dropzone/sounds/pop-5.wav",
 "./assets/capsuleclub/components/dropzone/sounds/rattle.wav",
 "./assets/capsuleclub/components/dropzone/sounds/reset.wav",
 "./assets/capsuleclub/components/dropzone/sounds/seal-snap.wav",
 "./assets/capsuleclub/components/dropzone/sounds/smoke-poof.wav",
 "./assets/capsuleclub/components/dropzone/sounds/tick-1.wav",
 "./assets/capsuleclub/components/dropzone/sounds/tick-2.wav",
 "./assets/capsuleclub/components/dropzone/sounds/tick-3.wav",
 "./assets/capsuleclub/components/dropzone/sounds/tick-4.wav",
 "./assets/capsuleclub/components/dropzone/sounds/tick-5.wav",
 "./assets/capsuleclub/components/loader/sounds/bumper.wav",
 "./assets/capsuleclub/components/loader/sounds/clack-1.wav",
 "./assets/capsuleclub/components/loader/sounds/clack-2.wav",
 "./assets/capsuleclub/components/loader/sounds/clack-3.wav",
 "./assets/capsuleclub/components/loader/sounds/clack-4.wav",
 "./assets/capsuleclub/components/loader/sounds/crank-1.wav",
 "./assets/capsuleclub/components/loader/sounds/crank-2.wav",
 "./assets/capsuleclub/components/loader/sounds/crank-3.wav",
 "./assets/capsuleclub/components/loader/sounds/crank-4.wav",
 "./assets/capsuleclub/components/loader/sounds/dispense-1.wav",
 "./assets/capsuleclub/components/loader/sounds/dispense-2.wav",
 "./assets/capsuleclub/components/loader/sounds/dispense-3.wav",
 "./assets/capsuleclub/components/loader/sounds/pop-1.wav",
 "./assets/capsuleclub/components/loader/sounds/pop-2.wav",
 "./assets/capsuleclub/components/loader/sounds/pop-3.wav",
 "./assets/capsuleclub/components/loader/sounds/pop-4.wav",
 "./assets/capsuleclub/components/loader/sounds/pop-5.wav",
 "./assets/capsuleclub/components/loader/sounds/rattle-1.wav",
 "./assets/capsuleclub/components/loader/sounds/rattle-2.wav",
 "./assets/capsuleclub/components/loader/sounds/reset.wav",
 "./assets/capsuleclub/components/loader/sounds/roll-loop.wav",
 "./assets/capsuleclub/components/plunger/sounds/cup-land.wav",
 "./assets/capsuleclub/components/plunger/sounds/loop-roll.wav",
 "./assets/capsuleclub/components/plunger/sounds/overcharge.wav",
 "./assets/capsuleclub/components/plunger/sounds/pop-1.wav",
 "./assets/capsuleclub/components/plunger/sounds/pop-2.wav",
 "./assets/capsuleclub/components/plunger/sounds/pop-3.wav",
 "./assets/capsuleclub/components/plunger/sounds/pop-4.wav",
 "./assets/capsuleclub/components/plunger/sounds/pop-5.wav",
 "./assets/capsuleclub/components/plunger/sounds/rattle-1.wav",
 "./assets/capsuleclub/components/plunger/sounds/rattle-2.wav",
 "./assets/capsuleclub/components/plunger/sounds/reload.wav",
 "./assets/capsuleclub/components/plunger/sounds/rollback.wav",
 "./assets/capsuleclub/components/plunger/sounds/tension-1.wav",
 "./assets/capsuleclub/components/plunger/sounds/tension-2.wav",
 "./assets/capsuleclub/components/plunger/sounds/tension-3.wav",
 "./assets/capsuleclub/components/plunger/sounds/tension-4.wav",
 "./assets/capsuleclub/components/plunger/sounds/tension-5.wav",
 "./assets/capsuleclub/components/plunger/sounds/tension-6.wav",
 "./assets/capsuleclub/components/plunger/sounds/twang-1.wav",
 "./assets/capsuleclub/components/plunger/sounds/twang-2.wav",
 "./assets/capsuleclub/components/plunger/sounds/twang-3.wav",
 "./assets/capsuleclub/stickers/astro-bunny.webp",
 "./assets/capsuleclub/stickers/barista-bear.webp",
 "./assets/capsuleclub/stickers/bathrobe-bogwart.webp",
 "./assets/capsuleclub/stickers/bear-ears.webp",
 "./assets/capsuleclub/stickers/bogwart.webp",
 "./assets/capsuleclub/stickers/bunny-bag.webp",
 "./assets/capsuleclub/stickers/bunny-bearskin.webp",
 "./assets/capsuleclub/stickers/cardboard-bear.webp",
 "./assets/capsuleclub/stickers/chunky-pigeon.webp",
 "./assets/capsuleclub/stickers/coffee-frog.webp",
 "./assets/capsuleclub/stickers/cosmic-frog.webp",
 "./assets/capsuleclub/stickers/crumpled-receipt.webp",
 "./assets/capsuleclub/stickers/cyber-bogwart.webp",
 "./assets/capsuleclub/stickers/dj-pip.webp",
 "./assets/capsuleclub/stickers/dragon-pip.webp",
 "./assets/capsuleclub/stickers/dropped-cone.webp",
 "./assets/capsuleclub/stickers/duck.webp",
 "./assets/capsuleclub/stickers/frog-boots.webp",
 "./assets/capsuleclub/stickers/golden-bogwart.webp",
 "./assets/capsuleclub/stickers/grumpy-toast.webp",
 "./assets/capsuleclub/stickers/half-carrot.webp",
 "./assets/capsuleclub/stickers/honey-jar.webp",
 "./assets/capsuleclub/stickers/king-bruno.webp",
 "./assets/capsuleclub/stickers/lonely-lilypad.webp",
 "./assets/capsuleclub/stickers/matcha-boba.webp",
 "./assets/capsuleclub/stickers/mecha-bogwart.webp",
 "./assets/capsuleclub/stickers/mini-capsule.webp",
 "./assets/capsuleclub/stickers/mushroom-toad.webp",
 "./assets/capsuleclub/stickers/noodle-bunny.webp",
 "./assets/capsuleclub/stickers/offduty.webp",
 "./assets/capsuleclub/stickers/picnic-duo.webp",
 "./assets/capsuleclub/stickers/pip-bruno.webp",
 "./assets/capsuleclub/stickers/pips-shades.webp",
 "./assets/capsuleclub/stickers/pirate-frog.webp",
 "./assets/capsuleclub/stickers/plush-dumbbell.webp",
 "./assets/capsuleclub/stickers/pool-frog.webp",
 "./assets/capsuleclub/stickers/ramen-bruno.webp",
 "./assets/capsuleclub/stickers/rusty-can.webp",
 "./assets/capsuleclub/stickers/samurai-snail.webp",
 "./assets/capsuleclub/stickers/shogun-duo.webp",
 "./assets/capsuleclub/stickers/single-flipflop.webp",
 "./assets/capsuleclub/stickers/sir-quacks.webp",
 "./assets/capsuleclub/stickers/skate-pip.webp",
 "./assets/capsuleclub/stickers/sleeping-snail.webp",
 "./assets/capsuleclub/stickers/sock.webp",
 "./assets/capsuleclub/stickers/soggy-box.webp",
 "./assets/capsuleclub/stickers/squished-croissant.webp",
 "./assets/capsuleclub/stickers/sushi-bear.webp",
 "./assets/capsuleclub/stickers/trophy-trio.webp",
 "./assets/capsuleclub/stickers/wizard-bogwart.webp",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/bB.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/bK.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/bN.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/bP.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/bQ.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/bR.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/board.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/wB.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/wK.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/wN.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/wP.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/wQ.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/chess/assets/chess3d/wR.glb",
 "./assets/coin-face-back.png",
 "./assets/coin-face-front.png",
 "./assets/coin-spin.png",
 "./assets/hanafuda/April_Kasu_1.svg",
 "./assets/hanafuda/April_Kasu_2.svg",
 "./assets/hanafuda/April_Tane.svg",
 "./assets/hanafuda/April_Tanzaku.svg",
 "./assets/hanafuda/August_Hikari.svg",
 "./assets/hanafuda/August_Kasu_1.svg",
 "./assets/hanafuda/August_Kasu_2.svg",
 "./assets/hanafuda/August_Tane.svg",
 "./assets/hanafuda/December_Hikari.svg",
 "./assets/hanafuda/December_Kasu_1.svg",
 "./assets/hanafuda/December_Kasu_2.svg",
 "./assets/hanafuda/December_Kasu_3.svg",
 "./assets/hanafuda/February_Kasu_1.svg",
 "./assets/hanafuda/February_Kasu_2.svg",
 "./assets/hanafuda/February_Tane.svg",
 "./assets/hanafuda/February_Tanzaku.svg",
 "./assets/hanafuda/January_Hikari.svg",
 "./assets/hanafuda/January_Kasu_1.svg",
 "./assets/hanafuda/January_Kasu_2.svg",
 "./assets/hanafuda/January_Tanzaku.svg",
 "./assets/hanafuda/July_Kasu_1.svg",
 "./assets/hanafuda/July_Kasu_2.svg",
 "./assets/hanafuda/July_Tane.svg",
 "./assets/hanafuda/July_Tanzaku.svg",
 "./assets/hanafuda/June_Kasu_1.svg",
 "./assets/hanafuda/June_Kasu_2.svg",
 "./assets/hanafuda/June_Tane.svg",
 "./assets/hanafuda/June_Tanzaku.svg",
 "./assets/hanafuda/March_Hikari.svg",
 "./assets/hanafuda/March_Kasu_1.svg",
 "./assets/hanafuda/March_Kasu_2.svg",
 "./assets/hanafuda/March_Tanzaku.svg",
 "./assets/hanafuda/May_Kasu_1.svg",
 "./assets/hanafuda/May_Kasu_2.svg",
 "./assets/hanafuda/May_Tane.svg",
 "./assets/hanafuda/May_Tanzaku.svg",
 "./assets/hanafuda/November_Hikari.svg",
 "./assets/hanafuda/November_Kasu.svg",
 "./assets/hanafuda/November_Tane.svg",
 "./assets/hanafuda/November_Tanzaku.svg",
 "./assets/hanafuda/October_Kasu_1.svg",
 "./assets/hanafuda/October_Kasu_2.svg",
 "./assets/hanafuda/October_Tane.svg",
 "./assets/hanafuda/October_Tanzaku.svg",
 "./assets/hanafuda/September_Kasu_1.svg",
 "./assets/hanafuda/September_Kasu_2.svg",
 "./assets/hanafuda/September_Tane.svg",
 "./assets/hanafuda/September_Tanzaku.svg",
 "./assets/icon-512.png",
 "./assets/mahjong/assets/aka1-66-90-l-ch7nw3g1.png",
 "./assets/mahjong/assets/aka2-66-90-l-9h6d4vre.png",
 "./assets/mahjong/assets/aka3-66-90-l-3tx85z36.png",
 "./assets/mahjong/assets/call-chi-9ba30h01.mp3",
 "./assets/mahjong/assets/call-kan-fwtydt29.mp3",
 "./assets/mahjong/assets/call-pon-vbzg4jqk.mp3",
 "./assets/mahjong/assets/call-riichi-m7c3t18j.mp3",
 "./assets/mahjong/assets/call-ron-9xxx847c.mp3",
 "./assets/mahjong/assets/call-tsumo-rqq6wb5v.mp3",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/chun-h71qtv1t.glb",
 "./assets/mahjong/assets/chun-rt1haqc7.png",
 "./assets/mahjong/assets/haku-4ts09py5.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/haku-z37rjf9q.glb",
 "./assets/mahjong/assets/hatsu-ghda5hsc.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/hatsu-zfq0wz0c.glb",
 "./assets/mahjong/assets/ji1-66-90-l-hr3qscjy.png",
 "./assets/mahjong/assets/ji2-66-90-l-dcvn9g0z.png",
 "./assets/mahjong/assets/ji3-66-90-l-900yhf29.png",
 "./assets/mahjong/assets/ji4-66-90-l-f85kgx87.png",
 "./assets/mahjong/assets/ji5-66-90-l-pgwccen9.png",
 "./assets/mahjong/assets/ji6-66-90-l-y0ec8gbn.png",
 "./assets/mahjong/assets/ji7-66-90-l-3v2c5b7p.png",
 "./assets/mahjong/assets/man1-583zddas.png",
 "./assets/mahjong/assets/man1-66-90-l-432e2j7f.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man1-aa5js7pj.glb",
 "./assets/mahjong/assets/man2-66-90-l-mdqa4080.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man2-baeqc6b0.glb",
 "./assets/mahjong/assets/man2-zknfvrja.png",
 "./assets/mahjong/assets/man3-66-90-l-c3ma5zd0.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man3-pthm4xgw.glb",
 "./assets/mahjong/assets/man3-rw7jh11k.png",
 "./assets/mahjong/assets/man4-66-90-l-bdmcybyg.png",
 "./assets/mahjong/assets/man4-fasvm2ca.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man4-r3vfj12n.glb",
 "./assets/mahjong/assets/man5-372xs40h.png",
 "./assets/mahjong/assets/man5-66-90-l-z46me5km.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man5-h8qwm2q2.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man5-red-2zcrcmnv.glb",
 "./assets/mahjong/assets/man5-red-hypjzf8f.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man6-21frvk9x.glb",
 "./assets/mahjong/assets/man6-66-90-l-j8fk1swj.png",
 "./assets/mahjong/assets/man6-9s49hfr4.png",
 "./assets/mahjong/assets/man7-66-90-l-9ct62zna.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man7-fhkjggzb.glb",
 "./assets/mahjong/assets/man7-gvt7wp9z.png",
 "./assets/mahjong/assets/man8-66-90-l-9v76gdyq.png",
 "./assets/mahjong/assets/man8-f80xw5y2.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man8-v6w53ken.glb",
 "./assets/mahjong/assets/man9-66-90-l-c4gg6rx0.png",
 "./assets/mahjong/assets/man9-knd0vmj9.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/man9-tzqx15kn.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/nan-khr06dxy.glb",
 "./assets/mahjong/assets/nan-rajtvnv8.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pei-5mb63bce.glb",
 "./assets/mahjong/assets/pei-bys5cx8m.png",
 "./assets/mahjong/assets/pin1-1yypn06j.png",
 "./assets/mahjong/assets/pin1-66-90-l-yxc46mjx.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin1-yc7cv613.glb",
 "./assets/mahjong/assets/pin2-1myaq2em.png",
 "./assets/mahjong/assets/pin2-66-90-l-zzt2b115.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin2-f0f6sx3x.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin3-5d3zbgn7.glb",
 "./assets/mahjong/assets/pin3-66-90-l-v4cgrg02.png",
 "./assets/mahjong/assets/pin3-jf36g539.png",
 "./assets/mahjong/assets/pin4-66-90-l-nqkhqdh4.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin4-cqbsya1a.glb",
 "./assets/mahjong/assets/pin4-hxrcywm0.png",
 "./assets/mahjong/assets/pin5-0y9bpfeb.png",
 "./assets/mahjong/assets/pin5-66-90-l-jhyw128c.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin5-ebppydkx.glb",
 "./assets/mahjong/assets/pin5-red-3q3d4rb2.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin5-red-v3wckmaf.glb",
 "./assets/mahjong/assets/pin6-66-90-l-srqvsk2s.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin6-w2nmdvps.glb",
 "./assets/mahjong/assets/pin6-yrcrtj1n.png",
 "./assets/mahjong/assets/pin7-66-90-l-qfs397jd.png",
 "./assets/mahjong/assets/pin7-9s6gtbdq.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin7-f54dnqe0.glb",
 "./assets/mahjong/assets/pin8-66-90-l-aracyg62.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin8-770ctsr7.glb",
 "./assets/mahjong/assets/pin8-p0rwx7s8.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/pin9-59bk6wmv.glb",
 "./assets/mahjong/assets/pin9-66-90-l-a99ngy1g.png",
 "./assets/mahjong/assets/pin9-qzdsy43q.png",
 "./assets/mahjong/assets/sha-4dtq62g4.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sha-rxv3q0a5.glb",
 "./assets/mahjong/assets/sou1-2yq9982e.png",
 "./assets/mahjong/assets/sou1-66-90-l-02nym84x.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou1-6z83e2b7.glb",
 "./assets/mahjong/assets/sou2-66-90-l-xrfe76x1.png",
 "./assets/mahjong/assets/sou2-myvzbx8k.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou2-z9xqwmyd.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou3-3efd13j9.glb",
 "./assets/mahjong/assets/sou3-4k56y833.png",
 "./assets/mahjong/assets/sou3-66-90-l-qk2mq5nb.png",
 "./assets/mahjong/assets/sou4-66-90-l-yxj9m3m8.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou4-jba3qh1c.glb",
 "./assets/mahjong/assets/sou4-mjzknebx.png",
 "./assets/mahjong/assets/sou5-2pkbhh1q.png",
 "./assets/mahjong/assets/sou5-66-90-l-pn7xcmnw.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou5-acvn361n.glb",
 "./assets/mahjong/assets/sou5-red-aft4nmvz.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou5-red-vqc4928y.glb",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou6-2n20g89h.glb",
 "./assets/mahjong/assets/sou6-66-90-l-dpkz08zn.png",
 "./assets/mahjong/assets/sou6-7q5kx0nb.png",
 "./assets/mahjong/assets/sou7-66-90-l-1q18cmm2.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou7-ad594nt1.glb",
 "./assets/mahjong/assets/sou7-z1c8mrxe.png",
 "./assets/mahjong/assets/sou8-66-90-l-krs78dxs.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou8-x0mb4jbm.glb",
 "./assets/mahjong/assets/sou8-x344evfd.png",
 "./assets/mahjong/assets/sou9-66-90-l-c9x4tyst.png",
 "./assets/mahjong/assets/sou9-6z5s3ve8.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/sou9-9tb6p6nf.glb",
 "./assets/mahjong/assets/ton-4ygwjw0n.png",
 "https://christopher-studio-assets.pages.dev/arcade/assets/mahjong/assets/ton-6z56ax24.glb",
 "./buzan-slot/assets/FXV-P1-dycfrvqz.webm",
 "./buzan-slot/assets/FXV-P2-npaby2wj.webm",
 "./buzan-slot/assets/FXV-P3-ev4d70k3.webm",
 "./buzan-slot/assets/FXV-P4-wmwvdff6.webm",
 "./buzan-slot/assets/FXV-P5-3sb2hptw.webm",
 "./buzan-slot/assets/FXV-S1-gwbgq7x9.webm",
 "./buzan-slot/assets/FXV-S2-1azh9e64.webm",
 "./buzan-slot/assets/FXV-S3-xm3cc8j0.webm",
 "./buzan-slot/assets/FXV-S4-vc3a43m3.webm",
 "./buzan-slot/assets/FXV-S5-jw831yjm.webm",
 "./buzan-slot/assets/MV-ACC-c8t3tpeq.webm",
 "./buzan-slot/assets/MV-CHAOS-jsbjsg17.webm",
 "./buzan-slot/assets/MV-FIN-rg8zef5c.webm",
 "./buzan-slot/assets/MV-OP-xes1hdcw.webm",
 "./buzan-slot/assets/VE-01-6s3s196v.webm",
 "./buzan-slot/assets/VE-02-2ab8atzx.webm",
 "./buzan-slot/assets/VE-03-7yektzr0.webm",
 "./buzan-slot/assets/VE-04-qxc80c9d.webm",
 "./buzan-slot/assets/VE-05-5kztbqmv.webm",
 "./buzan-slot/assets/VE-06-z73xdn08.webm",
 "./buzan-slot/assets/VE-07-egj3jhk2.webm",
 "./buzan-slot/assets/VE-08-s75j9egs.webm",
 "./buzan-slot/assets/VE-09-r90dk5vm.webm",
 "./buzan-slot/assets/VE-10-x0xwhqwy.webm",
 "./buzan-slot/assets/VE-11-nqcv5rjx.webm",
 "./buzan-slot/assets/brass-head-focus-j3n16zsq.webp",
 "./buzan-slot/assets/brass-head-laugh-d00wj9d1.webp",
 "./buzan-slot/assets/brass-head-sw8kcbnc.webp",
 "./buzan-slot/assets/chaos-bwgkx6nn.webp",
 "./buzan-slot/assets/coffee-lady-body-8p3n73v8.webp",
 "./buzan-slot/assets/coffee-lady-head-j6sx2exh.webp",
 "./buzan-slot/assets/coffee-lady-tray-ggv06ww8.webp",
 "./buzan-slot/assets/coin-dot-back-44-s59nqnrp.png",
 "./buzan-slot/assets/coin-dot-front-22-8zq5zyy7.png",
 "./buzan-slot/assets/coin-dot-front-44-cap3t547.png",
 "./buzan-slot/assets/coin-dot-spin-44-fa64bt92.png",
 "./buzan-slot/assets/coin-face-front-d34hqnas.png",
 "./buzan-slot/assets/csym-bar-ak6azqpz.webp",
 "./buzan-slot/assets/csym-bell-rc4q65k4.webp",
 "./buzan-slot/assets/csym-budou-566kj7ep.webp",
 "./buzan-slot/assets/csym-cherry-erga93qg.webp",
 "./buzan-slot/assets/csym-pierro-p0wsn9cz.webp",
 "./buzan-slot/assets/csym-replay-ctrrge4d.webp",
 "./buzan-slot/assets/csym-seven-k656b54s.webp",
 "./buzan-slot/assets/daina-beard-9ecer7zq.webp",
 "./buzan-slot/assets/daina-beard-head-451rd87a.webp",
 "./buzan-slot/assets/daina-cafe-vcagmcaj.webp",
 "./buzan-slot/assets/daina-guitar-8mgfch6y.webp",
 "./buzan-slot/assets/daina-neutral-head-vms8pm0w.webp",
 "./buzan-slot/assets/daina-part-back-q7bnaj6x.webp",
 "./buzan-slot/assets/daina-part-background-ez5wkbwm.webp",
 "./buzan-slot/assets/daina-part-brow-left-dzxxsn3s.webp",
 "./buzan-slot/assets/daina-part-brow-right-tfp0aaek.webp",
 "./buzan-slot/assets/daina-part-face-btse0trk.webp",
 "./buzan-slot/assets/daina-part-fringe-ec8gty2y.webp",
 "./buzan-slot/assets/daina-part-glasses-2cx90thk.webp",
 "./buzan-slot/assets/daina-part-iris-left-8xeqn7r0.webp",
 "./buzan-slot/assets/daina-part-iris-right-xnn97mf2.webp",
 "./buzan-slot/assets/daina-part-lash-left-jgp7x7qe.webp",
 "./buzan-slot/assets/daina-part-lash-right-79h5qggd.webp",
 "./buzan-slot/assets/daina-part-mouth-7pwe3emb.webp",
 "./buzan-slot/assets/daina-part-mouth-a-sfgmbx6v.webp",
 "./buzan-slot/assets/daina-part-mouth-closed-23c5q789.webp",
 "./buzan-slot/assets/daina-part-neck-nh67myme.webp",
 "./buzan-slot/assets/daina-part-nose-9cxkjvhb.webp",
 "./buzan-slot/assets/daina-part-torso-cy5ms5xm.webp",
 "./buzan-slot/assets/daina-part-white-left-mcsfhgcx.webp",
 "./buzan-slot/assets/daina-part-white-right-x88cxnwm.webp",
 "./buzan-slot/assets/daina-shout-head-yjrzw82x.webp",
 "./buzan-slot/assets/daina-shout-pqgj1npt.webp",
 "./buzan-slot/assets/daina-shy-head-a002ygx1.webp",
 "./buzan-slot/assets/daina-sleepy-head-q5gpkwg8.webp",
 "./buzan-slot/assets/daina-smile-1d6zke43.webp",
 "./buzan-slot/assets/daina-smile-body-nkxb6mrp.webp",
 "./buzan-slot/assets/daina-smile-head-1xtwxzxt.webp",
 "./buzan-slot/assets/daina-tie-3vjjdwzd.webp",
 "./buzan-slot/assets/daina-tie-head-9mfvfk2h.webp",
 "./buzan-slot/assets/daina-trumpet-head-gc908k1f.webp",
 "./buzan-slot/assets/daina-trumpet-xbmz9mqw.webp",
 "./buzan-slot/assets/defense-4btprm90.webp",
 "./buzan-slot/assets/dot-daina-blink-ahp7waz1.png",
 "./buzan-slot/assets/dot-daina-cheer-gzknfy1f.png",
 "./buzan-slot/assets/dot-daina-idle-a-rtxyhk2y.png",
 "./buzan-slot/assets/dot-daina-idle-b-bemfe88r.png",
 "./buzan-slot/assets/dot-daina-jump-1-ry57kfnr.png",
 "./buzan-slot/assets/dot-daina-jump-2-kp2ej3cw.png",
 "./buzan-slot/assets/dot-daina-jump-3-kmmn37bn.png",
 "./buzan-slot/assets/dot-daina-jump-4-12qhkswn.png",
 "./buzan-slot/assets/dot-daina-jump-5-ry57kfnr.png",
 "./buzan-slot/assets/dot-daina-jump-6-2rv1p352.png",
 "./buzan-slot/assets/dot-daina-surprise-1-rtxyhk2y.png",
 "./buzan-slot/assets/dot-daina-surprise-2-17fh8mzf.png",
 "./buzan-slot/assets/dot-daina-walk-1-zsn89s3r.png",
 "./buzan-slot/assets/dot-daina-walk-2-1an89vb9.png",
 "./buzan-slot/assets/dot-daina-walkc-1-zsn89s3r.png",
 "./buzan-slot/assets/dot-daina-walkc-2-4c9vgdbh.png",
 "./buzan-slot/assets/dot-daina-walkc-3-exk9njr1.png",
 "./buzan-slot/assets/dot-daina-walkc-4-nccn88sz.png",
 "./buzan-slot/assets/dot-medal-1-vsj2n96n.png",
 "./buzan-slot/assets/dot-medal-2-0gak0k84.png",
 "./buzan-slot/assets/dot-medal-3-q1wvg2ts.png",
 "./buzan-slot/assets/dot-medal-4-0gak0k84.png",
 "./buzan-slot/assets/dot-peek-1-vdev0360.png",
 "./buzan-slot/assets/dot-peek-2-0szwvg5w.png",
 "./buzan-slot/assets/dot-peek-3-pzwhm9b4.png",
 "./buzan-slot/assets/dot-peek-4-jwmag837.png",
 "./buzan-slot/assets/dot-peek-5-fw0kv2wr.png",
 "./buzan-slot/assets/dot-peek-6-0szwvg5w.png",
 "./buzan-slot/assets/dot-petal-6m0tm14w.png",
 "./buzan-slot/assets/dot-petalspin-1-0fy9wc4p.png",
 "./buzan-slot/assets/dot-petalspin-2-73dka9tz.png",
 "./buzan-slot/assets/dot-petalspin-3-n4g4hk76.png",
 "./buzan-slot/assets/dot-petalspin-4-4y3fr5ac.png",
 "./buzan-slot/assets/dot-sparkle-1-wjm7ffaq.png",
 "./buzan-slot/assets/dot-sparkle-2-qjbdq87j.png",
 "./buzan-slot/assets/dot-sparkle-3-tcsz4yah.png",
 "./buzan-slot/assets/dot-sparkle-4-hcxafbwx.png",
 "./buzan-slot/assets/dot-sweat-1-3wrsv5pv.png",
 "./buzan-slot/assets/dot-sweat-2-wqjv9fb7.png",
 "./buzan-slot/assets/flag-bg-89f97r5v.webp",
 "./buzan-slot/assets/flag-cloth-8z4exa9r.webp",
 "./buzan-slot/assets/flag-petals-63yp9mfz.webp",
 "./buzan-slot/assets/flag-pole-71acpczr.webp",
 "./buzan-slot/assets/grandma-wtcqdy8n.webp",
 "./buzan-slot/assets/hanako-606m8p2h.webp",
 "./buzan-slot/assets/hanako-laugh-ptp8c7w4.webp",
 "./buzan-slot/assets/hanako-surprise-48pew89h.webp",
 "./buzan-slot/assets/junta-sleepy-v8gmzp6q.webp",
 "./buzan-slot/assets/junta-smile-d5yfrv80.webp",
 "./buzan-slot/assets/junta-yyeb23e0.webp",
 "./buzan-slot/assets/kiss-pose-6yc7z3y2.webp",
 "./buzan-slot/assets/kiss-t7ea2vma.webp",
 "./buzan-slot/assets/kouka/cinematic-inst.mp3",
 "./buzan-slot/assets/kouka/cinematic-vocal.mp3",
 "./buzan-slot/assets/kouka/citypop-inst.mp3",
 "./buzan-slot/assets/kouka/citypop-vocal.mp3",
 "./buzan-slot/assets/kouka/edm-inst.mp3",
 "./buzan-slot/assets/kouka/edm-vocal.mp3",
 "./buzan-slot/assets/kouka/lofi-inst.mp3",
 "./buzan-slot/assets/kouka/lofi-vocal.mp3",
 "./buzan-slot/assets/kouka/poprock-inst.mp3",
 "./buzan-slot/assets/kouka/poprock-vocal.mp3",
 "./buzan-slot/assets/mitsugashiwa-9qn0wzgq.webp",
 "./buzan-slot/assets/mochida-mogumogu-hybvsp6d.webp",
 "./buzan-slot/assets/mochida-puff-gvc0bn20.webp",
 "./buzan-slot/assets/mochida-ter8hmq1.webp",
 "./buzan-slot/assets/night-bodies-863xtvwz.webp",
 "./buzan-slot/assets/night-heads-d6q79ap4.webp",
 "./buzan-slot/assets/night-inpaint-ngc2hdzn.webp",
 "./buzan-slot/assets/ouendan-head-proud-8s3hxmk3.webp",
 "./buzan-slot/assets/ouendan-head-q7d7tqr3.webp",
 "./buzan-slot/assets/ouendan-head-shout-rzty2byd.webp",
 "./buzan-slot/assets/pachi-cell-l0-ssxh7jxe.webp",
 "./buzan-slot/assets/part-brass-tuba-hv7018vh.webp",
 "./buzan-slot/assets/part-cafe-hand-dbhq0ar8.webp",
 "./buzan-slot/assets/part-chaos-dryer-mrwqzfg4.webp",
 "./buzan-slot/assets/part-grandma-tray-699t6943.webp",
 "./buzan-slot/assets/part-guitar-arm-a8k9f8rp.webp",
 "./buzan-slot/assets/part-guts-fist-l-vwfmp4dh.webp",
 "./buzan-slot/assets/part-guts-fist-r-k9g9znmg.webp",
 "./buzan-slot/assets/part-hanako-hand-aa1pn4pd.webp",
 "./buzan-slot/assets/part-junta-hand-5ph08r3h.webp",
 "./buzan-slot/assets/part-mochida-bowl-qf2swr6a.webp",
 "./buzan-slot/assets/part-ouendan-fist-nce72288.webp",
 "./buzan-slot/assets/part-shinzato-thumb-l-735s6qff.webp",
 "./buzan-slot/assets/part-shinzato-thumb-r-m9ezrsy7.webp",
 "./buzan-slot/assets/part-shout-fist-l-3rgyre5s.webp",
 "./buzan-slot/assets/part-shout-fist-r-xf6nkyzm.webp",
 "./buzan-slot/assets/part-smile-hand-m0jjmtdx.webp",
 "./buzan-slot/assets/part-swim-towel-n33sc2nb.webp",
 "./buzan-slot/assets/part-teacher-chalk-3f8671b6.webp",
 "./buzan-slot/assets/part-tie-hand-5sv3rw63.webp",
 "./buzan-slot/assets/part-trumpet-jrmnq5kh.webp",
 "./buzan-slot/assets/plate-brass-16p0w68v.webp",
 "./buzan-slot/assets/plate-cafe-s84b2a91.webp",
 "./buzan-slot/assets/plate-chaos-fa4se7pj.webp",
 "./buzan-slot/assets/plate-grandma-fbz0amgx.webp",
 "./buzan-slot/assets/plate-guitar-3zqx6614.webp",
 "./buzan-slot/assets/plate-hanako-zpkvn3a2.webp",
 "./buzan-slot/assets/plate-junta-kdekdjce.webp",
 "./buzan-slot/assets/plate-mochida-dzwaskhm.webp",
 "./buzan-slot/assets/plate-ouendan-tksq2r1p.webp",
 "./buzan-slot/assets/plate-shinzato-hv5rh1b0.webp",
 "./buzan-slot/assets/plate-shout-0x1mjajp.webp",
 "./buzan-slot/assets/plate-smile-body-fgazntqm.webp",
 "./buzan-slot/assets/plate-smile-s2y36q3e.webp",
 "./buzan-slot/assets/plate-swim-99ynvxz6.webp",
 "./buzan-slot/assets/plate-teacher-qz4v0a6w.webp",
 "./buzan-slot/assets/plate-tie-rp0dfwgd.webp",
 "./buzan-slot/assets/plate-trumpet-jdejsyj4.webp",
 "./buzan-slot/assets/plate-yoshiman-guts-7z9h7w9d.webp",
 "./buzan-slot/assets/scene-arena-asyz70jx.webp",
 "./buzan-slot/assets/scene-cafe-26afjbn9.webp",
 "./buzan-slot/assets/scene-corridor-ae7vn84x.webp",
 "./buzan-slot/assets/scene-entrance-69f6492r.webp",
 "./buzan-slot/assets/scene-escalator-hah852ya.webp",
 "./buzan-slot/assets/scene-hall-p8318mme.webp",
 "./buzan-slot/assets/scene-library-sb0sctnm.webp",
 "./buzan-slot/assets/scene-night-6w9tfzce.webp",
 "./buzan-slot/assets/scene-pool-04w58a6g.webp",
 "./buzan-slot/assets/scene-shop-d276q8an.webp",
 "./buzan-slot/assets/scene-station-c4j378nt.webp",
 "./buzan-slot/assets/scene-study-gdqwbfw1.webp",
 "./buzan-slot/assets/shinzato-ky0cn8nz.webp",
 "./buzan-slot/assets/shinzato-serious-vqba7j7x.webp",
 "./buzan-slot/assets/shinzato-shout-ce5sj20w.webp",
 "./buzan-slot/assets/shop-group-bg-912bt3e9.webp",
 "./buzan-slot/assets/shop-group-bodies-dfkdm7cn.webp",
 "./buzan-slot/assets/shop-group-heads-fj7h7dez.webp",
 "./buzan-slot/assets/shop-group-tray-nqe2zq85.webp",
 "./buzan-slot/assets/swim-head-ggh506tp.webp",
 "./buzan-slot/assets/swim-head-serious-17avynnw.webp",
 "./buzan-slot/assets/swim-head-shout-jxpn5hm3.webp",
 "./buzan-slot/assets/sym-escalator-a8vzen11.webp",
 "./buzan-slot/assets/sym-gakuran-2tqr9bnq.webp",
 "./buzan-slot/assets/sym-gokoku-k5xnwzad.webp",
 "./buzan-slot/assets/sym-ipad-b3rh2ppd.webp",
 "./buzan-slot/assets/sym-pool-jnqdt2z7.webp",
 "./buzan-slot/assets/sym-sakura-4crt9743.webp",
 "./buzan-slot/assets/sym-seven-bvffnns0.webp",
 "./buzan-slot/assets/sym-wakazakura-2x7kgx6w.webp",
 "./buzan-slot/assets/tackle-mpjawy51.webp",
 "./buzan-slot/assets/teacher-head-fxv3ysag.webp",
 "./buzan-slot/assets/teacher-head-notice-9qj6vyvn.webp",
 "./buzan-slot/assets/teacher-head-surprise-qnknjy0s.webp",
 "./buzan-slot/assets/tooth-d9he1yt0.webp",
 "./buzan-slot/assets/yoshiman-guts-yws80pp3.webp",
 "./buzan-slot/assets/yoshiman-smile-de5x9baf.webp",
 "./buzan-slot/assets/yoshiman-surprise-qehdc26t.webp",
 "./buzan-slot/assets/yoshiman-yfm8ms0r.webp",
 "./icon-180.png",
 "./icon-192.png",
 "./icon-512.png",
 "./icon.webp"
];
var PRECACHE_STATE = "/__arcade-precache-state-v4.json";
var PRECACHE_DONE = "/__arcade-precache-done-v4";
var ROOT_FULL_MARKER = "/__studio-full-started-v5";
var PRECACHE_BUDGET_MS = 20000;
var PRECACHE_CONCURRENCY = 8;
var PRECACHE_MAX_ATTEMPTS = 3;
var PRECACHE_FETCH_TIMEOUT_MS = 25000;
var precacheRunning = false;
var lastRoundAt = 0;
/* Foreground yield (startup-speed lane, 2026-12-26): the same rule the
   root worker already follows. A navigate-triggered round used to run
   at full concurrency alongside the lobby's own first load — measured
   on the mirror: with the root FULL marker present, one ARCADE
   navigation was followed by 53 asset downloads within 45 s (vs ~3
   without the marker), straight through the boot window.
   The round now waits while a reader request is in flight or settled
   within the last two seconds, so background saving uses the network
   only in genuinely idle moments. */
var lastForegroundAt = 0;
var fgInFlight = 0;
function noteForeground() { lastForegroundAt = Date.now(); }
function trackForeground(p) {
  fgInFlight++;
  var done = function () { fgInFlight--; lastForegroundAt = Date.now(); };
  Promise.resolve(p).then(done, done);
  return p;
}

self.addEventListener("install", function (ev) {
  /* Install downloads NOTHING (owner decision, final form
     2026-12-22): the offline download starts only from the
     portal's download button, whose root-worker marker is what
     precacheRound waits for. Registering this worker on a first
     ARCADE visit must not pull hundreds of files behind the
     owner's back. */
  ev.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return (k.indexOf("arcade-pwa-") === 0 && k !== CACHE) ? caches.delete(k) : null; }));
    }).then(function () { return self.clients.claim(); })
  );
});

function hrefOf(u) {
  try { return new URL(u, self.registration.scope).href; } catch (e) { return u; }
}

function stateUrl(key) {
  return new URL(key, self.registration.scope).href;
}

/* Every URL stored in any cache of this origin: the fetch handler's
   caches.match() is global, so a file counts as saved wherever it
   physically sits (this worker's cache or the root worker's).
   The set is memoised in memory (enumerating thousands of entries
   takes over a minute on a loaded device) and updated on every
   store this worker makes; completion is decided on a fresh
   enumeration only (see precacheRound). */
var storedMemo = null;

function storedSet(fresh) {
  if (storedMemo && !fresh) return Promise.resolve(storedMemo);
  return caches.keys().then(function (names) {
    var set = {};
    function collect(name) {
      return caches.open(name).then(function (c) {
        return c.keys().then(function (reqs) {
          reqs.forEach(function (r) { set[r.url] = 1; });
        });
      }).catch(function () {});
    }
    return Promise.all(names.map(collect)).then(function () { storedMemo = set; return set; });
  }).catch(function () { return storedMemo || {}; });
}

function noteStored(url) {
  if (!storedMemo || !url) return;
  try { storedMemo[new URL(url, self.registration.scope).href] = 1; } catch (e) {}
}

function rootFullStarted() {
  var markerUrl = self.location.origin + ROOT_FULL_MARKER;
  return caches.match(markerUrl).then(function (hit) { return !!hit; }).catch(function () { return false; });
}

/* ---- Image integrity (same gate as the root worker) ----------------
   Bytes are verified BEFORE they are stored: byte count must match
   Content-Length when sent, leading bytes must match the format's
   magic, and where createImageBitmap exists the bytes must decode.
   A failed verification stores nothing and counts as a failed
   attempt — never as saved. */
var IMG_EXT = /\.(jpe?g|png|webp|gif|avif|svg)$/i;

function isImageReq(u, res) {
  var ct = "";
  try { ct = (res && res.headers && res.headers.get("content-type")) || ""; } catch (e) {}
  if (ct.indexOf("image/") === 0) return true;
  try { return IMG_EXT.test(new URL(u, self.location.origin).pathname); } catch (e) { return false; }
}

function magicOk(buf, ct) {
  var b = new Uint8Array(buf.slice(0, 16));
  function has(sig, off) {
    for (var i = 0; i < sig.length; i++) if (b[off + i] !== sig[i]) return false;
    return true;
  }
  if (ct.indexOf("image/png") >= 0) return has([0x89, 0x50, 0x4E, 0x47], 0);
  if (ct.indexOf("image/jpeg") >= 0) return has([0xFF, 0xD8, 0xFF], 0);
  if (ct.indexOf("image/gif") >= 0) return has([0x47, 0x49, 0x46, 0x38], 0);
  if (ct.indexOf("image/webp") >= 0) return has([0x52, 0x49, 0x46, 0x46], 0) && has([0x57, 0x45, 0x42, 0x50], 8);
  if (ct.indexOf("image/avif") >= 0) return has([0x66, 0x74, 0x79, 0x70], 4);
  return true;
}

function verifyImageBytes(res, buf) {
  var ct = "";
  var len = null;
  try {
    ct = res.headers.get("content-type") || "";
    var cl = res.headers.get("content-length");
    if (cl) len = parseInt(cl, 10);
  } catch (e) {}
  if (len !== null && !isNaN(len) && buf.byteLength !== len) return Promise.resolve(false);
  if (!magicOk(buf, ct)) return Promise.resolve(false);
  if (ct.indexOf("image/svg") >= 0 || typeof createImageBitmap === "undefined") return Promise.resolve(true);
  /* The decode itself is raced against a timeout: a decoder that
     never settles must fail the attempt, never wedge the round. */
  var decode = createImageBitmap(new Blob([buf], { type: ct || "image/png" }))
    .then(function (bmp) { if (bmp && bmp.close) bmp.close(); return true; })
    .catch(function () { return false; });
  var timeout = new Promise(function (res) { setTimeout(function () { res(false); }, 15000); });
  return Promise.race([decode, timeout]);
}

function putVerified(req, res) {
  if (!res || !res.ok || !isImageReq(typeof req === "string" ? req : req.url, res)) {
    if (res && res.ok) {
      var copy0 = res.clone();
      return caches.open(CACHE).then(function (c) { return c.put(req, copy0); })
        .then(function () { noteStored(typeof req === "string" ? req : req.url); return true; }).catch(function () { return false; });
    }
    return Promise.resolve(false);
  }
  var copy = res.clone();
  return copy.arrayBuffer().then(function (buf) {
    return verifyImageBytes(res, buf).then(function (ok) {
      if (!ok) return false;
      var headers = {};
      try { res.headers.forEach(function (v, k) { headers[k] = v; }); } catch (e) {}
      var stored = new Response(buf, { status: res.status, statusText: res.statusText, headers: headers });
      return caches.open(CACHE).then(function (c) { return c.put(req, stored); })
        .then(function () { noteStored(typeof req === "string" ? req : req.url); return true; })
        .catch(function () { return false; });
    });
  }).catch(function () { return false; });
}

function precacheRound(fromInstall, startFull, chained) {
  if (precacheRunning) return Promise.resolve();
  if (!fromInstall && !chained && Date.now() - lastRoundAt < 5000) return Promise.resolve();
  precacheRunning = true;
  var roundHadWork = false, roundNetErr = false;
  lastRoundAt = Date.now();
  return caches.open(CACHE).then(function (c) {
    return c.match(stateUrl(PRECACHE_DONE)).then(function (done) {
      if (done) return null;
      return c.match(stateUrl(PRECACHE_STATE)).then(function (stRes) {
        var state = { fullStarted: false, attempts: {}, givenUp: [] };
        if (stRes) {
          return stRes.json().then(function (j) { if (j) state = j; return state; }).catch(function () { return state; });
        }
        return state;
      }).then(function (state) {
        var markerP = state.fullStarted ? Promise.resolve(true)
          : (startFull ? Promise.resolve(true) : rootFullStarted());
        return markerP.then(function (fullOn) {
          if (fullOn) state.fullStarted = true;
          /* Tap-only start (owner decision, final form
             2026-12-22): without the root marker — written only
             when the portal's download button is tapped — a
             round downloads nothing at all, CORE tier included.
             Navigation and query kicks may only RESUME a
             download the button already started. */
          if (!fullOn) return saveState();
          var deadline = Date.now() + PRECACHE_BUDGET_MS;
          function saveState() {
            return c.put(stateUrl(PRECACHE_STATE), new Response(JSON.stringify(state), {
              headers: { "Content-Type": "application/json" }
            })).catch(function () {});
          }
          return storedSet().then(function (set) {
            var queue = [];
            PRECACHE_URLS.forEach(function (u) {
              if (state.givenUp.indexOf(u) < 0 && !set[hrefOf(u)]) queue.push(u);
            });
            if (state.fullStarted) {
              PRECACHE_FULL_URLS.forEach(function (u) {
                if (state.givenUp.indexOf(u) < 0 && !set[hrefOf(u)]) queue.push(u);
              });
            }
            if (!queue.length && state.fullStarted) {
              /* Done only when nothing failed permanently: a givenUp
                 item is NOT saved, so the round stays incomplete.
                 Completion is decided on a FRESH enumeration, never
                 on the memo. */
              if (state.givenUp.length) return saveState();
              return storedSet(true).then(function (fresh) {
                var missing = 0;
                PRECACHE_URLS.forEach(function (u) { if (!fresh[hrefOf(u)]) missing++; });
                PRECACHE_FULL_URLS.forEach(function (u) { if (!fresh[hrefOf(u)]) missing++; });
                if (missing > 0) return saveState();
                return c.put(stateUrl(PRECACHE_DONE), new Response("done", {
                  headers: { "Content-Type": "text/plain" }
                })).then(function () { return c.delete(stateUrl(PRECACHE_STATE)); }).catch(function () {});
              });
            }
            if (!queue.length) return saveState();
            roundHadWork = true;
            var idx = 0, netErr = false;
            /* Same anti-wedge rule as the root worker: a rejected
               item is parked for one in-round retry; only a streak
               of consecutive rejections (network gone) aborts the
               round, and it consumes no attempts. */
            var netStreak = 0;
            var parked = {};
            function markFailed(u) {
              state.attempts[u] = (state.attempts[u] || 0) + 1;
              if (state.attempts[u] >= PRECACHE_MAX_ATTEMPTS && state.givenUp.indexOf(u) < 0) {
                state.givenUp.push(u);
              }
            }
            function worker() {
              if (netErr || Date.now() > deadline || idx >= queue.length) return Promise.resolve();
              if (fgInFlight > 0 || (lastForegroundAt && Date.now() - lastForegroundAt < 2000)) {
                /* The reader is being served right now: wait a short
                   step and re-check (the deadline check above runs
                   again on re-entry, so a busy foreground can only
                   pause the round, never wedge it). */
                return new Promise(function (res) { setTimeout(res, 250); }).then(worker);
              }
              var u = queue[idx++];
              /* Hard per-fetch timeout, same rule as the root
                 worker: one hung transfer must never wedge the
                 round (and the whole download) forever. A timeout
                 is a failed attempt for that item, not a network
                 abort. */
              var timedOut = false;
              var ctl = ("AbortController" in self) ? new AbortController() : null;
              var timer = ctl ? setTimeout(function () { timedOut = true; ctl.abort(); }, PRECACHE_FETCH_TIMEOUT_MS) : null;
              /* The abort signal stays armed until the body is
                 fully consumed and stored, exactly as in the root
                 worker: a mid-body stall must not hang the round. */
              return fetch(u, ctl ? { signal: ctl.signal } : undefined).then(function (res) {
                netStreak = 0;
                if (!res || !res.ok) { markFailed(u); return null; }
                if (isImageReq(u, res)) {
                  return putVerified(u, res).then(function (ok) {
                    if (!ok) markFailed(u);
                    return null;
                  });
                }
                return c.put(u, res).then(function () { noteStored(u); }).catch(function () {});
              }).catch(function () {
                if (timedOut) { markFailed(u); return null; }
                netStreak++;
                if (netStreak >= PRECACHE_CONCURRENCY * 2) { netErr = true; return null; }
                if (!parked[u]) { parked[u] = 1; queue.push(u); }
                else markFailed(u);
                return null;
              }).then(function () {
                if (timer) clearTimeout(timer);
                if (netErr) return null;
                return worker();
              });
            }
            var pool = [];
            for (var i = 0; i < PRECACHE_CONCURRENCY; i++) pool.push(worker());
            return Promise.all(pool).then(function () { roundNetErr = netErr; return saveState(); });
          });
        });
      });
    });
  }).catch(function () {}).then(function () {
    precacheRunning = false;
    /* Once the button has started the download it runs to the
       end: a budget-ended round with work left chains the next
       round itself; a network error stops the chain and the
       next navigation or query kick resumes it. */
    if (roundHadWork && !roundNetErr) return precacheRound(false, false, true);
    return null;
  });
}

function precacheProgress() {
  return caches.open(CACHE).then(function (c) {
    return c.match(stateUrl(PRECACHE_DONE)).then(function (doneRes) {
      return c.match(stateUrl(PRECACHE_STATE)).then(function (stRes) {
        var stP = stRes ? stRes.json().catch(function () { return null; }) : Promise.resolve(null);
        return stP.then(function (st) {
          return storedSet().then(function (set) {
            var coreSaved = 0, fullSaved = 0;
            PRECACHE_URLS.forEach(function (u) { if (set[hrefOf(u)]) coreSaved++; });
            PRECACHE_FULL_URLS.forEach(function (u) { if (set[hrefOf(u)]) fullSaved++; });
            return {
              type: "arcade-progress",
              total: PRECACHE_URLS.length + PRECACHE_FULL_URLS.length,
              saved: coreSaved + fullSaved,
              complete: !!doneRes,
              fullStarted: !!(st && st.fullStarted),
              failed: (st && st.givenUp) ? st.givenUp.length : 0,
              coreTotal: PRECACHE_URLS.length, coreSaved: coreSaved,
              fullTotal: PRECACHE_FULL_URLS.length, fullSaved: fullSaved
            };
          });
        });
      });
    });
  }).catch(function () {
    return {
      type: "arcade-progress",
      total: PRECACHE_URLS.length + PRECACHE_FULL_URLS.length, saved: 0, complete: false,
      fullStarted: false, failed: 0,
      coreTotal: PRECACHE_URLS.length, coreSaved: 0,
      fullTotal: PRECACHE_FULL_URLS.length, fullSaved: 0
    };
  });
}

self.addEventListener("message", function (ev) {
  var d = ev.data || {};
  if (d.type !== "arcade-progress-query") return;
  var port = (ev.ports && ev.ports[0]) || null;
  /* Report and resume only — a query never starts the FULL tier;
     the tier starts from the root worker's marker (the portal's
     download button) and is picked up inside precacheRound. */
  ev.waitUntil(precacheProgress().then(function (p) {
    if (port) { try { port.postMessage(p); } catch (e) {} }
    if (!p.complete) return precacheRound(false, false);
    return null;
  }));
});

/* Catch-up routing (2026-12-31): documents, scripts and JSON data
   are freshness-critical — the network answer wins whenever it
   arrives within DOC_FETCH_TIMEOUT_MS; the stored copy is only the
   slow-network / offline fallback, and the fetch still lands behind
   (its .then stores the bytes) so the next view is current either
   way. Everything else (media and the rest) keeps the BN-792 SWR
   path, which already revalidates on every hit. */
var DOC_FETCH_TIMEOUT_MS = 3000;
function isDocLikeReq(req, url) {
  if (req.mode === "navigate") return true;
  var dest = req.destination || "";
  if (dest === "document" || dest === "script") return true;
  return /\.(js|mjs|json)$/i.test(url.pathname);
}
function networkFirstBudget(ev, req, fetched) {
  var budget = new Promise(function (resolve) {
    setTimeout(function () { resolve(null); }, DOC_FETCH_TIMEOUT_MS);
  });
  return Promise.race([fetched, budget]).then(function (res) {
    if (res) return res;
    ev.waitUntil(fetched);
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetched.then(function (res2) {
        if (res2) return res2;
        if (req.mode === "navigate") return caches.match("./space-6.html", { ignoreSearch: true });
        return Response.error();
      });
    });
  });
}
self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* Firebase etc. pass through */
  if (req.mode === "navigate") ev.waitUntil(precacheRound(false));
  var refresh = fetch(req).then(function (res) {
    if (res && res.ok) {
      /* Images land through the verification gate, so a good
         copy replaces a bad one and a bad copy never lands. */
      if (isImageReq(req.url, res)) putVerified(req, res);
      else {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).then(function () { noteStored(req.url); }).catch(function () {});
      }
    }
    return res;
  }).catch(function () { return null; });
  if (isDocLikeReq(req, url)) {
    ev.respondWith(trackForeground(networkFirstBudget(ev, req, refresh)));
    return;
  }
  ev.respondWith(trackForeground(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) {
        /* Serve the cached copy now; the refresh above lands the new
           bytes in the cache for the next load. */
        ev.waitUntil(refresh);
        return hit;
      }
      return refresh.then(function (res) {
        if (res) return res;
        if (req.mode === "navigate") return caches.match("./space-6.html", { ignoreSearch: true });
        return Response.error();
      });
    })
  ));
});
