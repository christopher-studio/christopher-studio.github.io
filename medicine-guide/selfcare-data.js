/*
 * selfcare-data.js — MEDICINE 対策レイヤー (self-care measures layer).
 * Added 2026-12-27 (owner-approved). One entry per symptom id; each
 * measure carries an evidence level and the source it was checked
 * against:
 *   lvl 1 = established (guideline-recommended / consistent evidence)
 *   lvl 2 = weak / limited (small studies, low certainty)
 *   lvl 3 = not established (widely believed, no adequate evidence;
 *           the text says so explicitly)
 * Sources are primary / official (NHS, Mayo Clinic, CDC, Cochrane,
 * specialty guidelines). Wording never claims more than the level.
 * verified: 2026-12-27. Companion meta in window.__SELFCARE_META__.
 * Illustrations (2026-12-27, owner-approved): procedural measures
 * carry an "art" key naming a shared technique illustration in
 * selfcare-art/<key>.webp (drawn for this guide, checked against the
 * cited source procedure). Knowledge-only measures and measures whose
 * procedure cannot be shown accurately in one still image have no art.
 * This layer raises the MEDICINE data version to 1.2.0; the app
 * bundle adopts it at its next data assembly (bundle/data-version.json).
 */
window.__SELFCARE_META__ = {
 "dataVersion": "1.2.0",
 "generatedAt": "2026-12-27",
 "verified": "2026-12-27",
 "levels": {
  "1": "established",
  "2": "weak / limited",
  "3": "not established"
 },
 "symptomCount": 109,
 "measureCount": 341,
 "levelCounts": {
  "1": 252,
  "2": 66,
  "3": 23
 },
 "noneSymptoms": [],
 "artCount": 94,
 "artTechniques": 55
};
window.__SELFCARE__ = {
 "musclepain": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Muscle pain",
   "text": {
    "ja": "痛む筋肉を休ませ、腫れがあれば布で包んだ保冷剤を当ててください。",
    "en": "Rest the sore muscle and apply an ice pack wrapped in cloth if there is swelling.",
    "ko": "아픈 근육을 쉬게 하고 붓기가 있으면 천으로 감싼 얼음팩을 대세요.",
    "es": "Descansa el músculo dolorido y aplica una compresa fría envuelta en un paño si hay hinchazón.",
    "fr": "Reposez le muscle douloureux et appliquez une poche de glace enveloppée dans un linge en cas de gonflement.",
    "zh": "让疼痛的肌肉休息，如有肿胀，可隔着布敷冰袋。",
    "zht": "讓疼痛的肌肉休息，如有腫脹，可隔著布敷冰袋。",
    "pt": "Descanse o músculo dolorido e aplique gelo envolto em pano se houver inchaço.",
    "de": "Ruhen Sie den schmerzenden Muskel und legen Sie bei Schwellung einen in ein Tuch gewickelten Eisbeutel auf.",
    "it": "Fai riposare il muscolo dolorante e applica ghiaccio avvolto in un panno se c'è gonfiore."
   },
   "art": "ice-pack"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Muscle pain",
   "text": {
    "ja": "腫れには弾性包帯で軽く圧迫し、患部を心臓より高く上げてください。",
    "en": "Use an elastic bandage for gentle compression and raise the area above heart level for swelling.",
    "ko": "붓기에는 탄력 붕대로 가볍게 압박하고 부위를 심장보다 높게 올리세요.",
    "es": "Usa una venda elástica para una compresión suave y eleva la zona por encima del corazón si hay hinchazón.",
    "fr": "Utilisez un bandage élastique pour une compression douce et surélevez la zone au-dessus du cœur en cas de gonflement.",
    "zh": "肿胀时可用弹性绷带轻压，并将患处抬高至心脏水平以上。",
    "zht": "腫脹時可用彈性繃帶輕壓，並將患處抬高至心臟水平以上。",
    "pt": "Use uma faixa elástica para compressão leve e eleve a área acima do coração se houver inchaço.",
    "de": "Verwenden Sie bei Schwellung eine elastische Binde zur leichten Kompression und lagern Sie die Stelle über Herzhöhe.",
    "it": "Usa una benda elastica per una leggera compressione e solleva la zona sopra il livello del cuore se c'è gonfiore."
   },
   "art": "bandage-wrap"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Muscle pain",
   "text": {
    "ja": "安静の後は、痛みが許す範囲で軽い使用やストレッチから再開してください。",
    "en": "After resting, resume gentle use and stretching as pain allows.",
    "ko": "휴식 후에는 통증이 허용하는 범위에서 가벼운 사용과 스트레칭을 재개하세요.",
    "es": "Tras el reposo, reanuda el uso suave y los estiramientos según lo permita el dolor.",
    "fr": "Après le repos, reprenez une utilisation douce et des étirements selon la douleur.",
    "zh": "休息后，在疼痛允许的范围内恢复轻度使用和拉伸。",
    "zht": "休息後，在疼痛允許的範圍內恢復輕度使用和伸展。",
    "pt": "Após o repouso, retome o uso leve e alongamentos conforme a dor permitir.",
    "de": "Nehmen Sie nach der Ruhe sanfte Bewegung und Dehnung wieder auf, soweit der Schmerz es zulässt.",
    "it": "Dopo il riposo, riprendi uso leggero e stretching per quanto il dolore consente."
   },
   "art": "gentle-stretch"
  },
  {
   "lvl": 2,
   "src": "Mayo Clinic — Muscle pain",
   "text": {
    "ja": "こわばりには温かいタオルや入浴が楽に感じることがあります。",
    "en": "A warm towel or bath may feel soothing for stiff, tense muscles.",
    "ko": "뻣뻣함에는 따뜻한 수건이나 목욕이 편안하게 느껴질 수 있습니다.",
    "es": "Una toalla caliente o un baño tibio puede aliviar la rigidez muscular.",
    "fr": "Une serviette chaude ou un bain tiède peut apaiser les muscles raides et tendus.",
    "zh": "温毛巾或温水浴可能有助于缓解僵硬紧绷的肌肉。",
    "zht": "溫毛巾或溫水浴可能有助於緩解僵硬緊繃的肌肉。",
    "pt": "Uma toalha quente ou banho morno pode aliviar músculos rígidos e tensos.",
    "de": "Ein warmes Handtuch oder Bad kann bei steifen, verspannten Muskeln wohltuend sein.",
    "it": "Un asciugamano caldo o un bagno tiepido può dare sollievo a muscoli rigidi e tesi."
   },
   "art": "warm-towel-body"
  }
 ],
 "headache": [
  {
   "lvl": 1,
   "src": "NHS — Headaches",
   "text": {
    "ja": "水分を十分に取り、脱水を避けてください。",
    "en": "Drink plenty of water to avoid dehydration.",
    "ko": "탈수를 피하기 위해 물을 충분히 마시세요.",
    "es": "Bebe mucha agua para evitar la deshidratación.",
    "fr": "Buvez beaucoup d'eau pour éviter la déshydratation.",
    "zh": "多喝水，避免脱水。",
    "zht": "多喝水，避免脫水。",
    "pt": "Beba bastante água para evitar desidratação.",
    "de": "Trinken Sie viel Wasser, um Dehydrierung zu vermeiden.",
    "it": "Bevi molta acqua per evitare la disidratazione."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Headaches",
   "text": {
    "ja": "休養し、リラックスを心がけてください。ストレスは頭痛を悪化させることがあります。",
    "en": "Rest and try to relax, as stress can make headaches worse.",
    "ko": "쉬고 긴장을 풀도록 하세요. 스트레스는 두통을 악화시킬 수 있습니다.",
    "es": "Descansa e intenta relajarte, ya que el estrés puede empeorar el dolor de cabeza.",
    "fr": "Reposez-vous et essayez de vous détendre, car le stress peut aggraver les maux de tête.",
    "zh": "休息并尽量放松，因为压力可能加重头痛。",
    "zht": "休息並盡量放鬆，因為壓力可能加重頭痛。",
    "pt": "Descanse e tente relaxar, pois o estresse pode piorar a dor de cabeça.",
    "de": "Ruhen Sie sich aus und entspannen Sie sich, da Stress Kopfschmerzen verschlimmern kann.",
    "it": "Riposa e cerca di rilassarti, perché lo stress può peggiorare il mal di testa."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Headaches",
   "text": {
    "ja": "食事を抜かず、アルコールは避けてください。",
    "en": "Do not skip meals and avoid alcohol.",
    "ko": "식사를 거르지 말고 술은 피하세요.",
    "es": "No te saltes comidas y evita el alcohol.",
    "fr": "Ne sautez pas de repas et évitez l'alcool.",
    "zh": "不要不吃饭，并避免饮酒。",
    "zht": "不要跳過用餐，並避免飲酒。",
    "pt": "Não pule refeições e evite álcool.",
    "de": "Lassen Sie keine Mahlzeiten aus und vermeiden Sie Alkohol.",
    "it": "Non saltare i pasti ed evita l'alcol."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Headaches",
   "text": {
    "ja": "画面を長時間見続けるなど、目を酷使しないでください。",
    "en": "Avoid straining your eyes for a long time, for example by looking at a screen.",
    "ko": "화면을 오래 보는 등 눈을 무리하게 사용하지 마세요.",
    "es": "Evita forzar la vista durante mucho tiempo, por ejemplo mirando una pantalla.",
    "fr": "Évitez de fatiguer vos yeux longtemps, par exemple devant un écran.",
    "zh": "避免长时间用眼过度，例如长时间看屏幕。",
    "zht": "避免長時間用眼過度，例如長時間看螢幕。",
    "pt": "Evite forçar os olhos por muito tempo, por exemplo olhando para uma tela.",
    "de": "Überanstrengen Sie Ihre Augen nicht lange, etwa durch Bildschirmarbeit.",
    "it": "Evita di affaticare gli occhi a lungo, ad esempio davanti a uno schermo."
   }
  }
 ],
 "migraine": [
  {
   "lvl": 1,
   "src": "NHS — Migraine",
   "text": {
    "ja": "発作中は暗く静かな部屋で横になるか眠ってみてください。",
    "en": "During an attack, try sleeping or lying down in a darkened room.",
    "ko": "발작 중에는 어두운 방에 눕거나 자 보세요.",
    "es": "Durante un ataque, intenta dormir o tumbarte en una habitación oscura.",
    "fr": "Pendant une crise, essayez de dormir ou de vous allonger dans une pièce sombre.",
    "zh": "发作时，试着在昏暗的房间里躺下或睡觉。",
    "zht": "發作時，試著在昏暗的房間裡躺下或睡覺。",
    "pt": "Durante uma crise, tente dormir ou deitar em um quarto escuro.",
    "de": "Versuchen Sie während eines Anfalls, in einem abgedunkelten Raum zu schlafen oder zu liegen.",
    "it": "Durante un attacco, prova a dormire o sdraiarti in una stanza buia."
   },
   "art": "dark-rest"
  },
  {
   "lvl": 1,
   "src": "NHS — Migraine",
   "text": {
    "ja": "水分を十分に取り、カフェインとアルコールは控えめにしてください。",
    "en": "Stay well hydrated and limit caffeine and alcohol.",
    "ko": "수분을 충분히 섭취하고 카페인과 술은 줄이세요.",
    "es": "Mantente bien hidratado y limita la cafeína y el alcohol.",
    "fr": "Restez bien hydraté et limitez la caféine et l'alcool.",
    "zh": "保持充足水分，并限制咖啡因和酒精。",
    "zht": "保持充足水分，並限制咖啡因和酒精。",
    "pt": "Mantenha-se bem hidratado e limite cafeína e álcool.",
    "de": "Trinken Sie ausreichend und begrenzen Sie Koffein und Alkohol.",
    "it": "Mantieniti ben idratato e limita caffeina e alcol."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Migraine",
   "text": {
    "ja": "食事と睡眠を規則正しくし、定期的に運動してください。",
    "en": "Eat meals at regular times, get plenty of sleep and exercise regularly.",
    "ko": "식사와 수면을 규칙적으로 하고 정기적으로 운동하세요.",
    "es": "Come a horas regulares, duerme lo suficiente y haz ejercicio con regularidad.",
    "fr": "Mangez à heures régulières, dormez suffisamment et faites de l'exercice régulièrement.",
    "zh": "规律进餐、保证充足睡眠并定期运动。",
    "zht": "規律進餐、保證充足睡眠並定期運動。",
    "pt": "Coma em horários regulares, durma bastante e exercite-se regularmente.",
    "de": "Essen Sie regelmäßig, schlafen Sie ausreichend und bewegen Sie sich regelmäßig.",
    "it": "Mangia a orari regolari, dormi a sufficienza e fai esercizio regolarmente."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Migraine",
   "text": {
    "ja": "自分で分かっている誘因は避け、ストレス管理を心がけてください。",
    "en": "Avoid things you know trigger your attacks and try to manage stress.",
    "ko": "자신에게 발작을 유발하는 것을 피하고 스트레스 관리를 하세요.",
    "es": "Evita lo que sabes que desencadena tus ataques e intenta gestionar el estrés.",
    "fr": "Évitez ce qui déclenche vos crises et essayez de gérer le stress.",
    "zh": "避开已知会诱发发作的因素，并努力管理压力。",
    "zht": "避開已知會誘發發作的因素，並努力管理壓力。",
    "pt": "Evite o que você sabe que desencadeia suas crises e tente gerenciar o estresse.",
    "de": "Vermeiden Sie bekannte Auslöser und versuchen Sie, Stress zu bewältigen.",
    "it": "Evita ciò che sai scatenare gli attacchi e cerca di gestire lo stress."
   }
  }
 ],
 "jointpain": [
  {
   "lvl": 1,
   "src": "NHS — Osteoarthritis",
   "text": {
    "ja": "筋力を強める運動と全身の体力を高める運動を定期的に続けてください。",
    "en": "Exercise regularly, combining muscle-strengthening and general fitness exercise.",
    "ko": "근육 강화 운동과 전신 체력 운동을 정기적으로 하세요.",
    "es": "Haz ejercicio con regularidad, combinando fortalecimiento muscular y ejercicio general.",
    "fr": "Faites régulièrement de l'exercice, en combinant renforcement musculaire et activité physique générale.",
    "zh": "定期运动，结合肌肉强化和全身健身锻炼。",
    "zht": "定期運動，結合肌肉強化和全身健身鍛鍊。",
    "pt": "Exercite-se regularmente, combinando fortalecimento muscular e atividade física geral.",
    "de": "Bewegen Sie sich regelmäßig und kombinieren Sie Muskelkräftigung mit allgemeiner Fitness.",
    "it": "Fai esercizio regolarmente, combinando rafforzamento muscolare e attività fisica generale."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Osteoarthritis",
   "text": {
    "ja": "過体重の場合は、活動量を増やし食事を見直して減量を試みてください。",
    "en": "If you are overweight, try to lose weight through more activity and a healthier diet.",
    "ko": "과체중이라면 활동량을 늘리고 식단을 개선해 체중 감량을 시도하세요.",
    "es": "Si tienes sobrepeso, intenta perder peso con más actividad y una dieta más saludable.",
    "fr": "Si vous êtes en surpoids, essayez de perdre du poids par plus d'activité et une alimentation plus saine.",
    "zh": "如超重，可通过增加活动和更健康的饮食尝试减重。",
    "zht": "如超重，可透過增加活動和更健康的飲食嘗試減重。",
    "pt": "Se estiver acima do peso, tente emagrecer com mais atividade e dieta mais saudável.",
    "de": "Versuchen Sie bei Übergewicht, durch mehr Bewegung und gesündere Ernährung abzunehmen.",
    "it": "Se sei in sovrappeso, cerca di perdere peso con più attività e una dieta più sana."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Osteoarthritis",
   "text": {
    "ja": "痛む関節に布で包んだ温湿布や冷湿布を当てると楽になることがあります。",
    "en": "Hot or cold packs wrapped in cloth on the joint may relieve pain in some people.",
    "ko": "아픈 관절에 천으로 감싼 온찜질이나 냉찜질을 하면 통증이 완화될 수 있습니다.",
    "es": "Las compresas calientes o frías envueltas en un paño sobre la articulación pueden aliviar el dolor en algunas personas.",
    "fr": "Des compresses chaudes ou froides enveloppées dans un linge sur l'articulation peuvent soulager la douleur chez certaines personnes.",
    "zh": "在关节上隔布敷热敷或冷敷，可能对有些人缓解疼痛。",
    "zht": "在關節上隔布敷熱敷或冷敷，可能對有些人緩解疼痛。",
    "pt": "Compressas quentes ou frias envoltas em pano na articulação podem aliviar a dor em algumas pessoas.",
    "de": "Warme oder kalte, in ein Tuch gewickelte Packungen auf dem Gelenk können bei manchen die Schmerzen lindern.",
    "it": "Impacchi caldi o freddi avvolti in un panno sull'articolazione possono alleviare il dolore in alcune persone."
   },
   "art": "wrapped-pack"
  },
  {
   "lvl": 1,
   "src": "NHS — Osteoarthritis care",
   "text": {
    "ja": "作業は無理のない範囲で分け、痛みが強くなる前に休んでください。",
    "en": "Pace activities into manageable chunks and rest before pain worsens.",
    "ko": "활동을 무리 없는 단위로 나누고 통증이 심해지기 전에 쉬세요.",
    "es": "Divide las actividades en partes manejables y descansa antes de que el dolor empeore.",
    "fr": "Fractionnez les activités en parties gérables et reposez-vous avant que la douleur ne s'aggrave.",
    "zh": "将活动分成可承受的小段，在疼痛加重前休息。",
    "zht": "將活動分成可承受的小段，在疼痛加重前休息。",
    "pt": "Divida as atividades em partes manejáveis e descanse antes que a dor piore.",
    "de": "Teilen Sie Aktivitäten in machbare Abschnitte und ruhen Sie, bevor der Schmerz zunimmt.",
    "it": "Dividi le attività in parti gestibili e riposa prima che il dolore peggiori."
   }
  }
 ],
 "sprain": [
  {
   "lvl": 1,
   "src": "NHS — Sprains and strains",
   "text": {
    "ja": "最初の数日は患部を休ませ、体重をかけないようにしてください。",
    "en": "For the first couple of days, rest the injury and avoid putting weight on it.",
    "ko": "처음 며칠은 부위를 쉬게 하고 체중을 싣지 마세요.",
    "es": "Durante los primeros días, descansa la lesión y evita apoyarte en ella.",
    "fr": "Pendant les premiers jours, reposez la blessure et évitez de vous appuyer dessus.",
    "zh": "最初几天让患处休息，避免负重。",
    "zht": "最初幾天讓患處休息，避免負重。",
    "pt": "Nos primeiros dias, descanse a lesão e evite apoiar peso nela.",
    "de": "Ruhen Sie die Verletzung in den ersten Tagen und belasten Sie sie nicht.",
    "it": "Per i primi giorni, fai riposare la lesione ed evita di caricarvi peso."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Sprains and strains",
   "text": {
    "ja": "布で包んだ保冷剤を1回最大20分、当ててください。",
    "en": "Apply an ice pack wrapped in a tea towel for up to 20 minutes at a time.",
    "ko": "천으로 감싼 얼음팩을 한 번에 최대 20분 대세요.",
    "es": "Aplica una bolsa de hielo envuelta en un paño hasta 20 minutos por vez.",
    "fr": "Appliquez une poche de glace enveloppée dans un linge, jusqu'à 20 minutes à la fois.",
    "zh": "隔着布敷冰袋，每次最多20分钟。",
    "zht": "隔著布敷冰袋，每次最多20分鐘。",
    "pt": "Aplique gelo envolto em pano por até 20 minutos por vez.",
    "de": "Legen Sie einen in ein Tuch gewickelten Eisbeutel jeweils bis zu 20 Minuten auf.",
    "it": "Applica ghiaccio avvolto in un panno per fino a 20 minuti alla volta."
   },
   "art": "ice-pack"
  },
  {
   "lvl": 1,
   "src": "NHS — Sprains and strains",
   "text": {
    "ja": "包帯で支え、枕の上にできるだけ高く上げてください。",
    "en": "Support it with a bandage and keep it raised on a pillow as much as possible.",
    "ko": "붕대로 지지하고 베개 위에 가능한 한 높게 올리세요.",
    "es": "Apóyala con una venda y mantenla elevada sobre una almohada lo más posible.",
    "fr": "Soutenez-la avec un bandage et gardez-la surélevée sur un oreiller autant que possible.",
    "zh": "用绷带支撑，并尽量垫在枕头上抬高。",
    "zht": "用繃帶支撐，並盡量墊在枕頭上抬高。",
    "pt": "Apoie com uma faixa e mantenha elevada sobre um travesseiro o máximo possível.",
    "de": "Stützen Sie sie mit einer Binde und lagern Sie sie möglichst auf einem Kissen hoch.",
    "it": "Sostienila con una benda e tienila sollevata su un cuscino il più possibile."
   },
   "art": "elevate-limb"
  },
  {
   "lvl": 1,
   "src": "NHS — Sprains and strains",
   "text": {
    "ja": "最初の数日は熱・アルコール・マッサージを避け、痛みが止めなければ軽く動かし続けてください。",
    "en": "Avoid heat, alcohol and massage for the first couple of days, and keep moving gently once pain allows.",
    "ko": "처음 며칠은 열·술·마사지를 피하고, 통증이 허용하면 가볍게 계속 움직이세요.",
    "es": "Evita el calor, el alcohol y los masajes los primeros días, y sigue moviéndote suavemente cuando el dolor lo permita.",
    "fr": "Évitez la chaleur, l'alcool et les massages les premiers jours, et bougez doucement dès que la douleur le permet.",
    "zh": "最初几天避免热敷、饮酒和按摩，疼痛允许时保持轻度活动。",
    "zht": "最初幾天避免熱敷、飲酒和按摩，疼痛允許時保持輕度活動。",
    "pt": "Evite calor, álcool e massagem nos primeiros dias e mova-se suavemente quando a dor permitir.",
    "de": "Vermeiden Sie in den ersten Tagen Wärme, Alkohol und Massage und bewegen Sie sich sanft, sobald der Schmerz es zulässt.",
    "it": "Evita calore, alcol e massaggi nei primi giorni e muoviti dolcemente appena il dolore lo consente."
   }
  }
 ],
 "tendonitis": [
  {
   "lvl": 1,
   "src": "NHS — Tendonitis",
   "text": {
    "ja": "最初の2〜3日は腱を動かさず休ませてください。",
    "en": "For the first 2 to 3 days, try to avoid moving the tendon and rest it.",
    "ko": "처음 2~3일은 힘줄을 움직이지 말고 쉬게 하세요.",
    "es": "Durante los primeros 2 o 3 días, evita mover el tendón y déjalo descansar.",
    "fr": "Pendant les 2 à 3 premiers jours, évitez de bouger le tendon et reposez-le.",
    "zh": "最初2至3天尽量不要活动肌腱，让其休息。",
    "zht": "最初2至3天盡量不要活動肌腱，讓其休息。",
    "pt": "Nos primeiros 2 a 3 dias, evite mover o tendão e deixe-o descansar.",
    "de": "Vermeiden Sie in den ersten 2 bis 3 Tagen, die Sehne zu bewegen, und ruhen Sie sie.",
    "it": "Per i primi 2 o 3 giorni, evita di muovere il tendine e lascialo riposare."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Tendonitis",
   "text": {
    "ja": "布で包んだ保冷剤を1回最大20分当ててください。",
    "en": "Apply an ice pack wrapped in a tea towel for up to 20 minutes at a time.",
    "ko": "천으로 감싼 얼음팩을 한 번에 최대 20분 대세요.",
    "es": "Aplica hielo envuelto en un paño hasta 20 minutos por vez.",
    "fr": "Appliquez une poche de glace enveloppée dans un linge, jusqu'à 20 minutes à la fois.",
    "zh": "隔布敷冰袋，每次最多20分钟。",
    "zht": "隔布敷冰袋，每次最多20分鐘。",
    "pt": "Aplique gelo envolto em pano por até 20 minutos por vez.",
    "de": "Legen Sie einen in ein Tuch gewickelten Eisbeutel jeweils bis zu 20 Minuten auf.",
    "it": "Applica ghiaccio avvolto in un panno per fino a 20 minuti alla volta."
   },
   "art": "ice-pack"
  },
  {
   "lvl": 1,
   "src": "NHS — Tendonitis",
   "text": {
    "ja": "弾性包帯や柔らかい装具で支え、就寝前には外してください。",
    "en": "Support the area with an elastic bandage or soft brace, snug not tight, and remove it before bed.",
    "ko": "탄력 붕대나 부드러운 보조기로 지지하되 조이지 말고, 자기 전에는 빼세요.",
    "es": "Apoya la zona con una venda elástica o férula blanda, ajustada sin apretar, y quítala antes de dormir.",
    "fr": "Soutenez la zone avec un bandage élastique ou une attelle souple, bien ajusté sans serrer, et retirez-le avant de dormir.",
    "zh": "用弹性绷带或软支具支撑，贴合但不紧，睡前取下。",
    "zht": "用彈性繃帶或軟支具支撐，貼合但不緊，睡前取下。",
    "pt": "Apoie a área com faixa elástica ou tala macia, firme sem apertar, e retire antes de dormir.",
    "de": "Stützen Sie die Stelle mit elastischer Binde oder weicher Schiene, eng aber nicht fest, und nehmen Sie sie vor dem Schlafen ab.",
    "it": "Sostieni la zona con benda elastica o tutore morbido, aderente ma non stretto, e toglilo prima di dormire."
   },
   "art": "bandage-wrap"
  },
  {
   "lvl": 1,
   "src": "NHS — Tendonitis",
   "text": {
    "ja": "痛みが止めなければ軽く動かし続け、重い物・強い握り・スポーツは回復まで避けてください。",
    "en": "Keep moving gently once pain allows, and avoid heavy lifting, strong gripping and sport until recovered.",
    "ko": "통증이 허용하면 가볍게 계속 움직이고, 회복될 때까지 무거운 들기·강한 쥐기·스포츠는 피하세요.",
    "es": "Sigue moviéndote suavemente cuando el dolor lo permita y evita levantar peso, agarrar con fuerza y el deporte hasta recuperarte.",
    "fr": "Continuez à bouger doucement dès que la douleur le permet et évitez charges lourdes, préhension forte et sport jusqu'à récupération.",
    "zh": "疼痛允许时保持轻度活动，恢复前避免提重物、用力抓握和运动。",
    "zht": "疼痛允許時保持輕度活動，恢復前避免提重物、用力抓握和運動。",
    "pt": "Continue movendo-se suavemente quando a dor permitir e evite levantar peso, agarrar com força e esporte até se recuperar.",
    "de": "Bewegen Sie sich sanft, sobald der Schmerz es zulässt, und vermeiden Sie schweres Heben, festes Greifen und Sport bis zur Genesung.",
    "it": "Continua a muoverti dolcemente appena il dolore lo consente ed evita sollevamenti pesanti, prese forti e sport fino alla guarigione."
   }
  }
 ],
 "legcramps": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Muscle cramp",
   "text": {
    "ja": "つった筋肉を伸ばし、やさしく揉んでください。ふくらはぎなら足先を顔の方へ曲げます。",
    "en": "Stretch the cramped muscle and gently rub it; for a calf cramp, pull the top of the foot toward your face.",
    "ko": "경련난 근육을 늘리고 부드럽게 문지르세요. 종아리라면 발등을 얼굴 쪽으로 당기세요.",
    "es": "Estira el músculo acalambrado y frótalo suavemente; para la pantorrilla, lleva la punta del pie hacia la cara.",
    "fr": "Étirez le muscle contracté et massez-le doucement ; pour le mollet, tirez le dessus du pied vers le visage.",
    "zh": "拉伸抽筋的肌肉并轻轻揉搓；小腿抽筋时将脚背朝脸部方向拉。",
    "zht": "伸展抽筋的肌肉並輕輕揉搓；小腿抽筋時將腳背朝臉部方向拉。",
    "pt": "Alongue o músculo com cãibra e massageie suavemente; na panturrilha, puxe a ponta do pé em direção ao rosto.",
    "de": "Dehnen Sie den verkrampften Muskel und reiben Sie ihn sanft; bei Wade ziehen Sie die Fußspitze zum Gesicht.",
    "it": "Allunga il muscolo con crampo e massaggialo dolcemente; per il polpaccio, tira la punta del piede verso il viso."
   },
   "art": "calf-stretch"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Muscle cramp",
   "text": {
    "ja": "温かいタオルや入浴、または氷でのマッサージが楽に感じることがあります。",
    "en": "A warm towel, warm bath, or rubbing with ice may help ease a cramp.",
    "ko": "따뜻한 수건, 따뜻한 목욕, 또는 얼음 마사지가 경련 완화에 도움이 될 수 있습니다.",
    "es": "Una toalla caliente, un baño tibio o frotar con hielo puede ayudar a aliviar un calambre.",
    "fr": "Une serviette chaude, un bain tiède ou un massage avec de la glace peut aider à soulager une crampe.",
    "zh": "温毛巾、温水浴或用冰揉搓可能有助于缓解抽筋。",
    "zht": "溫毛巾、溫水浴或用冰揉搓可能有助於緩解抽筋。",
    "pt": "Uma toalha quente, banho morno ou massagear com gelo pode ajudar a aliviar a cãibra.",
    "de": "Ein warmes Handtuch, warmes Bad oder Reiben mit Eis kann einen Krampf lindern helfen.",
    "it": "Un asciugamano caldo, un bagno tiepido o massaggiare con ghiaccio può aiutare ad alleviare un crampo."
   },
   "art": "warm-towel-body"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Muscle cramp",
   "text": {
    "ja": "日中に水分を十分に取り、運動中・運動後も補給してください。",
    "en": "Drink plenty of fluids during the day and during and after activity.",
    "ko": "낮 동안 수분을 충분히 마시고 활동 중·후에도 보충하세요.",
    "es": "Bebe muchos líquidos durante el día y durante y después de la actividad.",
    "fr": "Buvez beaucoup de liquides dans la journée et pendant et après l'activité.",
    "zh": "白天多喝水，活动期间和之后也要补充水分。",
    "zht": "白天多喝水，活動期間和之後也要補充水分。",
    "pt": "Beba bastante líquido durante o dia e durante e após a atividade.",
    "de": "Trinken Sie tagsüber viel und auch während und nach Aktivität.",
    "it": "Bevi molti liquidi durante il giorno e durante e dopo l'attività."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Night leg cramps",
   "text": {
    "ja": "就寝前に脚をストレッチし、数分の軽い運動をすると夜間のつりを防げることがあります。",
    "en": "Stretching before bed and a few minutes of light exercise may help prevent night cramps.",
    "ko": "자기 전에 다리를 스트레칭하고 몇 분 가벼운 운동을 하면 밤 경련 예방에 도움이 될 수 있습니다.",
    "es": "Estirar antes de dormir y unos minutos de ejercicio ligero pueden ayudar a prevenir calambres nocturnos.",
    "fr": "S'étirer avant le coucher et quelques minutes d'exercice léger peuvent aider à prévenir les crampes nocturnes.",
    "zh": "睡前拉伸腿部并做几分钟轻度运动，可能有助于预防夜间抽筋。",
    "zht": "睡前伸展腿部並做幾分鐘輕度運動，可能有助於預防夜間抽筋。",
    "pt": "Alongar antes de dormir e alguns minutos de exercício leve podem ajudar a prevenir cãibras noturnas.",
    "de": "Dehnen vor dem Schlafen und wenige Minuten leichte Bewegung können Nachtkrämpfen vorbeugen helfen.",
    "it": "Stretching prima di dormire e pochi minuti di esercizio leggero possono aiutare a prevenire i crampi notturni."
   },
   "art": "gentle-stretch"
  }
 ],
 "toothache": [
  {
   "lvl": 1,
   "src": "NHS — Toothache",
   "text": {
    "ja": "大人は塩水で口をすすいでください（飲み込まず、子どもは行わないでください）。",
    "en": "Adults can rinse with salt water, spitting it out and not swallowing it; children should not try this.",
    "ko": "성인은 소금물로 입을 헹구되 삼키지 마세요. 어린이는 하지 마세요.",
    "es": "Los adultos pueden enjuagarse con agua con sal, escupiéndola sin tragarla; los niños no deben hacerlo.",
    "fr": "Les adultes peuvent se rincer la bouche à l'eau salée, en la recrachant sans l'avaler ; les enfants ne doivent pas le faire.",
    "zh": "成人可用盐水漱口，吐出不要吞咽；儿童不要尝试。",
    "zht": "成人可用鹽水漱口，吐出不要吞嚥；兒童不要嘗試。",
    "pt": "Adultos podem bochechar com água salgada, cuspindo sem engolir; crianças não devem fazer isso.",
    "de": "Erwachsene können mit Salzwasser spülen, es ausspucken und nicht schlucken; Kinder sollten dies nicht tun.",
    "it": "Gli adulti possono sciacquare con acqua salata, sputandola senza ingoiarla; i bambini non devono farlo."
   },
   "art": "salt-rinse"
  },
  {
   "lvl": 1,
   "src": "NHS — Toothache",
   "text": {
    "ja": "柔らかい食べ物を選び、痛む歯で噛まないでください。",
    "en": "Eat soft foods and try to avoid chewing with the sore tooth.",
    "ko": "부드러운 음식을 먹고 아픈 치아로 씹지 마세요.",
    "es": "Come alimentos blandos e intenta no masticar con el diente dolorido.",
    "fr": "Mangez des aliments mous et évitez de mâcher avec la dent douloureuse.",
    "zh": "吃软食，尽量不要用疼痛的牙齿咀嚼。",
    "zht": "吃軟食，盡量不要用疼痛的牙齒咀嚼。",
    "pt": "Coma alimentos macios e evite mastigar com o dente dolorido.",
    "de": "Essen Sie weiche Speisen und kauen Sie möglichst nicht mit dem schmerzenden Zahn.",
    "it": "Mangia cibi morbidi ed evita di masticare con il dente dolorante."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Toothache",
   "text": {
    "ja": "甘い物や非常に熱い・冷たい食べ物や飲み物を避け、喫煙しないでください。",
    "en": "Avoid sweet, very hot or very cold food and drink, and do not smoke.",
    "ko": "달거나 매우 뜨겁거나 차가운 음식·음료를 피하고 담배를 피우지 마세요.",
    "es": "Evita alimentos y bebidas dulces, muy calientes o muy fríos, y no fumes.",
    "fr": "Évitez les aliments et boissons sucrés, très chauds ou très froids, et ne fumez pas.",
    "zh": "避免甜的、过热或过冷的食物和饮料，不要吸烟。",
    "zht": "避免甜的、過熱或過冷的食物和飲料，不要吸煙。",
    "pt": "Evite alimentos e bebidas doces, muito quentes ou muito frios, e não fume.",
    "de": "Vermeiden Sie süße, sehr heiße oder sehr kalte Speisen und Getränke und rauchen Sie nicht.",
    "it": "Evita cibi e bevande dolci, molto caldi o molto freddi, e non fumare."
   }
  },
  {
   "lvl": 2,
   "src": "NHS dental self-care advice",
   "text": {
    "ja": "頬の外側に布で包んだ冷湿布を当てると痛みや腫れが楽になることがあります。",
    "en": "A cold pack wrapped in cloth against the outside of the cheek may help pain and swelling.",
    "ko": "뺨 바깥쪽에 천으로 감싼 냉찜질을 대면 통증과 붓기에 도움이 될 수 있습니다.",
    "es": "Una compresa fría envuelta en un paño contra el exterior de la mejilla puede ayudar con el dolor y la hinchazón.",
    "fr": "Une compresse froide enveloppée dans un linge contre l'extérieur de la joue peut aider la douleur et le gonflement.",
    "zh": "隔布将冷敷贴在脸颊外侧，可能有助于疼痛和肿胀。",
    "zht": "隔布將冷敷貼在臉頰外側，可能有助於疼痛和腫脹。",
    "pt": "Uma compressa fria envolta em pano contra o lado de fora da bochecha pode ajudar na dor e no inchaço.",
    "de": "Eine in ein Tuch gewickelte kalte Packung außen an der Wange kann bei Schmerz und Schwellung helfen.",
    "it": "Un impacco freddo avvolto in un panno contro l'esterno della guancia può aiutare dolore e gonfiore."
   },
   "art": "cold-cheek"
  },
  {
   "lvl": 3,
   "src": "NHS — Toothache (folk remedy note)",
   "text": {
    "ja": "クローブオイルは民間的によく使われますが、歯痛への効果の根拠は確立していません。",
    "en": "Clove oil is widely used as a folk remedy, but evidence for its effect on toothache is not established.",
    "ko": "정향 오일은 민간요법으로 널리 쓰이지만 치통 효과의 근거는 확립되지 않았습니다.",
    "es": "El aceite de clavo se usa mucho como remedio popular, pero la evidencia de su efecto en el dolor de muelas no está establecida.",
    "fr": "L'huile de clou de girofle est largement utilisée comme remède populaire, mais les preuves de son effet sur les maux de dents ne sont pas établies.",
    "zh": "丁香油作为民间疗法被广泛使用，但其对牙痛效果的证据尚未确立。",
    "zht": "丁香油作為民間療法被廣泛使用，但其對牙痛效果的證據尚未確立。",
    "pt": "O óleo de cravo é amplamente usado como remédio popular, mas a evidência de seu efeito na dor de dente não está estabelecida.",
    "de": "Nelkenöl wird als Hausmittel häufig verwendet, aber die Evidenz für seine Wirkung bei Zahnschmerzen ist nicht gesichert.",
    "it": "L'olio di chiodi di garofano è molto usato come rimedio popolare, ma le prove del suo effetto sul mal di denti non sono stabilite."
   }
  }
 ],
 "gumproblems": [
  {
   "lvl": 1,
   "src": "NHS — Gum disease",
   "text": {
    "ja": "フッ素入り歯磨き粉で1日2回歯を磨き、吐き出してすすがないでください。",
    "en": "Brush twice a day with fluoride toothpaste and spit after brushing, do not rinse.",
    "ko": "불소 치약으로 하루 두 번 양치하고, 헹구지 말고 뱉으세요.",
    "es": "Cepíllate dos veces al día con pasta con flúor y escupe tras el cepillado, sin enjuagar.",
    "fr": "Brossez-vous les dents deux fois par jour avec un dentifrice au fluor et crachez après, sans rincer.",
    "zh": "每天用含氟牙膏刷牙两次，刷后吐出，不要漱口。",
    "zht": "每天用含氟牙膏刷牙兩次，刷後吐出，不要漱口。",
    "pt": "Escove duas vezes ao dia com pasta com flúor e cuspa após escovar, sem enxaguar.",
    "de": "Putzen Sie zweimal täglich mit fluoridhaltiger Zahnpasta und spucken Sie aus, ohne zu spülen.",
    "it": "Lavati i denti due volte al giorno con dentifricio al fluoro e sputa dopo, senza risciacquare."
   },
   "art": "toothbrush"
  },
  {
   "lvl": 1,
   "src": "NHS — Gum disease",
   "text": {
    "ja": "フロスや歯間ブラシで毎日歯の間を清掃してください。",
    "en": "Clean between your teeth every day using floss or interdental brushes.",
    "ko": "치실이나 치간칫솔로 매일 치아 사이를 청소하세요.",
    "es": "Limpia entre los dientes cada día con hilo dental o cepillos interdentales.",
    "fr": "Nettoyez entre vos dents chaque jour avec du fil dentaire ou des brossettes interdentaires.",
    "zh": "每天使用牙线或牙间刷清洁牙缝。",
    "zht": "每天使用牙線或牙間刷清潔牙縫。",
    "pt": "Limpe entre os dentes todos os dias com fio dental ou escovas interdentais.",
    "de": "Reinigen Sie täglich die Zahnzwischenräume mit Zahnseide oder Interdentalbürsten.",
    "it": "Pulisci ogni giorno tra i denti con filo interdentale o scovolini."
   },
   "art": "floss"
  },
  {
   "lvl": 1,
   "src": "NHS — Gum disease",
   "text": {
    "ja": "喫煙しないでください。喫煙は歯ぐきの問題を悪化させます。",
    "en": "Do not smoke, as smoking can worsen gum problems.",
    "ko": "담배를 피우지 마세요. 흡연은 잇몸 문제를 악화시킬 수 있습니다.",
    "es": "No fumes, ya que fumar puede empeorar los problemas de encías.",
    "fr": "Ne fumez pas, car le tabac peut aggraver les problèmes de gencives.",
    "zh": "不要吸烟，因为吸烟可能加重牙龈问题。",
    "zht": "不要吸煙，因為吸煙可能加重牙齦問題。",
    "pt": "Não fume, pois fumar pode piorar problemas na gengiva.",
    "de": "Rauchen Sie nicht, da Rauchen Zahnfleischprobleme verschlimmern kann.",
    "it": "Non fumare, perché il fumo può peggiorare i problemi gengivali."
   }
  }
 ],
 "earache": [
  {
   "lvl": 1,
   "src": "NHS — Earache",
   "text": {
    "ja": "痛む耳に温かいタオルを当ててみてください。",
    "en": "Place a warm flannel on the affected ear.",
    "ko": "아픈 귀에 따뜻한 수건을 대 보세요.",
    "es": "Coloca un paño tibio sobre el oído afectado.",
    "fr": "Placez un linge chaud sur l'oreille affectée.",
    "zh": "将温热的毛巾敷在患耳上。",
    "zht": "將溫熱的毛巾敷在患耳上。",
    "pt": "Coloque um pano morno sobre o ouvido afetado.",
    "de": "Legen Sie ein warmes Tuch auf das betroffene Ohr.",
    "it": "Metti un panno caldo sull'orecchio interessato."
   },
   "art": "warm-cloth-face"
  },
  {
   "lvl": 1,
   "src": "NHS — Earache",
   "text": {
    "ja": "綿棒など物を耳の中に入れず、耳垢を自分で取ろうとしないでください。",
    "en": "Do not put anything inside your ear, such as cotton buds, and do not try to remove earwax.",
    "ko": "면봉 등 물건을 귀 안에 넣지 말고 귀지를 제거하려 하지 마세요.",
    "es": "No metas nada dentro del oído, como bastoncillos, y no intentes quitar la cera.",
    "fr": "Ne mettez rien dans votre oreille, comme des cotons-tiges, et n'essayez pas de retirer le cérumen.",
    "zh": "不要将棉签等任何东西放入耳内，也不要试图自行清除耳垢。",
    "zht": "不要將棉花棒等任何東西放入耳內，也不要試圖自行清除耳垢。",
    "pt": "Não coloque nada dentro do ouvido, como cotonetes, e não tente remover a cera.",
    "de": "Stecken Sie nichts wie Wattestäbchen ins Ohr und versuchen Sie nicht, Ohrenschmalz zu entfernen.",
    "it": "Non mettere nulla dentro l'orecchio, come cotton fioc, e non cercare di rimuovere il cerume."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Earache",
   "text": {
    "ja": "患側の耳に水が入らないようにしてください。",
    "en": "Do not let water get inside the affected ear.",
    "ko": "아픈 귀에 물이 들어가지 않게 하세요.",
    "es": "Evita que entre agua en el oído afectado.",
    "fr": "Évitez que de l'eau entre dans l'oreille affectée.",
    "zh": "避免让水进入患耳。",
    "zht": "避免讓水進入患耳。",
    "pt": "Evite que entre água no ouvido afetado.",
    "de": "Lassen Sie kein Wasser in das betroffene Ohr gelangen.",
    "it": "Evita che entri acqua nell'orecchio interessato."
   }
  }
 ],
 "vaccinepain": [
  {
   "lvl": 1,
   "src": "CDC — Vaccine side effects tips",
   "text": {
    "ja": "接種した腕に清潔な冷たい濡れタオルを当ててください。",
    "en": "Apply a clean, cool, wet washcloth over the arm where you got the shot.",
    "ko": "접종한 팔에 깨끗하고 시원한 젖은 수건을 대세요.",
    "es": "Aplica un paño limpio, fresco y húmedo sobre el brazo donde te vacunaron.",
    "fr": "Appliquez un linge propre, frais et humide sur le bras où vous avez reçu l'injection.",
    "zh": "在接种的手臂上敷一块干净、凉爽的湿毛巾。",
    "zht": "在接種的手臂上敷一塊乾淨、涼爽的濕毛巾。",
    "pt": "Aplique um pano limpo, fresco e úmido sobre o braço onde tomou a vacina.",
    "de": "Legen Sie ein sauberes, kühles, feuchtes Tuch auf den Arm der Injektion.",
    "it": "Applica un panno pulito, fresco e umido sul braccio dove hai fatto l'iniezione."
   },
   "art": "cool-cloth"
  },
  {
   "lvl": 1,
   "src": "CDC — Vaccine side effects tips",
   "text": {
    "ja": "接種した腕を普段通り使い、軽く動かし続けてください。",
    "en": "Use or keep moving the arm where you got the shot.",
    "ko": "접종한 팔을 평소대로 사용하고 가볍게 계속 움직이세요.",
    "es": "Usa o sigue moviendo el brazo donde te vacunaron.",
    "fr": "Utilisez ou continuez à bouger le bras où vous avez reçu l'injection.",
    "zh": "照常使用并轻轻活动接种的手臂。",
    "zht": "照常使用並輕輕活動接種的手臂。",
    "pt": "Use ou continue movendo o braço onde tomou a vacina.",
    "de": "Benutzen oder bewegen Sie den Arm der Injektion weiter.",
    "it": "Usa o continua a muovere il braccio dove hai fatto l'iniezione."
   }
  },
  {
   "lvl": 1,
   "src": "CDC — Vaccine side effects tips",
   "text": {
    "ja": "発熱時は水分を十分に取り、軽い服装で休んでください。",
    "en": "For fever, drink plenty of fluids, dress lightly and get rest.",
    "ko": "열이 있을 때는 수분을 충분히 마시고 가벼운 옷차림으로 쉬세요.",
    "es": "Para la fiebre, bebe muchos líquidos, viste ropa ligera y descansa.",
    "fr": "En cas de fièvre, buvez beaucoup de liquides, portez des vêtements légers et reposez-vous.",
    "zh": "发热时多喝水、穿轻便衣服并休息。",
    "zht": "發熱時多喝水、穿輕便衣服並休息。",
    "pt": "Para febre, beba bastante líquido, vista roupas leves e descanse.",
    "de": "Trinken Sie bei Fieber viel, kleiden Sie sich leicht und ruhen Sie sich aus.",
    "it": "Per la febbre, bevi molti liquidi, vestiti leggero e riposa."
   }
  }
 ],
 "periodpain": [
  {
   "lvl": 1,
   "src": "NHS — Period pain",
   "text": {
    "ja": "腹部にタオルで包んだ湯たんぽや温熱パッドを当てるか、温かい入浴をしてください。",
    "en": "Use a heat pad or hot water bottle wrapped in a tea towel on your tummy, or have a warm bath.",
    "ko": "배에 수건으로 감싼 온열팩이나 뜨거운 물병을 대거나 따뜻한 목욕을 하세요.",
    "es": "Usa una almohadilla térmica o bolsa de agua caliente envuelta en un paño sobre el abdomen, o date un baño tibio.",
    "fr": "Utilisez une bouillotte ou un coussin chauffant enveloppé dans un linge sur le ventre, ou prenez un bain chaud.",
    "zh": "在腹部隔布敷热水袋或加热垫，或洗温水澡。",
    "zht": "在腹部隔布敷熱水袋或加熱墊，或洗溫水澡。",
    "pt": "Use uma almofada térmica ou bolsa de água quente envolta em pano sobre a barriga, ou tome um banho morno.",
    "de": "Legen Sie eine in ein Tuch gewickelte Wärmflasche auf den Bauch oder nehmen Sie ein warmes Bad.",
    "it": "Usa una borsa dell'acqua calda avvolta in un panno sulla pancia, o fai un bagno caldo."
   },
   "art": "heat-abdomen"
  },
  {
   "lvl": 1,
   "src": "NHS — Period pain",
   "text": {
    "ja": "ヨガ・水泳・散歩・サイクリングなどの軽い運動を試してください。",
    "en": "Try gentle exercise such as yoga, swimming, walking or cycling.",
    "ko": "요가·수영·걷기·자전거 같은 가벼운 운동을 해 보세요.",
    "es": "Prueba ejercicio suave como yoga, natación, caminar o ciclismo.",
    "fr": "Essayez un exercice doux comme le yoga, la natation, la marche ou le vélo.",
    "zh": "尝试瑜伽、游泳、散步或骑行等轻度运动。",
    "zht": "嘗試瑜伽、游泳、散步或騎行等輕度運動。",
    "pt": "Tente exercícios leves como ioga, natação, caminhada ou ciclismo.",
    "de": "Versuchen Sie sanfte Bewegung wie Yoga, Schwimmen, Gehen oder Radfahren.",
    "it": "Prova esercizio leggero come yoga, nuoto, camminata o ciclismo."
   }
  },
  {
   "lvl": 2,
   "src": "NHS — Period pain",
   "text": {
    "ja": "腹部や背中をマッサージすると楽に感じることがあります。",
    "en": "Massaging your tummy and back may help you feel more comfortable.",
    "ko": "배와 등을 마사지하면 편안하게 느껴질 수 있습니다.",
    "es": "Masajear el abdomen y la espalda puede ayudarte a sentirte más cómoda.",
    "fr": "Masser votre ventre et votre dos peut vous aider à vous sentir mieux.",
    "zh": "按摩腹部和背部可能会让你感觉更舒适。",
    "zht": "按摩腹部和背部可能會讓你感覺更舒適。",
    "pt": "Massagear a barriga e as costas pode ajudar você a se sentir mais confortável.",
    "de": "Den Bauch und Rücken zu massieren kann wohltuend sein.",
    "it": "Massaggiare pancia e schiena può aiutarti a sentirti meglio."
   },
   "art": "belly-massage"
  },
  {
   "lvl": 2,
   "src": "NHS — Period pain",
   "text": {
    "ja": "アルコールを減らし、喫煙しないことが助けになる場合があります。",
    "en": "Cutting down on alcohol and not smoking may also help ease period pain.",
    "ko": "술을 줄이고 담배를 피우지 않는 것이 생리통 완화에 도움이 될 수 있습니다.",
    "es": "Reducir el alcohol y no fumar también puede ayudar a aliviar el dolor menstrual.",
    "fr": "Réduire l'alcool et ne pas fumer peut aussi aider à soulager les douleurs de règles.",
    "zh": "减少饮酒和不吸烟也可能有助于缓解经痛。",
    "zht": "減少飲酒和不吸煙也可能有助於緩解經痛。",
    "pt": "Reduzir o álcool e não fumar também pode ajudar a aliviar a cólica menstrual.",
    "de": "Weniger Alkohol und Nichtrauchen können Regelschmerzen ebenfalls lindern helfen.",
    "it": "Ridurre l'alcol e non fumare può anche aiutare ad alleviare i dolori mestruali."
   }
  }
 ],
 "pms": [
  {
   "lvl": 1,
   "src": "NHS — PMS (premenstrual syndrome)",
   "text": {
    "ja": "定期的に運動してください。",
    "en": "Exercise regularly.",
    "ko": "규칙적으로 운동하세요.",
    "es": "Haz ejercicio con regularidad.",
    "fr": "Faites de l'exercice régulièrement.",
    "zh": "定期运动。",
    "zht": "定期運動。",
    "pt": "Exercite-se regularmente.",
    "de": "Bewegen Sie sich regelmäßig.",
    "it": "Fai esercizio regolarmente."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — PMS (premenstrual syndrome)",
   "text": {
    "ja": "バランスの良い食事をし、少量を頻繁に食べる方法が合う人もいます。",
    "en": "Eat a healthy, balanced diet; frequent smaller meals every 2 to 3 hours may suit some people.",
    "ko": "균형 잡힌 식사를 하고, 2~3시간마다 소량씩 자주 먹는 방법이 맞는 사람도 있습니다.",
    "es": "Lleva una dieta sana y equilibrada; comer poco y a menudo, cada 2 o 3 horas, puede convenir a algunas personas.",
    "fr": "Ayez une alimentation saine et équilibrée ; de petits repas fréquents toutes les 2 à 3 heures peuvent convenir à certaines personnes.",
    "zh": "保持健康均衡饮食；每2至3小时少量多餐可能适合有些人。",
    "zht": "保持健康均衡飲食；每2至3小時少量多餐可能適合有些人。",
    "pt": "Tenha uma dieta saudável e equilibrada; refeições menores e frequentes a cada 2 a 3 horas podem servir para algumas pessoas.",
    "de": "Ernähren Sie sich gesund und ausgewogen; kleinere Mahlzeiten alle 2 bis 3 Stunden können manchen helfen.",
    "it": "Segui una dieta sana ed equilibrata; pasti piccoli e frequenti ogni 2-3 ore possono andare bene per alcune persone."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — PMS (premenstrual syndrome)",
   "text": {
    "ja": "十分な睡眠を取ってください。",
    "en": "Get plenty of sleep.",
    "ko": "충분히 주무세요.",
    "es": "Duerme lo suficiente.",
    "fr": "Dormez suffisamment.",
    "zh": "保证充足睡眠。",
    "zht": "保證充足睡眠。",
    "pt": "Durma bastante.",
    "de": "Schlafen Sie ausreichend.",
    "it": "Dormi a sufficienza."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — PMS (premenstrual syndrome)",
   "text": {
    "ja": "ヨガや瞑想でストレスを減らすことを試してください。",
    "en": "Try reducing stress by doing yoga or meditation.",
    "ko": "요가나 명상으로 스트레스를 줄여 보세요.",
    "es": "Intenta reducir el estrés con yoga o meditación.",
    "fr": "Essayez de réduire le stress par le yoga ou la méditation.",
    "zh": "尝试通过瑜伽或冥想减轻压力。",
    "zht": "嘗試透過瑜伽或冥想減輕壓力。",
    "pt": "Tente reduzir o estresse com ioga ou meditação.",
    "de": "Versuchen Sie, Stress durch Yoga oder Meditation zu reduzieren.",
    "it": "Prova a ridurre lo stress con yoga o meditazione."
   }
  },
  {
   "lvl": 3,
   "src": "NHS — PMS (premenstrual syndrome)",
   "text": {
    "ja": "サプリメントや補完療法は広く使われますが、効果の根拠は確立していません。",
    "en": "Supplements and complementary therapies are widely used, but evidence that they work for PMS is not established.",
    "ko": "보충제와 보완요법은 널리 쓰이지만 PMS에 효과가 있다는 근거는 확립되지 않았습니다.",
    "es": "Los suplementos y terapias complementarias se usan mucho, pero la evidencia de que funcionen para el SPM no está establecida.",
    "fr": "Les compléments et thérapies complémentaires sont largement utilisés, mais les preuves de leur efficacité pour le SPM ne sont pas établies.",
    "zh": "补充剂和辅助疗法被广泛使用，但其对经前综合征有效的证据尚未确立。",
    "zht": "補充劑和輔助療法被廣泛使用，但其對經前症候群有效的證據尚未確立。",
    "pt": "Suplementos e terapias complementares são muito usados, mas a evidência de que funcionem para a TPM não está estabelecida.",
    "de": "Nahrungsergänzungen und Komplementärtherapien werden häufig verwendet, aber ihre Wirkung bei PMS ist nicht gesichert.",
    "it": "Integratori e terapie complementari sono molto usati, ma le prove che funzionino per la PMS non sono stabilite."
   }
  }
 ],
 "commoncold": [
  {
   "lvl": 1,
   "src": "NHS — Common cold; CDC — Manage Common Cold",
   "text": {
    "ja": "十分に休み、水などの水分をこまめに取り、脱水を防ぎましょう。",
    "en": "Get plenty of rest and drink fluids such as water often to avoid dehydration.",
    "ko": "충분히 쉬고 물 같은 수분을 자주 마셔 탈수를 예방하세요.",
    "es": "Descanse mucho y beba líquidos como agua a menudo para evitar la deshidratación.",
    "fr": "Reposez-vous bien et buvez souvent des liquides comme de l'eau pour éviter la déshydratation.",
    "zh": "充分休息，经常喝水等液体以防脱水。",
    "zht": "充分休息，經常喝水等液體以防脫水。",
    "pt": "Descanse bastante e beba líquidos como água com frequência para evitar a desidratação.",
    "de": "Ruhen Sie sich viel aus und trinken Sie oft Flüssigkeit wie Wasser, um Austrocknung zu vermeiden.",
    "it": "Riposate molto e bevete spesso liquidi come acqua per evitare la disidratazione."
   }
  },
  {
   "lvl": 2,
   "src": "Cochrane review — Saline nasal irrigation for acute upper respiratory infections",
   "text": {
    "ja": "生理食塩水の点鼻や鼻洗浄は鼻の症状を少し和らげる可能性がありますが、証拠の確実性は低いです。使用する水は滅菌水か煮沸後に冷ました水にしましょう。",
    "en": "Saline nose drops or rinses may slightly ease nasal symptoms, but the certainty of evidence is low; use sterile or previously boiled, cooled water.",
    "ko": "생리식염수 비강 점적이나 세척은 코 증상을 조금 완화할 수 있지만 근거의 확실성은 낮습니다. 멸균수나 끓인 뒤 식힌 물을 사용하세요.",
    "es": "Las gotas o lavados nasales con suero salino pueden aliviar un poco los síntomas nasales, pero la certeza de la evidencia es baja; use agua estéril o hervida y enfriada.",
    "fr": "Les gouttes ou lavages nasaux au sérum salé peuvent un peu soulager les symptômes du nez, mais la certitude des preuves est faible ; utilisez de l'eau stérile ou bouillie puis refroidie.",
    "zh": "生理盐水滴鼻或冲洗可能稍缓解鼻部症状，但证据确切性低；请使用无菌水或煮沸后冷却的水。",
    "zht": "生理鹽水滴鼻或沖洗可能稍緩解鼻部症狀，但證據確切性低；請使用無菌水或煮沸後冷卻的水。",
    "pt": "Gotas ou lavagens nasais com soro salino podem aliviar um pouco os sintomas nasais, mas a certeza da evidência é baixa; use água estéril ou fervida e resfriada.",
    "de": "Salzhaltige Nasentropfen oder Spülungen können Nasensymptome etwas lindern, die Sicherheit der Evidenz ist aber niedrig; verwenden Sie steriles oder abgekochtes, abgekühltes Wasser.",
    "it": "Gocce o lavaggi nasali salini possono alleviare un po' i sintomi nasali, ma la certezza delle prove è bassa; usate acqua sterile o bollita e raffreddata."
   },
   "art": "nasal-rinse"
  },
  {
   "lvl": 2,
   "src": "NHS — Common cold; Cochrane review — Honey for acute cough in children",
   "text": {
    "ja": "温かいレモンとはちみつの飲み物はのどや咳を和らげることがあります。ただし、はちみつは1歳未満の乳児には絶対に与えないでください。",
    "en": "A warm lemon and honey drink may soothe the throat and cough; never give honey to a baby under 1 year old.",
    "ko": "따뜻한 레몬과 꿀 음료는 목과 기침을 완화할 수 있습니다. 단, 1세 미만 아기에게는 꿀을 절대 주지 마세요.",
    "es": "Una bebida caliente de limón y miel puede calmar la garganta y la tos; nunca dé miel a un bebé menor de 1 año.",
    "fr": "Une boisson chaude au citron et au miel peut apaiser la gorge et la toux ; ne donnez jamais de miel à un bébé de moins d'un an.",
    "zh": "温热的柠檬蜂蜜饮可能舒缓喉咙和咳嗽；切勿给1岁以下婴儿喂蜂蜜。",
    "zht": "溫熱的檸檬蜂蜜飲可能舒緩喉嚨和咳嗽；切勿給1歲以下嬰兒餵蜂蜜。",
    "pt": "Uma bebida quente de limão e mel pode acalmar a garganta e a tosse; nunca dê mel a um bebê com menos de 1 ano.",
    "de": "Ein warmes Zitronen-Honig-Getränk kann Hals und Husten lindern; geben Sie Honig niemals einem Baby unter 1 Jahr.",
    "it": "Una bevanda calda al limone e miele può lenire gola e tosse; non date mai miele a un bambino sotto 1 anno."
   }
  },
  {
   "lvl": 3,
   "src": "Cochrane review — Heated, humidified air for the common cold",
   "text": {
    "ja": "蒸気を吸う方法は広く信じられていますが、かぜへの効果の根拠は確立していません。熱湯の入ったボウルはやけどの危険があるため、特に子どもには使わないでください。",
    "en": "Breathing in steam is widely believed to help, but evidence of benefit for a cold is not established; avoid bowls of hot water, especially for children, because of the risk of scalds.",
    "ko": "증기를 들이마시는 방법은 널리 믿어지지만 감기에 대한 효과의 근거는 확립되지 않았습니다. 화상 위험이 있으므로 특히 어린이에게는 뜨거운 물 그릇을 사용하지 마세요.",
    "es": "Inhalar vapor es una creencia extendida, pero la evidencia de beneficio para el resfriado no está establecida; evite recipientes de agua caliente, sobre todo con niños, por riesgo de quemaduras.",
    "fr": "Inhaler de la vapeur est une pratique répandue, mais la preuve d'un bénéfice pour le rhume n'est pas établie ; évitez les bols d'eau chaude, surtout chez l'enfant, en raison du risque de brûlure.",
    "zh": "吸入蒸汽广为流传，但对感冒有益的证据尚未确立；避免使用热水碗，尤其对儿童，有烫伤风险。",
    "zht": "吸入蒸汽廣為流傳，但對感冒有益的證據尚未確立；避免使用熱水碗，尤其對兒童，有燙傷風險。",
    "pt": "Inalar vapor é uma crença difundida, mas a evidência de benefício para o resfriado não está estabelecida; evite tigelas de água quente, sobretudo com crianças, pelo risco de queimaduras.",
    "de": "Dampf einzuatmen ist weit verbreitet, aber der Nutzen bei Erkältung ist nicht gesichert; vermeiden Sie Schalen mit heißem Wasser, besonders bei Kindern, wegen Verbrühungsgefahr.",
    "it": "Inalare vapore è una pratica diffusa, ma le prove di beneficio per il raffreddore non sono stabilite; evitate ciotole di acqua calda, soprattutto con i bambini, per il rischio di ustioni."
   }
  }
 ],
 "runnynose": [
  {
   "lvl": 1,
   "src": "CDC — Manage Common Cold",
   "text": {
    "ja": "水分を十分に取り、休むことで、鼻水やくしゃみがある間の体の回復を支えましょう。",
    "en": "Drink plenty of fluids and rest to support recovery while you have a runny nose and sneezing.",
    "ko": "수분을 충분히 마시고 쉬어 콧물과 재채기가 있는 동안 회복을 도우세요.",
    "es": "Beba muchos líquidos y descanse para apoyar la recuperación mientras tenga secreción nasal y estornudos.",
    "fr": "Buvez beaucoup de liquides et reposez-vous pour favoriser la récupération pendant l'écoulement nasal et les éternuements.",
    "zh": "多喝液体并休息，以支持流鼻涕和打喷嚏期间的恢复。",
    "zht": "多喝液體並休息，以支持流鼻涕和打噴嚏期間的恢復。",
    "pt": "Beba muitos líquidos e descanse para apoiar a recuperação enquanto tiver coriza e espirros.",
    "de": "Trinken Sie viel und ruhen Sie sich aus, um die Erholung bei laufender Nase und Niesen zu unterstützen.",
    "it": "Bevete molti liquidi e riposate per favorire la guarigione mentre avete naso che cola e starnuti."
   }
  },
  {
   "lvl": 2,
   "src": "Cochrane review — Saline irrigation for allergic rhinitis / acute infections",
   "text": {
    "ja": "生理食塩水のスプレーや鼻洗浄は鼻水を洗い流し、症状を少し和らげる可能性がありますが、証拠の確実性は低いです。水道水をそのまま使わず、滅菌水か煮沸後に冷ました水を使いましょう。",
    "en": "Saline spray or nasal rinsing may wash out mucus and slightly ease symptoms, but certainty of evidence is low; do not use plain tap water — use sterile or previously boiled, cooled water.",
    "ko": "생리식염수 스프레이나 코 세척은 콧물을 씻어내고 증상을 조금 완화할 수 있지만 근거의 확실성은 낮습니다. 수돗물을 그대로 쓰지 말고 멸균수나 끓인 뒤 식힌 물을 사용하세요.",
    "es": "El espray o lavado nasal salino puede arrastrar la mucosidad y aliviar un poco los síntomas, pero la certeza de la evidencia es baja; no use agua del grifo tal cual, use agua estéril o hervida y enfriada.",
    "fr": "Le spray ou le lavage nasal salé peut évacuer le mucus et soulager un peu les symptômes, mais la certitude des preuves est faible ; n'utilisez pas l'eau du robinet telle quelle, mais de l'eau stérile ou bouillie puis refroidie.",
    "zh": "盐水喷雾或洗鼻可能冲走黏液并稍缓解症状，但证据确切性低；不要直接用自来水，请用无菌水或煮沸后冷却的水。",
    "zht": "鹽水噴霧或洗鼻可能沖走黏液並稍緩解症狀，但證據確切性低；不要直接用自來水，請用無菌水或煮沸後冷卻的水。",
    "pt": "O spray ou a lavagem nasal salina pode remover o muco e aliviar um pouco os sintomas, mas a certeza da evidência é baixa; não use água da torneira pura, use água estéril ou fervida e resfriada.",
    "de": "Salzspray oder Nasenspülung kann Schleim ausspülen und Symptome etwas lindern, die Evidenzsicherheit ist aber niedrig; kein reines Leitungswasser verwenden, sondern steriles oder abgekochtes, abgekühltes Wasser.",
    "it": "Lo spray o il lavaggio nasale salino può rimuovere il muco e alleviare un po' i sintomi, ma la certezza delle prove è bassa; non usate acqua di rubinetto pura, ma acqua sterile o bollita e raffreddata."
   },
   "art": "nasal-rinse"
  },
  {
   "lvl": 2,
   "src": "CDC — Manage Common Cold",
   "text": {
    "ja": "清潔な加湿器や冷ミスト気化器で空気を潤すと、鼻の不快感が和らぐことがあります。カビや細菌を防ぐため、機器は説明書どおりに清掃しましょう。",
    "en": "Moistening the air with a clean humidifier or cool-mist vaporiser may ease nasal discomfort; clean the device as instructed to prevent mould and bacteria.",
    "ko": "깨끗한 가습기나 쿨미스트 기화기로 공기를 촉촉하게 하면 코 불편감이 완화될 수 있습니다. 곰팡이와 세균을 막기 위해 기기는 지침대로 청소하세요.",
    "es": "Humidificar el aire con un humidificador limpio o vaporizador de niebla fría puede aliviar la molestia nasal; limpie el aparato según las instrucciones para evitar moho y bacterias.",
    "fr": "Humidifier l'air avec un humidificateur propre ou un vaporisateur à brume froide peut soulager l'inconfort nasal ; nettoyez l'appareil selon les instructions pour éviter moisissures et bactéries.",
    "zh": "用清洁的加湿器或冷雾器润湿空气可能缓解鼻部不适；请按说明清洁设备以防霉菌和细菌。",
    "zht": "用清潔的加濕器或冷霧器潤濕空氣可能緩解鼻部不適；請按說明清潔設備以防黴菌和細菌。",
    "pt": "Umidificar o ar com um umidificador limpo ou vaporizador de névoa fria pode aliviar o desconforto nasal; limpe o aparelho conforme as instruções para evitar mofo e bactérias.",
    "de": "Luft mit einem sauberen Luftbefeuchter oder Kaltnebelverdampfer zu befeuchten kann Nasenbeschwerden lindern; reinigen Sie das Gerät nach Anleitung gegen Schimmel und Bakterien.",
    "it": "Umidificare l'aria con un umidificatore pulito o vaporizzatore a nebbia fredda può alleviare il fastidio nasale; pulite l'apparecchio secondo le istruzioni per prevenire muffe e batteri."
   },
   "art": "humidifier"
  },
  {
   "lvl": 1,
   "src": "NHS — Hay fever / Common cold",
   "text": {
    "ja": "煙や強いにおいなどの刺激を避け、鼻を強くかみすぎないようにしましょう。",
    "en": "Avoid irritants such as smoke and strong smells, and avoid blowing your nose too hard.",
    "ko": "연기나 강한 냄새 같은 자극을 피하고 코를 너무 세게 풀지 마세요.",
    "es": "Evite irritantes como el humo y los olores fuertes, y evite sonarse la nariz con demasiada fuerza.",
    "fr": "Évitez les irritants comme la fumée et les odeurs fortes, et évitez de vous moucher trop fort.",
    "zh": "避免烟雾和强烈气味等刺激物，也不要用力擤鼻涕。",
    "zht": "避免煙霧和強烈氣味等刺激物，也不要用力擤鼻涕。",
    "pt": "Evite irritantes como fumaça e cheiros fortes e evite assoar o nariz com muita força.",
    "de": "Vermeiden Sie Reizstoffe wie Rauch und starke Gerüche und schnäuzen Sie sich nicht zu kräftig.",
    "it": "Evitate irritanti come fumo e odori forti ed evitate di soffiarvi il naso con troppa forza."
   }
  }
 ],
 "wetcough": [
  {
   "lvl": 1,
   "src": "NHS — Cough",
   "text": {
    "ja": "水分を十分に取り、休むことで、痰のからむ咳がある間の回復を支えましょう。",
    "en": "Drink plenty of fluids and rest to support recovery while you have a chesty, mucus-producing cough.",
    "ko": "수분을 충분히 마시고 쉬어 가래가 끼는 기침이 있는 동안 회복을 도우세요.",
    "es": "Beba muchos líquidos y descanse para apoyar la recuperación mientras tenga tos productiva con mucosidad.",
    "fr": "Buvez beaucoup de liquides et reposez-vous pour favoriser la récupération pendant une toux grasse avec mucus.",
    "zh": "多喝液体并休息，以支持有痰咳嗽期间的恢复。",
    "zht": "多喝液體並休息，以支持有痰咳嗽期間的恢復。",
    "pt": "Beba muitos líquidos e descanse para apoiar a recuperação enquanto tiver tosse produtiva com muco.",
    "de": "Trinken Sie viel und ruhen Sie sich aus, um die Erholung bei produktivem Husten mit Schleim zu unterstützen.",
    "it": "Bevete molti liquidi e riposate per favorire la guarigione mentre avete tosse grassa con muco."
   }
  },
  {
   "lvl": 2,
   "src": "Cochrane review — Honey for acute cough in children; NHS — Cough",
   "text": {
    "ja": "はちみつ入りの温かい飲み物は咳を和らげることがありますが、証拠は限られています。はちみつは1歳未満の乳児には絶対に与えないでください。",
    "en": "A warm drink with honey may ease coughing, but evidence is limited; never give honey to a baby under 1 year old.",
    "ko": "꿀이 든 따뜻한 음료는 기침을 완화할 수 있지만 근거는 제한적입니다. 1세 미만 아기에게는 꿀을 절대 주지 마세요.",
    "es": "Una bebida caliente con miel puede aliviar la tos, pero la evidencia es limitada; nunca dé miel a un bebé menor de 1 año.",
    "fr": "Une boisson chaude au miel peut apaiser la toux, mais les preuves sont limitées ; ne donnez jamais de miel à un bébé de moins d'un an.",
    "zh": "含蜂蜜的温饮可能缓解咳嗽，但证据有限；切勿给1岁以下婴儿喂蜂蜜。",
    "zht": "含蜂蜜的溫飲可能緩解咳嗽，但證據有限；切勿給1歲以下嬰兒餵蜂蜜。",
    "pt": "Uma bebida quente com mel pode aliviar a tosse, mas a evidência é limitada; nunca dê mel a um bebê com menos de 1 ano.",
    "de": "Ein warmes Getränk mit Honig kann Husten lindern, die Evidenz ist aber begrenzt; geben Sie Honig niemals einem Baby unter 1 Jahr.",
    "it": "Una bevanda calda con miele può alleviare la tosse, ma le prove sono limitate; non date mai miele a un bambino sotto 1 anno."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Cough",
   "text": {
    "ja": "喫煙を避け、他人の煙も避けましょう。煙は咳を悪化させることがあります。",
    "en": "Avoid smoking and other people's smoke, as smoke can make a cough worse.",
    "ko": "흡연을 피하고 다른 사람의 연기도 피하세요. 연기는 기침을 악화시킬 수 있습니다.",
    "es": "Evite fumar y el humo ajeno, ya que el humo puede empeorar la tos.",
    "fr": "Évitez de fumer et la fumée des autres, car la fumée peut aggraver la toux.",
    "zh": "避免吸烟和二手烟，因为烟雾会使咳嗽加重。",
    "zht": "避免吸煙和二手煙，因為煙霧會使咳嗽加重。",
    "pt": "Evite fumar e a fumaça de outras pessoas, pois a fumaça pode piorar a tosse.",
    "de": "Vermeiden Sie Rauchen und Passivrauch, da Rauch Husten verschlimmern kann.",
    "it": "Evitate il fumo e il fumo altrui, perché il fumo può peggiorare la tosse."
   }
  }
 ],
 "drycough": [
  {
   "lvl": 1,
   "src": "NHS — Cough; CDC — Manage Common Cold",
   "text": {
    "ja": "水分をこまめに取り、のどを潤すことで、空咳の刺激感が和らぐことがあります。",
    "en": "Sip fluids often and keep your throat moist, which may ease the irritation of a dry cough.",
    "ko": "수분을 자주 마셔 목을 촉촉하게 유지하면 마른기침의 자극감이 완화될 수 있습니다.",
    "es": "Beba líquidos a sorbos a menudo y mantenga la garganta húmeda, lo que puede aliviar la irritación de la tos seca.",
    "fr": "Buvez souvent par petites gorgées et gardez la gorge humide, ce qui peut apaiser l'irritation d'une toux sèche.",
    "zh": "经常小口喝液体并保持喉咙湿润，可能缓解干咳的刺激感。",
    "zht": "經常小口喝液體並保持喉嚨濕潤，可能緩解乾咳的刺激感。",
    "pt": "Beba líquidos em pequenos goles com frequência e mantenha a garganta úmida, o que pode aliviar a irritação da tosse seca.",
    "de": "Trinken Sie oft in kleinen Schlucken und halten Sie den Hals feucht, was den Reiz eines trockenen Hustens lindern kann.",
    "it": "Bevete spesso a piccoli sorsi e mantenete la gola umida, il che può alleviare l'irritazione della tosse secca."
   }
  },
  {
   "lvl": 2,
   "src": "Cochrane review — Honey for acute cough in children",
   "text": {
    "ja": "はちみつは咳を少し和らげる可能性がありますが、証拠は限られています。はちみつは1歳未満の乳児には絶対に与えないでください。",
    "en": "Honey may slightly ease a cough, but evidence is limited; never give honey to a baby under 1 year old.",
    "ko": "꿀은 기침을 조금 완화할 수 있지만 근거는 제한적입니다. 1세 미만 아기에게는 꿀을 절대 주지 마세요.",
    "es": "La miel puede aliviar un poco la tos, pero la evidencia es limitada; nunca dé miel a un bebé menor de 1 año.",
    "fr": "Le miel peut un peu apaiser la toux, mais les preuves sont limitées ; ne donnez jamais de miel à un bébé de moins d'un an.",
    "zh": "蜂蜜可能稍缓解咳嗽，但证据有限；切勿给1岁以下婴儿喂蜂蜜。",
    "zht": "蜂蜜可能稍緩解咳嗽，但證據有限；切勿給1歲以下嬰兒餵蜂蜜。",
    "pt": "O mel pode aliviar um pouco a tosse, mas a evidência é limitada; nunca dê mel a um bebê com menos de 1 ano.",
    "de": "Honig kann Husten etwas lindern, die Evidenz ist aber begrenzt; geben Sie Honig niemals einem Baby unter 1 Jahr.",
    "it": "Il miele può alleviare un po' la tosse, ma le prove sono limitate; non date mai miele a un bambino sotto 1 anno."
   }
  },
  {
   "lvl": 2,
   "src": "CDC — Manage Common Cold; Mayo Clinic — Common cold",
   "text": {
    "ja": "清潔な加湿器で乾燥した空気を潤すと、咳が和らぐことがあります。機器は説明書どおりに清掃しましょう。",
    "en": "Moistening dry air with a clean humidifier may ease coughing; clean the device as instructed.",
    "ko": "깨끗한 가습기로 건조한 공기를 촉촉하게 하면 기침이 완화될 수 있습니다. 기기는 지침대로 청소하세요.",
    "es": "Humidificar el aire seco con un humidificador limpio puede aliviar la tos; limpie el aparato según las instrucciones.",
    "fr": "Humidifier l'air sec avec un humidificateur propre peut apaiser la toux ; nettoyez l'appareil selon les instructions.",
    "zh": "用清洁的加湿器润湿干燥空气可能缓解咳嗽；请按说明清洁设备。",
    "zht": "用清潔的加濕器潤濕乾燥空氣可能緩解咳嗽；請按說明清潔設備。",
    "pt": "Umidificar o ar seco com um umidificador limpo pode aliviar a tosse; limpe o aparelho conforme as instruções.",
    "de": "Trockene Luft mit einem sauberen Luftbefeuchter zu befeuchten kann Husten lindern; reinigen Sie das Gerät nach Anleitung.",
    "it": "Umidificare l'aria secca con un umidificatore pulito può alleviare la tosse; pulite l'apparecchio secondo le istruzioni."
   },
   "art": "humidifier"
  },
  {
   "lvl": 1,
   "src": "NHS — Cough",
   "text": {
    "ja": "煙、ほこり、冷たい乾燥した空気などの刺激を避けましょう。咳を悪化させることがあります。",
    "en": "Avoid irritants such as smoke, dust and cold dry air, which can make a cough worse.",
    "ko": "연기, 먼지, 차갑고 건조한 공기 같은 자극을 피하세요. 기침을 악화시킬 수 있습니다.",
    "es": "Evite irritantes como humo, polvo y aire frío y seco, que pueden empeorar la tos.",
    "fr": "Évitez les irritants comme la fumée, la poussière et l'air froid et sec, qui peuvent aggraver la toux.",
    "zh": "避免烟雾、灰尘和寒冷干燥空气等刺激物，它们会使咳嗽加重。",
    "zht": "避免煙霧、灰塵和寒冷乾燥空氣等刺激物，它們會使咳嗽加重。",
    "pt": "Evite irritantes como fumaça, poeira e ar frio e seco, que podem piorar a tosse.",
    "de": "Vermeiden Sie Reizstoffe wie Rauch, Staub und kalte trockene Luft, die Husten verschlimmern können.",
    "it": "Evitate irritanti come fumo, polvere e aria fredda e secca, che possono peggiorare la tosse."
   }
  }
 ],
 "sorethroat": [
  {
   "lvl": 1,
   "src": "NHS — Sore throat",
   "text": {
    "ja": "成人は温かい塩水でうがいをすると、のどの痛みが和らぐことがあります。子どもには行わせないでください。",
    "en": "Adults may gargle with warm salty water to soothe a sore throat; children should not do this.",
    "ko": "성인은 따뜻한 소금물로 가글하면 인후통이 완화될 수 있습니다. 어린이는 하지 않도록 하세요.",
    "es": "Los adultos pueden hacer gárgaras con agua tibia con sal para calmar el dolor de garganta; los niños no deben hacerlo.",
    "fr": "Les adultes peuvent se gargariser à l'eau tiède salée pour apaiser un mal de gorge ; les enfants ne doivent pas le faire.",
    "zh": "成人可用温盐水漱口以舒缓喉咙痛；儿童不应这样做。",
    "zht": "成人可用溫鹽水漱口以舒緩喉嚨痛；兒童不應這樣做。",
    "pt": "Adultos podem gargarejar com água morna salgada para acalmar a dor de garganta; crianças não devem fazer isso.",
    "de": "Erwachsene können mit warmem Salzwasser gurgeln, um Halsschmerzen zu lindern; Kinder sollten dies nicht tun.",
    "it": "Gli adulti possono fare gargarismi con acqua tiepida salata per lenire il mal di gola; i bambini non devono farlo."
   },
   "art": "salt-rinse"
  },
  {
   "lvl": 1,
   "src": "NHS — Sore throat",
   "text": {
    "ja": "冷たく柔らかい食べ物を食べ、水分を十分に取りましょう。熱い飲み物は避けましょう。",
    "en": "Eat cool, soft foods and drink plenty of fluids, avoiding very hot drinks.",
    "ko": "차갑고 부드러운 음식을 먹고 수분을 충분히 마시세요. 뜨거운 음료는 피하세요.",
    "es": "Coma alimentos frescos y blandos y beba muchos líquidos, evitando bebidas muy calientes.",
    "fr": "Mangez des aliments frais et mous et buvez beaucoup de liquides, en évitant les boissons très chaudes.",
    "zh": "吃凉爽柔软的食物并多喝液体，避免过热的饮品。",
    "zht": "吃涼爽柔軟的食物並多喝液體，避免過熱的飲品。",
    "pt": "Coma alimentos frescos e macios e beba muitos líquidos, evitando bebidas muito quentes.",
    "de": "Essen Sie kühle, weiche Speisen und trinken Sie viel, vermeiden Sie sehr heiße Getränke.",
    "it": "Mangiate cibi freschi e morbidi e bevete molti liquidi, evitando bevande molto calde."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Sore throat",
   "text": {
    "ja": "氷やアイスキャンディー、硬い飴をなめると痛みが和らぐことがあります。小さな子どもには窒息の危険があるため与えないでください。",
    "en": "Sucking ice, ice lollies or hard sweets may ease pain; do not give small hard items to young children because of the choking risk.",
    "ko": "얼음, 아이스캔디, 딱딱한 사탕을 빨면 통증이 완화될 수 있습니다. 질식 위험이 있으므로 어린아이에게는 작은 딱딱한 것을 주지 마세요.",
    "es": "Chupar hielo, polos de hielo o caramelos duros puede aliviar el dolor; no dé objetos pequeños y duros a niños pequeños por riesgo de atragantamiento.",
    "fr": "Sucer de la glace, des glaces à l'eau ou des bonbons durs peut soulager la douleur ; ne donnez pas de petits objets durs aux jeunes enfants en raison du risque d'étouffement.",
    "zh": "含冰块、冰棒或硬糖可能缓解疼痛；不要给幼儿小而硬的物品，有窒息风险。",
    "zht": "含冰塊、冰棒或硬糖可能緩解疼痛；不要給幼兒小而硬的物品，有窒息風險。",
    "pt": "Chupar gelo, picolés ou balas duras pode aliviar a dor; não dê itens pequenos e duros a crianças pequenas pelo risco de engasgo.",
    "de": "Eis, Eis am Stiel oder harte Bonbons zu lutschen kann Schmerzen lindern; geben Sie Kleinkindern keine kleinen harten Dinge wegen Erstickungsgefahr.",
    "it": "Succhiare ghiaccio, ghiaccioli o caramelle dure può alleviare il dolore; non date oggetti piccoli e duri ai bambini piccoli per il rischio di soffocamento."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Sore throat",
   "text": {
    "ja": "喫煙と煙の多い場所を避けましょう。のどを刺激します。",
    "en": "Avoid smoking and smoky places, which irritate the throat.",
    "ko": "흡연과 연기가 많은 장소를 피하세요. 목을 자극합니다.",
    "es": "Evite fumar y los lugares con humo, que irritan la garganta.",
    "fr": "Évitez de fumer et les lieux enfumés, qui irritent la gorge.",
    "zh": "避免吸烟和烟雾多的地方，它们会刺激喉咙。",
    "zht": "避免吸煙和煙霧多的地方，它們會刺激喉嚨。",
    "pt": "Evite fumar e lugares com fumaça, que irritam a garganta.",
    "de": "Vermeiden Sie Rauchen und verrauchte Orte, die den Hals reizen.",
    "it": "Evitate il fumo e i luoghi fumosi, che irritano la gola."
   }
  }
 ],
 "fever": [
  {
   "lvl": 1,
   "src": "NHS Inform — Fever in adults",
   "text": {
    "ja": "十分に休み、水を中心に水分を多く取りましょう。尿が薄い黄色になるくらいが目安です。アルコールは脱水を悪化させるため避けましょう。",
    "en": "Get lots of rest and drink more fluids, mainly water, enough so your urine is pale yellow; avoid alcohol, which can worsen dehydration.",
    "ko": "충분히 쉬고 주로 물을 많이 마시세요. 소변이 옅은 노란색이 될 정도가 기준입니다. 탈수를 악화시킬 수 있는 술은 피하세요.",
    "es": "Descanse mucho y beba más líquidos, sobre todo agua, lo suficiente para que la orina sea amarillo pálido; evite el alcohol, que puede empeorar la deshidratación.",
    "fr": "Reposez-vous beaucoup et buvez plus de liquides, surtout de l'eau, assez pour que l'urine soit jaune pâle ; évitez l'alcool, qui peut aggraver la déshydratation.",
    "zh": "充分休息，多喝液体、以水为主，喝到尿液呈淡黄色；避免饮酒，它会加重脱水。",
    "zht": "充分休息，多喝液體、以水為主，喝到尿液呈淡黃色；避免飲酒，它會加重脫水。",
    "pt": "Descanse bastante e beba mais líquidos, principalmente água, o suficiente para a urina ficar amarelo-clara; evite álcool, que pode piorar a desidratação.",
    "de": "Ruhen Sie sich viel aus und trinken Sie mehr, vor allem Wasser, so viel, dass der Urin hellgelb ist; vermeiden Sie Alkohol, der Austrocknung verschlimmern kann.",
    "it": "Riposate molto e bevete più liquidi, soprattutto acqua, quanto basta perché l'urina sia giallo pallido; evitate l'alcol, che può peggiorare la disidratazione."
   }
  },
  {
   "lvl": 1,
   "src": "NHS Inform — Fever in adults",
   "text": {
    "ja": "薄くゆったりした服を着て、部屋を暑くしすぎず、厚着をしないようにしましょう。",
    "en": "Wear loose, comfortable clothing, keep the room from getting too warm, and do not wear too many layers.",
    "ko": "헐렁하고 편안한 옷을 입고 방을 너무 덥지 않게 하며 옷을 너무 많이 겹쳐 입지 마세요.",
    "es": "Use ropa suelta y cómoda, mantenga la habitación sin demasiado calor y no se ponga demasiadas capas.",
    "fr": "Portez des vêtements amples et confortables, évitez une pièce trop chaude et ne mettez pas trop de couches.",
    "zh": "穿宽松舒适的衣服，保持房间不要过热，不要穿太多层。",
    "zht": "穿寬鬆舒適的衣服，保持房間不要過熱，不要穿太多層。",
    "pt": "Use roupas soltas e confortáveis, mantenha o quarto sem calor excessivo e não use camadas demais.",
    "de": "Tragen Sie lockere, bequeme Kleidung, halten Sie den Raum nicht zu warm und ziehen Sie nicht zu viele Schichten an.",
    "it": "Indossate abiti larghi e comodi, non rendete la stanza troppo calda e non mettete troppi strati."
   }
  },
  {
   "lvl": 3,
   "src": "NICE guideline — Fever in under 5s; NHS Inform — Fever in adults",
   "text": {
    "ja": "冷たい風呂や氷で体を冷やす方法は広く信じられていますが、推奨される根拠は確立しておらず、震えでかえってつらくなることがあります。",
    "en": "Cooling the body with cold baths or ice is widely believed to help, but evidence to recommend it is not established and shivering can make you feel worse.",
    "ko": "찬물 목욕이나 얼음으로 몸을 식히는 방법은 널리 믿어지지만 권할 근거는 확립되지 않았고 떨림으로 오히려 더 힘들 수 있습니다.",
    "es": "Enfriar el cuerpo con baños fríos o hielo es una creencia extendida, pero la evidencia para recomendarlo no está establecida y los escalofríos pueden hacerle sentir peor.",
    "fr": "Refroidir le corps avec des bains froids ou de la glace est une croyance répandue, mais les preuves pour le recommander ne sont pas établies et les frissons peuvent aggraver le malaise.",
    "zh": "用冷水浴或冰块给身体降温广为流传，但推荐它的证据尚未确立，寒战反而会让人更难受。",
    "zht": "用冷水浴或冰塊給身體降溫廣為流傳，但推薦它的證據尚未確立，寒戰反而會讓人更難受。",
    "pt": "Resfriar o corpo com banhos frios ou gelo é uma crença difundida, mas a evidência para recomendá-lo não está estabelecida e os calafrios podem piorar o mal-estar.",
    "de": "Den Körper mit kalten Bädern oder Eis zu kühlen ist weit verbreitet, aber die Evidenz dafür ist nicht gesichert und Zittern kann das Befinden verschlechtern.",
    "it": "Raffreddare il corpo con bagni freddi o ghiaccio è una credenza diffusa, ma le prove per raccomandarlo non sono stabilite e i brividi possono farvi stare peggio."
   }
  }
 ],
 "allergy": [
  {
   "lvl": 1,
   "src": "NHS — Hay fever",
   "text": {
    "ja": "花粉が多い時は窓やドアをできるだけ閉め、屋外での時間を控え、草の上を歩いたり草刈りをしたりしないようにしましょう。",
    "en": "When pollen is high, keep windows and doors shut as much as possible, spend less time outside, and avoid walking on or cutting grass.",
    "ko": "꽃가루가 많을 때는 창문과 문을 최대한 닫고 야외 시간을 줄이며 잔디 위를 걷거나 잔디를 깎지 마세요.",
    "es": "Cuando el polen sea alto, mantenga ventanas y puertas cerradas lo más posible, pase menos tiempo fuera y evite caminar sobre el césped o cortarlo.",
    "fr": "Quand le pollen est élevé, gardez fenêtres et portes fermées autant que possible, passez moins de temps dehors et évitez de marcher sur l'herbe ou de la tondre.",
    "zh": "花粉多时尽量关好门窗，减少户外时间，避免在草地上行走或割草。",
    "zht": "花粉多時盡量關好門窗，減少戶外時間，避免在草地上行走或割草。",
    "pt": "Quando o pólen estiver alto, mantenha janelas e portas fechadas o máximo possível, passe menos tempo fora e evite andar na grama ou cortá-la.",
    "de": "Halten Sie bei hoher Pollenbelastung Fenster und Türen möglichst geschlossen, verbringen Sie weniger Zeit draußen und vermeiden Sie Gehen auf oder Mähen von Gras.",
    "it": "Quando il polline è alto, tenete finestre e porte chiuse il più possibile, state meno tempo fuori ed evitate di camminare sull'erba o tagliarla."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Hay fever",
   "text": {
    "ja": "外出後はシャワーを浴びて着替え、花粉を洗い流しましょう。洗濯物は外に干さないようにしましょう。",
    "en": "After being outside, shower and change your clothes to wash pollen off, and do not dry clothes outside where they can catch pollen.",
    "ko": "외출 후에는 샤워하고 옷을 갈아입어 꽃가루를 씻어내세요. 빨래는 꽃가루가 붙을 수 있는 밖에 널지 마세요.",
    "es": "Después de estar fuera, dúchese y cámbiese de ropa para quitarse el polen, y no seque la ropa fuera, donde puede captar polen.",
    "fr": "Après être sorti, douchez-vous et changez de vêtements pour enlever le pollen, et ne séchez pas le linge dehors où il peut capter du pollen.",
    "zh": "外出后淋浴并换衣服以洗去花粉，不要在户外晾衣服，以免沾上花粉。",
    "zht": "外出後淋浴並換衣服以洗去花粉，不要在戶外晾衣服，以免沾上花粉。",
    "pt": "Depois de sair, tome banho e troque de roupa para remover o pólen e não seque roupas fora, onde podem captar pólen.",
    "de": "Duschen Sie nach dem Draußensein und wechseln Sie die Kleidung, um Pollen abzuwaschen, und trocknen Sie Wäsche nicht draußen, wo sie Pollen fangen kann.",
    "it": "Dopo essere stati fuori, fate la doccia e cambiatevi per lavar via il polline e non stendete il bucato fuori, dove può raccogliere polline."
   }
  },
  {
   "lvl": 2,
   "src": "NHS — Hay fever",
   "text": {
    "ja": "鼻の周りにワセリンを塗ることや、ラップアラウンド型のサングラスは、花粉が鼻や目に入るのを減らす助けになることがあります。",
    "en": "Petroleum jelly around the nostrils and wraparound sunglasses may help reduce pollen reaching your nose and eyes.",
    "ko": "콧구멍 주변에 바셀린을 바르거나 랩어라운드 선글라스를 쓰면 꽃가루가 코와 눈에 닿는 것을 줄이는 데 도움이 될 수 있습니다.",
    "es": "La vaselina alrededor de las fosas nasales y las gafas de sol envolventes pueden ayudar a reducir el polen que llega a la nariz y los ojos.",
    "fr": "La vaseline autour des narines et des lunettes de soleil enveloppantes peuvent aider à réduire le pollen atteignant le nez et les yeux.",
    "zh": "在鼻孔周围涂凡士林和戴环绕式太阳镜可能有助于减少花粉接触鼻子和眼睛。",
    "zht": "在鼻孔周圍塗凡士林和戴環繞式太陽鏡可能有助於減少花粉接觸鼻子和眼睛。",
    "pt": "Vaselina ao redor das narinas e óculos de sol envolventes podem ajudar a reduzir o pólen que chega ao nariz e aos olhos.",
    "de": "Vaseline um die Nasenlöcher und eine eng anliegende Sonnenbrille können helfen, Pollen von Nase und Augen fernzuhalten.",
    "it": "La vaselina intorno alle narici e occhiali da sole avvolgenti possono aiutare a ridurre il polline che raggiunge naso e occhi."
   }
  },
  {
   "lvl": 2,
   "src": "Cochrane review — Saline irrigation for allergic rhinitis",
   "text": {
    "ja": "生理食塩水の鼻洗浄はアレルギー性鼻炎の症状を和らげる可能性がありますが、証拠の確実性は低いです。滅菌水か煮沸後に冷ました水を使いましょう。",
    "en": "Saline nasal irrigation may ease allergic rhinitis symptoms, but certainty of evidence is low; use sterile or previously boiled, cooled water.",
    "ko": "생리식염수 코 세척은 알레르기 비염 증상을 완화할 수 있지만 근거의 확실성은 낮습니다. 멸균수나 끓인 뒤 식힌 물을 사용하세요.",
    "es": "La irrigación nasal salina puede aliviar los síntomas de la rinitis alérgica, pero la certeza de la evidencia es baja; use agua estéril o hervida y enfriada.",
    "fr": "L'irrigation nasale saline peut soulager les symptômes de la rhinite allergique, mais la certitude des preuves est faible ; utilisez de l'eau stérile ou bouillie puis refroidie.",
    "zh": "盐水洗鼻可能缓解过敏性鼻炎症状，但证据确切性低；请使用无菌水或煮沸后冷却的水。",
    "zht": "鹽水洗鼻可能緩解過敏性鼻炎症狀，但證據確切性低；請使用無菌水或煮沸後冷卻的水。",
    "pt": "A irrigação nasal salina pode aliviar os sintomas da rinite alérgica, mas a certeza da evidência é baixa; use água estéril ou fervida e resfriada.",
    "de": "Salzhaltige Nasenspülung kann Symptome allergischer Rhinitis lindern, die Evidenzsicherheit ist aber niedrig; verwenden Sie steriles oder abgekochtes, abgekühltes Wasser.",
    "it": "L'irrigazione nasale salina può alleviare i sintomi della rinite allergica, ma la certezza delle prove è bassa; usate acqua sterile o bollita e raffreddata."
   },
   "art": "nasal-rinse"
  }
 ],
 "hoarseness": [
  {
   "lvl": 1,
   "src": "NHS ENT voice care leaflets — Dysphonia / Voice care",
   "text": {
    "ja": "声を休め、叫んだり大声で話したりしないようにしましょう。ささやき声も声帯に負担がかかるため避けましょう。",
    "en": "Rest your voice and avoid shouting or speaking loudly; also avoid whispering, which can strain the vocal cords.",
    "ko": "목소리를 쉬게 하고 소리 지르거나 크게 말하지 마세요. 속삭임도 성대에 부담이 되므로 피하세요.",
    "es": "Descanse la voz y evite gritar o hablar alto; evite también susurrar, que puede forzar las cuerdas vocales.",
    "fr": "Reposez votre voix et évitez de crier ou de parler fort ; évitez aussi de chuchoter, ce qui peut forcer les cordes vocales.",
    "zh": "让嗓子休息，避免喊叫或大声说话；也要避免耳语，它会使声带紧张。",
    "zht": "讓嗓子休息，避免喊叫或大聲說話；也要避免耳語，它會使聲帶緊張。",
    "pt": "Descanse a voz e evite gritar ou falar alto; evite também sussurrar, o que pode forçar as cordas vocais.",
    "de": "Schonen Sie Ihre Stimme und vermeiden Sie Schreien oder lautes Sprechen; vermeiden Sie auch Flüstern, das die Stimmbänder belastet.",
    "it": "Riposate la voce ed evitate di urlare o parlare ad alta voce; evitate anche di sussurrare, che può affaticare le corde vocali."
   }
  },
  {
   "lvl": 1,
   "src": "NHS ENT voice care leaflets — Dysphonia / Voice care",
   "text": {
    "ja": "水を十分に飲み、煙や乾燥した空気などの刺激を避けましょう。",
    "en": "Drink plenty of water and avoid irritants such as smoke and dry air.",
    "ko": "물을 충분히 마시고 연기나 건조한 공기 같은 자극을 피하세요.",
    "es": "Beba mucha agua y evite irritantes como el humo y el aire seco.",
    "fr": "Buvez beaucoup d'eau et évitez les irritants comme la fumée et l'air sec.",
    "zh": "多喝水，避免烟雾和干燥空气等刺激物。",
    "zht": "多喝水，避免煙霧和乾燥空氣等刺激物。",
    "pt": "Beba muita água e evite irritantes como fumaça e ar seco.",
    "de": "Trinken Sie viel Wasser und vermeiden Sie Reizstoffe wie Rauch und trockene Luft.",
    "it": "Bevete molta acqua ed evitate irritanti come fumo e aria secca."
   }
  },
  {
   "lvl": 1,
   "src": "NHS ENT voice care leaflets — Voice care",
   "text": {
    "ja": "咳払いを繰り返さないようにしましょう。代わりに水を一口飲むか、強く飲み込むようにしましょう。",
    "en": "Avoid repeatedly clearing your throat; instead take a sip of water or swallow hard.",
    "ko": "목청을 반복해서 가다듬지 마세요. 대신 물을 한 모금 마시거나 세게 삼키세요.",
    "es": "Evite carraspear repetidamente; en su lugar beba un sorbo de agua o trague con fuerza.",
    "fr": "Évitez de vous racler la gorge sans cesse ; buvez plutôt une gorgée d'eau ou avalez fort.",
    "zh": "避免反复清嗓子；改为喝一口水或用力吞咽。",
    "zht": "避免反覆清嗓子；改為喝一口水或用力吞嚥。",
    "pt": "Evite pigarrear repetidamente; em vez disso, beba um gole de água ou engula com força.",
    "de": "Vermeiden Sie wiederholtes Räuspern; trinken Sie stattdessen einen Schluck Wasser oder schlucken Sie kräftig.",
    "it": "Evitate di schiarirvi la voce di continuo; bevete invece un sorso d'acqua o deglutite con forza."
   }
  },
  {
   "lvl": 2,
   "src": "NHS ENT voice care leaflets — Voice care; Cochrane review — Heated humidified air",
   "text": {
    "ja": "蒸気吸入はのどの乾燥を潤す方法として使われますが、効果の証拠は限られています。熱湯のやけどに注意しましょう。",
    "en": "Steam inhalation is used to moisten a dry throat, but evidence of benefit is limited; take care to avoid scalds from hot water.",
    "ko": "증기 흡입은 마른 목을 촉촉하게 하는 방법으로 쓰이지만 효과의 근거는 제한적입니다. 뜨거운 물에 의한 화상에 주의하세요.",
    "es": "La inhalación de vapor se usa para humedecer la garganta seca, pero la evidencia de beneficio es limitada; tenga cuidado con las quemaduras por agua caliente.",
    "fr": "L'inhalation de vapeur est utilisée pour humidifier une gorge sèche, mais les preuves de bénéfice sont limitées ; attention aux brûlures par l'eau chaude.",
    "zh": "吸入蒸汽常用于润湿干燥的喉咙，但有益证据有限；注意避免热水烫伤。",
    "zht": "吸入蒸汽常用於潤濕乾燥的喉嚨，但有益證據有限；注意避免熱水燙傷。",
    "pt": "A inalação de vapor é usada para umidificar a garganta seca, mas a evidência de benefício é limitada; tome cuidado com queimaduras por água quente.",
    "de": "Dampfinhalation wird genutzt, um einen trockenen Hals zu befeuchten, der Nutzen ist aber nur begrenzt belegt; Vorsicht vor Verbrühungen durch heißes Wasser.",
    "it": "L'inalazione di vapore è usata per umidificare la gola secca, ma le prove di beneficio sono limitate; fate attenzione alle ustioni da acqua calda."
   }
  }
 ],
 "badbreath": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Bad breath",
   "text": {
    "ja": "食後を含め、歯を丁寧に磨き、舌も優しく磨いて細菌を取り除きましょう。",
    "en": "Brush your teeth thoroughly, including after eating, and gently brush your tongue to remove bacteria.",
    "ko": "식후를 포함해 이를 꼼꼼히 닦고 혀도 부드럽게 닦아 세균을 제거하세요.",
    "es": "Cepíllese bien los dientes, también después de comer, y cepille suavemente la lengua para eliminar bacterias.",
    "fr": "Brossez-vous bien les dents, y compris après les repas, et brossez doucement la langue pour éliminer les bactéries.",
    "zh": "彻底刷牙，包括饭后，并轻轻刷舌头以去除细菌。",
    "zht": "徹底刷牙，包括飯後，並輕輕刷舌頭以去除細菌。",
    "pt": "Escove bem os dentes, inclusive após comer, e escove suavemente a língua para remover bactérias.",
    "de": "Putzen Sie Ihre Zähne gründlich, auch nach dem Essen, und bürsten Sie sanft die Zunge, um Bakterien zu entfernen.",
    "it": "Lavatevi bene i denti, anche dopo i pasti, e spazzolate delicatamente la lingua per rimuovere i batteri."
   },
   "art": "toothbrush"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Bad breath",
   "text": {
    "ja": "デンタルフロスを少なくとも1日1回使い、歯の間の食べかすや歯垢を取り除きましょう。",
    "en": "Use dental floss at least once a day to remove food particles and plaque between the teeth.",
    "ko": "치실을 하루에 최소 한 번 사용해 치아 사이의 음식물과 치태를 제거하세요.",
    "es": "Use hilo dental al menos una vez al día para eliminar restos de comida y placa entre los dientes.",
    "fr": "Utilisez du fil dentaire au moins une fois par jour pour enlever les restes alimentaires et la plaque entre les dents.",
    "zh": "每天至少使用一次牙线，去除牙缝中的食物残渣和牙菌斑。",
    "zht": "每天至少使用一次牙線，去除牙縫中的食物殘渣和牙菌斑。",
    "pt": "Use fio dental pelo menos uma vez ao dia para remover restos de comida e placa entre os dentes.",
    "de": "Verwenden Sie mindestens einmal täglich Zahnseide, um Speisereste und Plaque zwischen den Zähnen zu entfernen.",
    "it": "Usate il filo interdentale almeno una volta al giorno per rimuovere residui di cibo e placca tra i denti."
   },
   "art": "floss"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Bad breath",
   "text": {
    "ja": "水を十分に飲み、口を潤しましょう。無糖のガムや飴は唾液を増やす助けになります。",
    "en": "Drink plenty of water to keep your mouth moist; sugar-free gum or sweets can help increase saliva.",
    "ko": "물을 충분히 마셔 입을 촉촉하게 유지하세요. 무설탕 껌이나 사탕은 침을 늘리는 데 도움이 됩니다.",
    "es": "Beba mucha agua para mantener la boca húmeda; el chicle o los caramelos sin azúcar pueden ayudar a aumentar la saliva.",
    "fr": "Buvez beaucoup d'eau pour garder la bouche humide ; les gommes ou bonbons sans sucre peuvent aider à augmenter la salive.",
    "zh": "多喝水保持口腔湿润；无糖口香糖或糖果有助于增加唾液。",
    "zht": "多喝水保持口腔濕潤；無糖口香糖或糖果有助於增加唾液。",
    "pt": "Beba muita água para manter a boca úmida; goma ou balas sem açúcar podem ajudar a aumentar a saliva.",
    "de": "Trinken Sie viel Wasser, um den Mund feucht zu halten; zuckerfreier Kaugummi oder Bonbons können den Speichelfluss anregen.",
    "it": "Bevete molta acqua per mantenere la bocca umida; gomme o caramelle senza zucchero possono aiutare ad aumentare la saliva."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Bad breath",
   "text": {
    "ja": "タバコを避け、入れ歯やマウスガードを使っている場合は毎日丁寧に清掃しましょう。",
    "en": "Avoid tobacco, and if you wear dentures or a mouth guard, clean them thoroughly every day.",
    "ko": "담배를 피하고 틀니나 마우스가드를 사용한다면 매일 꼼꼼히 청소하세요.",
    "es": "Evite el tabaco y, si usa dentadura postiza o protector bucal, límpielos bien cada día.",
    "fr": "Évitez le tabac et, si vous portez un dentier ou un protège-dents, nettoyez-les soigneusement chaque jour.",
    "zh": "避免烟草；如果佩戴假牙或护齿器，每天彻底清洁。",
    "zht": "避免煙草；如果佩戴假牙或護齒器，每天徹底清潔。",
    "pt": "Evite tabaco e, se usar dentadura ou protetor bucal, limpe-os bem todos os dias.",
    "de": "Vermeiden Sie Tabak und reinigen Sie Zahnprothesen oder Mundschutz täglich gründlich, falls Sie solche tragen.",
    "it": "Evitate il tabacco e, se portate dentiere o paradenti, puliteli accuratamente ogni giorno."
   }
  }
 ],
 "drymouth": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Dry mouth",
   "text": {
    "ja": "日中に水や無糖の飲み物をこまめに飲み、食事中にも水を飲んで噛んだり飲み込んだりしやすくしましょう。",
    "en": "Sip water or sugar-free drinks through the day, and drink water with meals to make chewing and swallowing easier.",
    "ko": "낮 동안 물이나 무설탕 음료를 자주 마시고 식사 중에도 물을 마셔 씹고 삼키기 쉽게 하세요.",
    "es": "Beba agua o bebidas sin azúcar a sorbos durante el día y beba agua con las comidas para masticar y tragar más fácilmente.",
    "fr": "Buvez de l'eau ou des boissons sans sucre par petites gorgées dans la journée, et buvez de l'eau aux repas pour mâcher et avaler plus facilement.",
    "zh": "白天小口喝水或无糖饮料，吃饭时也喝水，以便更容易咀嚼和吞咽。",
    "zht": "白天小口喝水或無糖飲料，吃飯時也喝水，以便更容易咀嚼和吞嚥。",
    "pt": "Beba água ou bebidas sem açúcar em pequenos goles ao longo do dia e beba água às refeições para mastigar e engolir mais facilmente.",
    "de": "Trinken Sie tagsüber schluckweise Wasser oder zuckerfreie Getränke und Wasser zu den Mahlzeiten, um Kauen und Schlucken zu erleichtern.",
    "it": "Bevete acqua o bevande senza zucchero a piccoli sorsi durante il giorno e acqua ai pasti per masticare e deglutire più facilmente."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Dry mouth",
   "text": {
    "ja": "無糖のガムを噛むか無糖の飴をなめると、唾液の分泌が促されることがあります。",
    "en": "Chewing sugar-free gum or sucking sugar-free sweets may stimulate saliva flow.",
    "ko": "무설탕 껌을 씹거나 무설탕 사탕을 빨면 침 분비가 촉진될 수 있습니다.",
    "es": "Masticar chicle sin azúcar o chupar caramelos sin azúcar puede estimular el flujo de saliva.",
    "fr": "Mâcher un chewing-gum sans sucre ou sucer des bonbons sans sucre peut stimuler la salive.",
    "zh": "嚼无糖口香糖或含无糖糖果可能促进唾液分泌。",
    "zht": "嚼無糖口香糖或含無糖糖果可能促進唾液分泌。",
    "pt": "Mascar chiclete sem açúcar ou chupar balas sem açúcar pode estimular o fluxo de saliva.",
    "de": "Zuckerfreien Kaugummi zu kauen oder zuckerfreie Bonbons zu lutschen kann den Speichelfluss anregen.",
    "it": "Masticare gomme senza zucchero o succhiare caramelle senza zucchero può stimolare la saliva."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Dry mouth",
   "text": {
    "ja": "カフェインやアルコール、タバコは口の乾燥を悪化させるため避け、アルコール入りの洗口液も避けましょう。",
    "en": "Avoid caffeine, alcohol and tobacco, which can worsen dryness, and avoid mouthwash containing alcohol.",
    "ko": "건조를 악화시킬 수 있는 카페인, 술, 담배를 피하고 알코올이 든 구강청결제도 피하세요.",
    "es": "Evite la cafeína, el alcohol y el tabaco, que pueden empeorar la sequedad, y evite enjuagues bucales con alcohol.",
    "fr": "Évitez la caféine, l'alcool et le tabac, qui peuvent aggraver la sécheresse, et évitez les bains de bouche contenant de l'alcool.",
    "zh": "避免咖啡因、酒精和烟草，它们会加重干燥，也要避免含酒精的漱口水。",
    "zht": "避免咖啡因、酒精和煙草，它們會加重乾燥，也要避免含酒精的漱口水。",
    "pt": "Evite cafeína, álcool e tabaco, que podem piorar a secura, e evite enxaguantes bucais com álcool.",
    "de": "Vermeiden Sie Koffein, Alkohol und Tabak, die Trockenheit verschlimmern können, sowie alkoholhaltige Mundspülungen.",
    "it": "Evitate caffeina, alcol e tabacco, che possono peggiorare la secchezza, ed evitate collutori contenenti alcol."
   }
  },
  {
   "lvl": 2,
   "src": "Mayo Clinic — Dry mouth",
   "text": {
    "ja": "口ではなく鼻で呼吸し、夜間の空気が乾燥する場合は部屋の加湿器を使うと、乾燥が和らぐことがあります。",
    "en": "Breathe through your nose rather than your mouth, and using a room humidifier at night may help if the air is dry.",
    "ko": "입이 아닌 코로 숨 쉬고 밤에 공기가 건조하면 방 가습기를 사용하는 것이 건조 완화에 도움이 될 수 있습니다.",
    "es": "Respire por la nariz en lugar de por la boca, y usar un humidificador en la habitación por la noche puede ayudar si el aire es seco.",
    "fr": "Respirez par le nez plutôt que par la bouche, et un humidificateur dans la chambre la nuit peut aider si l'air est sec.",
    "zh": "用鼻子而不是嘴呼吸；如果夜间空气干燥，使用房间加湿器可能有助于缓解干燥。",
    "zht": "用鼻子而不是嘴呼吸；如果夜間空氣乾燥，使用房間加濕器可能有助於緩解乾燥。",
    "pt": "Respire pelo nariz em vez da boca, e usar um umidificador no quarto à noite pode ajudar se o ar estiver seco.",
    "de": "Atmen Sie durch die Nase statt durch den Mund; ein Raumluftbefeuchter nachts kann bei trockener Luft helfen.",
    "it": "Respirate con il naso invece che con la bocca; un umidificatore in camera di notte può aiutare se l'aria è secca."
   }
  }
 ],
 "earwax": [
  {
   "lvl": 1,
   "src": "NHS — Earwax build-up",
   "text": {
    "ja": "耳垢は通常自然に出てきます。詰まっている場合は、オリーブ油などの点耳で柔らかくする方法が勧められますが、鼓膜に穴がある場合は点耳しないでください。",
    "en": "Earwax usually falls out on its own; if it blocks the ear, olive oil drops to soften it are recommended, but do not use drops if you have a perforated eardrum.",
    "ko": "귀지는 보통 저절로 나옵니다. 귀를 막고 있다면 올리브 오일 점이로 부드럽게 하는 방법이 권장되지만 고막에 구멍이 있으면 점이하지 마세요.",
    "es": "La cera suele salir sola; si bloquea el oído, se recomiendan gotas de aceite de oliva para ablandarla, pero no use gotas si tiene el tímpano perforado.",
    "fr": "Le cérumen sort habituellement seul ; s'il bouche l'oreille, des gouttes d'huile d'olive pour le ramollir sont recommandées, mais n'utilisez pas de gouttes si le tympan est perforé.",
    "zh": "耳垢通常会自行排出；如果堵塞耳朵，建议用橄榄油滴耳软化，但鼓膜穿孔时不要滴耳。",
    "zht": "耳垢通常會自行排出；如果堵塞耳朵，建議用橄欖油滴耳軟化，但鼓膜穿孔時不要滴耳。",
    "pt": "A cera geralmente sai sozinha; se bloquear o ouvido, recomendam-se gotas de azeite para amolecê-la, mas não use gotas se tiver o tímpano perfurado.",
    "de": "Ohrenschmalz fällt meist von selbst heraus; verstopft es das Ohr, werden Olivenöltropfen zum Aufweichen empfohlen, aber keine Tropfen bei perforiertem Trommelfell.",
    "it": "Il cerume di solito esce da solo; se blocca l'orecchio, si raccomandano gocce di olio d'oliva per ammorbidirlo, ma non usate gocce se il timpano è perforato."
   },
   "art": "ear-drops"
  },
  {
   "lvl": 1,
   "src": "NHS — Earwax build-up",
   "text": {
    "ja": "綿棒や指などの物を耳に入れて耳垢を取ろうとしないでください。奥へ押し込んで悪化させます。",
    "en": "Do not use cotton buds, fingers or other objects to try to remove earwax; this pushes it in and makes it worse.",
    "ko": "면봉이나 손가락 등 물건을 귀에 넣어 귀지를 빼내려 하지 마세요. 안으로 밀어 넣어 악화시킵니다.",
    "es": "No use bastoncillos, dedos u otros objetos para intentar quitar la cera; la empuja hacia dentro y lo empeora.",
    "fr": "N'utilisez pas de cotons-tiges, de doigts ou d'autres objets pour retirer le cérumen ; cela l'enfonce et aggrave le problème.",
    "zh": "不要用棉签、手指或其他物品试图掏耳垢；这会把它推得更深并使情况更糟。",
    "zht": "不要用棉籤、手指或其他物品試圖掏耳垢；這會把它推得更深並使情況更糟。",
    "pt": "Não use cotonetes, dedos ou outros objetos para tentar remover a cera; isso a empurra para dentro e piora.",
    "de": "Verwenden Sie keine Wattestäbchen, Finger oder andere Gegenstände, um Ohrenschmalz zu entfernen; das schiebt es hinein und verschlimmert es.",
    "it": "Non usate cotton fioc, dita o altri oggetti per rimuovere il cerume; lo spinge dentro e peggiora la situazione."
   }
  },
  {
   "lvl": 3,
   "src": "NHS — Earwax build-up",
   "text": {
    "ja": "イヤーキャンドルや耳用吸引器で耳垢が取れるという根拠は確立していません。NHSは効果の証拠はないとしています。",
    "en": "Evidence that ear candles or ear vacuums remove earwax is not established; the NHS states there is no evidence they work.",
    "ko": "이어캔들이나 귀 흡입기로 귀지가 제거된다는 근거는 확립되지 않았습니다. NHS는 효과가 있다는 증거가 없다고 밝힙니다.",
    "es": "La evidencia de que las velas óticas o los aspiradores de oído eliminen la cera no está establecida; el NHS afirma que no hay evidencia de que funcionen.",
    "fr": "La preuve que les bougies d'oreille ou les aspirateurs auriculaires retirent le cérumen n'est pas établie ; le NHS indique qu'il n'y a aucune preuve de leur efficacité.",
    "zh": "耳烛或耳部吸尘器能去除耳垢的证据尚未确立；NHS表示没有证据表明它们有效。",
    "zht": "耳燭或耳部吸塵器能去除耳垢的證據尚未確立；NHS表示沒有證據表明它們有效。",
    "pt": "A evidência de que velas de ouvido ou aspiradores removam a cera não está estabelecida; o NHS afirma que não há evidência de que funcionem.",
    "de": "Dass Ohrkerzen oder Ohrsauger Ohrenschmalz entfernen, ist nicht gesichert; der NHS sagt, es gebe keinen Nachweis, dass sie wirken.",
    "it": "Le prove che candele auricolari o aspiratori rimuovano il cerume non sono stabilite; l'NHS afferma che non ci sono prove che funzionino."
   }
  }
 ],
 "snoring": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Snoring",
   "text": {
    "ja": "仰向けではなく横向きに寝ると、舌がのどを塞ぎにくくなり、いびきが減ることがあります。",
    "en": "Sleeping on your side rather than your back may reduce snoring, as the tongue is less likely to block the throat.",
    "ko": "똑바로 누워 자는 것보다 옆으로 누워 자면 혀가 목을 막을 가능성이 줄어들어 코골이가 줄 수 있습니다.",
    "es": "Dormir de lado en lugar de boca arriba puede reducir los ronquidos, ya que es menos probable que la lengua bloquee la garganta.",
    "fr": "Dormir sur le côté plutôt que sur le dos peut réduire les ronflements, la langue risquant moins de bloquer la gorge.",
    "zh": "侧睡而不是仰睡可能减少打鼾，因为舌头不太容易堵塞喉咙。",
    "zht": "側睡而不是仰睡可能減少打鼾，因為舌頭不太容易堵塞喉嚨。",
    "pt": "Dormir de lado em vez de costas pode reduzir o ronco, pois a língua tem menos chance de bloquear a garganta.",
    "de": "Auf der Seite statt auf dem Rücken zu schlafen kann Schnarchen verringern, da die Zunge den Rachen weniger leicht blockiert.",
    "it": "Dormire su un fianco invece che sulla schiena può ridurre il russamento, perché la lingua blocca meno facilmente la gola."
   },
   "art": "side-sleep"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Snoring",
   "text": {
    "ja": "就寝直前の飲酒や鎮静作用のあるものを避け、十分な睡眠を取りましょう。",
    "en": "Avoid alcohol close to bedtime and sedating substances, and get enough sleep.",
    "ko": "취침 직전의 음주나 진정 작용이 있는 것을 피하고 충분히 주무세요.",
    "es": "Evite el alcohol cerca de la hora de dormir y las sustancias sedantes, y duerma lo suficiente.",
    "fr": "Évitez l'alcool juste avant le coucher et les substances sédatives, et dormez suffisamment.",
    "zh": "避免在临睡前饮酒和使用镇静类物质，并保证充足睡眠。",
    "zht": "避免在臨睡前飲酒和使用鎮靜類物質，並保證充足睡眠。",
    "pt": "Evite álcool perto da hora de dormir e substâncias sedativas, e durma o suficiente.",
    "de": "Vermeiden Sie Alkohol kurz vor dem Schlafengehen und beruhigende Substanzen, und schlafen Sie ausreichend.",
    "it": "Evitate l'alcol poco prima di dormire e le sostanze sedative, e dormite a sufficienza."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Snoring",
   "text": {
    "ja": "体重が多めの場合は減量が、鼻づまりがある場合はその対処が、いびきの軽減につながることがあります。",
    "en": "If you are overweight, losing weight may help reduce snoring, as may treating nasal congestion if present.",
    "ko": "과체중이라면 체중을 줄이는 것이, 코막힘이 있다면 그에 대처하는 것이 코골이 감소에 도움이 될 수 있습니다.",
    "es": "Si tiene sobrepeso, perder peso puede ayudar a reducir los ronquidos, al igual que tratar la congestión nasal si la hay.",
    "fr": "En cas de surpoids, perdre du poids peut aider à réduire les ronflements, tout comme traiter une congestion nasale si elle est présente.",
    "zh": "如果超重，减重可能有助于减少打鼾；如有鼻塞，处理鼻塞也可能有帮助。",
    "zht": "如果超重，減重可能有助於減少打鼾；如有鼻塞，處理鼻塞也可能有幫助。",
    "pt": "Se estiver acima do peso, perder peso pode ajudar a reduzir o ronco, assim como tratar a congestão nasal, se houver.",
    "de": "Bei Übergewicht kann Abnehmen Schnarchen verringern, ebenso die Behandlung einer verstopften Nase, falls vorhanden.",
    "it": "Se siete in sovrappeso, perdere peso può aiutare a ridurre il russamento, così come trattare la congestione nasale se presente."
   }
  },
  {
   "lvl": 2,
   "src": "Mayo Clinic — Snoring",
   "text": {
    "ja": "鼻に貼るストリップは鼻の通りを広げ、一部の人ではいびきを和らげることがありますが、効果には個人差があります。",
    "en": "Nasal strips may widen the nasal passage and ease snoring in some people, but effects vary.",
    "ko": "코에 붙이는 스트립은 콧길을 넓혀 일부 사람에게는 코골이를 완화할 수 있지만 효과는 개인차가 있습니다.",
    "es": "Las tiras nasales pueden ensanchar el paso nasal y aliviar los ronquidos en algunas personas, pero los efectos varían.",
    "fr": "Les bandelettes nasales peuvent élargir le passage nasal et soulager les ronflements chez certaines personnes, mais les effets varient.",
    "zh": "鼻贴可能拓宽鼻腔通道，缓解部分人的打鼾，但效果因人而异。",
    "zht": "鼻貼可能拓寬鼻腔通道，緩解部分人的打鼾，但效果因人而異。",
    "pt": "Tiras nasais podem alargar a passagem nasal e aliviar o ronco em algumas pessoas, mas os efeitos variam.",
    "de": "Nasenpflaster können den Nasengang erweitern und bei manchen Menschen Schnarchen lindern, die Wirkung ist aber unterschiedlich.",
    "it": "I cerotti nasali possono allargare il passaggio nasale e alleviare il russamento in alcune persone, ma gli effetti variano."
   },
   "art": "nasal-strip"
  }
 ],
 "stomachache": [
  {
   "lvl": 1,
   "src": "NHS — Stomach ache",
   "text": {
    "ja": "お腹に湯たんぽなどの温かさを当てたり温かいお風呂に入ったりすると、けいれん性の痛みが和らぐことがあります（やけどに注意）。",
    "en": "Applying warmth, such as a hot water bottle, or taking a warm bath may ease cramping pain; take care not to scald yourself.",
    "ko": "온찜질팩을 배에 대거나 따뜻한 목욕을 하면 경련성 통증이 완화될 수 있습니다. 화상에 주의하세요.",
    "es": "Aplicar calor, como una bolsa de agua caliente, o darse un baño templado puede aliviar el dolor tipo cólico; tenga cuidado de no quemarse.",
    "fr": "Appliquer une source de chaleur, comme une bouillotte, ou prendre un bain chaud peut soulager les crampes ; attention à ne pas vous brûler.",
    "zh": "在腹部热敷（如热水袋）或洗温水澡可能缓解痉挛性疼痛；请注意不要烫伤。",
    "zht": "在腹部熱敷（如熱水袋）或洗溫水澡可能緩解痙攣性疼痛；請注意不要燙傷。",
    "pt": "Aplicar calor, como uma bolsa de água quente, ou tomar um banho morno pode aliviar a dor em cólica; cuidado para não se queimar.",
    "de": "Wärme, etwa eine Wärmflasche, oder ein warmes Bad kann krampfartige Schmerzen lindern; achten Sie darauf, sich nicht zu verbrühen.",
    "it": "Applicare calore, ad esempio una borsa dell'acqua calda, o fare un bagno caldo può alleviare i dolori crampiformi; attenzione a non scottarsi."
   },
   "art": "heat-abdomen"
  },
  {
   "lvl": 1,
   "src": "NHS — Stomach ache",
   "text": {
    "ja": "水などの透明な飲み物を少しずつこまめに飲んで、水分を保ちましょう。",
    "en": "Sip clear fluids such as water little and often to stay hydrated.",
    "ko": "물과 같은 맑은 음료를 조금씩 자주 마셔 수분을 유지하세요.",
    "es": "Beba líquidos claros como agua a sorbos pequeños y frecuentes para mantenerse hidratado.",
    "fr": "Buvez des liquides clairs comme de l'eau, par petites gorgées fréquentes, pour rester hydraté.",
    "zh": "小口频繁地喝水等清淡液体，以保持水分。",
    "zht": "小口頻繁地喝水等清淡液體，以保持水分。",
    "pt": "Beba líquidos claros, como água, em pequenos goles frequentes para se manter hidratado.",
    "de": "Trinken Sie klare Flüssigkeiten wie Wasser in kleinen, häufigen Schlucken, um hydriert zu bleiben.",
    "it": "Beva liquidi chiari come l'acqua a piccoli sorsi frequenti per mantenersi idratato."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Stomach ache",
   "text": {
    "ja": "痛みが落ち着くまでは脂っこい・辛い食事、アルコール、コーヒー、炭酸飲料を控え、食べられる時は少量のあっさりした食事にしましょう。",
    "en": "Until pain settles, avoid fatty or spicy food, alcohol, coffee and fizzy drinks, and eat small plain meals when you feel able.",
    "ko": "통증이 가라앉을 때까지 기름지거나 매운 음식, 술, 커피, 탄산음료를 피하고, 먹을 수 있을 때는 소량의 담백한 식사를 하세요.",
    "es": "Hasta que ceda el dolor, evite comidas grasas o picantes, alcohol, café y bebidas con gas, y coma comidas ligeras en poca cantidad cuando pueda.",
    "fr": "Jusqu'à ce que la douleur s'atténue, évitez les aliments gras ou épicés, l'alcool, le café et les boissons gazeuses, et prenez de petits repas simples quand vous le pouvez.",
    "zh": "疼痛缓解前，避免油腻或辛辣食物、酒精、咖啡和碳酸饮料；能吃时少量吃清淡食物。",
    "zht": "疼痛緩解前，避免油膩或辛辣食物、酒精、咖啡和碳酸飲料；能吃時少量吃清淡食物。",
    "pt": "Até a dor passar, evite alimentos gordurosos ou picantes, álcool, café e refrigerantes, e coma refeições leves em pequena quantidade quando conseguir.",
    "de": "Vermeiden Sie bis zum Abklingen fettige oder scharfe Speisen, Alkohol, Kaffee und Sprudelgetränke und essen Sie kleine, einfache Mahlzeiten, wenn es geht.",
    "it": "Finché il dolore non passa, eviti cibi grassi o piccanti, alcol, caffè e bevande gassate, e mangi piccoli pasti semplici quando se la sente."
   }
  }
 ],
 "heartburn": [
  {
   "lvl": 1,
   "src": "ACG guideline — GERD",
   "text": {
    "ja": "太り気味の場合は減量が逆流症状の改善に推奨されています。",
    "en": "If you are overweight, losing weight is recommended to improve reflux symptoms.",
    "ko": "과체중이라면 체중 감량이 역류 증상 개선에 권장됩니다.",
    "es": "Si tiene sobrepeso, se recomienda perder peso para mejorar los síntomas de reflujo.",
    "fr": "Si vous êtes en surpoids, perdre du poids est recommandé pour améliorer les symptômes de reflux.",
    "zh": "如果超重，建议减重以改善反流症状。",
    "zht": "如果過重，建議減重以改善逆流症狀。",
    "pt": "Se você está acima do peso, perder peso é recomendado para melhorar os sintomas de refluxo.",
    "de": "Bei Übergewicht wird Gewichtsabnahme zur Besserung der Refluxsymptome empfohlen.",
    "it": "Se è in sovrappeso, perdere peso è raccomandato per migliorare i sintomi da reflusso."
   }
  },
  {
   "lvl": 2,
   "src": "ACG guideline — GERD",
   "text": {
    "ja": "就寝の2〜3時間前までに食事を終えると夜間の症状が減る可能性が示唆されていますが、証拠の確実性は低いです。",
    "en": "Finishing meals 2–3 hours before bedtime may reduce night-time symptoms, but the certainty of evidence is low.",
    "ko": "취침 2~3시간 전에 식사를 마치면 야간 증상이 줄어들 수 있지만, 근거의 확실성은 낮습니다.",
    "es": "Terminar de comer 2–3 horas antes de acostarse puede reducir los síntomas nocturnos, pero la certeza de la evidencia es baja.",
    "fr": "Finir les repas 2 à 3 heures avant le coucher peut réduire les symptômes nocturnes, mais le niveau de preuve est faible.",
    "zh": "睡前2–3小时吃完饭可能减少夜间症状，但证据确定性较低。",
    "zht": "睡前2–3小時吃完飯可能減少夜間症狀，但證據確定性較低。",
    "pt": "Terminar as refeições 2–3 horas antes de dormir pode reduzir os sintomas noturnos, mas a certeza da evidência é baixa.",
    "de": "Mahlzeiten 2–3 Stunden vor dem Schlafengehen zu beenden kann nächtliche Symptome verringern, die Evidenz ist jedoch gering.",
    "it": "Finire i pasti 2–3 ore prima di coricarsi può ridurre i sintomi notturni, ma la certezza delle prove è bassa."
   }
  },
  {
   "lvl": 2,
   "src": "ACG guideline — GERD",
   "text": {
    "ja": "夜間に症状がある場合はベッドの頭側を高くすることが示唆されていますが、証拠の確実性は低いです（枕の重ね過ぎは避けましょう）。",
    "en": "Raising the head of the bed is suggested for night-time symptoms, but evidence certainty is low; avoid simply piling up pillows.",
    "ko": "야간 증상이 있으면 침대 머리 쪽을 높이는 것이 제안되지만 근거의 확실성은 낮습니다. 베개만 쌓는 것은 피하세요.",
    "es": "Elevar la cabecera de la cama se sugiere para los síntomas nocturnos, pero la certeza de la evidencia es baja; evite solo apilar almohadas.",
    "fr": "Surélever la tête du lit est suggéré pour les symptômes nocturnes, mais le niveau de preuve est faible ; évitez d'empiler simplement des oreillers.",
    "zh": "夜间有症状时建议抬高床头，但证据确定性较低；不要只是叠高枕头。",
    "zht": "夜間有症狀時建議抬高床頭，但證據確定性較低；不要只是疊高枕頭。",
    "pt": "Elevar a cabeceira da cama é sugerido para sintomas noturnos, mas a certeza da evidência é baixa; evite apenas empilhar travesseiros.",
    "de": "Bei nächtlichen Symptomen wird empfohlen, das Kopfende des Bettes zu erhöhen, die Evidenz ist jedoch gering; stapeln Sie nicht nur Kissen.",
    "it": "Sollevare la testata del letto è suggerito per i sintomi notturni, ma la certezza delle prove è bassa; eviti di accumulare solo cuscini."
   },
   "art": "bed-head-up"
  },
  {
   "lvl": 1,
   "src": "NHS — Heartburn and acid reflux",
   "text": {
    "ja": "食事は少量を回数多くし、自分の症状を悪化させる食べ物や飲み物を避けましょう。",
    "en": "Eat smaller, more frequent meals and avoid food and drink that trigger your symptoms.",
    "ko": "식사는 소량씩 자주 하고, 증상을 유발하는 음식과 음료를 피하세요.",
    "es": "Coma porciones más pequeñas y frecuentes y evite alimentos y bebidas que desencadenen sus síntomas.",
    "fr": "Prenez des repas plus petits et plus fréquents et évitez les aliments et boissons qui déclenchent vos symptômes.",
    "zh": "少量多餐，并避免会诱发症状的食物和饮料。",
    "zht": "少量多餐，並避免會誘發症狀的食物和飲料。",
    "pt": "Faça refeições menores e mais frequentes e evite alimentos e bebidas que desencadeiam seus sintomas.",
    "de": "Essen Sie kleinere, häufigere Mahlzeiten und meiden Sie Speisen und Getränke, die Ihre Symptome auslösen.",
    "it": "Faccia pasti più piccoli e frequenti ed eviti cibi e bevande che scatenano i suoi sintomi."
   }
  }
 ],
 "indigestion": [
  {
   "lvl": 1,
   "src": "NHS — Indigestion",
   "text": {
    "ja": "脂っこい・辛い・こってりした食事を控え、アルコールやお茶、コーヒー、コーラを減らしましょう。",
    "en": "Cut down on rich, spicy and fatty foods, and reduce alcohol, tea, coffee and cola.",
    "ko": "기름지고 맵고 진한 음식을 줄이고 술, 차, 커피, 콜라를 줄이세요.",
    "es": "Reduzca los alimentos ricos, picantes y grasos, y disminuya el alcohol, el té, el café y la cola.",
    "fr": "Réduisez les aliments riches, épicés et gras, ainsi que l'alcool, le thé, le café et le cola.",
    "zh": "减少油腻、辛辣和高脂肪食物，并减少酒精、茶、咖啡和可乐。",
    "zht": "減少油膩、辛辣和高脂肪食物，並減少酒精、茶、咖啡和可樂。",
    "pt": "Reduza alimentos ricos, picantes e gordurosos e diminua álcool, chá, café e cola.",
    "de": "Reduzieren Sie reichhaltige, scharfe und fettige Speisen sowie Alkohol, Tee, Kaffee und Cola.",
    "it": "Riduca cibi ricchi, piccanti e grassi, e riduca alcol, tè, caffè e cola."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Indigestion",
   "text": {
    "ja": "就寝の3〜4時間前は食事をしないようにしましょう。",
    "en": "Do not eat in the 3 to 4 hours before going to bed.",
    "ko": "취침 3~4시간 전에는 음식을 먹지 마세요.",
    "es": "No coma en las 3 o 4 horas antes de acostarse.",
    "fr": "Ne mangez pas dans les 3 à 4 heures avant le coucher.",
    "zh": "睡前3至4小时不要进食。",
    "zht": "睡前3至4小時不要進食。",
    "pt": "Não coma nas 3 a 4 horas antes de dormir.",
    "de": "Essen Sie 3 bis 4 Stunden vor dem Schlafengehen nichts mehr.",
    "it": "Non mangi nelle 3–4 ore prima di andare a letto."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Indigestion",
   "text": {
    "ja": "定期的に体を動かし、太り気味の場合は減量を目指しましょう。",
    "en": "Keep active and exercise regularly, and aim to lose weight if you are overweight.",
    "ko": "규칙적으로 활동하고 운동하며, 과체중이라면 체중 감량을 목표로 하세요.",
    "es": "Manténgase activo y haga ejercicio con regularidad, y procure perder peso si tiene sobrepeso.",
    "fr": "Restez actif et faites de l'exercice régulièrement, et cherchez à perdre du poids si vous êtes en surpoids.",
    "zh": "保持活动、定期运动；如超重，应争取减重。",
    "zht": "保持活動、定期運動；如過重，應爭取減重。",
    "pt": "Mantenha-se ativo e exercite-se regularmente, e procure perder peso se estiver acima do peso.",
    "de": "Bleiben Sie aktiv, bewegen Sie sich regelmäßig und nehmen Sie bei Übergewicht möglichst ab.",
    "it": "Si mantenga attivo e faccia esercizio regolarmente, e cerchi di perdere peso se è in sovrappeso."
   }
  }
 ],
 "bloating": [
  {
   "lvl": 1,
   "src": "NHS — Bloating",
   "text": {
    "ja": "定期的な運動は消化を助け、お腹の張りの予防や緩和に役立ちます。",
    "en": "Regular exercise improves digestion and can help prevent and relieve bloating.",
    "ko": "규칙적인 운동은 소화를 돕고 복부 팽만의 예방과 완화에 도움이 됩니다.",
    "es": "El ejercicio regular mejora la digestión y puede ayudar a prevenir y aliviar la hinchazón.",
    "fr": "L'exercice régulier améliore la digestion et peut aider à prévenir et soulager les ballonnements.",
    "zh": "定期运动可促进消化，有助于预防和缓解腹胀。",
    "zht": "定期運動可促進消化，有助於預防和緩解腹脹。",
    "pt": "O exercício regular melhora a digestão e pode ajudar a prevenir e aliviar o inchaço abdominal.",
    "de": "Regelmäßige Bewegung verbessert die Verdauung und kann Blähungen vorbeugen und lindern.",
    "it": "L'esercizio regolare migliora la digestione e può aiutare a prevenire e alleviare il gonfiore."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Bloating",
   "text": {
    "ja": "口を閉じてよく噛み、大量の食事ではなく少量を回数多く食べると、空気を飲み込みにくくなります。",
    "en": "Chew with your mouth closed and eat smaller, more frequent meals instead of large ones to swallow less air.",
    "ko": "입을 다물고 잘 씹고, 많은 양 대신 소량씩 자주 먹으면 공기 삼킴을 줄일 수 있습니다.",
    "es": "Mastique con la boca cerrada y coma porciones más pequeñas y frecuentes en lugar de comidas abundantes para tragar menos aire.",
    "fr": "Mâchez la bouche fermée et prenez des repas plus petits et fréquents plutôt que copieux pour avaler moins d'air.",
    "zh": "闭嘴咀嚼，少量多餐而不是大餐，以减少吞入空气。",
    "zht": "閉嘴咀嚼，少量多餐而不是大餐，以減少吞入空氣。",
    "pt": "Mastigue de boca fechada e faça refeições menores e frequentes em vez de grandes para engolir menos ar.",
    "de": "Kauen Sie mit geschlossenem Mund und essen Sie kleinere, häufigere Mahlzeiten statt großer, um weniger Luft zu schlucken.",
    "it": "Mastichi a bocca chiusa e faccia pasti più piccoli e frequenti invece di pasti abbondanti per ingerire meno aria."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Bloating",
   "text": {
    "ja": "水を十分に飲み、炭酸飲料・アルコール・カフェインや、キャベツ・豆類などガスを出しやすい食品を控えめにしましょう。",
    "en": "Drink plenty of water and cut down on fizzy drinks, alcohol and caffeine, and on gas-producing foods such as cabbage and beans.",
    "ko": "물을 충분히 마시고 탄산음료, 술, 카페인과 양배추·콩류처럼 가스를 만드는 음식을 줄이세요.",
    "es": "Beba mucha agua y reduzca las bebidas con gas, el alcohol y la cafeína, y los alimentos que producen gas como el repollo y las legumbres.",
    "fr": "Buvez beaucoup d'eau et réduisez les boissons gazeuses, l'alcool et la caféine, ainsi que les aliments producteurs de gaz comme le chou et les légumineuses.",
    "zh": "多喝水，减少碳酸饮料、酒精和咖啡因，以及卷心菜、豆类等易产气食物。",
    "zht": "多喝水，減少碳酸飲料、酒精和咖啡因，以及高麗菜、豆類等易產氣食物。",
    "pt": "Beba bastante água e reduza refrigerantes, álcool e cafeína, e alimentos que produzem gases como repolho e feijão.",
    "de": "Trinken Sie viel Wasser und reduzieren Sie Sprudelgetränke, Alkohol und Koffein sowie gasbildende Lebensmittel wie Kohl und Bohnen.",
    "it": "Beva molta acqua e riduca bevande gassate, alcol e caffeina, e alimenti che producono gas come cavolo e legumi."
   }
  },
  {
   "lvl": 2,
   "src": "NHS — Bloating",
   "text": {
    "ja": "お腹を右から左へやさしくマッサージすると、たまったガスが抜ける助けになる場合があります。",
    "en": "Gently massaging your stomach from right to left may help release trapped wind.",
    "ko": "배를 오른쪽에서 왼쪽으로 부드럽게 마사지하면 가스가 빠져나가는 데 도움이 될 수 있습니다.",
    "es": "Masajear suavemente el abdomen de derecha a izquierda puede ayudar a liberar los gases atrapados.",
    "fr": "Masser doucement le ventre de droite à gauche peut aider à libérer les gaz coincés.",
    "zh": "从右向左轻柔按摩腹部，可能有助于排出积气。",
    "zht": "從右向左輕柔按摩腹部，可能有助於排出積氣。",
    "pt": "Massagear suavemente o abdômen da direita para a esquerda pode ajudar a liberar gases presos.",
    "de": "Ein sanftes Massieren des Bauches von rechts nach links kann helfen, eingeschlossene Luft freizusetzen.",
    "it": "Massaggiare delicatamente l'addome da destra a sinistra può aiutare a liberare i gas intrappolati."
   },
   "art": "belly-massage"
  }
 ],
 "nausea": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Nausea and vomiting",
   "text": {
    "ja": "安静にし、強いにおいや暑さ・煙など、吐き気を誘うものを避けましょう。",
    "en": "Rest and avoid strong odors and other triggers such as heat and smoke, which can make nausea worse.",
    "ko": "쉬면서 강한 냄새나 더위, 연기처럼 메스꺼움을 유발하는 것을 피하세요.",
    "es": "Descanse y evite olores fuertes y otros desencadenantes como el calor y el humo, que pueden empeorar las náuseas.",
    "fr": "Reposez-vous et évitez les odeurs fortes et autres facteurs déclenchants comme la chaleur et la fumée, qui peuvent aggraver les nausées.",
    "zh": "休息，并避免强烈气味以及炎热、烟雾等可能加重恶心的诱因。",
    "zht": "休息，並避免強烈氣味以及炎熱、煙霧等可能加重噁心的誘因。",
    "pt": "Descanse e evite odores fortes e outros gatilhos como calor e fumaça, que podem piorar a náusea.",
    "de": "Ruhen Sie sich aus und meiden Sie starke Gerüche und andere Auslöser wie Hitze und Rauch, die Übelkeit verschlimmern können.",
    "it": "Riposarsi ed eviti odori forti e altri fattori scatenanti come calore e fumo, che possono peggiorare la nausea."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Nausea and vomiting",
   "text": {
    "ja": "冷たい透明な飲み物を少しずつ飲んで、水分を保ちましょう。",
    "en": "Take small sips of cold, clear drinks to stay hydrated.",
    "ko": "차갑고 맑은 음료를 조금씩 마셔 수분을 유지하세요.",
    "es": "Beba pequeños sorbos de bebidas frías y claras para mantenerse hidratado.",
    "fr": "Buvez de petites gorgées de boissons froides et claires pour rester hydraté.",
    "zh": "小口喝冷的清淡饮料以保持水分。",
    "zht": "小口喝冷的清淡飲料以保持水分。",
    "pt": "Beba pequenos goles de bebidas frias e claras para se manter hidratado.",
    "de": "Trinken Sie kalte, klare Getränke in kleinen Schlucken, um hydriert zu bleiben.",
    "it": "Beva piccoli sorsi di bevande fredde e chiare per mantenersi idratato."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Nausea and vomiting",
   "text": {
    "ja": "クラッカーやトーストなど消化のよいあっさりした食品を少量ずつ食べ、脂っこい・辛い食事は避けましょう。",
    "en": "Eat small amounts of bland, easily digested foods such as crackers and toast, and avoid fatty or spicy foods.",
    "ko": "크래커나 토스트처럼 담백하고 소화하기 쉬운 음식을 소량씩 먹고, 기름지거나 매운 음식은 피하세요.",
    "es": "Coma pequeñas cantidades de alimentos suaves y fáciles de digerir, como galletas saladas y tostadas, y evite comidas grasas o picantes.",
    "fr": "Mangez de petites quantités d'aliments fades et faciles à digérer, comme des crackers et du pain grillé, et évitez les aliments gras ou épicés.",
    "zh": "少量吃饼干、吐司等清淡易消化的食物，避免油腻或辛辣食物。",
    "zht": "少量吃餅乾、吐司等清淡易消化的食物，避免油膩或辛辣食物。",
    "pt": "Coma pequenas quantidades de alimentos leves e fáceis de digerir, como bolachas e torradas, e evite comidas gordurosas ou picantes.",
    "de": "Essen Sie kleine Mengen milder, leicht verdaulicher Speisen wie Cracker und Toast und meiden Sie fettige oder scharfe Speisen.",
    "it": "Mangi piccole quantità di cibi leggeri e facili da digerire, come cracker e pane tostato, ed eviti cibi grassi o piccanti."
   }
  },
  {
   "lvl": 2,
   "src": "Cochrane — Nausea and vomiting in early pregnancy",
   "text": {
    "ja": "生姜を含む食品や飲み物が吐き気を和らげる可能性はありますが、証拠は限定的で一貫していません。",
    "en": "Foods or drinks containing ginger may help nausea, but the evidence is limited and inconsistent.",
    "ko": "생강이 들어간 음식이나 음료가 메스꺼움에 도움이 될 수 있지만, 근거는 제한적이고 일관되지 않습니다.",
    "es": "Los alimentos o bebidas con jengibre pueden ayudar con las náuseas, pero la evidencia es limitada e inconsistente.",
    "fr": "Les aliments ou boissons contenant du gingembre peuvent aider contre les nausées, mais les preuves sont limitées et incohérentes.",
    "zh": "含生姜的食物或饮料可能有助于缓解恶心，但证据有限且不一致。",
    "zht": "含生薑的食物或飲料可能有助於緩解噁心，但證據有限且不一致。",
    "pt": "Alimentos ou bebidas com gengibre podem ajudar na náusea, mas a evidência é limitada e inconsistente.",
    "de": "Lebensmittel oder Getränke mit Ingwer können bei Übelkeit helfen, die Evidenz ist jedoch begrenzt und uneinheitlich.",
    "it": "Alimenti o bevande contenenti zenzero possono aiutare la nausea, ma le prove sono limitate e incoerenti."
   }
  }
 ],
 "diarrhea": [
  {
   "lvl": 1,
   "src": "NHS — Diarrhoea and vomiting",
   "text": {
    "ja": "脱水を防ぐため、水などの水分をこまめにたくさん飲みましょう。",
    "en": "Drink plenty of fluids, such as water, to prevent dehydration.",
    "ko": "탈수를 막기 위해 물 등 수분을 자주 충분히 마시세요.",
    "es": "Beba muchos líquidos, como agua, para prevenir la deshidratación.",
    "fr": "Buvez beaucoup de liquides, comme de l'eau, pour prévenir la déshydratation.",
    "zh": "多喝水等液体，以防脱水。",
    "zht": "多喝水等液體，以防脫水。",
    "pt": "Beba bastante líquido, como água, para prevenir a desidratação.",
    "de": "Trinken Sie viel Flüssigkeit, etwa Wasser, um Austrocknung vorzubeugen.",
    "it": "Beva molti liquidi, come l'acqua, per prevenire la disidratazione."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Diarrhoea and vomiting",
   "text": {
    "ja": "脱水の兆候がある場合などは、薬局で相談のうえ経口補水液で失われた水分と塩分を補いましょう。",
    "en": "If you have signs of dehydration, an oral rehydration solution, advised by a pharmacist, can replace lost fluids and salts.",
    "ko": "탈수 징후가 있으면 약사와 상담 후 경구 수분 보충액으로 잃은 수분과 염분을 보충하세요.",
    "es": "Si tiene signos de deshidratación, una solución de rehidratación oral, aconsejada por un farmacéutico, puede reponer líquidos y sales perdidos.",
    "fr": "Si vous présentez des signes de déshydratation, une solution de réhydratation orale, conseillée par un pharmacien, peut remplacer les liquides et sels perdus.",
    "zh": "如有脱水迹象，可在药剂师建议下使用口服补液盐，补充流失的水分和盐分。",
    "zht": "如有脫水跡象，可在藥劑師建議下使用口服補液鹽，補充流失的水分和鹽分。",
    "pt": "Se houver sinais de desidratação, uma solução de reidratação oral, orientada por um farmacêutico, pode repor líquidos e sais perdidos.",
    "de": "Bei Anzeichen von Austrocknung kann eine orale Rehydratationslösung nach Apothekenberatung verlorene Flüssigkeit und Salze ersetzen.",
    "it": "Se ha segni di disidratazione, una soluzione reidratante orale, consigliata da un farmacista, può reintegrare liquidi e sali persi."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Diarrhoea and vomiting",
   "text": {
    "ja": "トイレの後や食事の前に石けんで手をよく洗い、下痢や嘔吐が治まってから少なくとも2日は自宅で休みましょう。",
    "en": "Wash hands thoroughly with soap after the toilet and before eating, and stay home until at least 2 days after diarrhoea or vomiting stops.",
    "ko": "화장실 사용 후와 식사 전에 비누로 손을 잘 씻고, 설사나 구토가 멈춘 뒤 최소 2일은 집에서 쉬세요.",
    "es": "Lávese bien las manos con jabón después del baño y antes de comer, y quédese en casa hasta al menos 2 días después de que cesen la diarrea o los vómitos.",
    "fr": "Lavez-vous soigneusement les mains au savon après les toilettes et avant de manger, et restez chez vous au moins 2 jours après l'arrêt de la diarrhée ou des vomissements.",
    "zh": "如厕后和进食前用肥皂彻底洗手，并在腹泻或呕吐停止后至少在家休息2天。",
    "zht": "如廁後和進食前用肥皂徹底洗手，並在腹瀉或嘔吐停止後至少在家休息2天。",
    "pt": "Lave bem as mãos com sabão após ir ao banheiro e antes de comer, e fique em casa até pelo menos 2 dias após a diarreia ou o vômito pararem.",
    "de": "Waschen Sie die Hände gründlich mit Seife nach der Toilette und vor dem Essen und bleiben Sie bis mindestens 2 Tage nach Abklingen von Durchfall oder Erbrechen zu Hause.",
    "it": "Si lavi accuratamente le mani con sapone dopo il bagno e prima di mangiare, e resti a casa fino ad almeno 2 giorni dopo la fine di diarrea o vomito."
   },
   "art": "handwash"
  },
  {
   "lvl": 1,
   "src": "NHS — Diarrhoea and vomiting",
   "text": {
    "ja": "食べられるようになったら食べ、脂っこい・辛い食事や果汁・炭酸飲料は下痢を悪化させることがあるので避けましょう。",
    "en": "Eat when you feel able, and avoid fatty or spicy foods and fruit juice or fizzy drinks, which can make diarrhoea worse.",
    "ko": "먹을 수 있을 때 먹고, 설사를 악화시킬 수 있는 기름지거나 매운 음식과 과일주스·탄산음료는 피하세요.",
    "es": "Coma cuando pueda, y evite comidas grasas o picantes y zumos de fruta o bebidas con gas, que pueden empeorar la diarrea.",
    "fr": "Mangez quand vous le pouvez, et évitez les aliments gras ou épicés ainsi que les jus de fruits ou boissons gazeuses, qui peuvent aggraver la diarrhée.",
    "zh": "能吃时再吃，避免油腻或辛辣食物以及果汁或碳酸饮料，它们可能加重腹泻。",
    "zht": "能吃時再吃，避免油膩或辛辣食物以及果汁或碳酸飲料，它們可能加重腹瀉。",
    "pt": "Coma quando conseguir, e evite alimentos gordurosos ou picantes e sucos de fruta ou refrigerantes, que podem piorar a diarreia.",
    "de": "Essen Sie, wenn es geht, und meiden Sie fettige oder scharfe Speisen sowie Fruchtsaft oder Sprudelgetränke, die Durchfall verschlimmern können.",
    "it": "Mangi quando se la sente, ed eviti cibi grassi o piccanti e succhi di frutta o bevande gassate, che possono peggiorare la diarrea."
   }
  }
 ],
 "constipation": [
  {
   "lvl": 1,
   "src": "NHS — Constipation",
   "text": {
    "ja": "果物・野菜・全粒穀物などで食物繊維を少しずつ増やしましょう（急な増量はガスや張りの原因になります）。",
    "en": "Gradually increase fibre from fruit, vegetables and wholegrains; increasing it too quickly can cause wind and bloating.",
    "ko": "과일, 채소, 통곡물로 식이섬유를 조금씩 늘리세요. 급격히 늘리면 가스와 팽만의 원인이 됩니다.",
    "es": "Aumente la fibra gradualmente con frutas, verduras y cereales integrales; aumentarla demasiado rápido puede causar gases e hinchazón.",
    "fr": "Augmentez progressivement les fibres avec des fruits, légumes et céréales complètes ; les augmenter trop vite peut causer gaz et ballonnements.",
    "zh": "通过水果、蔬菜和全谷物逐渐增加纤维；增加太快可能导致胀气和腹胀。",
    "zht": "透過水果、蔬菜和全穀物逐漸增加纖維；增加太快可能導致脹氣和腹脹。",
    "pt": "Aumente a fibra gradualmente com frutas, verduras e grãos integrais; aumentar rápido demais pode causar gases e inchaço.",
    "de": "Steigern Sie Ballaststoffe aus Obst, Gemüse und Vollkorn schrittweise; zu schnelles Steigern kann Blähungen verursachen.",
    "it": "Aumenti gradualmente le fibre da frutta, verdura e cereali integrali; aumentarle troppo in fretta può causare gas e gonfiore."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Constipation",
   "text": {
    "ja": "水分を十分に飲むと便が柔らかくなり、出やすくなります。",
    "en": "Drinking plenty of fluid helps keep stools soft and easier to pass.",
    "ko": "수분을 충분히 마시면 변이 부드러워져 배출이 쉬워집니다.",
    "es": "Beber muchos líquidos ayuda a mantener las heces blandas y más fáciles de evacuar.",
    "fr": "Boire beaucoup de liquides aide à garder des selles molles et plus faciles à évacuer.",
    "zh": "多喝液体有助于保持大便柔软、易于排出。",
    "zht": "多喝液體有助於保持大便柔軟、易於排出。",
    "pt": "Beber bastante líquido ajuda a manter as fezes macias e mais fáceis de evacuar.",
    "de": "Viel Flüssigkeit hilft, den Stuhl weich und leichter ausscheidbar zu halten.",
    "it": "Bere molti liquidi aiuta a mantenere le feci morbide e più facili da evacuare."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Constipation",
   "text": {
    "ja": "毎日の散歩などの定期的な運動は、便通を整える助けになります。",
    "en": "Regular exercise, such as a daily walk, can help keep bowel movements regular.",
    "ko": "매일 걷기 같은 규칙적인 운동은 배변을 규칙적으로 유지하는 데 도움이 됩니다.",
    "es": "El ejercicio regular, como caminar a diario, puede ayudar a mantener evacuaciones regulares.",
    "fr": "L'exercice régulier, comme une marche quotidienne, peut aider à garder un transit régulier.",
    "zh": "定期运动（如每天散步）有助于保持排便规律。",
    "zht": "定期運動（如每天散步）有助於保持排便規律。",
    "pt": "O exercício regular, como uma caminhada diária, pode ajudar a manter o intestino regular.",
    "de": "Regelmäßige Bewegung, etwa ein täglicher Spaziergang, kann helfen, den Stuhlgang regelmäßig zu halten.",
    "it": "L'esercizio regolare, come una passeggiata quotidiana, può aiutare a mantenere l'intestino regolare."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Constipation",
   "text": {
    "ja": "便意を我慢せず、決まった時間に余裕を持ってトイレに行き、膝を腰より高くすると出しやすくなります。",
    "en": "Do not ignore the urge to go, allow regular unhurried toilet time, and raise your knees above your hips to help stools pass.",
    "ko": "배변 욕구를 참지 말고, 규칙적으로 여유 있게 화장실에 가며, 무릎을 엉덩이보다 높이면 배출에 도움이 됩니다.",
    "es": "No ignore las ganas de ir, reserve un momento regular y sin prisas para el baño, y eleve las rodillas por encima de las caderas para ayudar a evacuar.",
    "fr": "N'ignorez pas l'envie d'y aller, prévoyez un moment régulier et sans hâte aux toilettes, et surélevez les genoux au-dessus des hanches pour aider l'évacuation.",
    "zh": "不要忽视便意，留出规律、从容的如厕时间，并将膝盖抬高至髋部以上以帮助排便。",
    "zht": "不要忽視便意，留出規律、從容的如廁時間，並將膝蓋抬高至髖部以上以幫助排便。",
    "pt": "Não ignore a vontade de ir, reserve um horário regular e sem pressa para o banheiro, e eleve os joelhos acima dos quadris para ajudar a evacuar.",
    "de": "Ignorieren Sie den Stuhldrang nicht, nehmen Sie sich regelmäßig ungestörte Toilettenzeit und heben Sie die Knie über die Hüften, um den Stuhlgang zu erleichtern.",
    "it": "Non ignori lo stimolo, si riservi un momento regolare e senza fretta per il bagno, e sollevi le ginocchia sopra i fianchi per facilitare l'evacuazione."
   },
   "art": "toilet-posture"
  }
 ],
 "hemorrhoids": [
  {
   "lvl": 1,
   "src": "NHS — Piles (haemorrhoids)",
   "text": {
    "ja": "食物繊維を多く食べ水分を十分に飲んで便を柔らかく保つと、いきむ必要が減ります。",
    "en": "Eat plenty of fibre and drink lots of fluid to keep stools soft, so you need to strain less.",
    "ko": "식이섬유를 많이 먹고 수분을 충분히 마셔 변을 부드럽게 유지하면 힘을 덜 주게 됩니다.",
    "es": "Coma mucha fibra y beba muchos líquidos para mantener las heces blandas y esforzarse menos.",
    "fr": "Mangez beaucoup de fibres et buvez beaucoup de liquides pour garder des selles molles et moins forcer.",
    "zh": "多吃纤维、多喝液体以保持大便柔软，从而减少用力。",
    "zht": "多吃纖維、多喝液體以保持大便柔軟，從而減少用力。",
    "pt": "Coma bastante fibra e beba bastante líquido para manter as fezes macias e fazer menos esforço.",
    "de": "Essen Sie viele Ballaststoffe und trinken Sie viel, um den Stuhl weich zu halten und weniger pressen zu müssen.",
    "it": "Mangi molte fibre e beva molti liquidi per mantenere le feci morbide e sforzarsi meno."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Piles (haemorrhoids)",
   "text": {
    "ja": "温かいお風呂はかゆみや痛みを和らげ、タオルで包んだ保冷剤は不快感を和らげることがあります。",
    "en": "A warm bath can ease itching and pain, and an ice pack wrapped in a towel can ease discomfort.",
    "ko": "따뜻한 목욕은 가려움과 통증을 완화하고, 수건으로 감싼 얼음팩은 불편함을 덜어줄 수 있습니다.",
    "es": "Un baño templado puede aliviar el picor y el dolor, y una compresa de hielo envuelta en una toalla puede aliviar las molestias.",
    "fr": "Un bain chaud peut soulager démangeaisons et douleur, et une poche de glace enveloppée dans une serviette peut soulager l'inconfort.",
    "zh": "温水浴可缓解瘙痒和疼痛，用毛巾包裹的冰袋可缓解不适。",
    "zht": "溫水浴可緩解瘙癢和疼痛，用毛巾包裹的冰袋可緩解不適。",
    "pt": "Um banho morno pode aliviar coceira e dor, e uma compressa de gelo enrolada em toalha pode aliviar o desconforto.",
    "de": "Ein warmes Bad kann Juckreiz und Schmerzen lindern, und ein in ein Handtuch gewickelter Eisbeutel kann Beschwerden lindern.",
    "it": "Un bagno caldo può alleviare prurito e dolore, e un impacco di ghiaccio avvolto in un asciugamano può alleviare il fastidio."
   },
   "art": "warm-bath"
  },
  {
   "lvl": 1,
   "src": "NHS — Piles (haemorrhoids)",
   "text": {
    "ja": "定期的に運動し、便意を我慢したりトイレで強くいきんだり長時間座ったりしないようにしましょう。",
    "en": "Exercise regularly, and do not delay going to the toilet, strain hard, or sit on the toilet for a long time.",
    "ko": "규칙적으로 운동하고, 배변을 참거나 화장실에서 세게 힘을 주거나 오래 앉아 있지 마세요.",
    "es": "Haga ejercicio con regularidad y no retrase ir al baño, no haga mucha fuerza ni permanezca mucho tiempo sentado en el inodoro.",
    "fr": "Faites de l'exercice régulièrement, et ne retardez pas le passage aux toilettes, ne forcez pas fort et ne restez pas longtemps assis aux toilettes.",
    "zh": "定期运动，不要拖延如厕、不要用力过猛，也不要在马桶上久坐。",
    "zht": "定期運動，不要拖延如廁、不要用力過猛，也不要在馬桶上久坐。",
    "pt": "Exercite-se regularmente e não adie ir ao banheiro, não faça muita força nem fique muito tempo sentado no vaso.",
    "de": "Bewegen Sie sich regelmäßig und schieben Sie den Toilettengang nicht auf, pressen Sie nicht stark und sitzen Sie nicht lange auf der Toilette.",
    "it": "Faccia esercizio regolarmente e non rimandi il bagno, non sforzi molto e non resti a lungo seduto sul water."
   }
  },
  {
   "lvl": 2,
   "src": "NHS — Piles (haemorrhoids)",
   "text": {
    "ja": "排便後は強く拭かず、湿らせた紙でやさしく拭いて清潔で乾燥した状態を保つと刺激が減る場合があります。",
    "en": "After a bowel movement, wipe gently with damp paper rather than rubbing hard, and keep the area clean and dry to reduce irritation.",
    "ko": "배변 후에는 세게 문지르지 말고 젖은 휴지로 부드럽게 닦고, 부위를 청결하고 건조하게 유지하면 자극이 줄어들 수 있습니다.",
    "es": "Después de evacuar, límpiese suavemente con papel húmedo en lugar de frotar fuerte, y mantenga la zona limpia y seca para reducir la irritación.",
    "fr": "Après la selle, essuyez doucement avec du papier humide plutôt que de frotter fort, et gardez la zone propre et sèche pour réduire l'irritation.",
    "zh": "排便后用湿纸轻柔擦拭而不是用力摩擦，并保持该部位清洁干燥，以减少刺激。",
    "zht": "排便後用濕紙輕柔擦拭而不是用力摩擦，並保持該部位清潔乾燥，以減少刺激。",
    "pt": "Após evacuar, limpe-se suavemente com papel umedecido em vez de esfregar forte, e mantenha a região limpa e seca para reduzir a irritação.",
    "de": "Wischen Sie nach dem Stuhlgang sanft mit feuchtem Papier statt stark zu reiben und halten Sie den Bereich sauber und trocken, um Reizungen zu verringern.",
    "it": "Dopo l'evacuazione, si pulisca delicatamente con carta umida invece di strofinare forte, e mantenga la zona pulita e asciutta per ridurre l'irritazione."
   }
  }
 ],
 "appetite": [
  {
   "lvl": 1,
   "src": "NHS dietitian guidance — Poor appetite",
   "text": {
    "ja": "大きな食事ではなく、少量の食事と間食をこまめに（2〜3時間おきなど）取りましょう。",
    "en": "Eat small meals and snacks little and often, for example every 2 to 3 hours, rather than large meals.",
    "ko": "많은 양의 식사 대신 소량의 식사와 간식을 2~3시간 간격 등으로 자주 드세요.",
    "es": "Coma comidas pequeñas y tentempiés poco y a menudo, por ejemplo cada 2 o 3 horas, en lugar de comidas abundantes.",
    "fr": "Prenez de petits repas et collations peu et souvent, par exemple toutes les 2 à 3 heures, plutôt que de gros repas.",
    "zh": "少量多餐并加间餐，例如每2至3小时吃一点，而不是吃大餐。",
    "zht": "少量多餐並加間餐，例如每2至3小時吃一點，而不是吃大餐。",
    "pt": "Faça refeições pequenas e lanches pouco e com frequência, por exemplo a cada 2 a 3 horas, em vez de refeições grandes.",
    "de": "Essen Sie kleine Mahlzeiten und Snacks wenig und oft, etwa alle 2 bis 3 Stunden, statt großer Mahlzeiten.",
    "it": "Faccia piccoli pasti e spuntini poco e spesso, ad esempio ogni 2–3 ore, invece di pasti abbondanti."
   }
  },
  {
   "lvl": 2,
   "src": "NHS dietitian guidance — Poor appetite",
   "text": {
    "ja": "食事の直前や食事中に飲み物を多く取ると満腹になりやすいので、飲み物は食間を中心に取りましょう。",
    "en": "Drinking a lot just before or during meals can fill you up, so have most drinks between meals.",
    "ko": "식사 직전이나 식사 중에 음료를 많이 마시면 배가 부르기 쉬우므로, 음료는 주로 식간에 드세요.",
    "es": "Beber mucho justo antes o durante las comidas puede llenarle, así que tome la mayoría de las bebidas entre comidas.",
    "fr": "Boire beaucoup juste avant ou pendant les repas peut vous remplir, alors prenez la plupart des boissons entre les repas.",
    "zh": "在餐前或用餐时喝很多液体容易产生饱腹感，因此大部分饮料应在两餐之间喝。",
    "zht": "在餐前或用餐時喝很多液體容易產生飽腹感，因此大部分飲料應在兩餐之間喝。",
    "pt": "Beber muito logo antes ou durante as refeições pode encher você, então tome a maioria das bebidas entre as refeições.",
    "de": "Viel Trinken kurz vor oder während der Mahlzeiten kann sättigen, trinken Sie daher das meiste zwischen den Mahlzeiten.",
    "it": "Bere molto appena prima o durante i pasti può riempire, quindi assuma la maggior parte delle bevande tra i pasti."
   }
  },
  {
   "lvl": 2,
   "src": "NHS dietitian guidance — Poor appetite",
   "text": {
    "ja": "少量しか食べられない時は、タンパク質を含む食品や栄養のある飲み物で1回あたりの栄養を補いましょう。",
    "en": "When you can only eat small amounts, include protein-containing foods and nourishing drinks to add nutrition to each portion.",
    "ko": "소량밖에 먹지 못할 때는 단백질 식품과 영양 음료로 한 번의 섭취 영양을 보충하세요.",
    "es": "Cuando solo pueda comer poco, incluya alimentos con proteínas y bebidas nutritivas para aportar nutrición en cada porción.",
    "fr": "Quand vous ne pouvez manger que peu, incluez des aliments protéinés et des boissons nourrissantes pour enrichir chaque portion.",
    "zh": "只能吃少量时，应摄入含蛋白质的食物和营养饮品，为每份食物增加营养。",
    "zht": "只能吃少量時，應攝入含蛋白質的食物和營養飲品，為每份食物增加營養。",
    "pt": "Quando só consegue comer pouco, inclua alimentos com proteína e bebidas nutritivas para enriquecer cada porção.",
    "de": "Wenn Sie nur wenig essen können, ergänzen Sie eiweißhaltige Lebensmittel und nährende Getränke, um jede Portion aufzuwerten.",
    "it": "Quando riesce a mangiare solo poco, includa alimenti proteici e bevande nutrienti per arricchire ogni porzione."
   }
  }
 ],
 "hangover": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Hangovers",
   "text": {
    "ja": "二日酔いを確実に治す方法は時間だけです。眠れるなら再び寝て休みましょう。",
    "en": "Time is the only sure cure for a hangover; go back to sleep and rest if you can.",
    "ko": "숙취를 확실히 낫게 하는 방법은 시간뿐입니다. 잘 수 있으면 다시 자고 쉬세요.",
    "es": "El tiempo es la única cura segura para la resaca; vuelva a dormir y descanse si puede.",
    "fr": "Le temps est le seul remède sûr contre la gueule de bois ; retournez dormir et reposez-vous si vous le pouvez.",
    "zh": "时间是宿醉唯一确定的解法；如果可以，再睡一觉休息。",
    "zht": "時間是宿醉唯一確定的解法；如果可以，再睡一覺休息。",
    "pt": "O tempo é a única cura certa para a ressaca; volte a dormir e descanse se puder.",
    "de": "Zeit ist die einzige sichere Heilung für einen Kater; schlafen Sie weiter und ruhen Sie sich aus, wenn möglich.",
    "it": "Il tempo è l'unica cura sicura per i postumi; torni a dormire e riposi se può."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Hangovers",
   "text": {
    "ja": "水や果汁を少しずつ飲んで脱水を防ぎましょう。",
    "en": "Sip water or fruit juice to prevent dehydration.",
    "ko": "물이나 과일주스를 조금씩 마셔 탈수를 예방하세요.",
    "es": "Beba agua o zumo de fruta a sorbos para prevenir la deshidratación.",
    "fr": "Buvez de l'eau ou du jus de fruit par gorgées pour prévenir la déshydratation.",
    "zh": "小口喝水或果汁以防脱水。",
    "zht": "小口喝水或果汁以防脫水。",
    "pt": "Beba água ou suco de fruta em goles para prevenir a desidratação.",
    "de": "Trinken Sie Wasser oder Fruchtsaft in Schlucken, um Austrocknung vorzubeugen.",
    "it": "Beva acqua o succo di frutta a sorsi per prevenire la disidratazione."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Hangovers",
   "text": {
    "ja": "トーストやクラッカーなどのあっさりした食べ物は、血糖を補い胃を落ち着かせる助けになる場合があります。",
    "en": "Bland foods such as toast and crackers may boost blood sugar and settle your stomach.",
    "ko": "토스트나 크래커 같은 담백한 음식은 혈당을 보충하고 속을 달래는 데 도움이 될 수 있습니다.",
    "es": "Los alimentos suaves como tostadas y galletas saladas pueden elevar el azúcar en sangre y asentar el estómago.",
    "fr": "Des aliments fades comme du pain grillé et des crackers peuvent relever la glycémie et apaiser l'estomac.",
    "zh": "吐司、饼干等清淡食物可能补充血糖并安抚胃部。",
    "zht": "吐司、餅乾等清淡食物可能補充血糖並安撫胃部。",
    "pt": "Alimentos leves como torradas e bolachas podem elevar o açúcar no sangue e acalmar o estômago.",
    "de": "Milde Speisen wie Toast und Cracker können den Blutzucker erhöhen und den Magen beruhigen.",
    "it": "Cibi leggeri come pane tostato e cracker possono alzare la glicemia e calmare lo stomaco."
   }
  },
  {
   "lvl": 3,
   "src": "Mayo Clinic — Hangovers",
   "text": {
    "ja": "「迎え酒」は根拠が確立していない俗説で、二日酔いを治さず、むしろ気分を悪化させるとされています。",
    "en": "'Hair of the dog' is not an established remedy: more alcohol does not cure a hangover and will only make you feel worse.",
    "ko": "'해장술'은 확립된 치료법이 아닙니다. 술을 더 마셔도 숙취가 낫지 않고 오히려 기분이 나빠집니다.",
    "es": "El 'pelo del perro' no es un remedio establecido: más alcohol no cura la resaca y solo le hará sentirse peor.",
    "fr": "Le « mal par le mal » n'est pas un remède établi : plus d'alcool ne guérit pas la gueule de bois et ne fera qu'aggraver votre état.",
    "zh": "“以酒解酒”并非确立的疗法：再喝酒不能治愈宿醉，只会让你感觉更糟。",
    "zht": "「以酒解酒」並非確立的療法：再喝酒不能治癒宿醉，只會讓你感覺更糟。",
    "pt": "O 'pelo do cachorro' não é um remédio estabelecido: mais álcool não cura a ressaca e só fará você se sentir pior.",
    "de": "Der 'Kontertrunk' ist kein etabliertes Mittel: Mehr Alkohol heilt keinen Kater und verschlechtert nur das Befinden.",
    "it": "Il 'chiodo scaccia chiodo' non è un rimedio stabilito: più alcol non cura i postumi e farà solo stare peggio."
   }
  }
 ],
 "motionsick": [
  {
   "lvl": 1,
   "src": "NHS — Motion sickness",
   "text": {
    "ja": "車の前席や船の中央など揺れの少ない場所に座り、地平線など固定した一点をまっすぐ見ましょう。",
    "en": "Sit where motion is least, such as the front of a car or middle of a boat, and look straight ahead at a fixed point such as the horizon.",
    "ko": "차 앞좌석이나 배 중앙처럼 흔들림이 적은 곳에 앉아, 지평선 같은 고정된 한 점을 똑바로 보세요.",
    "es": "Siéntese donde haya menos movimiento, como delante en un coche o en el centro de un barco, y mire al frente a un punto fijo como el horizonte.",
    "fr": "Asseyez-vous là où le mouvement est moindre, comme à l'avant d'une voiture ou au milieu d'un bateau, et regardez droit devant un point fixe comme l'horizon.",
    "zh": "坐在晃动较小的位置，如汽车前座或船中央，并直视地平线等固定点。",
    "zht": "坐在晃動較小的位置，如汽車前座或船中央，並直視地平線等固定點。",
    "pt": "Sente-se onde o movimento é menor, como na frente de um carro ou no meio de um barco, e olhe para um ponto fixo como o horizonte.",
    "de": "Sitzen Sie, wo die Bewegung am geringsten ist, etwa vorne im Auto oder in der Bootsmitte, und schauen Sie geradeaus auf einen festen Punkt wie den Horizont.",
    "it": "Si sieda dove il movimento è minore, come davanti in auto o al centro di una barca, e guardi dritto un punto fisso come l'orizzonte."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Motion sickness",
   "text": {
    "ja": "窓を開けるなどで新鮮な空気を吸い、長旅では休憩して外の空気や水分を取りましょう。",
    "en": "Breathe fresh air, for example by opening a window, and break up long journeys for fresh air, water and a walk.",
    "ko": "창문을 여는 등으로 신선한 공기를 마시고, 장거리 이동에서는 휴식을 취해 공기와 물을 섭취하세요.",
    "es": "Respire aire fresco, por ejemplo abriendo una ventana, e interrumpa los viajes largos para tomar aire, agua y caminar.",
    "fr": "Respirez de l'air frais, par exemple en ouvrant une fenêtre, et fractionnez les longs trajets pour prendre l'air, boire et marcher.",
    "zh": "呼吸新鲜空气，例如开窗；长途旅行时应休息一下，呼吸新鲜空气、喝水和走动。",
    "zht": "呼吸新鮮空氣，例如開窗；長途旅行時應休息一下，呼吸新鮮空氣、喝水和走動。",
    "pt": "Respire ar fresco, por exemplo abrindo uma janela, e interrompa viagens longas para ar fresco, água e uma caminhada.",
    "de": "Atmen Sie frische Luft, etwa durch Öffnen eines Fensters, und unterbrechen Sie lange Fahrten für frische Luft, Wasser und einen Spaziergang.",
    "it": "Respiri aria fresca, ad esempio aprendo un finestrino, e interrompa i viaggi lunghi per aria fresca, acqua e una passeggiata."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Motion sickness",
   "text": {
    "ja": "移動中の読書や動くものを見ることを避け、旅行前後の重い食事・辛い食事・飲酒を控えましょう。",
    "en": "Avoid reading or watching moving objects while travelling, and avoid heavy meals, spicy food and alcohol shortly before or during travel.",
    "ko": "이동 중 독서나 움직이는 물건 보기를 피하고, 여행 전후의 무거운 식사·매운 음식·음주를 삼가세요.",
    "es": "Evite leer o mirar objetos en movimiento durante el viaje, y evite comidas pesadas, picantes y alcohol poco antes o durante el viaje.",
    "fr": "Évitez de lire ou de regarder des objets en mouvement pendant le trajet, et évitez les repas lourds, épicés et l'alcool peu avant ou pendant le voyage.",
    "zh": "旅行时避免阅读或看移动的物体，并在旅行前不久或途中避免大餐、辛辣食物和酒精。",
    "zht": "旅行時避免閱讀或看移動的物體，並在旅行前不久或途中避免大餐、辛辣食物和酒精。",
    "pt": "Evite ler ou olhar objetos em movimento durante a viagem, e evite refeições pesadas, picantes e álcool pouco antes ou durante a viagem.",
    "de": "Vermeiden Sie Lesen oder das Betrachten bewegter Objekte während der Fahrt und meiden Sie schwere Mahlzeiten, scharfes Essen und Alkohol kurz vor oder während der Reise.",
    "it": "Eviti di leggere o guardare oggetti in movimento durante il viaggio, ed eviti pasti pesanti, cibi piccanti e alcol poco prima o durante il viaggio."
   }
  },
  {
   "lvl": 2,
   "src": "NHS — Motion sickness",
   "text": {
    "ja": "生姜（お茶やビスケットなど）が乗り物酔いに役立つ可能性はありますが、証拠は限定的です。",
    "en": "Ginger, as tea or biscuits, may help motion sickness, but the evidence is limited.",
    "ko": "차나 비스킷 형태의 생강이 멀미에 도움이 될 수 있지만, 근거는 제한적입니다.",
    "es": "El jengibre, en infusión o galletas, puede ayudar con el mareo por movimiento, pero la evidencia es limitada.",
    "fr": "Le gingembre, en tisane ou biscuits, peut aider contre le mal des transports, mais les preuves sont limitées.",
    "zh": "生姜（茶或饼干）可能有助于晕动病，但证据有限。",
    "zht": "生薑（茶或餅乾）可能有助於暈動病，但證據有限。",
    "pt": "O gengibre, em chá ou biscoitos, pode ajudar no enjoo de movimento, mas a evidência é limitada.",
    "de": "Ingwer als Tee oder Kekse kann bei Reisekrankheit helfen, die Evidenz ist jedoch begrenzt.",
    "it": "Lo zenzero, in tisana o biscotti, può aiutare la cinetosi, ma le prove sono limitate."
   }
  }
 ],
 "obesity": [
  {
   "lvl": 1,
   "src": "NHS — Obesity treatment",
   "text": {
    "ja": "週0.5〜1kg程度の緩やかで持続可能な減量を目指し、極端な流行ダイエットは避けましょう。",
    "en": "Aim for gradual, sustainable weight loss of about 0.5 to 1 kg a week, and avoid extreme fad diets.",
    "ko": "주당 약 0.5~1kg의 점진적이고 지속 가능한 체중 감량을 목표로 하고, 극단적인 유행 다이어트는 피하세요.",
    "es": "Procure una pérdida de peso gradual y sostenible de unos 0,5 a 1 kg por semana, y evite las dietas de moda extremas.",
    "fr": "Visez une perte de poids graduelle et durable d'environ 0,5 à 1 kg par semaine, et évitez les régimes à la mode extrêmes.",
    "zh": "争取每周约0.5至1公斤的渐进、可持续减重，并避免极端流行节食。",
    "zht": "爭取每週約0.5至1公斤的漸進、可持續減重，並避免極端流行節食。",
    "pt": "Busque uma perda de peso gradual e sustentável de cerca de 0,5 a 1 kg por semana, e evite dietas da moda extremas.",
    "de": "Streben Sie eine schrittweise, nachhaltige Gewichtsabnahme von etwa 0,5 bis 1 kg pro Woche an und meiden Sie extreme Modediäten.",
    "it": "Punti a una perdita di peso graduale e sostenibile di circa 0,5–1 kg a settimana, ed eviti diete di moda estreme."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Obesity treatment",
   "text": {
    "ja": "野菜や果物、全粒穀物を中心としたバランスのよい食事にし、甘い飲み物を水に替えるなどの置き換えが役立ちます。",
    "en": "Eat a balanced diet based on fruit, vegetables and wholegrains, using swaps such as water instead of sugary drinks.",
    "ko": "과일, 채소, 통곡물을 중심으로 균형 잡힌 식사를 하고, 단 음료 대신 물로 바꾸는 등의 교체가 도움이 됩니다.",
    "es": "Lleve una dieta equilibrada basada en frutas, verduras y cereales integrales, con cambios como agua en lugar de bebidas azucaradas.",
    "fr": "Adoptez une alimentation équilibrée à base de fruits, légumes et céréales complètes, avec des substitutions comme l'eau à la place des boissons sucrées.",
    "zh": "以水果、蔬菜和全谷物为主均衡饮食，并用水代替含糖饮料等进行替换。",
    "zht": "以水果、蔬菜和全穀物為主均衡飲食，並用水代替含糖飲料等進行替換。",
    "pt": "Tenha uma dieta equilibrada baseada em frutas, verduras e grãos integrais, com trocas como água em vez de bebidas açucaradas.",
    "de": "Ernähren Sie sich ausgewogen mit Obst, Gemüse und Vollkorn und tauschen Sie etwa zuckerhaltige Getränke gegen Wasser.",
    "it": "Segua una dieta equilibrata a base di frutta, verdura e cereali integrali, con sostituzioni come l'acqua al posto delle bevande zuccherate."
   }
  },
  {
   "lvl": 1,
   "src": "CDC / NHS — Physical activity guidelines",
   "text": {
    "ja": "早歩きなどの中等度の運動を週に少なくとも150分行い、筋力運動も取り入れましょう。",
    "en": "Do at least 150 minutes a week of moderate activity such as brisk walking, plus muscle-strengthening activities.",
    "ko": "빠른 걷기 같은 중강도 운동을 주당 최소 150분 하고, 근력 운동도 병행하세요.",
    "es": "Haga al menos 150 minutos semanales de actividad moderada como caminar rápido, además de actividades de fortalecimiento muscular.",
    "fr": "Faites au moins 150 minutes par semaine d'activité modérée comme la marche rapide, plus des activités de renforcement musculaire.",
    "zh": "每周至少进行150分钟中等强度活动（如快走），并进行肌肉强化活动。",
    "zht": "每週至少進行150分鐘中等強度活動（如快走），並進行肌肉強化活動。",
    "pt": "Faça pelo menos 150 minutos semanais de atividade moderada, como caminhada rápida, além de atividades de fortalecimento muscular.",
    "de": "Machen Sie mindestens 150 Minuten pro Woche moderate Aktivität wie zügiges Gehen plus muskelstärkende Aktivitäten.",
    "it": "Faccia almeno 150 minuti a settimana di attività moderata come camminata veloce, più attività di rafforzamento muscolare."
   }
  },
  {
   "lvl": 2,
   "src": "CDC — Steps for losing weight",
   "text": {
    "ja": "食事や体重を記録して習慣を振り返り、小さな目標を少しずつ置き換えて続ける方法が役立つ場合があります。",
    "en": "Keeping track of food and weight, reflecting on habits, and replacing them with small, gradual goals may help.",
    "ko": "음식과 체중을 기록해 습관을 돌아보고, 작은 목표를 조금씩 대체해 나가는 방법이 도움이 될 수 있습니다.",
    "es": "Llevar un registro de la comida y el peso, reflexionar sobre los hábitos y sustituirlos por metas pequeñas y graduales puede ayudar.",
    "fr": "Suivre son alimentation et son poids, réfléchir à ses habitudes et les remplacer par de petits objectifs progressifs peut aider.",
    "zh": "记录饮食和体重、反思习惯，并用小的渐进目标逐步替换，可能有所帮助。",
    "zht": "記錄飲食和體重、反思習慣，並用小的漸進目標逐步替換，可能有所幫助。",
    "pt": "Registrar alimentação e peso, refletir sobre hábitos e substituí-los por metas pequenas e graduais pode ajudar.",
    "de": "Ernährung und Gewicht zu protokollieren, Gewohnheiten zu reflektieren und sie durch kleine, schrittweise Ziele zu ersetzen, kann helfen.",
    "it": "Tenere traccia di alimentazione e peso, riflettere sulle abitudini e sostituirle con piccoli obiettivi graduali può aiutare."
   }
  }
 ],
 "itch": [
  {
   "lvl": 1,
   "src": "NHS — Itchy skin",
   "text": {
    "ja": "無香料の保湿剤を入浴後などに定期的に塗り、乾燥を防ぐ。",
    "en": "Apply an unperfumed moisturiser regularly, especially after bathing, to prevent dryness.",
    "ko": "무향 보습제를 목욕 후 등 정기적으로 발라 건조를 막으세요.",
    "es": "Aplica una crema hidratante sin perfume con regularidad, sobre todo tras el baño, para evitar la sequedad.",
    "fr": "Appliquez régulièrement une crème hydratante sans parfum, surtout après le bain, pour éviter la sécheresse.",
    "zh": "定期涂抹无香料保湿剂，尤其在洗澡后，以防干燥。",
    "zht": "定期塗抹無香料保濕劑，尤其在洗澡後，以防乾燥。",
    "pt": "Aplique um hidratante sem perfume regularmente, sobretudo após o banho, para evitar o ressecamento.",
    "de": "Tragen Sie regelmäßig, besonders nach dem Baden, eine parfümfreie Feuchtigkeitscreme auf, um Trockenheit vorzubeugen.",
    "it": "Applica regolarmente una crema idratante senza profumo, soprattutto dopo il bagno, per prevenire la secchezza."
   },
   "art": "moisturise"
  },
  {
   "lvl": 1,
   "src": "NHS — Itchy skin",
   "text": {
    "ja": "掻かずに軽く叩き、冷たい湿った布を当てて冷やす。",
    "en": "Pat or tap instead of scratching, and hold a cool damp cloth on the itchy area.",
    "ko": "긁지 말고 가볍게 두드리고, 차갑게 적신 천을 대어 식히세요.",
    "es": "No te rasques; da golpecitos y aplica un paño húmedo y fresco sobre la zona.",
    "fr": "Ne grattez pas; tapotez et appliquez un linge humide et frais sur la zone.",
    "zh": "不要抓挠；轻拍，并用凉湿布敷在发痒处。",
    "zht": "不要抓撓；輕拍，並用涼濕布敷在發癢處。",
    "pt": "Não coce; dê batidinhas e aplique um pano úmido e fresco na área.",
    "de": "Nicht kratzen; leicht klopfen und ein kühles, feuchtes Tuch auflegen.",
    "it": "Non grattare; picchietta e applica un panno umido e fresco sulla zona."
   },
   "art": "cool-cloth"
  },
  {
   "lvl": 1,
   "src": "NHS — Itchy skin",
   "text": {
    "ja": "熱い湯や香料入りの石けんを避け、ぬるま湯で短く洗い、ゆったりした綿の服を着る。",
    "en": "Use cool or lukewarm water, avoid perfumed soaps, and wear loose cotton clothing.",
    "ko": "뜨거운 물과 향이 있는 비누를 피하고, 미지근한 물로 짧게 씻고 헐렁한 면 옷을 입으세요.",
    "es": "Usa agua tibia, evita jabones perfumados y lleva ropa holgada de algodón.",
    "fr": "Utilisez de l'eau tiède, évitez les savons parfumés et portez des vêtements amples en coton.",
    "zh": "使用温水，避免香皂，穿宽松的棉质衣物。",
    "zht": "使用溫水，避免香皂，穿寬鬆的棉質衣物。",
    "pt": "Use água morna, evite sabonetes perfumados e use roupas largas de algodão.",
    "de": "Verwenden Sie lauwarmes Wasser, meiden Sie parfümierte Seifen und tragen Sie lockere Baumwollkleidung.",
    "it": "Usa acqua tiepida, evita saponi profumati e indossa abiti larghi di cotone."
   }
  },
  {
   "lvl": 2,
   "src": "AAD — Itchy skin relief",
   "text": {
    "ja": "コロイド状オートミールのぬるま湯浴がかゆみを和らげることがあるが、証拠は限られる。",
    "en": "A lukewarm colloidal oatmeal bath may soothe itching, although evidence is limited.",
    "ko": "콜로이드 오트밀 미지근한 목욕이 가려움을 달랠 수 있지만 근거는 제한적입니다.",
    "es": "Un baño tibio con avena coloidal puede aliviar el picor, aunque la evidencia es limitada.",
    "fr": "Un bain tiède à l'avoine colloïdale peut apaiser les démangeaisons, mais les preuves sont limitées.",
    "zh": "温水胶体燕麦浴可能缓解瘙痒，但证据有限。",
    "zht": "溫水膠體燕麥浴可能緩解瘙癢，但證據有限。",
    "pt": "Um banho morno com aveia coloidal pode aliviar a coceira, embora as evidências sejam limitadas.",
    "de": "Ein lauwarmes Bad mit kolloidalem Hafer kann Juckreiz lindern, die Evidenz ist jedoch begrenzt.",
    "it": "Un bagno tiepido con avena colloidale può lenire il prurito, ma le prove sono limitate."
   }
  }
 ],
 "cutsscrapes": [
  {
   "lvl": 1,
   "src": "NHS — Cuts and grazes",
   "text": {
    "ja": "出血が止まったら、飲める流水で傷を洗い流す。消毒液は傷に入れない。",
    "en": "Once bleeding stops, rinse the wound under clean running tap water; avoid getting antiseptic into it.",
    "ko": "출혈이 멈추면 깨끗한 흐르는 수돗물로 상처를 헹구고 소독액이 들어가지 않게 하세요.",
    "es": "Cuando deje de sangrar, enjuaga la herida con agua corriente limpia y evita que entre antiséptico.",
    "fr": "Une fois le saignement arrêté, rincez la plaie sous l'eau courante propre et évitez d'y mettre de l'antiseptique.",
    "zh": "出血停止后，用干净的自来水冲洗伤口，避免消毒液进入伤口。",
    "zht": "出血停止後，用乾淨的自來水沖洗傷口，避免消毒液進入傷口。",
    "pt": "Quando o sangramento parar, enxágue a ferida em água corrente limpa e evite antisséptico dentro dela.",
    "de": "Wenn die Blutung stoppt, spülen Sie die Wunde unter sauberem fließendem Wasser; kein Antiseptikum hineingeben.",
    "it": "Quando il sanguinamento si ferma, sciacqua la ferita sotto acqua corrente pulita ed evita che vi entri l'antisettico."
   },
   "art": "wound-rinse"
  },
  {
   "lvl": 1,
   "src": "NHS — Cuts and grazes",
   "text": {
    "ja": "清潔な布で数分間圧迫して止血し、手足なら心臓より高く上げる。",
    "en": "Press with a clean cloth for several minutes to stop bleeding, raising a hand or arm if possible.",
    "ko": "깨끗한 천으로 몇 분간 눌러 지혈하고, 손이나 팔은 가능하면 높이 드세요.",
    "es": "Presiona con un paño limpio durante varios minutos y eleva la mano o el brazo si es posible.",
    "fr": "Appuyez avec un linge propre pendant plusieurs minutes et surélevez la main ou le bras si possible.",
    "zh": "用干净布按压数分钟止血，如可能将手或手臂抬高。",
    "zht": "用乾淨布按壓數分鐘止血，如可能將手或手臂抬高。",
    "pt": "Pressione com um pano limpo por vários minutos e eleve a mão ou o braço, se possível.",
    "de": "Drücken Sie mehrere Minuten mit einem sauberen Tuch und lagern Sie Hand oder Arm möglichst hoch.",
    "it": "Premi con un panno pulito per alcuni minuti e solleva mano o braccio, se possibile."
   },
   "art": "wound-pressure"
  },
  {
   "lvl": 1,
   "src": "NHS — Cuts and grazes",
   "text": {
    "ja": "洗った後は滅菌絆創膏やドレッシングで覆い、清潔に保ち必要に応じて交換する。",
    "en": "After cleaning, cover with a sterile plaster or dressing, keep it clean and change it as needed.",
    "ko": "씻은 후 멸균 반창고나 드레싱으로 덮고 깨끗하게 유지하며 필요시 교체하세요.",
    "es": "Tras limpiarla, cúbrela con un apósito estéril, mantenlo limpio y cámbialo cuando sea necesario.",
    "fr": "Après nettoyage, couvrez d'un pansement stérile, gardez-le propre et changez-le au besoin.",
    "zh": "清洗后用无菌创可贴或敷料覆盖，保持清洁并按需更换。",
    "zht": "清洗後用無菌OK繃或敷料覆蓋，保持清潔並按需更換。",
    "pt": "Após limpar, cubra com curativo estéril, mantenha limpo e troque quando necessário.",
    "de": "Nach dem Reinigen mit sterilem Pflaster oder Verband abdecken, sauber halten und bei Bedarf wechseln.",
    "it": "Dopo la pulizia, copri con un cerotto sterile, mantienilo pulito e cambialo quando necessario."
   },
   "art": "wound-dress"
  }
 ],
 "insectbites": [
  {
   "lvl": 1,
   "src": "NHS — Insect bites and stings",
   "text": {
    "ja": "刺さった針やダニを取り除き、石けんと水で洗う。",
    "en": "Remove any sting or tick still in the skin, then wash the area with soap and water.",
    "ko": "피부에 남은 침이나 진드기를 제거한 뒤 비누와 물로 씻으세요.",
    "es": "Retira el aguijón o la garrapata que quede en la piel y lava la zona con agua y jabón.",
    "fr": "Retirez tout dard ou tique resté dans la peau, puis lavez la zone à l'eau et au savon.",
    "zh": "取出留在皮肤中的刺或蜱虫，然后用肥皂和水清洗。",
    "zht": "取出留在皮膚中的刺或蜱蟲，然後用肥皂和水清洗。",
    "pt": "Retire ferrão ou carrapato que restar na pele e lave a área com água e sabão.",
    "de": "Entfernen Sie Stachel oder Zecke aus der Haut und waschen Sie die Stelle mit Wasser und Seife.",
    "it": "Rimuovi pungiglione o zecca rimasti nella pelle e lava la zona con acqua e sapone."
   },
   "art": "tick-remove"
  },
  {
   "lvl": 1,
   "src": "NHS — Insect bites and stings",
   "text": {
    "ja": "腫れには冷たい湿布や布で包んだ保冷剤を少なくとも10分当てる。",
    "en": "Apply a cold compress or a cloth-wrapped ice pack to swelling for at least 10 minutes.",
    "ko": "부기에는 냉찜질이나 천으로 감싼 얼음팩을 최소 10분 대세요.",
    "es": "Aplica una compresa fría o hielo envuelto en un paño sobre la hinchazón al menos 10 minutos.",
    "fr": "Appliquez une compresse froide ou de la glace enveloppée sur le gonflement pendant au moins 10 minutes.",
    "zh": "肿胀处冷敷或用布包裹冰袋敷至少10分钟。",
    "zht": "腫脹處冷敷或用布包裹冰袋敷至少10分鐘。",
    "pt": "Aplique compressa fria ou gelo envolto em pano sobre o inchaço por pelo menos 10 minutos.",
    "de": "Legen Sie mindestens 10 Minuten eine kalte Kompresse oder einen in ein Tuch gewickelten Eisbeutel auf die Schwellung.",
    "it": "Applica un impacco freddo o ghiaccio avvolto in un panno sul gonfiore per almeno 10 minuti."
   },
   "art": "ice-pack"
  },
  {
   "lvl": 1,
   "src": "NHS — Insect bites and stings",
   "text": {
    "ja": "掻かないようにし、可能なら患部を高く上げて腫れを抑える。",
    "en": "Avoid scratching and raise the affected area if possible to help reduce swelling.",
    "ko": "긁지 말고 가능하면 환부를 높이 들어 부기를 줄이세요.",
    "es": "Evita rascarte y eleva la zona afectada si es posible para reducir la hinchazón.",
    "fr": "Évitez de gratter et surélevez la zone si possible pour réduire le gonflement.",
    "zh": "避免抓挠，如可能抬高患处以减轻肿胀。",
    "zht": "避免抓撓，如可能抬高患處以減輕腫脹。",
    "pt": "Evite coçar e eleve a área afetada, se possível, para reduzir o inchaço.",
    "de": "Vermeiden Sie Kratzen und lagern Sie die Stelle möglichst hoch, um die Schwellung zu verringern.",
    "it": "Evita di grattare e solleva la zona, se possibile, per ridurre il gonfiore."
   },
   "art": "elevate-limb"
  },
  {
   "lvl": 3,
   "src": "NHS — Insect bites and stings",
   "text": {
    "ja": "酢や重曹などの家庭療法は広く信じられているが、NHSは効果は期待できないとし根拠は確立していない。",
    "en": "Vinegar or bicarbonate home remedies are widely believed, but the NHS says they are unlikely to help and evidence is not established.",
    "ko": "식초나 중탄산 같은 민간요법은 널리 믿어지지만 NHS는 도움이 될 가능성이 낮다고 하며 근거는 확립되지 않았습니다.",
    "es": "Los remedios caseros con vinagre o bicarbonato son muy creídos, pero el NHS dice que es improbable que ayuden y la evidencia no está establecida.",
    "fr": "Les remèdes au vinaigre ou au bicarbonate sont répandus, mais le NHS dit qu'ils aident peu probablement et les preuves ne sont pas établies.",
    "zh": "醋或小苏打等家庭疗法广为流传，但NHS表示不太可能有效，证据尚未确立。",
    "zht": "醋或小蘇打等家庭療法廣為流傳，但NHS表示不太可能有效，證據尚未確立。",
    "pt": "Remédios com vinagre ou bicarbonato são muito difundidos, mas o NHS diz que provavelmente não ajudam e as evidências não estão estabelecidas.",
    "de": "Essig oder Natron als Hausmittel sind verbreitet, aber laut NHS helfen sie wahrscheinlich nicht; die Evidenz ist nicht gesichert.",
    "it": "I rimedi con aceto o bicarbonato sono diffusi, ma l'NHS dice che probabilmente non aiutano e le prove non sono stabilite."
   }
  }
 ],
 "sunburn": [
  {
   "lvl": 1,
   "src": "NHS — Sunburn",
   "text": {
    "ja": "日光から離れ、冷たいシャワーや濡れタオルで皮膚を冷やす。氷は直接当てない。",
    "en": "Get out of the sun and cool the skin with a cool shower, bath or damp towel; do not apply ice directly.",
    "ko": "햇빛을 피하고 시원한 샤워나 젖은 수건으로 피부를 식히세요. 얼음을 직접 대지 마세요.",
    "es": "Sal del sol y enfría la piel con una ducha fresca o una toalla húmeda; no apliques hielo directamente.",
    "fr": "Sortez du soleil et rafraîchissez la peau avec une douche fraîche ou une serviette humide; n'appliquez pas de glace directement.",
    "zh": "离开阳光，用凉水淋浴或湿毛巾冷却皮肤；不要直接敷冰。",
    "zht": "離開陽光，用涼水淋浴或濕毛巾冷卻皮膚；不要直接敷冰。",
    "pt": "Saia do sol e resfrie a pele com banho fresco ou toalha úmida; não aplique gelo diretamente.",
    "de": "Gehen Sie aus der Sonne und kühlen Sie die Haut mit kühler Dusche oder feuchtem Tuch; Eis nicht direkt auflegen.",
    "it": "Allontanati dal sole e raffredda la pelle con doccia fresca o asciugamano umido; non applicare ghiaccio direttamente."
   },
   "art": "cool-cloth"
  },
  {
   "lvl": 1,
   "src": "NHS — Sunburn",
   "text": {
    "ja": "無香料の保湿剤やアフターサンを塗り、水分を十分に取る。",
    "en": "Apply aftersun or an unperfumed moisturiser and drink plenty of water.",
    "ko": "애프터선이나 무향 보습제를 바르고 물을 충분히 마시세요.",
    "es": "Aplica aftersun o una hidratante sin perfume y bebe mucha agua.",
    "fr": "Appliquez un après-soleil ou une crème sans parfum et buvez beaucoup d'eau.",
    "zh": "涂抹晒后乳或无香料保湿剂，并多喝水。",
    "zht": "塗抹曬後乳或無香料保濕劑，並多喝水。",
    "pt": "Aplique pós-sol ou hidratante sem perfume e beba bastante água.",
    "de": "Tragen Sie Aftersun oder parfümfreie Feuchtigkeitscreme auf und trinken Sie viel Wasser.",
    "it": "Applica doposole o crema senza profumo e bevi molta acqua."
   },
   "art": "moisturise"
  },
  {
   "lvl": 1,
   "src": "NHS — Sunburn",
   "text": {
    "ja": "治るまで日焼けした皮膚を直射日光から覆い、水ぶくれは破らない。",
    "en": "Keep sunburnt skin covered from direct sun until healed, and do not pop blisters.",
    "ko": "나을 때까지 화상 부위를 직사광선에서 가리고 물집을 터뜨리지 마세요.",
    "es": "Mantén la piel quemada cubierta del sol directo hasta que sane y no revientes las ampollas.",
    "fr": "Gardez la peau brûlée couverte du soleil direct jusqu'à guérison et ne percez pas les cloques.",
    "zh": "愈合前遮盖晒伤皮肤避免直射阳光，不要弄破水泡。",
    "zht": "癒合前遮蓋曬傷皮膚避免直射陽光，不要弄破水泡。",
    "pt": "Mantenha a pele queimada coberta do sol direto até sarar e não estoure as bolhas.",
    "de": "Halten Sie sonnenverbrannte Haut bis zur Heilung vor direkter Sonne bedeckt und öffnen Sie Blasen nicht.",
    "it": "Tieni la pelle scottata coperta dal sole diretto fino alla guarigione e non rompere le vesciche."
   }
  }
 ],
 "acne": [
  {
   "lvl": 1,
   "src": "AAD — Acne skin care",
   "text": {
    "ja": "ぬるま湯と指先で、刺激の少ない洗顔料を使って1日2回まで優しく洗う。",
    "en": "Wash gently up to twice daily with lukewarm water, fingertips and a gentle non-abrasive cleanser.",
    "ko": "미지근한 물과 손가락 끝으로 순한 클렌저를 사용해 하루 최대 두 번 부드럽게 씻으세요.",
    "es": "Lava suavemente hasta dos veces al día con agua tibia, las yemas de los dedos y un limpiador suave.",
    "fr": "Lavez doucement jusqu'à deux fois par jour à l'eau tiède, du bout des doigts, avec un nettoyant doux.",
    "zh": "用温水、指尖和温和洁面产品每天最多轻柔洗脸两次。",
    "zht": "用溫水、指尖和溫和潔面產品每天最多輕柔洗臉兩次。",
    "pt": "Lave suavemente até duas vezes ao dia com água morna, pontas dos dedos e limpador suave.",
    "de": "Waschen Sie bis zu zweimal täglich sanft mit lauwarmem Wasser, Fingerspitzen und mildem Reiniger.",
    "it": "Lava delicatamente fino a due volte al giorno con acqua tiepida, polpastrelli e detergente delicato."
   },
   "art": "face-wash"
  },
  {
   "lvl": 1,
   "src": "AAD — Acne skin care",
   "text": {
    "ja": "潰したり強くこすったりせず、油分が少なく毛穴を塞ぎにくい製品を選ぶ。",
    "en": "Do not pick or squeeze pimples or scrub the skin; choose oil-free, non-comedogenic products.",
    "ko": "여드름을 짜거나 문지르지 말고 오일프리·논코메도제닉 제품을 선택하세요.",
    "es": "No aprietes ni frotes los granos; elige productos sin aceite y no comedogénicos.",
    "fr": "Ne percez pas et ne frottez pas les boutons; choisissez des produits sans huile et non comédogènes.",
    "zh": "不要挤压或摩擦痘痘；选择无油、不致粉刺的产品。",
    "zht": "不要擠壓或摩擦痘痘；選擇無油、不致粉刺的產品。",
    "pt": "Não esprema nem esfregue as espinhas; escolha produtos oil-free e não comedogênicos.",
    "de": "Pickel nicht ausdrücken oder schrubben; wählen Sie ölfreie, nicht komedogene Produkte.",
    "it": "Non schiacciare né strofinare i brufoli; scegli prodotti oil-free e non comedogenici."
   }
  },
  {
   "lvl": 3,
   "src": "AAD — Acne myths",
   "text": {
    "ja": "歯磨き粉をニキビに塗る方法は広く信じられているが根拠は確立しておらず、刺激になることがあるため避ける。",
    "en": "Putting toothpaste on pimples is widely believed, but evidence is not established and it can irritate the skin, so avoid it.",
    "ko": "여드름에 치약을 바르는 방법은 널리 믿어지지만 근거가 확립되지 않았고 피부를 자극할 수 있어 피하세요.",
    "es": "Poner pasta de dientes en los granos es muy creído, pero la evidencia no está establecida y puede irritar la piel; evítalo.",
    "fr": "Mettre du dentifrice sur les boutons est répandu, mais les preuves ne sont pas établies et cela peut irriter la peau; évitez-le.",
    "zh": "在痘痘上涂牙膏广为流传，但证据尚未确立且可能刺激皮肤，应避免。",
    "zht": "在痘痘上塗牙膏廣為流傳，但證據尚未確立且可能刺激皮膚，應避免。",
    "pt": "Passar pasta de dente nas espinhas é muito difundido, mas as evidências não estão estabelecidas e pode irritar a pele; evite.",
    "de": "Zahnpasta auf Pickel ist verbreitet, aber die Evidenz ist nicht gesichert und sie kann die Haut reizen; vermeiden Sie sie.",
    "it": "Mettere dentifricio sui brufoli è diffuso, ma le prove non sono stabilite e può irritare la pelle; evitalo."
   }
  }
 ],
 "dryskin": [
  {
   "lvl": 1,
   "src": "NHS — Emollients",
   "text": {
    "ja": "入浴直後のまだ湿った肌に無香料の保湿剤を塗る。",
    "en": "Apply a fragrance-free moisturiser straight after bathing, while skin is still damp.",
    "ko": "목욕 직후 피부가 아직 촉촉할 때 무향 보습제를 바르세요.",
    "es": "Aplica una hidratante sin perfume justo después del baño, con la piel aún húmeda.",
    "fr": "Appliquez une crème sans parfum juste après le bain, sur peau encore humide.",
    "zh": "洗澡后趁皮肤仍湿润时立即涂无香料保湿剂。",
    "zht": "洗澡後趁皮膚仍濕潤時立即塗無香料保濕劑。",
    "pt": "Aplique hidratante sem perfume logo após o banho, com a pele ainda úmida.",
    "de": "Tragen Sie direkt nach dem Baden auf noch feuchter Haut eine parfümfreie Feuchtigkeitscreme auf.",
    "it": "Applica una crema senza profumo subito dopo il bagno, sulla pelle ancora umida."
   },
   "art": "moisturise"
  },
  {
   "lvl": 1,
   "src": "NHS — Emollients",
   "text": {
    "ja": "熱い湯の長風呂を避け、ぬるま湯で短く洗い、強くこすらず軽く押さえて乾かす。",
    "en": "Keep baths and showers short and lukewarm rather than hot, and pat dry instead of rubbing.",
    "ko": "뜨거운 물로 오래 씻지 말고 미지근한 물로 짧게 씻고 문지르지 말고 두드려 말리세요.",
    "es": "Haz baños cortos con agua tibia, no caliente, y sécate a toques en vez de frotar.",
    "fr": "Prenez des bains courts à l'eau tiède plutôt que chaude et séchez en tapotant sans frotter.",
    "zh": "洗澡时间要短、水温温热而非烫，轻拍擦干不要摩擦。",
    "zht": "洗澡時間要短、水溫溫熱而非燙，輕拍擦乾不要摩擦。",
    "pt": "Tome banhos curtos com água morna, não quente, e seque com batidinhas sem esfregar.",
    "de": "Baden Sie kurz und lauwarm statt heiß und tupfen Sie die Haut trocken statt zu rubbeln.",
    "it": "Fai bagni brevi con acqua tiepida, non calda, e asciuga tamponando senza strofinare."
   },
   "art": "pat-dry"
  },
  {
   "lvl": 1,
   "src": "NHS — Emollients",
   "text": {
    "ja": "香料やアルコールを含む製品は刺激になることがあるため避ける。",
    "en": "Avoid products containing fragrance or alcohol, which can irritate dry skin.",
    "ko": "향이나 알코올이 든 제품은 건조한 피부를 자극할 수 있어 피하세요.",
    "es": "Evita productos con perfume o alcohol, que pueden irritar la piel seca.",
    "fr": "Évitez les produits parfumés ou alcoolisés, qui peuvent irriter la peau sèche.",
    "zh": "避免含香料或酒精的产品，它们可能刺激干燥皮肤。",
    "zht": "避免含香料或酒精的產品，它們可能刺激乾燥皮膚。",
    "pt": "Evite produtos com perfume ou álcool, que podem irritar a pele seca.",
    "de": "Meiden Sie Produkte mit Duftstoffen oder Alkohol, die trockene Haut reizen können.",
    "it": "Evita prodotti con profumo o alcol, che possono irritare la pelle secca."
   }
  }
 ],
 "roughskin": [
  {
   "lvl": 1,
   "src": "AAD — Dermatologists' tips for relieving dry skin",
   "text": {
    "ja": "入浴直後のまだ湿った肌に無香料の保湿剤を塗る。",
    "en": "Apply a fragrance-free moisturiser straight after bathing, while skin is still damp.",
    "ko": "목욕 직후 피부가 아직 촉촉할 때 무향 보습제를 바르세요.",
    "es": "Aplica una hidratante sin perfume justo después del baño, con la piel aún húmeda.",
    "fr": "Appliquez une crème sans parfum juste après le bain, sur peau encore humide.",
    "zh": "洗澡后趁皮肤仍湿润时立即涂无香料保湿剂。",
    "zht": "洗澡後趁皮膚仍濕潤時立即塗無香料保濕劑。",
    "pt": "Aplique hidratante sem perfume logo após o banho, com a pele ainda úmida.",
    "de": "Tragen Sie direkt nach dem Baden auf noch feuchter Haut eine parfümfreie Feuchtigkeitscreme auf.",
    "it": "Applica una crema senza profumo subito dopo il bagno, sulla pelle ancora umida."
   },
   "art": "moisturise"
  },
  {
   "lvl": 1,
   "src": "AAD — Dermatologists' tips for relieving dry skin",
   "text": {
    "ja": "熱い湯の長風呂を避け、ぬるま湯で短く洗い、強くこすらず軽く押さえて乾かす。",
    "en": "Keep baths and showers short and lukewarm rather than hot, and pat dry instead of rubbing.",
    "ko": "뜨거운 물로 오래 씻지 말고 미지근한 물로 짧게 씻고 문지르지 말고 두드려 말리세요.",
    "es": "Haz baños cortos con agua tibia, no caliente, y sécate a toques en vez de frotar.",
    "fr": "Prenez des bains courts à l'eau tiède plutôt que chaude et séchez en tapotant sans frotter.",
    "zh": "洗澡时间要短、水温温热而非烫，轻拍擦干不要摩擦。",
    "zht": "洗澡時間要短、水溫溫熱而非燙，輕拍擦乾不要摩擦。",
    "pt": "Tome banhos curtos com água morna, não quente, e seque com batidinhas sem esfregar.",
    "de": "Baden Sie kurz und lauwarm statt heiß und tupfen Sie die Haut trocken statt zu rubbeln.",
    "it": "Fai bagni brevi con acqua tiepida, non calda, e asciuga tamponando senza strofinare."
   },
   "art": "pat-dry"
  },
  {
   "lvl": 1,
   "src": "AAD — Dermatologists' tips for relieving dry skin",
   "text": {
    "ja": "香料やアルコールを含む製品は刺激になることがあるため避ける。",
    "en": "Avoid products containing fragrance or alcohol, which can irritate dry skin.",
    "ko": "향이나 알코올이 든 제품은 건조한 피부를 자극할 수 있어 피하세요.",
    "es": "Evita productos con perfume o alcohol, que pueden irritar la piel seca.",
    "fr": "Évitez les produits parfumés ou alcoolisés, qui peuvent irriter la peau sèche.",
    "zh": "避免含香料或酒精的产品，它们可能刺激干燥皮肤。",
    "zht": "避免含香料或酒精的產品，它們可能刺激乾燥皮膚。",
    "pt": "Evite produtos com perfume ou álcool, que podem irritar a pele seca.",
    "de": "Meiden Sie Produkte mit Duftstoffen oder Alkohol, die trockene Haut reizen können.",
    "it": "Evita prodotti con profumo o alcol, che possono irritare la pelle secca."
   }
  }
 ],
 "dandruff": [
  {
   "lvl": 1,
   "src": "NHS — Dandruff",
   "text": {
    "ja": "薬用成分入りのフケ用シャンプーを表示どおり頭皮に数分置いてから流し、1か月ほど続けて様子を見る。",
    "en": "Use an anti-dandruff shampoo as directed, leaving it on the scalp for a few minutes before rinsing, and try it for about a month.",
    "ko": "비듬 샴푸를 표시대로 사용하고 두피에 몇 분 두었다가 헹구며 약 한 달간 써 보세요.",
    "es": "Usa un champú anticaspa según las indicaciones, dejándolo unos minutos en el cuero cabelludo antes de enjuagar, durante aproximadamente un mes.",
    "fr": "Utilisez un shampooing antipelliculaire selon les instructions, en le laissant quelques minutes sur le cuir chevelu avant de rincer, pendant environ un mois.",
    "zh": "按说明使用去屑洗发水，在头皮上停留几分钟再冲洗，坚持约一个月观察。",
    "zht": "按說明使用去屑洗髮精，在頭皮上停留幾分鐘再沖洗，堅持約一個月觀察。",
    "pt": "Use xampu anticaspa conforme as instruções, deixando-o alguns minutos no couro cabeludo antes de enxaguar, por cerca de um mês.",
    "de": "Verwenden Sie ein Anti-Schuppen-Shampoo nach Anleitung, lassen Sie es einige Minuten auf der Kopfhaut und rinsen Sie dann; etwa einen Monat testen.",
    "it": "Usa uno shampoo antiforfora secondo le istruzioni, lasciandolo alcuni minuti sul cuoio capelluto prima di risciacquare, per circa un mese."
   },
   "art": "shampoo-scalp"
  },
  {
   "lvl": 1,
   "src": "AAD — How to treat dandruff",
   "text": {
    "ja": "シャンプーは髪ではなく頭皮に泡立てて使う。",
    "en": "Lather dandruff shampoo into the scalp itself, not just the hair.",
    "ko": "샴푸는 머리카락이 아니라 두피에 거품 내어 사용하세요.",
    "es": "Aplica el champú con espuma sobre el cuero cabelludo, no solo sobre el pelo.",
    "fr": "Faites mousser le shampooing sur le cuir chevelu lui-même, pas seulement sur les cheveux.",
    "zh": "洗发时将泡沫涂在头皮上，而不仅仅是头发上。",
    "zht": "洗髮時將泡沫塗在頭皮上，而不僅僅是頭髮上。",
    "pt": "Aplique o xampu com espuma no couro cabeludo, não apenas nos fios.",
    "de": "Schäumen Sie das Shampoo auf der Kopfhaut selbst ein, nicht nur im Haar.",
    "it": "Applica lo shampoo schiumando sul cuoio capelluto stesso, non solo sui capelli."
   },
   "art": "shampoo-scalp"
  }
 ],
 "minorburn": [
  {
   "lvl": 1,
   "src": "NHS — Burns and scalds",
   "text": {
    "ja": "できるだけ早く、冷たい流水に20分間当てる。氷やバターなどは使わない。",
    "en": "Cool the burn under cool running water for 20 minutes as soon as possible; do not use ice or butter.",
    "ko": "가능한 한 빨리 시원한 흐르는 물에 20분간 식히세요. 얼음이나 버터는 쓰지 마세요.",
    "es": "Enfría la quemadura bajo agua corriente fresca durante 20 minutos cuanto antes; no uses hielo ni mantequilla.",
    "fr": "Refroidissez la brûlure sous l'eau courante fraîche pendant 20 minutes dès que possible; n'utilisez ni glace ni beurre.",
    "zh": "尽快用凉的自来水冲洗烧伤处20分钟；不要用冰或黄油。",
    "zht": "盡快用涼的自來水沖洗燒傷處20分鐘；不要用冰或黃油。",
    "pt": "Resfrie a queimadura em água corrente fresca por 20 minutos o quanto antes; não use gelo nem manteiga.",
    "de": "Kühlen Sie die Verbrennung möglichst bald 20 Minuten unter kühlem fließendem Wasser; kein Eis oder Butter verwenden.",
    "it": "Raffredda l'ustione sotto acqua corrente fresca per 20 minuti il prima possibile; non usare ghiaccio né burro."
   },
   "art": "burn-cool"
  },
  {
   "lvl": 1,
   "src": "NHS — Burns and scalds",
   "text": {
    "ja": "近くの衣服や装飾品は外すが、貼り付いたものは無理に剥がさない。",
    "en": "Remove clothing or jewellery near the burn, but do not remove anything stuck to it.",
    "ko": "화상 근처의 옷이나 장신구는 벗되, 달라붙은 것은 억지로 떼지 마세요.",
    "es": "Retira ropa o joyas cercanas, pero no quites nada que esté pegado a la quemadura.",
    "fr": "Retirez vêtements ou bijoux proches, mais ne retirez rien qui colle à la brûlure.",
    "zh": "取下烧伤附近的衣物或首饰，但不要强行去除粘在伤口上的东西。",
    "zht": "取下燒傷附近的衣物或首飾，但不要強行去除黏在傷口上的東西。",
    "pt": "Retire roupas ou joias próximas, mas não remova nada grudado na queimadura.",
    "de": "Entfernen Sie Kleidung oder Schmuck in der Nähe, aber nichts, das an der Verbrennung haftet.",
    "it": "Rimuovi vestiti o gioielli vicini, ma non togliere nulla attaccato all'ustione."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Burns and scalds",
   "text": {
    "ja": "冷やした後はラップを巻かずにゆるく載せて覆い、清潔に保つ。",
    "en": "After cooling, lay cling film loosely over the burn without wrapping it tightly, to keep it clean.",
    "ko": "식힌 후 랩을 감지 말고 느슨하게 올려 덮어 깨끗하게 유지하세요.",
    "es": "Tras enfriar, coloca film transparente suelto sobre la quemadura sin envolverla apretado, para mantenerla limpia.",
    "fr": "Après refroidissement, posez du film alimentaire sans serrer sur la brûlure pour la garder propre.",
    "zh": "冷却后将保鲜膜松松地盖在烧伤处，不要紧紧缠绕，以保持清洁。",
    "zht": "冷卻後將保鮮膜鬆鬆地蓋在燒傷處，不要緊緊纏繞，以保持清潔。",
    "pt": "Após resfriar, coloque filme plástico solto sobre a queimadura, sem apertar, para mantê-la limpa.",
    "de": "Legen Sie nach dem Kühlen Frischhaltefolie locker auf die Verbrennung, ohne sie fest zu wickeln, um sie sauber zu halten.",
    "it": "Dopo il raffreddamento, appoggia pellicola trasparente senza stringere sull'ustione per mantenerla pulita."
   },
   "art": "burn-clingfilm"
  }
 ],
 "heatrash": [
  {
   "lvl": 1,
   "src": "NHS — Heat rash (prickly heat)",
   "text": {
    "ja": "ゆったりした綿の服と軽い寝具を使い、皮膚を涼しく保つ。",
    "en": "Wear loose cotton clothing and use lightweight bedding to keep skin cool.",
    "ko": "헐렁한 면 옷을 입고 가벼운 침구를 사용해 피부를 시원하게 유지하세요.",
    "es": "Lleva ropa holgada de algodón y usa ropa de cama ligera para mantener la piel fresca.",
    "fr": "Portez des vêtements amples en coton et utilisez une literie légère pour garder la peau fraîche.",
    "zh": "穿宽松棉质衣物，使用轻薄寝具 以保持皮肤凉爽。",
    "zht": "穿寬鬆棉質衣物，使用輕薄寢具以保持皮膚涼爽。",
    "pt": "Use roupas largas de algodão e roupa de cama leve para manter a pele fresca.",
    "de": "Tragen Sie lockere Baumwollkleidung und leichte Bettwäsche, um die Haut kühl zu halten.",
    "it": "Indossa abiti larghi di cotone e usa biancheria da letto leggera per mantenere la pelle fresca."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Heat rash (prickly heat)",
   "text": {
    "ja": "冷たいシャワーや濡れ布で冷やし、掻かずに軽く叩く。",
    "en": "Cool the skin with cool showers or a damp cloth, and pat rather than scratch the rash.",
    "ko": "시원한 샤워나 젖은 천으로 식히고 긁지 말고 두드리세요.",
    "es": "Enfría la piel con duchas frescas o un paño húmedo y da toques en vez de rascar.",
    "fr": "Rafraîchissez la peau avec des douches fraîches ou un linge humide et tapotez sans gratter.",
    "zh": "用凉水淋浴或湿布降温，轻拍皮疹不要抓挠。",
    "zht": "用涼水淋浴或濕布降溫，輕拍皮疹不要抓撓。",
    "pt": "Resfrie com banhos frescos ou pano úmido e dê batidinhas em vez de coçar.",
    "de": "Kühlen Sie mit kühlen Duschen oder feuchtem Tuch und klopfen Sie statt zu kratzen.",
    "it": "Raffredda con docce fresche o panno umido e picchietta invece di grattare."
   },
   "art": "cool-cloth"
  },
  {
   "lvl": 1,
   "src": "NHS — Heat rash (prickly heat)",
   "text": {
    "ja": "香料入りのシャワージェルやクリームを避け、水分を十分に取る。",
    "en": "Avoid perfumed shower gels and creams, and drink plenty of fluid.",
    "ko": "향이 있는 샤워젤이나 크림을 피하고 물을 충분히 마시세요.",
    "es": "Evita geles y cremas perfumados y bebe mucho líquido.",
    "fr": "Évitez les gels douche et crèmes parfumés et buvez beaucoup de liquide.",
    "zh": "避免香型沐浴露和面霜，并多喝水。",
    "zht": "避免香型沐浴露和乳霜，並多喝水。",
    "pt": "Evite géis e cremes perfumados e beba bastante líquido.",
    "de": "Meiden Sie parfümierte Duschgels und Cremes und trinken Sie viel Flüssigkeit.",
    "it": "Evita gel doccia e creme profumati e bevi molti liquidi."
   }
  }
 ],
 "chilblains": [
  {
   "lvl": 1,
   "src": "Mayo Clinic — Chilblains",
   "text": {
    "ja": "冷えた皮膚は直接熱を当てず、ゆっくり優しく温め直す。",
    "en": "Rewarm cold skin slowly and gently, without direct heat, massage or rubbing.",
    "ko": "차가워진 피부는 직접 열을 대지 말고 천천히 부드럽게 다시 데우세요.",
    "es": "Recalienta la piel fría lenta y suavemente, sin calor directo, masaje ni frotamiento.",
    "fr": "Réchauffez la peau froide lentement et doucement, sans chaleur directe, massage ni frottement.",
    "zh": "缓慢温和地回暖受凉皮肤，不要直接加热、按摩或摩擦。",
    "zht": "緩慢溫和地回暖受涼皮膚，不要直接加熱、按摩或摩擦。",
    "pt": "Aqueça a pele fria lenta e suavemente, sem calor direto, massagem ou fricção.",
    "de": "Wärmen Sie kalte Haut langsam und sanft wieder auf, ohne direkte Hitze, Massage oder Reiben.",
    "it": "Riscalda la pelle fredda lentamente e delicatamente, senza calore diretto, massaggi o sfregamenti."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Chilblains",
   "text": {
    "ja": "手足を乾いた温かい状態に保ち、寒さへの曝露を避ける。",
    "en": "Keep affected skin dry and warm, and avoid further cold exposure where possible.",
    "ko": "환부를 건조하고 따뜻하게 유지하고 추가 냉기 노출을 피하세요.",
    "es": "Mantén la piel afectada seca y caliente y evita más exposición al frío si es posible.",
    "fr": "Gardez la peau atteinte sèche et au chaud et évitez toute nouvelle exposition au froid si possible.",
    "zh": "保持患处干燥温暖，尽量避免再次受寒。",
    "zht": "保持患處乾燥溫暖，盡量避免再次受寒。",
    "pt": "Mantenha a pele afetada seca e aquecida e evite nova exposição ao frio, se possível.",
    "de": "Halten Sie die betroffene Haut trocken und warm und vermeiden Sie weitere Kälte, wenn möglich.",
    "it": "Mantieni la pelle colpita asciutta e calda ed evita ulteriore esposizione al freddo, se possibile."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Chilblains",
   "text": {
    "ja": "水ぶくれや傷は清潔に覆い、掻かない。",
    "en": "Keep any blisters or sores clean and covered, and avoid scratching.",
    "ko": "물집이나 상처는 깨끗하게 덮고 긁지 마세요.",
    "es": "Mantén ampollas o llagas limpias y cubiertas y evita rascarte.",
    "fr": "Gardez les cloques ou plaies propres et couvertes et évitez de gratter.",
    "zh": "保持水泡或溃疡清洁并覆盖，避免抓挠。",
    "zht": "保持水泡或潰瘍清潔並覆蓋，避免抓撓。",
    "pt": "Mantenha bolhas ou feridas limpas e cobertas e evite coçar.",
    "de": "Halten Sie Blasen oder Wunden sauber und abgedeckt und vermeiden Sie Kratzen.",
    "it": "Mantieni vesciche o piaghe pulite e coperte ed evita di grattare."
   }
  }
 ],
 "lipcracks": [
  {
   "lvl": 1,
   "src": "AAD — Chapped lips",
   "text": {
    "ja": "ワセリンなど無香料の厚めの軟膏を日に何度もと寝る前に塗る。",
    "en": "Apply a thick, fragrance-free ointment such as white petroleum jelly several times a day and before bed.",
    "ko": "바셀린 같은 무향의 두꺼운 연고를 하루 여러 번과 자기 전에 바르세요.",
    "es": "Aplica una pomada espesa sin perfume, como vaselina blanca, varias veces al día y antes de dormir.",
    "fr": "Appliquez une pommade épaisse sans parfum, comme la vaseline blanche, plusieurs fois par jour et avant le coucher.",
    "zh": "每天多次及睡前涂抹厚实的无香料软膏，如白凡士林。",
    "zht": "每天多次及睡前塗抹厚實的無香料軟膏，如白凡士林。",
    "pt": "Aplique uma pomada espessa sem perfume, como vaselina branca, várias vezes ao dia e antes de dormir.",
    "de": "Tragen Sie mehrmals täglich und vor dem Schlafengehen eine dicke, parfümfreie Salbe wie weiße Vaseline auf.",
    "it": "Applica una pomata densa senza profumo, come vaselina bianca, più volte al giorno e prima di dormire."
   },
   "art": "lip-ointment"
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic — Chapped lips",
   "text": {
    "ja": "唇を舐めたり皮をむいたりせず、刺激する成分入りのリップは止める。",
    "en": "Do not lick or pick your lips, and stop lip products that sting or burn.",
    "ko": "입술을 핥거나 뜯지 말고, 따갑거나 화끈거리는 립 제품은 중단하세요.",
    "es": "No te lamas ni te arranques la piel de los labios y deja los productos que escuezan o quemen.",
    "fr": "Ne léchez pas et n'arrachez pas vos lèvres, et arrêtez les produits qui piquent ou brûlent.",
    "zh": "不要舔或撕嘴唇，停用会刺痛或灼烧的唇部产品。",
    "zht": "不要舔或撕嘴唇，停用會刺痛或灼燒的唇部產品。",
    "pt": "Não lamba nem arranque a pele dos lábios e pare produtos que ardam ou queimem.",
    "de": "Lecken oder zupfen Sie nicht an den Lippen und setzen Sie Produkte ab, die stechen oder brennen.",
    "it": "Non leccare né staccare la pelle delle labbra e interrompi i prodotti che pizzicano o bruciano."
   }
  },
  {
   "lvl": 2,
   "src": "Cleveland Clinic — Chapped lips",
   "text": {
    "ja": "室内が乾燥する場合は加湿器が役立つことがあるが、証拠は限られる。",
    "en": "Using a humidifier may help when indoor air is very dry, although evidence is limited.",
    "ko": "실내 공기가 매우 건조할 때 가습기가 도움이 될 수 있지만 근거는 제한적입니다.",
    "es": "Un humidificador puede ayudar si el aire interior es muy seco, aunque la evidencia es limitada.",
    "fr": "Un humidificateur peut aider si l'air intérieur est très sec, mais les preuves sont limitées.",
    "zh": "室内空气非常干燥时加湿器可能有帮助，但证据有限。",
    "zht": "室內空氣非常乾燥時加濕器可能有幫助，但證據有限。",
    "pt": "Um umidificador pode ajudar quando o ar interno está muito seco, embora as evidências sejam limitadas.",
    "de": "Ein Luftbefeuchter kann bei sehr trockener Raumluft helfen, die Evidenz ist jedoch begrenzt.",
    "it": "Un umidificatore può aiutare se l'aria interna è molto secca, ma le prove sono limitate."
   },
   "art": "humidifier"
  }
 ],
 "corns": [
  {
   "lvl": 1,
   "src": "NHS — Corns and calluses",
   "text": {
    "ja": "温水に浸して柔らかくし、軽石やフットファイルで硬い皮膚を定期的に優しく落とす。",
    "en": "Soak in warm water to soften, then regularly use a pumice stone or foot file gently on hard skin.",
    "ko": "따뜻한 물에 담가 부드럽게 한 뒤 경석이나 풋파일로 굳은 피부를 정기적으로 부드럽게 제거하세요.",
    "es": "Remoja en agua tibia para ablandar y usa regularmente piedra pómez o lima para pies con suavidad.",
    "fr": "Trempez dans l'eau tiède pour ramollir, puis utilisez régulièrement et doucement une pierre ponce ou une lime.",
    "zh": "用温水浸泡软化，然后定期用浮石或足锉轻柔处理硬皮。",
    "zht": "用溫水浸泡軟化，然後定期用浮石或足銼輕柔處理硬皮。",
    "pt": "Deixe de molho em água morna para amolecer e use pedra-pomes ou lixa para pés suavemente com regularidade.",
    "de": "Weichen Sie in warmem Wasser ein und verwenden Sie regelmäßig sanft einen Bimsstein oder eine Fußfeile.",
    "it": "Ammolla in acqua tiepida per ammorbidire e usa regolarmente e delicatamente pietra pomice o lima per piedi."
   },
   "art": "foot-soak-pumice"
  },
  {
   "lvl": 1,
   "src": "NHS — Corns and calluses",
   "text": {
    "ja": "幅広で当たりの柔らかい靴やクッション性のある靴下・中敷きで摩擦と圧を減らす。",
    "en": "Wear wide, well-fitting shoes with soft soles, cushioned socks and soft insoles to reduce rubbing and pressure.",
    "ko": "폭이 넓고 잘 맞는 부드러운 밑창 신발과 쿠션 양말·깔창으로 마찰과 압력을 줄이세요.",
    "es": "Lleva zapatos anchos y cómodos de suela blanda, calcetines acolchados y plantillas suaves para reducir roce y presión.",
    "fr": "Portez des chaussures larges et adaptées à semelle souple, des chaussettes rembourrées et des semelles souples pour réduire frottement et pression.",
    "zh": "穿宽松合脚、软底的鞋，配厚袜和软鞋垫，以减少摩擦和压力。",
    "zht": "穿寬鬆合腳、軟底的鞋，配厚襪和軟鞋墊，以減少摩擦和壓力。",
    "pt": "Use sapatos largos e confortáveis de sola macia, meias acolchoadas e palmilhas macias para reduzir atrito e pressão.",
    "de": "Tragen Sie weite, gut sitzende Schuhe mit weicher Sohle, gepolsterte Socken und weiche Einlagen gegen Reibung und Druck.",
    "it": "Indossa scarpe larghe e comode con suola morbida, calze imbottite e solette morbide per ridurre sfregamento e pressione."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Corns and calluses",
   "text": {
    "ja": "自分で切り取らず、保湿して皮膚を柔らかく保つ。",
    "en": "Do not try to cut corns or calluses off yourself; moisturise to keep the skin soft.",
    "ko": "스스로 잘라내려 하지 말고 보습해 피부를 부드럽게 유지하세요.",
    "es": "No intentes cortarte los callos tú mismo; hidrata para mantener la piel suave.",
    "fr": "N'essayez pas de couper vous-même cors ou callosités; hydratez pour garder la peau souple.",
    "zh": "不要自行切除鸡眼或老茧；保湿以保持皮肤柔软。",
    "zht": "不要自行切除雞眼或老繭；保濕以保持皮膚柔軟。",
    "pt": "Não tente cortar calos você mesmo; hidrate para manter a pele macia.",
    "de": "Schneiden Sie Hühneraugen oder Hornhaut nicht selbst ab; cremen Sie die Haut weich.",
    "it": "Non cercare di tagliare calli o duroni da solo; idrata per mantenere la pelle morbida."
   }
  }
 ],
 "warts": [
  {
   "lvl": 1,
   "src": "NHS — Warts and verrucas",
   "text": {
    "ja": "触った後は手を洗い、タオルや靴下・靴を共有しない。",
    "en": "Wash your hands after touching a wart, and do not share towels, socks or shoes.",
    "ko": "사마귀를 만진 후 손을 씻고 수건·양말·신발을 공유하지 마세요.",
    "es": "Lávate las manos tras tocar una verruga y no compartas toallas, calcetines ni zapatos.",
    "fr": "Lavez-vous les mains après avoir touché une verrue et ne partagez pas serviettes, chaussettes ni chaussures.",
    "zh": "触摸疣后洗手，不要共用毛巾、袜子或鞋子。",
    "zht": "觸摸疣後洗手，不要共用毛巾、襪子或鞋子。",
    "pt": "Lave as mãos após tocar uma verruga e não compartilhe toalhas, meias ou sapatos.",
    "de": "Waschen Sie nach dem Berühren einer Warze die Hände und teilen Sie keine Handtücher, Socken oder Schuhe.",
    "it": "Lava le mani dopo aver toccato una verruca e non condividere asciugamani, calze o scarpe."
   },
   "art": "handwash"
  },
  {
   "lvl": 1,
   "src": "NHS — Warts and verrucas",
   "text": {
    "ja": "掻いたりむしったりせず、水泳時は絆創膏で覆う。",
    "en": "Do not scratch or pick a wart, and cover it with a plaster when swimming.",
    "ko": "사마귀를 긁거나 뜯지 말고 수영할 때는 반창고로 덮으세요.",
    "es": "No rasques ni arranques la verruga y cúbrela con un apósito al nadar.",
    "fr": "Ne grattez pas et n'arrachez pas la verrue et couvrez-la d'un pansement à la piscine.",
    "zh": "不要抓挠或抠疣，游泳时用创可贴覆盖。",
    "zht": "不要抓撓或摳疣，游泳時用OK繃覆蓋。",
    "pt": "Não coce nem arranque a verruga e cubra-a com curativo ao nadar.",
    "de": "Kratzen oder zupfen Sie nicht an der Warze und decken Sie sie beim Schwimmen mit einem Pflaster ab.",
    "it": "Non grattare né staccare la verruca e coprila con un cerotto quando nuoti."
   }
  },
  {
   "lvl": 2,
   "src": "Mayo Clinic — Common warts",
   "text": {
    "ja": "ダクトテープで覆う方法は小規模研究で結果が分かれており、効果は確実ではない。",
    "en": "Covering a wart with duct tape has shown mixed results in small studies, so its benefit is uncertain.",
    "ko": "덕트테이프로 덮는 방법은 소규모 연구에서 결과가 엇갈려 효과가 확실하지 않습니다.",
    "es": "Cubrir la verruga con cinta adhesiva ha dado resultados mixtos en estudios pequeños, por lo que su beneficio es incierto.",
    "fr": "Couvrir la verrue de ruban adhésif a donné des résultats mitigés dans de petites études; son bénéfice est incertain.",
    "zh": "用胶带覆盖疣在小规模研究中结果不一，效果不确定。",
    "zht": "用膠帶覆蓋疣在小規模研究中結果不一，效果不確定。",
    "pt": "Cobrir a verruga com fita adesiva teve resultados mistos em estudos pequenos, então o benefício é incerto.",
    "de": "Eine Warze mit Klebeband abzudecken zeigte in kleinen Studien gemischte Ergebnisse; der Nutzen ist unsicher.",
    "it": "Coprire la verruca con nastro adesivo ha dato risultati contrastanti in piccoli studi; il beneficio è incerto."
   }
  }
 ],
 "melasma": [
  {
   "lvl": 1,
   "src": "AAD — Melasma: self-care",
   "text": {
    "ja": "曇りの日も毎日、広域スペクトルのSPF30以上の日焼け止めを使い、屋外では2時間ごとに塗り直す。",
    "en": "Use broad-spectrum sunscreen of SPF 30 or higher every day, even when cloudy, and reapply every two hours outdoors.",
    "ko": "흐린 날에도 매일 SPF30 이상의 광범위 자외선 차단제를 쓰고 야외에서는 2시간마다 덧바르세요.",
    "es": "Usa protector solar de amplio espectro SPF 30 o más cada día, incluso nublado, y reaplica cada dos horas al aire libre.",
    "fr": "Utilisez chaque jour un écran solaire à large spectre SPF 30 ou plus, même par temps nuageux, et réappliquez toutes les deux heures dehors.",
    "zh": "每天使用SPF30以上的广谱防晒霜，阴天也要用，户外每两小时补涂。",
    "zht": "每天使用SPF30以上的廣譜防曬霜，陰天也要用，戶外每兩小時補塗。",
    "pt": "Use protetor solar de amplo espectro FPS 30 ou mais todos os dias, mesmo nublado, e reaplique a cada duas horas ao ar livre.",
    "de": "Verwenden Sie täglich, auch bei Bewölkung, Breitband-Sonnenschutz mit LSF 30 oder höher und tragen Sie ihn draußen alle zwei Stunden erneut auf.",
    "it": "Usa ogni giorno una protezione solare ad ampio spettro SPF 30 o superiore, anche con nuvole, e riapplicala ogni due ore all'aperto."
   },
   "art": "sunscreen"
  },
  {
   "lvl": 1,
   "src": "AAD — Melasma: self-care",
   "text": {
    "ja": "日陰を求め、つばの広い帽子や日焼け防止の衣服で肌を守る。",
    "en": "Seek shade and wear a wide-brimmed hat and sun-protective clothing.",
    "ko": "그늘을 찾고 챙 넓은 모자와 자외선 차단 의류를 착용하세요.",
    "es": "Busca la sombra y lleva sombrero de ala ancha y ropa protectora del sol.",
    "fr": "Cherchez l'ombre et portez un chapeau à large bord et des vêtements protecteurs.",
    "zh": "寻找阴凉处，戴宽边帽并穿防晒衣物。",
    "zht": "尋找陰涼處，戴寬邊帽並穿防曬衣物。",
    "pt": "Procure sombra e use chapéu de aba larga e roupas com proteção solar.",
    "de": "Suchen Sie Schatten und tragen Sie einen breitkrempigen Hut und sonnenschützende Kleidung.",
    "it": "Cerca l'ombra e indossa cappello a tesa larga e abiti protettivi dal sole."
   }
  },
  {
   "lvl": 1,
   "src": "AAD — Melasma: self-care",
   "text": {
    "ja": "可視光も悪化要因になるため、酸化鉄を含む色付き日焼け止めが役立つことがある。",
    "en": "A tinted sunscreen containing iron oxides can help, because visible light can worsen melasma.",
    "ko": "가시광선도 악화시킬 수 있어 산화철이 든 틴티드 자외선 차단제가 도움이 될 수 있습니다.",
    "es": "Un protector con color que contenga óxidos de hierro puede ayudar, porque la luz visible puede empeorar el melasma.",
    "fr": "Un écran teinté contenant des oxydes de fer peut aider, car la lumière visible peut aggraver le mélasma.",
    "zh": "含氧化铁的有色防晒霜可能有帮助，因为可见光可加重黄褐斑。",
    "zht": "含氧化鐵的有色防曬霜可能有幫助，因為可見光可加重黃褐斑。",
    "pt": "Um protetor com cor contendo óxidos de ferro pode ajudar, pois a luz visível pode piorar o melasma.",
    "de": "Getönter Sonnenschutz mit Eisenoxiden kann helfen, da sichtbares Licht Melasma verschlimmern kann.",
    "it": "Una protezione colorata con ossidi di ferro può aiutare, perché la luce visibile può peggiorare il melasma."
   }
  },
  {
   "lvl": 1,
   "src": "AAD — Melasma: self-care",
   "text": {
    "ja": "ヒリヒリする製品は色素沈着を悪化させることがあるため、優しく無香料のケアに替える。",
    "en": "Switch to gentle, fragrance-free skin care, as products that sting or burn can worsen pigmentation.",
    "ko": "따갑거나 화끈거리는 제품은 색소침착을 악화시킬 수 있어 순한 무향 제품으로 바꾸세요.",
    "es": "Cambia a productos suaves y sin perfume, ya que los que escuecen o queman pueden empeorar la pigmentación.",
    "fr": "Passez à des soins doux et sans parfum, car les produits qui piquent ou brûlent peuvent aggraver la pigmentation.",
    "zh": "改用温和无香料护肤品，因为刺痛或灼烧的产品可能加重色素沉着。",
    "zht": "改用溫和無香料護膚品，因為刺痛或灼燒的產品可能加重色素沉著。",
    "pt": "Mude para produtos suaves e sem perfume, pois os que ardem podem piorar a pigmentação.",
    "de": "Wechseln Sie zu sanfter, parfümfreier Pflege, da stechende oder brennende Produkte die Pigmentierung verschlimmern können.",
    "it": "Passa a prodotti delicati e senza profumo, perché quelli che pizzicano o bruciano possono peggiorare la pigmentazione."
   }
  }
 ],
 "fungus": [
  {
   "lvl": 1,
   "src": "NHS — Athlete's foot",
   "text": {
    "ja": "洗った後は足指の間まで軽く押さえてよく乾かす。",
    "en": "Dry your feet thoroughly after washing, dabbing especially between the toes.",
    "ko": "씻은 후 발가락 사이까지 두드려 잘 말리세요.",
    "es": "Sécate bien los pies tras lavarlos, sobre todo entre los dedos, a toques.",
    "fr": "Séchez bien vos pieds après la toilette, surtout entre les orteils, en tapotant.",
    "zh": "洗脚后彻底擦干，尤其是指缝间，轻拍而不要摩擦。",
    "zht": "洗腳後徹底擦乾，尤其是指縫間，輕拍而不要摩擦。",
    "pt": "Seque bem os pés após lavar, sobretudo entre os dedos, com batidinhas.",
    "de": "Trocknen Sie die Füße nach dem Waschen gründlich, besonders zwischen den Zehen, durch Tupfen.",
    "it": "Asciuga bene i piedi dopo il lavaggio, soprattutto tra le dita, tamponando."
   },
   "art": "dry-feet"
  },
  {
   "lvl": 1,
   "src": "NHS — Athlete's foot",
   "text": {
    "ja": "毎日清潔な靴下を履き、同じ靴を2〜3日以上続けて履かない。",
    "en": "Wear clean socks every day and do not wear the same shoes for more than 2 to 3 days in a row.",
    "ko": "매일 깨끗한 양말을 신고 같은 신발을 2~3일 이상 연속 신지 마세요.",
    "es": "Lleva calcetines limpios cada día y no uses los mismos zapatos más de 2 o 3 días seguidos.",
    "fr": "Portez des chaussettes propres chaque jour et ne portez pas les mêmes chaussures plus de 2 à 3 jours de suite.",
    "zh": "每天穿干净袜子，不要连续2-3天以上穿同一双鞋。",
    "zht": "每天穿乾淨襪子，不要連續2-3天以上穿同一雙鞋。",
    "pt": "Use meias limpas todos os dias e não use o mesmo calçado por mais de 2 a 3 dias seguidos.",
    "de": "Tragen Sie täglich saubere Socken und dieselben Schuhe nicht mehr als 2 bis 3 Tage hintereinander.",
    "it": "Indossa calze pulite ogni giorno e non usare le stesse scarpe per più di 2 o 3 giorni di fila."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Athlete's foot",
   "text": {
    "ja": "更衣室やシャワーでは素足で歩かずサンダルを履き、タオルや靴を共有しない。",
    "en": "Wear flip-flops in changing rooms and showers instead of walking barefoot, and do not share towels or shoes.",
    "ko": "탈의실이나 샤워실에서는 맨발로 걷지 말고 슬리퍼를 신고 수건이나 신발을 공유하지 마세요.",
    "es": "Usa chanclas en vestuarios y duchas en vez de ir descalzo y no compartas toallas ni zapatos.",
    "fr": "Portez des tongs dans les vestiaires et douches au lieu de marcher pieds nus et ne partagez pas serviettes ni chaussures.",
    "zh": "在更衣室和淋浴间穿拖鞋不要赤脚，不要共用毛巾或鞋子。",
    "zht": "在更衣室和淋浴間穿拖鞋不要赤腳，不要共用毛巾或鞋子。",
    "pt": "Use chinelos em vestiários e chuveiros em vez de andar descalço e não compartilhe toalhas ou calçados.",
    "de": "Tragen Sie in Umkleiden und Duschen Badeschuhe statt barfuß zu laufen und teilen Sie keine Handtücher oder Schuhe.",
    "it": "Indossa ciabatte in spogliatoi e docce invece di camminare scalzo e non condividere asciugamani o scarpe."
   }
  }
 ],
 "athletesfoot": [
  {
   "lvl": 1,
   "src": "CDC — Ringworm",
   "text": {
    "ja": "皮膚を清潔で乾いた状態に保ち、汗をかいたら着替える。",
    "en": "Keep the skin clean and dry, and change out of sweaty clothing promptly.",
    "ko": "피부를 깨끗하고 건조하게 유지하고 땀에 젖은 옷은 바로 갈아입으세요.",
    "es": "Mantén la piel limpia y seca y cámbiate pronto la ropa sudada.",
    "fr": "Gardez la peau propre et sèche et changez rapidement les vêtements trempés de sueur.",
    "zh": "保持皮肤清洁干燥，出汗后及时更换衣物。",
    "zht": "保持皮膚清潔乾燥，出汗後及時更換衣物。",
    "pt": "Mantenha a pele limpa e seca e troque logo roupas suadas.",
    "de": "Halten Sie die Haut sauber und trocken und wechseln Sie verschwitze Kleidung rasch.",
    "it": "Mantieni la pelle pulita e asciutta e cambia subito gli abiti sudati."
   }
  },
  {
   "lvl": 1,
   "src": "CDC — Ringworm",
   "text": {
    "ja": "タオル・衣類・寝具を共有せず、触れた衣類は洗濯する。",
    "en": "Do not share towels, clothing or bedding, and wash items that touched the rash.",
    "ko": "수건·옷·침구를 공유하지 말고 발진에 닿은 물품은 세탁하세요.",
    "es": "No compartas toallas, ropa ni ropa de cama y lava lo que haya tocado la erupción.",
    "fr": "Ne partagez pas serviettes, vêtements ni literie et lavez ce qui a touché l'éruption.",
    "zh": "不要共用毛巾、衣物或床上用品，清洗接触过皮疹的物品。",
    "zht": "不要共用毛巾、衣物或床上用品，清洗接觸過皮疹的物品。",
    "pt": "Não compartilhe toalhas, roupas ou roupa de cama e lave itens que tocaram a erupção.",
    "de": "Teilen Sie keine Handtücher, Kleidung oder Bettwäsche und waschen Sie alles, was den Ausschlag berührt hat.",
    "it": "Non condividere asciugamani, vestiti o biancheria e lava ciò che ha toccato l'eruzione."
   }
  },
  {
   "lvl": 1,
   "src": "CDC — Ringworm",
   "text": {
    "ja": "掻かず、爪を短く清潔に保って広がりを抑える。",
    "en": "Avoid scratching and keep fingernails short and clean to help limit spread.",
    "ko": "긁지 말고 손톱을 짧고 깨끗하게 유지해 확산을 줄이세요.",
    "es": "Evita rascarte y mantén las uñas cortas y limpias para limitar la propagación.",
    "fr": "Évitez de gratter et gardez les ongles courts et propres pour limiter la propagation.",
    "zh": "避免抓挠，保持指甲短而清洁，以减少传播。",
    "zht": "避免抓撓，保持指甲短而清潔，以減少傳播。",
    "pt": "Evite coçar e mantenha as unhas curtas e limpas para limitar a propagação.",
    "de": "Vermeiden Sie Kratzen und halten Sie die Fingernägel kurz und sauber, um Ausbreitung zu begrenzen.",
    "it": "Evita di grattare e tieni le unghie corte e pulite per limitare la diffusione."
   }
  }
 ],
 "sweatodor": [
  {
   "lvl": 1,
   "src": "NHS — Body odour (BO)",
   "text": {
    "ja": "脇・鼠径部・足を石けんで少なくとも1日2回洗い、よく乾かす。",
    "en": "Wash armpits, groin and feet with soap at least twice a day and dry thoroughly.",
    "ko": "겨드랑이·사타구니·발을 비누로 하루 최소 두 번 씻고 잘 말리세요.",
    "es": "Lava axilas, ingles y pies con jabón al menos dos veces al día y sécalos bien.",
    "fr": "Lavez aisselles, aine et pieds au savon au moins deux fois par jour et séchez soigneusement.",
    "zh": "每天至少两次用肥皂清洗腋下、腹股沟和脚，并彻底擦干。",
    "zht": "每天至少兩次用肥皂清洗腋下、腹股溝和腳，並徹底擦乾。",
    "pt": "Lave axilas, virilha e pés com sabão pelo menos duas vezes ao dia e seque bem.",
    "de": "Waschen Sie Achseln, Leiste und Füße mindestens zweimal täglich mit Seife und trocknen Sie sie gründlich.",
    "it": "Lava ascelle, inguine e piedi con sapone almeno due volte al giorno e asciuga bene."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Body odour (BO)",
   "text": {
    "ja": "制汗剤やデオドラントを使い、衣服は定期的に着替えて洗う。",
    "en": "Use antiperspirants and deodorants, and change and wash clothes regularly.",
    "ko": "발한억제제와 데오도란트를 사용하고 옷은 정기적으로 갈아입고 세탁하세요.",
    "es": "Usa antitranspirantes y desodorantes y cambia y lava la ropa con regularidad.",
    "fr": "Utilisez antitranspirants et déodorants et changez et lavez vos vêtements régulièrement.",
    "zh": "使用止汗剂和除臭剂，定期更换和清洗衣物。",
    "zht": "使用止汗劑和除臭劑，定期更換和清洗衣物。",
    "pt": "Use antitranspirantes e desodorantes e troque e lave as roupas regularmente.",
    "de": "Verwenden Sie Antitranspirantien und Deodorants und wechseln und waschen Sie Kleidung regelmäßig.",
    "it": "Usa antitraspiranti e deodoranti e cambia e lava i vestiti regolarmente."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Body odour (BO)",
   "text": {
    "ja": "綿などの天然素材のゆったりした服と吸湿性のある靴下を選び、靴下は日に2回替える。",
    "en": "Wear loose natural fabrics such as cotton and moisture-wicking socks, changing socks at least twice a day.",
    "ko": "면 같은 천연 소재의 헐렁한 옷과 습기를 흡수하는 양말을 신고 양말은 하루 최소 두 번 갈아 신으세요.",
    "es": "Lleva tejidos naturales holgados como algodón y calcetines que absorban la humedad, cambiándolos al menos dos veces al día.",
    "fr": "Portez des tissus naturels amples comme le coton et des chaussettes absorbantes, à changer au moins deux fois par jour.",
    "zh": "穿棉等天然面料的宽松衣物和吸湿袜，每天至少换两次袜子。",
    "zht": "穿棉等天然面料的寬鬆衣物和吸濕襪，每天至少換兩次襪子。",
    "pt": "Use tecidos naturais largos como algodão e meias que absorvam umidade, trocando-as pelo menos duas vezes ao dia.",
    "de": "Tragen Sie lockere Naturfasern wie Baumwolle und feuchtigkeitsableitende Socken, die Sie mindestens zweimal täglich wechseln.",
    "it": "Indossa tessuti naturali larghi come il cotone e calze traspiranti, cambiandole almeno due volte al giorno."
   }
  }
 ],
 "eyestrain": [
  {
   "lvl": 1,
   "src": "AAO / Moorfields NHS — Eye strain",
   "text": {
    "ja": "画面作業中は20分ごとに、約6メートル先を20秒間見て目を休ませましょう。",
    "en": "During screen work, every 20 minutes look at something about 6 metres away for 20 seconds to rest your eyes.",
    "ko": "화면 작업 중에는 20분마다 약 6미터 떨어진 곳을 20초간 바라보며 눈을 쉬게 하세요.",
    "es": "Durante el uso de pantallas, cada 20 minutos mire algo a unos 6 metros durante 20 segundos para descansar la vista.",
    "fr": "Pendant le travail sur écran, toutes les 20 minutes, regardez un objet à environ 6 mètres pendant 20 secondes pour reposer vos yeux.",
    "zh": "使用屏幕时，每20分钟看向约6米远处20秒，让眼睛休息。",
    "zht": "使用螢幕時，每20分鐘看向約6公尺遠處20秒，讓眼睛休息。",
    "pt": "Durante o uso de telas, a cada 20 minutos olhe para algo a cerca de 6 metros por 20 segundos para descansar os olhos.",
    "de": "Schauen Sie bei Bildschirmarbeit alle 20 Minuten 20 Sekunden lang auf etwas etwa 6 Meter Entferntes, um Ihre Augen zu entlasten.",
    "it": "Durante il lavoro allo schermo, ogni 20 minuti guardi qualcosa a circa 6 metri di distanza per 20 secondi per riposare gli occhi."
   },
   "art": "look-far"
  },
  {
   "lvl": 1,
   "src": "NHS — Dry eyes",
   "text": {
    "ja": "画面は目の高さより少し下、腕の長さほど離し、まばたきを意識し、まぶしさや乾燥した空気を避けましょう。",
    "en": "Keep your screen slightly below eye level at about arm's length, blink consciously, and avoid glare and dry air.",
    "ko": "화면은 눈높이보다 약간 아래, 팔 길이 정도 거리에 두고, 의식적으로 눈을 깜빡이며, 눈부심과 건조한 공기를 피하세요.",
    "es": "Mantenga la pantalla ligeramente por debajo de los ojos, a la distancia de un brazo, parpadee conscientemente y evite el deslumbramiento y el aire seco.",
    "fr": "Placez l'écran légèrement sous le niveau des yeux, à bout de bras, clignez volontairement des yeux et évitez l'éblouissement et l'air sec.",
    "zh": "将屏幕置于略低于眼睛、约一臂远处，有意识地眨眼，并避免眩光和干燥空气。",
    "zht": "將螢幕置於略低於眼睛、約一臂遠處，有意識地眨眼，並避免眩光和乾燥空氣。",
    "pt": "Mantenha a tela ligeiramente abaixo dos olhos, à distância de um braço, pisque conscientemente e evite brilho excessivo e ar seco.",
    "de": "Halten Sie den Bildschirm etwas unter Augenhöhe und etwa eine Armlänge entfernt, blinzeln Sie bewusst und vermeiden Sie Blendung und trockene Luft.",
    "it": "Tenga lo schermo leggermente sotto il livello degli occhi, a circa un braccio di distanza, sbatta le palpebre consapevolmente ed eviti abbagliamento e aria secca."
   },
   "art": "screen-posture"
  }
 ],
 "dryeye": [
  {
   "lvl": 1,
   "src": "NHS — Dry eyes",
   "text": {
    "ja": "清潔な布を温めて閉じたまぶたに数分当て、まぶたの縁を優しく拭う温罨法とまぶたの衛生が助けになることがあります。",
    "en": "A warm compress — a clean warm cloth on closed eyelids for a few minutes — plus gentle eyelid hygiene may help.",
    "ko": "깨끗한 따뜻한 천을 감은 눈꺼풀에 몇 분간 대는 온찜질과 부드러운 눈꺼풀 위생이 도움이 될 수 있습니다.",
    "es": "Una compresa tibia —un paño limpio y tibio sobre los párpados cerrados durante unos minutos— y una higiene suave de los párpados pueden ayudar.",
    "fr": "Une compresse chaude — un linge propre et chaud sur les paupières fermées pendant quelques minutes — et une hygiène douce des paupières peuvent aider.",
    "zh": "用干净的温布敷在闭合的眼睑上几分钟，并轻柔清洁眼睑，可能有所帮助。",
    "zht": "用乾淨的溫布敷在閉合的眼瞼上幾分鐘，並輕柔清潔眼瞼，可能有幫助。",
    "pt": "Uma compressa morna — um pano limpo e morno sobre as pálpebras fechadas por alguns minutos — e uma higiene suave das pálpebras podem ajudar.",
    "de": "Eine warme Kompresse — ein sauberes warmes Tuch für einige Minuten auf den geschlossenen Lidern — und sanfte Lidhygiene können helfen.",
    "it": "Un impacco caldo — un panno pulito e caldo sulle palpebre chiuse per alcuni minuti — e una delicata igiene delle palpebre possono aiutare."
   },
   "art": "eye-compress"
  },
  {
   "lvl": 1,
   "src": "NHS — Dry eyes",
   "text": {
    "ja": "画面の休憩を取り、煙や風や乾燥した空気を避け、必要なら加湿し、コンタクトを眼鏡に替えて休ませましょう。",
    "en": "Take screen breaks, avoid smoke, wind and dry air, humidify the air if needed, and rest your eyes by wearing glasses instead of contact lenses at times.",
    "ko": "화면 휴식을 취하고 연기, 바람, 건조한 공기를 피하며, 필요하면 가습하고, 때로는 콘택트렌즈 대신 안경을 써서 눈을 쉬게 하세요.",
    "es": "Haga pausas de pantalla, evite el humo, el viento y el aire seco, humidifique el aire si es necesario y descanse los ojos usando gafas en lugar de lentes de contacto a veces.",
    "fr": "Faites des pauses d'écran, évitez la fumée, le vent et l'air sec, humidifiez l'air si besoin et reposez vos yeux en portant parfois des lunettes plutôt que des lentilles.",
    "zh": "定时离开屏幕休息，避免烟雾、风和干燥空气，必要时加湿，有时改戴眼镜代替隐形眼镜让眼睛休息。",
    "zht": "定時離開螢幕休息，避免煙霧、風和乾燥空氣，必要時加濕，有時改戴眼鏡代替隱形眼鏡讓眼睛休息。",
    "pt": "Faça pausas das telas, evite fumaça, vento e ar seco, umidifique o ar se necessário e, às vezes, descanse os olhos usando óculos em vez de lentes de contato.",
    "de": "Machen Sie Bildschirmpausen, meiden Sie Rauch, Wind und trockene Luft, befeuchten Sie bei Bedarf die Luft und gönnen Sie Ihren Augen zeitweise Ruhe mit einer Brille statt Kontaktlinsen.",
    "it": "Faccia pause dallo schermo, eviti fumo, vento e aria secca, umidifichi l'aria se necessario e a volte riposi gli occhi con gli occhiali invece delle lenti a contatto."
   }
  },
  {
   "lvl": 2,
   "src": "Cochrane — Omega-3 for dry eye",
   "text": {
    "ja": "オメガ3脂肪酸がドライアイに効く可能性は示されていますが、証拠はまだ限定的で確実ではありません。",
    "en": "Omega-3 fatty acids have been suggested for dry eye, but the evidence is still limited and uncertain.",
    "ko": "오메가3 지방산이 안구건조에 도움이 될 가능성이 제시되었지만, 근거는 아직 제한적이고 불확실합니다.",
    "es": "Se ha sugerido que los ácidos grasos omega-3 ayudan al ojo seco, pero la evidencia aún es limitada e incierta.",
    "fr": "Les acides gras oméga-3 ont été proposés pour la sécheresse oculaire, mais les preuves restent limitées et incertaines.",
    "zh": "有人提出欧米伽3脂肪酸对干眼有帮助，但证据仍然有限且不确定。",
    "zht": "有人提出 Omega-3 脂肪酸對乾眼有幫助，但證據仍然有限且不確定。",
    "pt": "Os ácidos graxos ômega-3 foram sugeridos para olho seco, mas as evidências ainda são limitadas e incertas.",
    "de": "Omega-3-Fettsäuren wurden bei trockenen Augen vorgeschlagen, die Evidenz ist jedoch noch begrenzt und unsicher.",
    "it": "Gli acidi grassi omega-3 sono stati proposti per l'occhio secco, ma le prove sono ancora limitate e incerte."
   }
  }
 ],
 "redeye": [
  {
   "lvl": 1,
   "src": "NHS — Red eye",
   "text": {
    "ja": "目を触ったりこすったりせず、充血が治まるまではコンタクトレンズの使用をやめましょう。痛みや視力の変化があれば早めに受診してください。",
    "en": "Try not to touch or rub your eye and do not wear contact lenses until it settles; seek care promptly if there is pain or any change in vision.",
    "ko": "눈을 만지거나 비비지 말고, 충혈이 가라앉을 때까지 콘택트렌즈를 착용하지 마세요. 통증이나 시력 변화가 있으면 빨리 진료를 받으세요.",
    "es": "Procure no tocar ni frotarse el ojo y no use lentes de contacto hasta que mejore; busque atención pronto si hay dolor o cambios en la visión.",
    "fr": "Évitez de toucher ou de frotter votre œil et ne portez pas de lentilles tant que cela dure ; consultez rapidement en cas de douleur ou de changement de vision.",
    "zh": "尽量不要触摸或揉眼睛，在好转前不要戴隐形眼镜；如有疼痛或视力变化，请尽快就医。",
    "zht": "盡量不要觸摸或揉眼睛，在好轉前不要戴隱形眼鏡；如有疼痛或視力變化，請盡快就醫。",
    "pt": "Tente não tocar nem esfregar o olho e não use lentes de contato até melhorar; procure atendimento rapidamente se houver dor ou alteração da visão.",
    "de": "Berühren oder reiben Sie das Auge möglichst nicht und tragen Sie keine Kontaktlinsen, bis es abklingt; suchen Sie bei Schmerzen oder Sehveränderungen rasch Hilfe.",
    "it": "Cerchi di non toccare o strofinare l'occhio e non indossi lenti a contatto finché non migliora; si rivolga presto a un medico se c'è dolore o un cambiamento della vista."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Conjunctivitis",
   "text": {
    "ja": "結膜炎が疑われる時は、こまめに手を洗い、タオルや枕を共用せず、目やにを清潔な綿で優しく拭いましょう。",
    "en": "If conjunctivitis is suspected, wash your hands often, do not share towels or pillows, and gently clean discharge away with clean cotton wool.",
    "ko": "결막염이 의심되면 손을 자주 씻고, 수건이나 베개를 함께 쓰지 말며, 눈곱은 깨끗한 솜으로 부드럽게 닦아내세요.",
    "es": "Si se sospecha conjuntivitis, lávese las manos a menudo, no comparta toallas ni almohadas y limpie suavemente la secreción con algodón limpio.",
    "fr": "En cas de suspicion de conjonctivite, lavez-vous souvent les mains, ne partagez ni serviettes ni oreillers et nettoyez doucement les sécrétions avec un coton propre.",
    "zh": "如怀疑结膜炎，请勤洗手，不要共用毛巾或枕头，并用干净棉球轻柔清除分泌物。",
    "zht": "如懷疑結膜炎，請勤洗手，不要共用毛巾或枕頭，並用乾淨棉球輕柔清除分泌物。",
    "pt": "Se houver suspeita de conjuntivite, lave as mãos com frequência, não compartilhe toalhas nem travesseiros e limpe suavemente a secreção com algodão limpo.",
    "de": "Waschen Sie bei Verdacht auf Bindehautentzündung oft die Hände, teilen Sie keine Handtücher oder Kissen und wischen Sie Sekret sanft mit sauberer Watte ab.",
    "it": "Se si sospetta una congiuntivite, si lavi spesso le mani, non condivida asciugamani o cuscini e pulisca delicatamente le secrezioni con cotone pulito."
   },
   "art": "eye-clean"
  }
 ],
 "stye": [
  {
   "lvl": 1,
   "src": "NHS — Stye",
   "text": {
    "ja": "清潔な布を温かいお湯に浸して絞り、閉じたまぶたに5〜10分、1日数回当てる温罨法が、自然な排出を助けることがあります。",
    "en": "Hold a clean flannel soaked in warm water against the closed eye for 5 to 10 minutes, a few times a day; this may help the stye drain naturally.",
    "ko": "깨끗한 천을 따뜻한 물에 적셔 감은 눈에 5~10분간, 하루에 몇 번 대세요. 자연스럽게 배출되는 데 도움이 될 수 있습니다.",
    "es": "Mantenga una toallita limpia empapada en agua tibia sobre el ojo cerrado de 5 a 10 minutos, varias veces al día; puede ayudar a que el orzuelo drene de forma natural.",
    "fr": "Appliquez un linge propre imbibé d'eau chaude sur l'œil fermé pendant 5 à 10 minutes, plusieurs fois par jour ; cela peut aider l'orgelet à se drainer naturellement.",
    "zh": "将干净布浸入温水后敷在闭合的眼睛上5至10分钟，每天数次；这可能有助于麦粒肿自然排出。",
    "zht": "將乾淨布浸入溫水後敷在閉合的眼睛上5至10分鐘，每天數次；這可能有助於麥粒腫自然排出。",
    "pt": "Mantenha um pano limpo embebido em água morna sobre o olho fechado por 5 a 10 minutos, várias vezes ao dia; isso pode ajudar o terçol a drenar naturalmente.",
    "de": "Halten Sie ein sauberes, in warmem Wasser getränktes Tuch 5 bis 10 Minuten mehrmals täglich auf das geschlossene Auge; das kann helfen, dass sich das Gerstenkorn von selbst entleert.",
    "it": "Appoggi un panno pulito imbevuto di acqua calda sull'occhio chiuso per 5-10 minuti, più volte al giorno; può aiutare l'orzaiolo a drenare naturalmente."
   },
   "art": "eye-compress"
  },
  {
   "lvl": 1,
   "src": "NHS — Stye",
   "text": {
    "ja": "ものもらいを自分でつぶしたり押したりせず、治るまではアイメイクとコンタクトレンズを避けましょう。",
    "en": "Do not try to burst or squeeze a stye yourself, and avoid eye makeup and contact lenses until it has healed.",
    "ko": "다래끼를 스스로 터뜨리거나 짜지 말고, 나을 때까지 눈 화장과 콘택트렌즈를 피하세요.",
    "es": "No intente reventar ni apretar un orzuelo usted mismo y evite el maquillaje de ojos y las lentes de contacto hasta que se cure.",
    "fr": "N'essayez pas de percer ou de presser un orgelet vous-même et évitez le maquillage des yeux et les lentilles jusqu'à guérison.",
    "zh": "不要自行挤破麦粒肿，在痊愈前避免眼部化妆和隐形眼镜。",
    "zht": "不要自行擠破麥粒腫，在痊癒前避免眼部化妝和隱形眼鏡。",
    "pt": "Não tente estourar nem espremer um terçol e evite maquiagem nos olhos e lentes de contato até ele cicatrizar.",
    "de": "Versuchen Sie nicht, ein Gerstenkorn selbst auszudrücken, und vermeiden Sie Augen-Make-up und Kontaktlinsen, bis es abgeheilt ist.",
    "it": "Non cerchi di schiacciare un orzaiolo da solo ed eviti trucco per gli occhi e lenti a contatto finché non è guarito."
   }
  }
 ],
 "cystitis": [
  {
   "lvl": 2,
   "src": "NHS — Cystitis",
   "text": {
    "ja": "日中に薄い色の尿が出る程度に水分を摂りましょう。水分摂取が膀胱炎の症状を和らげる証拠は限定的で、悪化する場合は受診を遅らせないでください。",
    "en": "Drink enough fluids so you pass pale urine regularly during the day; evidence that extra fluids ease cystitis symptoms is limited, so do not delay care if you worsen.",
    "ko": "낮 동안 옅은 색 소변이 규칙적으로 나오도록 수분을 섭취하세요. 수분 섭취가 방광염 증상을 완화한다는 근거는 제한적이므로, 악화되면 진료를 미루지 마세요.",
    "es": "Beba suficientes líquidos para orinar regularmente con orina pálida durante el día; la evidencia de que beber más alivie la cistitis es limitada, así que no retrase la atención si empeora.",
    "fr": "Buvez assez pour uriner régulièrement une urine pâle dans la journée ; les preuves que boire davantage soulage la cystite sont limitées, ne retardez donc pas les soins si cela s'aggrave.",
    "zh": "饮水至白天能规律排出淡色尿液；额外饮水缓解膀胱炎症状的证据有限，如症状加重请勿延误就医。",
    "zht": "飲水至白天能規律排出淡色尿液；額外飲水緩解膀胱炎症狀的證據有限，如症狀加重請勿延誤就醫。",
    "pt": "Beba líquidos suficientes para urinar regularmente urina clara durante o dia; as evidências de que beber mais alivia a cistite são limitadas, por isso não adie o atendimento se piorar.",
    "de": "Trinken Sie genug, um tagsüber regelmäßig hellen Urin auszuscheiden; die Evidenz, dass mehr Trinken Blasenentzündung lindert, ist begrenzt — verschieben Sie bei Verschlechterung keine Behandlung.",
    "it": "Beva abbastanza da urinare regolarmente con urine chiare durante il giorno; le prove che bere di più allevi la cistite sono limitate, quindi non rimandi le cure se peggiora."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Cystitis",
   "text": {
    "ja": "果汁・コーヒー・アルコールなど膀胱を刺激しうる飲み物を避け、尿意を我慢せずこまめに排尿しましょう。",
    "en": "Avoid drinks that may irritate the bladder, such as fruit juice, coffee and alcohol, and urinate frequently rather than holding on.",
    "ko": "과일주스, 커피, 알코올 등 방광을 자극할 수 있는 음료를 피하고, 소변을 참지 말고 자주 보세요.",
    "es": "Evite bebidas que puedan irritar la vejiga, como zumos, café y alcohol, y orine con frecuencia en lugar de aguantar.",
    "fr": "Évitez les boissons qui peuvent irriter la vessie, comme les jus de fruits, le café et l'alcool, et urinez fréquemment plutôt que de vous retenir.",
    "zh": "避免可能刺激膀胱的饮料，如果汁、咖啡和酒精，并经常排尿，不要憋尿。",
    "zht": "避免可能刺激膀胱的飲料，如果汁、咖啡和酒精，並經常排尿，不要憋尿。",
    "pt": "Evite bebidas que possam irritar a bexiga, como suco de frutas, café e álcool, e urine com frequência em vez de segurar.",
    "de": "Meiden Sie Getränke, die die Blase reizen können, wie Fruchtsaft, Kaffee und Alkohol, und urinieren Sie häufig, statt einzuhalten.",
    "it": "Eviti bevande che possono irritare la vescica, come succhi di frutta, caffè e alcol, e urini spesso invece di trattenere."
   }
  },
  {
   "lvl": 2,
   "src": "NHS — Cystitis",
   "text": {
    "ja": "下腹部に湯たんぽを当てると不快感が和らぐ人もいますが、治療の代わりにはならず、発熱や腰の痛みがあれば早めに受診してください。",
    "en": "A hot water bottle on the lower tummy may ease discomfort for some people, but it is not a treatment; seek care promptly for fever or loin pain.",
    "ko": "아랫배에 온수주머니를 대면 불편함이 줄어드는 사람도 있지만 치료를 대신하지는 않습니다. 열이나 옆구리 통증이 있으면 빨리 진료를 받으세요.",
    "es": "Una bolsa de agua caliente en el bajo vientre puede aliviar las molestias en algunas personas, pero no es un tratamiento; busque atención pronto si hay fiebre o dolor lumbar.",
    "fr": "Une bouillotte sur le bas-ventre peut soulager l'inconfort chez certaines personnes, mais ce n'est pas un traitement ; consultez rapidement en cas de fièvre ou de douleur lombaire.",
    "zh": "在小腹放热水袋可能让有些人感觉舒服，但不能代替治疗；如有发热或腰痛请尽快就医。",
    "zht": "在小腹放熱水袋可能讓有些人感覺舒服，但不能代替治療；如有發熱或腰痛請盡快就醫。",
    "pt": "Uma bolsa de água quente na parte inferior da barriga pode aliviar o desconforto de algumas pessoas, mas não é um tratamento; procure atendimento rapidamente em caso de febre ou dor lombar.",
    "de": "Eine Wärmflasche auf dem Unterbauch kann Beschwerden bei manchen lindern, ersetzt aber keine Behandlung; suchen Sie bei Fieber oder Flankenschmerz rasch Hilfe.",
    "it": "Una borsa dell'acqua calda sul basso ventre può alleviare il fastidio in alcune persone, ma non è un trattamento; si rivolga presto a un medico in caso di febbre o dolore al fianco."
   },
   "art": "heat-abdomen"
  },
  {
   "lvl": 2,
   "src": "NHS / Cochrane — Cranberry for recurrent cystitis",
   "text": {
    "ja": "クランベリー製品は再発予防に役立つ可能性が一部の研究で示されていますが結果は混在しており、始まった感染を治す証拠はありません。",
    "en": "Cranberry products may help prevent recurrent cystitis in some studies, but results are mixed and there is no evidence they treat an infection that has already started.",
    "ko": "크랜베리 제품이 재발 예방에 도움이 될 수 있다는 연구도 있지만 결과는 엇갈리며, 이미 시작된 감염을 치료한다는 근거는 없습니다.",
    "es": "Los productos de arándano rojo podrían ayudar a prevenir la cistitis recurrente en algunos estudios, pero los resultados son mixtos y no hay evidencia de que traten una infección ya iniciada.",
    "fr": "Les produits à base de canneberge pourraient aider à prévenir les cystites récidivantes dans certaines études, mais les résultats sont mitigés et rien ne prouve qu'ils traitent une infection déjà commencée.",
    "zh": "一些研究显示蔓越莓产品可能有助于预防膀胱炎复发，但结果不一致，且没有证据表明它能治疗已经开始的感染。",
    "zht": "一些研究顯示蔓越莓產品可能有助於預防膀胱炎復發，但結果不一致，且沒有證據表明它能治療已經開始的感染。",
    "pt": "Produtos de cranberry podem ajudar a prevenir cistite recorrente em alguns estudos, mas os resultados são mistos e não há evidências de que tratem uma infecção já iniciada.",
    "de": "Cranberry-Produkte können in einigen Studien wiederkehrender Blasenentzündung vorbeugen helfen, die Ergebnisse sind jedoch gemischt, und es gibt keine Evidenz, dass sie eine bereits begonnene Infektion behandeln.",
    "it": "I prodotti a base di mirtillo rosso possono aiutare a prevenire la cistite ricorrente in alcuni studi, ma i risultati sono contrastanti e non ci sono prove che trattino un'infezione già iniziata."
   }
  }
 ],
 "urinary": [
  {
   "lvl": 1,
   "src": "NHS — Urinary incontinence",
   "text": {
    "ja": "骨盤底筋訓練を毎日続けましょう。短い締め付けと長い締め付けの両方を行い、効果が出るまで数か月かかることがあります。",
    "en": "Do pelvic floor exercises daily, with both short and long squeezes; it may take a few months before you notice benefit.",
    "ko": "짧은 조임과 긴 조임을 모두 포함해 골반저근 운동을 매일 하세요. 효과를 느끼기까지 몇 달이 걸릴 수 있습니다.",
    "es": "Haga ejercicios del suelo pélvico a diario, con contracciones cortas y largas; pueden pasar algunos meses antes de notar beneficio.",
    "fr": "Faites des exercices du périnée chaque jour, avec des contractions courtes et longues ; il peut falloir quelques mois avant d'en ressentir le bénéfice.",
    "zh": "每天进行盆底肌训练，包括短收缩和长收缩；可能需要几个月才能感到效果。",
    "zht": "每天進行骨盆底肌訓練，包括短收縮和長收縮；可能需要幾個月才能感到效果。",
    "pt": "Faça exercícios do assoalho pélvico diariamente, com contrações curtas e longas; pode levar alguns meses até notar benefício.",
    "de": "Machen Sie täglich Beckenbodenübungen mit kurzen und langen Anspannungen; es kann einige Monate dauern, bis Sie einen Nutzen bemerken.",
    "it": "Faccia esercizi del pavimento pelvico ogni giorno, con contrazioni brevi e lunghe; possono servire alcuni mesi prima di notare un beneficio."
   },
   "art": "pelvic-floor"
  },
  {
   "lvl": 1,
   "src": "NHS — Urinary incontinence treatment",
   "text": {
    "ja": "膀胱訓練として、尿意を感じてから排尿までの間隔を少しずつ延ばす練習が、切迫感のコントロールに役立つことがあります。",
    "en": "Bladder training — gradually lengthening the time between feeling the urge and urinating — may help you control urgency.",
    "ko": "방광 훈련으로, 요의를 느낀 뒤 소변을 보기까지의 간격을 조금씩 늘리는 연습이 절박감 조절에 도움이 될 수 있습니다.",
    "es": "El entrenamiento vesical —alargar gradualmente el tiempo entre sentir las ganas y orinar— puede ayudar a controlar la urgencia.",
    "fr": "La rééducation vésicale — allonger progressivement le délai entre l'envie et la miction — peut aider à contrôler l'urgence.",
    "zh": "膀胱训练——逐渐延长从感到尿意到排尿的时间——可能有助于控制尿急。",
    "zht": "膀胱訓練——逐漸延長從感到尿意到排尿的時間——可能有助於控制尿急。",
    "pt": "O treinamento da bexiga — aumentar gradualmente o tempo entre sentir vontade e urinar — pode ajudar a controlar a urgência.",
    "de": "Blasentraining — die Zeit zwischen Harndrang und Wasserlassen schrittweise zu verlängern — kann helfen, den Drang zu kontrollieren.",
    "it": "L'allenamento vescicale — allungare gradualmente il tempo tra lo stimolo e la minzione — può aiutare a controllare l'urgenza."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Urinary incontinence",
   "text": {
    "ja": "カフェインとアルコールを減らしましょう。どちらも膀胱を刺激したり尿量を増やしたりして、漏れを悪化させることがあります。水分は極端に制限しないでください。",
    "en": "Cut down on caffeine and alcohol, which can irritate the bladder or increase urine and worsen leaks; do not severely restrict fluids.",
    "ko": "카페인과 알코올을 줄이세요. 둘 다 방광을 자극하거나 소변량을 늘려 누출을 악화시킬 수 있습니다. 수분을 극단적으로 제한하지 마세요.",
    "es": "Reduzca la cafeína y el alcohol, que pueden irritar la vejiga o aumentar la orina y empeorar las pérdidas; no restrinja mucho los líquidos.",
    "fr": "Réduisez la caféine et l'alcool, qui peuvent irriter la vessie ou augmenter l'urine et aggraver les fuites ; ne limitez pas fortement les liquides.",
    "zh": "减少咖啡因和酒精，它们可能刺激膀胱或增加尿量并加重漏尿；不要过度限制饮水。",
    "zht": "減少咖啡因和酒精，它們可能刺激膀胱或增加尿量並加重漏尿；不要過度限制飲水。",
    "pt": "Reduza a cafeína e o álcool, que podem irritar a bexiga ou aumentar a urina e piorar as perdas; não restrinja muito os líquidos.",
    "de": "Reduzieren Sie Koffein und Alkohol, die die Blase reizen oder die Urinmenge erhöhen und Inkontinenz verschlimmern können; schränken Sie Flüssigkeit nicht stark ein.",
    "it": "Riduca caffeina e alcol, che possono irritare la vescica o aumentare l'urina e peggiorare le perdite; non limiti molto i liquidi."
   }
  }
 ],
 "edema": [
  {
   "lvl": 1,
   "src": "NHS — Swollen ankles, feet and legs (oedema)",
   "text": {
    "ja": "座る時に脚やむくんだ部分を椅子や枕の上に上げて休ませましょう。数日で良くならなければ受診してください。",
    "en": "Raise your legs or the swollen area on a chair or pillows when you can; see a doctor if it does not improve within a few days.",
    "ko": "앉을 때 다리나 부은 부위를 의자나 베개 위에 올려 쉬게 하세요. 며칠 안에 좋아지지 않으면 진료를 받으세요.",
    "es": "Eleve las piernas o la zona hinchada sobre una silla o almohadas cuando pueda; consulte a un médico si no mejora en pocos días.",
    "fr": "Surélevez vos jambes ou la zone gonflée sur une chaise ou des coussins quand vous le pouvez ; consultez si cela ne s'améliore pas en quelques jours.",
    "zh": "休息时把腿或肿胀部位抬高放在椅子或枕头上；如几天内没有改善，请就医。",
    "zht": "休息時把腿或腫脹部位抬高放在椅子或枕頭上；如幾天內沒有改善，請就醫。",
    "pt": "Eleve as pernas ou a área inchada sobre uma cadeira ou travesseiros quando puder; procure um médico se não melhorar em poucos dias.",
    "de": "Legen Sie Ihre Beine oder die geschwollene Stelle wenn möglich auf einen Stuhl oder Kissen hoch; suchen Sie einen Arzt auf, wenn es sich in wenigen Tagen nicht bessert.",
    "it": "Sollevi le gambe o la zona gonfia su una sedia o cuscini quando può; si rivolga a un medico se non migliora entro pochi giorni."
   },
   "art": "elevate-limb"
  },
  {
   "lvl": 1,
   "src": "NHS — Swollen ankles, feet and legs (oedema)",
   "text": {
    "ja": "ウォーキングなどの軽い運動で血流を促し、長時間の立ちっぱなし・座りっぱなしを避けましょう。",
    "en": "Gentle exercise such as walking can improve blood flow; avoid standing or sitting for long periods.",
    "ko": "걷기 같은 가벼운 운동은 혈류를 개선할 수 있습니다. 오랫동안 서 있거나 앉아 있지 마세요.",
    "es": "El ejercicio suave, como caminar, puede mejorar el flujo sanguíneo; evite estar de pie o sentado durante largos periodos.",
    "fr": "Un exercice doux comme la marche peut améliorer la circulation ; évitez de rester debout ou assis longtemps.",
    "zh": "散步等轻柔运动可以改善血液循环；避免长时间站立或久坐。",
    "zht": "散步等輕柔運動可以改善血液循環；避免長時間站立或久坐。",
    "pt": "Exercícios leves, como caminhar, podem melhorar o fluxo sanguíneo; evite ficar em pé ou sentado por longos períodos.",
    "de": "Sanfte Bewegung wie Gehen kann den Blutfluss verbessern; vermeiden Sie langes Stehen oder Sitzen.",
    "it": "Un esercizio leggero come camminare può migliorare il flusso sanguigno; eviti di stare in piedi o seduto a lungo."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Swollen ankles, feet and legs (oedema)",
   "text": {
    "ja": "幅広で柔らかい快適な靴を履き、きつい衣服や靴下を避け、足を洗って保湿し感染を防ぎましょう。",
    "en": "Wear wide, comfortable shoes with a soft sole, avoid tight clothes or socks, and wash, dry and moisturise your feet to avoid infection.",
    "ko": "폭이 넓고 부드러운 편안한 신발을 신고, 꽉 끼는 옷이나 양말을 피하며, 발을 씻고 말린 뒤 보습해 감염을 예방하세요.",
    "es": "Use zapatos anchos y cómodos con suela blanda, evite ropa o calcetines apretados y lave, seque e hidrate los pies para evitar infecciones.",
    "fr": "Portez des chaussures larges et confortables à semelle souple, évitez les vêtements ou chaussettes serrés, et lavez, séchez et hydratez vos pieds pour éviter les infections.",
    "zh": "穿宽松舒适、鞋底柔软的鞋，避免紧身衣物或袜子，并清洗、擦干和保湿双脚以防感染。",
    "zht": "穿寬鬆舒適、鞋底柔軟的鞋，避免緊身衣物或襪子，並清洗、擦乾和保濕雙腳以防感染。",
    "pt": "Use sapatos largos e confortáveis com sola macia, evite roupas ou meias apertadas e lave, seque e hidrate os pés para evitar infecções.",
    "de": "Tragen Sie weite, bequeme Schuhe mit weicher Sohle, vermeiden Sie enge Kleidung oder Socken und waschen, trocknen und pflegen Sie Ihre Füße, um Infektionen zu vermeiden.",
    "it": "Indossi scarpe larghe e comode con suola morbida, eviti indumenti o calze strette e lavi, asciughi e idrati i piedi per evitare infezioni."
   }
  }
 ],
 "fatigue": [
  {
   "lvl": 1,
   "src": "Mayo Clinic / MedlinePlus — Fatigue",
   "text": {
    "ja": "毎晩十分な睡眠を取り、就寝と起床の時刻を一定に保ちましょう。休んでも2週間以上続く疲労は受診の目安です。",
    "en": "Get enough sleep each night and keep regular sleep and wake times; fatigue lasting over two weeks despite rest is a reason to see a doctor.",
    "ko": "매일 밤 충분히 자고 취침과 기상 시간을 일정하게 유지하세요. 쉬어도 2주 이상 지속되는 피로는 진료가 필요한 신호입니다.",
    "es": "Duerma lo suficiente cada noche y mantenga horarios regulares de sueño; la fatiga que dura más de dos semanas pese al descanso es motivo para ver a un médico.",
    "fr": "Dormez suffisamment chaque nuit et gardez des horaires réguliers ; une fatigue qui dure plus de deux semaines malgré le repos justifie une consultation.",
    "zh": "每晚保证充足睡眠并保持规律作息；休息后仍持续两周以上的疲劳应就医检查。",
    "zht": "每晚保證充足睡眠並保持規律作息；休息後仍持續兩週以上的疲勞應就醫檢查。",
    "pt": "Durma o suficiente todas as noites e mantenha horários regulares; fadiga que dura mais de duas semanas apesar do descanso é motivo para procurar um médico.",
    "de": "Schlafen Sie jede Nacht genug und halten Sie regelmäßige Zeiten ein; Müdigkeit, die trotz Ruhe über zwei Wochen anhält, sollte ärztlich abgeklärt werden.",
    "it": "Dorma a sufficienza ogni notte e mantenga orari regolari; una stanchezza che dura oltre due settimane nonostante il riposo va valutata da un medico."
   }
  },
  {
   "lvl": 1,
   "src": "Mayo Clinic / MedlinePlus — Fatigue",
   "text": {
    "ja": "無理のない範囲で定期的に体を動かしましょう。活動不足も過剰な活動も疲労の原因になります。",
    "en": "Be physically active regularly within your limits; both too little and too much activity can contribute to fatigue.",
    "ko": "무리하지 않는 범위에서 규칙적으로 몸을 움직이세요. 활동 부족도 과도한 활동도 피로의 원인이 될 수 있습니다.",
    "es": "Manténgase activo regularmente dentro de sus límites; tanto la falta de actividad como el exceso pueden contribuir a la fatiga.",
    "fr": "Soyez régulièrement actif dans vos limites ; le manque d'activité comme l'excès peuvent contribuer à la fatigue.",
    "zh": "在自身能承受的范围内规律运动；活动太少或太多都可能导致疲劳。",
    "zht": "在自身能承受的範圍內規律運動；活動太少或太多都可能導致疲勞。",
    "pt": "Seja ativo regularmente dentro dos seus limites; tanto a falta quanto o excesso de atividade podem contribuir para a fadiga.",
    "de": "Bewegen Sie sich regelmäßig im Rahmen Ihrer Möglichkeiten; zu wenig wie zu viel Aktivität kann zu Müdigkeit beitragen.",
    "it": "Sia attivo regolarmente entro i suoi limiti; sia la scarsa attività sia l'eccesso possono contribuire alla stanchezza."
   }
  },
  {
   "lvl": 1,
   "src": "MedlinePlus — Fatigue",
   "text": {
    "ja": "バランスの良い食事と十分な水分を心がけ、アルコールを控え、ストレスを減らす工夫をしましょう。カフェインは疲労の根本的な治療にはなりません。",
    "en": "Eat a balanced diet, drink enough water, limit alcohol and find ways to reduce stress; caffeine is not an effective long-term treatment for fatigue.",
    "ko": "균형 잡힌 식사와 충분한 수분을 섭취하고, 알코올을 줄이며, 스트레스를 줄이는 방법을 찾으세요. 카페인은 피로의 근본적인 치료법이 아닙니다.",
    "es": "Lleve una dieta equilibrada, beba suficiente agua, limite el alcohol y busque formas de reducir el estrés; la cafeína no es un tratamiento eficaz a largo plazo para la fatiga.",
    "fr": "Adoptez une alimentation équilibrée, buvez assez d'eau, limitez l'alcool et cherchez des moyens de réduire le stress ; la caféine n'est pas un traitement durable de la fatigue.",
    "zh": "保持均衡饮食、充足饮水、限制酒精并设法减压；咖啡因不是疲劳的长期有效治疗方法。",
    "zht": "保持均衡飲食、充足飲水、限制酒精並設法減壓；咖啡因不是疲勞的長期有效治療方法。",
    "pt": "Tenha uma dieta equilibrada, beba água suficiente, limite o álcool e encontre formas de reduzir o estresse; a cafeína não é um tratamento eficaz de longo prazo para a fadiga.",
    "de": "Ernähren Sie sich ausgewogen, trinken Sie genug Wasser, begrenzen Sie Alkohol und reduzieren Sie Stress; Koffein ist keine wirksame Dauerbehandlung gegen Müdigkeit.",
    "it": "Segua una dieta equilibrata, beva acqua a sufficienza, limiti l'alcol e trovi modi per ridurre lo stress; la caffeina non è un trattamento efficace a lungo termine per la stanchezza."
   }
  }
 ],
 "cold": [
  {
   "lvl": 1,
   "src": "NHS — Raynaud's",
   "text": {
    "ja": "家を暖かく保ち、手足を中心に暖かい衣服を重ね着して、冷える前に保温しましょう。",
    "en": "Keep your home warm and wear warm layered clothing, especially on your hands and feet, before you get cold.",
    "ko": "집을 따뜻하게 유지하고, 특히 손과 발을 중심으로 따뜻한 옷을 겹쳐 입어 추워지기 전에 보온하세요.",
    "es": "Mantenga su casa cálida y use ropa cálida en capas, especialmente en manos y pies, antes de tener frío.",
    "fr": "Gardez votre logement chaud et portez des vêtements chauds en couches, surtout sur les mains et les pieds, avant d'avoir froid.",
    "zh": "保持家中温暖，穿多层保暖衣物，尤其注意手脚，在感到冷之前就保暖。",
    "zht": "保持家中溫暖，穿多層保暖衣物，尤其注意手腳，在感到冷之前就保暖。",
    "pt": "Mantenha sua casa aquecida e use roupas quentes em camadas, especialmente nas mãos e nos pés, antes de sentir frio.",
    "de": "Halten Sie Ihr Zuhause warm und tragen Sie warme Kleidung in Schichten, besonders an Händen und Füßen, bevor Ihnen kalt wird.",
    "it": "Tenga la casa calda e indossi abiti caldi a strati, soprattutto su mani e piedi, prima di sentire freddo."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Raynaud's",
   "text": {
    "ja": "定期的な運動は血行を助けます。急な温度変化を避けましょう。",
    "en": "Regular exercise helps improve circulation; try to avoid sudden changes in temperature.",
    "ko": "규칙적인 운동은 혈액순환 개선에 도움이 됩니다. 급격한 온도 변화를 피하세요.",
    "es": "El ejercicio regular ayuda a mejorar la circulación; procure evitar cambios bruscos de temperatura.",
    "fr": "L'exercice régulier aide la circulation ; essayez d'éviter les changements brusques de température.",
    "zh": "规律运动有助于改善血液循环；尽量避免温度骤变。",
    "zht": "規律運動有助於改善血液循環；盡量避免溫度驟變。",
    "pt": "O exercício regular ajuda a melhorar a circulação; tente evitar mudanças bruscas de temperatura.",
    "de": "Regelmäßige Bewegung fördert die Durchblutung; vermeiden Sie plötzliche Temperaturwechsel.",
    "it": "L'esercizio regolare aiuta la circolazione; cerchi di evitare sbalzi improvvisi di temperatura."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Raynaud's",
   "text": {
    "ja": "喫煙をやめ、カフェインを取りすぎないようにしましょう。どちらも血行やレイノー症状に影響することがあります。冷えに疲労や体重増加が伴う場合は甲状腺などの検査のため受診してください。",
    "en": "Stop smoking and do not have too much caffeine, which may affect circulation or Raynaud's symptoms; if cold sensitivity comes with fatigue or weight gain, see a doctor to check causes such as the thyroid.",
    "ko": "금연하고 카페인을 너무 많이 섭취하지 마세요. 혈액순환이나 레이노 증상에 영향을 줄 수 있습니다. 추위 민감성과 함께 피로감이나 체중 증가가 있으면 갑상선 등 원인을 확인하기 위해 진료를 받으세요.",
    "es": "Deje de fumar y no tome demasiada cafeína, que puede afectar la circulación o los síntomas de Raynaud; si la sensibilidad al frío viene con fatiga o aumento de peso, consulte para revisar causas como la tiroides.",
    "fr": "Arrêtez de fumer et ne consommez pas trop de caféine, qui peut affecter la circulation ou les symptômes de Raynaud ; si la frilosité s'accompagne de fatigue ou de prise de poids, consultez pour vérifier des causes comme la thyroïde.",
    "zh": "戒烟并不要摄入过多咖啡因，它可能影响血液循环或雷诺症状；如果怕冷伴有疲劳或体重增加，请就医检查甲状腺等原因。",
    "zht": "戒菸並不要攝入過多咖啡因，它可能影響血液循環或雷諾症狀；如果怕冷伴有疲勞或體重增加，請就醫檢查甲狀腺等原因。",
    "pt": "Pare de fumar e não consuma cafeína em excesso, que pode afetar a circulação ou os sintomas de Raynaud; se a sensibilidade ao frio vier com fadiga ou ganho de peso, procure um médico para verificar causas como a tireoide.",
    "de": "Hören Sie mit dem Rauchen auf und nehmen Sie nicht zu viel Koffein zu sich, das Durchblutung oder Raynaud-Symptome beeinflussen kann; suchen Sie bei Kälteempfindlichkeit mit Müdigkeit oder Gewichtszunahme einen Arzt auf, um Ursachen wie die Schilddrüse zu prüfen.",
    "it": "Smetta di fumare e non assuma troppa caffeina, che può influire sulla circolazione o sui sintomi di Raynaud; se la sensibilità al freddo è accompagnata da stanchezza o aumento di peso, consulti un medico per verificare cause come la tiroide."
   }
  }
 ],
 "irritability": [
  {
   "lvl": 1,
   "src": "NHS inform — How to control your anger",
   "text": {
    "ja": "怒りのサインに気づいたら、10まで数え、ゆっくり長く息を吐く呼吸で、反応する前に間を取りましょう。",
    "en": "When you notice signs of anger, count to 10 and breathe slowly, breathing out for longer than in, to pause before reacting.",
    "ko": "화가 나는 신호를 알아차리면 10까지 세고, 들이쉬는 것보다 내쉬는 것을 길게 천천히 호흡하며 반응하기 전에 잠시 멈추세요.",
    "es": "Cuando note señales de enfado, cuente hasta 10 y respire lentamente, exhalando más largo que inhalando, para hacer una pausa antes de reaccionar.",
    "fr": "Quand vous remarquez des signes de colère, comptez jusqu'à 10 et respirez lentement, en expirant plus longtemps que vous n'inspirez, pour marquer une pause avant de réagir.",
    "zh": "当你注意到愤怒的迹象时，数到10并缓慢呼吸，呼气比吸气更长，在做出反应前先停顿一下。",
    "zht": "當你注意到憤怒的跡象時，數到10並緩慢呼吸，呼氣比吸氣更長，在做出反應前先停頓一下。",
    "pt": "Ao notar sinais de raiva, conte até 10 e respire lentamente, expirando por mais tempo do que inspira, para fazer uma pausa antes de reagir.",
    "de": "Wenn Sie Anzeichen von Ärger bemerken, zählen Sie bis 10 und atmen Sie langsam, mit längerem Aus- als Einatmen, um vor einer Reaktion innezuhalten.",
    "it": "Quando nota segni di rabbia, conti fino a 10 e respiri lentamente, espirando più a lungo di quanto inspira, per fermarsi prima di reagire."
   },
   "art": "slow-breathing"
  },
  {
   "lvl": 1,
   "src": "NHS inform — How to control your anger",
   "text": {
    "ja": "定期的な運動、十分な睡眠、リラックスする時間を確保することが、長期的な怒りやイライラの管理に役立ちます。",
    "en": "Regular exercise, enough sleep and making time to relax can help you manage anger and irritability over the longer term.",
    "ko": "규칙적인 운동, 충분한 수면, 휴식 시간을 확보하는 것이 장기적으로 분노와 짜증을 관리하는 데 도움이 될 수 있습니다.",
    "es": "El ejercicio regular, dormir lo suficiente y dedicar tiempo a relajarse pueden ayudar a manejar la ira y la irritabilidad a largo plazo.",
    "fr": "L'exercice régulier, un sommeil suffisant et du temps pour se détendre peuvent aider à gérer la colère et l'irritabilité sur le long terme.",
    "zh": "规律运动、充足睡眠和留出放松时间，有助于长期管理愤怒和易怒。",
    "zht": "規律運動、充足睡眠和留出放鬆時間，有助於長期管理憤怒和易怒。",
    "pt": "Exercício regular, sono suficiente e tempo para relaxar podem ajudar a controlar a raiva e a irritabilidade a longo prazo.",
    "de": "Regelmäßige Bewegung, genug Schlaf und Zeit zum Entspannen können langfristig helfen, Ärger und Reizbarkeit zu bewältigen.",
    "it": "Esercizio regolare, sonno sufficiente e tempo per rilassarsi possono aiutare a gestire rabbia e irritabilità a lungo termine."
   }
  },
  {
   "lvl": 1,
   "src": "NHS inform — How to control your anger",
   "text": {
    "ja": "怒りが高ぶったら、可能ならその場を離れて歩くなどして落ち着いてから話し合いに戻りましょう。",
    "en": "If anger is rising, walk away from the situation if possible and return to the conversation once you have calmed down.",
    "ko": "화가 치밀면 가능하면 그 자리를 떠나 걷는 등 진정된 뒤에 대화로 돌아오세요.",
    "es": "Si la ira aumenta, aléjese de la situación si es posible y vuelva a la conversación una vez que se haya calmado.",
    "fr": "Si la colère monte, éloignez-vous de la situation si possible et revenez à la conversation une fois calmé.",
    "zh": "如果愤怒正在上升，尽可能离开现场，待平静后再回来继续谈话。",
    "zht": "如果憤怒正在上升，盡可能離開現場，待平靜後再回來繼續談話。",
    "pt": "Se a raiva estiver aumentando, afaste-se da situação se possível e volte à conversa depois de se acalmar.",
    "de": "Wenn Ärger aufsteigt, verlassen Sie die Situation wenn möglich und kehren Sie zum Gespräch zurück, sobald Sie sich beruhigt haben.",
    "it": "Se la rabbia sta salendo, si allontani dalla situazione se possibile e torni alla conversazione una volta calmo."
   }
  }
 ],
 "quitsmoking": [
  {
   "lvl": 1,
   "src": "CDC — How to Quit Smoking",
   "text": {
    "ja": "禁煙相談窓口やカウンセリングなどの行動支援を利用しましょう。支援と禁煙補助薬の併用が成功率を高めるとされています。薬の使い方は医師や薬剤師に相談してください。",
    "en": "Use behavioural support such as a quitline or counselling; combining support with quit-smoking medicines improves success, so ask a doctor or pharmacist about medicines.",
    "ko": "금연 상담 전화나 상담 같은 행동 지원을 이용하세요. 지원과 금연 보조제를 함께 사용하면 성공률이 높아지며, 약은 의사나 약사와 상의하세요.",
    "es": "Use apoyo conductual, como una línea telefónica o asesoramiento; combinar apoyo con medicamentos para dejar de fumar mejora el éxito, así que consulte sobre ellos a un médico o farmacéutico.",
    "fr": "Utilisez un soutien comportemental, comme une ligne d'aide ou des consultations ; associer soutien et médicaments d'aide au sevrage améliore la réussite, demandez donc conseil à un médecin ou un pharmacien.",
    "zh": "使用戒烟热线或咨询等行为支持；将支持与戒烟药物结合可提高成功率，请向医生或药剂师咨询药物。",
    "zht": "使用戒菸專線或諮詢等行為支持；將支持與戒菸藥物結合可提高成功率，請向醫生或藥劑師諮詢藥物。",
    "pt": "Use apoio comportamental, como uma linha de ajuda ou aconselhamento; combinar apoio com medicamentos para parar de fumar melhora o sucesso, por isso pergunte a um médico ou farmacêutico sobre eles.",
    "de": "Nutzen Sie Verhaltensunterstützung wie eine Quitline oder Beratung; die Kombination mit Medikamenten zur Raucherentwöhnung verbessert den Erfolg — fragen Sie Arzt oder Apotheker danach.",
    "it": "Usi un supporto comportamentale, come una linea telefonica o una consulenza; abbinare il supporto ai farmaci per smettere migliora il successo, quindi chieda a un medico o farmacista."
   }
  },
  {
   "lvl": 1,
   "src": "CDC / Smokefree.gov — Quit plan",
   "text": {
    "ja": "2週間以内の禁煙開始日を決め、理由を書き出し、家族や友人に伝えて協力を求めましょう。",
    "en": "Set a quit date within the next two weeks, write down your reasons, and tell family and friends so they can support you.",
    "ko": "앞으로 2주 이내의 금연 시작일을 정하고, 이유를 적어 두고, 가족과 친구에게 알려 도움을 받으세요.",
    "es": "Fije una fecha para dejarlo dentro de las próximas dos semanas, escriba sus motivos y dígaselo a familiares y amigos para que le apoyen.",
    "fr": "Fixez une date d'arrêt dans les deux prochaines semaines, écrivez vos raisons et parlez-en à votre famille et à vos amis pour qu'ils vous soutiennent.",
    "zh": "在接下来两周内定一个戒烟日，写下你的理由，并告诉家人和朋友以获得支持。",
    "zht": "在接下來兩週內定一個戒菸日，寫下你的理由，並告訴家人和朋友以獲得支持。",
    "pt": "Defina uma data para parar nas próximas duas semanas, escreva seus motivos e conte à família e aos amigos para que apoiem você.",
    "de": "Legen Sie ein Aufhördatum innerhalb der nächsten zwei Wochen fest, schreiben Sie Ihre Gründe auf und sagen Sie Familie und Freunden Bescheid, damit sie Sie unterstützen.",
    "it": "Fissi una data per smettere entro le prossime due settimane, scriva le sue ragioni e lo dica a familiari e amici perché la sostengano."
   }
  },
  {
   "lvl": 1,
   "src": "CDC / Smokefree.gov — Quit plan",
   "text": {
    "ja": "喫煙のきっかけ（コーヒー、食後、ストレスなど）を記録し、それぞれ代わりの行動を事前に決め、禁煙日までにタバコやライターを処分しましょう。",
    "en": "Record your smoking triggers, such as coffee, after meals or stress, decide an alternative action for each in advance, and remove cigarettes and lighters by your quit date.",
    "ko": "커피, 식후, 스트레스 등 흡연 유발 요인을 기록하고, 각각의 대안 행동을 미리 정하며, 금연일까지 담배와 라이터를 치우세요.",
    "es": "Registre sus desencadenantes, como el café, después de comer o el estrés, decida de antemano una acción alternativa para cada uno y retire cigarrillos y encendedores antes de su fecha.",
    "fr": "Notez vos déclencheurs, comme le café, l'après-repas ou le stress, décidez à l'avance d'une action de remplacement pour chacun et retirez cigarettes et briquets avant votre date d'arrêt.",
    "zh": "记录吸烟诱因，如咖啡、饭后或压力，提前为每个诱因决定替代行为，并在戒烟日前清除香烟和打火机。",
    "zht": "記錄吸菸誘因，如咖啡、飯後或壓力，提前為每個誘因決定替代行為，並在戒菸日前清除香菸和打火機。",
    "pt": "Registre seus gatilhos, como café, após as refeições ou estresse, decida antes uma ação alternativa para cada um e remova cigarros e isqueiros até a data de parar.",
    "de": "Notieren Sie Ihre Rauchauslöser wie Kaffee, nach Mahlzeiten oder Stress, legen Sie vorher für jeden eine Ersatzhandlung fest und entfernen Sie Zigaretten und Feuerzeuge bis zum Aufhördatum.",
    "it": "Annoti i suoi fattori scatenanti, come caffè, dopo i pasti o stress, decida in anticipo un'azione alternativa per ciascuno e rimuova sigarette e accendini entro la data stabilita."
   }
  }
 ],
 "menopause": [
  {
   "lvl": 1,
   "src": "NHS — Menopause: things you can do",
   "text": {
    "ja": "ほてりには薄着をし、寝室を涼しく保ち、冷たい飲み物や扇風機を使い、辛い食べ物・カフェイン・熱い飲み物・アルコールなどの誘因を避けましょう。",
    "en": "For hot flushes, wear light clothing, keep your bedroom cool, use a fan or cold drink, and avoid triggers such as spicy food, caffeine, hot drinks and alcohol.",
    "ko": "안면홍조에는 가벼운 옷을 입고, 침실을 시원하게 유지하며, 선풍기나 차가운 음료를 이용하고, 매운 음식, 카페인, 뜨거운 음료, 알코올 같은 유발 요인을 피하세요.",
    "es": "Para los sofocos, use ropa ligera, mantenga el dormitorio fresco, use un ventilador o una bebida fría y evite desencadenantes como comida picante, cafeína, bebidas calientes y alcohol.",
    "fr": "Pour les bouffées de chaleur, portez des vêtements légers, gardez la chambre fraîche, utilisez un ventilateur ou une boisson fraîche et évitez les déclencheurs comme les plats épicés, la caféine, les boissons chaudes et l'alcool.",
    "zh": "应对潮热时，穿轻薄衣物、保持卧室凉爽、使用风扇或冷饮，并避免辛辣食物、咖啡因、热饮和酒精等诱因。",
    "zht": "應對潮熱時，穿輕薄衣物、保持臥室涼爽、使用風扇或冷飲，並避免辛辣食物、咖啡因、熱飲和酒精等誘因。",
    "pt": "Para ondas de calor, use roupas leves, mantenha o quarto fresco, use ventilador ou bebida fria e evite gatilhos como comida apimentada, cafeína, bebidas quentes e álcool.",
    "de": "Tragen Sie bei Hitzewallungen leichte Kleidung, halten Sie das Schlafzimmer kühl, nutzen Sie Ventilator oder ein kaltes Getränk und meiden Sie Auslöser wie scharfes Essen, Koffein, heiße Getränke und Alkohol.",
    "it": "Per le vampate, indossi abiti leggeri, tenga la camera fresca, usi un ventilatore o una bevanda fredda ed eviti fattori scatenanti come cibi piccanti, caffeina, bevande calde e alcol."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Menopause: things you can do",
   "text": {
    "ja": "ウォーキングやダンスなどの体重がかかる運動を定期的に行い、カルシウムを含む食品を摂ることが骨の健康を支えます。",
    "en": "Regular weight-bearing exercise such as walking or dancing, and calcium-rich foods, help support bone health.",
    "ko": "걷기나 춤 같은 체중 부하 운동을 규칙적으로 하고 칼슘이 풍부한 음식을 먹는 것이 뼈 건강에 도움이 됩니다.",
    "es": "El ejercicio regular con carga, como caminar o bailar, y los alimentos ricos en calcio ayudan a la salud ósea.",
    "fr": "Un exercice régulier en charge, comme la marche ou la danse, et des aliments riches en calcium aident la santé des os.",
    "zh": "定期进行步行或跳舞等负重运动，并食用富含钙的食物，有助于骨骼健康。",
    "zht": "定期進行步行或跳舞等負重運動，並食用富含鈣的食物，有助於骨骼健康。",
    "pt": "Exercícios regulares com sustentação de peso, como caminhar ou dançar, e alimentos ricos em cálcio ajudam a saúde óssea.",
    "de": "Regelmäßige belastende Bewegung wie Gehen oder Tanzen und kalziumreiche Lebensmittel unterstützen die Knochengesundheit.",
    "it": "Un esercizio regolare con carico, come camminare o ballare, e alimenti ricchi di calcio aiutano la salute delle ossa."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Menopause: things you can do",
   "text": {
    "ja": "規則的な睡眠リズムを保ち、ヨガや瞑想などのリラックス活動を取り入れることが、気分の変化や睡眠の悩みを和らげる助けになることがあります。",
    "en": "Keeping a regular sleep routine and doing relaxing activities such as yoga or meditation may help with mood changes and sleep problems.",
    "ko": "규칙적인 수면 습관을 유지하고 요가나 명상 같은 이완 활동을 하는 것이 기분 변화와 수면 문제에 도움이 될 수 있습니다.",
    "es": "Mantener una rutina regular de sueño y hacer actividades relajantes como yoga o meditación puede ayudar con los cambios de ánimo y los problemas de sueño.",
    "fr": "Garder une routine de sommeil régulière et pratiquer des activités relaxantes comme le yoga ou la méditation peut aider face aux changements d'humeur et aux troubles du sommeil.",
    "zh": "保持规律的睡眠作息，并进行瑜伽或冥想等放松活动，可能有助于缓解情绪变化和睡眠问题。",
    "zht": "保持規律的睡眠作息，並進行瑜伽或冥想等放鬆活動，可能有助於緩解情緒變化和睡眠問題。",
    "pt": "Manter uma rotina regular de sono e fazer atividades relaxantes como ioga ou meditação pode ajudar nas mudanças de humor e nos problemas de sono.",
    "de": "Eine regelmäßige Schlafroutine und entspannende Aktivitäten wie Yoga oder Meditation können bei Stimmungsschwankungen und Schlafproblemen helfen.",
    "it": "Mantenere una routine del sonno regolare e svolgere attività rilassanti come yoga o meditazione può aiutare con i cambiamenti d'umore e i problemi di sonno."
   }
  }
 ],
 "hairloss": [
  {
   "lvl": 1,
   "src": "American Academy of Dermatology — Hair care",
   "text": {
    "ja": "髪を強く引っ張る髪型を続けないようにし、髪型を変えたり緩めたりしましょう。牽引による脱毛は早期に対処するほど回復しやすいとされています。",
    "en": "Avoid continuously wearing hairstyles that tightly pull your hair; loosen them and vary your style, as traction hair loss is more likely to recover when addressed early.",
    "ko": "머리를 강하게 당기는 헤어스타일을 계속하지 말고, 느슨하게 하거나 스타일을 바꾸세요. 견인성 탈모는 일찍 대처할수록 회복될 가능성이 높습니다.",
    "es": "Evite usar continuamente peinados que tiran fuerte del cabello; aflójelos y varíe su estilo, ya que la pérdida por tracción tiene más probabilidad de recuperarse si se trata pronto.",
    "fr": "Évitez de porter en continu des coiffures qui tirent fort sur les cheveux ; desserrez-les et variez de style, car la perte par traction a plus de chances de récupérer si elle est prise tôt.",
    "zh": "避免持续使用紧拉头发的发型；将其放松并更换发型，因为牵引性脱发越早处理越有可能恢复。",
    "zht": "避免持續使用緊拉頭髮的髮型；將其放鬆並更換髮型，因為牽引性脫髮越早處理越有可能恢復。",
    "pt": "Evite usar continuamente penteados que puxam forte o cabelo; afrouxe-os e varie o estilo, pois a perda por tração tem mais chance de se recuperar quando tratada cedo.",
    "de": "Tragen Sie nicht dauerhaft Frisuren, die stark am Haar ziehen; lockern Sie sie und wechseln Sie den Stil, da sich traktionsbedingter Haarausfall eher erholt, wenn er früh angegangen wird.",
    "it": "Eviti di portare continuamente acconciature che tirano forte i capelli; le allenti e vari lo stile, perché la perdita da trazione ha più probabilità di recuperare se affrontata presto."
   }
  },
  {
   "lvl": 1,
   "src": "American Academy of Dermatology — Hair care",
   "text": {
    "ja": "濡れた髪は切れやすいので優しく扱い、ドライヤーやアイロンの熱の使用を減らし、強力な整髪料の使用を控えましょう。",
    "en": "Handle wet hair gently because it breaks more easily, and reduce heat from dryers and irons and the use of strong-hold styling products.",
    "ko": "젖은 머리는 끊어지기 쉬우므로 부드럽게 다루고, 드라이어와 고데기의 열 사용과 강한 고정 스타일링 제품 사용을 줄이세요.",
    "es": "Trate el cabello mojado con suavidad porque se rompe más fácilmente, y reduzca el calor de secadores y planchas y el uso de productos de fijación fuerte.",
    "fr": "Manipulez les cheveux mouillés avec douceur car ils cassent plus facilement, et réduisez la chaleur des sèche-cheveux et des fers ainsi que les produits de fixation forte.",
    "zh": "湿发更容易断裂，请轻柔处理，并减少吹风机和直发器的热量以及强力定型产品的使用。",
    "zht": "濕髮更容易斷裂，請輕柔處理，並減少吹風機和直髮器的熱量以及強力定型產品的使用。",
    "pt": "Manuseie o cabelo molhado com cuidado, pois ele quebra mais facilmente, e reduza o calor de secadores e chapinhas e o uso de produtos de fixação forte.",
    "de": "Behandeln Sie nasses Haar sanft, da es leichter bricht, und reduzieren Sie Hitze von Föhn und Glätteisen sowie stark haltende Stylingprodukte.",
    "it": "Tratti i capelli bagnati con delicatezza perché si spezzano più facilmente, e riduca il calore di asciugacapelli e piastre e l'uso di prodotti fissanti forti."
   }
  },
  {
   "lvl": 3,
   "src": "Mayo Clinic — Hair loss products caution",
   "text": {
    "ja": "育毛をうたう市販製品や頭皮マッサージで髪が生えるという根拠は確立していません。高額な製品に頼る前に皮膚科に相談しましょう。",
    "en": "There is no established evidence that over-the-counter regrowth products or scalp massage regrow hair; consult a dermatologist before relying on expensive products.",
    "ko": "시판 발모 제품이나 두피 마사지로 머리가 난다는 확립된 근거는 없습니다. 비싼 제품에 의존하기 전에 피부과 전문의와 상담하세요.",
    "es": "No hay evidencia establecida de que los productos de venta libre para el recrecimiento o el masaje del cuero cabelludo hagan crecer el cabello; consulte a un dermatólogo antes de confiar en productos caros.",
    "fr": "Il n'existe pas de preuve établie que les produits de repousse en vente libre ou le massage du cuir chevelu fassent repousser les cheveux ; consultez un dermatologue avant de compter sur des produits coûteux.",
    "zh": "没有确立的证据表明非处方生发产品或头皮按摩能使头发再生；在依赖昂贵产品之前请咨询皮肤科医生。",
    "zht": "沒有確立的證據表明非處方生髮產品或頭皮按摩能使頭髮再生；在依賴昂貴產品之前請諮詢皮膚科醫生。",
    "pt": "Não há evidências estabelecidas de que produtos de venda livre para crescimento ou massagem no couro cabeludo façam o cabelo crescer; consulte um dermatologista antes de confiar em produtos caros.",
    "de": "Es gibt keine gesicherte Evidenz, dass frei verkäufliche Haarwuchsmittel oder Kopfhautmassage Haare nachwachsen lassen; konsultieren Sie einen Dermatologen, bevor Sie sich auf teure Produkte verlassen.",
    "it": "Non ci sono prove stabilite che i prodotti da banco per la ricrescita o il massaggio del cuoio capelluto facciano ricrescere i capelli; consulti un dermatologo prima di affidarsi a prodotti costosi."
   }
  }
 ],
 "alopecia_areata": [
  {
   "lvl": 1,
   "src": "Mayo Clinic Press — Alopecia areata",
   "text": {
    "ja": "脱毛した部分は日光や寒さから帽子などで守りましょう。円形脱毛症は感染するものではありません。",
    "en": "Protect bald patches from sun and cold with a head covering; alopecia areata is not contagious.",
    "ko": "탈모 부위는 모자 등으로 햇빛과 추위로부터 보호하세요. 원형탈모증은 전염되지 않습니다.",
    "es": "Proteja las zonas sin cabello del sol y el frío con algo que cubra la cabeza; la alopecia areata no es contagiosa.",
    "fr": "Protégez les zones dégarnies du soleil et du froid avec un couvre-chef ; la pelade (alopecia areata) n'est pas contagieuse.",
    "zh": "用帽子等保护脱发部位免受日晒和寒冷；斑秃不具有传染性。",
    "zht": "用帽子等保護脫髮部位免受日曬和寒冷；圓形禿不具有傳染性。",
    "pt": "Proteja as áreas sem cabelo do sol e do frio com uma cobertura para a cabeça; a alopecia areata não é contagiosa.",
    "de": "Schützen Sie kahle Stellen mit einer Kopfbedeckung vor Sonne und Kälte; Alopecia areata ist nicht ansteckend.",
    "it": "Protegga le zone senza capelli dal sole e dal freddo con un copricapo; l'alopecia areata non è contagiosa."
   }
  },
  {
   "lvl": 2,
   "src": "Mayo Clinic Press — Alopecia areata",
   "text": {
    "ja": "見た目の変化でつらい時は、患者支援グループやカウンセリングが気持ちの支えになることがあります。自然に回復することも多い一方、経過は予測しにくい病気です。",
    "en": "If the change in appearance is hard to cope with, support groups or counselling may help emotionally; hair often regrows on its own, but the course is unpredictable.",
    "ko": "외모 변화로 힘들 때는 환자 지원 그룹이나 상담이 정서적으로 도움이 될 수 있습니다. 머리가 저절로 다시 나는 경우도 많지만 경과는 예측하기 어렵습니다.",
    "es": "Si el cambio de aspecto es difícil de sobrellevar, los grupos de apoyo o el asesoramiento pueden ayudar emocionalmente; el cabello suele volver a crecer solo, pero la evolución es impredecible.",
    "fr": "Si le changement d'apparence est difficile à vivre, les groupes de soutien ou un accompagnement peuvent aider sur le plan émotionnel ; les cheveux repoussent souvent seuls, mais l'évolution est imprévisible.",
    "zh": "如果外貌变化让你难以承受，支持小组或心理咨询可能在情感上有所帮助；头发常会自行再生，但病程难以预测。",
    "zht": "如果外貌變化讓你難以承受，支持小組或心理諮詢可能在情感上有所幫助；頭髮常會自行再生，但病程難以預測。",
    "pt": "Se a mudança na aparência for difícil de lidar, grupos de apoio ou aconselhamento podem ajudar emocionalmente; o cabelo costuma crescer de novo sozinho, mas a evolução é imprevisível.",
    "de": "Wenn die Veränderung des Aussehens schwer zu verkraften ist, können Selbsthilfegruppen oder Beratung emotional helfen; Haare wachsen oft von selbst nach, der Verlauf ist jedoch unvorhersehbar.",
    "it": "Se il cambiamento d'aspetto è difficile da affrontare, gruppi di sostegno o consulenza possono aiutare emotivamente; i capelli spesso ricrescono da soli, ma il decorso è imprevedibile."
   }
  },
  {
   "lvl": 3,
   "src": "Mayo Clinic — Alopecia areata and stress",
   "text": {
    "ja": "ストレスが円形脱毛症の原因だという根拠は確立していません。ストレス対策だけで発毛するとは考えず、治療は皮膚科に相談しましょう。",
    "en": "It is not established that stress causes alopecia areata; do not expect stress measures alone to regrow hair, and discuss treatment with a dermatologist.",
    "ko": "스트레스가 원형탈모증의 원인이라는 근거는 확립되어 있지 않습니다. 스트레스 관리만으로 발모를 기대하지 말고, 치료는 피부과 전문의와 상담하세요.",
    "es": "No está establecido que el estrés cause la alopecia areata; no espere que solo las medidas contra el estrés hagan crecer el cabello y hable del tratamiento con un dermatólogo.",
    "fr": "Il n'est pas établi que le stress cause la pelade ; n'attendez pas des seules mesures anti-stress qu'elles fassent repousser les cheveux et discutez du traitement avec un dermatologue.",
    "zh": "压力导致斑秃的说法尚未确立；不要指望仅靠减压就能生发，请与皮肤科医生讨论治疗。",
    "zht": "壓力導致圓形禿的說法尚未確立；不要指望僅靠減壓就能生髮，請與皮膚科醫生討論治療。",
    "pt": "Não está estabelecido que o estresse cause alopecia areata; não espere que apenas medidas contra o estresse façam o cabelo crescer e discuta o tratamento com um dermatologista.",
    "de": "Es ist nicht gesichert, dass Stress Alopecia areata verursacht; erwarten Sie nicht, dass Stressmaßnahmen allein Haare nachwachsen lassen, und besprechen Sie die Behandlung mit einem Dermatologen.",
    "it": "Non è stabilito che lo stress causi l'alopecia areata; non si aspetti che le sole misure antistress facciano ricrescere i capelli e discuta il trattamento con un dermatologo."
   }
  }
 ],
 "vaginalcandida": [
  {
   "lvl": 1,
   "src": "NHS — Thrush in men and women",
   "text": {
    "ja": "患部は石鹸ではなく水と保湿剤（エモリエント）で洗い、洗った後はよく乾かしましょう。",
    "en": "Wash the affected area with water and an emollient instead of soap, and dry properly after washing.",
    "ko": "환부는 비누 대신 물과 보습제(에몰리언트)로 씻고, 씻은 뒤에는 잘 말리세요.",
    "es": "Lave la zona afectada con agua y un emoliente en lugar de jabón, y séquela bien después de lavarla.",
    "fr": "Lavez la zone touchée à l'eau avec un émollient plutôt qu'au savon, et séchez-la bien après le lavage.",
    "zh": "用清水和润肤剂代替肥皂清洗患处，清洗后要彻底擦干。",
    "zht": "用清水和潤膚劑代替肥皂清洗患處，清洗後要徹底擦乾。",
    "pt": "Lave a área afetada com água e um emoliente em vez de sabonete, e seque bem após a lavagem.",
    "de": "Waschen Sie die betroffene Stelle mit Wasser und einer Pflegecreme statt Seife und trocknen Sie sie nach dem Waschen gut ab.",
    "it": "Lavi la zona interessata con acqua e un emolliente invece del sapone, e asciughi bene dopo il lavaggio."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Thrush in men and women",
   "text": {
    "ja": "綿の下着を着用し、きつい下着やタイツを避けましょう。",
    "en": "Wear cotton underwear and avoid tight underwear or tights.",
    "ko": "면 속옷을 입고, 꽉 끼는 속옷이나 타이츠를 피하세요.",
    "es": "Use ropa interior de algodón y evite la ropa interior ajustada o las medias.",
    "fr": "Portez des sous-vêtements en coton et évitez les sous-vêtements serrés ou les collants.",
    "zh": "穿棉质内裤，避免紧身内裤或连裤袜。",
    "zht": "穿棉質內褲，避免緊身內褲或連褲襪。",
    "pt": "Use roupa íntima de algodão e evite roupas íntimas apertadas ou meias-calças.",
    "de": "Tragen Sie Baumwollunterwäsche und vermeiden Sie enge Unterwäsche oder Strumpfhosen.",
    "it": "Indossi biancheria intima di cotone ed eviti biancheria stretta o collant."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Thrush in men and women",
   "text": {
    "ja": "腟用の洗浄剤（ダウチ）やデオドラント、香りのある石鹸やシャワージェルの使用は避けましょう。再発を繰り返す場合は受診してください。",
    "en": "Avoid douches, vaginal deodorants, and scented soaps or shower gels; see a doctor if thrush keeps coming back.",
    "ko": "질 세정제(도우치)나 데오도란트, 향이 있는 비누나 샤워젤 사용을 피하세요. 재발이 반복되면 진료를 받으세요.",
    "es": "Evite las duchas vaginales, los desodorantes vaginales y los jabones o geles perfumados; consulte a un médico si la candidiasis vuelve una y otra vez.",
    "fr": "Évitez les douches vaginales, les déodorants vaginaux et les savons ou gels parfumés ; consultez si le muguet revient sans cesse.",
    "zh": "避免阴道冲洗、阴道除臭剂和带香味的肥皂或沐浴露；如果念珠菌病反复发作，请就医。",
    "zht": "避免陰道沖洗、陰道除臭劑和帶香味的肥皂或沐浴露；如果念珠菌病反覆發作，請就醫。",
    "pt": "Evite duchas vaginais, desodorantes vaginais e sabonetes ou géis perfumados; procure um médico se a candidíase voltar repetidamente.",
    "de": "Vermeiden Sie Vaginalduschen, Vaginaldeodorants und parfümierte Seifen oder Duschgele; suchen Sie einen Arzt auf, wenn der Pilz immer wiederkehrt.",
    "it": "Eviti lavande vaginali, deodoranti vaginali e saponi o gel profumati; consulti un medico se la candida continua a tornare."
   }
  }
 ],
 "tinnitus": [
  {
   "lvl": 1,
   "src": "NHS — Tinnitus",
   "text": {
    "ja": "完全な静寂を避け、柔らかい音楽や自然音などの音響療法で耳鳴りから注意をそらしましょう。",
    "en": "Avoid total silence; soft music or sounds, called sound therapy, may distract you from tinnitus.",
    "ko": "완전한 정적을 피하세요. 부드러운 음악이나 소리, 이른바 소리 치료가 이명에서 주의를 돌리는 데 도움이 될 수 있습니다.",
    "es": "Evite el silencio total; la música o los sonidos suaves, llamados terapia de sonido, pueden distraerle del tinnitus.",
    "fr": "Évitez le silence total ; une musique ou des sons doux, appelés thérapie sonore, peuvent vous distraire des acouphènes.",
    "zh": "避免完全安静；轻柔的音乐或声音，即声音疗法，可能帮助你转移对耳鸣的注意力。",
    "zht": "避免完全安靜；輕柔的音樂或聲音，即聲音療法，可能幫助你轉移對耳鳴的注意力。",
    "pt": "Evite o silêncio total; música ou sons suaves, chamados de terapia sonora, podem distrair você do zumbido.",
    "de": "Vermeiden Sie völlige Stille; leise Musik oder Geräusche, Klangtherapie genannt, können vom Tinnitus ablenken.",
    "it": "Eviti il silenzio totale; musica o suoni delicati, detti terapia del suono, possono distrarla dall'acufene."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Tinnitus",
   "text": {
    "ja": "深呼吸やヨガなどのリラックス法を試し、規則的な睡眠を心がけ、カフェインを減らすことが助けになることがあります。",
    "en": "Relaxation such as deep breathing or yoga, improving sleep with a regular routine, and cutting down on caffeine may help you cope.",
    "ko": "심호흡이나 요가 같은 이완법, 규칙적인 수면 습관, 카페인 줄이기가 대처에 도움이 될 수 있습니다.",
    "es": "La relajación, como la respiración profunda o el yoga, mejorar el sueño con una rutina regular y reducir la cafeína pueden ayudar a sobrellevarlo.",
    "fr": "La relaxation, comme la respiration profonde ou le yoga, un sommeil régulier et la réduction de la caféine peuvent aider à mieux vivre avec les acouphènes.",
    "zh": "深呼吸或瑜伽等放松方法、保持规律作息改善睡眠、减少咖啡因，可能有助于应对耳鸣。",
    "zht": "深呼吸或瑜伽等放鬆方法、保持規律作息改善睡眠、減少咖啡因，可能有助於應對耳鳴。",
    "pt": "Relaxamento, como respiração profunda ou ioga, melhorar o sono com uma rotina regular e reduzir a cafeína podem ajudar a lidar com o zumbido.",
    "de": "Entspannung wie tiefes Atmen oder Yoga, besserer Schlaf durch regelmäßige Routine und weniger Koffein können beim Umgang mit Tinnitus helfen.",
    "it": "Il rilassamento, come la respirazione profonda o lo yoga, migliorare il sonno con una routine regolare e ridurre la caffeina possono aiutare a convivere con l'acufene."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Tinnitus",
   "text": {
    "ja": "大きな音は耳鳴りを悪化させることがあるので避け、難聴がある場合は補聴器が耳鳴りを目立たなくすることがあります。耳鼻科等で相談してください。",
    "en": "Avoid loud noises, which can make tinnitus worse, and if you have hearing loss, hearing aids may make tinnitus less noticeable; discuss this with a specialist.",
    "ko": "큰 소리는 이명을 악화시킬 수 있으므로 피하고, 난청이 있으면 보청기가 이명을 덜 느끼게 할 수 있습니다. 전문의와 상담하세요.",
    "es": "Evite los ruidos fuertes, que pueden empeorar el tinnitus, y si tiene pérdida auditiva, los audífonos pueden hacer que el tinnitus se note menos; coméntelo con un especialista.",
    "fr": "Évitez les bruits forts, qui peuvent aggraver les acouphènes, et si vous avez une perte auditive, les aides auditives peuvent rendre les acouphènes moins perceptibles ; parlez-en à un spécialiste.",
    "zh": "避免可能加重耳鸣的强噪声；如有听力损失，助听器可能使耳鸣不那么明显，请与专科医生讨论。",
    "zht": "避免可能加重耳鳴的強噪聲；如有聽力損失，助聽器可能使耳鳴不那麼明顯，請與專科醫生討論。",
    "pt": "Evite ruídos altos, que podem piorar o zumbido, e, se tiver perda auditiva, aparelhos auditivos podem tornar o zumbido menos perceptível; fale com um especialista.",
    "de": "Vermeiden Sie laute Geräusche, die Tinnitus verschlimmern können, und bei Hörverlust können Hörgeräte den Tinnitus weniger auffällig machen; besprechen Sie dies mit einem Spezialisten.",
    "it": "Eviti i rumori forti, che possono peggiorare l'acufene, e se ha una perdita uditiva, gli apparecchi acustici possono rendere l'acufene meno evidente; ne parli con uno specialista."
   }
  }
 ],
 "heatstroke": [
  {
   "lvl": 1,
   "src": "厚生労働省 / 環境省 — 熱中症",
   "text": {
    "ja": "熱中症が疑われたら、すぐに涼しい場所へ移し、衣服を緩め、首・脇の下・脚の付け根などを冷やして体を冷やし始めてください。意識が悪い場合は直ちに救急要請してください。",
    "en": "If heatstroke is suspected, move the person to a cool place at once, loosen clothing and start cooling the neck, armpits and groin; call emergency services immediately if consciousness is impaired.",
    "ko": "열사병이 의심되면 즉시 시원한 곳으로 옮기고 옷을 느슨하게 한 뒤 목, 겨드랑이, 사타구니 등을 식히기 시작하세요. 의식이 나쁘면 즉시 구급을 요청하세요.",
    "es": "Si se sospecha un golpe de calor, traslade a la persona de inmediato a un lugar fresco, afloje la ropa y empiece a enfriar el cuello, las axilas y la ingle; llame a emergencias de inmediato si la conciencia está alterada.",
    "fr": "En cas de suspicion de coup de chaleur, déplacez immédiatement la personne dans un endroit frais, desserrez ses vêtements et commencez à refroidir le cou, les aisselles et l'aine ; appelez les urgences immédiatement si la conscience est altérée.",
    "zh": "如怀疑中暑，立即将患者移到阴凉处，松开衣物，并开始冷却颈部、腋下和腹股沟；如意识不清，立即呼叫急救。",
    "zht": "如懷疑中暑，立即將患者移到陰涼處，鬆開衣物，並開始冷卻頸部、腋下和腹股溝；如意識不清，立即呼叫急救。",
    "pt": "Se houver suspeita de insolação, leve a pessoa imediatamente para um local fresco, afrouxe as roupas e comece a resfriar pescoço, axilas e virilha; chame a emergência imediatamente se a consciência estiver alterada.",
    "de": "Bringen Sie die Person bei Verdacht auf Hitzschlag sofort an einen kühlen Ort, lockern Sie die Kleidung und beginnen Sie, Hals, Achseln und Leiste zu kühlen; rufen Sie bei Bewusstseinsstörung sofort den Notdienst.",
    "it": "Se si sospetta un colpo di calore, sposti subito la persona in un luogo fresco, allenti gli indumenti e inizi a raffreddare collo, ascelle e inguine; chiami immediatamente i soccorsi se la coscienza è alterata."
   },
   "art": "heatstroke-cool"
  },
  {
   "lvl": 1,
   "src": "厚生労働省 / 環境省 — 熱中症",
   "text": {
    "ja": "意識がはっきりして自分で飲める場合のみ、水分と一緒に塩分も補給しましょう。自分で飲めない場合は無理に飲ませず、医療機関へ運んでください。",
    "en": "Only if the person is fully conscious and can drink unaided, give fluids together with salt; if they cannot drink by themselves, do not force fluids and get them to medical care.",
    "ko": "의식이 또렷하고 스스로 마실 수 있을 때만 수분과 함께 염분도 보충하세요. 스스로 마실 수 없으면 억지로 마시게 하지 말고 의료기관으로 옮기세요.",
    "es": "Solo si la persona está plenamente consciente y puede beber sola, dé líquidos junto con sal; si no puede beber por sí misma, no fuerce los líquidos y llévela a atención médica.",
    "fr": "Uniquement si la personne est pleinement consciente et peut boire seule, donnez des liquides avec du sel ; si elle ne peut pas boire seule, ne forcez pas et conduisez-la vers des soins médicaux.",
    "zh": "只有在患者完全清醒且能自行饮水时，才给予水分和盐分；如不能自行饮水，不要强行喂水，应送往医疗机构。",
    "zht": "只有在患者完全清醒且能自行飲水時，才給予水分和鹽分；如不能自行飲水，不要強行餵水，應送往醫療機構。",
    "pt": "Somente se a pessoa estiver totalmente consciente e puder beber sozinha, ofereça líquidos junto com sal; se ela não conseguir beber sozinha, não force líquidos e leve-a para atendimento médico.",
    "de": "Nur wenn die Person voll bei Bewusstsein ist und selbst trinken kann, geben Sie Flüssigkeit zusammen mit Salz; kann sie nicht selbst trinken, erzwingen Sie keine Flüssigkeit und bringen Sie sie in medizinische Behandlung.",
    "it": "Solo se la persona è pienamente cosciente e può bere da sola, le dia liquidi insieme a sale; se non riesce a bere da sola, non forzi i liquidi e la porti in una struttura medica."
   }
  },
  {
   "lvl": 1,
   "src": "環境省 — 熱中症予防",
   "text": {
    "ja": "予防には、喉が渇く前にこまめに水分を取り、暑い時間帯の活動を避け、エアコンや日陰で涼しく過ごしましょう。大量に汗をかいた時は塩分も補いましょう。",
    "en": "To prevent heatstroke, drink fluids regularly before you feel thirsty, avoid activity in the hottest part of the day, and stay cool with air conditioning or shade; replace salt as well when you sweat heavily.",
    "ko": "예방을 위해서는 목이 마르기 전에 자주 수분을 섭취하고, 가장 더운 시간대의 활동을 피하며, 에어컨이나 그늘에서 시원하게 지내세요. 땀을 많이 흘렸을 때는 염분도 보충하세요.",
    "es": "Para prevenirlo, beba líquidos regularmente antes de tener sed, evite la actividad en las horas más calurosas y manténgase fresco con aire acondicionado o sombra; reponga también la sal cuando sude mucho.",
    "fr": "Pour prévenir le coup de chaleur, buvez régulièrement avant d'avoir soif, évitez l'activité aux heures les plus chaudes et restez au frais avec la climatisation ou l'ombre ; remplacez aussi le sel en cas de forte transpiration.",
    "zh": "为预防中暑，在口渴前就定时饮水，避免在最热时段活动，并利用空调或阴凉处保持凉爽；大量出汗时也要补充盐分。",
    "zht": "為預防中暑，在口渴前就定時飲水，避免在最熱時段活動，並利用空調或陰涼處保持涼爽；大量出汗時也要補充鹽分。",
    "pt": "Para prevenir, beba líquidos regularmente antes de sentir sede, evite atividades na parte mais quente do dia e mantenha-se fresco com ar-condicionado ou sombra; reponha também o sal quando suar muito.",
    "de": "Trinken Sie zur Vorbeugung regelmäßig, bevor Sie Durst verspüren, meiden Sie Aktivität in der heißesten Tageszeit und bleiben Sie mit Klimaanlage oder Schatten kühl; ersetzen Sie bei starkem Schwitzen auch Salz.",
    "it": "Per prevenire, beva liquidi regolarmente prima di avere sete, eviti l'attività nelle ore più calde e resti al fresco con aria condizionata o all'ombra; reintegri anche il sale quando suda molto."
   }
  }
 ],
 "winterblues": [
  {
   "lvl": 1,
   "src": "NHS — Seasonal affective disorder (SAD)",
   "text": {
    "ja": "冬でも毎日できるだけ日中に外出し、自然光を浴びましょう。室内では窓の近くに座るのも助けになります。",
    "en": "Even in winter, go outside during the daytime every day if you can to get natural daylight; sitting near windows indoors can also help.",
    "ko": "겨울에도 가능하면 매일 낮에 밖에 나가 자연광을 쬐세요. 실내에서는 창가에 앉는 것도 도움이 됩니다.",
    "es": "Incluso en invierno, salga durante el día todos los días si puede para recibir luz natural; sentarse cerca de ventanas en interiores también puede ayudar.",
    "fr": "Même en hiver, sortez en journée chaque jour si vous le pouvez pour profiter de la lumière naturelle ; s'asseoir près des fenêtres à l'intérieur peut aussi aider.",
    "zh": "即使在冬天，也尽量每天白天到户外接受自然光；在室内坐在窗边也有帮助。",
    "zht": "即使在冬天，也盡量每天白天到戶外接受自然光；在室內坐在窗邊也有幫助。",
    "pt": "Mesmo no inverno, saia durante o dia todos os dias, se puder, para receber luz natural; sentar-se perto de janelas em ambientes internos também pode ajudar.",
    "de": "Gehen Sie auch im Winter wenn möglich täglich tagsüber nach draußen, um natürliches Tageslicht zu bekommen; auch das Sitzen nahe Fenstern drinnen kann helfen.",
    "it": "Anche in inverno, esca durante il giorno ogni giorno se può, per ricevere luce naturale; anche sedersi vicino alle finestre in casa può aiutare."
   }
  },
  {
   "lvl": 2,
   "src": "NHS — Seasonal affective disorder (SAD)",
   "text": {
    "ja": "光療法（ライトボックス）が助けになると感じる人もいますが、有効性の証拠は十分とは言えず、目の病気や薬によっては適さないことがあるため、試す前に医師に相談してください。",
    "en": "Some people find light therapy with a light box helpful, but evidence of effectiveness is not conclusive and it may be unsuitable with some eye conditions or medicines, so talk to a doctor before trying it.",
    "ko": "라이트박스를 이용한 광치료를 도움이 된다고 느끼는 사람도 있지만, 효과에 대한 근거는 결론적이지 않으며 눈 질환이나 약에 따라 적합하지 않을 수 있으므로 시도 전에 의사와 상담하세요.",
    "es": "Algunas personas encuentran útil la terapia de luz con una caja de luz, pero la evidencia de eficacia no es concluyente y puede no ser adecuada con algunas afecciones oculares o medicamentos, así que hable con un médico antes de probarla.",
    "fr": "Certaines personnes trouvent la luminothérapie avec une lampe utile, mais les preuves d'efficacité ne sont pas concluantes et elle peut être inadaptée avec certaines affections oculaires ou médicaments ; parlez-en à un médecin avant d'essayer.",
    "zh": "有些人觉得光疗灯箱有帮助，但其有效性证据尚无定论，且某些眼病或药物情况下可能不适合，尝试前请咨询医生。",
    "zht": "有些人覺得光療燈箱有幫助，但其有效性證據尚無定論，且某些眼病或藥物情況下可能不適合，嘗試前請諮詢醫生。",
    "pt": "Algumas pessoas acham útil a terapia de luz com uma caixa de luz, mas as evidências de eficácia não são conclusivas e ela pode ser inadequada com algumas condições oculares ou medicamentos, por isso fale com um médico antes de tentar.",
    "de": "Manche Menschen empfinden Lichttherapie mit einer Lichtbox als hilfreich, die Evidenz zur Wirksamkeit ist jedoch nicht schlüssig, und sie kann bei manchen Augenerkrankungen oder Medikamenten ungeeignet sein — sprechen Sie vorher mit einem Arzt.",
    "it": "Alcune persone trovano utile la terapia della luce con una light box, ma le prove di efficacia non sono conclusive e può essere inadatta con alcune patologie oculari o farmaci, quindi ne parli con un medico prima di provarla."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Seasonal affective disorder (SAD)",
   "text": {
    "ja": "定期的な運動を続け、就寝・起床時刻を一定に保ち、友人や家族とのつながりを保ち、通常の活動を続けましょう。気分の落ち込みが強い場合は受診してください。",
    "en": "Keep up regular exercise, go to bed and wake at the same times, stay in contact with friends and family, and keep up usual activities; seek care if low mood is severe.",
    "ko": "규칙적인 운동을 계속하고, 취침과 기상 시간을 일정하게 유지하며, 친구나 가족과 연락을 유지하고, 평소 활동을 계속하세요. 기분 저하가 심하면 진료를 받으세요.",
    "es": "Mantenga el ejercicio regular, acuéstese y levántese a las mismas horas, mantenga el contacto con amigos y familia y continúe con sus actividades habituales; busque atención si el ánimo bajo es intenso.",
    "fr": "Gardez un exercice régulier, couchez-vous et levez-vous aux mêmes heures, restez en contact avec vos amis et votre famille et poursuivez vos activités habituelles ; consultez si l'humeur basse est sévère.",
    "zh": "保持规律运动，按时睡觉和起床，与朋友和家人保持联系，并继续日常活动；如情绪低落严重，请就医。",
    "zht": "保持規律運動，按時睡覺和起床，與朋友和家人保持聯繫，並繼續日常活動；如情緒低落嚴重，請就醫。",
    "pt": "Mantenha exercícios regulares, deite-se e acorde nos mesmos horários, mantenha contato com amigos e família e continue suas atividades habituais; procure atendimento se o humor baixo for intenso.",
    "de": "Bleiben Sie bei regelmäßiger Bewegung, gehen Sie zu gleichen Zeiten ins Bett und stehen Sie auf, halten Sie Kontakt zu Freunden und Familie und behalten Sie übliche Aktivitäten bei; suchen Sie bei starker Niedergeschlagenheit Hilfe.",
    "it": "Mantenga esercizio regolare, vada a letto e si svegli agli stessi orari, resti in contatto con amici e familiari e continui le attività abituali; si rivolga a un medico se l'umore basso è grave."
   }
  }
 ],
 "grief": [
  {
   "lvl": 2,
   "src": "NHS: Grief, bereavement and loss",
   "text": {
    "ja": "定期的な運動は、悲しみの中でも気分や睡眠を助けることがあります。",
    "en": "Regular exercise may help mood and sleep while you are grieving.",
    "ko": "규칙적인 운동은 슬픔 속에서도 기분과 수면에 도움이 될 수 있습니다.",
    "es": "El ejercicio regular puede ayudar al ánimo y al sueño durante el duelo.",
    "fr": "Une activité physique régulière peut aider l'humeur et le sommeil pendant le deuil.",
    "zh": "规律运动在悲伤期间可能有助于情绪和睡眠。",
    "zht": "規律運動在悲傷期間可能有助於情緒和睡眠。",
    "pt": "O exercício regular pode ajudar o humor e o sono durante o luto.",
    "de": "Regelmäßige Bewegung kann während der Trauer Stimmung und Schlaf unterstützen.",
    "it": "L'esercizio regolare può aiutare umore e sonno durante il lutto."
   }
  },
  {
   "lvl": 1,
   "src": "NHS: Grief, bereavement and loss",
   "text": {
    "ja": "悲しみを紛らわすための飲酒や薬物に頼らないようにしましょう。",
    "en": "Try not to rely on alcohol or drugs to relieve grief.",
    "ko": "슬픔을 달래기 위해 술이나 약물에 의존하지 않도록 하세요.",
    "es": "Procure no depender del alcohol ni de las drogas para aliviar el duelo.",
    "fr": "Essayez de ne pas compter sur l'alcool ou les drogues pour soulager le deuil.",
    "zh": "尽量不要靠酒精或药物来缓解悲伤。",
    "zht": "盡量不要靠酒精或藥物來緩解悲傷。",
    "pt": "Procure não depender de álcool ou drogas para aliviar o luto.",
    "de": "Versuchen Sie, Trauer nicht mit Alkohol oder Drogen zu betäuben.",
    "it": "Cerca di non affidarti ad alcol o droghe per alleviare il lutto."
   }
  }
 ],
 "forgetful": [
  {
   "lvl": 2,
   "src": "WHO guideline: Risk reduction of cognitive decline and dementia",
   "text": {
    "ja": "野菜・魚・全粒穀物を中心とする地中海式の食事パターンは、認知の健康と関連が報告されています。",
    "en": "A Mediterranean-style eating pattern rich in vegetables, fish and whole grains is linked with cognitive health in studies.",
    "ko": "채소·생선·통곡물이 풍부한 지중해식 식사 패턴은 연구에서 인지 건강과 관련이 보고되었습니다.",
    "es": "Un patrón mediterráneo rico en verduras, pescado y cereales integrales se asocia en estudios con la salud cognitiva.",
    "fr": "Une alimentation de type méditerranéen, riche en légumes, poisson et céréales complètes, est associée dans les études à la santé cognitive.",
    "zh": "以蔬菜、鱼和全谷物为主的地中海式饮食模式在研究中与认知健康相关。",
    "zht": "以蔬菜、魚和全穀物為主的地中海式飲食模式在研究中與認知健康相關。",
    "pt": "Um padrão mediterrâneo rico em vegetais, peixe e grãos integrais é associado em estudos à saúde cognitiva.",
    "de": "Ein mediterranes Essmuster mit viel Gemüse, Fisch und Vollkorn wird in Studien mit kognitiver Gesundheit in Verbindung gebracht.",
    "it": "Un modello mediterraneo ricco di verdure, pesce e cereali integrali è associato negli studi alla salute cognitiva."
   }
  },
  {
   "lvl": 3,
   "src": "NIA: Cognitive health and supplements",
   "text": {
    "ja": "脳トレアプリやサプリメントで物忘れが防げるという確かな証拠は、今のところありません。",
    "en": "There is currently no solid evidence that brain-training apps or supplements prevent forgetfulness.",
    "ko": "두뇌 훈련 앱이나 보충제가 건망증을 예방한다는 확실한 증거는 현재 없습니다.",
    "es": "Actualmente no hay evidencia sólida de que las apps de entrenamiento cerebral o los suplementos prevengan los olvidos.",
    "fr": "Il n'existe actuellement aucune preuve solide que les applications d'entraînement cérébral ou les compléments préviennent les oublis.",
    "zh": "目前没有确切证据表明脑力训练应用或补充剂能预防健忘。",
    "zht": "目前沒有確切證據表明腦力訓練應用或補充劑能預防健忘。",
    "pt": "Atualmente não há evidência sólida de que apps de treino cerebral ou suplementos previnam esquecimentos.",
    "de": "Es gibt derzeit keine gesicherten Belege, dass Gehirntraining-Apps oder Nahrungsergänzung Vergesslichkeit vorbeugen.",
    "it": "Attualmente non ci sono prove solide che app di allenamento cerebrale o integratori prevengano la smemoratezza."
   }
  }
 ],
 "stress": [
  {
   "lvl": 2,
   "src": "CDC: Managing Stress",
   "text": {
    "ja": "対人場面の前に、ゆっくり深呼吸や筋肉をゆるめる練習を短時間行うと、緊張が和らぐことがあります。",
    "en": "Brief slow breathing or muscle-relaxation practice before social situations may ease tension.",
    "ko": "대인 상황 전에 천천히 깊게 호흡하거나 근육 이완을 짧게 연습하면 긴장이 완화될 수 있습니다.",
    "es": "Practicar brevemente respiración lenta o relajación muscular antes de situaciones sociales puede aliviar la tensión.",
    "fr": "Une brève respiration lente ou relaxation musculaire avant une situation sociale peut apaiser la tension.",
    "zh": "在社交场合前短暂练习慢呼吸或肌肉放松，可能有助于缓解紧张。",
    "zht": "在社交場合前短暫練習慢呼吸或肌肉放鬆，可能有助於緩解緊張。",
    "pt": "Praticar brevemente respiração lenta ou relaxamento muscular antes de situações sociais pode aliviar a tensão.",
    "de": "Kurzes langsames Atmen oder Muskelentspanning vor sozialen Situationen kann Anspannung lindern.",
    "it": "Una breve respirazione lenta o rilassamento muscolare prima di situazioni sociali può alleviare la tensione."
   },
   "art": "slow-breathing"
  },
  {
   "lvl": 2,
   "src": "CDC: Managing Stress",
   "text": {
    "ja": "感謝できる具体的なことを毎日書き留める習慣が、ストレス対処に役立つことがあります。",
    "en": "Writing down specific things you are grateful for each day may help you cope with stress.",
    "ko": "감사한 구체적인 일을 매일 적는 습관이 스트레스 대처에 도움이 될 수 있습니다.",
    "es": "Escribir cada día cosas concretas por las que estás agradecido puede ayudar a afrontar el estrés.",
    "fr": "Noter chaque jour des choses précises dont vous êtes reconnaissant peut aider à faire face au stress.",
    "zh": "每天写下值得感激的具体事情，可能有助于应对压力。",
    "zht": "每天寫下值得感激的具體事情，可能有助於應對壓力。",
    "pt": "Escrever todos os dias coisas concretas pelas quais você é grato pode ajudar a lidar com o estresse.",
    "de": "Täglich konkrete Dinge aufzuschreiben, für die Sie dankbar sind, kann beim Umgang mit Stress helfen.",
    "it": "Scrivere ogni giorno cose concrete di cui sei grato può aiutare ad affrontare lo stress."
   }
  }
 ],
 "adhd": [
  {
   "lvl": 1,
   "src": "CDC: Treatment of ADHD / Parent training",
   "text": {
    "ja": "子どもの場合は、保護者が明確な指示と一貫した対応を学ぶ行動療法（ペアレントトレーニング）が推奨されます。",
    "en": "For children, parent training in behaviour management — clear instructions and consistent responses — is a recommended treatment.",
    "ko": "아동의 경우 명확한 지시와 일관된 대응을 배우는 보호자 행동관리 훈련이 권장되는 치료입니다.",
    "es": "Para los niños se recomienda la formación de los padres en manejo conductual: instrucciones claras y respuestas coherentes.",
    "fr": "Pour les enfants, la formation des parents à la gestion du comportement — consignes claires et réponses cohérentes — est recommandée.",
    "zh": "对于儿童，推荐家长行为管理训练，即学习清晰的指令和一致的回应。",
    "zht": "對於兒童，推薦家長行為管理訓練，即學習清晰的指令和一致的回應。",
    "pt": "Para crianças, recomenda-se o treinamento dos pais em manejo do comportamento: instruções claras e respostas consistentes.",
    "de": "Für Kinder wird ein Elterntraining im Verhaltensmanagement empfohlen — klare Anweisungen und konsequente Reaktionen.",
    "it": "Per i bambini si raccomanda la formazione dei genitori nella gestione del comportamento: istruzioni chiare e risposte coerenti."
   }
  },
  {
   "lvl": 2,
   "src": "Implementation intentions research for ADHD",
   "text": {
    "ja": "「○時に△を始める」という形の“if-then計画”を事前に決めると、始めやすくなることがあります。",
    "en": "Deciding an 'if–then' plan in advance, such as 'at this time I start that task', may make starting easier.",
    "ko": "“○시에 △를 시작한다”는 형태의 if-then 계획을 미리 정하면 시작하기 쉬워질 수 있습니다.",
    "es": "Decidir de antemano un plan «si–entonces», como «a esta hora empiezo esa tarea», puede facilitar empezar.",
    "fr": "Décider à l'avance un plan « si–alors », comme « à telle heure, je commence cette tâche », peut aider à démarrer.",
    "zh": "提前定好“到某时就开始某事”的如果-那么计划，可能更容易开始行动。",
    "zht": "提前定好「到某時就開始某事」的如果-那麼計劃，可能更容易開始行動。",
    "pt": "Definir antes um plano “se–então”, como “a esta hora começo aquela tarefa”, pode facilitar o início.",
    "de": "Ein vorher festgelegter „Wenn-dann“-Plan, etwa „Um diese Zeit beginne ich jene Aufgabe“, kann den Anfang erleichtern.",
    "it": "Stabilire prima un piano «se–allora», come «a quest'ora inizio quel compito», può facilitare l'inizio."
   }
  }
 ],
 "asd": [
  {
   "lvl": 2,
   "src": "NHS: Waiting Well — Autism (adult services)",
   "text": {
    "ja": "負担の大きい人付き合いや外出のあとに、静かに回復する時間を予定に入れておくと助けになることがあります。",
    "en": "Scheduling quiet recovery time after demanding social events or outings may help.",
    "ko": "부담이 큰 사교나 외출 뒤에 조용히 회복할 시간을 미리 계획하면 도움이 될 수 있습니다.",
    "es": "Programar un tiempo tranquilo de recuperación tras eventos sociales u salidas exigentes puede ayudar.",
    "fr": "Prévoir un temps calme de récupération après des sorties ou événements sociaux exigeants peut aider.",
    "zh": "在高负荷社交或外出后安排安静的恢复时间，可能有所帮助。",
    "zht": "在高負荷社交或外出後安排安靜的恢復時間，可能有所幫助。",
    "pt": "Programar um tempo tranquilo de recuperação após eventos sociais ou saídas exigentes pode ajudar.",
    "de": "Ruhige Erholungszeit nach anstrengenden sozialen Terminen oder Ausflügen einzuplanen, kann helfen.",
    "it": "Programmare un tempo tranquillo di recupero dopo eventi sociali o uscite impegnative può aiutare."
   }
  },
  {
   "lvl": 2,
   "src": "NHS: Waiting Well — Autism (adult services)",
   "text": {
    "ja": "ウォーキングや水泳などの定期的な運動は、不安の軽減に役立つことがあります。",
    "en": "Regular exercise such as walking or swimming may help reduce anxiety.",
    "ko": "걷기나 수영 같은 규칙적인 운동은 불안 완화에 도움이 될 수 있습니다.",
    "es": "El ejercicio regular, como caminar o nadar, puede ayudar a reducir la ansiedad.",
    "fr": "Une activité régulière comme la marche ou la natation peut aider à réduire l'anxiété.",
    "zh": "步行或游泳等规律运动可能有助于减轻焦虑。",
    "zht": "步行或游泳等規律運動可能有助於減輕焦慮。",
    "pt": "Exercício regular, como caminhar ou nadar, pode ajudar a reduzir a ansiedade.",
    "de": "Regelmäßige Bewegung wie Gehen oder Schwimmen kann helfen, Angst zu verringern.",
    "it": "L'esercizio regolare, come camminare o nuotare, può aiutare a ridurre l'ansia."
   }
  }
 ],
 "ld": [
  {
   "lvl": 1,
   "src": "AAP joint statement: Learning disabilities and vision / phonics evidence",
   "text": {
    "ja": "読みのつまずきには、文字と音の関係を順序立てて学ぶ構造的な音韻指導が、根拠のある支援です。",
    "en": "For reading difficulties, structured teaching of letter–sound relationships in sequence is an evidence-based support.",
    "ko": "읽기 어려움에는 문자와 소리의 관계를 순서대로 배우는 구조적인 음운 지도가 근거 있는 지원입니다.",
    "es": "Para las dificultades lectoras, la enseñanza estructurada y secuencial de la relación letra–sonido es un apoyo con evidencia.",
    "fr": "Pour les difficultés de lecture, l'enseignement structuré et progressif des correspondances lettres–sons est un soutien fondé sur les preuves.",
    "zh": "对于阅读困难，按顺序结构化地学习字母与发音的关系，是有证据支持的方法。",
    "zht": "對於閱讀困難，按順序結構化地學習字母與發音的關係，是有證據支持的方法。",
    "pt": "Para dificuldades de leitura, o ensino estruturado e sequencial da relação letra–som é um apoio com evidências.",
    "de": "Bei Leseschwierigkeiten ist strukturierter, schrittweiser Unterricht der Laut-Buchstaben-Zuordnung eine evidenzbasierte Unterstützung.",
    "it": "Per le difficoltà di lettura, l'insegnamento strutturato e graduale delle corrispondenze lettera–suono è un supporto basato sulle prove."
   }
  },
  {
   "lvl": 3,
   "src": "AAP joint statement: Learning disabilities, dyslexia and vision",
   "text": {
    "ja": "色付きシートや色眼鏡で読みが改善するという確かな証拠はなく、学習支援の代わりにはなりません。",
    "en": "There is no solid evidence that coloured overlays or tinted lenses improve reading, and they are not a substitute for learning support.",
    "ko": "색깔 시트나 색안경이 읽기를 개선한다는 확실한 증거는 없으며 학습 지원을 대신할 수 없습니다.",
    "es": "No hay evidencia sólida de que las láminas de colores o las lentes tintadas mejoren la lectura, ni sustituyen el apoyo educativo.",
    "fr": "Il n'existe aucune preuve solide que les filtres colorés ou les verres teintés améliorent la lecture; ils ne remplacent pas l'aide pédagogique.",
    "zh": "没有确切证据表明彩色覆膜或有色镜片能改善阅读，它们不能替代学习支持。",
    "zht": "沒有確切證據表明彩色覆膜或有色鏡片能改善閱讀，它們不能替代學習支持。",
    "pt": "Não há evidência sólida de que folhas coloridas ou lentes coloridas melhorem a leitura, nem substituem o apoio à aprendizagem.",
    "de": "Es gibt keine gesicherten Belege, dass Farbfolien oder getönte Gläser das Lesen verbessern; sie ersetzen keine Lernförderung.",
    "it": "Non ci sono prove solide che fogli colorati o lenti colorate migliorino la lettura, né sostituiscono il supporto all'apprendimento."
   }
  }
 ],
 "tics": [
  {
   "lvl": 1,
   "src": "ESSTS European clinical guidelines for Tourette syndrome and tic disorders (2022)",
   "text": {
    "ja": "チックへの行動療法（CBIT／習慣逆転法）は専門家の指導で学ぶ第一選択の支援で、前兆となる urge に気づき、代わりの動きを使います。",
    "en": "Behavioural therapy for tics (CBIT / habit reversal), learned with a trained professional, is a first-line support: noticing the urge and using a competing response.",
    "ko": "틱에 대한 행동치료(CBIT/습관역전)는 전문가 지도하에 배우는 1차 지원으로, 전조 충동을 알아차리고 대체 동작을 사용합니다.",
    "es": "La terapia conductual para tics (CBIT / inversión del hábito), aprendida con un profesional, es un apoyo de primera línea: notar el impulso y usar una respuesta alternativa.",
    "fr": "La thérapie comportementale des tics (CBIT / renversement d'habitude), apprise avec un professionnel formé, est un soutien de première ligne : repérer l'envie et utiliser une réponse concurrente.",
    "zh": "针对抽动的行爲疗法（CBIT/习惯逆转）在专业人员指导下学习，是一线支持：觉察先兆冲动并使用替代动作。",
    "zht": "針對抽動的行為療法（CBIT/習慣逆轉）在專業人員指導下學習，是一線支持：覺察先兆衝動並使用替代動作。",
    "pt": "A terapia comportamental para tiques (CBIT / reversão de hábito), aprendida com profissional treinado, é um apoio de primeira linha: perceber o impulso e usar uma resposta concorrente.",
    "de": "Verhaltenstherapie bei Tics (CBIT / Habit Reversal), mit geschulter Fachperson erlernt, ist eine Erstlinien-Unterstützung: den Drang bemerken und eine Gegenreaktion einsetzen.",
    "it": "La terapia comportamentale per i tic (CBIT / inversione dell'abitudine), appresa con un professionista formato, è un supporto di prima linea: notare l'impulso e usare una risposta concorrente."
   }
  }
 ],
 "depression": [
  {
   "lvl": 1,
   "src": "NICE NG222: Depression in adults",
   "text": {
    "ja": "楽しさや達成感のある活動を小さく予定に入れる行動活性化は、うつ状態への根拠のある心理的支援の一つです。",
    "en": "Behavioural activation — scheduling small enjoyable or rewarding activities — is an evidence-based psychological support for depression.",
    "ko": "즐거움이나 성취감이 있는 활동을 작게 계획하는 행동 활성화는 우울 상태에 대한 근거 있는 심리적 지원 중 하나입니다.",
    "es": "La activación conductual —programar pequeñas actividades agradables o gratificantes— es un apoyo psicológico con evidencia para la depresión.",
    "fr": "L'activation comportementale — planifier de petites activités agréables ou gratifiantes — est un soutien psychologique fondé sur les preuves pour la dépression.",
    "zh": "行为激活，即安排小型的愉快或有成就感的活动，是对抑郁有证据支持的心理方法之一。",
    "zht": "行為激活，即安排小型的愉快或有成就感的活動，是對抑鬱有證據支持的心理方法之一。",
    "pt": "A ativação comportamental — programar pequenas atividades agradáveis ou gratificantes — é um apoio psicológico com evidências para a depressão.",
    "de": "Verhaltensaktivierung — kleine angenehme oder lohnende Aktivitäten einplanen — ist eine evidenzbasierte psychologische Unterstützung bei Depression.",
    "it": "L'attivazione comportamentale — programmare piccole attività piacevoli o gratificanti — è un supporto psicologico basato sulle prove per la depressione."
   }
  },
  {
   "lvl": 1,
   "src": "NICE NG222: Depression in adults",
   "text": {
    "ja": "グループで行う運動プログラムも、軽めのうつ状態で選択肢となる根拠のある支援です。",
    "en": "Group exercise programmes are also an evidence-based option for less severe depression.",
    "ko": "그룹으로 하는 운동 프로그램도 가벼운 우울 상태에서는 근거 있는 선택지입니다.",
    "es": "Los programas de ejercicio en grupo también son una opción con evidencia para la depresión menos grave.",
    "fr": "Les programmes d'exercice en groupe sont aussi une option fondée sur les preuves pour la dépression moins sévère.",
    "zh": "团体运动计划对于较轻的抑郁也是有证据支持的选择。",
    "zht": "團體運動計劃對於較輕的抑鬱也是有證據支持的選擇。",
    "pt": "Programas de exercício em grupo também são uma opção com evidências para a depressão menos grave.",
    "de": "Bewegungsprogramme in der Gruppe sind ebenfalls eine evidenzbasierte Option bei leichterer Depression.",
    "it": "I programmi di esercizio in gruppo sono anch'essi un'opzione basata sulle prove per la depressione meno grave."
   }
  }
 ],
 "ocd": [
  {
   "lvl": 1,
   "src": "NHS: Obsessive compulsive disorder (OCD) — CBT with ERP",
   "text": {
    "ja": "専門家と段階的に行う曝露反応妨害法（ERP：不安な場面に触れ、いつもの強迫行為を控える練習）が中核の治療です。",
    "en": "Exposure and response prevention (ERP) — gradually facing feared situations while resisting the usual compulsion, with a professional — is a core treatment.",
    "ko": "전문가와 단계적으로 진행하는 노출 및 반응 방지(ERP: 두려운 상황에 접하고 평소의 강박 행동을 참는 연습)가 핵심 치료입니다.",
    "es": "La exposición con prevención de respuesta (EPR) —afrontar gradualmente lo temido resistiendo la compulsión habitual, con un profesional— es un tratamiento central.",
    "fr": "L'exposition avec prévention de la réponse (EPR) — affronter progressivement les situations craintes en résistant à la compulsion habituelle, avec un professionnel — est un traitement central.",
    "zh": "暴露与反应预防（ERP）在专业人员指导下逐步面对恐惧情境并忍住惯常的强迫行为，是核心治疗之一。",
    "zht": "暴露與反應預防（ERP）在專業人員指導下逐步面對恐懼情境並忍住慣常的強迫行為，是核心治療之一。",
    "pt": "A exposição e prevenção de resposta (EPR) — enfrentar gradualmente situações temidas resistindo à compulsão habitual, com um profissional — é um tratamento central.",
    "de": "Exposition mit Reaktionsverhinderung (ERP) — sich mit Fachperson schrittweise Gefürchtetem stellen und den üblichen Zwang unterlassen — ist eine Kernbehandlung.",
    "it": "L'esposizione con prevenzione della risposta (ERP) — affrontare gradualmente le situazioni temute resistendo alla compulsione abituale, con un professionista — è un trattamento centrale."
   }
  }
 ],
 "eating": [
  {
   "lvl": 1,
   "src": "NHS: Binge eating — guided self-help",
   "text": {
    "ja": "食事の内容量ではなく、食べた時刻・場面・気分を記録すると、きっかけのパターンに気づきやすくなります。",
    "en": "Recording when, where and how you felt when eating — rather than amounts — can help you spot trigger patterns.",
    "ko": "먹은 양이 아니라 먹은 시각·장면·기분을 기록하면 계기가 되는 패턴을 알아차리기 쉬워집니다.",
    "es": "Registrar cuándo, dónde y cómo te sentías al comer —más que las cantidades— puede ayudar a detectar patrones desencadenantes.",
    "fr": "Noter quand, où et comment vous vous sentiez en mangeant — plutôt que les quantités — peut aider à repérer les déclencheurs.",
    "zh": "记录进食的时间、场合和心情，而不是数量，有助于发现触发模式。",
    "zht": "記錄進食的時間、場合和心情，而不是數量，有助於發現觸發模式。",
    "pt": "Registrar quando, onde e como você se sentia ao comer — em vez das quantidades — pode ajudar a identificar padrões de gatilho.",
    "de": "Aufzuschreiben, wann, wo und mit welcher Stimmung Sie gegessen haben — statt Mengen — kann helfen, Auslösermuster zu erkennen.",
    "it": "Annotare quando, dove e come ti sentivi mangiando — piuttosto che le quantità — può aiutare a individuare gli schemi scatenanti."
   }
  },
  {
   "lvl": 1,
   "src": "NICE NG69: Eating disorders",
   "text": {
    "ja": "治療中は減量目的のダイエットをしないことが勧められます。とくに過食では、制限が次の過食の引き金になり得るためです。",
    "en": "During treatment, dieting to lose weight is advised against; with binge eating, restriction can trigger the next binge.",
    "ko": "치료 중에는 체중 감량 목적의 다이어트는 권하지 않습니다. 특히 폭식에서는 제한이 다음 폭식의 계기가 될 수 있습니다.",
    "es": "Durante el tratamiento se desaconseja hacer dieta para perder peso; en los atracones, la restricción puede desencadenar el siguiente atracón.",
    "fr": "Pendant le traitement, les régimes amaigrissants sont déconseillés ; dans l'hyperphagie, la restriction peut déclencher la crise suivante.",
    "zh": "治疗期间不建议以减重为目的节食；对于暴食，限制饮食可能引发下一次暴食。",
    "zht": "治療期間不建議以減重為目的節食；對於暴食，限制飲食可能引發下一次暴食。",
    "pt": "Durante o tratamento, desaconselha-se fazer dieta para perder peso; na compulsão alimentar, a restrição pode desencadear o próximo episódio.",
    "de": "Während der Behandlung wird von Diäten zum Abnehmen abgeraten; bei Binge Eating kann Einschränkung den nächsten Essanfall auslösen.",
    "it": "Durante il trattamento si sconsigliano diete dimagranti; nelle abbuffate, la restrizione può innescare l'abbuffata successiva."
   }
  }
 ],
 "ptsd": [
  {
   "lvl": 1,
   "src": "NICE NG116: Post-traumatic stress disorder",
   "text": {
    "ja": "症状が続く場合は、トラウマ焦点化認知行動療法やEMDRなど、ガイドラインで推奨される専門治療につながることが大切です。",
    "en": "If symptoms persist, connecting with guideline-recommended specialist treatment such as trauma-focused CBT or EMDR is important.",
    "ko": "증상이 계속되면 트라우마 초점 인지행동치료나 EMDR 같은 가이드라인 권장 전문 치료와 연결되는 것이 중요합니다.",
    "es": "Si los síntomas persisten, es importante acceder a tratamientos especializados recomendados por las guías, como la TCC centrada en el trauma o EMDR.",
    "fr": "Si les symptômes persistent, il est important d'accéder à un traitement spécialisé recommandé, comme la TCC centrée sur le traumatisme ou l'EMDR.",
    "zh": "如果症状持续，应寻求指南推荐的专业治疗，如创伤聚焦认知行为疗法或EMDR。",
    "zht": "如果症狀持續，應尋求指南推薦的專業治療，如創傷聚焦認知行為療法或EMDR。",
    "pt": "Se os sintomas persistirem, é importante buscar tratamento especializado recomendado por diretrizes, como TCC focada no trauma ou EMDR.",
    "de": "Bei anhaltenden Symptomen ist der Zugang zu leitliniengerechter Spezialbehandlung wie traumafokussierter KVT oder EMDR wichtig.",
    "it": "Se i sintomi persistono, è importante accedere a trattamenti specialistici raccomandati dalle linee guida, come la TCC focalizzata sul trauma o l'EMDR."
   }
  }
 ],
 "hiccups": [
  {
   "lvl": 3,
   "src": "Mayo Clinic: Hiccups — diagnosis and treatment",
   "text": {
    "ja": "氷水でうがいをする方法も挙げられますが、しゃっくりを確実に止める家庭療法は証明されていません。",
    "en": "Gargling with ice water is also mentioned, but no home remedy is proven to reliably stop hiccups.",
    "ko": "얼음물로 가글하는 방법도 거론되지만, 딸꾹질을 확실히 멈추는 가정요법은 입증되지 않았습니다.",
    "es": "También se mencionan las gárgaras con agua helada, pero ningún remedio casero ha demostrado detener el hipo de forma fiable.",
    "fr": "Les gargarismes à l'eau glacée sont aussi cités, mais aucun remède maison n'a prouvé qu'il arrête le hoquet de façon fiable.",
    "zh": "用冰水漱口也被提及，但没有家庭疗法被证明能可靠地止住打嗝。",
    "zht": "用冰水漱口也被提及，但沒有家庭療法被證明能可靠地止住打嗝。",
    "pt": "Gargarejar com água gelada também é citado, mas nenhum remédio caseiro provou parar o soluço de forma confiável.",
    "de": "Auch Gurgeln mit Eiswasser wird genannt, doch kein Hausmittel stoppt Schluckauf nachweislich zuverlässig.",
    "it": "Anche i gargarismi con acqua ghiacciata sono citati, ma nessun rimedio casalingo ha dimostrato di fermare il singhiozzo in modo affidabile."
   }
  }
 ],
 "foodpoisoning": [
  {
   "lvl": 1,
   "src": "CDC: Preventing Food Poisoning",
   "text": {
    "ja": "加熱の十分さは食品用温度計で中心温度を確認すると確実で、生の鶏肉は洗うと菌が飛び散るため洗わないことが勧められます。",
    "en": "Using a food thermometer to check the centre temperature makes cooking safety more reliable, and raw chicken should not be washed because it spreads germs.",
    "ko": "가열이 충분한지는 식품용 온도계로 중심 온도를 확인하면 확실하고, 생닭은 세균이 튀므로 씻지 않는 것이 권장됩니다.",
    "es": "Usar un termómetro de alimentos para comprobar la temperatura central hace más segura la cocción, y el pollo crudo no debe lavarse porque esparce gérmenes.",
    "fr": "Utiliser un thermomètre alimentaire pour vérifier la température à cœur rend la cuisson plus sûre, et le poulet cru ne doit pas être lavé car cela disperse les germes.",
    "zh": "用食品温度计确认中心温度能更可靠地保证加热充分，生鸡肉不应清洗，因为会使细菌飞溅扩散。",
    "zht": "用食品溫度計確認中心溫度能更可靠地保證加熱充分，生雞肉不應清洗，因為會使細菌飛濺擴散。",
    "pt": "Usar um termômetro de alimentos para verificar a temperatura central torna o cozimento mais seguro, e o frango cru não deve ser lavado, pois espalha germes.",
    "de": "Mit einem Lebensmittelthermometer die Kerntemperatur zu prüfen macht das Garen sicherer, und rohes Hähnchen sollte nicht gewaschen werden, da es Keime verspritzt.",
    "it": "Usare un termometro per alimenti per controllare la temperatura al centro rende la cottura più sicura, e il pollo crudo non va lavato perché diffonde germi."
   },
   "art": "food-thermometer"
  },
  {
   "lvl": 1,
   "src": "CDC: Preventing Food Poisoning",
   "text": {
    "ja": "調理済み食品は室温で2時間（暑い日は1時間）以上置かず、冷蔵庫は5℃以下を目安に保ちましょう。",
    "en": "Do not leave cooked food at room temperature for more than 2 hours (1 hour on hot days), and keep the fridge at or below 5°C (41°F).",
    "ko": "조리된 음식은 실온에 2시간(더운 날은 1시간) 이상 두지 말고, 냉장고는 5℃ 이하를 기준으로 유지하세요.",
    "es": "No dejes alimentos cocinados a temperatura ambiente más de 2 horas (1 hora en días calurosos) y mantén la nevera a 5 °C o menos.",
    "fr": "Ne laissez pas les aliments cuits à température ambiante plus de 2 heures (1 heure par temps chaud) et gardez le réfrigérateur à 5 °C ou moins.",
    "zh": "熟食在室温下放置不要超过2小时（炎热天气1小时），冰箱应保持在5°C或以下。",
    "zht": "熟食在室溫下放置不要超過2小時（炎熱天氣1小時），冰箱應保持在5°C或以下。",
    "pt": "Não deixe alimentos cozidos à temperatura ambiente por mais de 2 horas (1 hora em dias quentes) e mantenha a geladeira a 5 °C ou menos.",
    "de": "Lassen Sie gekochte Speisen nicht länger als 2 Stunden (an heißen Tagen 1 Stunde) bei Raumtemperatur stehen und halten Sie den Kühlschrank bei höchstens 5 °C.",
    "it": "Non lasciare cibi cotti a temperatura ambiente per più di 2 ore (1 ora nei giorni caldi) e mantieni il frigorifero a 5 °C o meno."
   }
  }
 ],
 "bruxism": [
  {
   "lvl": 1,
   "src": "Mayo Clinic: Bruxism — diagnosis and treatment",
   "text": {
    "ja": "歯科で合わせた就寝用マウスピース（スプリント）は、歯ぎしり自体を止めなくても歯の摩耗を防ぐ助けになります。",
    "en": "A dentist-fitted night splint or mouth guard can help protect teeth from wear, even though it may not stop the grinding itself.",
    "ko": "치과에서 맞춘 수면용 마우스피스(스플린트)는 이갈이 자체를 멈추지 않아도 치아 마모를 막는 데 도움이 됩니다.",
    "es": "Una férula nocturna ajustada por el dentista puede ayudar a proteger los dientes del desgaste, aunque quizá no detenga el rechinamiento en sí.",
    "fr": "Une gouttière de nuit ajustée par le dentiste peut aider à protéger les dents de l'usure, même si elle n'arrête pas forcément le grincement lui-même.",
    "zh": "由牙科定制的夜间牙垫可以帮助保护牙齿免于磨损，尽管它未必能阻止磨牙本身。",
    "zht": "由牙科定制的夜間牙墊可以幫助保護牙齒免於磨損，儘管它未必能阻止磨牙本身。",
    "pt": "Uma placa noturna ajustada pelo dentista pode ajudar a proteger os dentes do desgaste, embora possa não parar o ranger em si.",
    "de": "Eine zahnärztlich angepasste Nachtschiene kann helfen, die Zähne vor Abrieb zu schützen, auch wenn sie das Knirschen selbst vielleicht nicht stoppt.",
    "it": "Un bite notturno su misura dal dentista può aiutare a proteggere i denti dall'usura, anche se potrebbe non fermare il digrignamento in sé."
   },
   "art": "mouthguard"
  },
  {
   "lvl": 2,
   "src": "MedlinePlus: Bruxism",
   "text": {
    "ja": "顎が痛むときは、温めたタオルや冷却と、顎まわりのやさしいマッサージが楽になることがあります。",
    "en": "When the jaw aches, a warm compress or cooling, plus gentle massage of the jaw muscles, may bring relief.",
    "ko": "턱이 아플 때는 따뜻한 찜질이나 냉찜질과 턱 근육의 부드러운 마사지가 도움이 될 수 있습니다.",
    "es": "Cuando duele la mandíbula, una compresa tibia o fría y un masaje suave de los músculos mandibulares pueden aliviar.",
    "fr": "Quand la mâchoire fait mal, une compresse chaude ou froide et un massage doux des muscles de la mâchoire peuvent soulager.",
    "zh": "下颌疼痛时，热敷或冷敷加上轻柔按摩下颌肌肉，可能有助于缓解。",
    "zht": "下頜疼痛時，熱敷或冷敷加上輕柔按摩下頜肌肉，可能有助於緩解。",
    "pt": "Quando a mandíbula dói, uma compressa morna ou fria e uma massagem suave dos músculos da mandíbula podem aliviar.",
    "de": "Bei Kieferschmerzen können eine warme oder kühle Kompresse und eine sanfte Massage der Kiefermuskeln Linderung bringen.",
    "it": "Quando la mascella fa male, un impacco caldo o freddo e un massaggio delicato dei muscoli mascellari possono dare sollievo."
   },
   "art": "warm-cloth-face"
  }
 ],
 "tastesmell": [
  {
   "lvl": 1,
   "src": "NHS ENT: Loss of smell and smell training",
   "text": {
    "ja": "嗅覚トレーニングは具体的に、レモン・バラ・クローブ・ユーカリなど4種の香りを各10秒ほど、1日2回、12週間以上続ける方法が案内されています。",
    "en": "Smell training is specifically guided as sniffing four scents — such as lemon, rose, clove and eucalyptus — for about 10 seconds each, twice a day, for at least 12 weeks.",
    "ko": "후각 훈련은 구체적으로 레몬·장미·정향·유칼립투스 등 4가지 향을 각 10초 정도, 하루 2회, 12주 이상 계속하는 방법이 안내되고 있습니다.",
    "es": "El entrenamiento olfativo se guía concretamente oliendo cuatro aromas —limón, rosa, clavo y eucalipto— unos 10 segundos cada uno, dos veces al día, durante al menos 12 semanas.",
    "fr": "L'entraînement olfactif consiste concrètement à sentir quatre parfums — citron, rose, clou de girofle et eucalyptus — environ 10 secondes chacun, deux fois par jour, pendant au moins 12 semaines.",
    "zh": "嗅觉训练的具体做法是：每天两次、每次约10秒地闻柠檬、玫瑰、丁香和桉树等四种气味，持续至少12周。",
    "zht": "嗅覺訓練的具體做法是：每天兩次、每次約10秒地聞檸檬、玫瑰、丁香和桉樹等四種氣味，持續至少12週。",
    "pt": "O treino olfativo é orientado concretamente como cheirar quatro aromas — limão, rosa, cravo e eucalipto — por cerca de 10 segundos cada, duas vezes ao dia, por pelo menos 12 semanas.",
    "de": "Riechtraining wird konkret so angeleitet: vier Düfte — etwa Zitrone, Rose, Nelke und Eukalyptus — je etwa 10 Sekunden, zweimal täglich, mindestens 12 Wochen lang riechen.",
    "it": "L'allenamento olfattivo è indicato concretamente come annusare quattro profumi — limone, rosa, chiodi di garofano ed eucalipto — per circa 10 secondi ciascuno, due volte al giorno, per almeno 12 settimane."
   },
   "art": "smell-training"
  },
  {
   "lvl": 3,
   "src": "British Rhinological Society guidance on olfactory training",
   "text": {
    "ja": "亜鉛などのサプリメントで嗅覚が戻るという十分な証拠はなく、日常的な使用は勧められていません。",
    "en": "There is not enough evidence that supplements such as zinc restore smell, and routine use is not recommended.",
    "ko": "아연 같은 보충제가 후각을 되돌린다는 충분한 증거는 없으며 일상적인 사용은 권장되지 않습니다.",
    "es": "No hay evidencia suficiente de que suplementos como el zinc restauren el olfato, y no se recomienda su uso rutinario.",
    "fr": "Il n'existe pas de preuves suffisantes que des compléments comme le zinc restaurent l'odorat, et leur usage systématique n'est pas recommandé.",
    "zh": "没有足够证据表明锌等补充剂能恢复嗅觉，不建议常规使用。",
    "zht": "沒有足夠證據表明鋅等補充劑能恢復嗅覺，不建議常規使用。",
    "pt": "Não há evidência suficiente de que suplementos como o zinco restaurem o olfato, e seu uso rotineiro não é recomendado.",
    "de": "Es gibt keine ausreichenden Belege, dass Ergänzungsmittel wie Zink den Geruchssinn wiederherstellen; eine routinemäßige Einnahme wird nicht empfohlen.",
    "it": "Non ci sono prove sufficienti che integratori come lo zinco ripristinino l'olfatto, e l'uso di routine non è raccomandato."
   }
  }
 ],
 "longcovid": [
  {
   "lvl": 2,
   "src": "AAPM&R Long COVID guidance: autonomic dysfunction",
   "text": {
    "ja": "立ち上がるとめまいがする場合は、水分・塩分や着圧衣類が助けることがありますが、塩分を増やす前に医師へ確認してください。",
    "en": "If you get dizzy on standing, fluids, salt and compression garments may help, but check with a clinician before increasing salt.",
    "ko": "일어설 때 어지럽다면 수분·염분과 압박 의류가 도움이 될 수 있지만, 염분을 늘리기 전에 의사에게 확인하세요.",
    "es": "Si te mareas al ponerte de pie, los líquidos, la sal y las prendas de compresión pueden ayudar, pero consulta a un profesional antes de aumentar la sal.",
    "fr": "Si vous avez des vertiges en vous levant, les liquides, le sel et les vêtements de compression peuvent aider, mais demandez à un professionnel avant d'augmenter le sel.",
    "zh": "站立时头晕时，水分、盐分和压力衣物可能有帮助，但在增加盐分前请先咨询医生。",
    "zht": "站立時頭暈時，水分、鹽分和壓力衣物可能有幫助，但在增加鹽分前請先諮詢醫生。",
    "pt": "Se você sente tontura ao se levantar, líquidos, sal e roupas de compressão podem ajudar, mas consulte um profissional antes de aumentar o sal.",
    "de": "Wenn Ihnen beim Aufstehen schwindlig wird, können Flüssigkeit, Salz und Kompressionskleidung helfen; fragen Sie aber eine Fachperson, bevor Sie Salz erhöhen.",
    "it": "Se hai capogiri alzandoti, liquidi, sale e indumenti compressivi possono aiutare, ma consulta un professionista prima di aumentare il sale."
   }
  },
  {
   "lvl": 2,
   "src": "AAPM&R Long COVID guidance: autonomic dysfunction",
   "text": {
    "ja": "立位がつらい時期は、横になった姿勢や座位で行う運動（室内バイクなど）が取り入れやすいことがあります。",
    "en": "When standing is hard, exercise done lying down or seated, such as a recumbent bike, may be easier to tolerate.",
    "ko": "서 있기 힘들 때는 누운 자세나 앉아서 하는 운동(실내 바이크 등)이 받아들이기 쉬울 수 있습니다.",
    "es": "Cuando estar de pie cuesta, el ejercicio tumbado o sentado, como la bicicleta reclinada, puede tolerarse mejor.",
    "fr": "Quand la station debout est difficile, l'exercice allongé ou assis, comme le vélo semi-allongé, peut être mieux toléré.",
    "zh": "站立困难时，躺着或坐着进行的运动（如卧式自行车）可能更容易耐受。",
    "zht": "站立困難時，躺著或坐著進行的運動（如臥式自行車）可能更容易耐受。",
    "pt": "Quando ficar de pé é difícil, exercícios deitado ou sentado, como bicicleta reclinada, podem ser mais bem tolerados.",
    "de": "Wenn Stehen schwerfällt, kann Bewegung im Liegen oder Sitzen, etwa ein Liegerad, besser verträglich sein.",
    "it": "Quando stare in piedi è difficile, l'esercizio da sdraiati o seduti, come la cyclette reclinata, può essere meglio tollerato."
   }
  }
 ],
 "enuresis": [
  {
   "lvl": 1,
   "src": "NICE CG111: Bedwetting in under 19s",
   "text": {
    "ja": "夜尿アラーム（濡れると音で知らせる装置）は、意欲のある家庭では長期的な改善に向けた第一選択の一つです。",
    "en": "A bedwetting alarm, which sounds when wetting starts, is one first-line option for longer-term improvement in motivated families.",
    "ko": "야뇨 알람(젖기 시작하면 소리로 알리는 장치)은 의욕 있는 가정에서 장기적 개선을 위한 1차 선택지 중 하나입니다.",
    "es": "Una alarma de enuresis, que suena cuando empieza la micción, es una opción de primera línea para una mejora a largo plazo en familias motivadas.",
    "fr": "Une alarme d'énurésie, qui sonne dès le début de la miction, est une option de première ligne pour un progrès durable chez les familles motivées.",
    "zh": "夜尿报警器在开始尿床时发声，对于有意愿的家庭，是促进长期改善的一线选择之一。",
    "zht": "夜尿警報器在開始尿床時發聲，對於有意願的家庭，是促進長期改善的一線選擇之一。",
    "pt": "Um alarme de enurese, que toca quando a micção começa, é uma opção de primeira linha para melhora a longo prazo em famílias motivadas.",
    "de": "Ein Bettnässer-Alarm, der beim Einnässen ertönt, ist für motivierte Familien eine Erstlinien-Option für längerfristige Besserung.",
    "it": "Un allarme per enuresi, che suona quando inizia la minzione, è un'opzione di prima linea per un miglioramento a lungo termine nelle famiglie motivate."
   }
  }
 ],
 "stutter": [
  {
   "lvl": 1,
   "src": "ASHA: Stuttering (fluency disorders)",
   "text": {
    "ja": "就学前の子には、言語聴覚士の指導のもと保護者が行うリッカム・プログラムのような、根拠のある早期介入があります。",
    "en": "For preschool children, evidence-based early intervention such as the Lidcombe Program, delivered by parents under a speech-language pathologist's guidance, is available.",
    "ko": "미취학 아동에게는 언어치료사의 지도 아래 보호자가 실시하는 리드컴 프로그램 같은 근거 있는 조기 중재가 있습니다.",
    "es": "Para preescolares existe intervención temprana con evidencia, como el Programa Lidcombe, aplicado por los padres bajo la guía de un logopeda.",
    "fr": "Pour les enfants d'âge préscolaire, il existe une intervention précoce fondée sur les preuves, comme le programme Lidcombe, mené par les parents sous la guidance d'un orthophoniste.",
    "zh": "对于学龄前儿童，有循证的早期干预，如由家长在言语治疗师指导下实施的Lidcombe计划。",
    "zht": "對於學齡前兒童，有循證的早期干預，如由家長在言語治療師指導下實施的Lidcombe計劃。",
    "pt": "Para pré-escolares, há intervenção precoce com evidências, como o Programa Lidcombe, aplicado pelos pais sob orientação de um fonoaudiólogo.",
    "de": "Für Vorschulkinder gibt es evidenzbasierte Frühintervention wie das Lidcombe-Programm, das Eltern unter Anleitung einer Logopädin oder eines Logopäden durchführen.",
    "it": "Per i bambini in età prescolare esiste un intervento precoce basato sulle prove, come il Programma Lidcombe, svolto dai genitori sotto la guida di un logopedista."
   }
  },
  {
   "lvl": 2,
   "src": "Stuttering Foundation / ASHA family resources",
   "text": {
    "ja": "同じ経験を持つ人や家族の支援グループにつながると、孤立感が和らぐことがあります。",
    "en": "Connecting with a support group of people who stutter and their families may ease feelings of isolation.",
    "ko": "같은 경험을 가진 사람이나 가족의 지원 그룹과 연결되면 고립감이 완화될 수 있습니다.",
    "es": "Conectar con un grupo de apoyo de personas que tartamudean y sus familias puede aliviar la sensación de aislamiento.",
    "fr": "Se relier à un groupe de soutien de personnes qui bégaient et de leurs familles peut apaiser le sentiment d'isolement.",
    "zh": "与口吃者及其家庭的支持团体建立联系，可能有助于缓解孤立感。",
    "zht": "與口吃者及其家庭的支持團體建立聯繫，可能有助於緩解孤立感。",
    "pt": "Conectar-se a um grupo de apoio de pessoas que gaguejam e suas famílias pode aliviar a sensação de isolamento.",
    "de": "Der Kontakt zu einer Selbsthilfegruppe von Menschen, die stottern, und ihren Familien kann das Gefühl der Isolation lindern.",
    "it": "Collegarsi a un gruppo di sostegno di persone che balbettano e delle loro famiglie può alleviare il senso di isolamento."
   }
  }
 ],
 "presbyopia": [
  {
   "lvl": 3,
   "src": "American Academy of Ophthalmology: eye exercises evidence review",
   "text": {
    "ja": "目の体操で老眼が治る・遅らせられるという証拠はありません。眼鏡などの矯正が基本です。",
    "en": "There is no evidence that eye exercises cure or slow presbyopia; corrective lenses remain the basic approach.",
    "ko": "눈 운동으로 노안이 낫거나 늦춰진다는 증거는 없습니다. 안경 등 교정이 기본입니다.",
    "es": "No hay evidencia de que los ejercicios oculares curen o retrasen la presbicia; las lentes correctoras siguen siendo el enfoque básico.",
    "fr": "Il n'existe aucune preuve que les exercices oculaires guérissent ou ralentissent la presbytie ; les verres correcteurs restent l'approche de base.",
    "zh": "没有证据表明眼部锻炼能治愈或延缓老花眼；矫正镜片仍是基本方法。",
    "zht": "沒有證據表明眼部鍛鍊能治癒或延緩老花眼；矯正鏡片仍是基本方法。",
    "pt": "Não há evidência de que exercícios oculares curem ou retardem a presbiopia; as lentes corretivas continuam sendo a abordagem básica.",
    "de": "Es gibt keine Belege, dass Augenübungen Alterssichtigkeit heilen oder verlangsamen; Korrekturlinsen bleiben der grundlegende Ansatz.",
    "it": "Non ci sono prove che gli esercizi oculari curino o rallentino la presbiopia; le lenti correttive restano l'approccio di base."
   }
  },
  {
   "lvl": 2,
   "src": "AAO / optometry guidance on reading comfort",
   "text": {
    "ja": "読む場所の照明を明るくし、文字サイズを大きくすると、近くの文字が見やすくなることがあります。",
    "en": "Brighter lighting where you read and larger text size may make near print easier to see.",
    "ko": "읽는 곳의 조명을 밝게 하고 글자 크기를 키우면 가까운 글자가 보기 쉬워질 수 있습니다.",
    "es": "Una iluminación más brillante donde lees y un tamaño de letra mayor pueden facilitar la lectura de cerca.",
    "fr": "Un éclairage plus vif là où vous lisez et des caractères plus grands peuvent faciliter la lecture de près.",
    "zh": "让阅读处光线更亮、字体更大，可能更容易看清近处文字。",
    "zht": "讓閱讀處光線更亮、字體更大，可能更容易看清近處文字。",
    "pt": "Iluminação mais forte onde você lê e letras maiores podem facilitar a leitura de perto.",
    "de": "Hellere Beleuchtung am Leseplatz und größere Schrift können Nahschrift leichter lesbar machen.",
    "it": "Un'illuminazione più forte dove leggi e caratteri più grandi possono rendere più facile leggere da vicino."
   }
  }
 ],
 "hearingloss": [
  {
   "lvl": 1,
   "src": "NHS Audiology: auditory rehabilitation",
   "text": {
    "ja": "テレビの字幕や、補聴援助システム（ループやTV用送信機）を使うと、会話や番組が聞き取りやすくなります。",
    "en": "Using TV subtitles and assistive listening systems, such as a hearing loop or TV streamer, can make speech and programmes easier to follow.",
    "ko": "TV 자막이나 보청 보조 시스템(히어링 루프나 TV 송신기)을 사용하면 말과 프로그램을 알아듣기 쉬워집니다.",
    "es": "Usar subtítulos en la TV y sistemas de ayuda auditiva, como un bucle magnético o un transmisor de TV, puede facilitar seguir la conversación y los programas.",
    "fr": "Utiliser les sous-titres TV et les systèmes d'aide à l'écoute, comme une boucle magnétique ou un émetteur TV, peut faciliter le suivi de la parole et des émissions.",
    "zh": "使用电视字幕和辅助听力系统，如感应环路或电视发射器，可以更容易听清对话和节目。",
    "zht": "使用電視字幕和輔助聽力系統，如感應環路或電視發射器，可以更容易聽清對話和節目。",
    "pt": "Usar legendas na TV e sistemas de ajuda auditiva, como aro magnético ou transmissor de TV, pode facilitar acompanhar falas e programas.",
    "de": "TV-Untertitel und Hörhilfesysteme wie eine Induktionsschleife oder ein TV-Streamer können Sprache und Sendungen leichter verständlich machen.",
    "it": "Usare i sottotitoli TV e sistemi di ascolto assistito, come un anello magnetico o un trasmettitore TV, può rendere più facile seguire discorsi e programmi."
   }
  },
  {
   "lvl": 2,
   "src": "NHS Audiology: hearing aid acclimatisation",
   "text": {
    "ja": "補聴器は毎日続けて使うことで音に慣れていき、慣れるまで数か月かかることがあります。",
    "en": "Wearing hearing aids consistently every day helps you get used to the sound, and acclimatising can take a few months.",
    "ko": "보청기를 매일 꾸준히 사용하면 소리에 익숙해지며, 적응까지 몇 달이 걸릴 수 있습니다.",
    "es": "Usar los audífonos a diario de forma constante ayuda a acostumbrarse al sonido, y la adaptación puede llevar unos meses.",
    "fr": "Porter ses aides auditives chaque jour de façon régulière aide à s'habituer au son, et l'adaptation peut prendre quelques mois.",
    "zh": "每天坚持佩戴助听器有助于适应声音，适应过程可能需要几个月。",
    "zht": "每天堅持佩戴助聽器有助於適應聲音，適應過程可能需要幾個月。",
    "pt": "Usar aparelhos auditivos todos os dias de forma consistente ajuda a se acostumar ao som, e a adaptação pode levar alguns meses.",
    "de": "Hörgeräte täglich konsequent zu tragen hilft, sich an den Klang zu gewöhnen; die Eingewöhnung kann einige Monate dauern.",
    "it": "Indossare gli apparecchi acustici ogni giorno con costanza aiuta ad abituarsi al suono, e l'adattamento può richiedere alcuni mesi."
   }
  }
 ],
 "dehydration": [
  {
   "lvl": 1,
   "src": "NHS: Dehydration",
   "text": {
    "ja": "尿の色が薄い黄色を保てる量を目安に飲むと、水分が足りているかの簡単な確認になります。",
    "en": "Using pale-yellow urine as a guide for drinking enough is a simple check that you are getting enough fluid.",
    "ko": "소변 색이 옅은 노란색을 유지할 수 있는 양을 기준으로 마시면 수분이 충분한지 간단히 확인할 수 있습니다.",
    "es": "Usar la orina de color amarillo pálido como guía de que bebes lo suficiente es una comprobación sencilla de hidratación.",
    "fr": "Utiliser une urine jaune pâle comme repère que vous buvez assez est un contrôle simple de l'hydratation.",
    "zh": "以尿液保持淡黄色作为饮水充足的参考，是检查水分是否足够的简单方法。",
    "zht": "以尿液保持淡黃色作為飲水充足的參考，是檢查水分是否足夠的簡單方法。",
    "pt": "Usar a urina amarelo-pálida como guia de que você bebe o suficiente é uma verificação simples de hidratação.",
    "de": "Blassgelber Urin als Anhaltspunkt dafür, genug zu trinken, ist eine einfache Kontrolle der Flüssigkeitsversorgung.",
    "it": "Usare l'urina giallo pallido come guida per bere a sufficienza è un semplice controllo dell'idratazione."
   }
  },
  {
   "lvl": 2,
   "src": "NHS: Dehydration",
   "text": {
    "ja": "脱水の回復中は、アルコールやカフェインの多い飲み物を避けたほうがよいとされます。",
    "en": "While recovering from dehydration, it is advisable to avoid alcohol and drinks high in caffeine.",
    "ko": "탈수 회복 중에는 알코올이나 카페인이 많은 음료를 피하는 것이 좋다고 합니다.",
    "es": "Durante la recuperación de la deshidratación se aconseja evitar el alcohol y las bebidas con mucha cafeína.",
    "fr": "Pendant la récupération d'une déshydratation, il est conseillé d'éviter l'alcool et les boissons riches en caféine.",
    "zh": "脱水恢复期间，建议避免酒精和咖啡因含量高的饮料。",
    "zht": "脫水恢復期間，建議避免酒精和咖啡因含量高的飲料。",
    "pt": "Durante a recuperação da desidratação, aconselha-se evitar álcool e bebidas com muita cafeína.",
    "de": "Während der Erholung von einer Dehydrierung wird geraten, Alkohol und stark koffeinhaltige Getränke zu meiden.",
    "it": "Durante il recupero dalla disidratazione si consiglia di evitare alcol e bevande ricche di caffeina."
   }
  }
 ],
 "nightsweats": [
  {
   "lvl": 2,
   "src": "Mayo Clinic / North American Menopause Society: hot flashes",
   "text": {
    "ja": "更年期のほてりに伴う寝汗では、ゆっくりした呼吸法や認知行動療法が、つらさの軽減に役立つことがあります。",
    "en": "For menopausal night sweats, slow paced breathing and cognitive behavioural therapy may help reduce how much they bother you.",
    "ko": "폐경 후 안면홍조에 동반되는 야간 발한에서는 천천히 호흡하는 법이나 인지행동치료가 괴로움을 줄이는 데 도움이 될 수 있습니다.",
    "es": "Para los sudores nocturnos menopáusicos, la respiración lenta y la terapia cognitivo-conductual pueden ayudar a reducir cuánto molestan.",
    "fr": "Pour les sueurs nocturnes de la ménopause, la respiration lente et la thérapie cognitivo-comportementale peuvent aider à réduire la gêne ressentie.",
    "zh": "对于更年期潮热引起的夜间出汗，缓慢呼吸和认知行为疗法可能有助于减轻困扰。",
    "zht": "對於更年期潮熱引起的夜間出汗，緩慢呼吸和認知行為療法可能有助於減輕困擾。",
    "pt": "Para suores noturnos da menopausa, a respiração lenta e a terapia cognitivo-comportamental podem ajudar a reduzir o incômodo.",
    "de": "Bei menopausalen Nachtschweiß können langsames Atmen und kognitive Verhaltenstherapie helfen, die Belastung zu verringern.",
    "it": "Per le sudorazioni notturne in menopausa, la respirazione lenta e la terapia cognitivo-comportamentale possono aiutare a ridurre il fastidio."
   },
   "art": "slow-breathing"
  },
  {
   "lvl": 3,
   "src": "Mayo Clinic: Hot flashes — supplements evidence",
   "text": {
    "ja": "ブラックコホシュなどのサプリメントで寝汗が改善する証拠は一定しておらず、自己判断での使用には注意が必要です。",
    "en": "Evidence that supplements such as black cohosh improve night sweats is inconsistent, so caution is needed before self-prescribing them.",
    "ko": "블랙코호시 같은 보충제가 야간 발한을 개선한다는 증거는 일정하지 않아 임의로 사용하는 데 주의가 필요합니다.",
    "es": "La evidencia de que suplementos como la cimicífuga mejoren los sudores nocturnos es inconsistente, por lo que se necesita cautela antes de automedicarlos.",
    "fr": "Les preuves que des compléments comme l'actée à grappes améliorent les sueurs nocturnes sont inconstantes; la prudence s'impose avant toute automédication.",
    "zh": "黑升麻等补充剂改善夜间出汗的证据并不一致，自行使用需谨慎。",
    "zht": "黑升麻等補充劑改善夜間出汗的證據並不一致，自行使用需謹慎。",
    "pt": "As evidências de que suplementos como cimicifuga melhorem os suores noturnos são inconsistentes, por isso é preciso cautela antes de usá-los por conta própria.",
    "de": "Die Belege, dass Ergänzungsmittel wie Traubensilberkerze Nachtschweiß bessern, sind uneinheitlich; bei Selbstanwendung ist Vorsicht geboten.",
    "it": "Le prove che integratori come la cimicifuga migliorino le sudorazioni notturne sono incoerenti, quindi serve cautela prima di assumerli di propria iniziativa."
   }
  }
 ],
 "grayhair": [
  {
   "lvl": 3,
   "src": "Premature Graying of Hair: Review with Updates (Int J Trichology, 2018)",
   "text": {
    "ja": "白髪を元の色に戻すと証明されたサプリメントやシャンプーはなく、宣伝文句には注意が必要です。",
    "en": "No supplement or shampoo has been proven to restore grey hair to its original colour, so be cautious of marketing claims.",
    "ko": "백발을 원래 색으로 되돌린다고 입증된 보충제나 샴푸는 없으므로 광고 문구에 주의가 필요합니다.",
    "es": "Ningún suplemento ni champú ha demostrado devolver el color original al cabello canoso, así que ten cautela con la publicidad.",
    "fr": "Aucun complément ni shampooing n'a prouvé qu'il redonne leur couleur d'origine aux cheveux gris; méfiez-vous des promesses marketing.",
    "zh": "没有任何补充剂或洗发水被证明能让白发恢复原色，应警惕营销宣传。",
    "zht": "沒有任何補充劑或洗髮水被證明能讓白髮恢復原色，應警惕營銷宣傳。",
    "pt": "Nenhum suplemento ou xampu provou devolver a cor original aos cabelos grisalhos, por isso tenha cautela com promessas de marketing.",
    "de": "Kein Ergänzungsmittel oder Shampoo hat nachweislich grauem Haar seine ursprüngliche Farbe zurückgegeben; seien Sie bei Werbeversprechen vorsichtig.",
    "it": "Nessun integratore o shampoo ha dimostrato di restituire ai capelli grigi il colore originale; attenzione alle promesse di marketing."
   }
  },
  {
   "lvl": 2,
   "src": "Premature Graying of Hair: Review with Updates (Int J Trichology, 2018)",
   "text": {
    "ja": "喫煙は若いうちからの白髪と関連が報告されており、禁煙は数少ない変えられる要因の一つです。",
    "en": "Smoking has been reported to be associated with earlier greying, and quitting is one of the few changeable factors.",
    "ko": "흡연은 젊은 나이부터의 백발과 관련이 보고되었으며, 금연은 바꿀 수 있는 몇 안 되는 요인 중 하나입니다.",
    "es": "El tabaquismo se ha asociado con encanecimiento más temprano, y dejar de fumar es uno de los pocos factores modificables.",
    "fr": "Le tabagisme a été associé à un grisonnement plus précoce, et arrêter de fumer est l'un des rares facteurs modifiables.",
    "zh": "吸烟被报道与更早出现白发相关，戒烟是少数可改变的因素之一。",
    "zht": "吸煙被報道與更早出現白髮相關，戒煙是少數可改變的因素之一。",
    "pt": "O tabagismo foi associado ao embranquecimento mais precoce, e parar de fumar é um dos poucos fatores modificáveis.",
    "de": "Rauchen wurde mit früherem Ergrauen in Verbindung gebracht, und ein Rauchstopp ist einer der wenigen veränderbaren Faktoren.",
    "it": "Il fumo è stato associato a un ingrigimento più precoce, e smettere è uno dei pochi fattori modificabili."
   }
  }
 ],
 "mouthulcer": [
  {
   "lvl": 2,
   "src": "NHS — Mouth ulcers",
   "text": {
    "ja": "塩水うがい（温水に塩を溶かして口をすすぎ、飲み込まずに吐き出す）は試せますが、治りを早める強い証拠はなく、痛みを和らげる補助程度に考えてください。",
    "en": "You can try a salt-water rinse (salt dissolved in warm water, rinsed and spat out, not swallowed), but strong evidence that it speeds healing is lacking, so treat it only as a soothing extra.",
    "ko": "소금물 가글(따뜻한 물에 소금을 녹여 헹구고 삼키지 말고 뱉기)을 시도할 수 있지만, 치유를 빠르게 한다는 강한 근거는 없어 통증 완화를 돕는 보조 정도로 생각하세요.",
    "es": "Puede probar un enjuague con agua salada (sal disuelta en agua tibia, enjuagar y escupir, sin tragar), pero no hay evidencia sólida de que acelere la curación, así que tómelo solo como un alivio complementario.",
    "fr": "Vous pouvez essayer un rinçage à l'eau salée (sel dissous dans de l'eau tiède, à rincer et recracher sans avaler), mais les preuves solides d'une guérison plus rapide manquent : considérez-le seulement comme un apaisement d'appoint.",
    "zh": "可以尝试盐水漱口（将盐溶于温水，漱口后吐出、不要吞咽），但缺乏能加速愈合的有力证据，只能当作缓解不适的辅助方法。",
    "zht": "可以嘗試鹽水漱口（將鹽溶於溫水，漱口後吐出、不要吞嚥），但缺乏能加速癒合的有力證據，只能當作緩解不適的輔助方法。",
    "pt": "Pode tentar um bochecho com água salgada (sal dissolvido em água morna, bochechar e cuspir, sem engolir), mas não há evidência forte de que acelere a cura, por isso encare-o apenas como um alívio complementar.",
    "de": "Sie können eine Salzwasserspülung versuchen (Salz in warmem Wasser auflösen, spülen und ausspucken, nicht schlucken), doch starke Belege für eine schnellere Heilung fehlen – sehen Sie sie nur als lindernde Ergänzung.",
    "it": "Puoi provare uno sciacquo con acqua salata (sale sciolto in acqua tiepida, sciacquare e sputare senza ingoiare), ma mancano prove solide che acceleri la guarigione: consideralo solo un sollievo complementare."
   },
   "art": "salt-rinse"
  },
  {
   "lvl": 1,
   "src": "NHS — Mouth ulcers",
   "text": {
    "ja": "治るまでは辛い・塩辛い・酸っぱい・熱い・硬い食べ物を避け、柔らかい食べ物や冷たい飲み物（ストローを使うと楽です）を選ぶと刺激と痛みを減らせます。",
    "en": "Until it heals, avoid spicy, salty, acidic, hot and crunchy foods, and choose softer foods and cool drinks (a straw can help) to reduce irritation and pain.",
    "ko": "나을 때까지 맵고 짜고 시고 뜨겁고 딱딱한 음식을 피하고, 부드러운 음식과 차가운 음료(빨대를 쓰면 편합니다)를 선택하면 자극과 통증을 줄일 수 있습니다.",
    "es": "Hasta que se cure, evite alimentos picantes, salados, ácidos, calientes y crujientes, y elija alimentos blandos y bebidas frías (una pajita puede ayudar) para reducir la irritación y el dolor.",
    "fr": "Jusqu'à la guérison, évitez les aliments épicés, salés, acides, chauds et croquants, et choisissez des aliments mous et des boissons fraîches (une paille peut aider) pour réduire l'irritation et la douleur.",
    "zh": "愈合前避免辛辣、咸、酸、烫和硬脆的食物，选择较软的食物和凉饮（用吸管更方便），可减少刺激和疼痛。",
    "zht": "癒合前避免辛辣、鹹、酸、燙和硬脆的食物，選擇較軟的食物和涼飲（用吸管更方便），可減少刺激和疼痛。",
    "pt": "Até cicatrizar, evite alimentos picantes, salgados, ácidos, quentes e crocantes e escolha alimentos macios e bebidas frias (um canudo pode ajudar) para reduzir a irritação e a dor.",
    "de": "Vermeiden Sie bis zur Heilung scharfe, salzige, saure, heiße und knusprige Speisen und wählen Sie weiche Speisen und kühle Getränke (ein Strohhalm kann helfen), um Reizung und Schmerz zu verringern.",
    "it": "Fino alla guarigione evita cibi piccanti, salati, acidi, caldi e croccanti e scegli cibi morbidi e bevande fresche (una cannuccia può aiutare) per ridurre irritazione e dolore."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Mouth ulcers",
   "text": {
    "ja": "柔らかい毛の歯ブラシで優しく磨くと、潰瘍への刺激を減らしながら口の中を清潔に保てます。",
    "en": "Brushing gently with a soft-bristled toothbrush helps keep your mouth clean while reducing irritation of the ulcer.",
    "ko": "부드러운 칫솔로 살살 닦으면 궤양 자극을 줄이면서 입안을 깨끗하게 유지할 수 있습니다.",
    "es": "Cepillarse suavemente con un cepillo de cerdas suaves ayuda a mantener la boca limpia reduciendo la irritación de la úlcera.",
    "fr": "Se brosser doucement avec une brosse à dents à poils souples aide à garder la bouche propre tout en réduisant l'irritation de l'ulcère.",
    "zh": "用软毛牙刷轻轻刷牙，可在减少对溃疡刺激的同时保持口腔清洁。",
    "zht": "用軟毛牙刷輕輕刷牙，可在減少對潰瘍刺激的同時保持口腔清潔。",
    "pt": "Escovar suavemente com uma escova de cerdas macias ajuda a manter a boca limpa reduzindo a irritação da úlcera.",
    "de": "Sanftes Putzen mit einer Zahnbürste mit weichen Borsten hält den Mund sauber und reizt das Geschwür weniger.",
    "it": "Spazzolare delicatamente con uno spazzolino a setole morbide aiuta a mantenere la bocca pulita riducendo l'irritazione dell'ulcera."
   },
   "art": "toothbrush"
  },
  {
   "lvl": 2,
   "src": "SLS systematic review 2019; NHS — Mouth ulcers",
   "text": {
    "ja": "口内炎を繰り返す人は、ラウリル硫酸ナトリウム（SLS）を含まない歯磨き粉に変えると回数が減る可能性が小規模な研究で示されていますが、証拠はまだ限定的です。",
    "en": "For people with recurrent mouth ulcers, small studies suggest switching to a toothpaste without sodium lauryl sulfate (SLS) may reduce episodes, but the evidence is still limited.",
    "ko": "입안이 자주 허는 사람은 라우릴황산나트륨(SLS)이 없는 치약으로 바꾸면 횟수가 줄 수 있다는 소규모 연구가 있지만, 근거는 아직 제한적입니다.",
    "es": "Para quienes tienen úlceras bucales recurrentes, estudios pequeños sugieren que cambiar a una pasta sin lauril sulfato de sodio (SLS) puede reducir los episodios, pero la evidencia aún es limitada.",
    "fr": "Chez les personnes ayant des aphtes récurrents, de petites études suggèrent qu'un dentifrice sans laurylsulfate de sodium (SLS) peut réduire les épisodes, mais les preuves restent limitées.",
    "zh": "对于反复出现口腔溃疡的人，小型研究提示改用不含月桂基硫酸钠（SLS）的牙膏可能减少发作，但证据仍有限。",
    "zht": "對於反覆出現口腔潰瘍的人，小型研究提示改用不含月桂基硫酸鈉（SLS）的牙膏可能減少發作，但證據仍有限。",
    "pt": "Para quem tem úlceras bucais recorrentes, estudos pequenos sugerem que trocar para uma pasta sem lauril sulfato de sódio (SLS) pode reduzir os episódios, mas a evidência ainda é limitada.",
    "de": "Bei wiederkehrenden Mundgeschwüren deuten kleine Studien darauf hin, dass eine Zahnpasta ohne Natriumlaurylsulfat (SLS) die Episoden verringern kann, doch die Evidenz ist noch begrenzt.",
    "it": "Per chi ha ulcere orali ricorrenti, piccoli studi suggeriscono che un dentifricio senza sodio lauril solfato (SLS) può ridurre gli episodi, ma le prove sono ancora limitate."
   }
  }
 ],
 "dizziness": [
  {
   "lvl": 1,
   "src": "AAO-HNS BPPV guideline",
   "text": {
    "ja": "頭を動かすと短く回るめまいが起きる良性発作性頭位めまい症（BPPV）と診断された場合に限り、エプリー法（Epley法）という頭位変換手技が推奨されます。他の原因のめまいには当てはまらず、初めてならまず原因の確認を受けてください。",
    "en": "Only if you have been diagnosed with benign paroxysmal positional vertigo (BPPV) — brief spinning triggered by head movement — the Epley canalith repositioning manoeuvre is recommended; it does not apply to other causes of dizziness, so get the cause checked first if this is new.",
    "ko": "머리를 움직이면 짧게 빙빙 도는 양성 돌발성 체위 현기증(BPPV)으로 진단된 경우에만 에플리법(Epley법)이라는 머리 위치 변환 수기가 권장됩니다. 다른 원인의 어지럼에는 해당되지 않으므로 처음이라면 먼저 원인 확인을 받으세요.",
    "es": "Solo si le han diagnosticado vértigo posicional paroxístico benigno (VPPB) —giros breves al mover la cabeza— se recomienda la maniobra de Epley; no sirve para otras causas de mareo, así que si es nuevo, haga revisar primero la causa.",
    "fr": "Uniquement si un vertige positionnel paroxystique bénin (VPPB) — rotations brèves déclenchées par les mouvements de tête — a été diagnostiqué, la manœuvre d'Epley est recommandée ; elle ne s'applique pas aux autres causes de vertiges, faites donc d'abord vérifier la cause si c'est nouveau.",
    "zh": "仅当确诊为良性阵发性位置性眩晕（BPPV，即头部移动引发的短暂旋转感）时，才推荐 Epley 复位手法；它不适用于其他原因的头晕，若是首次出现请先确认病因。",
    "zht": "僅當確診為良性陣發性姿勢性眩暈（BPPV，即頭部移動引發的短暫旋轉感）時，才推薦 Epley 復位手法；它不適用於其他原因的頭暈，若是首次出現請先確認病因。",
    "pt": "Somente se você foi diagnosticado com vertigem posicional paroxística benigna (VPPB) — giros breves ao mover a cabeça — a manobra de Epley é recomendada; ela não serve para outras causas de tontura, por isso verifique a causa primeiro se for algo novo.",
    "de": "Nur wenn eine gutartige Lagerungsschwindel-Erkrankung (BPPV) – kurzes Drehgefühl bei Kopfbewegungen – diagnostiziert wurde, wird das Epley-Manöver empfohlen; bei anderen Ursachen von Schwindel gilt es nicht, lassen Sie die Ursache daher bei neuem Auftreten zuerst abklären.",
    "it": "Solo se ti è stata diagnosticata la vertigine posizionale parossistica benigna (VPPB) — brevi rotazioni scatenate dai movimenti della testa — è raccomandata la manovra di Epley; non vale per altre cause di capogiro, quindi se è la prima volta fai prima verificare la causa."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Dizziness",
   "text": {
    "ja": "めまいを感じたらすぐに座るか横になり、治まってからゆっくり起き上がり、急に屈んだり急に立ち上がったりしないようにすると転倒を防ぎやすくなります。",
    "en": "When dizziness starts, sit or lie down straight away, get up slowly once it passes, and avoid suddenly bending down or standing up, to reduce the risk of falling.",
    "ko": "어지럼이 시작되면 바로 앉거나 누워, 가라앉은 뒤 천천히 일어나고, 갑자기 숙이거나 일어나지 않으면 넘어질 위험을 줄일 수 있습니다.",
    "es": "Cuando empiece el mareo, siéntese o acuéstese enseguida, levántese despacio cuando pase y evite agacharse o ponerse de pie de repente, para reducir el riesgo de caídas.",
    "fr": "Dès que le vertige commence, asseyez-vous ou allongez-vous tout de suite, relevez-vous lentement une fois passé et évitez de vous pencher ou de vous lever brusquement, pour réduire le risque de chute.",
    "zh": "头晕发作时立即坐下或躺下，缓解后慢慢起身，并避免突然弯腰或突然站起，以降低跌倒风险。",
    "zht": "頭暈發作時立即坐下或躺下，緩解後慢慢起身，並避免突然彎腰或突然站起，以降低跌倒風險。",
    "pt": "Quando a tontura começar, sente-se ou deite-se de imediato, levante-se devagar quando passar e evite curvar-se ou levantar-se de repente, para reduzir o risco de queda.",
    "de": "Setzen oder legen Sie sich bei einsetzendem Schwindel sofort hin, stehen Sie nach dem Abklingen langsam auf und vermeiden Sie plötzliches Bücken oder Aufstehen, um das Sturzrisiko zu senken.",
    "it": "Quando inizia il capogiro, siediti o sdraiati subito, alzati lentamente quando passa ed evita di piegarti o alzarti all'improvviso, per ridurre il rischio di cadute."
   },
   "art": "sit-lie-safe"
  },
  {
   "lvl": 1,
   "src": "NHS — Dizziness",
   "text": {
    "ja": "水分（特に水）を十分に取り、コーヒー・アルコール・喫煙はめまいを悪化させることがあるので控え、十分に休むことが勧められます。",
    "en": "Drink plenty of fluids, especially water, rest well, and avoid coffee, alcohol and smoking, which can make dizziness worse.",
    "ko": "수분(특히 물)을 충분히 마시고 충분히 쉬며, 어지럼을 악화시킬 수 있는 커피·술·흡연은 피하는 것이 권장됩니다.",
    "es": "Beba muchos líquidos, sobre todo agua, descanse bien y evite el café, el alcohol y el tabaco, que pueden empeorar el mareo.",
    "fr": "Buvez beaucoup de liquides, surtout de l'eau, reposez-vous bien et évitez le café, l'alcool et le tabac, qui peuvent aggraver les vertiges.",
    "zh": "多喝水等液体、充分休息，并避免可能加重头晕的咖啡、酒精和吸烟。",
    "zht": "多喝水等液體、充分休息，並避免可能加重頭暈的咖啡、酒精和吸煙。",
    "pt": "Beba muitos líquidos, sobretudo água, descanse bem e evite café, álcool e cigarro, que podem piorar a tontura.",
    "de": "Trinken Sie reichlich Flüssigkeit, vor allem Wasser, ruhen Sie sich gut aus und meiden Sie Kaffee, Alkohol und Rauchen, da diese Schwindel verschlimmern können.",
    "it": "Bevi molti liquidi, soprattutto acqua, riposa bene ed evita caffè, alcol e fumo, che possono peggiorare il capogiro."
   }
  },
  {
   "lvl": 1,
   "src": "Cochrane — Vestibular rehabilitation",
   "text": {
    "ja": "内耳の障害によるめまいが続く場合、医療者に処方・指導された前庭リハビリテーション（バランス訓練の運動）は症状の改善に役立つという中〜強い証拠があります。自己流で始めず指導を受けてください。",
    "en": "For ongoing dizziness from an inner-ear disorder, clinician-prescribed vestibular rehabilitation (balance-training exercises) has moderate-to-strong evidence of helping; do not start it on your own without guidance.",
    "ko": "내이 장애로 인한 어지럼이 계속될 경우, 의료진이 처방·지도하는 전정 재활(균형 훈련 운동)이 도움이 된다는 중간~강한 근거가 있습니다. 지도 없이 혼자 시작하지 마세요.",
    "es": "Para el mareo persistente por un trastorno del oído interno, la rehabilitación vestibular prescrita por un profesional (ejercicios de equilibrio) tiene evidencia de moderada a fuerte de que ayuda; no la empiece por su cuenta sin orientación.",
    "fr": "Pour des vertiges persistants dus à un trouble de l'oreille interne, la rééducation vestibulaire prescrite par un professionnel (exercices d'équilibre) dispose de preuves modérées à fortes d'efficacité ; ne la commencez pas seul sans encadrement.",
    "zh": "对于内耳疾病引起的持续性头晕，由临床人员开具并指导的前庭康复（平衡训练）有中到强的证据表明有帮助；请勿在无指导下自行开始。",
    "zht": "對於內耳疾病引起的持續性頭暈，由臨床人員開立並指導的前庭康復（平衡訓練）有中到強的證據表明有幫助；請勿在無指導下自行開始。",
    "pt": "Para tontura persistente causada por um distúrbio do ouvido interno, a reabilitação vestibular prescrita por um profissional (exercícios de equilíbrio) tem evidência moderada a forte de ajuda; não a inicie por conta própria sem orientação.",
    "de": "Bei anhaltendem Schwindel durch eine Innenohrerkrankung gibt es moderate bis starke Evidenz, dass eine ärztlich verordnete vestibuläre Rehabilitation (Gleichgewichtstraining) hilft; beginnen Sie sie nicht ohne Anleitung auf eigene Faust.",
    "it": "Per il capogiro persistente dovuto a un disturbo dell'orecchio interno, la riabilitazione vestibolare prescritta da un professionista (esercizi di equilibrio) ha prove da moderate a forti di efficacia; non iniziarla da soli senza guida."
   }
  }
 ],
 "travelfatigue": [
  {
   "lvl": 1,
   "src": "CDC Yellow Book — Jet Lag Disorder; NICE CKS — Jet lag",
   "text": {
    "ja": "光のタイミングが体内時計を動かします。東へ飛んだら朝の明るい光を浴びて夕方〜夜の強い光を避け、西へ飛んだら夕方の光を浴びて早朝の強い光を避けるのが目安です。",
    "en": "Timed light shifts your body clock: after flying east, seek bright morning light and avoid bright evening light; after flying west, seek evening light and avoid bright early-morning light.",
    "ko": "빛의 타이밍이 생체시계를 움직입니다. 동쪽으로 날아갔다면 아침의 밝은 빛을 쬐고 저녁의 강한 빛을 피하고, 서쪽으로 갔다면 저녁 빛을 쬐고 이른 아침의 강한 빛을 피하는 것이 기준입니다.",
    "es": "La luz en el momento adecuado mueve su reloj interno: tras volar al este, busque luz intensa por la mañana y evite la luz intensa por la tarde-noche; tras volar al oeste, busque luz al atardecer y evite la luz intensa de madrugada.",
    "fr": "La lumière au bon moment fait avancer ou reculer votre horloge interne : après un vol vers l'est, cherchez la lumière vive le matin et évitez-la le soir ; après un vol vers l'ouest, cherchez la lumière en fin de journée et évitez la lumière vive tôt le matin.",
    "zh": "在合适时间接触光线可调节生物钟：向东飞行后，清晨多晒明亮光线、傍晚避免强光；向西飞行后，傍晚多接触光线、清晨避免强光。",
    "zht": "在合適時間接觸光線可調節生物鐘：向東飛行後，清晨多曬明亮光線、傍晚避免強光；向西飛行後，傍晚多接觸光線、清晨避免強光。",
    "pt": "A luz no horário certo ajusta o relógio biológico: após voar para leste, busque luz intensa pela manhã e evite luz intensa à noite; após voar para oeste, busque luz no fim do dia e evite luz intensa no início da manhã.",
    "de": "Licht zum richtigen Zeitpunkt stellt die innere Uhr um: Nach einem Flug nach Osten morgens helles Licht suchen und abends helles Licht meiden; nach einem Flug nach Westen abends Licht suchen und morgens helles Licht meiden.",
    "it": "La luce al momento giusto sposta l'orologio biologico: dopo un volo verso est, cerca luce intensa al mattino ed evita la luce intensa la sera; dopo un volo verso ovest, cerca luce in serata ed evita la luce intensa al mattino presto."
   }
  },
  {
   "lvl": 1,
   "src": "CDC Yellow Book — Jet Lag Disorder",
   "text": {
    "ja": "出発の2〜3日前から、就寝・起床を1日あたり約1時間ずつ目的地の時刻に寄せる（東行きは早め、西行きは遅め）と、到着後の適応が楽になることがあります。",
    "en": "Starting 2–3 days before departure, shifting your sleep about 1 hour per day toward destination time (earlier for eastward, later for westward travel) may make adjusting after arrival easier.",
    "ko": "출발 2~3일 전부터 취침·기상을 하루 약 1시간씩 목적지 시간에 맞추면(동쪽은 일찍, 서쪽은 늦게) 도착 후 적응이 수월해질 수 있습니다.",
    "es": "Empezando 2–3 días antes de partir, desplazar el sueño aproximadamente 1 hora al día hacia el horario del destino (antes si viaja al este, después si viaja al oeste) puede facilitar la adaptación al llegar.",
    "fr": "En commençant 2 à 3 jours avant le départ, décaler votre sommeil d'environ 1 heure par jour vers l'heure de destination (plus tôt vers l'est, plus tard vers l'ouest) peut faciliter l'adaptation à l'arrivée.",
    "zh": "出发前2–3天起，每天将睡眠时间向目的地时间推移约1小时（向东提前、向西推后），可能让抵达后更容易适应。",
    "zht": "出發前2–3天起，每天將睡眠時間向目的地時間推移約1小時（向東提前、向西推後），可能讓抵達後更容易適應。",
    "pt": "Começando 2–3 dias antes da partida, deslocar o sono cerca de 1 hora por dia em direção ao horário do destino (mais cedo para leste, mais tarde para oeste) pode facilitar a adaptação na chegada.",
    "de": "Wenn Sie 2–3 Tage vor Abreise Ihren Schlaf um etwa 1 Stunde pro Tag in Richtung Zielzeit verschieben (nach Osten früher, nach Westen später), kann das die Anpassung nach der Ankunft erleichtern.",
    "it": "Iniziando 2–3 giorni prima della partenza, spostare il sonno di circa 1 ora al giorno verso l'orario di destinazione (prima verso est, dopo verso ovest) può facilitare l'adattamento all'arrivo."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Jet lag; CDC Yellow Book — Jet Lag Disorder",
   "text": {
    "ja": "到着したら現地時間にすぐ合わせ、昼は屋外で日光を浴びて過ごし、眠くなっても昼寝は20〜30分程度に抑えると夜の睡眠を妨げにくくなります。",
    "en": "On arrival, switch to local time straight away, spend the day outdoors in daylight, and if you nap, keep it to about 20–30 minutes so it is less likely to disrupt night-time sleep.",
    "ko": "도착하면 바로 현지 시간에 맞추고, 낮에는 야외에서 햇빛을 쬐며 보내고, 낮잠은 20~30분 정도로 제한하면 밤잠을 방해할 가능성이 줄어듭니다.",
    "es": "Al llegar, adáptese de inmediato al horario local, pase el día al aire libre con luz natural y, si duerme siesta, limítela a unos 20–30 minutos para que sea menos probable que altere el sueño nocturno.",
    "fr": "À l'arrivée, passez tout de suite à l'heure locale, passez la journée dehors à la lumière du jour et, si vous faites une sieste, limitez-la à environ 20 à 30 minutes pour moins perturber le sommeil de nuit.",
    "zh": "抵达后立即按当地时间作息，白天到户外晒太阳，如需午睡控制在约20–30分钟，以免影响夜间睡眠。",
    "zht": "抵達後立即按當地時間作息，白天到戶外曬太陽，如需午睡控制在約20–30分鐘，以免影響夜間睡眠。",
    "pt": "Ao chegar, adapte-se de imediato ao horário local, passe o dia ao ar livre com luz do dia e, se cochilar, limite a cerca de 20–30 minutos para não prejudicar o sono noturno.",
    "de": "Stellen Sie sich bei Ankunft sofort auf die Ortszeit um, verbringen Sie den Tag draußen im Tageslicht und begrenzen Sie ein Nickerchen auf etwa 20–30 Minuten, damit es den Nachtschlaf weniger stört.",
    "it": "All'arrivo, passa subito all'orario locale, trascorri la giornata all'aperto alla luce del giorno e, se fai un pisolino, limitalo a circa 20–30 minuti per non disturbare il sonno notturno."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Jet lag",
   "text": {
    "ja": "フライト中は水を十分に飲み、ストレッチや機内を歩くなどで体を動かし、目的地が夜の時間帯ならアイマスクや耳栓を使って眠るよう努めましょう。",
    "en": "During the flight, drink plenty of water, keep active with stretching and walking around the cabin, and try to sleep — using an eye mask and earplugs if it helps — when it is night at your destination.",
    "ko": "비행 중에는 물을 충분히 마시고, 스트레칭이나 기내 걷기로 몸을 움직이며, 목적지가 밤 시간대라면 안대와 귀마개를 써서 자도록 노력하세요.",
    "es": "Durante el vuelo, beba mucha agua, manténgase activo estirando y caminando por la cabina, e intente dormir —con antifaz y tapones si le ayudan— cuando sea de noche en su destino.",
    "fr": "Pendant le vol, buvez beaucoup d'eau, restez actif en vous étirant et en marchant dans la cabine, et essayez de dormir — avec un masque et des bouchons d'oreilles si cela aide — lorsqu'il fait nuit à destination.",
    "zh": "飞行途中多喝水，通过伸展和在机舱内走动保持活动；当目的地是夜晚时，尽量睡觉，可使用眼罩和耳塞帮助入睡。",
    "zht": "飛行途中多喝水，透過伸展和在機艙內走動保持活動；當目的地是夜晚時，盡量睡覺，可使用眼罩和耳塞幫助入睡。",
    "pt": "Durante o voo, beba muita água, mantenha-se ativo alongando e caminhando pela cabine e tente dormir — usando máscara e tampões se ajudar — quando for noite no destino.",
    "de": "Trinken Sie während des Fluges viel Wasser, bleiben Sie durch Dehnen und Herumgehen in der Kabine aktiv und versuchen Sie zu schlafen – bei Bedarf mit Schlafmaske und Ohrstöpseln –, wenn es am Zielort Nacht ist.",
    "it": "Durante il volo, bevi molta acqua, resta attivo con stretching e camminando in cabina e cerca di dormire — usando mascherina e tappi se aiutano — quando a destinazione è notte."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Jet lag; CDC Yellow Book — Jet Lag Disorder",
   "text": {
    "ja": "カフェインとアルコールは時差ぼけを悪化させることがあるので、特に就寝前は控えめにしましょう。2〜3日だけの短い滞在なら、現地時間に無理に合わせず自宅時間のまま過ごす方法もあります。",
    "en": "Keep caffeine and alcohol modest, especially before bedtime, as they can worsen jet lag; for a short trip of only 2–3 days, you can instead stay on your home-time eating and sleeping schedule.",
    "ko": "카페인과 술은 시차 피로를 악화시킬 수 있으므로 특히 취침 전에는 자제하세요. 2~3일뿐인 짧은 체류라면 현지 시간에 억지로 맞추지 않고 집 시간대로 지내는 방법도 있습니다.",
    "es": "Modere la cafeína y el alcohol, sobre todo antes de acostarse, porque pueden empeorar el jet lag; en un viaje corto de solo 2–3 días, puede en cambio mantener los horarios de comida y sueño de casa.",
    "fr": "Limitez la caféine et l'alcool, surtout avant le coucher, car ils peuvent aggraver le décalage horaire ; pour un court séjour de 2 à 3 jours seulement, vous pouvez au contraire garder vos horaires de repas et de sommeil habituels.",
    "zh": "咖啡因和酒精可能加重时差反应，应适量，尤其睡前避免；若仅停留2–3天，也可保持家乡时间的饮食和睡眠作息而不强行调整。",
    "zht": "咖啡因和酒精可能加重時差反應，應適量，尤其睡前避免；若僅停留2–3天，也可保持家鄉時間的飲食和睡眠作息而不強行調整。",
    "pt": "Modere a cafeína e o álcool, sobretudo antes de dormir, pois podem piorar o jet lag; numa viagem curta de apenas 2–3 dias, pode em vez disso manter os horários de refeição e sono de casa.",
    "de": "Halten Sie Koffein und Alkohol maßvoll, besonders vor dem Schlafengehen, da sie den Jetlag verschlimmern können; bei einer kurzen Reise von nur 2–3 Tagen können Sie stattdessen bei Ihren Ess- und Schlafzeiten von zu Hause bleiben.",
    "it": "Modera caffeina e alcol, soprattutto prima di dormire, perché possono peggiorare il jet lag; per un viaggio breve di soli 2–3 giorni, puoi invece mantenere gli orari di pasti e sonno di casa."
   }
  }
 ],
 "coldsores": [
  {
   "lvl": 1,
   "src": "NHS — Cold sores",
   "text": {
    "ja": "口唇ヘルペスがある間はキスや食器・タオル・リップ用品の共有を避け、触れたら石けんと水で手を洗うことで、他人への感染を防ぎやすくなります（特に赤ちゃんへのキスは避けてください）。",
    "en": "While you have a cold sore, avoid kissing and sharing cutlery, towels or lip products, and wash your hands with soap and water after touching it, to reduce spreading it to others — especially avoid kissing babies.",
    "ko": "입술 헤르페스가 있는 동안에는 키스와 식기·수건·립 제품 공유를 피하고, 만진 뒤에는 비누와 물로 손을 씻으면 다른 사람에게 옮길 가능성을 줄일 수 있습니다(특히 아기에게 키스하지 마세요).",
    "es": "Mientras tenga un herpes labial, evite besar y compartir cubiertos, toallas o productos labiales, y lávese las manos con agua y jabón tras tocarlo, para reducir el contagio a otros — evite especialmente besar a bebés.",
    "fr": "Tant que vous avez un bouton de fièvre, évitez les baisers et le partage de couverts, serviettes ou produits pour les lèvres, et lavez-vous les mains à l'eau et au savon après l'avoir touché, pour réduire la transmission — évitez surtout d'embrasser les bébés.",
    "zh": "唇疱疹发作期间避免亲吻以及共用餐具、毛巾或唇部用品，触摸后用肥皂和水洗手，可减少传染给他人——尤其不要亲吻婴儿。",
    "zht": "唇疱疹發作期間避免親吻以及共用餐具、毛巾或唇部用品，觸摸後用肥皂和水洗手，可減少傳染給他人——尤其不要親吻嬰兒。",
    "pt": "Enquanto tiver herpes labial, evite beijar e compartilhar talheres, toalhas ou produtos labiais e lave as mãos com água e sabão após tocar, para reduzir o contágio — evite especialmente beijar bebês.",
    "de": "Vermeiden Sie bei Lippenherpes Küssen und das Teilen von Besteck, Handtüchern oder Lippenprodukten und waschen Sie nach Berührung die Hände mit Wasser und Seife, um eine Übertragung zu verringern – küssen Sie insbesondere keine Babys.",
    "it": "Mentre hai l'herpes labiale, evita baci e la condivisione di posate, asciugamani o prodotti per le labbra e lavati le mani con acqua e sapone dopo averlo toccato, per ridurre il contagio — evita soprattutto di baciare i neonati."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Cold sores",
   "text": {
    "ja": "日光が引き金になる人は、外出時にSPF15以上の日焼け止め入りリップクリームを使い、分かっている引き金（日焼け・強い日差しなど）を避けると再発を減らせることがあります。",
    "en": "If sunlight triggers your cold sores, using a sunblock lip balm (SPF 15 or above) outdoors and avoiding your known triggers may help reduce recurrences.",
    "ko": "햇빛이 유발 요인인 사람은 외출 시 SPF 15 이상의 자외선 차단 립밤을 사용하고, 알려진 유발 요인을 피하면 재발을 줄이는 데 도움이 될 수 있습니다.",
    "es": "Si la luz solar desencadena su herpes labial, usar un bálsamo labial con protector solar (SPF 15 o más) al aire libre y evitar sus desencadenantes conocidos puede ayudar a reducir las recurrencias.",
    "fr": "Si le soleil déclenche vos boutons de fièvre, utiliser un baume à lèvres avec protection solaire (SPF 15 ou plus) à l'extérieur et éviter vos déclencheurs connus peut aider à réduire les récidives.",
    "zh": "若阳光是诱因，外出时使用防晒指数SPF 15或以上的润唇膏并避开已知的诱因，可能有助于减少复发。",
    "zht": "若陽光是誘因，外出時使用防曬指數SPF 15或以上的潤唇膏並避開已知的誘因，可能有助於減少復發。",
    "pt": "Se a luz solar desencadeia o seu herpes labial, usar um protetor labial com FPS 15 ou mais ao ar livre e evitar os seus gatilhos conhecidos pode ajudar a reduzir as recorrências.",
    "de": "Wenn Sonnenlicht Ihren Lippenherpes auslöst, kann ein Lippenbalsam mit Lichtschutzfaktor 15 oder höher im Freien und das Meiden Ihrer bekannten Auslöser helfen, Rückfälle zu verringern.",
    "it": "Se la luce solare scatena il tuo herpes labiale, usare un balsamo labbra con protezione solare (SPF 15 o superiore) all'aperto ed evitare i fattori scatenanti noti può aiutare a ridurre le recidive."
   }
  },
  {
   "lvl": 2,
   "src": "Mayo Clinic — Cold sores",
   "text": {
    "ja": "冷たい湿った布や布で包んだ氷を当てると、ヒリヒリ感やかゆみが和らぐことがありますが、治りを早める強い証拠はありません。",
    "en": "Applying a cool, damp cloth or ice wrapped in cloth may ease burning or itching, but there is no strong evidence that it speeds healing.",
    "ko": "차갑고 축축한 천이나 천에 싼 얼음을 대면 화끈거림이나 가려움이 완화될 수 있지만, 치유를 빠르게 한다는 강한 근거는 없습니다.",
    "es": "Aplicar un paño fresco y húmedo o hielo envuelto en tela puede aliviar el ardor o la picazón, pero no hay evidencia sólida de que acelere la curación.",
    "fr": "Appliquer un linge frais et humide ou de la glace enveloppée dans un tissu peut apaiser brûlures ou démangeaisons, mais il n'y a pas de preuve solide que cela accélère la guérison.",
    "zh": "敷凉湿毛巾或用布包裹的冰块可能缓解灼热或瘙痒，但没有有力证据表明能加速愈合。",
    "zht": "敷涼濕毛巾或用布包裹的冰塊可能緩解灼熱或瘙癢，但沒有有力證據表明能加速癒合。",
    "pt": "Aplicar um pano fresco e úmido ou gelo embrulhado em pano pode aliviar a ardência ou a coceira, mas não há evidência forte de que acelere a cura.",
    "de": "Ein kühles, feuchtes Tuch oder in Stoff gewickeltes Eis kann Brennen oder Jucken lindern, doch starke Belege für eine schnellere Heilung gibt es nicht.",
    "it": "Applicare un panno fresco e umido o ghiaccio avvolto in un panno può alleviare bruciore o prurito, ma non ci sono prove solide che acceleri la guarigione."
   },
   "art": "cold-cheek"
  },
  {
   "lvl": 1,
   "src": "NHS — Cold sores; Mayo Clinic — Cold sores",
   "text": {
    "ja": "冷たく柔らかい食べ物を選び、水分を十分に取り、酸っぱい・塩辛い食べ物がしみる場合は避け、ワセリン等で唇を保湿すると乾燥やひび割れを防ぎやすくなります。",
    "en": "Choose cool, soft foods, drink plenty of fluids, avoid acidic or salty foods if they sting, and keep the area moisturised with petroleum jelly to reduce dryness and cracking.",
    "ko": "차갑고 부드러운 음식을 선택하고, 수분을 충분히 섭취하며, 시거나 짠 음식이 따갑다면 피하고, 바셀린 등으로 보습하면 건조와 갈라짐을 줄이는 데 도움이 됩니다.",
    "es": "Elija alimentos fríos y blandos, beba muchos líquidos, evite alimentos ácidos o salados si escuecen y mantenga la zona hidratada con vaselina para reducir la sequedad y las grietas.",
    "fr": "Choisissez des aliments frais et mous, buvez beaucoup de liquides, évitez les aliments acides ou salés s'ils piquent et gardez la zone hydratée avec de la vaseline pour réduire sécheresse et gerçures.",
    "zh": "选择凉而软的食物、多喝水，若酸或咸的食物引起刺痛则避开，并用凡士林保持患处滋润，以减少干燥和开裂。",
    "zht": "選擇涼而軟的食物、多喝水，若酸或鹹的食物引起刺痛則避開，並用凡士林保持患處滋潤，以減少乾燥和開裂。",
    "pt": "Escolha alimentos frios e macios, beba muitos líquidos, evite alimentos ácidos ou salgados se arderem e mantenha a área hidratada com vaselina para reduzir o ressecamento e as rachaduras.",
    "de": "Wählen Sie kühle, weiche Speisen, trinken Sie viel, meiden Sie saure oder salzige Speisen, wenn sie brennen, und halten Sie die Stelle mit Vaseline feucht, um Trockenheit und Risse zu verringern.",
    "it": "Scegli cibi freschi e morbidi, bevi molti liquidi, evita cibi acidi o salati se bruciano e mantieni la zona idratata con vaselina per ridurre secchezza e screpolature."
   }
  }
 ],
 "ingrownnail": [
  {
   "lvl": 1,
   "src": "NHS — Ingrown toenail",
   "text": {
    "ja": "足を温かい塩水に浸すと爪の周りの皮膚が柔らかくなり、感染の可能性を減らす助けになります。その後は足をよく乾かしてください。",
    "en": "Soaking your foot in warm, salty water helps soften the skin around the toe and reduces the chance of infection; dry your foot well afterwards.",
    "ko": "발을 따뜻한 소금물에 담그면 발가락 주변 피부가 부드러워지고 감염 가능성을 줄이는 데 도움이 됩니다. 그 후에는 발을 잘 말리세요.",
    "es": "Sumergir el pie en agua tibia con sal ayuda a ablandar la piel alrededor del dedo y reduce la probabilidad de infección; seque bien el pie después.",
    "fr": "Tremper le pied dans de l'eau tiède salée aide à assouplir la peau autour de l'orteil et réduit le risque d'infection ; séchez bien le pied ensuite.",
    "zh": "将脚泡在温盐水中可软化脚趾周围的皮肤并降低感染几率；之后要把脚彻底擦干。",
    "zht": "將腳泡在溫鹽水中可軟化腳趾周圍的皮膚並降低感染機率；之後要把腳徹底擦乾。",
    "pt": "Mergulhar o pé em água morna com sal ajuda a amolecer a pele ao redor do dedo e reduz a chance de infecção; seque bem o pé depois.",
    "de": "Ein Fußbad in warmem Salzwasser macht die Haut um den Zeh weicher und verringert die Infektionsgefahr; trocknen Sie den Fuß danach gut ab.",
    "it": "Immergere il piede in acqua tiepida salata aiuta ad ammorbidire la pelle intorno al dito e riduce il rischio di infezione; asciuga bene il piede dopo."
   },
   "art": "foot-soak"
  },
  {
   "lvl": 1,
   "src": "NHS — Ingrown toenail",
   "text": {
    "ja": "幅が広く快適な靴やサンダルを履き、先の細いきつい靴は避けると、爪への圧迫を減らせます。",
    "en": "Wear wide, comfortable shoes or sandals and avoid tight, pointy shoes to reduce pressure on the nail.",
    "ko": "폭이 넓고 편안한 신발이나 샌들을 신고, 앞이 뾰족하고 꽉 끼는 신발은 피하면 발톱 압박을 줄일 수 있습니다.",
    "es": "Use zapatos anchos y cómodos o sandalias y evite el calzado estrecho y puntiagudo para reducir la presión sobre la uña.",
    "fr": "Portez des chaussures larges et confortables ou des sandales et évitez les chaussures étroites et pointues pour réduire la pression sur l'ongle.",
    "zh": "穿宽松舒适的鞋子或凉鞋，避免紧而尖头的鞋，可减少对指甲的压迫。",
    "zht": "穿寬鬆舒適的鞋子或涼鞋，避免緊而尖頭的鞋，可減少對指甲的壓迫。",
    "pt": "Use sapatos largos e confortáveis ou sandálias e evite calçado apertado e pontiagudo para reduzir a pressão sobre a unha.",
    "de": "Tragen Sie weite, bequeme Schuhe oder Sandalen und meiden Sie enge, spitze Schuhe, um den Druck auf den Nagel zu verringern.",
    "it": "Indossa scarpe larghe e comode o sandali ed evita scarpe strette e a punta per ridurre la pressione sull'unghia."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Ingrown toenail",
   "text": {
    "ja": "今ある爪は切らずに伸びるのを待ち、爪や周りをいじらないでください。自分で角を深く切り込むと悪化しやすくなります。",
    "en": "Do not cut the affected toenail — leave it to grow out — and do not pick at the toe or nail; cutting deep into the corner yourself can make it worse.",
    "ko": "아픈 발톱은 자르지 말고 자라도록 두며, 발가락이나 발톱을 건드리지 마세요. 모서리를 스스로 깊이 파서 자르면 악화될 수 있습니다.",
    "es": "No corte la uña afectada —déjela crecer— y no se toque el dedo ni la uña; recortar profundamente la esquina por su cuenta puede empeorarlo.",
    "fr": "Ne coupez pas l'ongle atteint — laissez-le pousser — et ne touchez pas à l'orteil ni à l'ongle ; couper profondément le coin vous-même peut aggraver la situation.",
    "zh": "不要修剪受影响的趾甲，让它自然长出，也不要抠脚趾或趾甲；自行深剪甲角可能使情况更糟。",
    "zht": "不要修剪受影響的趾甲，讓它自然長出，也不要摳腳趾或趾甲；自行深剪甲角可能使情況更糟。",
    "pt": "Não corte a unha afetada — deixe-a crescer — e não mexa no dedo nem na unha; cortar fundo o canto por conta própria pode piorar.",
    "de": "Schneiden Sie den betroffenen Nagel nicht – lassen Sie ihn herauswachsen – und zupfen Sie nicht an Zeh oder Nagel; die Ecke selbst tief einzuschneiden kann es verschlimmern.",
    "it": "Non tagliare l'unghia interessata — lasciala crescere — e non toccare il dito o l'unghia; tagliare in profondità l'angolo da soli può peggiorare la situazione."
   }
  },
  {
   "lvl": 1,
   "src": "NHS — Ingrown toenail",
   "text": {
    "ja": "予防には、足を清潔に保ちよく乾かし、爪を短くしすぎず、角を丸く切らずにまっすぐ切ることが勧められます。",
    "en": "To prevent recurrence, keep your feet clean and dry them thoroughly, and cut toenails straight across — not too short and not down the edges.",
    "ko": "재발 예방을 위해 발을 깨끗이 하고 잘 말리며, 발톱을 너무 짧게 자르지 말고 모서리를 파지 말고 일자로 자르는 것이 권장됩니다.",
    "es": "Para prevenir recurrencias, mantenga los pies limpios y séquelos bien, y corte las uñas rectas —no demasiado cortas ni por los bordes.",
    "fr": "Pour prévenir les récidives, gardez les pieds propres et séchez-les bien, et coupez les ongles droit — pas trop courts et pas sur les bords.",
    "zh": "为预防复发，保持双脚清洁并彻底擦干，趾甲应平直修剪——不要剪得太短，也不要剪甲角。",
    "zht": "為預防復發，保持雙腳清潔並徹底擦乾，趾甲應平直修剪——不要剪得太短，也不要剪甲角。",
    "pt": "Para prevenir recorrências, mantenha os pés limpos e seque-os bem, e corte as unhas retas — não muito curtas nem nas bordas.",
    "de": "Um Rückfälle zu vermeiden, halten Sie die Füße sauber und trocknen Sie sie gründlich, und schneiden Sie die Nägel gerade – nicht zu kurz und nicht an den Rändern.",
    "it": "Per prevenire le recidive, tieni i piedi puliti e asciugali bene e taglia le unghie dritte — non troppo corte e non ai bordi."
   },
   "art": "nail-trim"
  }
 ],
 "lice": [
  {
   "lvl": 1,
   "src": "NHS — Head lice and nits",
   "text": {
    "ja": "湿潤コーミングが薬剤なしで確立した方法です。シャンプー後にコンディショナーをたっぷり付け、目の細かい検出用クシで根元から毛先までとかすことを1・5・9・13日目に行い、17日目に再確認します。",
    "en": "Wet combing is the established drug-free method: after shampooing, apply plenty of conditioner and comb from roots to ends with a fine-toothed detection comb on days 1, 5, 9 and 13, then check again on day 17.",
    "ko": "웨트 코밍은 약 없이 확립된 방법입니다. 샴푸 후 컨디셔너를 듬뿍 바르고 촘촘한 탐지빗으로 뿌리부터 끝까지 1·5·9·13일째에 빗고, 17일째에 다시 확인합니다.",
    "es": "El peinado en húmedo es el método establecido sin medicamentos: tras el champú, aplique mucho acondicionador y peine de la raíz a las puntas con un peine fino de detección los días 1, 5, 9 y 13, y revise de nuevo el día 17.",
    "fr": "Le peignage humide est la méthode sans médicament établie : après le shampooing, appliquez beaucoup d'après-shampooing et peignez des racines aux pointes avec un peigne fin de détection les jours 1, 5, 9 et 13, puis revérifiez le jour 17.",
    "zh": "湿梳是已确立的非药物方法：洗发后涂大量护发素，用细齿检测梳从发根梳到发梢，在第1、5、9、13天进行，并在第17天再次检查。",
    "zht": "濕梳是已確立的非藥物方法：洗髮後塗大量護髮素，用細齒檢測梳從髮根梳到髮梢，在第1、5、9、13天進行，並在第17天再次檢查。",
    "pt": "A remoção com pente em cabelo molhado é o método estabelecido sem medicamentos: após o xampu, aplique bastante condicionador e penteie da raiz às pontas com um pente fino de detecção nos dias 1, 5, 9 e 13, e verifique novamente no dia 17.",
    "de": "Nasses Auskämmen ist die etablierte medikamentenfreie Methode: Nach dem Shampoo viel Spülung auftragen und mit einem feinzinkigen Läusekamm an den Tagen 1, 5, 9 und 13 vom Ansatz bis zu den Spitzen kämmen, am Tag 17 erneut kontrollieren.",
    "it": "La pettinatura a umido è il metodo senza farmaci consolidato: dopo lo shampoo, applica molto balsamo e pettina dalle radici alle punte con un pettine fine di rilevamento nei giorni 1, 5, 9 e 13, poi ricontrolla il giorno 17."
   },
   "art": "wet-comb"
  },
  {
   "lvl": 1,
   "src": "CDC — Head Lice",
   "text": {
    "ja": "同居家族や濃厚接触者全員の頭を細かいクシで確認し、頭同士の接触を避け、帽子・クシ・ブラシ・タオルの共有をやめることで広がりを抑えられます。",
    "en": "Check all household members and close contacts with a fine comb, avoid head-to-head contact, and do not share hats, combs, brushes or towels, to limit spread.",
    "ko": "함께 사는 가족과 밀접 접촉자 전원의 머리를 촘촘한 빗으로 확인하고, 머리 맞대기를 피하며, 모자·빗·브러시·수건 공유를 중단하면 확산을 줄일 수 있습니다.",
    "es": "Revise a todos los miembros del hogar y contactos cercanos con un peine fino, evite el contacto cabeza con cabeza y no comparta gorros, peines, cepillos ni toallas, para limitar la propagación.",
    "fr": "Vérifiez tous les membres du foyer et les contacts proches avec un peigne fin, évitez le contact tête contre tête et ne partagez ni chapeaux, peignes, brosses ni serviettes, pour limiter la propagation.",
    "zh": "用细齿梳检查所有家庭成员和密切接触者，避免头对头接触，不共用帽子、梳子、刷子或毛巾，以限制传播。",
    "zht": "用細齒梳檢查所有家庭成員和密切接觸者，避免頭對頭接觸，不共用帽子、梳子、刷子或毛巾，以限制傳播。",
    "pt": "Verifique todos os membros da casa e contatos próximos com um pente fino, evite contato cabeça com cabeça e não compartilhe chapéus, pentes, escovas ou toalhas, para limitar a propagação.",
    "de": "Kontrollieren Sie alle Haushaltsmitglieder und engen Kontakte mit einem feinen Kamm, vermeiden Sie Kopf-an-Kopf-Kontakt und teilen Sie keine Mützen, Kämme, Bürsten oder Handtücher, um die Ausbreitung zu begrenzen.",
    "it": "Controlla tutti i familiari e i contatti stretti con un pettine fine, evita il contatto testa a testa e non condividere cappelli, pettini, spazzole o asciugamani, per limitare la diffusione."
   }
  },
  {
   "lvl": 1,
   "src": "CDC — Head Lice",
   "text": {
    "ja": "治療前2日間に使った衣類・寝具・タオルは熱いお湯で洗い高温で乾かし、洗えない物は袋に密封して2週間置き、クシやブラシは熱湯に5〜10分浸けます。",
    "en": "Machine-wash clothing, bedding and towels used in the 2 days before treatment in hot water and dry on high heat, seal unwashable items in a bag for 2 weeks, and soak combs and brushes in hot water for 5–10 minutes.",
    "ko": "치료 전 2일간 사용한 의류·침구·수건은 뜨거운 물로 세탁하고 고온으로 건조하며, 세탁할 수 없는 물건은 봉투에 밀봉해 2주간 두고, 빗과 브러시는 뜨거운 물에 5~10분 담급니다.",
    "es": "Lave a máquina la ropa, la ropa de cama y las toallas usadas en los 2 días previos al tratamiento con agua caliente y séquelas a alta temperatura, selle los artículos no lavables en una bolsa durante 2 semanas y remoje peines y cepillos en agua caliente durante 5–10 minutos.",
    "fr": "Lavez en machine à l'eau chaude les vêtements, la literie et les serviettes utilisés dans les 2 jours avant le traitement et séchez à haute température, enfermez les articles non lavables dans un sac pendant 2 semaines et trempez peignes et brosses dans l'eau chaude pendant 5 à 10 minutes.",
    "zh": "将治疗前2天用过的衣物、床品和毛巾用热水机洗并高温烘干，无法清洗的物品装袋密封2周，梳子和刷子用热水浸泡5–10分钟。",
    "zht": "將治療前2天用過的衣物、床品和毛巾用熱水機洗並高溫烘乾，無法清洗的物品裝袋密封2週，梳子和刷子用熱水浸泡5–10分鐘。",
    "pt": "Lave na máquina roupas, roupa de cama e toalhas usadas nos 2 dias antes do tratamento com água quente e seque em alta temperatura, sele itens não laváveis num saco por 2 semanas e mergulhe pentes e escovas em água quente por 5–10 minutos.",
    "de": "Waschen Sie Kleidung, Bettwäsche und Handtücher der 2 Tage vor der Behandlung heiß in der Maschine und trocknen Sie sie bei hoher Hitze, versiegeln Sie nicht waschbare Dinge 2 Wochen in einem Beutel und legen Sie Kämme und Bürsten 5–10 Minuten in heißes Wasser.",
    "it": "Lava in lavatrice con acqua calda vestiti, biancheria da letto e asciugamani usati nei 2 giorni prima del trattamento e asciugali ad alta temperatura, sigilla gli oggetti non lavabili in un sacchetto per 2 settimane e immergi pettini e spazzole in acqua calda per 5–10 minuti."
   }
  },
  {
   "lvl": 3,
   "src": "MedlinePlus / CDC — Head Lice",
   "text": {
    "ja": "マヨネーズやオリーブオイルでシラミを窒息させる民間療法は広く知られていますが、効果の根拠は確立しておらず、確実な方法として頼らないでください。",
    "en": "Smothering lice with mayonnaise or olive oil is a widely known home remedy, but its effectiveness is not established — do not rely on it as a proven method.",
    "ko": "마요네즈나 올리브 오일로 이를 질식시키는 민간요법은 널리 알려져 있지만, 효과의 근거는 확립되지 않았으므로 확실한 방법으로 의지하지 마세요.",
    "es": "Asfixiar los piojos con mayonesa o aceite de oliva es un remedio casero muy conocido, pero su eficacia no está establecida: no confíe en él como método probado.",
    "fr": "Étouffer les poux avec de la mayonnaise ou de l'huile d'olive est un remède maison très connu, mais son efficacité n'est pas établie : ne comptez pas dessus comme méthode prouvée.",
    "zh": "用蛋黄酱或橄榄油闷死虱子是广为人知的民间方法，但其效果并无确立证据，不要把它当作可靠方法依赖。",
    "zht": "用蛋黃醬或橄欖油悶死蝨子是廣為人知的民間方法，但其效果並無確立證據，不要把它當作可靠方法依賴。",
    "pt": "Sufocar piolhos com maionese ou azeite é um remédio caseiro muito conhecido, mas a sua eficácia não está estabelecida — não confie nele como método comprovado.",
    "de": "Läuse mit Mayonnaise oder Olivenöl zu ersticken ist ein weithin bekanntes Hausmittel, doch seine Wirksamkeit ist nicht belegt – verlassen Sie sich nicht darauf als bewährte Methode.",
    "it": "Soffocare i pidocchi con maionese o olio d'oliva è un rimedio casalingo molto noto, ma la sua efficacia non è stabilita: non farci affidamento come metodo provato."
   }
  }
 ],
 "anxiety": [
  {
   "lvl": 2,
   "src": "Cell Reports Medicine (2023) — cyclic sighing randomised study",
   "text": {
    "de": "Langsames Atmen mit längerem Ausatmen (einschließlich „zyklischen Seufzens“) verbesserte in einer kleinen randomisierten Studie die Stimmung. Die Wirkung ist bescheiden und ersetzt keine Behandlung",
    "en": "Slow breathing with a longer exhale (including 'cyclic sighing') improved mood in a small randomised study. The effect is modest and is not a substitute for treatment",
    "es": "La respiración lenta con una espiración más larga (incluido el 'suspiro cíclico') mejoró el estado de ánimo en un pequeño estudio aleatorizado. El efecto es modesto y no sustituye el tratamiento",
    "fr": "La respiration lente avec une expiration plus longue (y compris le « soupir cyclique ») a amélioré l'humeur dans une petite étude randomisée. L'effet est modeste et ne remplace pas un traitement",
    "it": "La respirazione lenta con espirazione più lunga (incluso il 'sospiro ciclico') ha migliorato l'umore in un piccolo studio randomizzato. L'effetto è modesto e non sostituisce la terapia",
    "ja": "吐く息を長くするゆっくりした呼吸（ため息を混ぜた呼吸法を含む）は、小規模な試験で気分の改善が報告されています。効果は穏やかで、治療の代わりにはなりません",
    "ko": "내쉬는 숨을 길게 하는 느린 호흡(한숨을 섞은 호흡법 포함)은 소규모 시험에서 기분 개선이 보고되었습니다. 효과는 완만하며 치료를 대신하지는 않습니다",
    "pt": "A respiração lenta com expiração mais longa (incluindo o 'suspiro cíclico') melhorou o humor em um pequeno estudo randomizado. O efeito é modesto e não substitui o tratamento",
    "zh": "延长呼气的缓慢呼吸（包括“循环叹息”）在一项小型随机研究中改善了情绪。效果温和，不能替代治疗",
    "zht": "延長呼氣的緩慢呼吸（包括「循環嘆息」）在一項小型隨機研究中改善了情緒。效果溫和，不能替代治療"
   },
   "art": "slow-breathing"
  },
  {
   "lvl": 1,
   "src": "Meta-analyses of exercise for anxiety symptoms",
   "text": {
    "de": "Regelmäßige Bewegung wie zügiges Gehen hat in gepoolten Analysen mehrerer Studien durchgehend gezeigt, dass sie Angstsymptome lindert",
    "en": "Regular exercise such as brisk walking has consistently been shown in pooled analyses of multiple studies to ease anxiety symptoms",
    "es": "El ejercicio regular, como caminar a paso ligero, ha demostrado de forma consistente en análisis conjuntos de múltiples estudios que alivia los síntomas de ansiedad",
    "fr": "L'exercice régulier, comme la marche rapide, a montré de façon constante dans les analyses regroupant plusieurs études qu'il atténue les symptômes d'anxiété",
    "it": "L'esercizio regolare, come la camminata veloce, ha mostrato in modo costante nelle analisi congiunte di più studi di alleviare i sintomi d'ansia",
    "ja": "定期的な運動（速歩などの有酸素運動）は、複数の研究をまとめた解析で不安症状を和らげることが一貫して示されています",
    "ko": "빠른 걷기 같은 규칙적인 운동은 여러 연구를 종합한 분석에서 불안 증상을 완화하는 것으로 일관되게 나타났습니다",
    "pt": "O exercício regular, como caminhada rápida, demonstrou de forma consistente em análises conjuntas de vários estudos que alivia os sintomas de ansiedade",
    "zh": "多项研究的汇总分析一致显示，快走等规律运动能缓解焦虑症状",
    "zht": "多項研究的彙總分析一致顯示，快走等規律運動能緩解焦慮症狀"
   }
  },
  {
   "lvl": 2,
   "src": "Physiology of the diving reflex; small studies",
   "text": {
    "de": "Kaltes Wasser im Gesicht löst tatsächlich einen „Tauchreflex“ aus, der das Herz verlangsamt, aber beim Menschen ist die Reaktion schwach und langsam, und Belege dafür, dass sie Angst beruhigt, bleiben auf kleine Beobachtungen beschränkt",
    "en": "Splashing cold water on the face does trigger a real 'diving reflex' that slows the heart, but in humans the response is weak and slow, and evidence that it settles anxiety remains limited to small observations",
    "es": "Mojarse la cara con agua fría sí desencadena un 'reflejo de inmersión' real que enlentece el corazón, pero en humanos la respuesta es débil y lenta, y la evidencia de que calme la ansiedad se limita a observaciones pequeñas",
    "fr": "S'asperger le visage d'eau froide déclenche bien un « réflexe de plongée » réel qui ralentit le cœur, mais chez l'humain la réponse est faible et lente, et les preuves qu'il calme l'anxiété restent limitées à de petites observations",
    "it": "Bagnarsi il viso con acqua fredda attiva davvero un 'riflesso di immersione' che rallenta il cuore, ma nell'uomo la risposta è debole e lenta, e le prove che calmi l'ansia restano limitate a piccole osservazioni",
    "ja": "冷たい水で顔を洗うと「潜水反射」で心拍がゆっくりになる体の反応は実際にあります。ただし人間では弱く遅い反応で、不安が治まるほどの効果は小規模な観察の域を出ません",
    "ko": "찬물로 얼굴을 씻으면 심박수가 느려지는 '잠수 반사'라는 신체 반응은 실제로 있습니다. 다만 사람에서는 약하고 느린 반응이며, 불안을 가라앉힐 정도의 효과는 소규모 관찰 수준을 벗어나지 않습니다",
    "pt": "Molhar o rosto com água fria de fato desencadeia um 'reflexo de mergulho' real que desacelera o coração, mas em humanos a resposta é fraca e lenta, e a evidência de que acalme a ansiedade limita-se a observações pequenas",
    "zh": "用冷水洗脸确实会触发使心率变慢的“潜水反射”，但在人类身上这种反应弱而慢，其缓解焦虑的证据仍限于小规模观察",
    "zht": "用冷水洗臉確實會觸發使心率變慢的「潛水反射」，但在人類身上這種反應弱而慢，其緩解焦慮的證據仍限於小規模觀察"
   },
   "art": "cold-face"
  },
  {
   "lvl": 3,
   "src": {
    "de": "Unzureichende klinische Evidenz (geprüft Dez. 2026)",
    "en": "Insufficient clinical evidence (checked Dec 2026)",
    "es": "Evidencia clínica insuficiente (revisado en dic. de 2026)",
    "fr": "Preuves cliniques insuffisantes (vérifié en déc. 2026)",
    "it": "Evidenza clinica insufficiente (verificato a dic. 2026)",
    "ja": "臨床的根拠が不足（2026-12-27確認）",
    "ko": "임상적 근거 부족(2026년 12월 확인)",
    "pt": "Evidência clínica insuficiente (verificado em dez. de 2026)",
    "zh": "临床证据不足（2026年12月确认）",
    "zht": "臨床證據不足（2026年12月確認）"
   },
   "text": {
    "de": "Die Behauptung, Atmen durch nur ein Nasenloch senke Cortisol (das Stresshormon) innerhalb von Minuten, ist weit verbreitet, aber ausreichende Belege dafür wurden nicht gefunden",
    "en": "The claim that breathing through one nostril lowers cortisol (the stress hormone) within minutes is widely shared, but sufficient evidence for it has not been identified",
    "es": "La afirmación de que respirar por una sola fosa nasal reduce el cortisol (la hormona del estrés) en minutos está muy difundida, pero no se ha identificado evidencia suficiente que la respalde",
    "fr": "L'affirmation selon laquelle respirer par une seule narine fait baisser le cortisol (l'hormone du stress) en quelques minutes est largement répandue, mais aucune preuve suffisante n'a été identifiée",
    "it": "L'affermazione che respirare da una sola narice abbassi il cortisolo (l'ormone dello stress) in pochi minuti è molto diffusa, ma non sono state identificate prove sufficienti a sostegno",
    "ja": "「片方の鼻だけで呼吸すると数分でコルチゾール（ストレスホルモン）が下がる」という話が広まっていますが、それを示す十分な根拠は確認されていません",
    "ko": "'한쪽 코로만 호흡하면 몇 분 만에 코르티솔(스트레스 호르몬)이 내려간다'는 이야기가 퍼져 있지만, 그것을 보여주는 충분한 근거는 확인되지 않았습니다",
    "pt": "A afirmação de que respirar por uma só narina reduz o cortisol (o hormônio do estresse) em minutos é muito difundida, mas não foi identificada evidência suficiente que a sustente",
    "zh": "“只用一侧鼻孔呼吸几分钟就能降低皮质醇（压力激素）”的说法流传很广，但未发现充分证据",
    "zht": "「只用一側鼻孔呼吸幾分鐘就能降低皮質醇（壓力激素）」的說法流傳很廣，但未發現充分證據"
   }
  }
 ],
 "congestion": [
  {
   "lvl": 2,
   "src": "Cochrane Database of Systematic Reviews — Saline irrigation (2016/2018)",
   "text": {
    "de": "Spülen Sie die Nase mit Kochsalzlösung (Nasenspülung). Übersichtsarbeiten mehrerer Studien berichten über eine Linderung der Beschwerden, die Sicherheit der Evidenz ist jedoch niedrig bis mäßig. Verwenden Sie abgekochtes und abgekühltes oder steriles Wasser, niemals unbehandeltes Leitungswasser",
    "en": "Rinse the nose with saline (nasal irrigation). Reviews pooling several trials report reduced symptoms, but the certainty of evidence is low to moderate. Use boiled-then-cooled or sterile water, never plain tap water",
    "es": "Enjuague la nariz con solución salina (irrigación nasal). Las revisiones que reúnen varios ensayos informan de una reducción de los síntomas, pero la certeza de la evidencia es baja a moderada. Use agua hervida y enfriada o estéril, nunca agua del grifo sin tratar",
    "fr": "Rincez le nez avec du sérum physiologique (irrigation nasale). Les revues regroupant plusieurs essais rapportent une réduction des symptômes, mais le niveau de preuve est faible à modéré. Utilisez de l'eau bouillie puis refroidie ou stérile, jamais l'eau du robinet telle quelle",
    "it": "Sciacqui il naso con soluzione salina (irrigazione nasale). Le revisioni che riuniscono più studi riportano una riduzione dei sintomi, ma la certezza delle prove è da bassa a moderata. Usi acqua bollita e raffreddata o sterile, mai acqua di rubinetto non trattata",
    "ja": "生理食塩水で鼻を洗う（鼻洗浄）。複数の試験をまとめたレビューで症状の軽減が報告されていますが、証拠の確実性は低〜中等度です。水道水をそのまま使わず、沸騰させて冷ました水などで作ります",
    "ko": "생리식염수로 코를 세척합니다(코 세정). 여러 시험을 종합한 리뷰에서 증상 완화가 보고되었지만 근거의 확실성은 낮음~중간 수준입니다. 수돗물을 그대로 쓰지 말고 끓여서 식힌 물 등을 사용하세요",
    "pt": "Lave o nariz com soro fisiológico (irrigação nasal). Revisões que reúnem vários ensaios relatam redução dos sintomas, mas a certeza da evidência é baixa a moderada. Use água fervida e resfriada ou estéril, nunca água da torneira sem tratamento",
    "zh": "用生理盐水冲洗鼻腔。多项试验的综述报告症状有所减轻，但证据确定性为低至中等。请使用煮沸后冷却的水或无菌水，不要直接使用自来水",
    "zht": "用生理鹽水沖洗鼻腔。多項試驗的綜述報告症狀有所減輕，但證據確定性為低至中等。請使用煮沸後冷卻的水或無菌水，不要直接使用自來水"
   },
   "art": "nasal-rinse"
  },
  {
   "lvl": 2,
   "src": "NHS — Sinusitis / Nasal congestion self care",
   "text": {
    "de": "Wenn Allergien die Ursache sind, ist das Meiden von Auslösern wie Pollen und Hausstaub grundlegend. Waschen Sie Bettwäsche regelmäßig und verringern Sie den Kontakt mit dem Auslöser",
    "en": "If allergies are the cause, avoiding triggers such as pollen and house dust is fundamental. Wash bedding regularly and reduce contact with the trigger",
    "es": "Si la causa es una alergia, evitar los desencadenantes como el polen y el polvo doméstico es fundamental. Lave la ropa de cama con regularidad y reduzca el contacto con el desencadenante",
    "fr": "Si la cause est allergique, éviter les déclencheurs comme le pollen et la poussière domestique est essentiel. Lavez régulièrement la literie et réduisez le contact avec le déclencheur",
    "it": "Se la causa è un'allergia, evitare i fattori scatenanti come polline e polvere domestica è fondamentale. Lavi regolarmente la biancheria da letto e riduca il contatto con il fattore scatenante",
    "ja": "アレルギーが原因の場合は、花粉やハウスダストなどの引き金を避けることが基本です。寝室の寝具をこまめに洗い、原因物質との接触を減らします",
    "ko": "알레르기가 원인인 경우 꽃가루나 집먼지 같은 유발 요인을 피하는 것이 기본입니다. 침구를 자주 세탁하고 원인 물질과의 접촉을 줄이세요",
    "pt": "Se a causa for alergia, evitar gatilhos como pólen e poeira doméstica é fundamental. Lave a roupa de cama regularmente e reduza o contato com o gatilho",
    "zh": "如果原因是过敏，避免花粉、室内灰尘等诱因是基本措施。勤洗寝具，减少与诱因的接触",
    "zht": "如果原因是過敏，避免花粉、室內灰塵等誘因是基本措施。勤洗寢具，減少與誘因的接觸"
   }
  },
  {
   "lvl": 3,
   "src": "Cochrane Database of Systematic Reviews — Steam inhalation for the common cold",
   "text": {
    "de": "Das Einatmen von Dampf ist weit verbreitet, aber eine Übersichtsarbeit der Studien fand keinen klaren Nutzen. Achten Sie auf Verbrühungen",
    "en": "Breathing in steam is widely practised, but a review of the trials found no clear benefit. Take care to avoid scalds",
    "es": "Inhalar vapor es una práctica extendida, pero una revisión de los ensayos no encontró un beneficio claro. Tenga cuidado de no escaldarse",
    "fr": "Inhaler de la vapeur est une pratique répandue, mais une revue des essais n'a trouvé aucun bénéfice clair. Attention aux brûlures",
    "it": "Inalare vapore è una pratica diffusa, ma una revisione degli studi non ha trovato un beneficio chiaro. Faccia attenzione alle scottature",
    "ja": "湯気を吸う（蒸気吸入）は広く行われていますが、試験をまとめたレビューでは明確な効果は示されていません。やけどにも注意が必要です",
    "ko": "증기를 들이마시는 방법은 널리 행해지지만, 시험을 종합한 리뷰에서는 명확한 효과가 확인되지 않았습니다. 화상에도 주의가 필요합니다",
    "pt": "Inalar vapor é uma prática comum, mas uma revisão dos ensaios não encontrou benefício claro. Cuidado com queimaduras",
    "zh": "吸入蒸汽的做法很普遍，但试验综述未发现明确效果。还需注意烫伤",
    "zht": "吸入蒸氣的做法很普遍，但試驗綜述未發現明確效果。還需注意燙傷"
   }
  },
  {
   "lvl": 3,
   "src": {
    "de": "Keine klinische Evidenz gefunden (geprüft Dez. 2026)",
    "en": "No clinical evidence identified (checked Dec 2026)",
    "es": "Sin evidencia clínica identificada (revisado en dic. de 2026)",
    "fr": "Aucune preuve clinique identifiée (vérifié en déc. 2026)",
    "it": "Nessuna evidenza clinica identificata (verificato a dic. 2026)",
    "ja": "臨床的根拠なし（2026-12-27確認）",
    "ko": "임상적 근거 없음(2026년 12월 확인)",
    "pt": "Nenhuma evidência clínica identificada (verificado em dez. de 2026)",
    "zh": "未发现临床证据（2026年12月确认）",
    "zht": "未發現臨床證據（2026年12月確認）"
   },
   "text": {
    "de": "In sozialen Medien heißt es, Eis oder Kaltes auf der Nase löse die Verstopfung sofort, aber ein klinischer Beleg für diese Wirkung wurde nicht gefunden",
    "en": "Applying ice or something cold to the nose is said on social media to clear congestion at once, but no clinical evidence for this effect has been identified",
    "es": "En redes sociales se dice que aplicar hielo o algo frío en la nariz despeja la congestión al instante, pero no se ha identificado evidencia clínica de ese efecto",
    "fr": "On lit sur les réseaux sociaux qu'appliquer de la glace ou du froid sur le nez débouche immédiatement la congestion, mais aucune preuve clinique de cet effet n'a été identifiée",
    "it": "Sui social si dice che applicare ghiaccio o qualcosa di freddo sul naso liberi subito la congestione, ma non è stata identificata alcuna evidenza clinica di questo effetto",
    "ja": "氷や冷たいものを鼻に当てると鼻づまりがすぐ通る、という方法がSNSで広まっていますが、効果を示す臨床的な根拠は確認されていません",
    "ko": "얼음이나 차가운 것을 코에 대면 코막힘이 바로 뚫린다는 방법이 SNS에서 퍼지고 있지만, 효과를 보여주는 임상적 근거는 확인되지 않았습니다",
    "pt": "Nas redes sociais diz-se que aplicar gelo ou algo frio no nariz desobstrui a congestão de imediato, mas nenhuma evidência clínica desse efeito foi identificada",
    "zh": "社交媒体上流传把冰或冷物敷在鼻子上能立刻通鼻的说法，但未发现支持该效果的临床证据",
    "zht": "社群媒體上流傳把冰或冷物敷在鼻子上能立刻通鼻的說法，但未發現支持該效果的臨床證據"
   }
  }
 ],
 "daysleep": [
  {
   "lvl": 1,
   "src": "American Academy of Sleep Medicine / CDC sleep guidance",
   "text": {
    "de": "Die häufigste Ursache für Tagesschläfrigkeit ist Schlafmangel. Ausreichend Schlafzeit zu sichern und regelmäßige Schlaf- und Aufstehzeiten einzuhalten, ist die grundlegende Maßnahme",
    "en": "The most common cause of daytime sleepiness is not getting enough sleep. Securing enough sleep time and keeping regular bed and wake times is the basic countermeasure",
    "es": "La causa más común de la somnolencia diurna es dormir poco. Asegurar un tiempo de sueño suficiente y mantener horarios regulares de acostarse y levantarse es la medida básica",
    "fr": "La cause la plus fréquente de la somnolence diurne est le manque de sommeil. Assurer un temps de sommeil suffisant et des horaires réguliers de coucher et de lever est la mesure de base",
    "it": "La causa più comune della sonnolenza diurna è dormire poco. Assicurarsi un tempo di sonno sufficiente e mantenere orari regolari di sonno e sveglia è la misura di base",
    "ja": "日中の眠気の最も多い原因は睡眠不足です。まず睡眠時間を十分に確保し、寝る・起きる時刻をそろえることが基本の対策です",
    "ko": "낮의 졸음의 가장 흔한 원인은 수면 부족입니다. 먼저 수면 시간을 충분히 확보하고 자는 시간과 일어나는 시간을 일정하게 유지하는 것이 기본 대책입니다",
    "pt": "A causa mais comum da sonolência diurna é dormir pouco. Garantir tempo de sono suficiente e manter horários regulares de deitar e acordar é a medida básica",
    "zh": "日间困倦最常见的原因是睡眠不足。首先保证充足的睡眠时间，并保持规律的就寝和起床时间，是基本的对策",
    "zht": "日間睏倦最常見的原因是睡眠不足。首先保證充足的睡眠時間，並保持規律的就寢和起床時間，是基本的對策"
   }
  },
  {
   "lvl": 2,
   "src": "Nap research reviews",
   "text": {
    "de": "Wenn Sie ein Nickerchen machen, halten Sie es kurz (etwa 10–20 Minuten) und am frühen Nachmittag; so stört es den Nachtschlaf weniger und hinterlässt weniger Benommenheit beim Aufwachen",
    "en": "If you nap, keeping it short (about 10–20 minutes) and early in the afternoon makes it less likely to disturb night sleep and leaves less grogginess on waking",
    "es": "Si hace siesta, que sea corta (unos 10–20 minutos) y a primera hora de la tarde: así es menos probable que altere el sueño nocturno y deja menos aturdimiento al despertar",
    "fr": "Si vous faites une sieste, la garder courte (environ 10 à 20 minutes) et en début d'après-midi réduit le risque de perturber le sommeil nocturne et l'engourdissement au réveil",
    "it": "Se fa un pisolino, lo mantenga breve (circa 10–20 minuti) e nel primo pomeriggio: così è meno probabile che disturbi il sonno notturno e lascia meno intontimento al risveglio",
    "ja": "昼寝をするなら午後の早い時間に短く（10〜20分程度）まとめると、夜の眠りを妨げにくく、起きたあとのぼんやり感も少なく済みます",
    "ko": "낮잠을 잘 경우 오후 이른 시간에 짧게(약 10~20분) 자면 밤잠을 방해할 가능성이 적고, 깬 뒤의 멍함도 덜합니다",
    "pt": "Se cochilar, manter o cochilo curto (cerca de 10–20 minutos) e no início da tarde torna menos provável que perturbe o sono noturno e deixa menos atordoamento ao acordar",
    "zh": "如果午睡，保持短暂（约10〜20分钟）且在下午较早时段，较不易干扰夜间睡眠，醒后昏沉也较轻",
    "zht": "如果午睡，保持短暫（約10〜20分鐘）且在下午較早時段，較不易干擾夜間睡眠，醒後昏沉也較輕"
   }
  }
 ],
 "grogginess": [
  {
   "lvl": 1,
   "src": "Hilditch & McHill (2019), Nature and Science of Sleep — sleep inertia review",
   "text": {
    "de": "Die zuverlässigste Maßnahme gegen Benommenheit direkt nach dem Aufwachen (Schlafträgheit) ist Vorbeugung: Ausreichend Schlaf und regelmäßige Schlaf- und Aufstehzeiten verringern das Aufwachen aus dem Tiefschlaf und erleichtern das Aufwachen",
    "en": "The most reliable countermeasure for grogginess right after waking (sleep inertia) is prevention: getting enough sleep and keeping regular bed and wake times reduces waking from deep sleep and makes waking easier",
    "es": "La medida más fiable contra el aturdimiento justo al despertar (inercia del sueño) es la prevención: dormir lo suficiente y mantener horarios regulares de acostarse y levantarse reduce el despertar desde el sueño profundo y hace el despertar más llevadero",
    "fr": "La mesure la plus fiable contre l'engourdissement juste après le réveil (inertie du sommeil) est la prévention : dormir suffisamment et garder des horaires réguliers de coucher et de lever réduit les réveils en sommeil profond et rend le réveil plus facile",
    "it": "La misura più affidabile contro l'intontimento subito dopo il risveglio (inerzia del sonno) è la prevenzione: dormire a sufficienza e mantenere orari regolari di sonno e sveglia riduce i risvegli dal sonno profondo e rende il risveglio più leggero",
    "ja": "起きた直後のぼんやり感（睡眠慣性）への一番確実な対策は予防です。睡眠時間を十分に確保し、寝る・起きる時刻をそろえると、深い眠りの途中で起きることが減り、目覚めが軽くなります",
    "ko": "깬 직후의 멍함(수면 관성)에 대한 가장 확실한 대책은 예방입니다. 수면 시간을 충분히 확보하고 자는 시간과 일어나는 시간을 일정하게 하면 깊은 잠 도중에 깨는 일이 줄어들어 기상이 가벼워집니다",
    "pt": "A medida mais confiável contra o atordoamento logo ao acordar (inércia do sono) é a prevenção: dormir o suficiente e manter horários regulares de deitar e acordar reduz o despertar a partir do sono profundo e torna o acordar mais fácil",
    "zh": "应对刚醒时的昏沉（睡眠惯性）最可靠的办法是预防：保证充足睡眠、保持规律的就寝和起床时间，可减少从深睡眠中醒来，使起床更轻松",
    "zht": "應對剛醒時的昏沉（睡眠慣性）最可靠的辦法是預防：保證充足睡眠、保持規律的就寢和起床時間，可減少從深睡眠中醒來，使起床更輕鬆"
   }
  },
  {
   "lvl": 2,
   "src": "Hilditch & McHill (2019), Nature and Science of Sleep — sleep inertia review",
   "text": {
    "de": "Koffein direkt nach dem Aufwachen hilft der Wachheit, aber es dauert 20–30 Minuten, bis es wirkt, sodass die erste, benommenste Phase damit nicht überbrückt werden kann",
    "en": "Caffeine right after waking helps alertness, but it takes 20–30 minutes to start working, so it cannot cover the first, groggiest stretch",
    "es": "La cafeína justo al despertar ayuda a la alerta, pero tarda 20–30 minutos en empezar a actuar, así que no puede cubrir el primer tramo, el más aturdido",
    "fr": "La caféine juste après le réveil aide la vigilance, mais il faut 20 à 30 minutes pour qu'elle agisse, donc elle ne couvre pas la première phase, la plus engourdie",
    "it": "La caffeina subito dopo il risveglio aiuta la vigilanza, ma occorrono 20–30 minuti perché inizi ad agire, quindi non può coprire il primo tratto, quello più intontito",
    "ja": "起きてすぐのカフェインは目覚めを助けますが、効き始めるまで20〜30分かかるため、最初の最もぼんやりする時間帯は避けられません",
    "ko": "깬 직후의 카페인은 각성에 도움이 되지만, 효과가 나타나기까지 20~30분이 걸리므로 가장 멍한 처음 시간대는 피할 수 없습니다",
    "pt": "A cafeína logo ao acordar ajuda o estado de alerta, mas leva 20–30 minutos para começar a agir, então não cobre o primeiro trecho, o mais atordoado",
    "zh": "醒后立即摄入咖啡因有助于清醒，但需要20〜30分钟才开始起效，因此无法覆盖最初最昏沉的时段",
    "zht": "醒後立即攝入咖啡因有助於清醒，但需要20〜30分鐘才開始起效，因此無法覆蓋最初最昏沉的時段"
   }
  },
  {
   "lvl": 2,
   "src": "Hilditch & McHill (2019), Nature and Science of Sleep — sleep inertia review",
   "text": {
    "de": "Helles Licht direkt nach dem Aufwachen soll Berichten zufolge das Wachheitsgefühl verbessern, aber die Studien sind uneins, ob es auch die tatsächliche Leistungsfähigkeit verbessert",
    "en": "Bright light right after waking has been reported to improve how awake people feel, but studies disagree on whether it also improves actual performance",
    "es": "Se ha informado que la luz intensa justo al despertar mejora la sensación de estar despierto, pero los estudios difieren sobre si también mejora el rendimiento real",
    "fr": "Une lumière vive juste après le réveil améliorerait la sensation d'éveil selon certains rapports, mais les études divergent sur l'amélioration des performances réelles",
    "it": "È stato riportato che la luce intensa subito dopo il risveglio migliora la sensazione di essere svegli, ma gli studi divergono sul fatto che migliori anche le prestazioni reali",
    "ja": "起きてすぐ明るい光を浴びると「目覚めた感じ」が改善した報告がありますが、実際の作業能力まで改善するかは研究によって結果が分かれています",
    "ko": "깬 직후 밝은 빛을 쬐면 '깬 느낌'이 개선되었다는 보고가 있지만, 실제 작업 능력까지 개선되는지는 연구마다 결과가 엇갈립니다",
    "pt": "Há relatos de que a luz intensa logo ao acordar melhora a sensação de estar acordado, mas os estudos divergem sobre se também melhora o desempenho real",
    "zh": "有报告称醒后立即接触强光能改善“清醒感”，但是否同时改善实际作业能力，研究结果并不一致",
    "zht": "有報告稱醒後立即接觸強光能改善「清醒感」，但是否同時改善實際作業能力，研究結果並不一致"
   }
  },
  {
   "lvl": 2,
   "src": "Small study of face washing after naps (reported in the 2019 sleep inertia review)",
   "text": {
    "de": "Eine kleine Studie fand, dass Gesichtwaschen mit kaltem Wasser die Schläfrigkeit kurzzeitig verringerte. Die Wirkung ist jedoch vorübergehend, und es gibt keinen Beleg, dass es Kaffee ersetzen kann",
    "en": "A small study found that washing the face with cold water briefly lessened sleepiness. The effect is temporary, though, and there is no evidence that it can replace coffee",
    "es": "Un estudio pequeño encontró que lavarse la cara con agua fría redujo brevemente la somnolencia. Sin embargo, el efecto es temporal y no hay evidencia de que pueda sustituir al café",
    "fr": "Une petite étude a trouvé que se laver le visage à l'eau froide réduisait brièvement la somnolence. L'effet est toutefois temporaire et rien ne prouve qu'il puisse remplacer le café",
    "it": "Un piccolo studio ha rilevato che lavarsi il viso con acqua fredda riduce brevemente la sonnolenza. L'effetto è però temporaneo e non ci sono prove che possa sostituire il caffè",
    "ja": "冷たい水で顔を洗うと、一時的に眠気が軽くなったという小規模な研究があります。ただし効果は一時的で、「コーヒーの代わりになる」ほどの根拠はありません",
    "ko": "찬물로 얼굴을 씻으면 일시적으로 졸음이 가벼워졌다는 소규모 연구가 있습니다. 다만 효과는 일시적이며, '커피를 대신할 수 있다'는 정도의 근거는 없습니다",
    "pt": "Um estudo pequeno constatou que lavar o rosto com água fria reduziu brevemente a sonolência. O efeito é temporário, porém, e não há evidência de que possa substituir o café",
    "zh": "一项小型研究发现，用冷水洗脸能短暂减轻困倦。但效果是暂时的，没有证据表明它能代替咖啡",
    "zht": "一項小型研究發現，用冷水洗臉能短暫減輕睏倦。但效果是暫時的，沒有證據表明它能代替咖啡"
   },
   "art": "cold-face"
  },
  {
   "lvl": 3,
   "src": {
    "de": "Keine klinische Evidenz gefunden (geprüft Dez. 2026)",
    "en": "No clinical evidence identified (checked Dec 2026)",
    "es": "Sin evidencia clínica identificada (revisado en dic. de 2026)",
    "fr": "Aucune preuve clinique identifiée (vérifié en déc. 2026)",
    "it": "Nessuna evidenza clinica identificata (verificato a dic. 2026)",
    "ja": "臨床的根拠なし（2026-12-27確認）",
    "ko": "임상적 근거 없음(2026년 12월 확인)",
    "pt": "Nenhuma evidência clínica identificada (verificado em dez. de 2026)",
    "zh": "未发现临床证据（2026年12月确认）",
    "zht": "未發現臨床證據（2026年12月確認）"
   },
   "text": {
    "de": "Die Behauptung, Zähneputzen mit der nicht dominanten Hand baue neue neuronale Schaltkreise und schärfe den Geist, ist weit verbreitet, aber ein Beleg dafür, dass wenige Minuten Putzen neue Schaltkreise schafft, wurde nicht gefunden",
    "en": "The claim that brushing your teeth with your non-dominant hand builds new neural circuits and sharpens the mind is widely shared, but no evidence that a couple of minutes of brushing creates new neural circuits has been identified",
    "es": "La afirmación de que cepillarse los dientes con la mano no dominante crea nuevos circuitos neuronales y agudiza la mente está muy difundida, pero no se ha identificado evidencia de que unos minutos de cepillado creen nuevos circuitos neuronales",
    "fr": "L'affirmation selon laquelle se brosser les dents avec la main non dominante crée de nouveaux circuits neuronaux et aiguise l'esprit est largement répandue, mais aucune preuve que quelques minutes de brossage créent de nouveaux circuits neuronaux n'a été identifiée",
    "it": "L'affermazione che lavarsi i denti con la mano non dominante crei nuovi circuiti neurali e renda la mente più lucida è molto diffusa, ma non è stata identificata alcuna prova che pochi minuti di spazzolamento creino nuovi circuiti neurali",
    "ja": "「利き手と逆の手で歯をみがくと新しい神経回路ができて頭が冴える」という話が広まっていますが、短時間の歯みがきで神経回路が新しくできるという根拠は確認されていません",
    "ko": "'주로 쓰지 않는 손으로 이를 닦으면 새로운 신경 회로가 생겨 머리가 맑아진다'는 이야기가 퍼져 있지만, 짧은 시간의 양치로 신경 회로가 새로 생긴다는 근거는 확인되지 않았습니다",
    "pt": "A afirmação de que escovar os dentes com a mão não dominante cria novos circuitos neurais e aguça a mente é muito difundida, mas nenhuma evidência de que alguns minutos de escovação criem novos circuitos neurais foi identificada",
    "zh": "“用非惯用手刷牙能建立新的神经回路、让头脑清醒”的说法流传很广，但未发现短短几分钟刷牙能形成新神经回路的证据",
    "zht": "「用非慣用手刷牙能建立新的神經迴路、讓頭腦清醒」的說法流傳很廣，但未發現短短幾分鐘刷牙能形成新神經迴路的證據"
   }
  }
 ],
 "insomnia": [
  {
   "lvl": 1,
   "src": "American College of Physicians guideline (2016) — CBT-I",
   "text": {
    "de": "Die Stimuluskontrolle als Teil der KVT-I ist die Grundlage: Gehen Sie nur ins Bett, wenn Sie schläfrig sind, stehen Sie auf und wechseln Sie den Raum, wenn Sie nicht schlafen können, und nutzen Sie das Bett nur zum Schlafen",
    "en": "Stimulus control, part of CBT-I, is the foundation: go to bed only when sleepy, get up and move to another room if you cannot sleep, and use the bed only for sleep",
    "es": "El control de estímulos, parte de la TCC-I, es la base: acuéstese solo cuando tenga sueño, levántese y vaya a otra habitación si no puede dormir, y use la cama solo para dormir",
    "fr": "Le contrôle du stimulus, composante de la TCC-I, est la base : allez au lit seulement quand vous avez sommeil, levez-vous et changez de pièce si vous ne dormez pas, et réservez le lit au sommeil",
    "it": "Il controllo degli stimoli, parte della CBT-I, è la base: vada a letto solo quando ha sonno, si alzi e cambi stanza se non riesce a dormire, e usi il letto solo per dormire",
    "ja": "不眠の認知行動療法（CBT-I）の「刺激制御」が基本です。眠くなってから床に入り、横になっても眠れないときは一度起きて別の部屋で過ごし、ベッドは眠るためだけに使います",
    "ko": "불면증 인지행동치료(CBT-I)의 '자극 조절'이 기본입니다. 졸릴 때만 잠자리에 들고, 누워도 잠이 오지 않으면 일어나 다른 방에서 지내며, 침대는 잠자는 용도로만 사용하세요",
    "pt": "O controle de estímulos, parte da TCC-I, é a base: vá para a cama só quando estiver com sono, levante-se e vá para outro cômodo se não conseguir dormir, e use a cama apenas para dormir",
    "zh": "失眠认知行为疗法（CBT-I）中的“刺激控制”是基础：只在困倦时上床，躺下仍睡不着就起床到别的房间，床只用来睡觉",
    "zht": "失眠認知行為療法（CBT-I）中的「刺激控制」是基礎：只在睏倦時上床，躺下仍睡不著就起床到別的房間，床只用來睡覺"
   }
  },
  {
   "lvl": 1,
   "src": "American College of Physicians guideline (2016) — CBT-I",
   "text": {
    "de": "Jeden Tag zur gleichen Zeit aufzustehen ist die Grundlage für einen stabilen Schlafrhythmus. Auch wenn die Zubettgehzeit schwankt, halten Sie zuerst die Aufstehzeit konstant",
    "en": "Keeping the same wake-up time every day is the foundation for a stable sleep rhythm. Even if bedtime shifts, keep the rising time fixed first",
    "es": "Levantarse a la misma hora cada día es la base de un ritmo de sueño estable. Aunque la hora de acostarse varíe, mantenga primero fija la de levantarse",
    "fr": "Se lever à la même heure chaque jour est la base d'un rythme de sommeil stable. Même si l'heure du coucher varie, gardez d'abord fixe l'heure du lever",
    "it": "Svegliarsi alla stessa ora ogni giorno è la base di un ritmo del sonno stabile. Anche se l'ora di coricarsi varia, mantenga prima fissa quella della sveglia",
    "ja": "起きる時刻を毎日そろえることが、眠りのリズムを整える土台です。寝る時刻がずれても、まず起床時刻を一定に保ちます",
    "ko": "매일 같은 시간에 일어나는 것이 수면 리듬을 정돈하는 토대입니다. 자는 시간이 흔들려도 먼저 기상 시간을 일정하게 유지하세요",
    "pt": "Acordar no mesmo horário todos os dias é a base de um ritmo de sono estável. Mesmo que o horário de deitar varie, mantenha primeiro fixo o de acordar",
    "zh": "每天在同一时间起床是稳定睡眠节律的基础。即使就寝时间有波动，也先保持起床时间固定",
    "zht": "每天在同一時間起床是穩定睡眠節律的基礎。即使就寢時間有波動，也先保持起床時間固定"
   }
  },
  {
   "lvl": 2,
   "src": "American Academy of Sleep Medicine — sleep hygiene education",
   "text": {
    "de": "Schlafhygiene — Koffein ab dem Nachmittag meiden, kurze und frühe Nickerchen, Bildschirme und helles Licht vor dem Zubettgehen begrenzen — hilft, aber ihre Wirkung allein gilt als begrenzt",
    "en": "Sleep hygiene — avoiding caffeine from the afternoon, keeping naps short and early, and limiting screens and bright light before bed — helps, but on its own its effect is considered limited",
    "es": "La higiene del sueño —evitar la cafeína desde la tarde, siestas cortas y tempranas, y limitar pantallas y luz intensa antes de acostarse— ayuda, pero por sí sola su efecto se considera limitado",
    "fr": "L'hygiène du sommeil — éviter la caféine dès l'après-midi, des siestes courtes et tôt, limiter écrans et lumière vive avant le coucher — aide, mais son effet seul est considéré comme limité",
    "it": "L'igiene del sonno — evitare la caffeina dal pomeriggio, pisolini brevi e presto, limitare schermi e luce intensa prima di dormire — aiuta, ma da sola il suo effetto è considerato limitato",
    "ja": "夕方以降のカフェインを避ける、昼寝は短く早い時間に、寝る前の画面と明るい光を控える、といった睡眠衛生は助けになりますが、それだけを単独で行っても効果は限定的とされています",
    "ko": "오후 이후 카페인 피하기, 낮잠은 짧고 이른 시간에, 자기 전 화면과 밝은 빛 줄이기 같은 수면 위생은 도움이 되지만, 그것만으로는 효과가 제한적이라고 여겨집니다",
    "pt": "A higiene do sono — evitar cafeína a partir da tarde, cochilos curtos e cedo, limitar telas e luz forte antes de deitar — ajuda, mas sozinha seu efeito é considerado limitado",
    "zh": "睡眠卫生——下午起避免咖啡因、午睡短而早、睡前减少屏幕和强光——有帮助，但单独实行时效果被认为有限",
    "zht": "睡眠衛生——下午起避免咖啡因、午睡短而早、睡前減少螢幕和強光——有幫助，但單獨實行時效果被認為有限"
   }
  },
  {
   "lvl": 3,
   "src": {
    "de": "Keine klinische Evidenz gefunden (geprüft Dez. 2026)",
    "en": "No clinical evidence identified (checked Dec 2026)",
    "es": "Sin evidencia clínica identificada (revisado en dic. de 2026)",
    "fr": "Aucune preuve clinique identifiée (vérifié en déc. 2026)",
    "it": "Nessuna evidenza clinica identificata (verificato a dic. 2026)",
    "ja": "臨床的根拠なし（2026-12-27確認）",
    "ko": "임상적 근거 없음(2026년 12월 확인)",
    "pt": "Nenhuma evidência clínica identificada (verificado em dez. de 2026)",
    "zh": "未发现临床证据（2026年12月确认）",
    "zht": "未發現臨床證據（2026年12月確認）"
   },
   "text": {
    "de": "Die Behauptung, 60 Sekunden lang wiederholt zu blinzeln helfe beim Einschlafen, ist weit verbreitet, aber ein klinischer Beleg dafür wurde nicht gefunden",
    "en": "The claim that blinking repeatedly for 60 seconds makes you fall asleep is widely shared, but no clinical evidence that it helps you fall asleep has been identified",
    "es": "La afirmación de que parpadear repetidamente durante 60 segundos ayuda a dormirse está muy difundida, pero no se ha identificado evidencia clínica de que ayude a conciliar el sueño",
    "fr": "L'affirmation selon laquelle cligner des yeux pendant 60 secondes aide à s'endormir est largement répandue, mais aucune preuve clinique qu'elle aide à s'endormir n'a été identifiée",
    "it": "L'affermazione che sbattere le palpebre per 60 secondi faccia addormentare è molto diffusa, ma non è stata identificata alcuna evidenza clinica che aiuti a prendere sonno",
    "ja": "「60秒まばたきを繰り返すと眠れる」という方法が広まっていますが、眠りに入りやすくなるという臨床的な根拠は確認されていません",
    "ko": "'60초 동안 눈을 깜빡이면 잠들 수 있다'는 방법이 퍼져 있지만, 잠드는 데 도움이 된다는 임상적 근거는 확인되지 않았습니다",
    "pt": "A afirmação de que piscar repetidamente por 60 segundos faz adormecer é muito difundida, mas nenhuma evidência clínica de que ajude a adormecer foi identificada",
    "zh": "“反复眨眼60秒就能睡着”的说法流传很广，但未发现其有助于入睡的临床证据",
    "zht": "「反覆眨眼60秒就能睡著」的說法流傳很廣，但未發現其有助於入睡的臨床證據"
   }
  }
 ],
 "palpitations": [
  {
   "lvl": 1,
   "src": "REVERT trial (Lancet 2015); ACC/AHA/HRS SVT guideline",
   "text": {
    "de": "Bei Herzrasen, das plötzlich beginnt und schnell und regelmäßig schlägt, werden Vagusmanöver (Valsalva-Manöver: Pressen bei angehaltenem Atem) auch in der Medizin zuerst eingesetzt. In einer Studie stellte die modifizierte Version (flach hinlegen und Beine direkt nach dem Pressen hochlagern) bei etwa 43 % den normalen Rhythmus wieder her. Bei Brustschmerzen, Atemnot oder Ohnmachtsgefühl gilt jedoch: zuerst ärztliche Hilfe oder Notfallberatung suchen, statt es zu versuchen",
    "en": "For palpitations that start suddenly and beat fast and regularly, vagal manoeuvres (the Valsalva manoeuvre: bearing down while holding your breath) are used first in medical care. In a trial, the modified version (lying flat with legs raised right after straining) restored normal rhythm in about 43%. But if there is chest pain, breathlessness or a feeling of fainting, seek care or emergency advice first rather than trying this",
    "es": "Para las palpitaciones que comienzan de repente y laten rápido y con regularidad, las maniobras vagales (maniobra de Valsalva: hacer fuerza conteniendo la respiración) se usan primero en la atención médica. En un ensayo, la versión modificada (tumbarse con las piernas elevadas justo después del esfuerzo) restauró el ritmo normal en aproximadamente el 43%. Pero si hay dolor en el pecho, dificultad para respirar o sensación de desmayo, busque atención o consejo de urgencia primero en lugar de intentarlo",
    "fr": "Pour des palpitations qui commencent soudainement et battent vite et régulièrement, les manœuvres vagales (manœuvre de Valsalva : pousser en retenant son souffle) sont utilisées en premier dans les soins médicaux. Dans un essai, la version modifiée (s'allonger jambes surélevées juste après l'effort) a restauré le rythme normal chez environ 43 % des cas. Mais en cas de douleur thoracique, d'essoufflement ou de sensation d'évanouissement, consultez ou demandez un avis d'urgence avant d'essayer",
    "it": "Per le palpitazioni che iniziano all'improvviso e battono veloci e regolari, le manovre vagali (manovra di Valsalva: spingere trattenendo il respiro) sono usate per prime anche in ambito medico. In uno studio, la versione modificata (sdraiarsi con le gambe sollevate subito dopo lo sforzo) ha ripristinato il ritmo normale in circa il 43% dei casi. Ma se ci sono dolore al petto, fiato corto o sensazione di svenimento, cerchi assistenza o consiglio urgente prima di provarla",
    "ja": "急に始まった速く規則的な動悸には、迷走神経を刺激する方法（バルサルバ法：息をこらえて強くいきむ）が医療現場でも最初に行われます。改良型（いきんだ直後に仰向けで脚を上げる）では試験で約43%が正常なリズムに戻りました。ただし胸の痛み・息苦しさ・失神しそうな感じがあれば、試すより先に受診・救急相談を優先してください",
    "ko": "갑자기 시작된 빠르고 규칙적인 두근거림에는 미주신경을 자극하는 방법(발살바법: 숨을 참으며 강하게 힘을 주는 것)이 의료 현장에서도 먼저 시행됩니다. 개량형(힘을 준 직후 누워서 다리를 올리는 방식)은 시험에서 약 43%가 정상 리듬으로 돌아왔습니다. 다만 가슴 통증·호흡 곤란·실신할 것 같은 느낌이 있으면 시도보다 먼저 진료·응급 상담을 우선하세요",
    "pt": "Para palpitações que começam de repente e batem rápido e regularmente, as manobras vagais (manobra de Valsalva: fazer força prendendo a respiração) são usadas primeiro no atendimento médico. Em um ensaio, a versão modificada (deitar-se com as pernas elevadas logo após o esforço) restaurou o ritmo normal em cerca de 43%. Mas se houver dor no peito, falta de ar ou sensação de desmaio, procure atendimento ou orientação de emergência primeiro, em vez de tentar",
    "zh": "对于突然开始、又快又规则的心悸，刺激迷走神经的方法（瓦尔萨尔瓦动作：屏气用力）在医疗中也会首先使用。改良版（用力后立即平躺并抬高双腿）在一项试验中使约43%的人恢复正常节律。但如果伴有胸痛、呼吸困难或快要晕倒的感觉，请优先就医或咨询急救，而不是先尝试此法",
    "zht": "對於突然開始、又快又規則的心悸，刺激迷走神經的方法（瓦爾薩爾瓦動作：屏氣用力）在醫療中也會首先使用。改良版（用力後立即平躺並抬高雙腿）在一項試驗中使約43%的人恢復正常節律。但如果伴有胸痛、呼吸困難或快要暈倒的感覺，請優先就醫或諮詢急救，而不是先嘗試此法"
   },
   "art": "valsalva-legs"
  },
  {
   "lvl": 2,
   "src": "2019 ESC Guidelines on supraventricular tachycardia",
   "text": {
    "de": "Kaltes Wasser oder ein kaltes Tuch im Gesicht (ein Vagusmanöver über den Tauchreflex) wird ebenfalls in der Medizin eingesetzt, die berichteten Erfolgsraten bei Erwachsenen sind jedoch niedrig (unter 20 %)",
    "en": "Applying cold water or a cold towel to the face (a vagal manoeuvre using the diving reflex) is also used in medicine, but reported success rates in adults are low (under 20%)",
    "es": "Aplicar agua fría o una toalla fría en la cara (una maniobra vagal que usa el reflejo de inmersión) también se usa en medicina, pero las tasas de éxito informadas en adultos son bajas (menos del 20%)",
    "fr": "Appliquer de l'eau froide ou une serviette froide sur le visage (manœuvre vagale utilisant le réflexe de plongée) est aussi utilisé en médecine, mais les taux de réussite rapportés chez l'adulte sont faibles (moins de 20 %)",
    "it": "Applicare acqua fredda o un asciugamano freddo sul viso (una manovra vagale che usa il riflesso di immersione) è usato anche in medicina, ma i tassi di successo riportati negli adulti sono bassi (meno del 20%)",
    "ja": "冷たい水に顔をつける・冷たいタオルを顔に当てる方法（潜水反射を使う迷走神経刺激）も医療で使われることがありますが、成人での成功率は低め（2割未満）と報告されています",
    "ko": "찬물에 얼굴을 담그거나 차가운 수건을 얼굴에 대는 방법(잠수 반사를 이용하는 미주신경 자극)도 의료에서 사용되지만, 성인에서의 성공률은 낮게(2할 미만) 보고되고 있습니다",
    "pt": "Aplicar água fria ou uma toalha fria no rosto (uma manobra vagal que usa o reflexo de mergulho) também é usado na medicina, mas as taxas de sucesso relatadas em adultos são baixas (menos de 20%)",
    "zh": "把冷水或冷毛巾敷在脸上（利用潜水反射的迷走神经刺激）也在医疗中使用，但据报道成人的成功率较低（不到20%）",
    "zht": "把冷水或冷毛巾敷在臉上（利用潛水反射的迷走神經刺激）也在醫療中使用，但據報道成人的成功率較低（不到20%）"
   },
   "art": "cold-face"
  },
  {
   "lvl": 2,
   "src": "NHS — Heart palpitations; Mayo Clinic",
   "text": {
    "de": "Koffein, Alkohol, Nikotin, Schlafmangel und starker Stress können Herzrasen auslösen. Die für Sie zutreffenden Auslöser zu verringern hilft, Wiederholungen vorzubeugen",
    "en": "Caffeine, alcohol, nicotine, lack of sleep and strong stress can trigger palpitations. Reducing the ones that apply to you helps prevent recurrences",
    "es": "La cafeína, el alcohol, la nicotina, la falta de sueño y el estrés intenso pueden desencadenar palpitaciones. Reducir los que le afecten ayuda a prevenir que se repitan",
    "fr": "La caféine, l'alcool, la nicotine, le manque de sommeil et un stress intense peuvent déclencher des palpitations. Réduire ceux qui vous concernent aide à éviter les récidives",
    "it": "Caffeina, alcol, nicotina, mancanza di sonno e stress intenso possono scatenare le palpitazioni. Ridurre quelli che la riguardano aiuta a prevenire le ricorrenze",
    "ja": "カフェイン、アルコール、ニコチン、睡眠不足、強いストレスは動悸のきっかけになります。思い当たるものを減らすことが再発を防ぐ助けになります",
    "ko": "카페인, 알코올, 니코틴, 수면 부족, 강한 스트레스는 두근거림의 계기가 됩니다. 해당되는 것을 줄이는 것이 재발 방지에 도움이 됩니다",
    "pt": "Cafeína, álcool, nicotina, falta de sono e estresse intenso podem desencadear palpitações. Reduzir os que se aplicam a você ajuda a prevenir recorrências",
    "zh": "咖啡因、酒精、尼古丁、睡眠不足和强烈压力都可能诱发心悸。减少与自己相关的诱因有助于防止复发",
    "zht": "咖啡因、酒精、尼古丁、睡眠不足和強烈壓力都可能誘發心悸。減少與自己相關的誘因有助於防止復發"
   }
  },
  {
   "lvl": 2,
   "src": "Cell Reports Medicine (2023) — slow breathing study",
   "text": {
    "de": "Wenn Herzrasen mit Angst einhergeht, wurde in einer kleinen Studie berichtet, dass langsames Atmen mit längerem Ausatmen hilft, sich ruhiger zu fühlen. Hat das Herzrasen selbst eine Herzursache, ist eine separate ärztliche Abklärung nötig",
    "en": "When palpitations come with anxiety, slow breathing with a longer exhale has been reported in a small study to help you feel calmer. If the palpitations themselves have a heart-related cause, that needs separate medical evaluation",
    "es": "Cuando las palpitaciones vienen acompañadas de ansiedad, se ha informado en un estudio pequeño que la respiración lenta con una espiración más larga ayuda a sentirse más tranquilo. Si las palpitaciones en sí tienen una causa cardíaca, eso requiere una evaluación médica aparte",
    "fr": "Lorsque les palpitations s'accompagnent d'anxiété, une petite étude a rapporté que la respiration lente avec une expiration plus longue aide à se sentir plus calme. Si les palpitations elles-mêmes ont une cause cardiaque, une évaluation médicale séparée est nécessaire",
    "it": "Quando le palpitazioni si accompagnano ad ansia, un piccolo studio ha riportato che la respirazione lenta con espirazione più lunga aiuta a sentirsi più calmi. Se le palpitazioni stesse hanno una causa cardiaca, serve una valutazione medica separata",
    "ja": "不安に伴ってドキドキする場合は、吐く息を長くするゆっくりした呼吸で気持ちが落ち着くことが小規模な試験で報告されています。動悸そのものの原因が心臓にある場合は別途受診が必要です",
    "ko": "불안과 함께 두근거릴 경우에는 내쉬는 숨을 길게 하는 느린 호흡으로 마음이 가라앉는다는 것이 소규모 시험에서 보고되었습니다. 두근거림 자체의 원인이 심장에 있는 경우에는 별도의 진료가 필요합니다",
    "pt": "Quando as palpitações vêm com ansiedade, um estudo pequeno relatou que a respiração lenta com expiração mais longa ajuda a se sentir mais calmo. Se as próprias palpitações tiverem uma causa cardíaca, isso precisa de avaliação médica separada",
    "zh": "当心悸伴随焦虑时，一项小型研究报告称，延长呼气的缓慢呼吸有助于平静心情。如果心悸本身源于心脏原因，则需要另行就医评估",
    "zht": "當心悸伴隨焦慮時，一項小型研究報告稱，延長呼氣的緩慢呼吸有助於平靜心情。如果心悸本身源於心臟原因，則需要另行就醫評估"
   },
   "art": "slow-breathing"
  }
 ],
 "sleepy": [
  {
   "lvl": 1,
   "src": "Brooks & Lack (2006); nap research reviews",
   "text": {
    "de": "Ein kurzes Nickerchen (etwa 10–20 Minuten) verringert Studien zufolge die Schläfrigkeit. Deutlich längeres Schlafen verstärkt die Benommenheit beim Aufwachen (Schlafträgheit)",
    "en": "A short nap (about 10–20 minutes) has been shown in studies to reduce sleepiness. Sleeping much longer increases grogginess on waking (sleep inertia)",
    "es": "Una siesta corta (unos 10–20 minutos) ha demostrado en estudios que reduce la somnolencia. Dormir mucho más aumenta el aturdimiento al despertar (inercia del sueño)",
    "fr": "Une sieste courte (environ 10 à 20 minutes) réduit la somnolence selon les études. Dormir beaucoup plus longtemps augmente l'engourdissement au réveil (inertie du sommeil)",
    "it": "Un pisolino breve (circa 10–20 minuti) ha dimostrato negli studi di ridurre la sonnolenza. Dormire molto più a lungo aumenta l'intontimento al risveglio (inerzia del sonno)",
    "ja": "短い昼寝（10〜20分程度）は眠気を減らすことが研究で示されています。長く寝すぎると起きたあとのぼんやり感（睡眠慣性）が強くなります",
    "ko": "짧은 낮잠(약 10~20분)은 졸음을 줄이는 것으로 연구에서 나타났습니다. 너무 오래 자면 깬 뒤의 멍함(수면 관성)이 강해집니다",
    "pt": "Um cochilo curto (cerca de 10–20 minutos) demonstrou em estudos reduzir a sonolência. Dormir muito mais aumenta a sensação de atordoamento ao acordar (inércia do sono)",
    "zh": "研究表明，短暂小睡（约10〜20分钟）能减轻困倦。睡得太久会加重醒后的昏沉感（睡眠惯性）",
    "zht": "研究表明，短暫小睡（約10〜20分鐘）能減輕睏倦。睡得太久會加重醒後的昏沉感（睡眠慣性）"
   }
  },
  {
   "lvl": 1,
   "src": "Systematic reviews of caffeine and alertness",
   "text": {
    "de": "Die wachmachende Wirkung von Koffein ist gut belegt, aber sie setzt erst nach 20–30 Minuten ein. Wenn Sie mindestens 6 Stunden vor dem Zubettgehen kein Koffein mehr zu sich nehmen, stört es den Nachtschlaf weniger",
    "en": "Caffeine's alerting effect is well established, but it takes 20–30 minutes to start working. Finishing caffeine at least 6 hours before bedtime makes it less likely to disturb night sleep",
    "es": "El efecto estimulante de la cafeína está bien establecido, pero tarda 20–30 minutos en empezar a actuar. Terminar de consumirla al menos 6 horas antes de acostarse hace menos probable que altere el sueño nocturno",
    "fr": "L'effet stimulant de la caféine est bien établi, mais il faut 20 à 30 minutes pour qu'elle agisse. Arrêter d'en consommer au moins 6 heures avant le coucher réduit le risque de perturber le sommeil nocturne",
    "it": "L'effetto stimolante della caffeina è ben stabilito, ma occorrono 20–30 minuti perché inizi ad agire. Smettere di assumerla almeno 6 ore prima di dormire rende meno probabile che disturbi il sonno notturno",
    "ja": "カフェインは眠気を抑える効果が確立していますが、効き始めるまで20〜30分かかります。就寝の6時間以上前には摂り終えると夜の眠りを妨げにくくなります",
    "ko": "카페인의 각성 효과는 확립되어 있지만, 효과가 나타나기까지 20~30분이 걸립니다. 취침 6시간 이상 전에 섭취를 마치면 밤잠을 방해할 가능성이 줄어듭니다",
    "pt": "O efeito estimulante da cafeína é bem estabelecido, mas leva 20–30 minutos para começar a agir. Parar de consumi-la pelo menos 6 horas antes de deitar torna menos provável que perturbe o sono noturno",
    "zh": "咖啡因的提神效果已确立，但需要20〜30分钟才开始起效。在睡前至少6小时停止摄入，较不易干扰夜间睡眠",
    "zht": "咖啡因的提神效果已確立，但需要20〜30分鐘才開始起效。在睡前至少6小時停止攝入，較不易干擾夜間睡眠"
   }
  },
  {
   "lvl": 2,
   "src": "American Academy of Sleep Medicine guideline (shift work disorder)",
   "text": {
    "de": "Helles Licht wird bedingt gegen Schläfrigkeit empfohlen, die Sicherheit der Evidenz wird jedoch als niedrig eingestuft. Besonders Morgenlicht hilft, die innere Uhr zu stabilisieren",
    "en": "Bright light exposure is conditionally recommended against sleepiness, though the certainty of evidence is rated low. Morning light in particular helps anchor the body clock",
    "es": "La exposición a luz intensa se recomienda condicionalmente contra la somnolencia, aunque la certeza de la evidencia se califica de baja. La luz de la mañana, en particular, ayuda a fijar el reloj corporal",
    "fr": "L'exposition à une lumière vive est recommandée sous conditions contre la somnolence, bien que le niveau de preuve soit jugé faible. La lumière du matin, en particulier, aide à régler l'horloge interne",
    "it": "L'esposizione a luce intensa è raccomandata con riserva contro la sonnolenza, ma la certezza delle prove è valutata bassa. La luce del mattino, in particolare, aiuta a regolare l'orologio biologico",
    "ja": "明るい光を浴びることは眠気対策として条件付きで勧められていますが、証拠の確実性は低いと評価されています。特に朝の光は体内リズムを整える助けになります",
    "ko": "밝은 빛을 쬐는 것은 졸음 대책으로 조건부로 권고되지만, 근거의 확실성은 낮게 평가됩니다. 특히 아침 빛은 체내 리듬을 정돈하는 데 도움이 됩니다",
    "pt": "A exposição à luz intensa é condicionalmente recomendada contra a sonolência, embora a certeza da evidência seja considerada baixa. A luz da manhã, em particular, ajuda a ajustar o relógio biológico",
    "zh": "接触强光被有条件地推荐用于对抗困倦，但证据确定性被评为低。尤其是晨光有助于稳定生物钟",
    "zht": "接觸強光被有條件地推薦用於對抗睏倦，但證據確定性被評為低。尤其是晨光有助於穩定生理時鐘"
   }
  }
 ]
};
