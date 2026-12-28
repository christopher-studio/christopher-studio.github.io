/* illus-data.js — MEDICINE illustration registry (2026-12-27, illustration lane).
   Maps records to illustration files in illus-art/<name>.webp.
   Style: "warm gouache picture-book" — canonical spec:
   ~/workspace/medicine-style-unify-2026-12-27/STYLE-SPEC.md
   Rendering hooks (all guarded; a missing key renders nothing):
   - core-data.js ILLUS_IMG("usage"|"mech"|"pair"|"guide", key)
     usage/mech: ingredient detail (core ING and extended XING renderers)
     pair: PAIRMECH_HTML, key = sorted "idA+idB"
     guide: symptom-check guide block, key = guide id
   - elements-addon.js: dosage-forms section, key = the form name in data
   Images are technique/class based and shared across records whose
   procedure or mechanism is the same. */
window.__ILLUS__ = {
  usage: {
    /* eye drops (incl. the contact-lens pause in the dose text) */
    eyedrops: "use-eye-drops", sulfamethoxazole_eye: "use-eye-drops",
    polymyxin_eye: "use-eye-drops", ketotifen_eye: "use-eye-drops",
    pilocarpine: "use-eye-drops",
    x_epinastine: "use-eye-drops", x_ketotifen: "use-eye-drops",
    x_azelastine: "use-eye-drops", x_olopatadine: "use-eye-drops",
    x_cromolyn_sodium: "use-eye-drops",
    x_pheniramine_maleate_ophthalmic_combination: "use-eye-drops",
    x_antazoline_ophthalmic: "use-eye-drops",
    x_tetrahydrozoline_ophthalmic: "use-eye-drops",
    /* ear drops */
    carbamide_peroxide: "use-ear-drops", x_carbamide_peroxide_otic: "use-ear-drops",
    /* nasal spray */
    oxymetazoline: "use-nasal-spray", sumatriptan: "use-nasal-spray",
    x_beclomethasone_dipropionate_nasal: "use-nasal-spray",
    x_mometasone_furoate_nasal: "use-nasal-spray",
    x_triamcinolone_acetonide_nasal: "use-nasal-spray",
    x_budesonide_nasal: "use-nasal-spray",
    /* gargle / mouthwash */
    x_povidone_iodine_gargle: "use-gargle", x_povidone_iodine_gargle_2: "use-gargle",
    x_chlorhexidine_mouthwash: "use-gargle",
    x_cetylpyridinium_chloride_mouthwash: "use-gargle",
    x_sodium_gualenate: "use-gargle", x_benzydamine: "use-gargle",
    x_azulene_oral: "use-gargle",
    /* ointment / cream amount (fingertip unit) and spreading */
    hydrocortisone: "use-ointment-ftu", betamethasone: "use-ointment-ftu",
    clotrimazole: "use-ointment-ftu", acyclovir_cream: "use-ointment-ftu",
    petrolatum: "use-ointment-ftu", permethrin: "use-ointment-ftu",
    glycyrrhetinic_acid: "use-ointment-ftu", allantoin: "use-ointment-ftu",
    indomethacin: "use-ointment-ftu",
    x_indometacin_topical: "use-ointment-ftu", x_piroxicam_topical: "use-ointment-ftu",
    x_ibuprofen_topical: "use-ointment-ftu", x_trolamine_salicylate: "use-ointment-ftu",
    x_miconazole: "use-ointment-ftu", x_bifonazole: "use-ointment-ftu",
    x_tioconazole: "use-ointment-ftu", x_clobetasone_butyrate: "use-ointment-ftu",
    x_prednisolone_valerate_acetate: "use-ointment-ftu",
    x_dexamethasone_topical: "use-ointment-ftu",
    x_betamethasone_valerate_topical: "use-ointment-ftu",
    x_crotamiton: "use-ointment-ftu", x_pramoxine: "use-ointment-ftu",
    x_zinc_oxide: "use-ointment-ftu", x_heparinoid: "use-ointment-ftu",
    /* topical liquids (dab / shake lotion / scalp liquid / disinfectant) */
    minoxidil: "use-topical-liquid", salicylic_acid: "use-topical-liquid",
    aluminum_chloride: "use-topical-liquid", carpronium: "use-topical-liquid",
    chlorhexidine: "use-topical-liquid",
    x_eucalyptus_oil_topical: "use-topical-liquid",
    x_undecylenic_acid: "use-topical-liquid", x_amorolfine: "use-topical-liquid",
    x_calamine: "use-topical-liquid", x_povidone_iodine_topical: "use-topical-liquid",
    /* nicotine gum (chew-and-park is the classic misuse; the same record's
       patch form shares the patch technique used by the records below) */
    nicotine: "use-nicotine-gum",
    /* patches and poultices */
    felbinac: "use-patch", mouthulcer_med: "use-patch",
    x_ketoprofen_topical: "use-patch", x_felbinac_topical: "use-patch",
    x_lidocaine_topical: "use-patch", x_capsaicin: "use-patch",
    x_l_menthol_topical: "use-patch", x_camphor_topical: "use-patch",
    /* suppository / enema */
    hemorrhoid_med: "use-suppository", x_glycerin_enema_suppository: "use-suppository",
    /* vaginal tablet / cream */
    vaginal_antifungal: "use-vaginal",
    /* measuring a liquid dose */
    dextromethorphan: "use-liquid-measure", codeine: "use-liquid-measure",
    guaifenesin: "use-liquid-measure"
  },
  form: {
    "錠剤": "form-tablet", "カプセル": "form-capsule", "顆粒": "form-granules",
    "散剤": "form-powder", "液剤": "form-liquid", "ゼリー": "form-jelly",
    "ゲル": "form-gel", "クリーム": "form-cream", "軟膏": "form-ointment",
    "点眼": "form-eye-drops", "点鼻": "form-nasal-spray"
  },
  mech: {
    ibuprofen: "mech-cox", loxoprofen: "mech-cox", aspirin: "mech-cox",
    naproxen: "mech-cox", diclofenac_gel: "mech-cox",
    acetaminophen: "mech-acetaminophen",
    cetirizine: "mech-h1", loratadine: "mech-h1", fexofenadine: "mech-h1",
    chlorpheniramine: "mech-h1", diphenhydramine: "mech-h1",
    dimenhydrinate: "mech-h1",
    omeprazole: "mech-ppi", famotidine: "mech-h2", antacid: "mech-antacid",
    dextromethorphan: "mech-cough", codeine: "mech-cough",
    bromhexine: "mech-mucus", guaifenesin: "mech-mucus",
    pseudoephedrine: "mech-decongest", oxymetazoline: "mech-decongest",
    loperamide: "mech-bowel-slow", macrogol: "mech-osmotic",
    bisacodyl: "mech-bowel-stim", ors: "mech-ors",
    hydrocortisone: "mech-steroid-top", clotrimazole: "mech-antifungal",
    melatonin: "mech-melatonin",
    caffeine: "mech-caffeine", nutdrink: "mech-caffeine",
    eyedrops: "mech-eye-local"
    /* no entry (reasoned remainder, see lane RECORD): vitaminbb,
       mouthulcer_med, and the six kampo formulas in STEPS3 — their
       mechanisms are multi-target and a single scene would mislead. */
  },
  pair: {
    "aspirin+ibuprofen": "pair-cox-double",
    "antacid+fexofenadine": "pair-antacid-absorb",
    "antacid+famotidine": "pair-antacid-h2",
    "caffeine+nutdrink": "pair-caffeine-double",
    "kakkonto+pseudoephedrine": "pair-ephedra-sympatho",
    "hochuekkito+kakkonto": "pair-licorice",
    "hochuekkito+rikkunshito": "pair-licorice",
    "hochuekkito+shakuyakukanzoto": "pair-licorice",
    "kakkonto+rikkunshito": "pair-licorice",
    "kakkonto+shakuyakukanzoto": "pair-licorice",
    "rikkunshito+shakuyakukanzoto": "pair-licorice"
  },
  guide: {
    grief: "guide-grief", forgetful: "guide-forgetful", stress: "guide-stress",
    adhd: "guide-adhd", asd: "guide-asd", ld: "guide-ld", tics: "guide-tics",
    depression: "guide-depression", ocd: "guide-ocd", eating: "guide-eating",
    ptsd: "guide-ptsd", hiccups: "guide-hiccups",
    foodpoisoning: "guide-foodpoisoning", bruxism: "guide-bruxism",
    tastesmell: "guide-tastesmell", longcovid: "guide-longcovid",
    enuresis: "guide-enuresis", stutter: "guide-stutter",
    presbyopia: "guide-presbyopia", hearingloss: "guide-hearingloss",
    dehydration: "guide-dehydration", nightsweats: "guide-nightsweats",
    grayhair: "guide-grayhair", palpitations: "guide-palpitations",
    grogginess: "guide-grogginess"
  }
};
