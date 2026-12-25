window.ATLAS_DATA = {
 "meta": {
  "source": "TotalSegmentator dataset (small subset v2.0.1), subject s0812: CT volume + anatomical structure segmentations, University Hospital Basel (Wasserthal et al.)",
  "license": "CC BY 4.0",
  "url": "https://doi.org/10.5281/zenodo.10047263",
  "accessed": "2026-12-24",
  "subject": "s0812",
  "voxelMm": 1.5,
  "volumeShape": [
   328,
   328,
   549
  ],
  "orientation": "axial, radiological convention (patient right on image left, anterior up); depth = cm from top of scanned volume (vertex)"
 },
 "systems": [
  {
   "id": "bone",
   "color": "#EDE0C8",
   "names": {
    "ja": "骨格系",
    "en": "Skeletal system",
    "ko": "골격계",
    "es": "Sistema esquelético",
    "fr": "Système squelettique",
    "zh": "骨骼系统",
    "zht": "骨骼系統",
    "pt": "Sistema esquelético",
    "de": "Skelettsystem",
    "it": "Sistema scheletrico"
   }
  },
  {
   "id": "muscle",
   "color": "#A63D40",
   "names": {
    "ja": "筋系",
    "en": "Muscular system",
    "ko": "근육계",
    "es": "Sistema muscular",
    "fr": "Système musculaire",
    "zh": "肌肉系统",
    "zht": "肌肉系統",
    "pt": "Sistema muscular",
    "de": "Muskelsystem",
    "it": "Sistema muscolare"
   }
  },
  {
   "id": "organ",
   "color": "#E8873A",
   "names": {
    "ja": "臓器",
    "en": "Organs",
    "ko": "장기",
    "es": "Órganos",
    "fr": "Organes",
    "zh": "器官",
    "zht": "器官",
    "pt": "Órgãos",
    "de": "Organe",
    "it": "Organi"
   }
  },
  {
   "id": "vessel",
   "color": "#C2185B",
   "names": {
    "ja": "血管系",
    "en": "Vascular system",
    "ko": "혈관계",
    "es": "Sistema vascular",
    "fr": "Système vasculaire",
    "zh": "血管系统",
    "zht": "血管系統",
    "pt": "Sistema vascular",
    "de": "Gefäßsystem",
    "it": "Sistema vascolare"
   }
  },
  {
   "id": "nerve",
   "color": "#FFD23F",
   "names": {
    "ja": "神経系",
    "en": "Nervous system",
    "ko": "신경계",
    "es": "Sistema nervioso",
    "fr": "Système nerveux",
    "zh": "神经系统",
    "zht": "神經系統",
    "pt": "Sistema nervoso",
    "de": "Nervensystem",
    "it": "Sistema nervoso"
   }
  }
 ],
 "layers": [
  {
   "id": "01",
   "zIndex": 535,
   "depth": 1.9,
   "img": "atlas-assets/slices/01.webp",
   "overlays": {
    "bone": "atlas-assets/masks/01-bone.webp"
   },
   "labels": [
    {
     "x": 0.515,
     "y": 0.46,
     "side": "l",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    }
   ]
  },
  {
   "id": "02",
   "zIndex": 520,
   "depth": 4.2,
   "img": "atlas-assets/slices/02.webp",
   "overlays": {
    "organ": "atlas-assets/masks/02-organ.webp",
    "bone": "atlas-assets/masks/02-bone.webp"
   },
   "labels": [
    {
     "x": 0.515,
     "y": 0.465,
     "side": "l",
     "system": "organ",
     "structure": "brain",
     "names": {
      "ja": "脳",
      "en": "Brain",
      "ko": "뇌",
      "es": "Encéfalo",
      "fr": "Encéphale",
      "zh": "脑",
      "zht": "腦",
      "pt": "Encéfalo",
      "de": "Gehirn",
      "it": "Encefalo"
     }
    },
    {
     "x": 0.514,
     "y": 0.47,
     "side": "l",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    }
   ]
  },
  {
   "id": "03",
   "zIndex": 505,
   "depth": 6.5,
   "img": "atlas-assets/slices/03.webp",
   "overlays": {
    "organ": "atlas-assets/masks/03-organ.webp",
    "bone": "atlas-assets/masks/03-bone.webp"
   },
   "labels": [
    {
     "x": 0.517,
     "y": 0.47,
     "side": "l",
     "system": "organ",
     "structure": "brain",
     "names": {
      "ja": "脳",
      "en": "Brain",
      "ko": "뇌",
      "es": "Encéfalo",
      "fr": "Encéphale",
      "zh": "脑",
      "zht": "腦",
      "pt": "Encéfalo",
      "de": "Gehirn",
      "it": "Encefalo"
     }
    },
    {
     "x": 0.516,
     "y": 0.467,
     "side": "l",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    }
   ]
  },
  {
   "id": "04",
   "zIndex": 490,
   "depth": 8.7,
   "img": "atlas-assets/slices/04.webp",
   "overlays": {
    "organ": "atlas-assets/masks/04-organ.webp",
    "bone": "atlas-assets/masks/04-bone.webp"
   },
   "labels": [
    {
     "x": 0.522,
     "y": 0.49,
     "side": "l",
     "system": "organ",
     "structure": "brain",
     "names": {
      "ja": "脳",
      "en": "Brain",
      "ko": "뇌",
      "es": "Encéfalo",
      "fr": "Encéphale",
      "zh": "脑",
      "zht": "腦",
      "pt": "Encéfalo",
      "de": "Gehirn",
      "it": "Encefalo"
     }
    },
    {
     "x": 0.519,
     "y": 0.483,
     "side": "l",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    }
   ]
  },
  {
   "id": "05",
   "zIndex": 475,
   "depth": 10.9,
   "img": "atlas-assets/slices/05.webp",
   "overlays": {
    "organ": "atlas-assets/masks/05-organ.webp",
    "bone": "atlas-assets/masks/05-bone.webp"
   },
   "labels": [
    {
     "x": 0.526,
     "y": 0.509,
     "side": "l",
     "system": "organ",
     "structure": "brain",
     "names": {
      "ja": "脳",
      "en": "Brain",
      "ko": "뇌",
      "es": "Encéfalo",
      "fr": "Encéphale",
      "zh": "脑",
      "zht": "腦",
      "pt": "Encéfalo",
      "de": "Gehirn",
      "it": "Encefalo"
     }
    },
    {
     "x": 0.526,
     "y": 0.477,
     "side": "l",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    }
   ]
  },
  {
   "id": "06",
   "zIndex": 460,
   "depth": 13.2,
   "img": "atlas-assets/slices/06.webp",
   "overlays": {
    "organ": "atlas-assets/masks/06-organ.webp",
    "bone": "atlas-assets/masks/06-bone.webp"
   },
   "labels": [
    {
     "x": 0.52,
     "y": 0.479,
     "side": "l",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    },
    {
     "x": 0.53,
     "y": 0.529,
     "side": "l",
     "system": "organ",
     "structure": "brain",
     "names": {
      "ja": "脳",
      "en": "Brain",
      "ko": "뇌",
      "es": "Encéfalo",
      "fr": "Encéphale",
      "zh": "脑",
      "zht": "腦",
      "pt": "Encéfalo",
      "de": "Gehirn",
      "it": "Encefalo"
     }
    }
   ]
  },
  {
   "id": "07",
   "zIndex": 445,
   "depth": 15.4,
   "img": "atlas-assets/slices/07.webp",
   "overlays": {
    "organ": "atlas-assets/masks/07-organ.webp",
    "bone": "atlas-assets/masks/07-bone.webp",
    "nerve": "atlas-assets/masks/07-nerve.webp"
   },
   "labels": [
    {
     "x": 0.507,
     "y": 0.452,
     "side": "l",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    },
    {
     "x": 0.488,
     "y": 0.543,
     "side": "r",
     "system": "organ",
     "structure": "brain",
     "names": {
      "ja": "脳",
      "en": "Brain",
      "ko": "뇌",
      "es": "Encéfalo",
      "fr": "Encéphale",
      "zh": "脑",
      "zht": "腦",
      "pt": "Encéfalo",
      "de": "Gehirn",
      "it": "Encefalo"
     }
    },
    {
     "x": 0.544,
     "y": 0.446,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_C1",
     "names": {
      "ja": "環椎（第1頸椎）",
      "en": "Atlas (first cervical vertebra)",
      "ko": "고리뼈 (제1경추)",
      "es": "Atlas (primera vértebra cervical)",
      "fr": "Atlas (première vertèbre cervicale)",
      "zh": "寰椎（第1颈椎）",
      "zht": "寰椎（第1頸椎）",
      "pt": "Atlas (primeira vértebra cervical)",
      "de": "Atlas (erster Halswirbel)",
      "it": "Atlante (prima vertebra cervicale)"
     }
    }
   ]
  },
  {
   "id": "08",
   "zIndex": 430,
   "depth": 17.7,
   "img": "atlas-assets/slices/08.webp",
   "overlays": {
    "bone": "atlas-assets/masks/08-bone.webp",
    "nerve": "atlas-assets/masks/08-nerve.webp"
   },
   "labels": [
    {
     "x": 0.486,
     "y": 0.32,
     "side": "r",
     "system": "bone",
     "structure": "skull",
     "names": {
      "ja": "頭蓋骨",
      "en": "Skull",
      "ko": "두개골",
      "es": "Cráneo",
      "fr": "Crâne",
      "zh": "颅骨",
      "zht": "顱骨",
      "pt": "Crânio",
      "de": "Schädel",
      "it": "Cranio"
     }
    },
    {
     "x": 0.533,
     "y": 0.454,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_C2",
     "names": {
      "ja": "軸椎（第2頸椎）",
      "en": "Axis (second cervical vertebra)",
      "ko": "중쇠뼈 (제2경추)",
      "es": "Axis (segunda vértebra cervical)",
      "fr": "Axis (deuxième vertèbre cervicale)",
      "zh": "枢椎（第2颈椎）",
      "zht": "樞椎（第2頸椎）",
      "pt": "Áxis (segunda vértebra cervical)",
      "de": "Axis (zweiter Halswirbel)",
      "it": "Epistrofeo (seconda vertebra cervicale)"
     }
    },
    {
     "x": 0.53,
     "y": 0.488,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    }
   ]
  },
  {
   "id": "09",
   "zIndex": 415,
   "depth": 19.9,
   "img": "atlas-assets/slices/09.webp",
   "overlays": {
    "nerve": "atlas-assets/masks/09-nerve.webp",
    "bone": "atlas-assets/masks/09-bone.webp"
   },
   "labels": [
    {
     "x": 0.532,
     "y": 0.467,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_C3",
     "names": {
      "ja": "第3頸椎",
      "en": "C3 (cervical vertebra)",
      "ko": "제3경추",
      "es": "vértebra cervical C3",
      "fr": "vertèbre cervicale C3",
      "zh": "第3颈椎",
      "zht": "第3頸椎",
      "pt": "vértebra cervical C3",
      "de": "Halswirbel C3",
      "it": "vertebra cervicale C3"
     }
    },
    {
     "x": 0.535,
     "y": 0.479,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    }
   ]
  },
  {
   "id": "10",
   "zIndex": 400,
   "depth": 22.2,
   "img": "atlas-assets/slices/10.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/10-vessel.webp",
    "nerve": "atlas-assets/masks/10-nerve.webp",
    "bone": "atlas-assets/masks/10-bone.webp"
   },
   "labels": [
    {
     "x": 0.533,
     "y": 0.473,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_C5",
     "names": {
      "ja": "第5頸椎",
      "en": "C5 (cervical vertebra)",
      "ko": "제5경추",
      "es": "vértebra cervical C5",
      "fr": "vertèbre cervicale C5",
      "zh": "第5颈椎",
      "zht": "第5頸椎",
      "pt": "vértebra cervical C5",
      "de": "Halswirbel C5",
      "it": "vertebra cervicale C5"
     }
    },
    {
     "x": 0.533,
     "y": 0.468,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_C4",
     "names": {
      "ja": "第4頸椎",
      "en": "C4 (cervical vertebra)",
      "ko": "제4경추",
      "es": "vértebra cervical C4",
      "fr": "vertèbre cervicale C4",
      "zh": "第4颈椎",
      "zht": "第4頸椎",
      "pt": "vértebra cervical C4",
      "de": "Halswirbel C4",
      "it": "vertebra cervicale C4"
     }
    },
    {
     "x": 0.536,
     "y": 0.483,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    }
   ]
  },
  {
   "id": "11",
   "zIndex": 385,
   "depth": 24.4,
   "img": "atlas-assets/slices/11.webp",
   "overlays": {
    "muscle": "atlas-assets/masks/11-muscle.webp",
    "bone": "atlas-assets/masks/11-bone.webp",
    "vessel": "atlas-assets/masks/11-vessel.webp",
    "nerve": "atlas-assets/masks/11-nerve.webp",
    "organ": "atlas-assets/masks/11-organ.webp"
   },
   "labels": [
    {
     "x": 0.534,
     "y": 0.473,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_C6",
     "names": {
      "ja": "第6頸椎",
      "en": "C6 (cervical vertebra)",
      "ko": "제6경추",
      "es": "vértebra cervical C6",
      "fr": "vertèbre cervicale C6",
      "zh": "第6颈椎",
      "zht": "第6頸椎",
      "pt": "vértebra cervical C6",
      "de": "Halswirbel C6",
      "it": "vertebra cervicale C6"
     }
    },
    {
     "x": 0.592,
     "y": 0.564,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.859,
     "y": 0.511,
     "side": "l",
     "system": "bone",
     "structure": "scapula_left",
     "names": {
      "ja": "左肩甲骨",
      "en": "Left scapula",
      "ko": "왼쪽 어깨뼈",
      "es": "Escápula izquierda",
      "fr": "Scapula gauche",
      "zh": "左肩胛骨",
      "zht": "左肩胛骨",
      "pt": "Escápula esquerda",
      "de": "Linkes Schulterblatt",
      "it": "Scapola sinistra"
     }
    },
    {
     "x": 0.505,
     "y": 0.566,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.749,
     "y": 0.475,
     "side": "l",
     "system": "bone",
     "structure": "clavicula_left",
     "names": {
      "ja": "左鎖骨",
      "en": "Left clavicle",
      "ko": "왼쪽 빗장뼈",
      "es": "Clavícula izquierda",
      "fr": "Clavicule gauche",
      "zh": "左锁骨",
      "zht": "左鎖骨",
      "pt": "Clavícula esquerda",
      "de": "Linkes Schlüsselbein",
      "it": "Clavicola sinistra"
     }
    },
    {
     "x": 0.293,
     "y": 0.523,
     "side": "r",
     "system": "bone",
     "structure": "clavicula_right",
     "names": {
      "ja": "右鎖骨",
      "en": "Right clavicle",
      "ko": "오른쪽 빗장뼈",
      "es": "Clavícula derecha",
      "fr": "Clavicule droite",
      "zh": "右锁骨",
      "zht": "右鎖骨",
      "pt": "Clavícula direita",
      "de": "Rechtes Schlüsselbein",
      "it": "Clavicola destra"
     }
    },
    {
     "x": 0.84,
     "y": 0.444,
     "side": "l",
     "system": "bone",
     "structure": "humerus_left",
     "names": {
      "ja": "左上腕骨",
      "en": "Left humerus",
      "ko": "왼쪽 위팔뼈",
      "es": "Húmero izquierdo",
      "fr": "Humérus gauche",
      "zh": "左肱骨",
      "zht": "左肱骨",
      "pt": "Úmero esquerdo",
      "de": "Linker Oberarmknochen",
      "it": "Omero sinistro"
     }
    },
    {
     "x": 0.554,
     "y": 0.523,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_C7",
     "names": {
      "ja": "第7頸椎",
      "en": "C7 (cervical vertebra)",
      "ko": "제7경추",
      "es": "vértebra cervical C7",
      "fr": "vertèbre cervicale C7",
      "zh": "第7颈椎",
      "zht": "第7頸椎",
      "pt": "vértebra cervical C7",
      "de": "Halswirbel C7",
      "it": "vertebra cervicale C7"
     }
    },
    {
     "x": 0.54,
     "y": 0.498,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    }
   ]
  },
  {
   "id": "12",
   "zIndex": 365,
   "depth": 27.4,
   "img": "atlas-assets/slices/12.webp",
   "overlays": {
    "muscle": "atlas-assets/masks/12-muscle.webp",
    "bone": "atlas-assets/masks/12-bone.webp",
    "vessel": "atlas-assets/masks/12-vessel.webp",
    "organ": "atlas-assets/masks/12-organ.webp",
    "nerve": "atlas-assets/masks/12-nerve.webp"
   },
   "labels": [
    {
     "x": 0.796,
     "y": 0.564,
     "side": "l",
     "system": "bone",
     "structure": "scapula_left",
     "names": {
      "ja": "左肩甲骨",
      "en": "Left scapula",
      "ko": "왼쪽 어깨뼈",
      "es": "Escápula izquierda",
      "fr": "Scapula gauche",
      "zh": "左肩胛骨",
      "zht": "左肩胛骨",
      "pt": "Escápula esquerda",
      "de": "Linkes Schulterblatt",
      "it": "Scapola sinistra"
     }
    },
    {
     "x": 0.839,
     "y": 0.438,
     "side": "l",
     "system": "bone",
     "structure": "humerus_left",
     "names": {
      "ja": "左上腕骨",
      "en": "Left humerus",
      "ko": "왼쪽 위팔뼈",
      "es": "Húmero izquierdo",
      "fr": "Humérus gauche",
      "zh": "左肱骨",
      "zht": "左肱骨",
      "pt": "Úmero esquerdo",
      "de": "Linker Oberarmknochen",
      "it": "Omero sinistro"
     }
    },
    {
     "x": 0.224,
     "y": 0.494,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.303,
     "y": 0.553,
     "side": "r",
     "system": "bone",
     "structure": "scapula_right",
     "names": {
      "ja": "右肩甲骨",
      "en": "Right scapula",
      "ko": "오른쪽 어깨뼈",
      "es": "Escápula derecha",
      "fr": "Scapula derecha",
      "zh": "右肩胛骨",
      "zht": "右肩胛骨",
      "pt": "Escápula direita",
      "de": "Rechtes Schulterblatt",
      "it": "Scapola destra"
     }
    },
    {
     "x": 0.515,
     "y": 0.61,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.596,
     "y": 0.604,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.547,
     "y": 0.527,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T1",
     "names": {
      "ja": "第1胸椎",
      "en": "T1 (thoracic vertebra)",
      "ko": "제1흉추",
      "es": "vértebra torácica T1",
      "fr": "vertèbre thoracique T1",
      "zh": "第1胸椎",
      "zht": "第1胸椎",
      "pt": "vértebra torácica T1",
      "de": "Brustwirbel T1",
      "it": "vertebra toracica T1"
     }
    },
    {
     "x": 0.546,
     "y": 0.562,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T2",
     "names": {
      "ja": "第2胸椎",
      "en": "T2 (thoracic vertebra)",
      "ko": "제2흉추",
      "es": "vértebra torácica T2",
      "fr": "vertèbre thoracique T2",
      "zh": "第2胸椎",
      "zht": "第2胸椎",
      "pt": "vértebra torácica T2",
      "de": "Brustwirbel T2",
      "it": "vertebra toracica T2"
     }
    },
    {
     "x": 0.515,
     "y": 0.409,
     "side": "l",
     "system": "organ",
     "structure": "thyroid_gland",
     "names": {
      "ja": "甲状腺",
      "en": "Thyroid gland",
      "ko": "갑상샘",
      "es": "Glándula tiroides",
      "fr": "Glande thyroïde",
      "zh": "甲状腺",
      "zht": "甲狀腺",
      "pt": "Glândula tireoide",
      "de": "Schilddrüse",
      "it": "Ghiandola tiroide"
     }
    },
    {
     "x": 0.548,
     "y": 0.545,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    },
    {
     "x": 0.512,
     "y": 0.409,
     "side": "l",
     "system": "organ",
     "structure": "trachea",
     "names": {
      "ja": "気管",
      "en": "Trachea",
      "ko": "기관",
      "es": "Tráquea",
      "fr": "Trachée",
      "zh": "气管",
      "zht": "氣管",
      "pt": "Traqueia",
      "de": "Luftröhre",
      "it": "Trachea"
     }
    },
    {
     "x": 0.368,
     "y": 0.455,
     "side": "r",
     "system": "bone",
     "structure": "clavicula_right",
     "names": {
      "ja": "右鎖骨",
      "en": "Right clavicle",
      "ko": "오른쪽 빗장뼈",
      "es": "Clavícula derecha",
      "fr": "Clavicule droite",
      "zh": "右锁骨",
      "zht": "右鎖骨",
      "pt": "Clavícula direita",
      "de": "Rechtes Schlüsselbein",
      "it": "Clavicola destra"
     }
    },
    {
     "x": 0.672,
     "y": 0.418,
     "side": "l",
     "system": "bone",
     "structure": "clavicula_left",
     "names": {
      "ja": "左鎖骨",
      "en": "Left clavicle",
      "ko": "왼쪽 빗장뼈",
      "es": "Clavícula izquierda",
      "fr": "Clavicule gauche",
      "zh": "左锁骨",
      "zht": "左鎖骨",
      "pt": "Clavícula esquerda",
      "de": "Linkes Schlüsselbein",
      "it": "Clavicola sinistra"
     }
    },
    {
     "x": 0.52,
     "y": 0.449,
     "side": "l",
     "system": "organ",
     "structure": "esophagus",
     "names": {
      "ja": "食道",
      "en": "Esophagus",
      "ko": "식도",
      "es": "Esófago",
      "fr": "Œsophage",
      "zh": "食管",
      "zht": "食管",
      "pt": "Esôfago",
      "de": "Speiseröhre",
      "it": "Esofago"
     }
    }
   ]
  },
  {
   "id": "13",
   "zIndex": 345,
   "depth": 30.4,
   "img": "atlas-assets/slices/13.webp",
   "overlays": {
    "muscle": "atlas-assets/masks/13-muscle.webp",
    "vessel": "atlas-assets/masks/13-vessel.webp",
    "bone": "atlas-assets/masks/13-bone.webp",
    "organ": "atlas-assets/masks/13-organ.webp",
    "nerve": "atlas-assets/masks/13-nerve.webp"
   },
   "labels": [
    {
     "x": 0.654,
     "y": 0.532,
     "side": "l",
     "system": "organ",
     "structure": "lung_upper_lobe_left",
     "names": {
      "ja": "左肺上葉",
      "en": "Left upper lobe of lung",
      "ko": "왼쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón izquierdo",
      "fr": "Lobe supérieur du poumon gauche",
      "zh": "左肺上叶",
      "zht": "左肺上葉",
      "pt": "Lobo superior do pulmão esquerdo",
      "de": "Linker oberer Lungenlappen",
      "it": "Lobo superiore del polmone sinistro"
     }
    },
    {
     "x": 0.464,
     "y": 0.549,
     "side": "r",
     "system": "organ",
     "structure": "lung_upper_lobe_right",
     "names": {
      "ja": "右肺上葉",
      "en": "Right upper lobe of lung",
      "ko": "오른쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón derecho",
      "fr": "Lobe supérieur du poumon droit",
      "zh": "右肺上叶",
      "zht": "右肺上葉",
      "pt": "Lobo superior do pulmão direito",
      "de": "Rechter oberer Lungenlappen",
      "it": "Lobo superiore del polmone destro"
     }
    },
    {
     "x": 0.294,
     "y": 0.595,
     "side": "r",
     "system": "bone",
     "structure": "scapula_right",
     "names": {
      "ja": "右肩甲骨",
      "en": "Right scapula",
      "ko": "오른쪽 어깨뼈",
      "es": "Escápula derecha",
      "fr": "Scapula derecha",
      "zh": "右肩胛骨",
      "zht": "右肩胛骨",
      "pt": "Escápula direita",
      "de": "Rechtes Schulterblatt",
      "it": "Scapola destra"
     }
    },
    {
     "x": 0.219,
     "y": 0.49,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.513,
     "y": 0.657,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.805,
     "y": 0.601,
     "side": "l",
     "system": "bone",
     "structure": "scapula_left",
     "names": {
      "ja": "左肩甲骨",
      "en": "Left scapula",
      "ko": "왼쪽 어깨뼈",
      "es": "Escápula izquierda",
      "fr": "Scapula gauche",
      "zh": "左肩胛骨",
      "zht": "左肩胛骨",
      "pt": "Escápula esquerda",
      "de": "Linkes Schulterblatt",
      "it": "Scapola sinistra"
     }
    },
    {
     "x": 0.602,
     "y": 0.647,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.553,
     "y": 0.597,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T3",
     "names": {
      "ja": "第3胸椎",
      "en": "T3 (thoracic vertebra)",
      "ko": "제3흉추",
      "es": "vértebra torácica T3",
      "fr": "vertèbre thoracique T3",
      "zh": "第3胸椎",
      "zht": "第3胸椎",
      "pt": "vértebra torácica T3",
      "de": "Brustwirbel T3",
      "it": "vertebra toracica T3"
     }
    },
    {
     "x": 0.848,
     "y": 0.399,
     "side": "l",
     "system": "bone",
     "structure": "humerus_left",
     "names": {
      "ja": "左上腕骨",
      "en": "Left humerus",
      "ko": "왼쪽 위팔뼈",
      "es": "Húmero izquierdo",
      "fr": "Humérus gauche",
      "zh": "左肱骨",
      "zht": "左肱骨",
      "pt": "Úmero esquerdo",
      "de": "Linker Oberarmknochen",
      "it": "Omero sinistro"
     }
    },
    {
     "x": 0.648,
     "y": 0.452,
     "side": "l",
     "system": "vessel",
     "structure": "subclavian_artery_left",
     "names": {
      "ja": "左鎖骨下動脈",
      "en": "Left subclavian artery",
      "ko": "왼쪽 빗장밑동맥",
      "es": "Arteria subclavia izquierda",
      "fr": "Artère subclavière gauche",
      "zh": "左锁骨下动脉",
      "zht": "左鎖骨下動脈",
      "pt": "Artéria subclávia esquerda",
      "de": "Linke Arteria subclavia",
      "it": "Arteria succlavia sinistra"
     }
    },
    {
     "x": 0.52,
     "y": 0.46,
     "side": "l",
     "system": "organ",
     "structure": "trachea",
     "names": {
      "ja": "気管",
      "en": "Trachea",
      "ko": "기관",
      "es": "Tráquea",
      "fr": "Trachée",
      "zh": "气管",
      "zht": "氣管",
      "pt": "Traqueia",
      "de": "Luftröhre",
      "it": "Trachea"
     }
    },
    {
     "x": 0.423,
     "y": 0.473,
     "side": "r",
     "system": "vessel",
     "structure": "subclavian_artery_right",
     "names": {
      "ja": "右鎖骨下動脈",
      "en": "Right subclavian artery",
      "ko": "오른쪽 빗장밑동맥",
      "es": "Arteria subclavia derecha",
      "fr": "Artère subclavière droite",
      "zh": "右锁骨下动脉",
      "zht": "右鎖骨下動脈",
      "pt": "Artéria subclávia direita",
      "de": "Rechte Arteria subclavia",
      "it": "Arteria succlavia destra"
     }
    },
    {
     "x": 0.547,
     "y": 0.541,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T2",
     "names": {
      "ja": "第2胸椎",
      "en": "T2 (thoracic vertebra)",
      "ko": "제2흉추",
      "es": "vértebra torácica T2",
      "fr": "vertèbre thoracique T2",
      "zh": "第2胸椎",
      "zht": "第2胸椎",
      "pt": "vértebra torácica T2",
      "de": "Brustwirbel T2",
      "it": "vertebra toracica T2"
     }
    },
    {
     "x": 0.436,
     "y": 0.404,
     "side": "r",
     "system": "bone",
     "structure": "clavicula_right",
     "names": {
      "ja": "右鎖骨",
      "en": "Right clavicle",
      "ko": "오른쪽 빗장뼈",
      "es": "Clavícula derecha",
      "fr": "Clavicule droite",
      "zh": "右锁骨",
      "zht": "右鎖骨",
      "pt": "Clavícula direita",
      "de": "Rechtes Schlüsselbein",
      "it": "Clavicola destra"
     }
    }
   ]
  },
  {
   "id": "14",
   "zIndex": 325,
   "depth": 33.5,
   "img": "atlas-assets/slices/14.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/14-vessel.webp",
    "muscle": "atlas-assets/masks/14-muscle.webp",
    "bone": "atlas-assets/masks/14-bone.webp",
    "organ": "atlas-assets/masks/14-organ.webp",
    "nerve": "atlas-assets/masks/14-nerve.webp"
   },
   "labels": [
    {
     "x": 0.679,
     "y": 0.526,
     "side": "l",
     "system": "organ",
     "structure": "lung_upper_lobe_left",
     "names": {
      "ja": "左肺上葉",
      "en": "Left upper lobe of lung",
      "ko": "왼쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón izquierdo",
      "fr": "Lobe supérieur du poumon gauche",
      "zh": "左肺上叶",
      "zht": "左肺上葉",
      "pt": "Lobo superior do pulmão esquerdo",
      "de": "Linker oberer Lungenlappen",
      "it": "Lobo superiore del polmone sinistro"
     }
    },
    {
     "x": 0.439,
     "y": 0.557,
     "side": "r",
     "system": "organ",
     "structure": "lung_upper_lobe_right",
     "names": {
      "ja": "右肺上葉",
      "en": "Right upper lobe of lung",
      "ko": "오른쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón derecho",
      "fr": "Lobe supérieur du poumon droit",
      "zh": "右肺上叶",
      "zht": "右肺上葉",
      "pt": "Lobo superior do pulmão direito",
      "de": "Rechter oberer Lungenlappen",
      "it": "Lobo superiore del polmone destro"
     }
    },
    {
     "x": 0.583,
     "y": 0.484,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.527,
     "y": 0.364,
     "side": "l",
     "system": "bone",
     "structure": "sternum",
     "names": {
      "ja": "胸骨",
      "en": "Sternum",
      "ko": "복장뼈",
      "es": "Esternón",
      "fr": "Sternum",
      "zh": "胸骨",
      "zht": "胸骨",
      "pt": "Esterno",
      "de": "Brustbein",
      "it": "Sterno"
     }
    },
    {
     "x": 0.52,
     "y": 0.693,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.556,
     "y": 0.601,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T4",
     "names": {
      "ja": "第4胸椎",
      "en": "T4 (thoracic vertebra)",
      "ko": "제4흉추",
      "es": "vértebra torácica T4",
      "fr": "vertèbre thoracique T4",
      "zh": "第4胸椎",
      "zht": "第4胸椎",
      "pt": "vértebra torácica T4",
      "de": "Brustwirbel T4",
      "it": "vertebra toracica T4"
     }
    },
    {
     "x": 0.608,
     "y": 0.684,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.313,
     "y": 0.663,
     "side": "r",
     "system": "bone",
     "structure": "scapula_right",
     "names": {
      "ja": "右肩甲骨",
      "en": "Right scapula",
      "ko": "오른쪽 어깨뼈",
      "es": "Escápula derecha",
      "fr": "Scapula derecha",
      "zh": "右肩胛骨",
      "zht": "右肩胛骨",
      "pt": "Escápula direita",
      "de": "Rechtes Schulterblatt",
      "it": "Scapola destra"
     }
    },
    {
     "x": 0.824,
     "y": 0.625,
     "side": "l",
     "system": "bone",
     "structure": "scapula_left",
     "names": {
      "ja": "左肩甲骨",
      "en": "Left scapula",
      "ko": "왼쪽 어깨뼈",
      "es": "Escápula izquierda",
      "fr": "Scapula gauche",
      "zh": "左肩胛骨",
      "zht": "左肩胛骨",
      "pt": "Escápula esquerda",
      "de": "Linkes Schulterblatt",
      "it": "Scapola sinistra"
     }
    },
    {
     "x": 0.194,
     "y": 0.479,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.861,
     "y": 0.369,
     "side": "l",
     "system": "bone",
     "structure": "humerus_left",
     "names": {
      "ja": "左上腕骨",
      "en": "Left humerus",
      "ko": "왼쪽 위팔뼈",
      "es": "Húmero izquierdo",
      "fr": "Humérus gauche",
      "zh": "左肱骨",
      "zht": "左肱骨",
      "pt": "Úmero esquerdo",
      "de": "Linker Oberarmknochen",
      "it": "Omero sinistro"
     }
    },
    {
     "x": 0.51,
     "y": 0.424,
     "side": "l",
     "system": "vessel",
     "structure": "brachiocephalic_vein_left",
     "names": {
      "ja": "左腕頭静脈",
      "en": "Left brachiocephalic vein",
      "ko": "왼쪽 팔머리정맥",
      "es": "Vena braquiocefálica izquierda",
      "fr": "Veine brachiocéphalique gauche",
      "zh": "左头臂静脉",
      "zht": "左頭臂靜脈",
      "pt": "Veia braquiocefálica esquerda",
      "de": "Linke Vena brachiocephalica",
      "it": "Vena brachiocefalica sinistra"
     }
    },
    {
     "x": 0.531,
     "y": 0.498,
     "side": "l",
     "system": "organ",
     "structure": "trachea",
     "names": {
      "ja": "気管",
      "en": "Trachea",
      "ko": "기관",
      "es": "Tráquea",
      "fr": "Trachée",
      "zh": "气管",
      "zht": "氣管",
      "pt": "Traqueia",
      "de": "Luftröhre",
      "it": "Trachea"
     }
    },
    {
     "x": 0.534,
     "y": 0.376,
     "side": "l",
     "system": "bone",
     "structure": "costal_cartilages",
     "names": {
      "ja": "肋軟骨",
      "en": "Costal cartilages",
      "ko": "늑연골",
      "es": "Cartílagos costales",
      "fr": "Cartilages costaux",
      "zh": "肋软骨",
      "zht": "肋軟骨",
      "pt": "Cartilagens costais",
      "de": "Rippenknorpel",
      "it": "Cartilagini costali"
     }
    }
   ]
  },
  {
   "id": "15",
   "zIndex": 305,
   "depth": 36.5,
   "img": "atlas-assets/slices/15.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/15-vessel.webp",
    "muscle": "atlas-assets/masks/15-muscle.webp",
    "bone": "atlas-assets/masks/15-bone.webp",
    "organ": "atlas-assets/masks/15-organ.webp",
    "nerve": "atlas-assets/masks/15-nerve.webp"
   },
   "labels": [
    {
     "x": 0.416,
     "y": 0.542,
     "side": "r",
     "system": "organ",
     "structure": "lung_upper_lobe_right",
     "names": {
      "ja": "右肺上葉",
      "en": "Right upper lobe of lung",
      "ko": "오른쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón derecho",
      "fr": "Lobe supérieur du poumon droit",
      "zh": "右肺上叶",
      "zht": "右肺上葉",
      "pt": "Lobo superior do pulmão direito",
      "de": "Rechter oberer Lungenlappen",
      "it": "Lobo superiore del polmone destro"
     }
    },
    {
     "x": 0.688,
     "y": 0.478,
     "side": "l",
     "system": "organ",
     "structure": "lung_upper_lobe_left",
     "names": {
      "ja": "左肺上葉",
      "en": "Left upper lobe of lung",
      "ko": "왼쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón izquierdo",
      "fr": "Lobe supérieur du poumon gauche",
      "zh": "左肺上叶",
      "zht": "左肺上葉",
      "pt": "Lobo superior do pulmão esquerdo",
      "de": "Linker oberer Lungenlappen",
      "it": "Lobo superiore del polmone sinistro"
     }
    },
    {
     "x": 0.548,
     "y": 0.469,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.61,
     "y": 0.495,
     "side": "l",
     "system": "organ",
     "structure": "heart",
     "names": {
      "ja": "心臓",
      "en": "Heart",
      "ko": "심장",
      "es": "Corazón",
      "fr": "Cœur",
      "zh": "心脏",
      "zht": "心臟",
      "pt": "Coração",
      "de": "Herz",
      "it": "Cuore"
     }
    },
    {
     "x": 0.556,
     "y": 0.659,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T6",
     "names": {
      "ja": "第6胸椎",
      "en": "T6 (thoracic vertebra)",
      "ko": "제6흉추",
      "es": "vértebra torácica T6",
      "fr": "vertèbre thoracique T6",
      "zh": "第6胸椎",
      "zht": "第6胸椎",
      "pt": "vértebra torácica T6",
      "de": "Brustwirbel T6",
      "it": "vertebra toracica T6"
     }
    },
    {
     "x": 0.52,
     "y": 0.711,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.659,
     "y": 0.635,
     "side": "l",
     "system": "organ",
     "structure": "lung_lower_lobe_left",
     "names": {
      "ja": "左肺下葉",
      "en": "Left lower lobe of lung",
      "ko": "왼쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón izquierdo",
      "fr": "Lobe inférieur du poumon gauche",
      "zh": "左肺下叶",
      "zht": "左肺下葉",
      "pt": "Lobo inferior do pulmão esquerdo",
      "de": "Linker unterer Lungenlappen",
      "it": "Lobo inferiore del polmone sinistro"
     }
    },
    {
     "x": 0.613,
     "y": 0.701,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.878,
     "y": 0.337,
     "side": "l",
     "system": "bone",
     "structure": "humerus_left",
     "names": {
      "ja": "左上腕骨",
      "en": "Left humerus",
      "ko": "왼쪽 위팔뼈",
      "es": "Húmero izquierdo",
      "fr": "Humérus gauche",
      "zh": "左肱骨",
      "zht": "左肱骨",
      "pt": "Úmero esquerdo",
      "de": "Linker Oberarmknochen",
      "it": "Omero sinistro"
     }
    },
    {
     "x": 0.174,
     "y": 0.475,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.484,
     "y": 0.486,
     "side": "r",
     "system": "vessel",
     "structure": "superior_vena_cava",
     "names": {
      "ja": "上大静脈",
      "en": "Superior vena cava",
      "ko": "위대정맥",
      "es": "Vena cava superior",
      "fr": "Veine cave supérieure",
      "zh": "上腔静脉",
      "zht": "上腔靜脈",
      "pt": "Veia cava superior",
      "de": "Obere Hohlvene",
      "it": "Vena cava superiore"
     }
    },
    {
     "x": 0.841,
     "y": 0.639,
     "side": "l",
     "system": "bone",
     "structure": "scapula_left",
     "names": {
      "ja": "左肩甲骨",
      "en": "Left scapula",
      "ko": "왼쪽 어깨뼈",
      "es": "Escápula izquierda",
      "fr": "Scapula gauche",
      "zh": "左肩胛骨",
      "zht": "左肩胛骨",
      "pt": "Escápula esquerda",
      "de": "Linkes Schulterblatt",
      "it": "Scapola sinistra"
     }
    },
    {
     "x": 0.541,
     "y": 0.529,
     "side": "l",
     "system": "organ",
     "structure": "trachea",
     "names": {
      "ja": "気管",
      "en": "Trachea",
      "ko": "기관",
      "es": "Tráquea",
      "fr": "Trachée",
      "zh": "气管",
      "zht": "氣管",
      "pt": "Traqueia",
      "de": "Luftröhre",
      "it": "Trachea"
     }
    },
    {
     "x": 0.518,
     "y": 0.326,
     "side": "l",
     "system": "bone",
     "structure": "sternum",
     "names": {
      "ja": "胸骨",
      "en": "Sternum",
      "ko": "복장뼈",
      "es": "Esternón",
      "fr": "Sternum",
      "zh": "胸骨",
      "zht": "胸骨",
      "pt": "Esterno",
      "de": "Brustbein",
      "it": "Sterno"
     }
    }
   ]
  },
  {
   "id": "16",
   "zIndex": 285,
   "depth": 39.5,
   "img": "atlas-assets/slices/16.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/16-vessel.webp",
    "organ": "atlas-assets/masks/16-organ.webp",
    "muscle": "atlas-assets/masks/16-muscle.webp",
    "bone": "atlas-assets/masks/16-bone.webp",
    "nerve": "atlas-assets/masks/16-nerve.webp"
   },
   "labels": [
    {
     "x": 0.393,
     "y": 0.516,
     "side": "r",
     "system": "organ",
     "structure": "lung_upper_lobe_right",
     "names": {
      "ja": "右肺上葉",
      "en": "Right upper lobe of lung",
      "ko": "오른쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón derecho",
      "fr": "Lobe supérieur du poumon droit",
      "zh": "右肺上叶",
      "zht": "右肺上葉",
      "pt": "Lobo superior do pulmão direito",
      "de": "Rechter oberer Lungenlappen",
      "it": "Lobo superiore del polmone destro"
     }
    },
    {
     "x": 0.703,
     "y": 0.451,
     "side": "l",
     "system": "organ",
     "structure": "lung_upper_lobe_left",
     "names": {
      "ja": "左肺上葉",
      "en": "Left upper lobe of lung",
      "ko": "왼쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón izquierdo",
      "fr": "Lobe supérieur du poumon gauche",
      "zh": "左肺上叶",
      "zht": "左肺上葉",
      "pt": "Lobo superior do pulmão esquerdo",
      "de": "Linker oberer Lungenlappen",
      "it": "Lobo superiore del polmone sinistro"
     }
    },
    {
     "x": 0.691,
     "y": 0.628,
     "side": "l",
     "system": "organ",
     "structure": "lung_lower_lobe_left",
     "names": {
      "ja": "左肺下葉",
      "en": "Left lower lobe of lung",
      "ko": "왼쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón izquierdo",
      "fr": "Lobe inférieur du poumon gauche",
      "zh": "左肺下叶",
      "zht": "左肺下葉",
      "pt": "Lobo inferior do pulmão esquerdo",
      "de": "Linker unterer Lungenlappen",
      "it": "Lobo inferiore del polmone sinistro"
     }
    },
    {
     "x": 0.432,
     "y": 0.423,
     "side": "r",
     "system": "organ",
     "structure": "lung_middle_lobe_right",
     "names": {
      "ja": "右肺中葉",
      "en": "Right middle lobe of lung",
      "ko": "오른쪽 폐 중간엽",
      "es": "Lóbulo medio del pulmón derecho",
      "fr": "Lobe moyen du poumon droit",
      "zh": "右肺中叶",
      "zht": "右肺中葉",
      "pt": "Lobo médio do pulmão direito",
      "de": "Rechter mittlerer Lungenlappen",
      "it": "Lobo medio del polmone destro"
     }
    },
    {
     "x": 0.555,
     "y": 0.479,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.464,
     "y": 0.653,
     "side": "r",
     "system": "organ",
     "structure": "lung_lower_lobe_right",
     "names": {
      "ja": "右肺下葉",
      "en": "Right lower lobe of lung",
      "ko": "오른쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón derecho",
      "fr": "Lobe inférieur du poumon droit",
      "zh": "右肺下叶",
      "zht": "右肺下葉",
      "pt": "Lobo inferior do pulmão direito",
      "de": "Rechter unterer Lungenlappen",
      "it": "Lobo inferiore del polmone destro"
     }
    },
    {
     "x": 0.555,
     "y": 0.441,
     "side": "l",
     "system": "organ",
     "structure": "heart",
     "names": {
      "ja": "心臓",
      "en": "Heart",
      "ko": "심장",
      "es": "Corazón",
      "fr": "Cœur",
      "zh": "心脏",
      "zht": "心臟",
      "pt": "Coração",
      "de": "Herz",
      "it": "Cuore"
     }
    },
    {
     "x": 0.561,
     "y": 0.633,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T7",
     "names": {
      "ja": "第7胸椎",
      "en": "T7 (thoracic vertebra)",
      "ko": "제7흉추",
      "es": "vértebra torácica T7",
      "fr": "vertèbre thoracique T7",
      "zh": "第7胸椎",
      "zht": "第7胸椎",
      "pt": "vértebra torácica T7",
      "de": "Brustwirbel T7",
      "it": "vertebra toracica T7"
     }
    },
    {
     "x": 0.519,
     "y": 0.719,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.618,
     "y": 0.709,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.56,
     "y": 0.524,
     "side": "l",
     "system": "vessel",
     "structure": "pulmonary_vein",
     "names": {
      "ja": "肺静脈",
      "en": "Pulmonary vein",
      "ko": "폐정맥",
      "es": "Vena pulmonar",
      "fr": "Veine pulmonaire",
      "zh": "肺静脉",
      "zht": "肺靜脈",
      "pt": "Veia pulmonar",
      "de": "Lungenvene",
      "it": "Vena polmonare"
     }
    },
    {
     "x": 0.148,
     "y": 0.471,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.895,
     "y": 0.31,
     "side": "l",
     "system": "bone",
     "structure": "humerus_left",
     "names": {
      "ja": "左上腕骨",
      "en": "Left humerus",
      "ko": "왼쪽 위팔뼈",
      "es": "Húmero izquierdo",
      "fr": "Humérus gauche",
      "zh": "左肱骨",
      "zht": "左肱骨",
      "pt": "Úmero esquerdo",
      "de": "Linker Oberarmknochen",
      "it": "Omero sinistro"
     }
    },
    {
     "x": 0.627,
     "y": 0.468,
     "side": "l",
     "system": "organ",
     "structure": "atrial_appendage_left",
     "names": {
      "ja": "左心耳",
      "en": "Left atrial appendage",
      "ko": "왼쪽 심방 부속기",
      "es": "Orejuela auricular izquierda",
      "fr": "Auricule gauche",
      "zh": "左心耳",
      "zht": "左心耳",
      "pt": "Apêndice atrial esquerdo",
      "de": "Linkes Herzohr",
      "it": "Aurícola sinistra"
     }
    }
   ]
  },
  {
   "id": "17",
   "zIndex": 265,
   "depth": 42.5,
   "img": "atlas-assets/slices/17.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/17-vessel.webp",
    "muscle": "atlas-assets/masks/17-muscle.webp",
    "organ": "atlas-assets/masks/17-organ.webp",
    "bone": "atlas-assets/masks/17-bone.webp",
    "nerve": "atlas-assets/masks/17-nerve.webp"
   },
   "labels": [
    {
     "x": 0.596,
     "y": 0.428,
     "side": "l",
     "system": "organ",
     "structure": "heart",
     "names": {
      "ja": "心臓",
      "en": "Heart",
      "ko": "심장",
      "es": "Corazón",
      "fr": "Cœur",
      "zh": "心脏",
      "zht": "心臟",
      "pt": "Coração",
      "de": "Herz",
      "it": "Cuore"
     }
    },
    {
     "x": 0.391,
     "y": 0.458,
     "side": "r",
     "system": "organ",
     "structure": "lung_middle_lobe_right",
     "names": {
      "ja": "右肺中葉",
      "en": "Right middle lobe of lung",
      "ko": "오른쪽 폐 중간엽",
      "es": "Lóbulo medio del pulmón derecho",
      "fr": "Lobe moyen du poumon droit",
      "zh": "右肺中叶",
      "zht": "右肺中葉",
      "pt": "Lobo médio do pulmão direito",
      "de": "Rechter mittlerer Lungenlappen",
      "it": "Lobo medio del polmone destro"
     }
    },
    {
     "x": 0.436,
     "y": 0.632,
     "side": "r",
     "system": "organ",
     "structure": "lung_lower_lobe_right",
     "names": {
      "ja": "右肺下葉",
      "en": "Right lower lobe of lung",
      "ko": "오른쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón derecho",
      "fr": "Lobe inférieur du poumon droit",
      "zh": "右肺下叶",
      "zht": "右肺下葉",
      "pt": "Lobo inferior do pulmão direito",
      "de": "Rechter unterer Lungenlappen",
      "it": "Lobo inferiore del polmone destro"
     }
    },
    {
     "x": 0.71,
     "y": 0.605,
     "side": "l",
     "system": "organ",
     "structure": "lung_lower_lobe_left",
     "names": {
      "ja": "左肺下葉",
      "en": "Left lower lobe of lung",
      "ko": "왼쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón izquierdo",
      "fr": "Lobe inférieur du poumon gauche",
      "zh": "左肺下叶",
      "zht": "左肺下葉",
      "pt": "Lobo inferior do pulmão esquerdo",
      "de": "Linker unterer Lungenlappen",
      "it": "Lobo inferiore del polmone sinistro"
     }
    },
    {
     "x": 0.736,
     "y": 0.457,
     "side": "l",
     "system": "organ",
     "structure": "lung_upper_lobe_left",
     "names": {
      "ja": "左肺上葉",
      "en": "Left upper lobe of lung",
      "ko": "왼쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón izquierdo",
      "fr": "Lobe supérieur du poumon gauche",
      "zh": "左肺上叶",
      "zht": "左肺上葉",
      "pt": "Lobo superior do pulmão esquerdo",
      "de": "Linker oberer Lungenlappen",
      "it": "Lobo superiore del polmone sinistro"
     }
    },
    {
     "x": 0.582,
     "y": 0.491,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.566,
     "y": 0.629,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T8",
     "names": {
      "ja": "第8胸椎",
      "en": "T8 (thoracic vertebra)",
      "ko": "제8흉추",
      "es": "vértebra torácica T8",
      "fr": "vertèbre thoracique T8",
      "zh": "第8胸椎",
      "zht": "第8胸椎",
      "pt": "vértebra torácica T8",
      "de": "Brustwirbel T8",
      "it": "vertebra toracica T8"
     }
    },
    {
     "x": 0.519,
     "y": 0.722,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.624,
     "y": 0.711,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.128,
     "y": 0.47,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.916,
     "y": 0.285,
     "side": "l",
     "system": "bone",
     "structure": "humerus_left",
     "names": {
      "ja": "左上腕骨",
      "en": "Left humerus",
      "ko": "왼쪽 위팔뼈",
      "es": "Húmero izquierdo",
      "fr": "Humérus gauche",
      "zh": "左肱骨",
      "zht": "左肱骨",
      "pt": "Úmero esquerdo",
      "de": "Linker Oberarmknochen",
      "it": "Omero sinistro"
     }
    },
    {
     "x": 0.512,
     "y": 0.278,
     "side": "l",
     "system": "bone",
     "structure": "sternum",
     "names": {
      "ja": "胸骨",
      "en": "Sternum",
      "ko": "복장뼈",
      "es": "Esternón",
      "fr": "Sternum",
      "zh": "胸骨",
      "zht": "胸骨",
      "pt": "Esterno",
      "de": "Brustbein",
      "it": "Sterno"
     }
    },
    {
     "x": 0.568,
     "y": 0.665,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    },
    {
     "x": 0.564,
     "y": 0.554,
     "side": "l",
     "system": "organ",
     "structure": "esophagus",
     "names": {
      "ja": "食道",
      "en": "Esophagus",
      "ko": "식도",
      "es": "Esófago",
      "fr": "Œsophage",
      "zh": "食管",
      "zht": "食管",
      "pt": "Esôfago",
      "de": "Speiseröhre",
      "it": "Esofago"
     }
    }
   ]
  },
  {
   "id": "18",
   "zIndex": 245,
   "depth": 45.5,
   "img": "atlas-assets/slices/18.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/18-vessel.webp",
    "muscle": "atlas-assets/masks/18-muscle.webp",
    "bone": "atlas-assets/masks/18-bone.webp",
    "organ": "atlas-assets/masks/18-organ.webp",
    "nerve": "atlas-assets/masks/18-nerve.webp"
   },
   "labels": [
    {
     "x": 0.392,
     "y": 0.468,
     "side": "r",
     "system": "organ",
     "structure": "liver",
     "names": {
      "ja": "肝臓",
      "en": "Liver",
      "ko": "간",
      "es": "Hígado",
      "fr": "Foie",
      "zh": "肝",
      "zht": "肝",
      "pt": "Fígado",
      "de": "Leber",
      "it": "Fegato"
     }
    },
    {
     "x": 0.619,
     "y": 0.393,
     "side": "l",
     "system": "organ",
     "structure": "heart",
     "names": {
      "ja": "心臓",
      "en": "Heart",
      "ko": "심장",
      "es": "Corazón",
      "fr": "Cœur",
      "zh": "心脏",
      "zht": "心臟",
      "pt": "Coração",
      "de": "Herz",
      "it": "Cuore"
     }
    },
    {
     "x": 0.723,
     "y": 0.567,
     "side": "l",
     "system": "organ",
     "structure": "lung_lower_lobe_left",
     "names": {
      "ja": "左肺下葉",
      "en": "Left lower lobe of lung",
      "ko": "왼쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón izquierdo",
      "fr": "Lobe inférieur du poumon gauche",
      "zh": "左肺下叶",
      "zht": "左肺下葉",
      "pt": "Lobo inferior do pulmão esquerdo",
      "de": "Linker unterer Lungenlappen",
      "it": "Lobo inferiore del polmone sinistro"
     }
    },
    {
     "x": 0.431,
     "y": 0.631,
     "side": "r",
     "system": "organ",
     "structure": "lung_lower_lobe_right",
     "names": {
      "ja": "右肺下葉",
      "en": "Right lower lobe of lung",
      "ko": "오른쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón derecho",
      "fr": "Lobe inférieur du poumon droit",
      "zh": "右肺下叶",
      "zht": "右肺下葉",
      "pt": "Lobo inferior do pulmão direito",
      "de": "Rechter unterer Lungenlappen",
      "it": "Lobo inferiore del polmone destro"
     }
    },
    {
     "x": 0.565,
     "y": 0.626,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T9",
     "names": {
      "ja": "第9胸椎",
      "en": "T9 (thoracic vertebra)",
      "ko": "제9흉추",
      "es": "vértebra torácica T9",
      "fr": "vertèbre thoracique T9",
      "zh": "第9胸椎",
      "zht": "第9胸椎",
      "pt": "vértebra torácica T9",
      "de": "Brustwirbel T9",
      "it": "vertebra toracica T9"
     }
    },
    {
     "x": 0.518,
     "y": 0.721,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.632,
     "y": 0.705,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.518,
     "y": 0.254,
     "side": "l",
     "system": "bone",
     "structure": "costal_cartilages",
     "names": {
      "ja": "肋軟骨",
      "en": "Costal cartilages",
      "ko": "늑연골",
      "es": "Cartílagos costales",
      "fr": "Cartilages costaux",
      "zh": "肋软骨",
      "zht": "肋軟骨",
      "pt": "Cartilagens costais",
      "de": "Rippenknorpel",
      "it": "Cartilagini costali"
     }
    },
    {
     "x": 0.526,
     "y": 0.471,
     "side": "l",
     "system": "vessel",
     "structure": "inferior_vena_cava",
     "names": {
      "ja": "下大静脈",
      "en": "Inferior vena cava",
      "ko": "아래대정맥",
      "es": "Vena cava inferior",
      "fr": "Veine cave inférieure",
      "zh": "下腔静脉",
      "zht": "下腔靜脈",
      "pt": "Veia cava inferior",
      "de": "Untere Hohlvene",
      "it": "Vena cava inferiore"
     }
    },
    {
     "x": 0.619,
     "y": 0.569,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.106,
     "y": 0.473,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.509,
     "y": 0.257,
     "side": "l",
     "system": "bone",
     "structure": "sternum",
     "names": {
      "ja": "胸骨",
      "en": "Sternum",
      "ko": "복장뼈",
      "es": "Esternón",
      "fr": "Sternum",
      "zh": "胸骨",
      "zht": "胸骨",
      "pt": "Esterno",
      "de": "Brustbein",
      "it": "Sterno"
     }
    },
    {
     "x": 0.771,
     "y": 0.446,
     "side": "l",
     "system": "organ",
     "structure": "lung_upper_lobe_left",
     "names": {
      "ja": "左肺上葉",
      "en": "Left upper lobe of lung",
      "ko": "왼쪽 폐 위엽",
      "es": "Lóbulo superior del pulmón izquierdo",
      "fr": "Lobe supérieur du poumon gauche",
      "zh": "左肺上叶",
      "zht": "左肺上葉",
      "pt": "Lobo superior do pulmão esquerdo",
      "de": "Linker oberer Lungenlappen",
      "it": "Lobo superiore del polmone sinistro"
     }
    },
    {
     "x": 0.579,
     "y": 0.537,
     "side": "l",
     "system": "organ",
     "structure": "esophagus",
     "names": {
      "ja": "食道",
      "en": "Esophagus",
      "ko": "식도",
      "es": "Esófago",
      "fr": "Œsophage",
      "zh": "食管",
      "zht": "食管",
      "pt": "Esôfago",
      "de": "Speiseröhre",
      "it": "Esofago"
     }
    }
   ]
  },
  {
   "id": "19",
   "zIndex": 225,
   "depth": 48.5,
   "img": "atlas-assets/slices/19.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/19-vessel.webp",
    "muscle": "atlas-assets/masks/19-muscle.webp",
    "bone": "atlas-assets/masks/19-bone.webp",
    "organ": "atlas-assets/masks/19-organ.webp",
    "nerve": "atlas-assets/masks/19-nerve.webp"
   },
   "labels": [
    {
     "x": 0.425,
     "y": 0.459,
     "side": "r",
     "system": "organ",
     "structure": "liver",
     "names": {
      "ja": "肝臓",
      "en": "Liver",
      "ko": "간",
      "es": "Hígado",
      "fr": "Foie",
      "zh": "肝",
      "zht": "肝",
      "pt": "Fígado",
      "de": "Leber",
      "it": "Fegato"
     }
    },
    {
     "x": 0.685,
     "y": 0.45,
     "side": "l",
     "system": "organ",
     "structure": "stomach",
     "names": {
      "ja": "胃",
      "en": "Stomach",
      "ko": "위",
      "es": "Estómago",
      "fr": "Estomac",
      "zh": "胃",
      "zht": "胃",
      "pt": "Estômago",
      "de": "Magen",
      "it": "Stomaco"
     }
    },
    {
     "x": 0.669,
     "y": 0.616,
     "side": "l",
     "system": "organ",
     "structure": "lung_lower_lobe_left",
     "names": {
      "ja": "左肺下葉",
      "en": "Left lower lobe of lung",
      "ko": "왼쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón izquierdo",
      "fr": "Lobe inférieur du poumon gauche",
      "zh": "左肺下叶",
      "zht": "左肺下葉",
      "pt": "Lobo inferior do pulmão esquerdo",
      "de": "Linker unterer Lungenlappen",
      "it": "Lobo inferiore del polmone sinistro"
     }
    },
    {
     "x": 0.645,
     "y": 0.699,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.566,
     "y": 0.629,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T10",
     "names": {
      "ja": "第10胸椎",
      "en": "T10 (thoracic vertebra)",
      "ko": "제10흉추",
      "es": "vértebra torácica T10",
      "fr": "vertèbre thoracique T10",
      "zh": "第10胸椎",
      "zht": "第10胸椎",
      "pt": "vértebra torácica T10",
      "de": "Brustwirbel T10",
      "it": "vertebra toracica T10"
     }
    },
    {
     "x": 0.745,
     "y": 0.589,
     "side": "l",
     "system": "organ",
     "structure": "spleen",
     "names": {
      "ja": "脾臓",
      "en": "Spleen",
      "ko": "지라",
      "es": "Bazo",
      "fr": "Rate",
      "zh": "脾",
      "zht": "脾",
      "pt": "Baço",
      "de": "Milz",
      "it": "Milza"
     }
    },
    {
     "x": 0.509,
     "y": 0.716,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.514,
     "y": 0.24,
     "side": "l",
     "system": "bone",
     "structure": "costal_cartilages",
     "names": {
      "ja": "肋軟骨",
      "en": "Costal cartilages",
      "ko": "늑연골",
      "es": "Cartílagos costales",
      "fr": "Cartilages costaux",
      "zh": "肋软骨",
      "zht": "肋軟骨",
      "pt": "Cartilagens costais",
      "de": "Rippenknorpel",
      "it": "Cartilagini costali"
     }
    },
    {
     "x": 0.471,
     "y": 0.653,
     "side": "r",
     "system": "organ",
     "structure": "lung_lower_lobe_right",
     "names": {
      "ja": "右肺下葉",
      "en": "Right lower lobe of lung",
      "ko": "오른쪽 폐 아래엽",
      "es": "Lóbulo inferior del pulmón derecho",
      "fr": "Lobe inférieur du poumon droit",
      "zh": "右肺下叶",
      "zht": "右肺下葉",
      "pt": "Lobo inferior do pulmão direito",
      "de": "Rechter unterer Lungenlappen",
      "it": "Lobo inferiore del polmone destro"
     }
    },
    {
     "x": 0.592,
     "y": 0.55,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.078,
     "y": 0.473,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.585,
     "y": 0.485,
     "side": "l",
     "system": "organ",
     "structure": "esophagus",
     "names": {
      "ja": "食道",
      "en": "Esophagus",
      "ko": "식도",
      "es": "Esófago",
      "fr": "Œsophage",
      "zh": "食管",
      "zht": "食管",
      "pt": "Esôfago",
      "de": "Speiseröhre",
      "it": "Esofago"
     }
    },
    {
     "x": 0.57,
     "y": 0.654,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    },
    {
     "x": 0.295,
     "y": 0.331,
     "side": "r",
     "system": "bone",
     "structure": "rib_right_6",
     "names": {
      "ja": "肋骨",
      "en": "Rib",
      "ko": "늑골",
      "es": "Costilla",
      "fr": "Côte",
      "zh": "肋骨",
      "zht": "肋骨",
      "pt": "Costela",
      "de": "Rippe",
      "it": "Costa"
     }
    }
   ]
  },
  {
   "id": "20",
   "zIndex": 205,
   "depth": 51.5,
   "img": "atlas-assets/slices/20.webp",
   "overlays": {
    "organ": "atlas-assets/masks/20-organ.webp",
    "vessel": "atlas-assets/masks/20-vessel.webp",
    "muscle": "atlas-assets/masks/20-muscle.webp",
    "bone": "atlas-assets/masks/20-bone.webp",
    "nerve": "atlas-assets/masks/20-nerve.webp"
   },
   "labels": [
    {
     "x": 0.397,
     "y": 0.463,
     "side": "r",
     "system": "organ",
     "structure": "liver",
     "names": {
      "ja": "肝臓",
      "en": "Liver",
      "ko": "간",
      "es": "Hígado",
      "fr": "Foie",
      "zh": "肝",
      "zht": "肝",
      "pt": "Fígado",
      "de": "Leber",
      "it": "Fegato"
     }
    },
    {
     "x": 0.63,
     "y": 0.337,
     "side": "l",
     "system": "organ",
     "structure": "stomach",
     "names": {
      "ja": "胃",
      "en": "Stomach",
      "ko": "위",
      "es": "Estómago",
      "fr": "Estomac",
      "zh": "胃",
      "zht": "胃",
      "pt": "Estômago",
      "de": "Magen",
      "it": "Stomaco"
     }
    },
    {
     "x": 0.761,
     "y": 0.593,
     "side": "l",
     "system": "organ",
     "structure": "spleen",
     "names": {
      "ja": "脾臓",
      "en": "Spleen",
      "ko": "지라",
      "es": "Bazo",
      "fr": "Rate",
      "zh": "脾",
      "zht": "脾",
      "pt": "Baço",
      "de": "Milz",
      "it": "Milza"
     }
    },
    {
     "x": 0.757,
     "y": 0.383,
     "side": "l",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.503,
     "y": 0.712,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.646,
     "y": 0.693,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.513,
     "y": 0.242,
     "side": "l",
     "system": "bone",
     "structure": "costal_cartilages",
     "names": {
      "ja": "肋軟骨",
      "en": "Costal cartilages",
      "ko": "늑연골",
      "es": "Cartílagos costales",
      "fr": "Cartilages costaux",
      "zh": "肋软骨",
      "zht": "肋軟骨",
      "pt": "Cartilagens costais",
      "de": "Rippenknorpel",
      "it": "Cartilagini costali"
     }
    },
    {
     "x": 0.452,
     "y": 0.473,
     "side": "r",
     "system": "vessel",
     "structure": "portal_vein_and_splenic_vein",
     "names": {
      "ja": "門脈",
      "en": "Portal vein",
      "ko": "문맥",
      "es": "Vena porta",
      "fr": "Veine porte",
      "zh": "门静脉",
      "zht": "門靜脈",
      "pt": "Veia porta",
      "de": "Pfortader",
      "it": "Vena porta"
     }
    },
    {
     "x": 0.572,
     "y": 0.653,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T11",
     "names": {
      "ja": "第11胸椎",
      "en": "T11 (thoracic vertebra)",
      "ko": "제11흉추",
      "es": "vértebra torácica T11",
      "fr": "vertèbre thoracique T11",
      "zh": "第11胸椎",
      "zht": "第11胸椎",
      "pt": "vértebra torácica T11",
      "de": "Brustwirbel T11",
      "it": "vertebra toracica T11"
     }
    },
    {
     "x": 0.052,
     "y": 0.468,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.571,
     "y": 0.532,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.57,
     "y": 0.648,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    },
    {
     "x": 0.501,
     "y": 0.488,
     "side": "l",
     "system": "vessel",
     "structure": "inferior_vena_cava",
     "names": {
      "ja": "下大静脈",
      "en": "Inferior vena cava",
      "ko": "아래대정맥",
      "es": "Vena cava inferior",
      "fr": "Veine cave inférieure",
      "zh": "下腔静脉",
      "zht": "下腔靜脈",
      "pt": "Veia cava inferior",
      "de": "Untere Hohlvene",
      "it": "Vena cava inferiore"
     }
    },
    {
     "x": 0.501,
     "y": 0.54,
     "side": "l",
     "system": "organ",
     "structure": "adrenal_gland_right",
     "names": {
      "ja": "右副腎",
      "en": "Right adrenal gland",
      "ko": "오른쪽 부신",
      "es": "Glándula suprarrenal derecha",
      "fr": "Glande surrénale droite",
      "zh": "右肾上腺",
      "zht": "右腎上腺",
      "pt": "Glândula suprarrenal direita",
      "de": "Rechte Nebenniere",
      "it": "Ghiandola surrenale destra"
     }
    }
   ]
  },
  {
   "id": "21",
   "zIndex": 185,
   "depth": 54.5,
   "img": "atlas-assets/slices/21.webp",
   "overlays": {
    "organ": "atlas-assets/masks/21-organ.webp",
    "vessel": "atlas-assets/masks/21-vessel.webp",
    "muscle": "atlas-assets/masks/21-muscle.webp",
    "bone": "atlas-assets/masks/21-bone.webp",
    "nerve": "atlas-assets/masks/21-nerve.webp"
   },
   "labels": [
    {
     "x": 0.329,
     "y": 0.485,
     "side": "r",
     "system": "organ",
     "structure": "liver",
     "names": {
      "ja": "肝臓",
      "en": "Liver",
      "ko": "간",
      "es": "Hígado",
      "fr": "Foie",
      "zh": "肝",
      "zht": "肝",
      "pt": "Fígado",
      "de": "Leber",
      "it": "Fegato"
     }
    },
    {
     "x": 0.535,
     "y": 0.294,
     "side": "l",
     "system": "organ",
     "structure": "stomach",
     "names": {
      "ja": "胃",
      "en": "Stomach",
      "ko": "위",
      "es": "Estómago",
      "fr": "Estomac",
      "zh": "胃",
      "zht": "胃",
      "pt": "Estômago",
      "de": "Magen",
      "it": "Stomaco"
     }
    },
    {
     "x": 0.664,
     "y": 0.373,
     "side": "l",
     "system": "organ",
     "structure": "small_bowel",
     "names": {
      "ja": "小腸",
      "en": "Small intestine",
      "ko": "작은창자",
      "es": "Intestino delgado",
      "fr": "Intestin grêle",
      "zh": "小肠",
      "zht": "小腸",
      "pt": "Intestino delgado",
      "de": "Dünndarm",
      "it": "Intestino tenue"
     }
    },
    {
     "x": 0.597,
     "y": 0.426,
     "side": "l",
     "system": "organ",
     "structure": "pancreas",
     "names": {
      "ja": "膵臓",
      "en": "Pancreas",
      "ko": "이자",
      "es": "Páncreas",
      "fr": "Pancréas",
      "zh": "胰腺",
      "zht": "胰腺",
      "pt": "Pâncreas",
      "de": "Bauchspeicheldrüse",
      "it": "Pancreas"
     }
    },
    {
     "x": 0.659,
     "y": 0.69,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.491,
     "y": 0.709,
     "side": "r",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.382,
     "y": 0.403,
     "side": "r",
     "system": "organ",
     "structure": "gallbladder",
     "names": {
      "ja": "胆嚢",
      "en": "Gallbladder",
      "ko": "쓸개",
      "es": "Vesícula biliar",
      "fr": "Vésicule biliaire",
      "zh": "胆囊",
      "zht": "膽囊",
      "pt": "Vesícula biliar",
      "de": "Gallenblase",
      "it": "Cistifellea"
     }
    },
    {
     "x": 0.752,
     "y": 0.358,
     "side": "l",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.57,
     "y": 0.635,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_T12",
     "names": {
      "ja": "第12胸椎",
      "en": "T12 (thoracic vertebra)",
      "ko": "제12흉추",
      "es": "vértebra torácica T12",
      "fr": "vertèbre thoracique T12",
      "zh": "第12胸椎",
      "zht": "第12胸椎",
      "pt": "vértebra torácica T12",
      "de": "Brustwirbel T12",
      "it": "vertebra toracica T12"
     }
    },
    {
     "x": 0.031,
     "y": 0.461,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.793,
     "y": 0.576,
     "side": "l",
     "system": "organ",
     "structure": "spleen",
     "names": {
      "ja": "脾臓",
      "en": "Spleen",
      "ko": "지라",
      "es": "Bazo",
      "fr": "Rate",
      "zh": "脾",
      "zht": "脾",
      "pt": "Baço",
      "de": "Milz",
      "it": "Milza"
     }
    },
    {
     "x": 0.574,
     "y": 0.524,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.434,
     "y": 0.27,
     "side": "r",
     "system": "bone",
     "structure": "costal_cartilages",
     "names": {
      "ja": "肋軟骨",
      "en": "Costal cartilages",
      "ko": "늑연골",
      "es": "Cartílagos costales",
      "fr": "Cartilages costaux",
      "zh": "肋软骨",
      "zht": "肋軟骨",
      "pt": "Cartilagens costais",
      "de": "Rippenknorpel",
      "it": "Cartilagini costali"
     }
    },
    {
     "x": 0.518,
     "y": 0.435,
     "side": "l",
     "system": "vessel",
     "structure": "portal_vein_and_splenic_vein",
     "names": {
      "ja": "門脈",
      "en": "Portal vein",
      "ko": "문맥",
      "es": "Vena porta",
      "fr": "Veine porte",
      "zh": "门静脉",
      "zht": "門靜脈",
      "pt": "Veia porta",
      "de": "Pfortader",
      "it": "Vena porta"
     }
    }
   ]
  },
  {
   "id": "22",
   "zIndex": 165,
   "depth": 57.5,
   "img": "atlas-assets/slices/22.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/22-vessel.webp",
    "muscle": "atlas-assets/masks/22-muscle.webp",
    "organ": "atlas-assets/masks/22-organ.webp",
    "bone": "atlas-assets/masks/22-bone.webp",
    "nerve": "atlas-assets/masks/22-nerve.webp"
   },
   "labels": [
    {
     "x": 0.458,
     "y": 0.358,
     "side": "r",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.711,
     "y": 0.51,
     "side": "l",
     "system": "organ",
     "structure": "kidney_left",
     "names": {
      "ja": "左腎臓",
      "en": "Left kidney",
      "ko": "왼쪽 콩팥",
      "es": "Riñón izquierdo",
      "fr": "Rein gauche",
      "zh": "左肾",
      "zht": "左腎",
      "pt": "Rim esquerdo",
      "de": "Linke Niere",
      "it": "Rene sinistro"
     }
    },
    {
     "x": 0.654,
     "y": 0.348,
     "side": "l",
     "system": "organ",
     "structure": "small_bowel",
     "names": {
      "ja": "小腸",
      "en": "Small intestine",
      "ko": "작은창자",
      "es": "Intestino delgado",
      "fr": "Intestin grêle",
      "zh": "小肠",
      "zht": "小腸",
      "pt": "Intestino delgado",
      "de": "Dünndarm",
      "it": "Intestino tenue"
     }
    },
    {
     "x": 0.409,
     "y": 0.563,
     "side": "r",
     "system": "organ",
     "structure": "kidney_right",
     "names": {
      "ja": "右腎臓",
      "en": "Right kidney",
      "ko": "오른쪽 콩팥",
      "es": "Riñón derecho",
      "fr": "Rein droit",
      "zh": "右肾",
      "zht": "右腎",
      "pt": "Rim direito",
      "de": "Rechte Niere",
      "it": "Rene destro"
     }
    },
    {
     "x": 0.272,
     "y": 0.489,
     "side": "r",
     "system": "organ",
     "structure": "liver",
     "names": {
      "ja": "肝臓",
      "en": "Liver",
      "ko": "간",
      "es": "Hígado",
      "fr": "Foie",
      "zh": "肝",
      "zht": "肝",
      "pt": "Fígado",
      "de": "Leber",
      "it": "Fegato"
     }
    },
    {
     "x": 0.486,
     "y": 0.702,
     "side": "r",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.657,
     "y": 0.682,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.564,
     "y": 0.595,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_L1",
     "names": {
      "ja": "第1腰椎",
      "en": "L1 (lumbar vertebra)",
      "ko": "제1요추",
      "es": "vértebra lumbar L1",
      "fr": "vertèbre lombaire L1",
      "zh": "第1腰椎",
      "zht": "第1腰椎",
      "pt": "vértebra lombar L1",
      "de": "Lendenwirbel L1",
      "it": "vertebra lombare L1"
     }
    },
    {
     "x": 0.476,
     "y": 0.443,
     "side": "r",
     "system": "organ",
     "structure": "pancreas",
     "names": {
      "ja": "膵臓",
      "en": "Pancreas",
      "ko": "이자",
      "es": "Páncreas",
      "fr": "Pancréas",
      "zh": "胰腺",
      "zht": "胰腺",
      "pt": "Pâncreas",
      "de": "Bauchspeicheldrüse",
      "it": "Pancreas"
     }
    },
    {
     "x": 0.036,
     "y": 0.46,
     "side": "r",
     "system": "bone",
     "structure": "humerus_right",
     "names": {
      "ja": "右上腕骨",
      "en": "Right humerus",
      "ko": "오른쪽 위팔뼈",
      "es": "Húmero derecho",
      "fr": "Humérus droit",
      "zh": "右肱骨",
      "zht": "右肱骨",
      "pt": "Úmero direito",
      "de": "Rechter Oberarmknochen",
      "it": "Omero destro"
     }
    },
    {
     "x": 0.522,
     "y": 0.44,
     "side": "l",
     "system": "organ",
     "structure": "duodenum",
     "names": {
      "ja": "十二指腸",
      "en": "Duodenum",
      "ko": "샘창자",
      "es": "Duodeno",
      "fr": "Duodénum",
      "zh": "十二指肠",
      "zht": "十二指腸",
      "pt": "Duodeno",
      "de": "Zwölffingerdarm",
      "it": "Duodeno"
     }
    },
    {
     "x": 0.542,
     "y": 0.325,
     "side": "l",
     "system": "bone",
     "structure": "costal_cartilages",
     "names": {
      "ja": "肋軟骨",
      "en": "Costal cartilages",
      "ko": "늑연골",
      "es": "Cartílagos costales",
      "fr": "Cartilages costaux",
      "zh": "肋软骨",
      "zht": "肋軟骨",
      "pt": "Cartilagens costais",
      "de": "Rippenknorpel",
      "it": "Cartilagini costali"
     }
    },
    {
     "x": 0.568,
     "y": 0.633,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    },
    {
     "x": 0.576,
     "y": 0.515,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    }
   ]
  },
  {
   "id": "23",
   "zIndex": 145,
   "depth": 60.5,
   "img": "atlas-assets/slices/23.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/23-vessel.webp",
    "muscle": "atlas-assets/masks/23-muscle.webp",
    "organ": "atlas-assets/masks/23-organ.webp",
    "bone": "atlas-assets/masks/23-bone.webp",
    "nerve": "atlas-assets/masks/23-nerve.webp"
   },
   "labels": [
    {
     "x": 0.459,
     "y": 0.32,
     "side": "r",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.568,
     "y": 0.345,
     "side": "l",
     "system": "organ",
     "structure": "small_bowel",
     "names": {
      "ja": "小腸",
      "en": "Small intestine",
      "ko": "작은창자",
      "es": "Intestino delgado",
      "fr": "Intestin grêle",
      "zh": "小肠",
      "zht": "小腸",
      "pt": "Intestino delgado",
      "de": "Dünndarm",
      "it": "Intestino tenue"
     }
    },
    {
     "x": 0.658,
     "y": 0.671,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.494,
     "y": 0.695,
     "side": "r",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.724,
     "y": 0.486,
     "side": "l",
     "system": "organ",
     "structure": "kidney_left",
     "names": {
      "ja": "左腎臓",
      "en": "Left kidney",
      "ko": "왼쪽 콩팥",
      "es": "Riñón izquierdo",
      "fr": "Rein gauche",
      "zh": "左肾",
      "zht": "左腎",
      "pt": "Rim esquerdo",
      "de": "Linke Niere",
      "it": "Rene sinistro"
     }
    },
    {
     "x": 0.566,
     "y": 0.594,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_L2",
     "names": {
      "ja": "第2腰椎",
      "en": "L2 (lumbar vertebra)",
      "ko": "제2요추",
      "es": "vértebra lumbar L2",
      "fr": "vertèbre lombaire L2",
      "zh": "第2腰椎",
      "zht": "第2腰椎",
      "pt": "vértebra lombar L2",
      "de": "Lendenwirbel L2",
      "it": "vertebra lombare L2"
     }
    },
    {
     "x": 0.38,
     "y": 0.547,
     "side": "r",
     "system": "organ",
     "structure": "kidney_right",
     "names": {
      "ja": "右腎臓",
      "en": "Right kidney",
      "ko": "오른쪽 콩팥",
      "es": "Riñón derecho",
      "fr": "Rein droit",
      "zh": "右肾",
      "zht": "右腎",
      "pt": "Rim direito",
      "de": "Rechte Niere",
      "it": "Rene destro"
     }
    },
    {
     "x": 0.499,
     "y": 0.461,
     "side": "r",
     "system": "organ",
     "structure": "duodenum",
     "names": {
      "ja": "十二指腸",
      "en": "Duodenum",
      "ko": "샘창자",
      "es": "Duodeno",
      "fr": "Duodénum",
      "zh": "十二指肠",
      "zht": "十二指腸",
      "pt": "Duodeno",
      "de": "Zwölffingerdarm",
      "it": "Duodeno"
     }
    },
    {
     "x": 0.63,
     "y": 0.574,
     "side": "l",
     "system": "muscle",
     "structure": "iliopsoas_left",
     "names": {
      "ja": "左腸腰筋",
      "en": "Left iliopsoas",
      "ko": "왼쪽 엉덩허리근",
      "es": "Iliopsoas izquierdo",
      "fr": "Ilio-psoas gauche",
      "zh": "左髂腰肌",
      "zht": "左髂腰肌",
      "pt": "Iliopsoas esquerdo",
      "de": "Linker Musculus iliopsoas",
      "it": "Iliopsoas sinistro"
     }
    },
    {
     "x": 0.493,
     "y": 0.598,
     "side": "r",
     "system": "muscle",
     "structure": "iliopsoas_right",
     "names": {
      "ja": "右腸腰筋",
      "en": "Right iliopsoas",
      "ko": "오른쪽 엉덩허리근",
      "es": "Iliopsoas derecho",
      "fr": "Ilio-psoas droit",
      "zh": "右髂腰肌",
      "zht": "右髂腰肌",
      "pt": "Iliopsoas direito",
      "de": "Rechter Musculus iliopsoas",
      "it": "Iliopsoas destro"
     }
    },
    {
     "x": 0.567,
     "y": 0.625,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    },
    {
     "x": 0.51,
     "y": 0.497,
     "side": "l",
     "system": "vessel",
     "structure": "inferior_vena_cava",
     "names": {
      "ja": "下大静脈",
      "en": "Inferior vena cava",
      "ko": "아래대정맥",
      "es": "Vena cava inferior",
      "fr": "Veine cave inférieure",
      "zh": "下腔静脉",
      "zht": "下腔靜脈",
      "pt": "Veia cava inferior",
      "de": "Untere Hohlvene",
      "it": "Vena cava inferiore"
     }
    },
    {
     "x": 0.573,
     "y": 0.505,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    }
   ]
  },
  {
   "id": "24",
   "zIndex": 120,
   "depth": 64.2,
   "img": "atlas-assets/slices/24.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/24-vessel.webp",
    "muscle": "atlas-assets/masks/24-muscle.webp",
    "organ": "atlas-assets/masks/24-organ.webp",
    "nerve": "atlas-assets/masks/24-nerve.webp",
    "bone": "atlas-assets/masks/24-bone.webp"
   },
   "labels": [
    {
     "x": 0.536,
     "y": 0.331,
     "side": "l",
     "system": "organ",
     "structure": "small_bowel",
     "names": {
      "ja": "小腸",
      "en": "Small intestine",
      "ko": "작은창자",
      "es": "Intestino delgado",
      "fr": "Intestin grêle",
      "zh": "小肠",
      "zht": "小腸",
      "pt": "Intestino delgado",
      "de": "Dünndarm",
      "it": "Intestino tenue"
     }
    },
    {
     "x": 0.564,
     "y": 0.589,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_L3",
     "names": {
      "ja": "第3腰椎",
      "en": "L3 (lumbar vertebra)",
      "ko": "제3요추",
      "es": "vértebra lumbar L3",
      "fr": "vertèbre lombaire L3",
      "zh": "第3腰椎",
      "zht": "第3腰椎",
      "pt": "vértebra lombar L3",
      "de": "Lendenwirbel L3",
      "it": "vertebra lombare L3"
     }
    },
    {
     "x": 0.505,
     "y": 0.685,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.646,
     "y": 0.664,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.385,
     "y": 0.379,
     "side": "r",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.642,
     "y": 0.558,
     "side": "l",
     "system": "muscle",
     "structure": "iliopsoas_left",
     "names": {
      "ja": "左腸腰筋",
      "en": "Left iliopsoas",
      "ko": "왼쪽 엉덩허리근",
      "es": "Iliopsoas izquierdo",
      "fr": "Ilio-psoas gauche",
      "zh": "左髂腰肌",
      "zht": "左髂腰肌",
      "pt": "Iliopsoas esquerdo",
      "de": "Linker Musculus iliopsoas",
      "it": "Iliopsoas sinistro"
     }
    },
    {
     "x": 0.479,
     "y": 0.58,
     "side": "r",
     "system": "muscle",
     "structure": "iliopsoas_right",
     "names": {
      "ja": "右腸腰筋",
      "en": "Right iliopsoas",
      "ko": "오른쪽 엉덩허리근",
      "es": "Iliopsoas derecho",
      "fr": "Ilio-psoas droit",
      "zh": "右髂腰肌",
      "zht": "右髂腰肌",
      "pt": "Iliopsoas direito",
      "de": "Rechter Musculus iliopsoas",
      "it": "Iliopsoas destro"
     }
    },
    {
     "x": 0.701,
     "y": 0.457,
     "side": "l",
     "system": "organ",
     "structure": "kidney_left",
     "names": {
      "ja": "左腎臓",
      "en": "Left kidney",
      "ko": "왼쪽 콩팥",
      "es": "Riñón izquierdo",
      "fr": "Rein gauche",
      "zh": "左肾",
      "zht": "左腎",
      "pt": "Rim esquerdo",
      "de": "Linke Niere",
      "it": "Rene sinistro"
     }
    },
    {
     "x": 0.381,
     "y": 0.519,
     "side": "r",
     "system": "organ",
     "structure": "kidney_right",
     "names": {
      "ja": "右腎臓",
      "en": "Right kidney",
      "ko": "오른쪽 콩팥",
      "es": "Riñón derecho",
      "fr": "Rein droit",
      "zh": "右肾",
      "zht": "右腎",
      "pt": "Rim direito",
      "de": "Rechte Niere",
      "it": "Rene destro"
     }
    },
    {
     "x": 0.506,
     "y": 0.497,
     "side": "l",
     "system": "vessel",
     "structure": "inferior_vena_cava",
     "names": {
      "ja": "下大静脈",
      "en": "Inferior vena cava",
      "ko": "아래대정맥",
      "es": "Vena cava inferior",
      "fr": "Veine cave inférieure",
      "zh": "下腔静脉",
      "zht": "下腔靜脈",
      "pt": "Veia cava inferior",
      "de": "Untere Hohlvene",
      "it": "Vena cava inferiore"
     }
    },
    {
     "x": 0.568,
     "y": 0.485,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.567,
     "y": 0.617,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    }
   ]
  },
  {
   "id": "25",
   "zIndex": 95,
   "depth": 68.0,
   "img": "atlas-assets/slices/25.webp",
   "overlays": {
    "vessel": "atlas-assets/masks/25-vessel.webp",
    "muscle": "atlas-assets/masks/25-muscle.webp",
    "organ": "atlas-assets/masks/25-organ.webp",
    "nerve": "atlas-assets/masks/25-nerve.webp",
    "bone": "atlas-assets/masks/25-bone.webp"
   },
   "labels": [
    {
     "x": 0.536,
     "y": 0.334,
     "side": "l",
     "system": "organ",
     "structure": "small_bowel",
     "names": {
      "ja": "小腸",
      "en": "Small intestine",
      "ko": "작은창자",
      "es": "Intestino delgado",
      "fr": "Intestin grêle",
      "zh": "小肠",
      "zht": "小腸",
      "pt": "Intestino delgado",
      "de": "Dünndarm",
      "it": "Intestino tenue"
     }
    },
    {
     "x": 0.565,
     "y": 0.579,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_L4",
     "names": {
      "ja": "第4腰椎",
      "en": "L4 (lumbar vertebra)",
      "ko": "제4요추",
      "es": "vértebra lumbar L4",
      "fr": "vertèbre lombaire L4",
      "zh": "第4腰椎",
      "zht": "第4腰椎",
      "pt": "vértebra lombar L4",
      "de": "Lendenwirbel L4",
      "it": "vertebra lombare L4"
     }
    },
    {
     "x": 0.507,
     "y": 0.676,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.642,
     "y": 0.653,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.464,
     "y": 0.563,
     "side": "r",
     "system": "muscle",
     "structure": "iliopsoas_right",
     "names": {
      "ja": "右腸腰筋",
      "en": "Right iliopsoas",
      "ko": "오른쪽 엉덩허리근",
      "es": "Iliopsoas derecho",
      "fr": "Ilio-psoas droit",
      "zh": "右髂腰肌",
      "zht": "右髂腰肌",
      "pt": "Iliopsoas direito",
      "de": "Rechter Musculus iliopsoas",
      "it": "Iliopsoas destro"
     }
    },
    {
     "x": 0.657,
     "y": 0.537,
     "side": "l",
     "system": "muscle",
     "structure": "iliopsoas_left",
     "names": {
      "ja": "左腸腰筋",
      "en": "Left iliopsoas",
      "ko": "왼쪽 엉덩허리근",
      "es": "Iliopsoas izquierdo",
      "fr": "Ilio-psoas gauche",
      "zh": "左髂腰肌",
      "zht": "左髂腰肌",
      "pt": "Iliopsoas esquerdo",
      "de": "Linker Musculus iliopsoas",
      "it": "Iliopsoas sinistro"
     }
    },
    {
     "x": 0.382,
     "y": 0.377,
     "side": "r",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.538,
     "y": 0.487,
     "side": "l",
     "system": "vessel",
     "structure": "aorta",
     "names": {
      "ja": "大動脈",
      "en": "Aorta",
      "ko": "대동맥",
      "es": "Aorta",
      "fr": "Aorte",
      "zh": "主动脉",
      "zht": "主動脈",
      "pt": "Aorta",
      "de": "Aorta",
      "it": "Aorta"
     }
    },
    {
     "x": 0.496,
     "y": 0.497,
     "side": "r",
     "system": "vessel",
     "structure": "inferior_vena_cava",
     "names": {
      "ja": "下大静脈",
      "en": "Inferior vena cava",
      "ko": "아래대정맥",
      "es": "Vena cava inferior",
      "fr": "Veine cave inférieure",
      "zh": "下腔静脉",
      "zht": "下腔靜脈",
      "pt": "Veia cava inferior",
      "de": "Untere Hohlvene",
      "it": "Vena cava inferiore"
     }
    },
    {
     "x": 0.569,
     "y": 0.611,
     "side": "l",
     "system": "nerve",
     "structure": "spinal_cord",
     "names": {
      "ja": "脊髄",
      "en": "Spinal cord",
      "ko": "척수",
      "es": "Médula espinal",
      "fr": "Moelle épinière",
      "zh": "脊髓",
      "zht": "脊髓",
      "pt": "Medula espinal",
      "de": "Rückenmark",
      "it": "Midollo spinale"
     }
    },
    {
     "x": 0.522,
     "y": 0.483,
     "side": "l",
     "system": "vessel",
     "structure": "iliac_artery_right",
     "names": {
      "ja": "右腸骨動脈",
      "en": "Right iliac artery",
      "ko": "오른쪽 엉덩동맥",
      "es": "Arteria ilíaca derecha",
      "fr": "Artère iliaque droite",
      "zh": "右髂动脉",
      "zht": "右髂動脈",
      "pt": "Artéria ilíaca direita",
      "de": "Rechte Arteria iliaca",
      "it": "Arteria iliaca destra"
     }
    }
   ]
  },
  {
   "id": "26",
   "zIndex": 70,
   "depth": 71.7,
   "img": "atlas-assets/slices/26.webp",
   "overlays": {
    "muscle": "atlas-assets/masks/26-muscle.webp",
    "organ": "atlas-assets/masks/26-organ.webp",
    "bone": "atlas-assets/masks/26-bone.webp",
    "vessel": "atlas-assets/masks/26-vessel.webp",
    "nerve": "atlas-assets/masks/26-nerve.webp"
   },
   "labels": [
    {
     "x": 0.533,
     "y": 0.362,
     "side": "l",
     "system": "organ",
     "structure": "small_bowel",
     "names": {
      "ja": "小腸",
      "en": "Small intestine",
      "ko": "작은창자",
      "es": "Intestino delgado",
      "fr": "Intestin grêle",
      "zh": "小肠",
      "zht": "小腸",
      "pt": "Intestino delgado",
      "de": "Dünndarm",
      "it": "Intestino tenue"
     }
    },
    {
     "x": 0.774,
     "y": 0.579,
     "side": "l",
     "system": "muscle",
     "structure": "gluteus_medius_left",
     "names": {
      "ja": "左中殿筋",
      "en": "Left gluteus medius",
      "ko": "왼쪽 중간볼기근",
      "es": "Glúteo medio izquierdo",
      "fr": "Moyen fessier gauche",
      "zh": "左臀中肌",
      "zht": "左臀中肌",
      "pt": "Glúteo médio esquerdo",
      "de": "Linker Musculus gluteus medius",
      "it": "Medio gluteo sinistro"
     }
    },
    {
     "x": 0.562,
     "y": 0.572,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_L5",
     "names": {
      "ja": "第5腰椎",
      "en": "L5 (lumbar vertebra)",
      "ko": "제5요추",
      "es": "vértebra lumbar L5",
      "fr": "vertèbre lombaire L5",
      "zh": "第5腰椎",
      "zht": "第5腰椎",
      "pt": "vértebra lombar L5",
      "de": "Lendenwirbel L5",
      "it": "vertebra lombare L5"
     }
    },
    {
     "x": 0.685,
     "y": 0.518,
     "side": "l",
     "system": "muscle",
     "structure": "iliopsoas_left",
     "names": {
      "ja": "左腸腰筋",
      "en": "Left iliopsoas",
      "ko": "왼쪽 엉덩허리근",
      "es": "Iliopsoas izquierdo",
      "fr": "Ilio-psoas gauche",
      "zh": "左髂腰肌",
      "zht": "左髂腰肌",
      "pt": "Iliopsoas esquerdo",
      "de": "Linker Musculus iliopsoas",
      "it": "Iliopsoas sinistro"
     }
    },
    {
     "x": 0.357,
     "y": 0.637,
     "side": "r",
     "system": "muscle",
     "structure": "gluteus_medius_right",
     "names": {
      "ja": "右中殿筋",
      "en": "Right gluteus medius",
      "ko": "오른쪽 중간볼기근",
      "es": "Glúteo medio derecho",
      "fr": "Moyen fessier droit",
      "zh": "右臀中肌",
      "zht": "右臀中肌",
      "pt": "Glúteo médio direito",
      "de": "Rechter Musculus gluteus medius",
      "it": "Medio gluteo destro"
     }
    },
    {
     "x": 0.43,
     "y": 0.554,
     "side": "r",
     "system": "muscle",
     "structure": "iliopsoas_right",
     "names": {
      "ja": "右腸腰筋",
      "en": "Right iliopsoas",
      "ko": "오른쪽 엉덩허리근",
      "es": "Iliopsoas derecho",
      "fr": "Ilio-psoas droit",
      "zh": "右髂腰肌",
      "zht": "右髂腰肌",
      "pt": "Iliopsoas direito",
      "de": "Rechter Musculus iliopsoas",
      "it": "Iliopsoas destro"
     }
    },
    {
     "x": 0.388,
     "y": 0.396,
     "side": "r",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.741,
     "y": 0.561,
     "side": "l",
     "system": "bone",
     "structure": "hip_left",
     "names": {
      "ja": "左寛骨",
      "en": "Left hip bone",
      "ko": "왼쪽 볼기뼈",
      "es": "Hueso coxal izquierdo",
      "fr": "Os coxal gauche",
      "zh": "左髋骨",
      "zht": "左髖骨",
      "pt": "Osso do quadril esquerdo",
      "de": "Linkes Hüftbein",
      "it": "Osso dell’anca sinistro"
     }
    },
    {
     "x": 0.384,
     "y": 0.616,
     "side": "r",
     "system": "bone",
     "structure": "hip_right",
     "names": {
      "ja": "右寛骨",
      "en": "Right hip bone",
      "ko": "오른쪽 볼기뼈",
      "es": "Hueso coxal derecho",
      "fr": "Os coxal droit",
      "zh": "右髋骨",
      "zht": "右髖骨",
      "pt": "Osso do quadril direito",
      "de": "Rechtes Hüftbein",
      "it": "Osso dell’anca destro"
     }
    },
    {
     "x": 0.529,
     "y": 0.68,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.621,
     "y": 0.669,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.569,
     "y": 0.6,
     "side": "l",
     "system": "bone",
     "structure": "sacrum",
     "names": {
      "ja": "仙骨",
      "en": "Sacrum",
      "ko": "엉치뼈",
      "es": "Sacro",
      "fr": "Sacrum",
      "zh": "骶骨",
      "zht": "薦骨",
      "pt": "Sacro",
      "de": "Kreuzbein",
      "it": "Osso sacro"
     }
    },
    {
     "x": 0.568,
     "y": 0.498,
     "side": "l",
     "system": "vessel",
     "structure": "iliac_vena_left",
     "names": {
      "ja": "左腸骨静脈",
      "en": "Left iliac vein",
      "ko": "왼쪽 엉덩정맥",
      "es": "Vena ilíaca izquierda",
      "fr": "Veine iliaque gauche",
      "zh": "左髂静脉",
      "zht": "左髂靜脈",
      "pt": "Veia ilíaca esquerda",
      "de": "Linke Vena iliaca",
      "it": "Vena iliaca sinistra"
     }
    },
    {
     "x": 0.572,
     "y": 0.61,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_S1",
     "names": {
      "ja": "第1仙椎",
      "en": "S1 (sacral vertebra)",
      "ko": "제1천추",
      "es": "vértebra sacra S1",
      "fr": "vertèbre sacrée S1",
      "zh": "第1骶椎",
      "zht": "第1薦椎",
      "pt": "vértebra sacral S1",
      "de": "Kreuzbeinwirbel S1",
      "it": "vertebra sacrale S1"
     }
    }
   ]
  },
  {
   "id": "27",
   "zIndex": 45,
   "depth": 75.5,
   "img": "atlas-assets/slices/27.webp",
   "overlays": {
    "muscle": "atlas-assets/masks/27-muscle.webp",
    "organ": "atlas-assets/masks/27-organ.webp",
    "bone": "atlas-assets/masks/27-bone.webp",
    "vessel": "atlas-assets/masks/27-vessel.webp",
    "nerve": "atlas-assets/masks/27-nerve.webp"
   },
   "labels": [
    {
     "x": 0.805,
     "y": 0.543,
     "side": "l",
     "system": "muscle",
     "structure": "gluteus_medius_left",
     "names": {
      "ja": "左中殿筋",
      "en": "Left gluteus medius",
      "ko": "왼쪽 중간볼기근",
      "es": "Glúteo medio izquierdo",
      "fr": "Moyen fessier gauche",
      "zh": "左臀中肌",
      "zht": "左臀中肌",
      "pt": "Glúteo médio esquerdo",
      "de": "Linker Musculus gluteus medius",
      "it": "Medio gluteo sinistro"
     }
    },
    {
     "x": 0.567,
     "y": 0.62,
     "side": "l",
     "system": "bone",
     "structure": "sacrum",
     "names": {
      "ja": "仙骨",
      "en": "Sacrum",
      "ko": "엉치뼈",
      "es": "Sacro",
      "fr": "Sacrum",
      "zh": "骶骨",
      "zht": "薦骨",
      "pt": "Sacro",
      "de": "Kreuzbein",
      "it": "Osso sacro"
     }
    },
    {
     "x": 0.325,
     "y": 0.617,
     "side": "r",
     "system": "muscle",
     "structure": "gluteus_medius_right",
     "names": {
      "ja": "右中殿筋",
      "en": "Right gluteus medius",
      "ko": "오른쪽 중간볼기근",
      "es": "Glúteo medio derecho",
      "fr": "Moyen fessier droit",
      "zh": "右臀中肌",
      "zht": "右臀中肌",
      "pt": "Glúteo médio direito",
      "de": "Rechter Musculus gluteus medius",
      "it": "Medio gluteo destro"
     }
    },
    {
     "x": 0.729,
     "y": 0.477,
     "side": "l",
     "system": "muscle",
     "structure": "iliopsoas_left",
     "names": {
      "ja": "左腸腰筋",
      "en": "Left iliopsoas",
      "ko": "왼쪽 엉덩허리근",
      "es": "Iliopsoas izquierdo",
      "fr": "Ilio-psoas gauche",
      "zh": "左髂腰肌",
      "zht": "左髂腰肌",
      "pt": "Iliopsoas esquerdo",
      "de": "Linker Musculus iliopsoas",
      "it": "Iliopsoas sinistro"
     }
    },
    {
     "x": 0.389,
     "y": 0.595,
     "side": "r",
     "system": "bone",
     "structure": "hip_right",
     "names": {
      "ja": "右寛骨",
      "en": "Right hip bone",
      "ko": "오른쪽 볼기뼈",
      "es": "Hueso coxal derecho",
      "fr": "Os coxal droit",
      "zh": "右髋骨",
      "zht": "右髖骨",
      "pt": "Osso do quadril direito",
      "de": "Rechtes Hüftbein",
      "it": "Osso dell’anca destro"
     }
    },
    {
     "x": 0.386,
     "y": 0.532,
     "side": "r",
     "system": "muscle",
     "structure": "iliopsoas_right",
     "names": {
      "ja": "右腸腰筋",
      "en": "Right iliopsoas",
      "ko": "오른쪽 엉덩허리근",
      "es": "Iliopsoas derecho",
      "fr": "Ilio-psoas droit",
      "zh": "右髂腰肌",
      "zht": "右髂腰肌",
      "pt": "Iliopsoas direito",
      "de": "Rechter Musculus iliopsoas",
      "it": "Iliopsoas destro"
     }
    },
    {
     "x": 0.733,
     "y": 0.548,
     "side": "l",
     "system": "bone",
     "structure": "hip_left",
     "names": {
      "ja": "左寛骨",
      "en": "Left hip bone",
      "ko": "왼쪽 볼기뼈",
      "es": "Hueso coxal izquierdo",
      "fr": "Os coxal gauche",
      "zh": "左髋骨",
      "zht": "左髖骨",
      "pt": "Osso do quadril esquerdo",
      "de": "Linkes Hüftbein",
      "it": "Osso dell’anca sinistro"
     }
    },
    {
     "x": 0.534,
     "y": 0.327,
     "side": "l",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.391,
     "y": 0.393,
     "side": "r",
     "system": "organ",
     "structure": "small_bowel",
     "names": {
      "ja": "小腸",
      "en": "Small intestine",
      "ko": "작은창자",
      "es": "Intestino delgado",
      "fr": "Intestin grêle",
      "zh": "小肠",
      "zht": "小腸",
      "pt": "Intestino delgado",
      "de": "Dünndarm",
      "it": "Intestino tenue"
     }
    },
    {
     "x": 0.761,
     "y": 0.652,
     "side": "l",
     "system": "muscle",
     "structure": "gluteus_maximus_left",
     "names": {
      "ja": "左大殿筋",
      "en": "Left gluteus maximus",
      "ko": "왼쪽 큰볼기근",
      "es": "Glúteo mayor izquierdo",
      "fr": "Grand fessier gauche",
      "zh": "左臀大肌",
      "zht": "左臀大肌",
      "pt": "Glúteo máximo esquerdo",
      "de": "Linker Musculus gluteus maximus",
      "it": "Grande gluteo sinistro"
     }
    },
    {
     "x": 0.393,
     "y": 0.708,
     "side": "r",
     "system": "muscle",
     "structure": "gluteus_maximus_right",
     "names": {
      "ja": "右大殿筋",
      "en": "Right gluteus maximus",
      "ko": "오른쪽 큰볼기근",
      "es": "Glúteo mayor derecho",
      "fr": "Grand fessier droit",
      "zh": "右臀大肌",
      "zht": "右臀大肌",
      "pt": "Glúteo máximo direito",
      "de": "Rechter Musculus gluteus maximus",
      "it": "Grande gluteo destro"
     }
    },
    {
     "x": 0.542,
     "y": 0.702,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_right",
     "names": {
      "ja": "右固有背筋",
      "en": "Right intrinsic back muscles",
      "es": "Musculatura intrínseca derecha de la espalda",
      "fr": "Muscles intrinsèques droits du dos",
      "pt": "Musculatura intrínseca direita das costas",
      "de": "Rechte autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca destra del dorso"
     }
    },
    {
     "x": 0.613,
     "y": 0.694,
     "side": "l",
     "system": "muscle",
     "structure": "autochthon_left",
     "names": {
      "ja": "左固有背筋",
      "en": "Left intrinsic back muscles",
      "es": "Musculatura intrínseca izquierda de la espalda",
      "fr": "Muscles intrinsèques gauches du dos",
      "pt": "Musculatura intrínseca esquerda das costas",
      "de": "Linke autochthone Rückenmuskulatur",
      "it": "Muscolatura intrinseca sinistra del dorso"
     }
    },
    {
     "x": 0.559,
     "y": 0.585,
     "side": "l",
     "system": "bone",
     "structure": "vertebrae_S1",
     "names": {
      "ja": "第1仙椎",
      "en": "S1 (sacral vertebra)",
      "ko": "제1천추",
      "es": "vértebra sacra S1",
      "fr": "vertèbre sacrée S1",
      "zh": "第1骶椎",
      "zht": "第1薦椎",
      "pt": "vértebra sacral S1",
      "de": "Kreuzbeinwirbel S1",
      "it": "vertebra sacrale S1"
     }
    }
   ]
  },
  {
   "id": "28",
   "zIndex": 20,
   "depth": 79.2,
   "img": "atlas-assets/slices/28.webp",
   "overlays": {
    "organ": "atlas-assets/masks/28-organ.webp",
    "muscle": "atlas-assets/masks/28-muscle.webp",
    "bone": "atlas-assets/masks/28-bone.webp",
    "vessel": "atlas-assets/masks/28-vessel.webp"
   },
   "labels": [
    {
     "x": 0.535,
     "y": 0.484,
     "side": "l",
     "system": "organ",
     "structure": "colon",
     "names": {
      "ja": "大腸",
      "en": "Colon",
      "ko": "큰창자",
      "es": "Colon",
      "fr": "Côlon",
      "zh": "结肠",
      "zht": "結腸",
      "pt": "Cólon",
      "de": "Dickdarm (Colon)",
      "it": "Colon"
     }
    },
    {
     "x": 0.388,
     "y": 0.701,
     "side": "r",
     "system": "muscle",
     "structure": "gluteus_maximus_right",
     "names": {
      "ja": "右大殿筋",
      "en": "Right gluteus maximus",
      "ko": "오른쪽 큰볼기근",
      "es": "Glúteo mayor derecho",
      "fr": "Grand fessier droit",
      "zh": "右臀大肌",
      "zht": "右臀大肌",
      "pt": "Glúteo máximo direito",
      "de": "Rechter Musculus gluteus maximus",
      "it": "Grande gluteo destro"
     }
    },
    {
     "x": 0.771,
     "y": 0.644,
     "side": "l",
     "system": "muscle",
     "structure": "gluteus_maximus_left",
     "names": {
      "ja": "左大殿筋",
      "en": "Left gluteus maximus",
      "ko": "왼쪽 큰볼기근",
      "es": "Glúteo mayor izquierdo",
      "fr": "Grand fessier gauche",
      "zh": "左臀大肌",
      "zht": "左臀大肌",
      "pt": "Glúteo máximo esquerdo",
      "de": "Linker Musculus gluteus maximus",
      "it": "Grande gluteo sinistro"
     }
    },
    {
     "x": 0.834,
     "y": 0.515,
     "side": "l",
     "system": "muscle",
     "structure": "gluteus_medius_left",
     "names": {
      "ja": "左中殿筋",
      "en": "Left gluteus medius",
      "ko": "왼쪽 중간볼기근",
      "es": "Glúteo medio izquierdo",
      "fr": "Moyen fessier gauche",
      "zh": "左臀中肌",
      "zht": "左臀中肌",
      "pt": "Glúteo médio esquerdo",
      "de": "Linker Musculus gluteus medius",
      "it": "Medio gluteo sinistro"
     }
    },
    {
     "x": 0.285,
     "y": 0.58,
     "side": "r",
     "system": "muscle",
     "structure": "gluteus_medius_right",
     "names": {
      "ja": "右中殿筋",
      "en": "Right gluteus medius",
      "ko": "오른쪽 중간볼기근",
      "es": "Glúteo medio derecho",
      "fr": "Moyen fessier droit",
      "zh": "右臀中肌",
      "zht": "右臀中肌",
      "pt": "Glúteo médio direito",
      "de": "Rechter Musculus gluteus medius",
      "it": "Medio gluteo destro"
     }
    },
    {
     "x": 0.375,
     "y": 0.549,
     "side": "r",
     "system": "bone",
     "structure": "hip_right",
     "names": {
      "ja": "右寛骨",
      "en": "Right hip bone",
      "ko": "오른쪽 볼기뼈",
      "es": "Hueso coxal derecho",
      "fr": "Os coxal droit",
      "zh": "右髋骨",
      "zht": "右髖骨",
      "pt": "Osso do quadril direito",
      "de": "Rechtes Hüftbein",
      "it": "Osso dell’anca destro"
     }
    },
    {
     "x": 0.725,
     "y": 0.43,
     "side": "l",
     "system": "muscle",
     "structure": "iliopsoas_left",
     "names": {
      "ja": "左腸腰筋",
      "en": "Left iliopsoas",
      "ko": "왼쪽 엉덩허리근",
      "es": "Iliopsoas izquierdo",
      "fr": "Ilio-psoas gauche",
      "zh": "左髂腰肌",
      "zht": "左髂腰肌",
      "pt": "Iliopsoas esquerdo",
      "de": "Linker Musculus iliopsoas",
      "it": "Iliopsoas sinistro"
     }
    },
    {
     "x": 0.739,
     "y": 0.505,
     "side": "l",
     "system": "bone",
     "structure": "hip_left",
     "names": {
      "ja": "左寛骨",
      "en": "Left hip bone",
      "ko": "왼쪽 볼기뼈",
      "es": "Hueso coxal izquierdo",
      "fr": "Os coxal gauche",
      "zh": "左髋骨",
      "zht": "左髖骨",
      "pt": "Osso do quadril esquerdo",
      "de": "Linkes Hüftbein",
      "it": "Osso dell’anca sinistro"
     }
    },
    {
     "x": 0.373,
     "y": 0.479,
     "side": "r",
     "system": "muscle",
     "structure": "iliopsoas_right",
     "names": {
      "ja": "右腸腰筋",
      "en": "Right iliopsoas",
      "ko": "오른쪽 엉덩허리근",
      "es": "Iliopsoas derecho",
      "fr": "Ilio-psoas droit",
      "zh": "右髂腰肌",
      "zht": "右髂腰肌",
      "pt": "Iliopsoas direito",
      "de": "Rechter Musculus iliopsoas",
      "it": "Iliopsoas destro"
     }
    },
    {
     "x": 0.556,
     "y": 0.44,
     "side": "l",
     "system": "organ",
     "structure": "urinary_bladder",
     "names": {
      "ja": "膀胱",
      "en": "Urinary bladder",
      "ko": "방광",
      "es": "Vejiga urinaria",
      "fr": "Vessie",
      "zh": "膀胱",
      "zht": "膀胱",
      "pt": "Bexiga urinária",
      "de": "Harnblase",
      "it": "Vescica urinaria"
     }
    },
    {
     "x": 0.318,
     "y": 0.543,
     "side": "r",
     "system": "muscle",
     "structure": "gluteus_minimus_right",
     "names": {
      "ja": "右小殿筋",
      "en": "Right gluteus minimus",
      "ko": "오른쪽 작은볼기근",
      "es": "Glúteo menor derecho",
      "fr": "Petit fessier droit",
      "zh": "右臀小肌",
      "zht": "右臀小肌",
      "pt": "Glúteo mínimo direito",
      "de": "Rechter Musculus gluteus minimus",
      "it": "Piccolo gluteo destro"
     }
    },
    {
     "x": 0.798,
     "y": 0.476,
     "side": "l",
     "system": "muscle",
     "structure": "gluteus_minimus_left",
     "names": {
      "ja": "左小殿筋",
      "en": "Left gluteus minimus",
      "ko": "왼쪽 작은볼기근",
      "es": "Glúteo menor izquierdo",
      "fr": "Petit fessier gauche",
      "zh": "左臀小肌",
      "zht": "左臀小肌",
      "pt": "Glúteo mínimo esquerdo",
      "de": "Linker Musculus gluteus minimus",
      "it": "Piccolo gluteo sinistro"
     }
    },
    {
     "x": 0.581,
     "y": 0.709,
     "side": "l",
     "system": "bone",
     "structure": "sacrum",
     "names": {
      "ja": "仙骨",
      "en": "Sacrum",
      "ko": "엉치뼈",
      "es": "Sacro",
      "fr": "Sacrum",
      "zh": "骶骨",
      "zht": "薦骨",
      "pt": "Sacro",
      "de": "Kreuzbein",
      "it": "Osso sacro"
     }
    },
    {
     "x": 0.462,
     "y": 0.501,
     "side": "r",
     "system": "vessel",
     "structure": "iliac_vena_right",
     "names": {
      "ja": "右腸骨静脈",
      "en": "Right iliac vein",
      "ko": "오른쪽 엉덩정맥",
      "es": "Vena ilíaca derecha",
      "fr": "Veine iliaque droite",
      "zh": "右髂静脉",
      "zht": "右髂靜脈",
      "pt": "Veia ilíaca direita",
      "de": "Rechte Vena iliaca",
      "it": "Vena iliaca destra"
     }
    }
   ]
  }
 ]
};
