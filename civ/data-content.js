// Batch1 content part 1: s0 cards. Schema per card:
// why{j,e} needs{j,e} steps[{j,e}] signs[{j,e}] fails[{f{j,e},x{j,e}}] safety{j,e}|null view{j,e} gloss[[term,ja,en]]
window.CIV_CONTENT = window.CIV_CONTENT || {};
Object.assign(window.CIV_CONTENT, {
"fire-friction": {
 why:{j:"火は文明の最初の前提。暖かさ、調理、獣よけ、明かり、そして後の金属・土器・蒸気すべてがここから始まる。",e:"Fire is civilization's first prerequisite: warmth, cooking, protection, light — and later pottery, metals and steam all start here."},
 needs:{j:"材料: よく乾いた柔らかい木の板（火きり板、厚さ約2cm）と、まっすぐな棒（錐、長さ30〜45cm・太さ約1.5cm）。火口（ほくち）用の乾いた草・樹皮の繊維を鳥の巣状に丸めたもの。道具: 小刀（石器でよい）。環境: 風のない場所、地面は乾いていること。代替: 板と棒は柳・桐・バルサなど柔らかい乾燥材が向き、湿った木は不可。",e:"Materials: a dry softwood board (hearth board, ~2 cm thick) and a straight spindle (30–45 cm long, ~1.5 cm thick). A bird's-nest bundle of dry grass or bark fibre for tinder. Tool: a small knife (stone is fine). Conditions: no wind, dry ground. Alternatives: willow, paulownia or balsa-type soft dry woods work; damp wood never does."},
 steps:[
  {j:"火きり板に、棒の先が入る小さなくぼみを彫り、くぼみから板の端までV字の切り欠きを作る。切り欠きの下に薄い樹皮を敷く（粉を受けるため）。",e:"Carve a small round socket in the board for the spindle tip, and a V-notch from the socket to the board's edge. Slide a thin piece of bark under the notch to catch the dust."},
  {j:"棒をくぼみに立て、両手のひらで挟む。体重を少し乗せながら、手のひらを前後にこすって棒を回し続ける。手が下まで来たら素早く上に戻す。最初はゆっくり、粉が出始めたら速く強く。",e:"Stand the spindle in the socket between your palms. Lean in with some body weight and rub your palms back and forth to spin it, resetting your hands to the top quickly each time. Start slow; once dust appears, go faster and harder."},
  {j:"黒っぽい木粉が切り欠きに溜まり、煙が細く立ち始めたら成功が近い。粉の山ができたら回すのを止め、粉の中心が赤く熾（おき）になっているか見る。目安は連続2〜3分の回転。",e:"Dark wood dust collects in the notch and a thin smoke thread rises — you are close. When a small pile of dust forms, stop and look for a red glow at its centre. Expect 2–3 minutes of continuous spinning."},
  {j:"熾を樹皮ごとそっと火口の巣の中心に移し、巣で包む。顔を近づけ、細く長く息を吹く（強く吹くと熾が飛ぶ）。煙が濃くなり、やがて炎が上がる。",e:"Tip the ember, bark and all, gently into the centre of the tinder nest and fold the nest around it. Blow in a long, soft stream (blowing hard scatters the ember). The smoke thickens, then flame bursts out."},
  {j:"炎が出たら小枝を井桁に少しずつ足す。いきなり太い薪を乗せると火が窒息する。",e:"Once it flames, add small twigs in a criss-cross a few at a time. A big log dropped on early will smother it."}],
 signs:[{j:"切り欠きの粉が白煙でなく、粉の山の中心が暗赤色に光る",e:"The dust pile glows dull red at its centre, not just smoking"},{j:"火口に移して息を吹くと、煙が一気に濃くなりパチパチと音がする",e:"Blowing makes the smoke suddenly thicken with tiny crackles"}],
 fails:[
  {f:{j:"煙は出るが熾にならない",e:"Smoke but no ember"},x:{j:"粉が薄茶色なら熱不足。体重のかけ方（下向きの圧）が足りないか、回転が遅い。粉が黒く光っていたら板が硬すぎる。柔らかい乾燥材に替える。",e:"Pale-brown dust means not enough heat: press down harder and spin faster. Black, shiny dust means the board is too hard — switch to softer dry wood."}},
  {f:{j:"棒がくぼみから外れる",e:"The spindle keeps slipping out"},x:{j:"くぼみが浅い。くぼみを少し深くし、棒の先を丸く整える。足で板をしっかり踏み固定する。",e:"The socket is too shallow. Deepen it slightly, round the spindle tip, and pin the board firmly under your foot."}},
  {f:{j:"火口で炎にならず消える",e:"The ember dies in the nest"},x:{j:"火口が湿っているか、息が強すぎる。火口は完全に乾いた繊維だけを使い、吹く息は「細く長く」。",e:"The tinder is damp, or you blew too hard. Use only bone-dry fibres and blow in a thin, steady stream."}}],
 safety:{j:"周囲1mの燃えやすい物をどけ、水か土を手元に用意してから始める。終わったら熾を土に埋めて完全に消えたか手で確かめる（見た目が消えても中は熱い）。",e:"Clear flammables within 1 m and keep water or soil at hand before starting. Afterwards bury embers in soil and check with your hand that the heat is truly gone — ash can hide live heat."},
 view:{j:"人類と火の関係は古く、イスラエルのゲシャー・ベノット・ヤアコブ遺跡（約79万年前）には燃えた石や木の痕跡がある。ただし「起こす」技術が広く定着したのは旧石器時代後期とされる。火の利用は高カロリー化（調理）と寒冷地進出を可能にし、脳の大型化を支えたという説が有力だ。摩擦発火は19世紀にマッチが普及するまで、世界各地で現役の技術だった。",e:"Burned flint and wood at Gesher Benot Ya'aqov (Israel, ~790,000 years ago) show very early fire use, though reliable fire-making spread much later, in the Upper Paleolithic. Cooking raised the energy humans could extract from food and let them settle cold regions — a change some researchers link to brain growth. Friction fire stayed in everyday use worldwide until matches arrived in the 19th century."},
 gloss:[["火口（ほくち）","乾いた草や繊維など、火種を受ける燃えやすい物","tinder"],["熾（おき）","炎は出ていないが赤く燃えている炭や粉","ember"],["摩擦（まさつ）","物と物がこすれ合うこと。熱が生まれる","friction"]],
},
"combustion": {
 why:{j:"火を「運任せ」から「設計できるもの」に変える原理。燃焼の三要素が分かれば、火を強くも弱くも、消すこともできる。窯・エンジン・ロケットまで全部この原理の応用。",e:"This principle turns fire from luck into engineering. Knowing the fire triangle lets you make fire stronger, weaker, or stop it — kilns, engines and rockets are all applications of it."},
 needs:{j:"材料: ろうそく1本、水の入ったコップ、ろうそくより大きなガラス瓶。環境: 風のない室内。代替: ろうそくの代わりにアルコールランプでもよい（大人が扱う）。",e:"Materials: one candle, a cup of water, a glass jar bigger than the candle. Conditions: still air indoors. Alternative: an alcohol lamp works instead of the candle (adults only)."},
 steps:[
  {j:"ろうそくに火をつけ、炎を観察する。炎の根元は暗く、先は明るい。燃えているのはロウそのものではなく、熱で気化したロウの蒸気。",e:"Light the candle and watch the flame: dark at the base, bright at the tip. What burns is not the solid wax but wax vapour driven off by the heat."},
  {j:"ガラス瓶を炎にかぶせると、数十秒で炎が小さくなり消える。瓶の中の酸素（空気の約21%）を使い切ったため。これが三要素の1つ目「酸素」。",e:"Cover the flame with the jar: within tens of seconds it shrinks and dies, having used up the oxygen inside (about 21% of air). That is side one of the triangle: oxygen."},
  {j:"もう一度火をつけ、炎に水を数滴垂らすと消える。熱を奪われ、発火温度（ロウの蒸気が燃え始める温度）を下回ったため。これが2つ目「熱」。",e:"Relight it and drip a few drops of water on the flame: it dies because the heat is stolen away and the vapour falls below its ignition temperature. Side two: heat."},
  {j:"芯だけを残してロウを全部取り除くと、当然燃え続けない。これが3つ目「燃料」。どれか1つを欠かせば火は消え、3つ揃えば燃える。",e:"Strip away all the wax and the wick alone cannot keep burning. Side three: fuel. Remove any one side and fire dies; keep all three and it burns."},
  {j:"応用テスト: 焚き火に太い薪を1本だけ置くより、細い枝を空気が通るように井桁に組む方がよく燃える理由を、三要素で説明してみる（酸素の供給と、表面積＝蒸気の出やすさ）。",e:"Application test: explain with the triangle why thin twigs stacked with air gaps out-burn one thick log — oxygen supply plus surface area, which releases vapour faster."}],
 signs:[{j:"瓶をかぶせた炎が「酸素不足」で消えるタイミングを予測できる",e:"You can predict when the covered flame will die of oxygen starvation"},{j:"焚き火の組み方を三要素の言葉で説明できる",e:"You can explain a fire lay using the three elements"}],
 fails:[
  {f:{j:"瓶をかぶせてもなかなか消えない",e:"The covered flame takes long to die"},x:{j:"瓶の口から空気が漏れている。瓶を平らな面に密着させる。",e:"Air is leaking under the jar's rim. Seat it flat and sealed."}},
  {f:{j:"水をかけても焚き火が消えない",e:"Water does not put out a campfire"},x:{j:"熾の量が多く熱の蓄積が大きい。水を少しずつ全体に回し、最後は土をかけて酸素も断つ（3要素のうち2つを同時に断つ）。",e:"A large ember bed stores too much heat. Wet it gradually all over, then smother with soil to cut oxygen too — break two sides of the triangle at once."}}],
 safety:{j:"油の火に水をかけると炎が飛び散り危険（水が急激に蒸発して油を撒き散らす）。油火災は蓋や土で酸素を断つのが正解。",e:"Never throw water on an oil fire — it flashes to steam and sprays burning oil. Smother oil fires with a lid or soil to cut the oxygen."},
 view:{j:"燃焼の正体（酸素との結合＝酸化）が分かるのは18世紀後半、フランスのラヴォアジエがフロギストン説を覆してから。それまで火は「燃える素が出ていく」と考えられていた。酸化の理解は化学革命の出発点であり、呼吸も緩やかな燃焼だと分かった。",e:"Combustion was only understood in the late 18th century, when Lavoisier overturned the phlogiston theory and showed burning is combination with oxygen. That insight launched the chemical revolution — and revealed that breathing is slow combustion too."},
 gloss:[["酸化（さんか）","物質が酸素と結びつく反応","oxidation"],["発火温度","その物質が燃え始める最低の温度","ignition temperature"]],
},
"fire-keep": {
 why:{j:"火起こしは重労働。だから文明の基本は「消さないこと」。熾を運び、守る技術があるから、毎日の調理も暖も成り立つ。種火の維持は窯や精錬の温度管理にもつながる。",e:"Making fire is hard work, so civilization's real trick is never letting it go out. Carrying and guarding embers makes daily cooking and warmth possible — and leads to temperature control for kilns and smelting."},
 needs:{j:"材料: 前日の熾（炭の状態のもの）、乾いた灰、乾いた薪・小枝、火口少量。道具: 掘るための棒かシャベル、運ぶ場合は土器の破片や貝殻。環境: 雨の当たらない場所。代替: 熾がない場合は火起こしからやり直す。",e:"Materials: live embers (as charcoal) from the previous fire, dry ash, dry firewood and twigs, a little tinder. Tools: a digging stick or shovel; a potsherd or shell for carrying embers. Conditions: a rain-sheltered spot. Alternative: if no ember survives, go back to fire-making."},
 steps:[
  {j:"夜、熾を焚き火の中心に集め、上から灰を5〜10cmかぶせる。灰が空気を適度に遮り、熾は酸素不足でゆっくりと燃え続ける（くすぶる状態）。",e:"At night, rake the embers into the centre of the hearth and cover them with 5–10 cm of ash. The ash blanket starves them of oxygen so they smoulder slowly instead of burning out."},
  {j:"朝、灰をそっと掘り、中心の熾を露出させる。熾に火口を触れさせ、細く息を吹くと数十秒で炎が戻る。",e:"In the morning, dig gently into the ash to expose the embers. Touch tinder to them and blow softly — flame returns within tens of seconds."},
  {j:"長く守る場合: 熾を新しい炭と交互に重ね、週に一度は大きな火を起こして熾を「若返らせる」（新しい炭を作る）。",e:"For longer keeping, layer embers with fresh charcoal, and once a week build a full fire to 'refresh' the stock by making new charcoal."},
  {j:"運ぶ場合: 熾を土器片に乗せ、灰で包み、さらに乾いた草で巻く。数時間は運べるが、ときどき様子を見て息を吹く。",e:"To carry fire: set an ember on a potsherd, pack it in ash and wrap it in dry grass. It travels for a few hours; check it now and then and give it a breath."}],
 signs:[{j:"朝の灰の中に、指先で熱を感じる層があり、掘ると赤い熾が見える",e:"The morning ash hides a warm layer, and digging reveals red embers"},{j:"息を吹いて30秒以内に火口が燃え上がる",e:"Tinder catches within 30 seconds of blowing"}],
 fails:[
  {f:{j:"朝には完全に冷めている",e:"Everything is cold by morning"},x:{j:"灰が薄いか、熾が小さすぎた。熾は握りこぶし大以上を集め、灰は厚く。湿った灰は使わない。",e:"The ash was too thin or the embers too small. Gather at least a fist-sized ember mass and cover it thickly; never use damp ash."}},
  {f:{j:"灰の中で燃え尽きて灰だけ残る",e:"It burned away under the ash"},x:{j:"灰に隙間があり空気が入りすぎた。灰を軽く押し固めて空気の通り道を減らす。",e:"Gaps in the ash let in too much air. Pat the ash down lightly to close the air paths."}}],
 safety:{j:"就寝前に焚き火の周囲を確認し、火の粉が飛ぶ物（乾いた草・布）を2m以上離す。灰に埋めた熾も火源として扱い、子どもや動物が掘り返さない場所に置く。",e:"Before sleeping, check around the hearth and move anything flammable at least 2 m away. Treat buried embers as a live fire source and keep them where children or animals cannot dig them up."},
 view:{j:"「火を絶やさない」営みは世界各地の文化に残る。ローマのウェスタの処女たちは国家の種火を守り、日本の囲炉裏や神社の常灯明（じょうとうみょう）も同じ発想だ。火の維持は技術であると同時に、共同体の約束事だった。",e:"Keeping fire alive survives in cultures worldwide: Rome's Vestal Virgins guarded the state's flame, and Japan's irori hearths and shrine 'eternal lamps' follow the same idea. Fire-keeping was a technology and a social promise at once."},
 gloss:[["種火（たねび）","次に火を起こすための元になる熾","seed fire / ember stock"],["くすぶる","炎なくゆっくり燃える","to smoulder"]],
},
"torch": {
 why:{j:"火を持ち運べる明かりに変える技術。夜の作業、洞窟や坑道、後のランプ・ガス灯・電球へ続く「照明」の系譜の起点。",e:"Torches turn fire into portable light — the start of the whole lighting lineage that runs through oil lamps and gaslight to the electric bulb, enabling night work, caves and mines."},
 needs:{j:"材料: 松などの脂（やに）の多い木の割木（長さ50〜70cm）、または乾いた棒＋樹脂・動物脂＋布切れ。道具: 小刀。環境: 風の弱い夜が向き、強風では消えやすい。代替: 油ランプは土器の浅皿＋動物脂（または植物油）＋繊維の芯で作れる。",e:"Materials: split sticks of resinous wood such as pine (50–70 cm), or a dry stick plus resin or animal fat and a strip of cloth. Tool: a knife. Conditions: calm nights; strong wind kills torches. Alternative: an oil lamp from a shallow clay dish, animal fat or plant oil, and a fibre wick."},
 steps:[
  {j:"松明: 脂の多い松の心材を細く割り、束ねて紐で縛る。先端に火をつけ、斜め下向きに持つと炎が柄に移りにくい。燃焼時間は約20〜40分。",e:"Torch: split resin-rich pine heartwood thin, bundle and bind it. Light the tip and hold it angled downward so the flame stays off the handle. Burn time is roughly 20–40 minutes."},
  {j:"巻き付け型: 棒の先に布を巻き、溶かした脂をたっぷり染み込ませて冷まし固める。火をつけると脂が少しずつ溶けて燃え、木だけより長く持つ。",e:"Wrapped torch: wind cloth around the stick's end, soak it in melted fat and let it set. Lit, the fat melts and feeds the flame gradually, lasting longer than bare wood."},
  {j:"油ランプ: 浅皿に脂を入れ、繊維をよった芯を置き、芯の先だけを脂面から出す。芯先に火をつける。炎の大きさは芯の出し具合で調整する（出しすぎると煤（すす）が増える）。",e:"Oil lamp: fill a shallow dish with fat, lay a twisted fibre wick with only its tip above the surface, and light the tip. Wick length controls flame size; too much wick means soot."}],
 signs:[{j:"炎が風にあおられても芯・先端に戻り、煙が細い",e:"The flame recovers after gusts and the smoke stays thin"},{j:"ランプは芯の先だけが燃え、脂全体に火が回らない",e:"In the lamp only the wick tip burns; the fat surface never catches"}],
 fails:[
  {f:{j:"松明がすぐ消える",e:"The torch keeps going out"},x:{j:"木の脂が少ないか湿っている。心材の乾いた部分を使い、持ち方を斜めにして炎を木から離す。",e:"The wood is low in resin or damp. Use dry heartwood and hold the torch angled so the flame leans away from the wood."}},
  {f:{j:"ランプの煙と煤が多い",e:"The lamp smokes and soots badly"},x:{j:"芯が長すぎる。芯の出を2〜3mmに短くすると炎が安定する。",e:"The wick is too long. Trim the exposed wick to 2–3 mm for a steadier flame."}}],
 safety:{j:"松明を持って乾いた草むらや木造の建物に近づかない。ランプは倒れると火事になるので、土器ごと土の上に置き、燃える物から離す。就寝時は必ず消す。",e:"Keep torches away from dry grass and wooden buildings. Set lamps on bare earth, clear of anything flammable — a tipped lamp starts fires. Always put them out before sleeping."},
 view:{j:"照明の歴史は長い間「油と芯」だった。地中海世界ではオリーブ油ランプが数千年使われ、鯨油、ガス灯を経て1879年のエジソンの電球まで、明かりは貴重品だった。夜を「取り戻した」ことが、労働や読書の時間を根本から変えた。",e:"For most of history, light meant oil and a wick: olive-oil lamps served the Mediterranean for millennia, followed by whale oil and gaslight, until Edison's bulb in 1879. Reclaiming the night changed work and reading forever."},
 gloss:[["樹脂（じゅし）","松などが出す粘った液。よく燃える","resin"],["煤（すす）","燃え残った炭素の黒い粉","soot"]],
},
"charcoal": {
 why:{j:"木炭は「火の缶詰」。木より高温（炉では約1000℃超）で燃え、煙が少ない。この高温が土器の窯を本物にし、銅や鉄の精錬を可能にする、金属時代への鍵。",e:"Charcoal is 'canned fire': it burns far hotter than wood (over ~1000 °C in a furnace) with little smoke. That heat makes real kilns possible and unlocks copper and iron smelting — the key to the metal ages."},
 needs:{j:"材料: 乾いた薪（太さ5〜10cm、長さそろえる）約20〜30kg、土（粘土質がよい）、乾いた草・落ち葉。道具: シャベル、鍬（くわ）。環境: 平らで燃え移る物のない地面。代替: 穴窯式（地面に穴を掘る方法）でも作れる。",e:"Materials: 20–30 kg of dry firewood (5–10 cm thick, cut to even lengths), clayey soil, dry grass and leaves. Tools: shovel and hoe. Conditions: flat ground clear of anything flammable. Alternative: a pit kiln dug into the ground works too."},
 steps:[
  {j:"薪を円錐形（直径約1m、高さ約70cm）に井桁状に積み、中心に点火用の煙突状の空洞を残す。全体を草と落ち葉で覆い、その上から土を5〜10cm厚く塗って伏せ窯にする。下部に点火口を1つ、周囲に小さな空気穴を数個開ける。",e:"Stack the wood in a cone (~1 m across, ~70 cm high) with a chimney-like hollow at the centre. Cover with grass and leaves, then seal with 5–10 cm of soil. Leave one firing hole at the base and a few small air holes around it."},
  {j:"点火口から火を入れ、煙突から炎が安定して出るのを確認する。白い煙（水蒸気）が大量に出るのは乾燥が進んでいるサイン。",e:"Light it through the firing hole and confirm a steady flame from the chimney. Clouds of white smoke (steam) mean the wood is drying out — a good sign."},
  {j:"煙の色が青みを帯びて薄くなってきたら（数時間〜半日後）、空気穴を下から順に土で塞ぎ、酸素を絞る。木が「燃える」のではなく「蒸し焼き（炭化）」になるのが狙い。全体の所要は小型窯で約24時間。",e:"When the smoke turns thin and bluish (after several hours to half a day), seal the air holes from the bottom up to starve the oxygen. The goal is baking, not burning — carbonisation. A small mound takes about 24 hours in all."},
  {j:"全ての穴と点火口を完全に塞ぎ、さらに24時間以上冷ます。熱いうちに開けると炭に火がついて灰になる。",e:"Seal every hole completely and let it cool for at least another 24 hours. Open it hot and the charcoal catches fire and turns to ash."},
  {j:"掘り出す。良い炭は黒く軽く、叩くとカチンと硬い音がする。元の木の重さの約1/4〜1/5になっていれば成功。",e:"Dig it out. Good charcoal is black, light, and rings with a hard 'clink' when struck. Success means about 1/4 to 1/5 of the original wood's weight."}],
 signs:[{j:"炭同士を叩くと金属っぽい硬い音がする",e:"Pieces struck together give a hard, metallic clink"},{j:"断面がつやのある黒で、木目が残っている",e:"The cross-section is glossy black with the wood grain still visible"}],
 fails:[
  {f:{j:"灰になってしまった",e:"It all turned to ash"},x:{j:"空気の入れすぎ。穴を塞ぐタイミングが遅かった。次は煙が青くなったらすぐ絞る。",e:"Too much air, sealed too late. Next time, choke the holes as soon as the smoke turns blue."}},
  {f:{j:"生焼け（中心が茶色い木のまま）",e:"Half-cooked centres, still brown wood"},x:{j:"熱と時間が不足。薪の太さをそろえ、中心まで熱が回るよう積み方を均一に。時間を延ばす。",e:"Not enough heat or time. Use even-sized wood, stack uniformly so heat reaches the centre, and give it longer."}},
  {f:{j:"窯が崩れた",e:"The mound collapsed"},x:{j:"土が薄いか乾きすぎ。粘土質の土を厚めに塗り、草の層を先にしっかり敷く。",e:"The soil seal was too thin or dry. Use clayey soil, thicker, over a firm layer of grass first."}}],
 safety:{j:"一酸化炭素に注意: 炭を室内やテント内で燃やすと、無色無臭の一酸化炭素で中毒死する危険がある。炭火は必ず屋外か換気のよい場所で。窯の近くに燃える物を置かない。",e:"Beware carbon monoxide: burning charcoal indoors or in a tent can kill silently — the gas has no colour or smell. Use charcoal only outdoors or with strong ventilation, and keep flammables away from the kiln."},
 view:{j:"木炭は金属時代の燃料そのものだった。ヨーロッパの森林は製鉄用の炭で大きく失われ、それが石炭への転換（産業革命の前提）を促した。日本の「炭焼き」は里山の循環利用として近年再評価されている。炭化の化学（熱分解）は現代のバイオ炭研究にもつながる。",e:"Charcoal was the fuel of the metal ages; Europe's forests shrank under iron-smelting demand, pushing the switch to coal that preceded the Industrial Revolution. Japan's satoyama charcoal-making is now revalued as sustainable forest cycling, and carbonisation chemistry feeds today's biochar research."},
 gloss:[["炭化（たんか）","酸素の少ない状態で熱し、炭素の割合を高めること","carbonisation"],["熱分解","熱で物質が別の物質に分かれること","pyrolysis"]],
},
"water-find": {
 why:{j:"人は水なしでは数日しか生きられない。確実に水を確保し運ぶ方法は、定住と農耕の前提条件。井戸と灌漑はここから伸びる。",e:"Humans survive only days without water. Reliable ways to find, carry and store it are the precondition for settling down and farming; wells and irrigation grow from here."},
 needs:{j:"材料: 掘る道具（棒・シャベル）、運ぶ容器（ひょうたん・革袋・土器）。知識: 地形を読むこと。環境: 低い土地、緑の濃い場所が狙い目。代替: 雨水の回収（葉や布で集める）、朝露の回収でも少量は確保できる。",e:"Materials: digging tools (stick, shovel) and a carrying vessel (gourd, leather bag, pot). Knowledge: reading the land. Conditions: low ground and lush green patches are promising. Alternatives: collect rainwater with leaves or cloth, or gather morning dew for small amounts."},
 steps:[
  {j:"水のサインを探す: 谷底や窪地、植物が青々と茂る場所、鳥や獣の足跡が集まる場所、朝夕に虫や鳥が集まる場所は地下水が浅い可能性が高い。",e:"Read the signs: valley bottoms and hollows, places where plants grow lush, converging animal tracks, and spots where birds and insects gather at dawn and dusk all suggest shallow groundwater."},
  {j:"試し掘り: 狙った場所を50cm〜1m掘る。土が湿って色が濃くなれば続行。掘った穴を1時間ほど置き、底に水が滲み出せば「浸み出し井戸」として使える。",e:"Dig a test hole 50 cm to 1 m deep. If the soil darkens with moisture, keep going. Leave the hole for about an hour: if water seeps into the bottom, you have a working seep well."},
  {j:"雨水回収: 大きな葉や布を浅い器状に張り、中央に小石を置いて傾斜をつけ、下に容器を置く。一晩の雨でも数リットル集まることがある。",e:"Rain catchment: stretch large leaves or cloth into a shallow funnel with a small stone weighting the centre, and set a vessel beneath. Even one night's rain can yield several litres."},
  {j:"運ぶ・貯める: 革袋やひょうたんは軽くて割れない。定住するなら日陰に容器を置き、蓋をして虫と蒸発を防ぐ。",e:"Carrying and storing: leather bags and gourds are light and unbreakable. If you settle, keep vessels shaded and covered against insects and evaporation."}],
 signs:[{j:"試し掘りの底の土が、握ると固まるほど湿っている",e:"Soil from the test hole clumps when squeezed"},{j:"朝、穴の底に薄く水がたまっている",e:"A thin layer of water has gathered in the hole by morning"}],
 fails:[
  {f:{j:"掘っても乾いた土しか出ない",e:"Only dry soil, however deep"},x:{j:"場所の選定ミス。より低い土地、川の跡（枯れた河床の外側の曲がり）へ移る。深追いして体力と水を失う前に切り替える。",e:"Wrong spot. Move to lower ground or the outside bend of a dry riverbed. Switch early, before you spend your own water as sweat."}},
  {f:{j:"水が濁って飲めない",e:"The water is muddy"},x:{j:"砂と小石の層を通してろ過し、最後は必ず煮沸する（「沸騰と煮沸」のカード参照）。",e:"Filter it through layers of sand and gravel, and always boil it afterwards (see the Boiling card)."}}],
 safety:{j:"見た目が澄んだ水でも病原菌や寄生虫がいることがある。飲み水は原則として煮沸する。動物の死骸が近くにある水源は使わない。",e:"Even clear water can carry pathogens and parasites. Boil drinking water as a rule, and never use a source with a dead animal nearby."},
 view:{j:"井戸の歴史は古く、イスラエルのアトリット・ヤム遺跡には約9000年前の石造りの井戸がある。定住と井戸はセットで広がり、やがて灌漑・運河・上下水道という水のインフラ全体へ発展した。水の確保は今も世界の約20億人が安全な飲料水に困る現実の課題だ。",e:"Wells are ancient: the stone-lined well at Atlit Yam (Israel) is about 9,000 years old. Settlement and wells spread together, growing into irrigation, canals and modern waterworks. The problem is not history — some 2 billion people still lack safe drinking water today."},
 gloss:[["地下水","地面の下に溜まっている水","groundwater"],["ろ過","層を通して汚れを取り除くこと","filtration"]],
},
"boil": {
 why:{j:"沸騰は「見えない危険」を消す最初の科学。水を安全にし、食材を消化しやすくし、後の消毒・蒸気機関・蒸留すべての出発点になる原理。",e:"Boiling is the first science of invisible danger: it makes water safe and food digestible, and it is the starting point for sterilisation, steam power and distillation."},
 needs:{j:"材料: 水、耐熱の容器（土器・金属・竹筒・石を熱して入れる方法も可）、火。道具: 火を維持する薪。代替: 容器がない場合は、窪みに水を張り、焼けた石を次々入れて沸かす「ストーンボイリング」が使える。",e:"Materials: water, a heatproof vessel (clay, metal, bamboo — or the hot-rock method), and fire. Fuel to keep it going. Alternative: with no vessel, fill a lined pit with water and drop in fire-heated stones one after another — stone boiling."},
 steps:[
  {j:"水を容器に入れ、強火にかける。小さな泡（水中の空気）が底に付き、やがて大きな泡が連続して上がる「沸騰」になる。水の量1リットルで、焚き火ならおよそ5〜10分。",e:"Put water in the vessel over a strong fire. Small bubbles (dissolved air) form first; true boiling is when large bubbles rise continuously. One litre takes roughly 5–10 minutes over a fire."},
  {j:"飲み水の消毒は、大きな泡が連続する沸騰を1分間続ければ十分（標高が高い場所では3分）。長く沸かしすぎると水が減り燃料を浪費する。",e:"To make water safe, keep a rolling boil for 1 minute (3 minutes at high altitude). Boiling longer just wastes water and fuel."},
  {j:"なぜ効くか: 多くの病原菌やウイルスは60〜100℃の熱で壊れる。沸騰は温度計なしでも「100℃（海面）」という確かな温度が得られる点が強み。",e:"Why it works: most bacteria and viruses are destroyed between 60–100 °C. Boiling's strength is that it guarantees a known temperature — 100 °C at sea level — with no thermometer."},
  {j:"蒸気の観察: 沸騰した水の上では蒸気が水滴に戻る（結露）。この「蒸発→冷却→液体」を逆に使うと蒸留（塩水から真水、酒の蒸留）になる。後のカードへの伏線として覚えておく。",e:"Watch the steam: above boiling water it condenses back to droplets. Run 'evaporate → cool → liquid' deliberately and you get distillation — fresh water from salt water, or spirits from mash. Remember this thread; it returns later."}],
 signs:[{j:"大きな泡が水面全体で連続して上がり、湯気が勢いよく立つ",e:"Large bubbles rise continuously across the whole surface with strong steam"},{j:"沸かした水は、冷ますと濁りや生臭さが減っている",e:"Boiled water, once cooled, tastes and smells cleaner"}],
 fails:[
  {f:{j:"いつまでも沸騰しない",e:"It never reaches a boil"},x:{j:"火力が足りないか、風で熱が逃げている。風よけをし、容器に蓋（葉や平たい石でも可）をすると熱が逃げない。",e:"Too little fire, or wind is stealing the heat. Add a windbreak and cover the vessel (a leaf or flat stone works) to keep the heat in."}},
  {f:{j:"土器が割れた",e:"The clay pot cracked"},x:{j:"急な温度変化が原因。土器は最初から強火にかけず、火のそばで温めてから使う。砂を混ぜた土器は割れにくい（土器のカード参照）。",e:"Thermal shock. Warm clay pots beside the fire before setting them on it, and use sand-tempered clay, which resists cracking (see the Pottery card)."}}],
 safety:{j:"沸騰した水と蒸気は重い火傷の原因になる。容器の取っ手代わりに濡らした布や木の棒を使い、顔を真上に近づけない（蒸気は見えにくく熱い）。",e:"Boiling water and steam cause serious burns. Handle vessels with a wet cloth or stick, and keep your face out of the steam column — steam is nearly invisible and just as hot."},
 view:{j:"「熱で見えない毒が消える」ことは、19世紀にパスツールらが細菌論を立てるまで科学的には説明できなかった。それでも煮沸消毒の経験知は古くからあり、19世紀のコレラ対策で「水を沸かす」ことが都市の死亡率を劇的に下げた。温度という概念の定量化（温度計の発明）とセットで、熱は測れる科学になった。",e:"Nobody could explain why heat removed invisible poisons until Pasteur's germ theory in the 19th century — yet boiling was practised empirically for ages, and during cholera outbreaks it cut urban death rates dramatically. Once thermometers quantified temperature, heat itself became measurable science."},
 gloss:[["病原菌","病気の原因になる微生物","pathogen"],["結露（けつろ）","水蒸気が冷えて水滴に戻ること","condensation"],["蒸留","蒸発と結露を使って成分を分ける方法","distillation"]],
},
});
// Batch1 content part 2: rest of s0.
Object.assign(window.CIV_CONTENT, {
"edible": {
 why:{j:"食べられる物と毒のある物を見分ける知識は、農耕より前の生存の基盤。栽培する植物を選ぶ目（農耕の出発点）にもなる。",e:"Knowing which plants nourish and which kill is the survival base before farming — and it trains the eye that later chooses which plants to cultivate."},
 needs:{j:"材料: その土地の植物図鑑的な知識（この土地で古くから食べられている物から学ぶ）。道具: 観察と記録。環境: 季節ごとに同じ植物を観察すること。代替: なし。未知の植物をいきなり食べる代替手段は存在しない。",e:"Materials: local knowledge — learn from what people of the region have long eaten. Tools: observation and notes. Conditions: watch the same plants across seasons. Alternative: none. There is no shortcut for eating an unknown plant outright."},
 steps:[
  {j:"大原則: 「その土地の動物や鳥が食べている」「古くから人が食べている」実績のある物だけを対象にする。キノコ類は例外が多く、初心者は手を出さない。",e:"First rule: only consider plants with a track record — eaten by local animals and birds, and long eaten by people. Mushrooms break every rule of thumb; beginners leave them alone."},
  {j:"見分けの手がかり: 乳白色の汁が出る植物、強い苦味やアーモンド臭のある種子、豆に似た実をつける植物は有毒なことが多い。一方、穀物の仲間（イネ科の実）や、鳥がついばむ果実は比較的安全なことが多い。ただし例外は常にある。",e:"Warning signs: milky sap, strongly bitter seeds or an almond smell, and bean-like pods are often poisonous. Grass-family grains and fruits pecked by birds are usually safer — but exceptions always exist."},
  {j:"少量テストの手順（最終手段）: 唇に触れる→舌先に少量→15分待つ→小さくかじって30分待つ→少量食べて数時間待つ。異常があればその段階で中止する。各段階で異常がなければ次へ進む。",e:"The small-dose test (last resort): touch to lips → tiny amount on the tongue → wait 15 minutes → chew a small piece, wait 30 minutes → eat a small amount and wait several hours. Stop at any bad reaction; proceed only if each stage is clean."},
  {j:"記録する: 食べられた植物は、形・花・実・場所・季節を記録し、次世代に伝える。この記録の蓄積が後の品種選抜（農耕）になる。",e:"Keep records: shape, flower, fruit, place and season of every plant proven edible, and pass it on. This accumulated record becomes the basis for later selective breeding in farming."}],
 signs:[{j:"少量テストの全段階で、味・体調に異常がない",e:"Every stage of the small-dose test passes with no bad taste or symptoms"},{j:"同じ植物を別の季節・場所でも確実に同定できる",e:"You can identify the same plant reliably in other seasons and places"}],
 fails:[
  {f:{j:"似た毒植物と間違える",e:"Confusing it with a poisonous look-alike"},x:{j:"実だけでなく葉・茎・根の特徴を複数組み合わせて同定する。1つの特徴だけで決めない。",e:"Identify by several features together — leaf, stem, root, fruit — never by one trait alone."}},
  {f:{j:"食べられた物でも体調を崩す",e:"A 'safe' plant still makes you ill"},x:{j:"生食が原因のことがある。加熱で毒が消える植物（タロイモ類など）も多い。原則として加熱してから食べる。",e:"Raw eating is often the cause; many plants lose their toxins when cooked (taro family, for example). Cook first as a rule."}}],
 safety:{j:"この手順は緊急時の最終手段であり、通常は「実績のある物だけ食べる」が鉄則。特にキノコと、セリ科（毒芹など）・豆に似た実は事故が多い。子どもに未知の実を口にさせない。",e:"This test is an emergency last resort; the standing rule is to eat only what has a proven track record. Mushrooms, the carrot family (poison hemlock) and bean-like pods cause the most accidents. Never let children mouth unknown berries."},
 view:{j:"人類は試行錯誤と観察で膨大な植物知識を蓄えた。薬草学はその副産物であり、例えばキニーネ（マラリア薬）やアスピリンの原型（ヤナギの樹皮）も伝統知識から生まれた。民族植物学は今も新薬の種を探す現役の学問だ。",e:"Humanity built vast plant knowledge by observation and bitter trial. Herbal medicine grew from it — quinine and the willow-bark ancestor of aspirin both came from traditional knowledge. Ethnobotany still hunts for new medicines today."},
 gloss:[["同定（どうてい）","種類を特定すること","identification"],["民族植物学","人々と植物の関わりを研究する学問","ethnobotany"]],
},
"fire-cook": {
 why:{j:"調理は「外付けの胃」。加熱で消化しやすくなり、寄生虫や菌が死に、毒が抜ける食材も増える。食べられる物の範囲が一気に広がる。",e:"Cooking is an external stomach: heat makes food easier to digest, kills parasites and germs, and detoxifies some foods entirely — hugely widening the menu."},
 needs:{j:"材料: 食材、火、水、平らな石（石焼き用）か串。道具: 小刀、火の管理用の薪。環境: 風下に煙が流れる配置。代替: 蒸し焼きは熱した石と濡れ葉で代用できる（アースオーブン）。",e:"Materials: food, fire, water, a flat stone for stone-grilling or skewers. Tools: a knife and firewood. Conditions: set up so smoke drifts away from you. Alternative: steam-roast with heated stones and wet leaves (an earth oven)."},
 steps:[
  {j:"直火焼き: 肉や魚は串に刺し、炎ではなく熾の熱で回しながら焼く。表面が約150℃以上になると香ばしい焼き色（メイラード反応）が付く。中心まで火を通す目安は、肉汁が透明になること。",e:"Direct grilling: skewer meat or fish and cook over ember heat, not flame, turning steadily. Above ~150 °C the surface browns with the Maillard reaction. It is done when the juices run clear."},
  {j:"石焼き: 平らな石を火で熱し（30分ほど）、その上で焼く。熱が均一で焦げにくい。石は急冷すると割れるので水をかけない。",e:"Stone grilling: heat a flat stone in the fire for about 30 minutes and cook on it. The heat is even and gentle. Never splash water on it — thermal shock cracks stone."},
  {j:"アースオーブン（蒸し焼き）: 穴に石を敷いて焼き、食材を葉で包んで乗せ、濡れた葉と土をかぶせて1〜2時間蒸し焼きにする。根菜や大きな肉塊向き。",e:"Earth oven: line a pit with fire-heated stones, lay leaf-wrapped food on top, cover with wet leaves and soil, and steam-roast for 1–2 hours. Ideal for root vegetables and large cuts."},
  {j:"煮る: 容器に水と食材を入れ、沸騰させてから弱火で維持する。スープは栄養が汁に溶け出すので、汁ごと食べるのが合理的。",e:"Boiling and simmering: bring to a boil, then hold at a gentle simmer. Nutrients leach into the broth, so eat the liquid too."}],
 signs:[{j:"肉は中心まで色が変わり、肉汁が透明",e:"Meat is coloured through to the centre with clear juices"},{j:"根菜は串がすっと通る柔らかさ",e:"Root vegetables yield easily to a skewer"}],
 fails:[
  {f:{j:"外は焦げて中は生",e:"Burned outside, raw inside"},x:{j:"炎が強すぎる。熾火に移し、食材を火から離して時間をかける。厚い食材は薄く切る・開く。",e:"The flame is too fierce. Cook over embers, farther from the heat, and slice thick food thinner or butterfly it open."}},
  {f:{j:"煙臭くなりすぎる",e:"Everything tastes of smoke"},x:{j:"生木や樹脂の多い木の煙が原因。よく乾いた広葉樹の熾で焼き、風上に食材を置かない。",e:"Green or resinous wood smoke is the cause. Cook over embers of dry hardwood and keep food out of the smoke stream."}}],
 safety:{j:"肉・魚の中心まで十分に加熱する（目安は中心75℃・1分相当。温度計がなければ「肉汁が透明・身がほぐれる」まで）。生水で洗った食材の再汚染にも注意。",e:"Heat meat and fish thoroughly to the centre (benchmark: 75 °C for a minute; without a thermometer, cook until juices run clear and flesh flakes). Avoid re-contaminating cooked food with raw-water-washed items."},
 view:{j:"調理の開始は人類進化の転換点とする説（ランガムの「料理仮説」）がある。消化の負担が減った分、腸が短くなり脳が大きくなったという。最古級の調理の証拠として、南アフリカのワンダーウェルク洞窟の約100万年前の灰や、ゲシャー・ベノット・ヤアコブの焼けた魚の痕跡（約78万年前）が知られる。",e:"The 'cooking hypothesis' (Wrangham) makes cooking a turning point in human evolution: easier digestion shrank the gut and freed energy for a bigger brain. Evidence includes ~1-million-year-old ash at Wonderwerk Cave and burned fish remains at Gesher Benot Ya'aqov (~780,000 years ago)."},
 gloss:[["メイラード反応","加熱で香ばしい色と香りが生まれる化学反応","Maillard reaction"]],
},
"hunt-trap": {
 why:{j:"罠は「寝ている間も働く道具」。直接狩るより効率がよく、余った時間が他の技術（農耕・手芸）に回る。仕掛けの考え方は後の機械仕掛け全般の原型。",e:"A trap is a tool that works while you sleep — more efficient than hunting directly, freeing time for farming and crafts. The idea of a set mechanism is the ancestor of all later machines."},
 needs:{j:"材料: ロープ、しなやかな枝、重い石や丸太、餌。道具: 小刀。知識: 獣道（けものみち）の読み方。環境: 獣が通る狭い場所（水場への道、木の間）。代替: 魚には簗（やな）や網、鳥には落とし穴式の仕掛けなど、対象で変える。",e:"Materials: rope, springy saplings, a heavy stone or log, bait. Tool: a knife. Knowledge: reading game trails. Conditions: narrow passages animals use — paths to water, gaps between trees. Alternatives: weirs and nets for fish, pit designs for birds; adapt to the target."},
 steps:[
  {j:"獣道を見つける: 足跡、糞、木の幹の擦れ跡、水場への細い道を探す。仕掛けは「動物が必ず通る一点」に置くのが鉄則。",e:"Find the trail: tracks, droppings, rub marks on trunks, the thin path to water. A trap belongs at the one point the animal cannot avoid."},
  {j:"くくり罠: 細いロープで輪を作り、獣道の高さ（対象の足や首の高さ）に張る。輪の先を、しならせた若木や重りに結び、触れると締まる仕掛けにする。輪の大きさは対象の頭・足がちょうど入る径（例: ウサギなら直径約10cm）。",e:"Snare: form a loop of thin cord at the height of the target's foot or neck across the trail. Tie the line to a bent sapling or weight so a touch pulls it tight. Size the loop to the target — about 10 cm across for a rabbit."},
  {j:"落とし式（デッドフォール）: 重い石版を棒で支え、餌をつけた引き棒に触れると支えが外れて落ちる仕組み。小動物向き。支え棒の角度が浅いほど敏感になる。",e:"Deadfall: prop a heavy flat stone on a stick rigged to a baited trigger; a touch drops it. For small animals. The shallower the prop angle, the more sensitive the trigger."},
  {j:"見回り: 罠は朝夕に必ず見回る。かかった獲物を長く放置しない（腐敗と、他の獣に奪われるため）。かからなかった場所は3日で見切り、獣道を読み直す。",e:"Check traps morning and evening without fail — a catch left long spoils or is stolen. If a set catches nothing in three days, abandon the spot and re-read the trails."}],
 signs:[{j:"仕掛けの周囲に新しい足跡や毛が残っている（動物が来ている）",e:"Fresh tracks or fur near the set — animals are visiting"},{j:"引き棒や輪の位置が微妙にずれ、感度が保たれている",e:"Trigger and loop sit true, still sensitive"}],
 fails:[
  {f:{j:"動物が罠を避けて通る",e:"Animals walk around the trap"},x:{j:"人の匂いや不自然な造作が原因。仕掛けを素手で触りすぎない、周囲の枝葉で自然に隠す、足跡を消す。",e:"Human scent and unnatural shapes warn them off. Handle sets less, camouflage with local brush, and brush out your own tracks."}},
  {f:{j:"かかっても逃げられる",e:"Catches escape"},x:{j:"輪の締まりが弱いか、ロープが細すぎる。若木の引く力を強くし、結び目を滑らない結び（もやい結び等）に変える。",e:"The loop is not cinching, or the cord is too weak. Use a stronger spring pole and a non-slip knot such as a bowline."}}],
 safety:{j:"罠の場所は仲間全員で共有し、目印を付ける（人間や家畜がかかる事故を防ぐ）。現代では狩猟・罠は法律で規制されている地域が多い。学ぶための知識として扱い、実際の設置は法令と許可を確認すること。",e:"Share trap locations with everyone and mark them, to prevent accidents with people or livestock. Note: trapping is legally regulated in most regions today. Treat this as knowledge; actual setting requires checking laws and permits."},
 view:{j:"仕掛け猟は旧石器時代からあり、落とし穴は最古級の罠とされる。罠の本質は「力を蓄えて、合図で解放する」ことで、これは弓、クロスボウ、時計のゼンマイ、さらにはコンピュータの条件分岐（もし〜なら）まで通じる、人類の基本アイデアの一つだ。",e:"Set traps are Palaeolithic; pit traps are among the oldest. A trap's essence — store energy, release it on a signal — runs through bows, crossbows, clock springs, and even the 'if-then' logic of computers. It is one of humanity's core ideas."},
 gloss:[["獣道（けものみち）","動物が繰り返し通ってできた細い道","game trail"],["デッドフォール","重い物を落とす仕掛け罠","deadfall trap"]],
},
"shelter": {
 why:{j:"雨と風と寒さから身を守る屋根があると、睡眠の質が上がり、道具や食料を保管でき、作業場が生まれる。建築のすべての出発点。",e:"A roof against rain, wind and cold improves sleep, stores tools and food, and creates a workspace. It is the starting point of all architecture."},
 needs:{j:"材料: 太い枝や丸太（柱・梁）、細い枝、葉や樹皮・草（屋根材）、ロープ。道具: 石斧、小刀。環境: 水場に近く、しかし増水しない高さの地面。風の通り道を避ける。代替: 岩陰や洞窟の入口に壁を足す方法でもよい。",e:"Materials: thick branches or logs for posts and beams, thinner branches, leaves, bark or thatch for roofing, rope. Tools: stone axe, knife. Conditions: near water but above flood level, out of the wind's path. Alternative: add a wall to a rock shelter or cave mouth."},
 steps:[
  {j:"柱を立てる: 四隅に太さ10cmほどの柱を立て、地面に30〜50cm埋めて踏み固める。埋め戻しに石を混ぜると倒れにくい。",e:"Raise the posts: set ~10 cm-thick posts at the corners, buried 30–50 cm deep and tamped firm. Mixing stones into the backfill resists toppling."},
  {j:"梁と垂木: 柱の上に梁（横木）を渡してロープで縛り、屋根の骨組み（垂木）を45度前後の角度で並べる。角度があるほど雨が流れる（雪の多い土地では急なほどよい）。",e:"Beams and rafters: lay beams across the posts, lash them with rope, and set rafters at about 45 degrees. Steeper sheds rain (and snow) better."},
  {j:"屋根材: 葉や草を下から上へ、瓦のように重ねて敷く（重なりは長さの半分以上）。水は重なりを伝って外へ流れる。最後に軽い枝を乗せて風で飛ぶのを防ぐ。",e:"Roofing: lay leaves or thatch from bottom to top like tiles, overlapping by at least half their length, so water runs down the overlaps. Weight it with light branches against wind."},
  {j:"壁と床: 枝を編んで泥を塗ると風を通さない壁になる（土壁の原型）。床は地面より10cmほど高く土を盛り、湿気を避ける。入口は風の来ない側に開ける。",e:"Walls and floor: weave branches and daub them with mud for a windproof wall — the ancestor of wattle-and-daub. Raise the floor ~10 cm above the ground against damp, and face the entrance away from the prevailing wind."}],
 signs:[{j:"雨の日に屋根の内側から見て、水滴の落下がない",e:"No drips inside during rain"},{j:"柱を押してもぐらつかない",e:"Posts do not wobble when pushed"}],
 fails:[
  {f:{j:"屋根から雨漏りする",e:"The roof leaks"},x:{j:"屋根材の重なり不足か角度が緩い。重なりを増やし、漏れる場所に上からもう一層足す。",e:"Overlaps are too short or the pitch too shallow. Add overlap, and patch a second layer over the leaking spot."}},
  {f:{j:"強風で屋根材が飛ぶ",e:"Roofing blows off in wind"},x:{j:"横木で屋根材を押さえ、ロープで骨組みに縛り付ける。風の強い土地では屋根を低くする。",e:"Pin the roofing with poles lashed to the frame, and keep the roof low in windy country."}}],
 safety:{j:"柱や梁は腐った木・節の多い木を使わない（折れやすい）。焚き火は小屋の中でしない（一酸化炭素と火事の危険）。火を使うなら入口の外の決めた場所で。",e:"Never use rotten or knotty wood for posts and beams — it snaps. No fires inside the shelter (carbon monoxide and fire risk); keep a fixed fire spot outside the entrance."},
 view:{j:"最古級の住居跡として、フランスのテラ・アマタ（約40万年前とされる小屋状の遺構）や、日本の旧石器時代の遺構が議論される。定住が本格化するのは農耕以降で、住居は「寝る場所」から「倉庫・工房・儀式の場」を兼ねる社会の単位になっていく。編み枝と泥の壁（ワトル＆ドーブ）は世界各地で独立に生まれた。",e:"Terra Amata in France (~400,000 years ago) is debated as one of the oldest shelter sites. True settlement comes with farming, and the house grows from a sleeping place into storehouse, workshop and ritual space. Wattle-and-daub walls were invented independently around the world."},
 gloss:[["垂木（たるき）","屋根の傾斜を作る細い木","rafter"],["土壁","編んだ枝に泥を塗った壁","wattle and daub"]],
},
"clothing": {
 why:{j:"衣服は「着る住居」。体温を守ることで寒冷地へ進出でき、革はベルト・袋・ふいごなど多くの道具の材料にもなる。",e:"Clothing is a wearable shelter: holding body heat let humans push into cold lands, and leather itself becomes the material for belts, bags, bellows and more."},
 needs:{j:"材料: 動物の毛皮、なめし剤（脳・油・煙・樹皮のタンニンなど）、骨針と腱（けん）の糸。道具: スクレーパー（石器）、小刀。環境: 作業は水場の近くが便利。代替: 樹皮布や植物繊維の織物でも衣服は作れる（織機のカード参照）。",e:"Materials: animal hides, tanning agents (brains, oils, smoke, bark tannins), bone needles and sinew thread. Tools: a stone scraper and knife. Conditions: work near water. Alternative: bark cloth and woven plant fibres also make clothing (see the Loom card)."},
 steps:[
  {j:"皮を剥ぎ、裏側の肉や脂肪をスクレーパーで丁寧に取り除く。残すと腐敗する。塩があれば薄く振って乾かすと保存が利く。",e:"Skin the hide and scrape every trace of flesh and fat from the inner side — leftovers rot. A light salting, if salt is available, helps it keep while drying."},
  {j:"なめす: 脳や油を皮の両面にすり込み、揉みながら乾かす（脳なめし）。または樫（かし）などタンニンの多い樹皮の煮汁に数日浸す（タンニンなめし）。なめすと皮は腐らず柔らかくなる。",e:"Tan it: rub brains or oil into both sides and work the hide as it dries (brain tanning), or soak it for days in a brew of tannin-rich bark such as oak (tannin tanning). Tanning stops rot and keeps it supple."},
  {j:"煙で燻す: なめした皮を煙に数時間当てると、水に濡れても硬くなりにくい（燻製なめしの仕上げ）。",e:"Smoke it: hang the tanned hide in smoke for a few hours so it stays soft even after getting wet — the finishing step of smoke tanning."},
  {j:"裁断と縫製: 体に合わせて切り、骨針に腱糸を通して縫う。縫い目は5mm間隔ほど。足には毛皮の靴（モカシン式）を作ると地面の冷えと石から守れる。",e:"Cut and sew: shape it to the body and stitch with a bone needle and sinew thread at roughly 5 mm intervals. Fur moccasins protect feet from cold ground and sharp stones."}],
 signs:[{j:"なめした皮が、乾いても板のように硬くならず、手で揉める",e:"The tanned hide stays flexible when dry and can be worked by hand"},{j:"水をかけても皮が腐臭を出さない",e:"Wetted hide does not smell of rot"}],
 fails:[
  {f:{j:"皮が硬くて着られない",e:"The hide dried board-stiff"},x:{j:"なめし剤の不足と揉み不足。乾く途中で何度も引っ張り揉むのが核心。硬くなった皮は水で戻し、油を足して揉み直す。",e:"Too little tanning agent and too little working. The secret is stretching and kneading repeatedly while it dries. A stiff hide can be re-wetted, re-oiled and re-worked."}},
  {f:{j:"毛が抜けてしまう",e:"The fur falls out"},x:{j:"毛を残すなめしでは、アルカリ（灰汁）に長く浸けすぎない。毛皮用と革用で工程を分ける。",e:"For fur-on tanning, do not soak too long in alkaline ash-lye. Keep separate processes for fur and for bare leather."}}],
 safety:{j:"死んだ動物の皮を扱うときは傷口から菌が入ることがある。手に傷があるときは作業を避け、作業後は手を洗う。腐敗した皮は使わない。",e:"Handling hides can infect cuts. Avoid the work with open wounds on your hands, wash afterwards, and never use a hide that has begun to rot."},
 view:{j:"衣服の起源は古く、シラミの遺伝子研究からは約10万年以上前という推定もある。骨針は約4万年前の遺跡から見つかる。革なめしは世界各地で発達し、日本では鹿革の印伝（いんでん）など高度な加工文化に育った。衣服は防寒であると同時に、身分や所属を示す「社会の皮膚」でもあった。",e:"Clothing is old — genetic studies of body lice suggest 100,000+ years. Bone needles appear ~40,000 years ago. Leather tanning matured worldwide, reaching arts like Japan's decorated deerskin (inden). Clothing was never only warmth; it was also a social skin showing rank and belonging."},
 gloss:[["なめし","皮を腐らないよう薬品や油で処理すること","tanning"],["タンニン","樹皮などに含まれる渋み成分。皮をなめす","tannin"],["腱（けん）","筋肉と骨をつなぐ組織。丈夫な糸になる","sinew"]],
},
"first-aid": {
 why:{j:"出血を止め、傷を清潔に保つだけで、死ぬはずのけがが治るようになる。後の細菌論・消毒・外科へつながる医療の第一歩。",e:"Stopping bleeding and keeping wounds clean turns fatal injuries into survivable ones. It is the first step of medicine, leading to germ theory, antisepsis and surgery."},
 needs:{j:"材料: 煮沸した水、清潔な布（煮沸消毒したもの）、蜂蜜や清潔な油脂、副木（そえぎ）にする板と紐。道具: 小刀。環境: 明るい場所。代替: 布がなければ清潔な葉や苔（ミズゴケは吸収性が高い）でも一時的に使える。",e:"Materials: boiled water, clean cloth (boiled to disinfect), honey or clean fat, boards and cord for splints. Tool: a knife. Conditions: good light. Alternatives: clean leaves or sphagnum moss (highly absorbent) can serve briefly if no cloth exists."},
 steps:[
  {j:"出血を止める: 傷を心臓より高く上げ、清潔な布を当てて手のひらで強く押し続ける（10分は離さない）。血が滲んでも布を重ね、下の布は剥がさない。",e:"Stop the bleeding: raise the wound above the heart, press a clean cloth on it firmly with your palm and hold for 10 minutes without peeking. If blood soaks through, add cloth on top — never remove the first layer."},
  {j:"洗う: 圧迫で止まったら、煮沸して冷ました水で傷口の土や砂を洗い流す。きれいな水をたっぷり使うことが消毒の基本。",e:"Wash it: once bleeding stops, flush out dirt and grit with plenty of boiled-then-cooled water. Volume of clean water is the basis of wound care."},
  {j:"覆う: 蜂蜜を薄く塗る（細菌が増えにくい環境になる）か、清潔な布で覆って固定する。布は毎日取り替え、そのたびに傷の色と匂いを確認する。",e:"Cover it: a thin layer of honey (which discourages bacteria) or clean cloth, bandaged in place. Change the dressing daily and check the wound's colour and smell each time."},
  {j:"骨折の疑い: 動かさず、板を副木にして布で固定する。変形を無理に直さない。運ぶときは患部が揺れないようにする。",e:"Suspected fracture: do not move the limb; splint it with boards and cloth. Never force a deformity straight. Carry the patient keeping the injury still."}],
 signs:[{j:"圧迫を離しても再出血しない",e:"Bleeding does not restart when pressure is released"},{j:"数日たっても傷の周囲が赤く腫れず、熱を持たない",e:"After days, the wound's surroundings are neither red, swollen nor hot"}],
 fails:[
  {f:{j:"圧迫しても血が止まらない",e:"Pressure does not stop the bleeding"},x:{j:"押す位置が傷からずれている。出血点そのものを指で押さえる。四肢の付け根を紐で縛る止血帯は最終手段で、長時間の締め付けは組織を壊すので注意。",e:"You are pressing beside the bleed point. Press directly on the source. A tourniquet at the limb's root is a last resort — long tightening destroys tissue."}},
  {f:{j:"傷が化膿してきた",e:"The wound is festering"},x:{j:"汚れが残っている。再度たっぷりの水で洗い、覆いを清潔な物に替える。赤みが広がる・熱が出る場合は重症化のサインで、より強い治療（後の抗生物質の時代）が必要。",e:"Dirt remains inside. Rewash with plenty of clean water and use fresh dressings. Spreading redness or fever signals serious infection — beyond this era's means, it needs later medicine (antibiotics)."}}],
 safety:{j:"他人の血液に素手で触れ続けない（感染症の危険）。使った布は煮沸するか焼却する。深い傷・止まらない出血・意識のないけが人は、この応急手当を超える状態であり、現代では直ちに救急医療へ。",e:"Do not keep bare hands in another person's blood (infection risk). Boil or burn used dressings. Deep wounds, unstoppable bleeding or an unconscious casualty exceed first aid — in the modern world, that means emergency care immediately."},
 view:{j:"傷の治療は古代エジプトのパピルスにも記録され、蜂蜜の使用も記されている。圧迫止血と洗浄という原則は現代の救急医学でも同じ。大きく変わったのは19世紀以降で、細菌論と消毒法（リスター）・麻酔・輸血が加わり、外科手術の死亡率が激減した。",e:"Wound care is recorded in ancient Egyptian papyri, honey included. Pressure and washing remain the principles of modern first aid. The great change came after the 19th century: germ theory, Lister's antisepsis, anaesthesia and transfusion collapsed surgical death rates."},
 gloss:[["副木（そえぎ）","骨折した部分を固定する板","splint"],["化膿（かのう）","傷に菌が増えて膿（うみ）が出ること","festering / infection"]],
},
});
// Batch1 content part 3: s1 first half.
Object.assign(window.CIV_CONTENT, {
"stone-tool": {
 why:{j:"切る・削る・掘る——すべての加工は刃から始まる。石器は人類最古の技術であり、木工・狩り・衣服・建築の全部の前提。",e:"Cutting, scraping, digging — all making starts with an edge. Stone tools are humanity's oldest technology and the prerequisite for woodworking, hunting, clothing and building."},
 needs:{j:"材料: 硬くて貝殻状に割れる石（フリント・黒曜石・チャート）。河原の硬い石でも練習できる。道具: ハンマーになる丸い石（ハンマーストーン）、鹿の角や骨（圧し剥ぎ用）。環境: 破片が飛ぶので人のいない場所。代替: ガラスや陶器の厚い破片も同じ原理で割れる。",e:"Materials: hard stone that fractures conchoidally — flint, obsidian, chert (hard river stones work for practice). Tools: a round hammerstone, and antler or bone for pressure flaking. Conditions: work away from people; flakes fly. Alternative: thick glass or ceramic shards fracture by the same principle."},
 steps:[
  {j:"石を選ぶ: 石同士を叩いて、カンッと澄んだ音がする物がよい（内部にヒビがあると濁った音がする）。ガラス質で、指で弾くと硬い物を選ぶ。",e:"Choose the stone: tap stones together — a clear ring means sound material; a dull thud means hidden cracks. Prefer glassy, hard stone."},
  {j:"打撃で形を作る: 石の端の「プラットフォーム（叩く面）」をハンマーストーンで斜めに叩く。叩く角度は90度より少し小さいのが目安。大きな剥片（はくへん）が貝殻のように割れて落ちる。",e:"Strike the shape: hit the stone's edge platform with the hammerstone at slightly less than 90 degrees. A large flake peels off with a shell-like curve."},
  {j:"剥片そのものが刃物になる: 薄く割れた剥片の縁は、剃刀（かみそり）に近い鋭さになる。大きい原石を両面から打ち欠いて形を整えると握斧（ハンドアックス）になる。",e:"The flake itself is a blade: a thin flake's edge approaches razor sharpness. Work a larger core from both faces to shape a hand axe."},
  {j:"圧し剥ぎで仕上げる: 鹿角の先を刃の縁に当て、体重をかけて押し込むと小さな剥片が取れ、細かいギザギザ（鋸歯）が作れる。矢じりやナイフの最終仕上げに使う。",e:"Finish by pressure flaking: press an antler tip into the edge with body weight to pop off tiny flakes, making fine serrations — the finishing touch for arrowheads and knives."}],
 signs:[{j:"剥片の断面が貝殻のように滑らかに波打っている",e:"Flake surfaces show smooth, shell-like ripples"},{j:"刃の縁が光を透かすほど薄い（黒曜石では特に顕著）",e:"The edge is thin enough to transmit light (especially in obsidian)"}],
 fails:[
  {f:{j:"石が粉々に砕ける",e:"The stone shatters to bits"},x:{j:"内部にヒビがある石か、叩く角度が直角すぎる。音で選別し直し、角度を浅くする。",e:"The stone is cracked inside, or your strike angle is too square. Re-select by sound and strike shallower."}},
  {f:{j:"段差（ステップ）ができてそれ以上割れない",e:"Step fractures block further flaking"},x:{j:"打撃が弱いか、プラットフォームが潰れている。叩く面を少し打ち直して整えてから、強く速く叩く。",e:"Weak strikes or a crushed platform. Dress the platform edge fresh, then strike hard and fast."}}],
 safety:{j:"剥片は手術用のメスより鋭い物もある。破片は目に入ると危険なので、風下に人を立たせない。作業後は破片を一箇所に集めて埋める（素足で踏むと切れる）。現代の公園や遺跡での石材採取は規制がある点にも注意。",e:"Flakes can be sharper than surgical steel. Keep people out of the flake scatter, and afterwards gather and bury the debris — bare feet find it painfully. Note that collecting stone in modern parks and archaeological sites is regulated."},
 view:{j:"最古の石器はエチオピアのロメクウィで約330万年前とされる（ホモ属より古い）。アシュール文化の握斧は約176万年前から作られ、形が100万年以上ほぼ変わらない。人類は長い間、石の割れ方を読む「物理学」を体で知っていた。黒曜石の刃は現代の外科でも一部使われるほど鋭い。",e:"The oldest stone tools, from Lomekwi in Ethiopia, date to ~3.3 million years ago — older than genus Homo. Acheulean hand axes kept nearly the same form for over a million years. For ages, humans knew the physics of fracture in their hands; obsidian edges are still used in some modern surgery."},
 gloss:[["剥片（はくへん）","打ち欠いて取れた石の薄片","flake"],["原石（コア）","剥片を取る元の石","core"]],
},
"rope": {
 why:{j:"ロープは「つなぐ」技術の基礎。結ぶ・縛る・吊る・引くのすべてが可能になり、罠、弓、帆、滑車、建築の足場まで、あらゆる仕掛けの部品になる。",e:"Rope is the technology of joining: tying, binding, hanging, pulling. It becomes a component of traps, bows, sails, pulleys and scaffolding — nearly every mechanism."},
 needs:{j:"材料: 植物の繊維（樹皮の内皮、亜麻、イラクサ、麻、草の茎）。動物の腱や皮紐でもよい。道具: 特になし（太ももや掌でよる）。環境: 繊維を湿らせる水があると作業しやすい。代替: つる植物をそのまま使っても短期的には代用できる。",e:"Materials: plant fibres — inner bark, flax, nettle, hemp, grass stems; sinew or leather thongs also work. Tools: none; twist on thigh or palm. Conditions: water nearby helps keep fibres pliable. Alternative: whole vines serve for short-term jobs."},
 steps:[
  {j:"繊維を取る: 樹皮を剥いで内皮を細く裂く、または茎を水に数日浸けて腐らせ（レッティング）、柔らかい部分を洗い流して繊維だけ残す。よく乾かす。",e:"Extract the fibre: strip bark and split the inner layer, or soak stems in water for days (retting) and wash away the soft pulp, leaving fibre. Dry it well."},
  {j:"2本よりの紐: 繊維の束を2つ作り、それぞれを同じ方向にねじりながら、互いを反対方向に巻き付ける（撚り合わせ）。ねじりと巻きが釣り合うと、離してもほどけない。",e:"Two-ply cord: make two fibre bundles; twist each in one direction while wrapping them around each other in the opposite direction. When twist and wrap balance, the cord stays twisted when released."},
  {j:"継ぎ足す: 繊維が尽きる前に、新しい束を重ねて撚り込むと、途切れずに長くできる。継ぎ目を同じ場所に集中させないこと（弱点が揃う）。",e:"Splice as you go: before a bundle runs out, overlap a new one and twist it in. Stagger the splices — aligned joints make a weak spot."},
  {j:"太いロープ: 紐を3本、同じ方法で撚り合わせるとロープになる。強さの目安として、乾いた植物繊維の紐（太さ5mm）は大人の体重を支えられる程度まで作れる。",e:"Rope: ply three cords together the same way. As a benchmark, a well-made 5 mm dry plant-fibre cord can hold an adult's weight."}],
 signs:[{j:"手を離しても撚りが戻らず、紐の形を保つ",e:"The cord keeps its twist when you let go"},{j:"引っ張っても継ぎ目から抜けない",e:"Splices do not slip under a hard pull"}],
 fails:[
  {f:{j:"撚りがほどけてしまう",e:"The cord untwists"},x:{j:"ねじる方向と巻く方向の組み合わせが逆。両束を時計回りにねじりながら、束同士は反時計回りに巻く（またはその逆）にする。",e:"Your twist and wrap directions clash. Twist both bundles clockwise while wrapping them counter-clockwise around each other (or the exact reverse)."}},
  {f:{j:"同じ場所で切れる",e:"It keeps breaking at one spot"},x:{j:"継ぎ目が揃っているか、その部分の繊維が短い。継ぎ目をずらし、長い繊維を使う。",e:"Splices are aligned, or the fibres there are short. Stagger splices and use longer fibres."}}],
 safety:{j:"ロープの強さは見た目では分からない。体重を預ける用途（登る・吊る）では、必ず事前に全体重以上の荷重でテストし、濡れた植物繊維は弱くなることを忘れない。",e:"A rope's strength is invisible. Before trusting one with body weight, test it beyond that load — and remember wet plant fibre is weaker."},
 view:{j:"最古級の紐の証拠は約5万年前のネアンデルタール人の遺跡（フランス）から見つかった繊維片とされる。「撚る」技術は織物、網、弓の弦、帆船の索具（さくぐ）へと広がり、産業革命期にはロープ専門の長い工場（ロープウォーク）が街に作られた。結び目の数学的理論（結び目理論）まで生んだ基礎技術だ。",e:"Some of the oldest cord evidence — a fibre fragment ~50,000 years old — comes from a Neanderthal site in France. Twisting grew into textiles, nets, bowstrings and ships' rigging; the industrial era built whole ropewalk factories. It even seeded a branch of mathematics: knot theory."},
 gloss:[["撚り（より）","ねじって合わせること","twist / ply"],["レッティング","茎を水に浸けて繊維を取り出しやすくすること","retting"]],
},
"hafting": {
 why:{j:"刃に柄をつけると、力の伝わり方が変わる。斧は木を倒し、槍は届く距離を伸ばし、鍬は土を掘る。道具と体の間に「柄」を挟むことが、道具革命の核心。",e:"A handle transforms how force travels: an axe fells trees, a spear extends reach, a hoe moves earth. Putting a handle between body and tool is the core of the tool revolution."},
 needs:{j:"材料: 石の刃（斧頭・槍先）、まっすぐな若木（柄、長さは用途で60〜90cm）、ロープや腱、接着剤（松脂）。道具: 小刀。代替: 柄は二又の枝の股に刃を挟む方法でも付けられる。",e:"Materials: a stone blade (axe head or spear point), a straight sapling for the handle (60–90 cm by use), rope or sinew, and pitch glue. Tool: a knife. Alternative: wedge the blade into the fork of a branched stick."},
 steps:[
  {j:"柄を作る: 若木を切り、皮を剥いで数日乾かす（生木は乾くと痩せて緩む）。刃が付く部分に、刃の形に合わせた溝や切り込みを作る。",e:"Make the handle: cut a sapling, strip the bark and dry it for days — green wood shrinks and loosens. Carve a groove or notch shaped to the blade."},
  {j:"刃をはめる: 刃を溝にしっかりはめ、松脂を温めて隙間に流し込むと固定と防水になる。",e:"Seat the blade firmly in the groove and run warmed pitch into the gaps to fix and waterproof it."},
  {j:"縛る: 濡らした腱やロープで刃の周囲を何重にも巻き、乾かす。腱は乾くと縮んで強く締まる。巻き終わりは巻きの中に差し込んで隠す。",e:"Lash it: wrap wet sinew or cord many turns around the joint and let it dry — sinew shrinks as it dries and clamps hard. Tuck the end under the wraps."},
  {j:"テスト: 斧なら乾いた丸太を10回叩き、刃がずれないか確認する。ずれる柄は実戦では危険。",e:"Test it: strike a dry log ten times and check the head has not shifted. A loose head is a danger, not a tool."}],
 signs:[{j:"叩いても刃がカタカタと音を立てない",e:"No rattle when the tool is struck"},{j:"縛りが乾いた後、指で押しても巻きが動かない",e:"Dry lashings do not budge under a thumb press"}],
 fails:[
  {f:{j:"使っているうちに刃が緩む",e:"The head works loose"},x:{j:"柄がまだ湿っていたか、縛りが少ない。柄を乾かし直し、巻きを増やす。松脂を足すと緩みにくい。",e:"The handle was still damp, or the lashing is too light. Re-dry the handle, add wraps, and add pitch."}},
  {f:{j:"柄が折れる",e:"The handle snaps"},x:{j:"節のある木や細すぎる柄が原因。節のないまっすぐな若木を選び、斧なら太さ3〜4cmを目安にする。",e:"Knotty or too-thin wood. Choose straight, knot-free saplings — about 3–4 cm thick for an axe."}}],
 safety:{j:"柄付きの刃物は、緩んだ刃が飛ぶと大けがになる。使う前に必ず緩みを確認し、人のいる方向へ振らない。",e:"A loose head can fly off and maim. Always check for looseness before use, and never swing toward people."},
 view:{j:"柄の装着は約50万年前には始まっていたとされ、接着剤（樺のタール）の使用はネアンデルタールの遺跡からも見つかっている。柄は「てこ」の応用でもあり、同じ腕の力でも先端の速度と力が何倍にもなる。道具の複合化（部品の組み合わせ）は人類の技術の特徴そのものだ。",e:"Hafting began by ~500,000 years ago, and birch-tar glue appears at Neanderthal sites. A handle is also a lever: the same arm swing multiplies tip speed and force. Combining parts into composite tools is the signature of human technology."},
 gloss:[["握斧（にぎりおの）","柄のない、手に握る石斧","hand axe"]],
},
"drill": {
 why:{j:"回転を道具化する技術。穴を開ける（ビーズ、針、船の部品）と同時に、摩擦発火の効率化にもなる。「回す」という運動は、ろくろ・旋盤・車輪・モーターまで続く回転技術の祖先。",e:"The bow drill makes rotation a tool: it bores holes (beads, needles, ship parts) and also speeds up friction fire. This 'turning' motion is the ancestor of the potter's wheel, lathe, wheel and motor."},
 needs:{j:"材料: 弓（しなやかな枝、長さ60〜80cm）と紐、まっすぐな錐棒（長さ30cmほど）、手で押さえる受け石（窪みのある石や木片）。対象材: 木・骨・貝など。道具: 小刀。",e:"Materials: a bow (springy branch, 60–80 cm) with its string, a straight drill spindle (~30 cm), and a hand socket (a stone or wood piece with a pit). Work materials: wood, bone, shell. Tool: a knife."},
 steps:[
  {j:"弓の両端に紐を張る（少し緩め）。錐棒に紐を1回巻き付け、棒の上端を受け石の窪みにはめ、下端を対象材に当てる。",e:"String the bow loosely end to end. Wrap the string once around the spindle, cap the spindle's top with the socket stone, and set its tip on the work piece."},
  {j:"受け石を片手で押さえ（体重を少し乗せる）、もう一方の手で弓を前後に大きく動かす。弓の動きで棒が左右に高速回転する。ストロークは弓の長さいっぱいを使う。",e:"Press the socket with one hand (lean in slightly) and saw the bow back and forth with the other. The string spins the spindle fast both ways. Use the bow's full length per stroke."},
  {j:"穴開け: 棒の先に砂粒を少量まぶすと研磨剤になり、硬い物にも穴が開く。貫通直前に力を弱めると裏側が割れにくい。",e:"Drilling: a pinch of sand at the tip acts as abrasive and cuts even hard materials. Ease off just before breaking through so the back face does not chip out."},
  {j:"発火への応用: 火きり板に使えば、手で回すよりずっと速く楽に熾が取れる（火起こしのカード参照）。",e:"Fire application: on a hearth board, the bow drill makes embers far faster and easier than hand spinning (see the Fire card)."}],
 signs:[{j:"弓を動かすリズムと回転が安定し、きしみ音が一定になる",e:"The bow rhythm steadies and the creak evens out"},{j:"穴の粉が均一に細かく出てくる",e:"Fine, even dust comes from the hole"}],
 fails:[
  {f:{j:"紐が棒の上で滑る",e:"The string slips on the spindle"},x:{j:"紐の張りが緩いか、棒が細すぎる。紐を張り直し、棒に浅い溝を1周彫ると滑りにくい。",e:"The string is too loose or the spindle too thin. Re-tension the string and carve a shallow groove around the spindle."}},
  {f:{j:"受け石が熱くなって持てない",e:"The socket stone gets too hot to hold"},x:{j:"窪みに葉や油を少し入れると摩擦が減る。窪みの深さも見直す。",e:"Add a leaf or a drop of oil in the pit to cut friction, and check the pit's depth."}}],
 safety:{j:"回転部に髪や衣服の紐を近づけない。硬い石に穴を開ける作業では破片が飛ぶので目を近づけすぎない。",e:"Keep hair and clothing cords away from the spinning spindle. Drilling hard stone throws chips — do not lean your face in close."},
 view:{j:"弓錐は古代エジプトの壁画にも描かれた古い道具で、ビーズ作りや木工に広く使われた。回転運動の道具化はその後、ろくろ（紀元前4千年紀）、旋盤、水車・風車、そして蒸気機関の回転出力へとつながる。「直線運動を回転に変える」仕組みは機械文明の心臓部だ。",e:"Bow drills appear in ancient Egyptian tomb paintings and served bead-making and woodwork for millennia. Toolised rotation led to the potter's wheel (4th millennium BCE), the lathe, waterwheels and windmills, and finally the rotary output of steam engines — converting straight motion into rotation is the heart of machine civilization."},
 gloss:[["研磨剤","削るのを助ける粒状の物（砂など）","abrasive"]],
},
"pottery": {
 why:{j:"土器は「形を自由に作れる最初の容器」。煮る・貯める・発酵させるが可能になり、調理と保存が変わる。焼成（焼くことで石のように硬くなる）の発見は、窯・レンガ・金属精錬の出発点。",e:"Pottery is the first freely-shaped container: boiling, storing and fermenting become practical, transforming cooking and preservation. Discovering firing — clay turning stone-hard — starts the road to kilns, bricks and smelting."},
 needs:{j:"材料: 粘土（川岸や崖の粘土層）、混ぜ材（砂や砕いた土器片、粘土の2〜3割）、水。道具: 平らな石、巻きひも状に成形する手。環境: 成形は日陰、焼成は風の弱い日。代替: 籠に粘土を塗る方法でも簡易容器は作れる（ただし焼成不可）。",e:"Materials: clay (from riverbanks or clay seams), temper of sand or crushed old pottery (20–30% of the clay), water. Tools: a flat stone and your hands. Conditions: shape in shade; fire on a calm day. Alternative: clay-daubed baskets make crude vessels (but cannot be fired)."},
 steps:[
  {j:"粘土を整える: 乾いた粘土を砕いて水で練り、小石や根を取り除く。砂などの混ぜ材を2〜3割混ぜると、焼いたときの割れが減る。一晩寝かせると練りやすくなる。",e:"Prepare the clay: crush dry clay, knead with water, pick out stones and roots. Mix in 20–30% sand temper to reduce firing cracks. Resting it overnight makes it easier to work."},
  {j:"成形: 底を作り、粘土の紐（太さ1〜2cm）を輪にして積み上げ、指で継ぎ目を潰して滑らかにする（紐作り）。内側と外側を同時に支えながら伸ばすのがコツ。",e:"Shape it: form a base, then coil clay ropes (1–2 cm thick) in rings, pinching each seam smooth (coil building). Support inside and outside together as you raise the walls."},
  {j:"乾燥: 直射日光を避け、数日かけてゆっくり乾かす。急ぐと表面だけ乾いて内部の水分で焼成時に割れる。完全に乾くと色が薄くなり、軽い音がする。",e:"Dry it slowly in shade over several days. Rushing dries the skin while inner moisture remains, which bursts it in firing. Fully dry clay turns paler and sounds light when tapped."},
  {j:"野焼き: 乾いた器を薪の上に並べ、周囲と上を薪で覆って点火。炎の中で約600〜900℃まで上がり、30分〜1時間焼く。焼き上がりは自然に冷ます（急冷は割れる）。",e:"Open firing: set the dry pots among firewood, cover them with more wood and light it. The fire reaches roughly 600–900 °C; fire for 30–60 minutes. Let everything cool naturally — quenching cracks pots."}],
 signs:[{j:"焼けた器は指で弾くとカンッと硬い音がする（未焼成は鈍い音）",e:"A fired pot rings when tapped; unfired clay sounds dull"},{j:"水を入れても数分で染み出さない",e:"Water does not seep through within minutes"}],
 fails:[
  {f:{j:"焼成中に割れた・弾けた",e:"It cracked or popped in the fire"},x:{j:"内部の水分が蒸発して破裂した。乾燥を十分にし、混ぜ材を増やす。最初は弱火で遠くから温める（予熱）と防げる。",e:"Trapped moisture flashed to steam. Dry longer, add more temper, and pre-warm the pots gently at the fire's edge first."}},
  {f:{j:"水が染み出す",e:"Water seeps out"},x:{j:"焼成温度が低かった。火の中心に置き、時間を延ばす。内側に油を塗って焼き直す目止めも有効。",e:"The firing ran too cool. Place pots in the fire's heart and extend the time; coating the inside with oil and refiring can seal pores."}}],
 safety:{j:"焼成直後の器と灰は見た目より高温。素手で触るのは完全に冷めてから。窯場の火の管理は木炭のカードの安全注記と同じ。",e:"Fresh-fired pots and ash are hotter than they look — touch only when fully cool. Fire management follows the same safety notes as the Charcoal card."},
 view:{j:"最古の土器は中国・仙人洞遺跡の約2万年前の破片とされ、定住前の狩猟民が作った。日本では縄文土器が約1万6千年前から続く。土器の破片は腐らないため、考古学では年代と文化を測る最も頼れる物差しの一つ。焼成の発見は「熱で物質が別物になる」という化学変化の最初の本格利用でもある。",e:"The oldest known pottery — shards from Xianrendong Cave, China — is ~20,000 years old, made by hunter-gatherers before farming. Japan's Jomon ware runs back ~16,000 years. Because shards do not rot, pottery is archaeology's most reliable ruler of age and culture. Firing was also humanity's first large-scale use of chemical change by heat."},
 gloss:[["焼成（しょうせい）","粘土を焼いて硬くすること","firing"],["混ぜ材（すな）","割れを防ぐために粘土に混ぜる砂など","temper"]],
},
"kiln": {
 why:{j:"窯は「火を囲って熱を逃がさない箱」。野焼きより高温で安定し、土器の品質が跳ね上がる。石灰・金属の精錬・ガラスにも高温設備が要るため、産業の心臓になる発明。",e:"A kiln is a box that keeps heat in. Hotter and steadier than open firing, it transforms pottery quality — and every later high-temperature industry (lime, smelting, glass) needs exactly this invention."},
 needs:{j:"材料: レンガまたは粘土と石、薪や木炭（大量）。道具: シャベル。環境: 平らで燃え移らない場所、水場から離す。代替: 斜面に掘る登り窯式は熱の流れが自然に作れる。",e:"Materials: bricks, or clay and stone; large amounts of wood or charcoal. Tool: a shovel. Conditions: flat, fire-safe ground away from water. Alternative: a hillside tunnel kiln uses natural draft."},
 steps:[
  {j:"構造を決める: 基本は「燃焼室（火を燃やす）→焼成室（物を置く）→煙突」の一直線。熱い空気は上に流れるので、焼成室は燃焼室より少し高く、煙突は一番高くする。",e:"Plan the layout: firebox (where fuel burns) → chamber (where ware sits) → chimney, in one line. Hot air rises, so set the chamber above the firebox and the chimney highest."},
  {j:"築く: 石やレンガを泥で積み、内側に粘土を塗る。壁は厚さ15〜20cm以上にすると保温が効く。焼成室の容積は最初は小さく（幅50cmほど）作ると熱が回りやすい。",e:"Build it: lay stone or brick with mud mortar and coat the inside with clay. Walls 15–20 cm thick hold the heat. Keep the first chamber small (~50 cm wide) so heat circulates well."},
  {j:"焼く: 最初は弱火で数時間かけて水分を抜き（水蒸気が爆発の原因）、その後薪を足して温度を上げる。炎の色が目安になる: 暗赤約600℃、赤橙約800℃、橙黄約1000℃。",e:"Fire it: run a gentle fire for hours first to drive out moisture (steam bursts pots), then feed fuel to climb. Flame colour is your gauge: dull red ~600 °C, cherry-orange ~800 °C, orange-yellow ~1000 °C."},
  {j:"冷ます: 目標温度で薪を止め、入口と煙突を塞いでゆっくり冷ます（半日〜1日）。急冷すると中身も窯も割れる。",e:"Cool it: at peak temperature, stop fuelling, seal the mouth and chimney, and cool slowly (half a day to a day). Quenching cracks both ware and kiln."}],
 signs:[{j:"炎の色が目標の色に安定し、煙突から勢いよく煙が引かれる（通風が効いている）",e:"Flame colour holds at target and the chimney draws strongly — the draft is working"},{j:"窯の外壁が手で触れる程度の熱さに収まる（保温が効いている）",e:"The outer wall stays touchably warm, not scorching — insulation is working"}],
 fails:[
  {f:{j:"温度が上がらない",e:"The temperature will not climb"},x:{j:"隙間から熱が逃げているか、薪が湿っている。粘土で隙間を塞ぎ、乾いた薪と木炭を使う。煙突を少し高くすると引きが強くなる。",e:"Heat is escaping through gaps, or the fuel is damp. Seal gaps with clay, burn dry wood and charcoal, and raise the chimney a little to strengthen the draft."}},
  {f:{j:"焼きムラが大きい",e:"Badly uneven firing"},x:{j:"炎の通り道が偏っている。焼成室の詰め方を均等にし、炎が全体を回るよう隙間を空けて置く。",e:"The flame path is one-sided. Load the chamber evenly, leaving gaps so flame wraps around everything."}}],
 safety:{j:"窯の内部は焼成後も長時間高温。一酸化炭素も溜まるので、扉を開けてすぐ顔や体を入れない。周囲の防火は木炭のカードと同様。",e:"Kiln interiors stay hot for many hours and can hold carbon monoxide — never lean in right after opening. Fire safety around the kiln follows the Charcoal card."},
 view:{j:"窯の発達は文明の温度計だ。メソポタミアや中国の窯は紀元前に1000℃を超え、中国の磁器窯はやがて1200℃以上に達した。日本の登り窯は斜面と連房で大量焼成を可能にした。高温を「作れる」ようになったことが、金属・ガラス・セメントという材料革命の束を支えている。",e:"Kilns are civilization's thermometer: Mesopotamian and Chinese kilns passed 1000 °C before the common era, and Chinese porcelain kilns later exceeded 1200 °C. Japan's climbing kilns mass-fired ware using slope and chained chambers. The ability to manufacture high temperature underpins the whole materials revolution — metals, glass, cement."},
 gloss:[["通風（ドラフト）","煙突の引きで空気が流れること","draft"],["焼成室","焼く物を置く窯の中の空間","firing chamber"]],
},
"brick": {
 why:{j:"レンガは「規格化された石」。同じ大きさの部品を積むことで、大きな建物が速く正確に建つ。規格と大量生産という考え方そのものがここから始まる。",e:"Bricks are standardised stone: identical units stack into large buildings quickly and accurately. The very ideas of standard sizes and mass production start here."},
 needs:{j:"材料: 粘土、砂、水、型枠（木の箱、例: 25×12×6cm）。藁を混ぜると日干しレンガが割れにくい。道具: シャベル、平らな板。環境: 晴天が続く乾いた場所。代替: 焼かずに天日で乾かす日干しレンガ（アドベ）は燃料不要。",e:"Materials: clay, sand, water, and a wooden mould (e.g. 25×12×6 cm). Straw mixed in keeps sun-dried bricks from cracking. Tools: shovel, flat board. Conditions: a spell of dry sunny weather. Alternative: sun-dried adobe needs no fuel at all."},
 steps:[
  {j:"土を練る: 粘土に砂を3割ほど混ぜ、水を加えて足で踏み練りする。藁を刻んで混ぜると乾燥時のひびが減る。硬さの目安は、握ると形が残り、落としても崩れない程度。",e:"Mix the earth: work ~30% sand into the clay with water, treading it with your feet. Chopped straw reduces drying cracks. Aim for a mix that holds its shape when squeezed and does not crumble when dropped."},
  {j:"型に入れる: 型枠の内側を水で濡らし、土を隅々まで押し込んで表面を平らにならす。型を外し、そのまま日陰で1日置いて形を安定させる。",e:"Mould it: wet the mould's inside, press the mix firmly into every corner and strike the top flat. Lift the mould off and let the brick set in shade for a day."},
  {j:"乾かす／焼く: 日干しなら天日で1〜2週間、途中で裏返す。焼成レンガにするなら窯で約900℃で焼くと水に強くなる。",e:"Dry or fire: sun-dry for 1–2 weeks, turning them over midway. For fired brick, burn in a kiln at ~900 °C — far more water-resistant."},
  {j:"積む: 泥やモルタルで目地を作り、レンガの継ぎ目が上下で揃わないよう互い違い（馬目地）に積む。揃えるとそこが弱い線になる。",e:"Lay them: bed each course in mud or mortar, staggering the vertical joints (running bond) so they never line up — aligned joints form a weak seam."}],
 signs:[{j:"乾いたレンガ同士を叩くと硬い音がし、爪で表面が削れない",e:"Dry bricks knock hard and resist a fingernail scratch"},{j:"積んだ壁を横から押しても揺れない",e:"The stacked wall does not sway when pushed sideways"}],
 fails:[
  {f:{j:"乾燥中にひびが入る",e:"Cracks while drying"},x:{j:"粘土分が多すぎるか、乾きが急すぎる。砂と藁を増やし、最初の数日は日陰で乾かす。",e:"Too much clay, or drying too fast. Add sand and straw, and shade-dry the first days."}},
  {f:{j:"壁がまっすぐ積めない",e:"The wall will not stay straight"},x:{j:"レンガの大きさがバラバラ。型枠を1つに統一し、水糸（水平の目安の紐）を張って積む。",e:"Brick sizes vary. Use one mould only, and lay to a taut string line as your guide."}}],
 safety:{j:"窯で焼く場合は窯のカードの安全注記に従う。高く積む壁は倒壊の危険があるので、足場と周囲の立入管理を行う（現代の建築基準も確認）。",e:"Kiln firing follows the Kiln card's safety notes. Tall walls can collapse — manage scaffolding and keep people clear (and check modern building codes)."},
 view:{j:"日干しレンガは紀元前7000年頃のジェリコなど最古級の都市で使われ、焼成レンガはインダス文明（モヘンジョダロ）で規格化された。レンガの寸法比（4:2:1）は今も世界標準に近い。ジッグラト、万里の長城の一部、ローマの建築まで、レンガは古代世界の標準部品だった。",e:"Sun-dried brick appears in early cities like Jericho (~7000 BCE); fired brick was standardised in the Indus Valley (Mohenjo-daro). The 4:2:1 brick proportion is still close to world standards. From ziggurats to Rome, brick was the ancient world's standard part."},
 gloss:[["目地（めじ）","レンガとレンガの間の詰め物の線","mortar joint"],["アドベ","日干しレンガとその建築","adobe"]],
},
"woodwork": {
 why:{j:"木は最も身近な構造材料。切る・削る・組むの技術が、道具の柄から家、船、家具、水車まであらゆる物の体を作る。",e:"Wood is the most available structural material. Cutting, shaping and joining it makes the bodies of everything — handles, houses, ships, furniture, waterwheels."},
 needs:{j:"材料: 木材（用途で選ぶ: 硬い樫は道具、軽い桐は箱）。道具: 斧、ノコギリ（最初は石や貝の刃、後に金属）、鑿（のみ）、木槌。環境: 乾燥した作業場。代替: 竹は割って編めて軽く、木の代用として優秀。",e:"Materials: timber chosen by job — hard oak for tools, light paulownia for boxes. Tools: axe, saw (stone or shell first, metal later), chisel, wooden mallet. Conditions: a dry workspace. Alternative: bamboo splits, weaves and is light — an excellent wood substitute."},
 steps:[
  {j:"木取り: 木目の方向を読む。木は繊維方向には強く、横方向には割れやすい。部品は「目に沿って」切り出すのが原則。乾燥した木は狂いが少ない（伐ってから数ヶ月陰干しが目安）。",e:"Read the grain: wood is strong along its fibres and splits across them. Cut parts along the grain. Seasoned wood (shade-dried for months after felling) warps least."},
  {j:"切る: 斧で大まかに形を作り、ノコギリで寸法に切る。ノコギリは引くときに切れる種類（日本の鋸）と押して切れる種類（西洋の鋸）がある。切り口は最後に少し長めに残し、鑿や鉋（かんな）で仕上げる。",e:"Cut: rough out with the axe, saw to size. Japanese saws cut on the pull, Western saws on the push. Leave parts slightly long and finish with chisel and plane."},
  {j:"組む（継手・仕口）: 釘なしで組むには、凸と凹をはめ合う加工（ほぞとほぞ穴）が基本。木同士の摩擦と形で固定されるので、接着剤がなくても強い。",e:"Join: without nails, the mortise-and-tenon (a peg fitting a slot) is the basic joint. Shape and friction alone make it strong, even with no glue."},
  {j:"仕上げ: 表面を平らにし、油を塗ると水と汚れに強くなる。回る部品（軸受け）には特に硬い木を使い、油を差す。",e:"Finish: level the surface and oil it against water and dirt. Use the hardest wood, well oiled, for moving parts like axle bearings."}],
 signs:[{j:"継手が叩き込むと「コツン」と止まり、接着なしでも抜けない",e:"A joint seats with a knock and will not pull apart unglued"},{j:"表面を手で撫でて、木目の引っかかりがない",e:"A palm glides over the surface with no grain catching"}],
 fails:[
  {f:{j:"木が割れる",e:"The wood splits"},x:{j:"木目を横切る力がかかったか、乾燥しすぎた。目の通し方を見直し、端から近い場所への加工を避ける。",e:"Force crossed the grain, or the wood is over-dry. Re-plan the grain direction and keep work away from the ends."}},
  {f:{j:"組み上げると歪む",e:"The assembly comes out twisted"},x:{j:"部品の乾燥不足と寸法の不揃い。組む前に部品を数日同じ環境に置き、対角線の長さを測って直角を確認する。",e:"Parts were unseasoned or uneven. Rest parts together for days before assembly and check squareness by measuring both diagonals."}}],
 safety:{j:"刃物は常に体の外側へ向けて使う。木を足で押さえて切るのは滑ると危険なので、作業台や万力で固定する。",e:"Always work edges away from your body. Never hold work with a foot while cutting — fix it to a bench or in a clamp."},
 view:{j:"最古の木工品の一つはドイツのシェーニンゲンの槍（約30万年前）。木は腐って残りにくいため、木工の歴史は石器より過小評価されがちだ。中国と日本では釘を使わない継手が高度に発達し、法隆寺のような木造建築が1300年以上残った。木を「読む」技術は大工の経験知として今も生きている。",e:"Among the oldest wooden artefacts are the Schöningen spears (~300,000 years old). Because wood rots, woodworking's history is underrated beside stone. Nail-free joinery reached great heights in China and Japan — Horyu-ji has stood for over 1,300 years. Reading wood remains living craftsman knowledge."},
 gloss:[["木目（もくめ）","木の繊維の方向と模様","grain"],["ほぞ","継手の凸部分。凹がほぞ穴","tenon"]],
},
});
// Batch1 content part 4: s1 second half.
Object.assign(window.CIV_CONTENT, {
"glue": {
 why:{j:"接着剤は「第3の手」。部品同士を面でつなぐことで、縛る・はめるでは作れない複合道具（弓、柄付き刃物、船の防水）が生まれる。",e:"Glue is a third hand: joining parts across surfaces makes composite tools that lashing and fitting cannot — bows, hafted blades, waterproofed boats."},
 needs:{j:"材料: 松脂（まつやに）、動物の皮や骨（膠（にかわ）の原料）、樺の樹皮（タール用）。道具: 小さな土器（溶かす容器）、火。代替: 蜜蝋を松脂に混ぜると硬さが調整できる。",e:"Materials: pine resin; animal hide and bone (for hide glue); birch bark (for tar). Tools: a small pot and fire. Alternative: beeswax mixed into resin adjusts its hardness."},
 steps:[
  {j:"松脂グルー: 松脂を弱火で溶かし（沸騰させない）、木炭の粉を2〜3割混ぜると硬く強い接着剤になる。温かいうちに接合面へ塗り、押し付けて冷ます。冷えると固まるので作業は手早く。",e:"Resin glue: melt pine resin over low heat (never boil it) and stir in 20–30% charcoal powder for a hard, strong glue. Apply warm, press the joint, and let it cool — work fast, it sets as it cools."},
  {j:"膠（にかわ）: 皮や骨を水で長時間（数時間〜半日）煮ると、ゼラチン質が溶け出す。布で濾して煮詰め、冷まして固めた物が膠。使うときは湯で溶かし直す。木工に強く、水で剥がせる（修理できる）のが特徴。",e:"Hide glue: simmer hide and bone in water for hours; the gelatin dissolves out. Strain, reduce, and let it set into cakes. Re-melt in hot water to use. It bonds wood strongly yet can be steamed apart for repairs."},
  {j:"樺タール: 樺の樹皮を空気を遮って加熱すると黒いタールが得られる。防水と接着を兼ね、石器時代から使われた最古級の合成物。",e:"Birch tar: heat birch bark with air excluded and black tar distils out. Waterproofing and adhesive in one — among the oldest synthetic materials, used since the Stone Age."}],
 signs:[{j:"松脂グルーは冷めるとカチカチに固まり、爪で欠けない",e:"Set resin glue is rock hard and will not chip under a nail"},{j:"膠で接着した木は、引っ張ると接着面でなく木の方が裂ける",e:"A hide-glued joint fails in the wood, not at the glue line"}],
 fails:[
  {f:{j:"松脂が脆くてすぐ割れる",e:"Resin glue is brittle and cracks"},x:{j:"木炭粉の割合が少ないか、加熱しすぎ。粉を増やし、蜜蝋を1割混ぜると粘りが出る。",e:"Too little charcoal powder, or it was overheated. Add powder, and mix in ~10% beeswax for toughness."}},
  {f:{j:"膠が弱い・臭う",e:"Hide glue is weak or smelly"},x:{j:"煮る時間が短いか、原料が腐っていた。新しい原料で、濾してからしっかり煮詰める。",e:"Simmered too briefly, or the stock was spoiled. Use fresh stock, strain it, and reduce it properly."}}],
 safety:{j:"溶けた松脂やタールは皮膚に付くと火傷し、冷めるまで取れない。棒で扱い、素手で触らない。煙を吸いすぎないよう風上で作業する。",e:"Molten resin and tar burn skin and stick until cool. Handle with sticks, never fingers, and work upwind of the fumes."},
 view:{j:"イタリアの遺跡では約20万年前の樺タールの痕跡が報告され、ネアンデルタール人が作っていた可能性が高い。「加熱して別物を作る」化学の最初期の例だ。膠は古代エジプトの家具や日本の弓（和弓の構造材）にも使われ、接着は複合材料技術の入口だった。",e:"Birch tar traces ~200,000 years old in Italy were likely made by Neanderthals — one of the earliest examples of chemistry: making a new substance by heating. Hide glue served Egyptian furniture and the composite structure of Japanese bows; adhesion was the doorway to composite materials."},
 gloss:[["膠（にかわ）","動物の皮や骨から取る接着剤","hide glue"],["合成物","人の手で作り出された物質","synthetic material"]],
},
"basketry": {
 why:{j:"編むことは「柔らかい材料を構造に変える」技術。籠は運搬と保存を変え、編む原理は布・網・建物の壁へ広がる。土器より古い可能性のある基礎技術。",e:"Weaving turns soft material into structure. Baskets transform carrying and storage, and the weaving principle spreads to cloth, nets and walls. It may be older than pottery."},
 needs:{j:"材料: つる、竹を割ったひご、草の茎、樹皮。道具: 小刀、水（材料を湿らせて柔らかくする）。環境: 日陰の作業場。代替: 新聞紙や布の切れ端でも原理の練習はできる。",e:"Materials: vines, split bamboo strips, grass stems, bark. Tools: a knife and water to keep materials supple. Conditions: a shady workspace. Alternatives: paper strips or cloth scraps work for practising the principle."},
 steps:[
  {j:"骨組み（経材）: 底の中心から放射状に奇数本の太いひごを置く。奇数にすると、横糸が交互に内外交わる「平編み」が自然に続く。",e:"Warp the base: lay an odd number of stout spokes radiating from the centre. An odd count makes the weft alternate in-out automatically in plain weave."},
  {j:"編む（緯材）: 細いひごを経材の内外に交互に通しながら円を広げる。1周ごとに軽く締め、形を整える。材料が乾いてきたら水で湿らせる。",e:"Weave the weft: pass a thinner strip alternately over and under the spokes, widening the circle and snugging each round. Re-wet materials as they dry."},
  {j:"壁を立ち上げる: 底が目標の大きさになったら、経材を上に折り曲げ、同じ編みを続けて壁にする。角度を一定に保つと形が揃う。",e:"Raise the walls: at the target base size, bend the spokes upward and keep weaving. A steady angle keeps the shape even."},
  {j:"縁の始末: 経材の端を隣の目に差し込んで隠す。持ち手は太いひごを芯にして巻き付ける。",e:"Finish the rim: tuck each spoke end into the neighbouring stitch. For a handle, wrap a stout strip as the core."}],
 signs:[{j:"編み目が均一で、底を押しても形が崩れない",e:"The weave is even and the base holds its shape under pressure"},{j:"水を入れても（短時間なら）編み目から漏れ続けない程度に詰まっている ※防水ではない",e:"The weave is tight enough to hold water briefly — though it is not waterproofing"}],
 fails:[
  {f:{j:"形がいびつになる",e:"The shape goes lopsided"},x:{j:"締め具合が場所で違う。各周の終わりに全体を軽く叩いて形を整え、経材の間隔を均等に保つ。",e:"Uneven tension. Tap the whole piece true at each round's end and keep spoke spacing equal."}},
  {f:{j:"材料が折れる",e:"Materials keep snapping"},x:{j:"乾燥しすぎ。作業中は湿らせた布をかけておき、曲げる部分は特にゆっくり力をかける。",e:"Too dry. Keep a damp cloth over the work and bend slowly, especially at sharp turns."}}],
 safety:{j:"竹ひごの切り口は鋭く、目や手を切りやすい。端の処理を丁寧にし、子どもの手の届く高さに尖った端を残さない。",e:"Split bamboo edges are sharp. Finish ends carefully and do not leave points at child hand-height."},
 view:{j:"編み物の痕跡は土器の文様として残ることが多く（縄文土器の縄の跡も編む技術の応用）、実物はイスラエルの遺跡で約1万年前の編み物が報告される。編む・織るは「柔らかい物で形を作る」点で、後のコンピュータの原型とされるジャカード織機（パンチカード制御）にまでつながる長い系譜を持つ。",e:"Weaving often survives as impressions in pottery — Jomon cord marks are one example — and actual woven fragments ~10,000 years old are reported from Israel. Weaving's long lineage reaches the Jacquard loom, whose punched cards are a recognised ancestor of the computer."},
 gloss:[["経材（たてざい）","骨組みになる縦方向の材料","warp"],["緯材（よこざい）","横に編み込む材料","weft"]],
},
"loom": {
 why:{j:"織機は編む作業を「機械化」した最初の装置の一つ。布は衣服・帆・袋・テントになり、余剰の布は交易品（経済）にもなる。糸を揃える仕組みは後の自動機械の原型。",e:"The loom is among the first machines: it mechanises weaving. Cloth becomes clothing, sails, sacks and tents — and surplus cloth becomes trade goods. Its thread-handling mechanisms prefigure all later automatic machinery."},
 needs:{j:"材料: 糸（植物繊維や羊毛を紡いだ物）、織機の枠（木材）、おもりや綜絖（そうこう）の部品。道具: 杼（ひ＝シャトル）。前提: ロープ・編む技術と、糸を紡ぐ紡錘（ぼうすい）。代替: 腰機（体の一部を機械にする織機）は材料が最小で済む。",e:"Materials: spun yarn (plant fibre or wool), a wooden loom frame, weights or heddle parts. Tool: a shuttle. Prerequisites: cordage, weaving — and a spindle for spinning yarn. Alternative: a backstrap loom uses your own body as part of the machine and needs minimal material."},
 steps:[
  {j:"糸を紡ぐ: 繊維の束から少しずつ引き出し、紡錘を回して撚りをかける。撚りが糸の強さになる。太さを揃えるのが上達の核心。",e:"Spin the yarn: draw fibres out gradually while the spindle twists them; the twist is the strength. Even thickness is the heart of the skill."},
  {j:"経糸を張る: 枠に経糸を均等な間隔で張る（例: 1cmに5〜8本）。張りの強さを全て揃えることが、布の出来を決める。",e:"Warp the loom: stretch warp threads evenly across the frame (say 5–8 per cm). Uniform tension decides the cloth's quality."},
  {j:"緯糸を通す: 経糸を1本おきに持ち上げて隙間（杼口）を作り、杼で緯糸を通す。次は持ち上げる経糸を入れ替えて通す。この繰り返しが平織り。通すたびに櫛で打ち込み、目を詰める。",e:"Weave: lift alternate warp threads to open a shed, pass the shuttle with weft through, then swap which threads are lifted and pass back — that alternation is plain weave. Beat each pass in with a comb to pack the rows."},
  {j:"仕上げ: 織り上がったら経糸の端を結んでほつれ止めをし、水で洗って縮ませると目が詰まって丈夫になる（縮絨）。",e:"Finish: knot the warp ends against fraying, then wash the cloth — controlled shrinkage (fulling) tightens the weave and strengthens it."}],
 signs:[{j:"布の目が均一で、斜めに引いても大きく歪まない",e:"The weave is even and resists skewing when pulled diagonally"},{j:"端（耳）がまっすぐ揃っている",e:"The selvedges run straight"}],
 fails:[
  {f:{j:"布の幅がだんだん狭くなる",e:"The cloth narrows as you weave"},x:{j:"緯糸を引きすぎている。緯糸は弧を描くように余裕を持たせて置き、それから打ち込む。",e:"You are pulling the weft too tight. Lay each weft pass in a gentle arc with slack, then beat it in."}},
  {f:{j:"経糸が切れる",e:"Warp threads keep breaking"},x:{j:"糸の撚りが弱いか、張りすぎ。紡ぎの撚りを強くし、張りは「弾くと音がする」程度に抑える。",e:"Weak twist or over-tension. Spin with more twist, and keep tension at 'plucks with a note', no tighter."}}],
 safety:{j:"大型の織機は張力で部品が弾けることがある。おもり式織機のおもりの落下にも注意し、足元に置かない。",e:"Large looms store tension — parts can snap back. On weight looms, mind falling weights and keep feet out from under them."},
 view:{j:"織物は約2万7千年前の遺跡（チェコ、ドルニ・ベストニツェ）に織物痕とされる圧痕がある。産業革命は織機から始まった側面が大きく、飛び杼（1733年）→力織機→ジャカード織機（1804年、パンチカード）の流れは、そのまま自動化とコンピュータの前史になった。",e:"Textile impressions ~27,000 years old are reported from Dolní Věstonice. The Industrial Revolution was largely a weaving story: flying shuttle (1733) → power loom → Jacquard loom (1804, punched cards) — a direct prehistory of automation and computing."},
 gloss:[["綜絖（そうこう）","経糸を持ち上げる織機の部品","heddle"],["縮絨（しゅくじゅう）","洗って縮ませ、目を詰める仕上げ","fulling"]],
},
"paper": {
 why:{j:"紙は「軽くて安い記録媒体」。粘土板や竹簡と違い、大量に作れて運べる。文字・印刷・学校・官僚制、つまり知識の増殖の前提になる。",e:"Paper is a light, cheap recording medium: unlike clay tablets or bamboo slips it can be mass-made and carried anywhere. It underpins writing, printing, schools and bureaucracy — the multiplication of knowledge."},
 needs:{j:"材料: 植物繊維（楮（こうぞ）・麻・藁・竹など）、水、簀（す＝竹のすだれ状の漉き網）、枠。道具: 臼と杵（繊維を叩く）、大きな桶。代替: パピルスや樹皮紙は「漉く」のではなく「貼る・叩く」別系統の紙状素材。",e:"Materials: plant fibres (paper mulberry, hemp, straw, bamboo), water, a bamboo screen (su) and frame. Tools: mortar and pestle, a large vat. Alternatives: papyrus and bark cloth are sheet materials made by layering or beating, not by the papermaking (sheet-forming) method."},
 steps:[
  {j:"繊維を作る: 楮の樹皮を剥ぎ、蒸して外皮を除き、白い内皮を水にさらす。叩いて繊維をほぐす（現代ではアルカリで煮る工程が加わる）。",e:"Prepare the fibre: strip mulberry bark, steam off the outer bark, and soak the white inner bark. Beat it to loosen the fibres (modern makers also cook it in alkali)."},
  {j:"漉く: 桶の水に繊維を均一に散らし、簀を入れて水平にすくい上げる。水が落ちる間に繊維が絡み合って薄い層になる。厚さはすくう回数と濃さで調整する。",e:"Form the sheet: disperse fibre evenly in the vat, dip the screen and lift it level. As water drains, the fibres mat into a thin layer. Thickness is set by fibre concentration and number of dips."},
  {j:"圧して乾かす: 漉いたシートを重ね、重しや板で水を押し出してから、板に貼って天日で乾かす。乾くと繊維同士が水素結合で固く結びつき、紙になる。",e:"Press and dry: stack the sheets, press out water with weights or boards, then paste each sheet on a board to sun-dry. As they dry, hydrogen bonds lock the fibres together — that is what makes it paper."},
  {j:"仕上げ: 表面を滑らかにし、必要なら糊や粉で滲み止め（サイズ剤）をすると、墨やインクが滲みにくい。",e:"Finish: smooth the surface; a sizing of glue or starch stops ink from bleeding into the sheet."}],
 signs:[{j:"光にかざすと厚さが均一で、薄い部分（漉きムラ）がない",e:"Held to the light, the sheet is even with no thin patches"},{j:"乾いた紙は引っ張っても簡単には破れず、折っても割れない",e:"Dry paper resists tearing and folds without cracking"}],
 fails:[
  {f:{j:"シートに穴や薄い部分ができる",e:"Holes and thin spots in the sheet"},x:{j:"繊維の分散が不均一か、すくい上げが傾いている。桶をよくかき混ぜ、簀を水平に保つ。",e:"The fibre is unevenly dispersed, or the lift is tilted. Stir the vat well and keep the screen level."}},
  {f:{j:"紙が脆い",e:"The paper is brittle"},x:{j:"繊維が短く切れすぎている。叩きすぎず、長い繊維を残す。",e:"The fibres were beaten too short. Beat less and keep the fibres long."}}],
 safety:{j:"アルカリ（灰汁や石灰）で煮る工程では、液が目や皮膚に付かないよう注意する。大量の水を使うので、作業場の排水にも気を配る。",e:"If you cook fibre in alkali (ash lye or lime), keep the liquid off skin and eyes. Papermaking uses much water — mind the drainage."},
 view:{j:"紙は中国で蔡倫（さいりん）が105年に製法を改良・報告したことで広まったと伝わり、イスラム世界を経てヨーロッパへ伝わった。安い紙は印刷と結びついて本の価格を桁違いに下げ、知識の民主化を推し進めた。紙の強さの秘密（水素結合）が科学的に分かるのは20世紀のことだ。",e:"Paper spread after Cai Lun improved and reported the process in 105 CE, travelling via the Islamic world to Europe. Cheap paper plus printing cut book prices by orders of magnitude and democratised knowledge. The secret of paper's strength — hydrogen bonding — was only explained in the 20th century."},
 gloss:[["簀（す）","紙を漉く竹製の網","papermaking screen"],["水素結合","分子同士を弱く結びつける力。紙の強さの源","hydrogen bond"]],
},
"lever": {
 why:{j:"てこは「力の交換機」。小さい力で重い物を動かし、代わりに動く距離が増える。この原理は滑車、歯車、てんびん、ペンチ、そしてエンジンのクランクまで、機械のあらゆる所に潜んでいる。",e:"The lever is a force exchanger: a small force moves a heavy load, at the cost of moving farther. The principle hides inside pulleys, gears, balances, pliers and engine cranks — everywhere in machinery."},
 needs:{j:"材料: 丈夫な棒（長さ2〜3m）、支点になる石や丸太、動かしたい重い物。道具: ロープ（滑車用）。知識: 支点の位置で力の倍率が決まること。代替: 棒がなければ厚い板でもよい。",e:"Materials: a stout bar (2–3 m), a stone or log for a fulcrum, and the load. Tool: rope for pulleys. Knowledge: the fulcrum's position sets the force ratio. Alternative: a thick plank works if no bar exists."},
 steps:[
  {j:"基本: 棒の下に支点を入れ、重い物の下に棒の先を差し込む。支点を物に近づけるほど軽く上がる。倍率の計算: 「支点から力をかける点までの距離 ÷ 支点から物までの距離」が、そのまま力の倍率になる（例: 2m÷0.5m＝4倍）。",e:"Basics: slip the bar under the load with the fulcrum beneath. The closer the fulcrum to the load, the lighter the lift. The ratio is exact: (distance from fulcrum to your hands) ÷ (distance from fulcrum to load) = force multiplier (e.g. 2 m ÷ 0.5 m = 4×)."},
  {j:"体で確かめる: 50kgの石も、倍率4倍のてこなら約12.5kg分の力で浮く。ただし棒の先は、石が上がる高さの4倍の距離を動く。「力と距離の交換」がてこの本質。",e:"Feel it: a 50 kg stone with a 4× lever floats under ~12.5 kg of force — but your end of the bar travels 4× the height the stone rises. Trading force for distance is the lever's essence."},
  {j:"滑車: 天井や木に滑車（車輪＋ロープ）を付けると、引く方向を変えられる。動滑車（滑車自体が物と一緒に動く）を使うと力は半分になり、必要なロープの長さは2倍になる。組み合わせれば倍率は足し算のように増える。",e:"Pulleys: a fixed pulley changes the pull's direction. A moving pulley (travelling with the load) halves the force and doubles the rope needed. Combine them and the ratios multiply."},
  {j:"応用テスト: てんびん、ペンチ、栓抜き、シーソーの中に、支点・力点・作用点を見つける。第何種のてこか（力点と作用点の位置関係）まで分類できれば原理は体に入っている。",e:"Application test: find fulcrum, effort and load in a balance, pliers, a bottle opener and a seesaw — and classify each by where the points sit. Then the principle is yours."}],
 signs:[{j:"支点の位置から倍率を予測し、実際の重さ感と合う",e:"You can predict the multiplier from fulcrum position and it matches the felt effort"},{j:"身の回りの道具3つ以上で、支点・力点・作用点を指せる",e:"You can point out the three points in at least three everyday tools"}],
 fails:[
  {f:{j:"棒が折れた",e:"The bar snapped"},x:{j:"支点の位置で棒に力が集中する。太い棒に替え、支点は丸い面（丸太）にして力を分散させる。",e:"Force concentrates at the fulcrum. Use a thicker bar and a rounded fulcrum (a log) to spread the load."}},
  {f:{j:"計算より重い",e:"It feels heavier than calculated"},x:{j:"摩擦と棒自体の重さが効いている。滑車の場合は軸の摩擦が大きい。軸に油を差し、棒は軽く強い物を選ぶ。",e:"Friction and the bar's own weight are eating your ratio. Oil pulley axles and choose a light, strong bar."}}],
 safety:{j:"てこで持ち上げた物の下に手足を入れない（棒が折れれば一気に落ちる）。滑車作業ではロープの切断に備え、荷の真下に立たない。",e:"Never put hands or feet under a levered load — a snapped bar drops it instantly. With pulleys, stand clear of the load's fall line in case the rope parts."},
 view:{j:"アルキメデスは「私に支点をくれれば地球でも動かしてみせる」と言ったと伝わる。てこの理論的説明は彼の著作『平面の釣り合いについて』にあり、力学（静力学）の出発点になった。エジプトのピラミッド建設でも、てこと滑車・斜面の組み合わせが巨石を動かしたとされる。",e:"Archimedes is said to have claimed he could move the Earth given a fulcrum. His 'On the Equilibrium of Planes' gave the lever its theory and founded statics. Pyramid builders likely combined levers, pulleys and ramps to move their megaliths."},
 gloss:[["支点・力点・作用点","てこの3つの点。支点が回転の中心","fulcrum, effort point, load point"],["静力学","止まっている物の力の釣り合いを扱う学問","statics"]],
},
"measure": {
 why:{j:"測ることは「比べる基準を共有する」こと。長さ・重さ・時間の物差しが揃って初めて、交易・建築・暦・科学が成立する。測定は文明の共通言語。",e:"Measurement is sharing a standard: only when length, weight and time have common rulers can trade, building, calendars and science exist. Measurement is civilization's common language."},
 needs:{j:"材料: 基準になる棒や紐（単位の原器）、天秤と分銅、影や水を使う時計の材料。道具: 小刀（目盛りを刻む）。知識: 単位は「皆で同じ物を使う約束」だという理解。代替: 体の部位（指幅・腕の長さ）は携帯できる物差しになるが、人によって違うのが弱点。",e:"Materials: a master rod or cord (the unit's standard), a balance and weights, materials for shadow or water clocks. Tool: a knife for marking scales. Knowledge: a unit is a promise everyone keeps. Alternative: body measures (finger widths, arm lengths) are portable rulers, but differ by person."},
 steps:[
  {j:"長さ: 基準棒を1本決め（例: 王の腕の長さ＝キュビット）、全員がそれを写し取る。写しは定期的に原器と照合する。建物の部品はこの棒で測って切る。",e:"Length: fix one master rod (e.g. the king's forearm — the cubit) and have everyone copy it. Check copies against the master regularly, and measure building parts with it."},
  {j:"重さ: てこの原理で天秤を作る。左右の腕の長さを揃え、分銅（基準の重さの石や金属）と比較して量る。分銅は2倍ずつの組（1,2,4,8…）にすると組み合わせで多くの重さが量れる。",e:"Weight: build a balance (a lever). Equal arms, and compare against standard weights. A doubling set (1, 2, 4, 8…) weighs many values by combination."},
  {j:"時間: 日時計（影の向きと長さ）、水時計（一定の穴から水が落ちる量）、線香やろうそくの燃える長さで量る。太陽の位置が最も基本の時計。",e:"Time: sundials (shadow direction and length), water clocks (flow through a fixed hole), incense or candle burn-length. The sun is the master clock."},
  {j:"記録と共有: 測った値は文字と数字で記録し、皆が見られる場所に原器を保管する。物差しが「誰の物か」で揉めること自体が、標準化が必要な証拠。",e:"Record and share: write measurements down in writing and numbers, and store the master where all can check it. Arguments over whose ruler is right are exactly why standards exist."}],
 signs:[{j:"別の人が測っても同じ値になる（再現性）",e:"Another person measuring gets the same value — reproducibility"},{j:"分銅の組み合わせで、狙った重さを3通り作れる",e:"You can make a target weight three different ways from the weight set"}],
 fails:[
  {f:{j:"人によって測る値が違う",e:"Different people get different values"},x:{j:"原器の写しがずれているか、測り方（どこからどこまで）が統一されていない。原器と照合し、測り方の手順を言葉で決める。",e:"Copies have drifted, or the measuring procedure (from where to where) is not fixed. Re-check against the master and define the procedure in words."}},
  {f:{j:"天秤がどちらかに傾いたまま",e:"The balance rests tilted"},x:{j:"左右の腕の長さが違うか、吊り点がずれている。何も乗せずに水平になるよう調整してから使う。",e:"The arms differ in length or the pivot is off-centre. Adjust until it rests level when empty."}}],
 safety:{j:"大きな分銅や基準棒の落下に注意する程度で、測定自体に大きな危険はない。ただし「測り方を偽る」ことは交易の信頼を壊す、文明レベルの不正であることは理解しておく。",e:"Measurement itself is safe (mind dropped weights). But understand: falsifying measures is a civilization-level fraud that destroys trust in trade."},
 view:{j:"単位の統一は国家の仕事だった。秦の始皇帝の度量衡統一、中国やエジプトのキュビット、フランス革命期のメートル法（地球の大きさを基準にした）まで、物差しは権力と科学の交点にある。現代のメートルは光の速度で定義され、キログラムも2019年にプランク定数で再定義された。",e:"Unifying measures was state business: Qin Shi Huang standardised China's measures; France's metric system took the Earth's size as its base. Today the metre is defined by the speed of light, and the kilogram was redefined in 2019 via the Planck constant."},
 gloss:[["原器（げんき）","単位の基準そのものになる実物","standard (prototype)"],["度量衡（どりょうこう）","長さ・量・重さの単位制度","weights and measures"]],
},
"wheel": {
 why:{j:"車輪は「摩擦との戦い方」を変えた発明。引きずる（滑り摩擦）から転がす（転がり摩擦）へ。運搬の効率が跳ね上がり、ろくろ・水車・歯車という回転機械の系譜もここから始まる。",e:"The wheel changed how we fight friction: from dragging (sliding friction) to rolling. Transport efficiency leaps — and the lineage of rotary machines (potter's wheel, waterwheel, gears) starts here."},
 needs:{j:"材料: 太い丸太（輪切り）か板を組み合わせた円盤、まっすぐな軸棒、硬い木（軸受け用）。道具: 斧、鑿、ドリル。知識: 円の中心に軸を通すこと。代替: 丸太をコロとして敷く方法は車輪なしでも重い物を運べる（原始的な方法）。",e:"Materials: a thick log slice or a disc of joined planks, a straight axle, hard wood for bearings. Tools: axe, chisel, drill. Knowledge: the axle must pass through the circle's centre. Alternative: loose log rollers move heavy loads without true wheels."},
 steps:[
  {j:"円盤を作る: 丸太を厚さ10〜15cmに輪切りするか、板3枚を横木でつないで四角く切り、角を落として円に近づける。中心を正確に見つける（紐で円を描き、直径の交点が中心）。",e:"Make the disc: slice a log 10–15 cm thick, or join three planks with cross battens, trim square, then round the corners. Find the exact centre — draw the circle with a cord; the crossing of two diameters is the centre."},
  {j:"軸穴と軸: 中心に穴を開け、まっすぐな軸棒を通す。車輪が軸と一緒に回る方式（軸が車体側の軸受けで回る）と、車輪だけが回る方式がある。最初は前者が作りやすい。",e:"Axle hole and axle: bore the centre and fit a straight axle. Either the wheel and axle turn together in bearings on the frame, or the wheel spins on a fixed axle. The first is easier to build."},
  {j:"軸受けと潤滑: 軸受けは硬い木で作り、動物脂を塗ると摩擦と音が減る。軸と穴の隙間は「指が入らない程度、でも回すと軽い」が目安。",e:"Bearings and lubrication: make bearings of hard wood and grease them with animal fat to cut friction and noise. Aim for clearance that is snug but spins freely."},
  {j:"テスト: 平らな地面で押して、まっすぐ進むか、左右にぶれないか確認する。ぶれる場合は中心がずれている。",e:"Test: push it on flat ground — it should roll straight without wobble. Wobble means the centre is off."}],
 signs:[{j:"軽く押すだけで数メートル転がり続ける",e:"A light push rolls it for metres"},{j:"回転中に軸受けから大きな音が出ない",e:"The bearings run quietly"}],
 fails:[
  {f:{j:"すぐ止まる・重い",e:"It stops quickly and feels heavy"},x:{j:"軸受けの摩擦が大きい。脂を足し、軸の真っ直ぐさと穴の中心を確認する。",e:"Bearing friction is high. Add grease and check the axle's straightness and the hole's centring."}},
  {f:{j:"左右に蛇行する",e:"It veers side to side"},x:{j:"2つの車輪の直径が違うか、中心がずれている。直径を揃え、中心を測り直す。",e:"The two wheels differ in diameter, or a centre is off. Match diameters and re-measure the centres."}}],
 safety:{j:"車輪と荷車のテストでは、坂道で手を離さない（暴走する）。重い荷を載せた車輪は指を挟む力も大きいので、軸周りに手を置かない。",e:"Never let go of a wheeled cart on a slope — it will run away. Keep fingers away from axles under load; the pinching force is large."},
 view:{j:"車輪の最古級の証拠は紀元前3500年頃のメソポタミアや東欧で、ろくろの回転台とほぼ同時期に広がった。意外にも、重い物を運ぶコロ（丸太）の方が先行したと考えられている。車輪は「軸と軸受け」という相方の発明があって初めて実用になる、複合技術の好例だ。",e:"The earliest wheel evidence is ~3500 BCE in Mesopotamia and Eastern Europe, spreading alongside the potter's wheel. Log rollers for heavy loads likely came first. The wheel is a fine example of a composite invention — useless until the axle and bearing were invented with it."},
 gloss:[["転がり摩擦","転がることで生じる小さい摩擦","rolling friction"],["軸受け（ベアリング）","軸を支え、回転を滑らかにする部品","bearing"]],
},
"cart": {
 why:{j:"荷車は人と家畜の力を「運搬能力」に変える。収穫物を村へ、石材を建築現場へ。物流が生まれると、都市の規模が決まる。",e:"The cart converts human and animal muscle into transport capacity — harvests to the village, stone to the building site. Once logistics exist, they set the scale of cities."},
 needs:{j:"材料: 車輪2つと軸、荷台の板、引くための長柄（轅（ながえ））か家畜の軛（くびき）。道具: 木工道具一式。代替: そりは雪や泥の土地では車輪より優れる場合がある。",e:"Materials: two wheels and an axle, bed planks, and pulling shafts — or a yoke for animals. Tools: the woodworking set. Alternative: sledges beat wheels on snow and mud."},
 steps:[
  {j:"荷台を作る: 軸の上に板を並べた荷台（1.5×1mほど）を作る。重心は軸の真上より少し前に置くと、引く人の負担と安定が両立する。",e:"Build the bed: planks over the axle, about 1.5 × 1 m. Place the load's centre slightly ahead of the axle to balance effort and stability."},
  {j:"轅を取り付ける: 2本の長柄を荷台の両側に付け、引く人や家畜が間に入る形にする。家畜には軛で力を伝える（首に負担が集中しない形を選ぶ）。",e:"Fit the shafts: two long poles along the bed's sides, with the puller — human or animal — between them. For animals, use a yoke shaped to spread the load off the throat."},
  {j:"積み方: 重い物は下へ・軸の近くへ。荷崩れ防止にロープで十字に縛る。目安として、良い荷車は大人1人で100〜200kgを平地で運べる。",e:"Load it right: heavy items low and near the axle; lash the load crosswise with rope. A good cart lets one adult move 100–200 kg on flat ground."},
  {j:"整備: 軸受けには定期的に脂を差し、車輪の緩みを点検する。整備を怠ると軸が焼き付く（摩擦熱で焦げる）。",e:"Maintain it: grease the bearings regularly and check the wheels for looseness. Neglected axles can seize — friction heat literally scorches them."}],
 signs:[{j:"平地で片手でも引ける軽さ（荷の重さに対して）",e:"It pulls one-handed on flat ground for its load"},{j:"走行中にきしみ音や焦げ臭さがない",e:"No creaking or scorched smell while rolling"}],
 fails:[
  {f:{j:"坂で引けない・下りで暴走する",e:"It stalls uphill and runs away downhill"},x:{j:"荷が重すぎるか重心が高い。荷を減らす・低くする。下りでは轅に体重をかけてブレーキにし、石を車輪に噛ませる（輪止め）準備をする。",e:"The load is too heavy or too high. Reduce and lower it. Downhill, lean on the shafts as a brake and keep a stone ready as a wheel chock."}},
  {f:{j:"車輪が外れる",e:"A wheel comes off"},x:{j:"軸の端の止め（リンチピン）が弱い。木の楔（くさび）を打ち込み、ロープで補強する。",e:"The linchpin at the axle end is weak. Drive in a wooden wedge and back it up with lashing."}}],
 safety:{j:"下り坂では荷車の前に立たない。家畜を使う場合は、驚いたときの暴走に備えて常に手綱を離さない。",e:"Never stand in front of a cart on a downhill. With animals, keep the reins in hand against a startled bolt."},
 view:{j:"荷車と家畜の組み合わせは、紀元前3000年頃にはユーラシアに広がった。運搬コストの低下は、都市への食料供給と遠距離交易を可能にした。なお中南米では車輪の原理は知られていた（車輪つき土偶）が、大きな家畜がいなかったため荷車は発達しなかった——技術は環境とセットで育つ。",e:"Carts with draft animals spread across Eurasia by ~3000 BCE, cutting transport costs and enabling urban food supply and long-distance trade. In Mesoamerica the wheel principle was known (wheeled figurines) but carts never developed — there were no large draft animals. Technology grows with its environment."},
 gloss:[["軛（くびき）","家畜の首や肩に力を伝える木の道具","yoke"],["轅（ながえ）","荷車を引くための2本の長柄","shafts"]],
},
});
// Batch1 content part 5: computing core chain (s8).
Object.assign(window.CIV_CONTENT, {
"sand-silicon": {
 why:{j:"コンピュータの体は、実は砂（石英）からできている。鍵はシリコンが「半導体」——電気を通す度合いを調節できる物質——であること。この性質がトランジスタを可能にする。",e:"A computer's body is made, literally, from sand (quartz). The key is that silicon is a semiconductor — a material whose conductivity can be controlled. That single property makes the transistor possible."},
 needs:{j:"材料: 石英（ほぼ二酸化ケイ素 SiO₂）の砂、炭素（コークス）、後の工程のための電力。道具: 高温の電気炉（約2000℃）。知識: 導体・絶縁体・半導体の違い。代替: ゲルマニウムも半導体だが、シリコンは地殻で2番目に多い元素で、酸化膜が優秀なため主役になった。",e:"Materials: quartz sand (nearly pure silicon dioxide, SiO₂), carbon (coke), and serious electricity for later steps. Tools: a high-temperature electric arc furnace (~2000 °C). Knowledge: the difference between conductors, insulators and semiconductors. Alternative: germanium is also a semiconductor, but silicon won — it is Earth's second most abundant element and grows a superb oxide layer."},
 steps:[
  {j:"砂から金属シリコンへ: 石英砂と炭素を電気炉で約2000℃に熱すると、酸素が炭素と結びついて離れ、純度約98%の金属シリコンが残る。反応: SiO₂ + 2C → Si + 2CO。",e:"Sand to metallurgical silicon: heat quartz sand with carbon at ~2000 °C in an arc furnace; oxygen leaves with the carbon, leaving ~98% pure silicon. Reaction: SiO₂ + 2C → Si + 2CO."},
  {j:"電子級への精製: 化学処理（ガス化して蒸留し、戻す）を繰り返し、純度99.999999999%（イレブンナイン）まで上げる。不純物が10億個に1個以下という、物質として異常な純度が半導体デバイスの前提。",e:"Purify to electronic grade: repeated chemical processing (convert to gas, distil, convert back) reaches 99.999999999% — 'eleven nines'. Fewer than one impurity atom per billion is the entry ticket for semiconductor devices."},
  {j:"なぜ半導体が特別か: 純粋なシリコンは電気をあまり通さない（原子同士が電子を共有して安定しているため）。しかし温度や光で電子が少し動き出す。この「中途半端さ」が制御の余地になる。",e:"Why semiconductors are special: pure silicon barely conducts — its atoms share electrons in a stable lattice. But heat or light frees a few electrons. That 'in-betweenness' is exactly what makes control possible."},
  {j:"ドーピング（鍵の概念）: リン（電子が1つ多い元素）を極微量混ぜると、余った電子が自由に動く「n型」になる。ホウ素（電子が1つ少ない）を混ぜると、電子の空席「ホール」が動く「p型」になる。この空席と電子の2種類の「荷電の運び手」が、後のトランジスタの材料になる。量の目安は原子100万個に1個程度。",e:"Doping (the key idea): a trace of phosphorus (one extra electron) creates n-type silicon, where spare electrons move freely. Boron (one electron short) creates p-type, where electron vacancies — holes — move. These two kinds of charge carriers are the transistor's raw material. Doses are around one atom per million."}],
 signs:[{j:"「導体・絶縁体・半導体」の違いを、電子の動きで説明できる",e:"You can explain conductor / insulator / semiconductor by electron behaviour"},{j:"n型とp型の違い（電子が多いか、空席が多いか）を言える",e:"You can state the n-type vs p-type difference (extra electrons vs holes)"}],
 fails:[
  {f:{j:"「砂を溶かせばチップになる」と思ってしまう",e:"Assuming melted sand becomes a chip"},x:{j:"純度と結晶の秩序が本体。砂→金属シリコンは入口にすぎず、精製と単結晶化（次のカード）がなければ電子部品にはならない。",e:"Purity and crystal order are the substance. Sand-to-silicon is only the doorway; without purification and single-crystal growth (next card) there is no electronics."}},
  {f:{j:"ドーピング量の感覚がつかめない",e:"The doping scale feels abstract"},x:{j:"「プール（原子約10²⁵個）に角砂糖1個（10¹⁹個）」程度の薄さと考える。ほんの少しで電気的性質が激変するのが半導体の面白さ。",e:"Think of one sugar cube (10¹⁹ atoms) dissolved in a swimming pool (10²⁵ atoms). Semiconductor properties swing wildly on traces — that is the point."}}],
 safety:{j:"実際のシリコン精製や後のウェハ工程では、フッ化水素酸など極めて危険な薬品を使う。ここでは仕組みの理解に留め、実際の化学処理は専門施設の仕事として扱う。",e:"Real silicon refining and wafer processing use extremely hazardous chemicals such as hydrofluoric acid. This card is for understanding the mechanism; actual chemical processing belongs to specialised facilities."},
 view:{j:"シリコンの主役交代は20世紀半ば。初期のトランジスタはゲルマニウム製だったが、シリコンは高温に強く、表面に絶縁体の酸化膜（ガラス）を自然に作れる決定的な利点があった。「シリコンバレー」の名はこの材料に由来する。砂という最もありふれた物質が最先端の心臓になる逆転が、情報時代の象徴だ。",e:"Silicon took the lead in the mid-20th century. Early transistors were germanium, but silicon tolerates heat and grows its own insulating oxide (glass) — a decisive advantage. 'Silicon Valley' is named for it: the commonest material on Earth becoming the heart of the information age."},
 gloss:[["半導体","電気の通しやすさを調節できる物質","semiconductor"],["ドーピング","性質を変えるために微量の不純物を混ぜること","doping"],["ホール（正孔）","電子の空席。電子と逆の動きをする","hole"]],
},
"single-crystal": {
 why:{j:"トランジスタは原子の並びが完璧に揃ったシリコンでないと作れない。バラバラの結晶（多結晶）では電子の動きが乱れる。大きな単結晶を「育てる」工程がチップ産業の土台。",e:"Transistors need silicon whose atoms form one perfect lattice — in polycrystalline material, electron flow is disrupted at every grain boundary. Growing giant single crystals is the foundation of the chip industry."},
 needs:{j:"材料: 電子級の高純度多結晶シリコン、種結晶（小さな単結晶）。道具: 石英るつぼ、加熱炉、引き上げ装置（回転と上昇を精密に制御）。環境: 振動のない場所、清浄な空気（クリーンルームの始まり）。",e:"Materials: electronic-grade polycrystalline silicon and a small single-crystal seed. Tools: a quartz crucible, a furnace, and a puller that controls rotation and lift precisely. Conditions: vibration-free, clean air — the beginning of the cleanroom."},
 steps:[
  {j:"溶かす: 多結晶シリコンを石英るつぼで融点1414℃より少し上まで熱し、完全に溶かす。",e:"Melt: heat the polycrystalline silicon in a quartz crucible just above its melting point, 1414 °C, until fully molten."},
  {j:"種を浸す: 単結晶の種を溶けたシリコンの表面に軽く触れさせる。種の原子配列が「型」になり、触れた部分から同じ並びで固まり始める。",e:"Dip the seed: touch the single-crystal seed to the melt's surface. The seed's atomic arrangement acts as a template; silicon begins to freeze in the same pattern."},
  {j:"引き上げる（チョクラルスキー法）: 種をゆっくり回転させながら、1時間に数mm〜数cmの速さで引き上げる。固まる境界面で原子が種の並びを引き継ぎ、直径20〜30cm、長さ1〜2mの単結晶の円柱（インゴット）が育つ。回転は温度と形を均一にするため。",e:"Pull (the Czochralski method): rotate the seed slowly while lifting it at millimetres-to-centimetres per hour. At the freezing interface, atoms inherit the seed's pattern, growing an ingot 20–30 cm across and 1–2 m long. Rotation keeps temperature and shape uniform."},
  {j:"なぜ単結晶でないとダメか: 結晶の境目（粒界）では電子が散乱し、トランジスタの性質が場所ごとにばらつく。数億個のトランジスタを同じ性質で作るには、土台全体が1つの結晶であることが必須。",e:"Why single crystal matters: at grain boundaries electrons scatter and transistor behaviour varies from place to place. To build hundreds of millions of identical transistors, the whole substrate must be one crystal."}],
 signs:[{j:"インゴットの表面に、結晶の向きを示す滑らかな縦筋が見える",e:"The ingot's surface shows smooth longitudinal ridges marking the crystal orientation"},{j:"割った断面が一様に輝き、粒の境目が見えない",e:"A fractured cross-section shines uniformly, with no visible grain boundaries"}],
 fails:[
  {f:{j:"途中で結晶が乱れる（転位が入る）",e:"The crystal slips out of alignment midway (dislocations)"},x:{j:"引き上げ速度や温度の変動が原因。速度を落とし、境界面の温度を安定させる。乱れた部分は切り捨てる。",e:"Pull-speed or temperature fluctuations are the cause. Slow down and stabilise the interface temperature; the spoiled section is cut away."}},
  {f:{j:"インゴットが細くなったり太くなったりする",e:"The ingot necks or bulges"},x:{j:"固まる速さの変動。温度（＝溶け具合）と引き上げ速度のフィードバック制御で直径を一定に保つ。",e:"Freezing rate varied. Diameter is held constant by feedback control of temperature and pull speed."}}],
 safety:{j:"1400℃級の溶融物を扱う工業工程であり、家庭で再現する対象ではない。このカードは仕組みの理解専用。",e:"This is an industrial process handling ~1400 °C melts — not something to reproduce at home. This card is for understanding the mechanism."},
 view:{j:"チョクラルスキー法は1916年にポーランドのヤン・チョクラルスキーが偶然から発見した（ペンをインク壺と間違えて溶けた錫に浸したという逸話がある）。半世紀後、この方法がシリコン単結晶の標準製法になった。基礎物理の小さな発見が、巨大産業の土台になる典型例だ。",e:"Jan Czochralski discovered the method in 1916 — legend says by dipping his pen into molten tin instead of the inkwell. Half a century later it became the standard way to grow silicon crystals: a small physics accident underpinning a giant industry."},
 gloss:[["単結晶","全体が1つの規則正しい原子配列でできた結晶","single crystal"],["インゴット","引き上げられた単結晶の円柱","ingot"],["粒界","結晶同士の境目","grain boundary"]],
},
"wafer": {
 why:{j:"単結晶の円柱を薄く切った物がウェハ。この表面に、写真の技術で回路を「印刷」するのがチップ製造の本体。ウェハの平らさと清浄さが、作れるトランジスタの細かさを決める。",e:"Slice the ingot thin and you get wafers. On their surfaces, circuits are 'printed' photographically — that is chip manufacturing. Wafer flatness and cleanliness set how fine the transistors can be."},
 needs:{j:"材料: 単結晶インゴット、研磨剤、超純水、薬品類（専門施設用）。道具: ワイヤーソー（細いワイヤで切る）、研磨装置、洗浄設備。環境: クリーンルーム（塵1つが回路を殺す）。",e:"Materials: a single-crystal ingot, abrasives, ultrapure water, process chemicals (facility-only). Tools: a wire saw, polishing equipment, cleaning systems. Conditions: a cleanroom — one dust particle can kill a circuit."},
 steps:[
  {j:"スライス: インゴットをワイヤーソーで厚さ約0.7〜0.8mmに切り分ける。直径300mmのウェハが現在の主流で、1本のインゴットから数百枚取れる。",e:"Slice: a wire saw cuts the ingot into wafers ~0.7–0.8 mm thick. Today's standard is 300 mm diameter, hundreds of wafers per ingot."},
  {j:"研磨: 表面を鏡のように磨く。凹凸の許容は、例えるなら「富士山の高さを1mm以下に均す」ほどの平らさ。後の写真工程で焦点が合うために必須。",e:"Polish: lap the surface to a mirror. The flatness tolerance is like levelling a mountain range to under a millimetre — essential so the photographic steps can focus."},
  {j:"酸化膜を作る: 高温の酸素や水蒸気に当てると、表面に二酸化ケイ素（ガラス）の薄い膜が育つ。この膜は絶縁体であり、トランジスタの「ゲート絶縁膜」になると同時に、加工のマスクにもなる。シリコン最大の強み。",e:"Grow the oxide: in hot oxygen or steam, a thin film of silicon dioxide (glass) grows on the surface. This film is an insulator — it becomes the transistor's gate dielectric and also serves as a processing mask. Silicon's greatest advantage."},
  {j:"フォトリソグラフィ（回路を印刷する）: 感光材（レジスト）を塗り、回路図のパターンを紫外線で焼き付け、現像すると、酸化膜を部分的に守る型ができる。エッチング（薬品で溶かす）で膜に窓を開け、そこだけドーピングする。この「塗る→焼く→溶かす→混ぜる」を何十層も繰り返してチップが完成する。",e:"Photolithography (printing circuits): coat light-sensitive resist, expose the circuit pattern in ultraviolet light, and develop it into a stencil protecting parts of the oxide. Etching dissolves windows in the film, and doping happens only through the windows. Repeat coat → expose → etch → dope for dozens of layers and the chip emerges."}],
 signs:[{j:"ウェハ表面が鏡として使えるほど映り、傷が見えない",e:"The wafer reflects like a mirror with no visible scratches"},{j:"酸化膜は光の干渉で薄い色（青や紫）を示し、色が均一＝膜厚が均一",e:"The oxide shows interference colours (blue, violet); uniform colour means uniform thickness"}],
 fails:[
  {f:{j:"回路のパターンが欠ける",e:"Circuit patterns come out broken"},x:{j:"塵の混入か焦点のずれ。クリーン度を上げ、平らさを確認する。ナノ単位の世界では、人のフケ1つでも「岩」になる。",e:"Dust contamination or focus error. Raise cleanliness and check flatness — at nanometre scale, a flake of skin is a boulder."}},
  {f:{j:"膜の厚さが場所で違う",e:"Film thickness varies across the wafer"},x:{j:"温度やガスの流れの不均一。炉内の配置と回転で均す。",e:"Uneven temperature or gas flow. Correct with furnace loading and rotation."}}],
 safety:{j:"エッチングに使うフッ化水素酸は皮膚に触れると骨まで溶かす極めて危険な薬品。実際の工程は完全な防護と専門設備が前提であり、このカードは仕組みの理解専用。",e:"Hydrofluoric acid used in etching dissolves even bone on contact. Real processing demands full protection and specialised facilities; this card is for understanding only."},
 view:{j:"写真印刷の応用という発想は1950年代末、フェアチャイルドとテキサス・インスツルメンツで生まれた（プレーナー技術と集積回路）。1枚のウェハに何百ものチップを一括で作る「バッチ生産」が、電子部品の価格を劇的に下げた。現在の最先端では、1枚のウェハから数億〜数十億個のトランジスタを持つチップが何百個も取れる。",e:"Printing circuits photographically was born in the late 1950s at Fairchild and Texas Instruments (planar process and the integrated circuit). Batch-making hundreds of chips per wafer collapsed electronics prices. A modern wafer yields hundreds of chips, each holding billions of transistors."},
 gloss:[["ウェハ","単結晶を薄く切った円盤","wafer"],["フォトリソグラフィ","光でパターンを焼き付ける印刷技術","photolithography"],["エッチング","薬品で表面を溶かして削ること","etching"]],
},
"transistor": {
 why:{j:"トランジスタは「電気で操作する電気のスイッチ」。動く部品がなく、1秒に何十億回も切り替えられる。この小さなスイッチを数億個組み合わせた物がコンピュータの正体。",e:"The transistor is a switch for electricity, operated by electricity. It has no moving parts and can switch billions of times per second. A computer is what you get when you combine hundreds of millions of these."},
 needs:{j:"材料: p型とn型のシリコン（ドーピング済み）、金属の電極、絶縁膜（二酸化ケイ素）。前提: 砂とシリコンのカード、単結晶、ウェハ。知識: 電子とホールの動き。",e:"Materials: p-type and n-type silicon (doped), metal electrodes, and an insulating oxide film. Prerequisites: the Sand & Silicon, Single Crystal and Wafer cards. Knowledge: how electrons and holes move."},
 steps:[
  {j:"構造（MOSFET）: n型の領域2つ（ソースとドレイン）をp型シリコンの中に作り、その間の表面に絶縁膜を挟んで金属の電極（ゲート）を置く。ソース→ドレイン間はp型が壁になって電流が流れないのが初期状態。",e:"Structure (MOSFET): two n-type regions (source and drain) sit in p-type silicon, with a metal gate electrode on an oxide film between them. Initially the p-type wall blocks current between source and drain."},
  {j:"オンの仕組み: ゲートにプラスの電圧をかけると、静電気の引力で電子が絶縁膜の直下に集まり、薄い「電子の通り道（チャネル）」ができる。するとソースからドレインへ電流が流れる＝スイッチON。電圧を下げる（数V→現代は1V前後）と電子が散って道が消え、OFFになる。",e:"How it turns on: apply positive voltage to the gate and static attraction pulls electrons up beneath the oxide, forming a thin electron channel. Current now flows source to drain — switch ON. Drop the voltage (a few volts; ~1 V today) and the electrons disperse, the channel vanishes — OFF."},
  {j:"なぜ革命か: (1)動く部品がないので壊れにくく高速 (2)電圧だけで制御できるので、スイッチ同士を互いに操作できる（＝論理が作れる）(3)写真印刷で一括大量生産でき、微細化するほど速く・安く・省電力になる。現代のチップでは幅数ナノメートル（原子数十個分）まで小さくなっている。",e:"Why it is revolutionary: (1) no moving parts — fast and durable; (2) controlled by voltage alone, so switches can operate each other — that is logic; (3) photographically mass-produced, and shrinking makes it faster, cheaper and lower-power. Modern devices are a few nanometres wide — tens of atoms."},
  {j:"増幅の顔: ゲート電圧を中途半端にすると、チャネルが半開きになり、大きな電流を小さな電圧で細かく制御できる。これが増幅（アンプやラジオの原理）。スイッチと増幅の二役が1つの部品に入っている。",e:"Its other face, amplification: a middling gate voltage half-opens the channel, letting a small voltage finely control a large current — the principle of amplifiers and radios. One device, two roles: switch and amplifier."}],
 signs:[{j:"「ゲート電圧がチャネルを作る」ことを、静電気の引力で説明できる",e:"You can explain gate voltage creating the channel via electrostatic attraction"},{j:"真空管と比べて何が決定的に違うか（部品の動き・大きさ・熱）を言える",e:"You can state the decisive differences from vacuum tubes (moving parts, size, heat)"}],
 fails:[
  {f:{j:"「トランジスタは小さいリレースイッチ」と考えてしまう",e:"Imagining a transistor as a tiny relay"},x:{j:"機械的な接点はない。電子の集まり具合（チャネルの有無）そのものがスイッチ。だから磨耗せず、GHzで動ける。",e:"There is no mechanical contact. The presence or absence of an electron channel is the switch — nothing wears out, and gigahertz speeds are possible."}},
  {f:{j:"ゲートに電流が流れ続けると思ってしまう",e:"Assuming gate current flows continuously"},x:{j:"ゲートは絶縁膜で隔てられているので、直流はほぼ流れない。電圧（電界）だけで制御するのがMOS型の特徴で、待機電力が小さい理由でもある。",e:"The gate is insulated by oxide, so almost no DC flows. Control by voltage (electric field) alone is the MOSFET's trait — and why its standby power is tiny."}}],
 safety:null,
 view:{j:"1947年、ベル研究所のバーディーン、ブラッテン、ショックレーが最初のトランジスタを実証した。真空管の置き換えとして始まり、集積回路（1958〜59年）と微細化（ムーアの法則）によって、1チップのトランジスタ数は数十億に達した。20世紀最大級の発明とされ、3人はノーベル物理学賞を受けた。",e:"In 1947 Bardeen, Brattain and Shockley demonstrated the first transistor at Bell Labs. Born as a vacuum-tube replacement, it rode the integrated circuit (1958–59) and miniaturisation (Moore's law) to billions of devices per chip. The three received the Nobel Prize in Physics."},
 gloss:[["チャネル","ゲート電圧で生まれる電子の通り道","channel"],["MOSFET","金属-酸化膜-半導体構造のトランジスタ","MOSFET (metal-oxide-semiconductor field-effect transistor)"]],
},
"logic-gate": {
 why:{j:"トランジスタを数個組み合わせると、「条件で答えが変わる部品」＝論理ゲートができる。ANDやNOTといった判断の最小単位であり、計算の全てはこの組み合わせに分解できる。",e:"Combine a few transistors and you get a part whose answer depends on conditions — a logic gate. AND, NOT and friends are the smallest units of decision; every computation decomposes into them."},
 needs:{j:"前提: トランジスタ、2進法。材料: トランジスタ数個と電源（概念理解には紙と表で十分）。知識: 1と0を電圧の高低で表す約束。",e:"Prerequisites: Transistors and Binary Numbers. Materials: a few transistors and a power source (paper and tables suffice for the concept). Knowledge: the convention that 1 and 0 are high and low voltage."},
 steps:[
  {j:"約束事: 電圧が高い状態を「1」、低い状態を「0」とする。コンピュータの中の数字も文字も、最終的にはこの1と0の列。",e:"The convention: high voltage means 1, low voltage means 0. Every number and letter inside a computer is ultimately a string of these."},
  {j:"NOT（否定）: トランジスタ1個の基本形。入力が1なら出力は0、入力が0なら出力は1。信号を反転させる。",e:"NOT: the one-transistor basic form. Input 1 gives output 0; input 0 gives output 1. It inverts the signal."},
  {j:"AND（かつ）: スイッチを直列に2つ並べた形。両方の入力が1のときだけ出力が1。「AかつB」の判断。直列・並列のつなぎ方が、そのまま論理になる。",e:"AND: two switches in series. Output is 1 only when both inputs are 1 — the judgement 'A and B'. Series and parallel wiring literally become logic."},
  {j:"NANDの万能性: ANDの出力をNOTで反転したNANDゲートだけを組み合わせれば、他の全てのゲートが作れる。実際のチップは主にNANDとNORで構成される。「1種類の部品から全部が作れる」ことが大量生産と設計を簡単にした。",e:"NAND's universality: NAND (AND followed by NOT) alone can build every other gate. Real chips are made mostly of NAND and NOR. 'Everything from one part' is what made mass production and design tractable."},
  {j:"真理値表で確かめる: ゲートの仕様は、入力の全組み合わせ（2入力なら4通り）と出力の表で完全に表せる。複雑な回路も、表を追えば必ず検証できる。",e:"Verify with truth tables: a gate is completely described by its outputs for every input combination (four rows for two inputs). Any circuit, however complex, can be checked this way."}],
 signs:[{j:"ANDとORの違いを、直列・並列のスイッチ図で説明できる",e:"You can explain AND vs OR using series and parallel switch diagrams"},{j:"NANDだけでNOTとANDが作れることを図で示せる",e:"You can draw NOT and AND built purely from NAND gates"}],
 fails:[
  {f:{j:"ゲートの出力が不安定になる",e:"A gate's output is unstable"},x:{j:"入力が中途半端な電圧（0でも1でもない）だと起こる。デジタル回路は入力を必ずどちらかに寄せる設計にする。これが「ノイズマージン」という考え方。",e:"It happens when an input floats at an in-between voltage. Digital design forces inputs decisively to one side — the idea of noise margin."}},
  {f:{j:"組み合わせが爆発して追えない",e:"Combinations explode beyond tracking"},x:{j:"部品を「ブロック」としてまとめ、ブロック単位で真理値表を作る。階層化が大規模設計の唯一の方法であり、後のプログラミングの関数と同じ発想。",e:"Group parts into blocks and write truth tables per block. Hierarchy is the only way to design at scale — the same idea as functions in programming."}}],
 safety:null,
 view:{j:"論理を記号で扱う学問は19世紀のブール代数（ジョージ・ブール）に始まる。それが電気回路で実現できると示したのが、クロード・シャノンの1937年の修士論文——「20世紀で最も重要な修士論文」とも呼ばれる。ブールの抽象数学が、80年後に機械の設計図になった。",e:"Symbolic logic began with George Boole's algebra in the 19th century. Claude Shannon's 1937 master's thesis — sometimes called the most important master's thesis of the 20th century — showed it could be realised in electric circuits. Boole's abstract mathematics became, 80 years later, the blueprint of machines."},
 gloss:[["真理値表","入力の組み合わせと出力を並べた表","truth table"],["NAND","ANDの否定。万能ゲート","NAND gate"]],
},
"adder": {
 why:{j:"加算器は「ゲートだけで足し算をする機械」。コンピュータが計算できることの証明であり、引き算・掛け算・割り算も、工夫すれば足し算の応用に帰着する。",e:"The adder is a machine that adds using nothing but gates. It is the proof that computers can compute — and with the right tricks, subtraction, multiplication and division all reduce to addition."},
 needs:{j:"前提: 論理ゲート、2進法。材料: 論理ゲート（半加算器で5個ほど）。知識: 2進数の筆算（1+1=10、繰り上がり）。",e:"Prerequisites: Logic Gates and Binary Numbers. Materials: a handful of logic gates (about five for a half adder). Knowledge: binary column addition (1+1=10, with a carry)."},
 steps:[
  {j:"1桁の足し算を表にする: 入力A・Bに対する出力は「和（S）」と「繰り上がり（C）」の2つ。0+0→S0,C0 / 0+1→S1,C0 / 1+0→S1,C0 / 1+1→S0,C1。",e:"Tabulate one-digit addition: outputs are the sum S and carry C. 0+0 → S0,C0 / 0+1 → S1,C0 / 1+0 → S1,C0 / 1+1 → S0,C1."},
  {j:"表とゲートを対応させる: Sの表は「AとBが違うときだけ1」＝XORゲート。Cの表は「両方1のときだけ1」＝ANDゲート。この2つで半加算器ができる。",e:"Match the table to gates: S is 1 only when A and B differ — an XOR gate. C is 1 only when both are 1 — an AND gate. Together they form a half adder."},
  {j:"全加算器: 下の桁からの繰り上がりも入力に加えた3入力版を作る。半加算器2つとORゲートで構成できる。これを桁の数だけ並べれば、何桁でも足せる（32桁なら32個）。",e:"The full adder: a three-input version that also takes the carry from the digit below, built from two half adders and an OR gate. Chain as many as you have digits — 32 for 32-bit numbers."},
  {j:"引き算も足し算で: マイナスの数を「2の補数」（ビットを反転して1を足した物）で表すと、引き算が足し算に化ける。だからCPUは足し算器だけで四則演算の土台が作れる。",e:"Subtraction becomes addition: represent negatives in two's complement (flip the bits, add 1) and subtraction turns into addition. That is why one adder circuit underpins all arithmetic in a CPU."}],
 signs:[{j:"半加算器の真理値表を、ゲート図と対応させて説明できる",e:"You can map the half adder's truth table onto its gate diagram"},{j:"2の補数で「5−3」を足し算として計算できる",e:"You can compute 5 − 3 as an addition using two's complement"}],
 fails:[
  {f:{j:"桁数が増えると計算が遅くなる理由が分からない",e:"Why long additions slow down"},x:{j:"繰り上がりが下の桁から順に伝わる（リップル）のを待つため。高速化のために繰り上がりを先読みする回路（キャリールックアヘッド）が発明された。",e:"The carry must ripple up digit by digit. Faster adders predict carries in advance — carry-lookahead circuits."}},
  {f:{j:"XORがなぜ「和」になるか腑に落ちない",e:"Why XOR gives the sum bit"},x:{j:"1+1のとき和は0で、溢れた分は繰り上がり（AND側）へ行く。和の桁だけを見れば「違うとき1」＝XORになる。",e:"For 1+1 the sum digit is 0 and the overflow goes to the carry (the AND side). Looking at the sum digit alone: 1 exactly when the inputs differ — that is XOR."}}],
 safety:null,
 view:{j:"計算機械の系譜は、パスカルの歯車式計算機（1642年）からライプニッツ、バベッジの解析機関を経て電子回路に至る。加算器の電子化で決定的だったのは「桁上がりの伝播をいかに速くするか」で、この問題は現代のCPU設計でも形を変えて生き続けている。",e:"The calculating-machine line runs from Pascal's geared calculator (1642) through Leibniz and Babbage's Analytical Engine to electronic circuits. The decisive adder problem — how fast carries propagate — still lives on, in changed form, in modern CPU design."},
 gloss:[["XOR（排他的論理和）","入力が違うときだけ1になるゲート","exclusive OR"],["2の補数","ビット反転＋1で作るマイナスの表現","two's complement"]],
},
"alu": {
 why:{j:"ALUは加算器に「選ぶ」仕組みを足した、CPUの計算部門そのもの。クロックは全体の指揮者。この2つが揃って、機械が「手順どおりに計算し続ける」ようになる。",e:"The ALU is the adder plus a way to choose operations — the CPU's arithmetic department itself. The clock is the conductor. Together they let a machine keep calculating, step after step, in order."},
 needs:{j:"前提: 加算器、論理ゲート。材料: 加算器、各種ゲート、マルチプレクサ（選択回路）。知識: 制御信号で動作を選ぶという考え方。",e:"Prerequisites: Adders and Logic Gates. Materials: an adder, assorted gates, and multiplexers (selector circuits). Knowledge: the idea of choosing behaviour with control signals."},
 steps:[
  {j:"ALUの作り: 加算器、AND回路、OR回路などを並べ、出力のどれを採用するかを制御信号で選ぶ（マルチプレクサ）。制御信号2本で4種類、3本で8種類の演算が選べる。",e:"Building an ALU: place an adder, AND and OR units side by side, and let control signals select which output to use (a multiplexer). Two control lines choose among 4 operations; three lines, among 8."},
  {j:"フラグ: 計算結果の特徴（ゼロになった、繰り上がりが出た、負になった）を小さな信号（フラグ）として残す。後の「もし〜ならば」の判断材料になる。",e:"Flags: record features of each result — zero, carry out, negative — as small signals. These become the evidence for later 'if' decisions."},
  {j:"クロック: 一定間隔で鳴る信号（現代のCPUでは1秒に数十億回＝数GHz）。全ての部品はこの拍子に合わせて一斉に次の状態へ進む。拍子があるから、数億個の部品がずれずに協調できる。",e:"The clock: a signal ticking at a fixed rate (billions per second — gigahertz — in modern CPUs). Every part advances to its next state on the beat. The beat is what lets hundreds of millions of parts stay in step."},
  {j:"速さの壁: クロックを上げすぎると、信号が回路を伝わる前に次の拍が来て誤作動する（と熱も限界を超える）。速さは「1拍の間に信号が届く距離」で決まる。これが微細化（部品を小さく＝距離を短く）が速さに直結する理由。",e:"The speed wall: raise the clock too far and the next tick arrives before signals finish travelling — errors (and heat limits). Speed is set by how far a signal can travel in one tick, which is why shrinking parts (shorter distances) means speed."}],
 signs:[{j:"ALUが「計算部品の寄せ集め＋選択器」だと説明できる",e:"You can describe the ALU as a set of operation units plus a selector"},{j:"クロック周波数と「1秒の計算回数」の関係を説明できる",e:"You can explain how clock frequency relates to operations per second"}],
 fails:[
  {f:{j:"クロックを上げれば無限に速くなると思ってしまう",e:"Assuming clock speed scales forever"},x:{j:"信号の伝播速度（光速の制限）と発熱が壁になる。2000年代半ば以降、周波数は頭打ちになり、代わりにコアを並べる（並列化）方向に進化した。",e:"Signal propagation (bounded by light speed) and heat are the walls. Since the mid-2000s frequency has plateaued; progress moved to parallelism — more cores."}},
  {f:{j:"フラグの役割が曖昧",e:"The role of flags is fuzzy"},x:{j:"フラグは「計算した機械自身が結果を見て次を決める」ための目印。条件分岐（プログラムのif）はフラグを見て動く。",e:"Flags are how the machine 'looks at' its own results to decide what to do next. Program branches (if statements) act on flags."}}],
 safety:null,
 view:{j:"クロックに全てを同期させる方式は、初期のコンピュータから続く基本設計。周波数の競争は2000年代に「電力の壁」にぶつかり、マルチコア時代へ転換した。ALUという言葉は、アラン・チューリングらが育てた計算機械の設計思想（フォン・ノイマン型）が実用化される中で定着した。",e:"Synchronising everything to one clock is a founding design choice of computing. The frequency race hit the 'power wall' in the 2000s and turned into the multicore era. The ALU concept settled as the stored-program design (von Neumann architecture) became practical."},
 gloss:[["マルチプレクサ","制御信号で入力の1つを選ぶ回路","multiplexer"],["フラグ","計算結果の特徴を示す小さな信号","flag"]],
},
"memory": {
 why:{j:"計算だけでは足りない。結果を「覚える」仕組みがあって初めて、手順（プログラム）を蓄えて繰り返し使える。メモリはコンピュータの記憶の正体。",e:"Calculation alone is not enough. Only when results can be remembered can procedures (programs) be stored and reused. Memory is what a computer's 'memory' physically is."},
 needs:{j:"前提: 論理ゲート。材料: ゲート数個（ラッチ用）、コンデンサとトランジスタ（DRAM用）。知識: 信号を循環させると状態が保てるという発想。",e:"Prerequisites: Logic Gates. Materials: a few gates (for a latch); a capacitor and transistor (for DRAM). Knowledge: the idea that a circulating signal can hold a state."},
 steps:[
  {j:"1ビットを覚える（ラッチ）: 2つのNORゲートの出力を互いの入力に戻すと、信号が輪の中で回り続け、電源がある限り「1か0」を保持する。これがフリップフロップ／ラッチで、メモリの最小単位。",e:"Remembering one bit (the latch): feed two NOR gates' outputs back into each other's inputs and the signal circulates in a loop, holding a 1 or 0 as long as power lasts. This flip-flop/latch is memory's smallest unit."},
  {j:"アドレスで選ぶ: メモリセルを格子状に並べ、行と列の番号（アドレス）で1つを選ぶ。アドレスの本数が増えるほど、選べるセルの数は指数関数的に増える（アドレス10本で1024個）。",e:"Selecting by address: arrange cells in a grid and choose one by row and column numbers (its address). Each added address line doubles the cells you can select — 10 lines reach 1,024 cells."},
  {j:"DRAM（安くて大容量）: トランジスタ1個＋コンデンサ1個で1ビット。コンデンサの電荷の有無が1と0。ただし電荷は漏れるので、数十ミリ秒ごとに読み直して書き戻す（リフレッシュ）が必須。電源を切ると消える（揮発性）。",e:"DRAM (cheap and dense): one transistor plus one capacitor per bit; charge present or absent means 1 or 0. But charge leaks, so every few tens of milliseconds each cell must be read and rewritten (refresh). Cut the power and it is gone — volatile memory."},
  {j:"階層の考え方: 速いメモリは高くて小さく、遅いメモリは安くて大きい。CPUの近くに小さい高速メモリ（レジスタ、キャッシュ）を置き、遠くに大きな低速メモリ（RAM、ストレージ）を置く階層構造が、速さと価格を両立させる。",e:"The hierarchy idea: fast memory is small and costly; slow memory is big and cheap. Place small fast memory near the CPU (registers, cache) and large slow memory farther away (RAM, storage) — the hierarchy buys both speed and price."}],
 signs:[{j:"ラッチが「信号の輪」で状態を保つことを図で説明できる",e:"You can draw how a latch's signal loop holds a state"},{j:"RAMが電源を切ると消える理由（DRAMの電荷漏れ）を説明できる",e:"You can explain why RAM forgets when powered off (DRAM charge leakage)"}],
 fails:[
  {f:{j:"メモリとストレージの区別がつかない",e:"Confusing memory with storage"},x:{j:"メモリ（RAM）は作業机＝電源を切ると消える一時置き場。ストレージ（SSD等）は本棚＝電源なしで保持する。速さと保持の役割分担。",e:"RAM is the desk — a temporary workspace that clears when power dies. Storage (SSD etc.) is the bookshelf — it keeps things unpowered. Speed versus permanence."}},
  {f:{j:"容量が増えれば速くなると思ってしまう",e:"Assuming more capacity means more speed"},x:{j:"容量と速さは別の性質。速さはアクセス時間（待ち時間）と転送速度で決まる。階層構造の設計が効くのはこのため。",e:"Capacity and speed are different properties. Speed is set by access time and transfer rate — which is why the hierarchy design matters."}}],
 safety:null,
 view:{j:"初期のコンピュータのメモリは水銀遅延線や真空管で、1950年代の磁気コアメモリが実用化の転機になった。DRAMは1966年にIBMのデナードが発明し、1トランジスタ＋1コンデンサという単純さが大容量化を可能にした。メモリの価格低下が、パソコンの普及を直接後押しした。",e:"Early computer memory used mercury delay lines and vacuum tubes; magnetic core memory in the 1950s was the practical turning point. Dennard at IBM invented DRAM in 1966 — one transistor plus one capacitor per bit — and its simplicity enabled huge capacities. Falling memory prices directly powered the personal computer's spread."},
 gloss:[["フリップフロップ","1ビットを保持する基本回路","flip-flop"],["揮発性","電源を切ると内容が消える性質","volatility"],["リフレッシュ","電荷を保つために定期的に書き直すこと","refresh"]],
},
"cpu": {
 why:{j:"CPUは、メモリに書かれた命令を1つずつ読み、実行し続ける機械。ALU・メモリ・制御が組み合わさって初めて「プログラムで動く機械」が完成する。",e:"The CPU is the machine that reads instructions from memory one by one and executes them, endlessly. ALU, memory and control combined are what finally make a machine that runs on programs."},
 needs:{j:"前提: ALU、メモリ。材料: ALU、レジスタ群、制御回路、クロック。知識: 命令もデータも同じ1と0の列だという発想（プログラム内蔵方式）。",e:"Prerequisites: ALU and Memory Circuits. Materials: an ALU, registers, control circuitry and a clock. Knowledge: the stored-program idea — instructions and data are the same strings of 1s and 0s."},
 steps:[
  {j:"命令の実行サイクル（フェッチ→デコード→実行）: (1)プログラムカウンタが指す場所から命令を読み出す (2)命令の意味を解読し、必要な部品に指示を出す (3)実行する（計算、メモリ読み書き、ジャンプ）(4)カウンタを次へ進める。この繰り返しが毎秒数十億回行われる。",e:"The instruction cycle (fetch → decode → execute): (1) read the instruction where the program counter points; (2) decode its meaning and signal the needed units; (3) execute — calculate, read/write memory, or jump; (4) advance the counter. This loop runs billions of times per second."},
  {j:"命令の形: 命令は「何をするか（命令コード）＋対象（レジスタ番号やアドレス）」のビット列。例: 「レジスタ1と2を足してレジスタ3へ」という命令が、決まった桁の0と1で書かれる。",e:"Instruction format: a bit string of 'what to do' (opcode) plus 'on what' (register numbers or an address). 'Add register 1 and 2 into register 3' is written as a fixed pattern of 0s and 1s."},
  {j:"条件分岐の威力: ALUのフラグを見て、「ゼロなら別の場所へ飛ぶ」という命令が実行できると、繰り返し（ループ）と判断（if）が可能になる。ここで機械は単なる計算機から「手順をこなす機械」になる。チューリングが示した万能計算の条件が揃う地点。",e:"The power of branching: an instruction that checks the ALU's flags and jumps elsewhere if zero gives loops and decisions. Here the machine stops being a mere calculator and becomes a procedure-follower — the point where Turing's conditions for universal computation are met."},
  {j:"組み立て（概念）: レジスタ（作業台）、ALU（計算）、制御装置（指揮）、バス（運搬路）を配線し、メモリを繋ぐ。手作りCPUキットでは、数百〜数千個のトランジスタ（またはIC）で実際にこの全体が組める。",e:"Assembly (conceptually): wire together registers (workbench), ALU (arithmetic), control unit (conductor) and buses (transport paths), then attach memory. Hobby CPU kits really do build this whole machine from hundreds to thousands of transistors or ICs."}],
 signs:[{j:"「フェッチ→デコード→実行」の3段階を、具体的な命令1つで追える",e:"You can trace one concrete instruction through fetch → decode → execute"},{j:"プログラムとデータが同じメモリに入る利点と危険（ウイルスも同じ原理）を説明できる",e:"You can explain the benefit and the risk (viruses use the same principle) of programs and data sharing memory"}],
 fails:[
  {f:{j:"CPUが「命令を理解している」と思ってしまう",e:"Imagining the CPU understands instructions"},x:{j:"CPUは解読表に従って信号を出すだけで、意味は理解していない。意味は設計者とプログラマが与えたもの。",e:"The CPU only emits signals according to a decode table; it understands nothing. Meaning is supplied by designers and programmers."}},
  {f:{j:"クロックを上げれば全体が速くなると思ってしまう",e:"Assuming a faster clock speeds everything"},x:{j:"メモリの待ち時間（キャッシュミス）が全体を律速することが多い。速さは最も遅い部分で決まる。",e:"Memory wait time (cache misses) often limits the whole system. Speed is set by the slowest part of the chain."}}],
 safety:null,
 view:{j:"プログラム内蔵方式は1945年のフォン・ノイマンの報告書（EDVAC）で広く知られるようになった。最初の商用CPUは真空管と配線の塊だったが、1971年のIntel 4004（トランジスタ約2300個）が1チップ化し、現代では1チップに数百億個が入る。「命令を読み続ける」という骨格は80年間変わっていない。",e:"The stored-program concept spread through von Neumann's 1945 EDVAC report. The first commercial CPUs were racks of tubes and wiring; Intel's 4004 (1971, ~2,300 transistors) put one on a chip, and today a chip holds tens of billions. The skeleton — keep reading instructions — is unchanged in 80 years."},
 gloss:[["プログラムカウンタ","次に実行する命令の場所を指すレジスタ","program counter"],["プログラム内蔵方式","命令もデータとしてメモリに置く方式","stored-program concept"]],
},
"program": {
 why:{j:"プログラムは「機械への手順書」。人間が分かる言葉で書き、機械語に翻訳（コンパイル）して実行する。この翻訳の仕組みが、複雑なソフトウェアを人間が作れる理由。",e:"A program is a procedure written for a machine. Humans write it in human-friendly language and translate it (compile it) into machine code. This translation layer is why humans can build complex software at all."},
 needs:{j:"前提: OS、CPU。材料: テキストを書く道具、コンパイラやインタプリタ。知識: 言語には文法（構文）があること。",e:"Prerequisites: Operating Systems and CPUs. Materials: a text editor and a compiler or interpreter. Knowledge: that languages have grammar (syntax)."},
 steps:[
  {j:"機械語の不便さ: CPUが読むのは0と1だけ。人間が直接書くと、桁が膨大で間違いやすく、1文字のミスで全体が壊れる。",e:"Machine code's problem: the CPU reads only 0s and 1s. Written directly by humans it is vast, error-prone, and one wrong digit breaks everything."},
  {j:"アセンブリ言語: 命令に短い名前（ADD、MOVなど）を付けた物。機械語と1対1で対応し、アセンブラが翻訳する。人間には少し楽になる。",e:"Assembly language: short names (ADD, MOV) for instructions, in one-to-one correspondence with machine code, translated by an assembler. Slightly kinder to humans."},
  {j:"高級言語とコンパイラ: 「x = a + b」のような人間の書き方を、コンパイラが機械語の列に翻訳する。翻訳は自動なので、人は「何を解くか」に集中できる。翻訳時に文法ミスを検出してくれるのも大きい。",e:"High-level languages and compilers: a compiler translates human-style writing like 'x = a + b' into machine code automatically, so people can concentrate on what to solve. Catching grammar errors at translation time is a huge part of its value."},
  {j:"プログラムの部品: 順次（上から実行）、分岐（if）、繰り返し（loop）、関数（部品化）の4つで、あらゆる手順が書ける。論理ゲートの階層化と同じく、「小さな正しい部品を組み合わせる」が大規模化の鍵。",e:"Program building blocks: sequence (run top to bottom), branching (if), loops, and functions (packaged parts). With these four, any procedure can be written. As with gates, combining small correct parts is the key to scale."}],
 signs:[{j:"「コンパイラは翻訳者」という比喩で、高級言語と機械語の関係を説明できる",e:"You can explain high-level language vs machine code with the translator analogy"},{j:"身近な手順（お茶を淹れる等）を、順次・分岐・繰り返しで書き直せる",e:"You can rewrite an everyday procedure (making tea) using sequence, if and loop"}],
 fails:[
  {f:{j:"「コンピュータは曖昧な指示でも察してくれる」と思ってしまう",e:"Expecting the computer to guess vague intent"},x:{j:"プログラムは書かれた通りにしか動かない。バグの多くは「人間の意図と書いた内容のずれ」。正確に書く訓練そのものがプログラミング教育の核心。",e:"Programs do exactly what is written, nothing more. Most bugs are gaps between intent and text — learning to write precisely is the core of programming education."}},
  {f:{j:"翻訳（コンパイル）と実行時解釈（インタプリタ）の違いが曖昧",e:"Compile vs interpret is fuzzy"},x:{j:"コンパイルは本の翻訳（先に全部訳す）、インタプリタは同時通訳（読みながら訳して実行）。速さと柔軟さのトレードオフがある。",e:"Compiling is translating a whole book in advance; interpreting is simultaneous interpretation — translate while executing. It is a trade-off of speed against flexibility."}}],
 safety:null,
 view:{j:"最初のコンパイラは1950年代、グレース・ホッパーらが作った。「人間が機械に合わせるのではなく、機械が人間に合わせるべきだ」という思想の転換だった。FORTRAN（1957年）やCOBOLが広がり、プログラミングは専門職から多くの人の道具へ広がった。ホッパーは「バグ」の逸話でも知られる。",e:"The first compilers were built in the 1950s, Grace Hopper among the pioneers — a philosophical turn: machines should adapt to humans, not the reverse. FORTRAN (1957) and COBOL spread programming from a priesthood to a general tool. Hopper is also famous for the 'bug' anecdote."},
 gloss:[["コンパイラ","プログラムを機械語に翻訳するプログラム","compiler"],["構文（シンタックス）","言語の文法規則","syntax"]],
},
"computer": {
 why:{j:"パソコンは、この部屋の全部の鎖の合流点: 砂→単結晶→ウェハ→トランジスタ→ゲート→加算器→ALU→メモリ→CPU→OS→プログラム。1つずつ辿ってきた前提が、机の上の箱で全部つながる。",e:"The personal computer is where this room's whole chain converges: sand → crystal → wafer → transistor → gates → adder → ALU → memory → CPU → OS → programs. Every prerequisite you traced meets in the box on the desk."},
 needs:{j:"前提: 入出力、プログラム（と、その下の全チェーン）。部品: CPU、マザーボード、メモリ（RAM）、ストレージ、電源、入出力装置。知識: 部品は規格（ソケットやバス）でつながること。",e:"Prerequisites: Input & Output, Programs — and the whole chain beneath them. Parts: CPU, motherboard, RAM, storage, power supply, input/output devices. Knowledge: parts connect through standards (sockets and buses)."},
 steps:[
  {j:"部品の役割を鎖で確認する: 電源が電気を供給し、CPUがメモリから命令を読み、ストレージからプログラムとデータを読み込む。キーボードと画面（入出力）が人間との窓口。どれが欠けても「パソコン」にはならない。",e:"Check each part's role in the chain: the power supply feeds electricity; the CPU reads instructions from memory; storage supplies programs and data; keyboard and screen are the windows to the human. Remove any one and it is no longer a computer."},
  {j:"起動の流れ（ブート）: 電源を入れると、まず小さな固定プログラム（ファームウェア）が部品を点検し、ストレージからOSをメモリに読み込み、OSが画面と操作の準備を整える。「小さなプログラムが大きなプログラムを呼ぶ」階段構造。",e:"Booting: at power-on, a small fixed program (firmware) checks the hardware, loads the OS from storage into memory, and the OS prepares the screen and controls. A staircase: small programs summon bigger ones."},
  {j:"組み立ての実際（現代の自作）: CPUをソケットに載せ（ピンの向きを合わせる）、メモリをスロットに挿し、ストレージと電源をケーブルでつなぐ。規格が統一されているから、メーカーが違っても組み合わせられる。静電気が部品を壊すので、金属に触れて放電してから作業する。",e:"Assembly in practice (modern DIY): seat the CPU in its socket (mind the pin orientation), click RAM into its slots, connect storage and power by cable. Unified standards let parts from different makers combine. Touch metal first to discharge static — a static spark can kill components."},
  {j:"故障の切り分け: 起動しない場合は「電源→画面→メモリ→ストレージ」の順に、前提の鎖を下から確かめる。文明のツリーと同じく、問題は前提のどこかで起きている。",e:"Troubleshooting: if it will not start, check the prerequisite chain from the bottom — power → display → memory → storage. As with the civilization tree, the failure is always at some prerequisite."}],
 signs:[{j:"机のパソコンを指して、前提チェーンの各カードと対応づけられる",e:"You can point at a real PC and map its parts to the chain of cards"},{j:"「起動」の流れを、ファームウェア→OSの順で説明できる",e:"You can explain booting as firmware → OS, in order"}],
 fails:[
  {f:{j:"電源は入るが画面が出ない",e:"Power on, but no picture"},x:{j:"メモリの挿し込み不足や画面ケーブルの未接続が多い。鎖の下から順に（電源のランプ→ケーブル→メモリの挿し直し）確かめる。",e:"Usually unseated RAM or a loose display cable. Work up the chain: power light → cables → reseat the memory."}},
  {f:{j:"部品が物理的に入らない",e:"A part physically will not fit"},x:{j:"規格（世代）の違い。無理に押し込まず、ソケットと部品の規格名を照合する。規格の存在自体が、文明の「測定と標準」のカードの帰結。",e:"A standards (generation) mismatch. Never force it — match the socket and part standard names. Standards themselves are the legacy of the Measurement card."}}],
 safety:{j:"内部を触るときは電源ケーブルを抜き、静電気に注意する。電源ユニットの内部は開けない（電源を切ってもコンデンサに電気が残る）。水気のある手で扱わない。",e:"Unplug before touching internals and mind static. Never open the power supply unit — its capacitors hold charge after shutdown. No wet hands."},
 view:{j:"パソコンの成立には「個人が所有できる価格」と「標準化」が要った。Altair 8800（1975年）やApple II（1977年）、IBM PC（1981年、公開規格）の流れで、コンピュータは研究室から家庭へ移った。部品が規格で交換できる文化は、オープンな標準が市場を作るという、現代産業の基本パターンを示した。",e:"The PC needed two things: a price individuals could pay, and standardisation. Altair 8800 (1975), Apple II (1977) and the IBM PC (1981, published standards) moved computers from laboratories to homes. The culture of interchangeable standard parts became modern industry's basic pattern: open standards create markets."},
 gloss:[["ファームウェア","部品に内蔵された固定の小さなプログラム","firmware"],["ブート（起動）","電源投入からOSが使えるようになるまでの流れ","booting"]],
},
});
