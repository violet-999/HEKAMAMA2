export type ANC_Entry = {
  id: string; category: string; topic: string; question_examples: string[]; answer_rw: string; urgency: string;
}

export const ANC_KNOWLEDGE: ANC_Entry[] = [
  {
    id: "ANC-001", category: "antenatal_care", topic: "gutangira_kwipimisha_inda",
    question_examples: ["Ni ryari natangira kwipimisha inda?", "Ese kujya kwa muganga ntarwaye birakenewe?"],
    answer_rw: "Ukimara gukeka ko utwite, jya ku kigo nderabuzima cyangwa kwa muganga kugira ngo utangire kwipimisha inda. Amabwiriza y’u Rwanda avuga ko isuzuma rya mbere rikwiye gukorwa hakiri kare, kugeza ku byumweru 12 byo gutwita. Kwipimisha inda bifasha gukurikirana ubuzima bwawe n’ubw’umwana no kumenya hakiri kare ibibazo bishobora kuvurwa cyangwa koherezwa ku rwego rwo hejuru.",
    urgency: "routine"
  },
  {
    id: "ANC-002", category: "antenatal_care", topic: "gahunda_y_inshuro_umunani_za_anc",
    question_examples: ["Ngomba kujya kwipimisha inda kangahe?", "Ni ryari nzagaruka kwipimisha inda?"],
    answer_rw: "Aya mabwiriza agaragaza gahunda y’inshuro 8 zo kwipimisha inda ku mugore udafite ibyago byihariye: ku nshuro ya mbere ukimara gukeka ko utwite (kugeza ku byumweru 12), ubundi ku byumweru 20, 26, 30, 34, 36, 38 na 40. Niba umukozi w’ubuzima aguhaye indi gahunda bitewe n’ubuzima bwawe, kurikiza iyo gahunda kandi ntusibe isuzuma.",
    urgency: "routine"
  },
  {
    id: "ANC-003", category: "danger_signs", topic: "ibimenyetso_biteye_akaga_mu_gutwita",
    question_examples: ["Ni ibihe bimenyetso byakwereka ko inda iri mu kaga?", "Ndava amaraso ntwite nakora iki?", "Umwana ntiyongera kunyeganyega nk’uko bisanzwe.", "ndumva ndwaye", "ndababara cyane"],
    answer_rw: "Hari ibimenyetso mu gihe cyo gutwita bisaba kwihutira kwivuza: kuva amaraso mu gitsina; amazi menshi atunguranye cyangwa amazi ahora ava mu gitsina; kubabara umutwe cyane; kuzungera cyangwa kureba ibikezikezi; kuruka bikomeje; kubyimba mu maso cyangwa mu biganza; kugabanuka cyangwa kubura kw’imigendere y’umwana; kugira igicuri cyangwa guhinda umushyitsi; kuribwa mu nda bikabije cyangwa bidasanzwe; kugira umuriro cyangwa gukonja cyane; no kugira ibise mbere y’ibyumweru 37. Niba ufite kimwe muri ibi, jya kwa muganga cyangwa ku bitaro byihutirwa nonaha. Ntutegereze igisubizo cya chatbot.",
    urgency: "emergency"
  },
  {
    id: "ANC-004", category: "nutrition", topic: "imirire_myiza_mu_gutwita",
    question_examples: ["Nariye iki ntwite?", "Ni kangahe ngomba kurya ku munsi?", "Ni ibihe biribwa nakwirinda?"],
    answer_rw: "Aya mabwiriza asaba umugore utwite kurya indyo yuzuye kandi itandukanye. Avuga ko yakwiriye kurya amafunguro atatu ku munsi nibura akongeraho akantu ko kurya hagati y’amafunguro. Hitamo ibiribwa bitandukanye nk’imboga, imbuto, ibinyamisogwe, ibinyampeke, amata yatunganyijwe neza, amagi, amafi n’inyama bitetse neza. Karaba imbuto n’imboga n’amazi meza; inyama, amafi n’amagi bitekwe neza. Irinde inzoga n’inyama cyangwa ibikomoka ku matungo bidahiye neza.",
    urgency: "routine"
  },
  {
    id: "ANC-007", category: "birth_preparation", topic: "gutegura_kubyara",
    question_examples: ["Nakora iki ngo nitegure kubyara?", "Ni ibiki nzajyana ku bitaro?", "Nakora iki niba ntazi uko nzagera kwa muganga?"],
    answer_rw: "Tegura hakiri kare aho uzabyarira n'uburyo uzahagera, harimo n'uburyo bwo kubona imodoka mu gihe cyihutirwa. Hitamo umuntu uzaguherekeza, menyesha abo mu rugo uko bazagufasha, kandi utegure ibikoresho uzakenera. Amabwiriza avuga ko wajyana ikarita yawe yo kwipimisha inda, imyenda isukuye y'umubyeyi n'umwana, ibikoresho byo guhanagura no gupfunyika uruhinja, amazi n'ibiribwa by'umuntu uguherekeje. Kubyara kwa muganga birasabwa kuko ibibazo bishobora kuvuka mu gihe cyo kubyara.",
    urgency: "routine"
  },
  {
    id: "ANC-008", category: "breastfeeding", topic: "gutangira_konsa_no_konsa_gusa",
    question_examples: ["Umwana agomba konsa ryari amaze kuvuka?", "Konsa gusa bisobanura iki?", "Ngomba gutangira kumuha igikoma ryari?"],
    answer_rw: "Amabwiriza asaba ko umwana ahabwa uruhu ku rundi na nyina akimara kuvuka, kandi konsa bigatangira mu isaha ya mbere nyuma yo kuvuka igihe bishoboka. Konsa gusa bivuga guha umwana amashereka ya nyina gusa mu mezi atandatu ya mbere, nta kindi kinyobwa cyangwa ibiryo. Ku mezi atandatu, tangira ibiryo byunganira amashereka buhoro buhoro kandi ukomeze konsa kugeza ku myaka ibiri cyangwa irenga.",
    urgency: "routine"
  },
  {
    id: "ANC-009", category: "common_symptoms", topic: "isesemi_no_kuruka",
    question_examples: ["Ndumva nshaka kuruka buri gitondo, ni ibisanzwe?", "Niba ndutse kenshi nakora iki?"],
    answer_rw: "Amabwiriza avuga ko isesemi no kuruka bishobora kubaho mu gihe cyo gutwita, kandi akenshi bigabanuka uko inda ikura. Ariko kuruka bikomeje, kuruka bikabije, inkari nke cyangwa inkari zijimye bishobora kuba ibimenyetso byo kubura amazi mu mubiri kandi bisaba kujya kwa muganga. Ntukoreshe imiti utabanje kugirwa inama n'umukozi w'ubuzima.",
    urgency: "clinical_assessment"
  },
  {
    id: "ANC-010", category: "emotional_support", topic: "ubufasha_no_kurindwa_urugomo",
    question_examples: ["Mfite ubwoba bwo kubwira umuntu ko ntwite.", "Umukunzi wanjye arankubita, nakora iki?"],
    answer_rw: "Urakwiye kubahwa, kumvwa no gufashwa. Niba hari umuntu ugukubita, ugutera ubwoba cyangwa aguhatira gukora imibonano mpuzabitsina, si wowe ubiryozwa. Niba ushobora kubikora mu mutekano, vugana n'umukozi w'ubuzima cyangwa umuntu wizeye uri hafi yawe, kandi usabe kuganira mu ibanga. Niba uri mu kaga ako kanya, jya ahantu hatekanye kandi ushake ubufasha bwihutirwa.",
    urgency: "safety_sensitive"
  }
];

export const CHAT_KNOWLEDGE = {
  greetings: ["muraho", "bite", "amakuru", "umeze ute", "wiriwe"],
  greeting_responses: [
    "Muraho! Ndi Impuguke Heritier. Nshobora kugufasha iki uyu munsi?",
    "Amakuru ni meza! Ndi hano ngo tuganire. Ufite ikibazo cy'ubuzima ushaka kumbaza?",
    "Urakoze kunyandikira. Ndi Impuguke Heritier, niteguye kugufasha ku byerekeye ubuzima bwawe."
  ],
  thanks: ["urakoze", "murakoze"],
  thanks_responses: ["Nawe urakoze kungirira icyizere. Niba hari ikindi kibazo, ndahari."],
  fallback: "Mbabarira, sinumvise neza icyo ushaka kuvuga. Wansobanurira gato? Cyangwa ubaze ikibazo kijyanye n'ubuzima bw'umubyeyi n'umwana."
}