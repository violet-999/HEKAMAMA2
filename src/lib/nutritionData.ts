export type Recipe = {
  id: string
  title: string
  desc: string
  image: string
  time: string
  servings: string
  audience: string
  category: string
  ingredients: string[]
  steps: string[]
  benefits: string[]
  safety: string
}

export const CATEGORIES = [
  { id: 'all', label: 'Byose' },
  { id: 'pregnancy', label: 'Inda' },
  { id: 'breastfeeding', label: 'Konsa' },
  { id: 'baby_6_8', label: 'Amezi 6-8' },
  { id: 'baby_9_11', label: 'Amezi 9-11' },
  { id: 'child_12_24', label: 'Amezi 12-24' },
]

export const RECIPES: Recipe[] = [
  // --- PREGNANCY (10) ---
  {
    id: 'r1', title: "Ibishyimbo n'imboga", desc: "Ibiryo birimo poroteyine n'ubutare.", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop",
    time: "45 min", servings: "2", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Amasupu 2 y'ibishyimbo", "Imboga z'icyatsi (isombe/dodo)", "Igitunguru", "Amavuta", "Umunyu"],
    steps: ["Teza ibishyimbo maze ubiteke.", "Kora isosi y'imboga n'igitunguru.", "Vanga ibishyimbo n'imboga.", "Rya bifumuye."],
    benefits: ["Poroteyine yubaka umubiri", "Ubutare burinda kubura amaraso", "Folate ifasha mu gukura kw'umwana."],
    safety: "Oza imboga neza mbere yo kuziteka."
  },
  {
    id: 'r2', title: "Isombe n'amagi", desc: "Isombe rikungahaye ku ntungamubiri.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop",
    time: "30 min", servings: "2", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Amababi y'imyumbati", "Amagi 2", "Igitunguru", "Amavuta y'ubunyobwa", "Umunyu"],
    steps: ["Sya amababi y'imyumbati.", "Teka isombe n'igitunguru.", "Teza amagi.", "Vanga byose hamwe."],
    benefits: ["Vitamini A n'ubutare", "Poroteyine nyinshi mu magi"],
    safety: "Teka amagi neza kugeza yuma."
  },
  {
    id: 'r3', title: "Umuceri n'amafi", desc: "Ifi irimo omega-3 ifasha ubwonko.", image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=800&auto=format&fit=crop",
    time: "40 min", servings: "2", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Umuceri", "Amafi", "Igitunguru", "Tomate", "Amavuta"],
    steps: ["Teza umuceri.", "Korera amafi isosi ya tomate n'igitunguru.", "Koraho amafi.", "Koranya umuceri n'ifi."],
    benefits: ["Omega-3 yubaka ubwonko bw'umwana", "Glucides zitanga imbaraga"],
    safety: "Kura amagufwa yose mu fi mbere yo kuyiha umubyeyi."
  },
  {
    id: 'r4', title: "Ibirayi n'amagi", desc: "Ibiryo byoroshye kandi birimo intungamubiri.", image: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=800&auto=format&fit=crop",
    time: "25 min", servings: "2", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Ibirayi", "Amagi 2", "Ibitunguru", "Tomate", "Amavuta"],
    steps: ["Teza ibirayi.", "Teza amagi.", "Korera isosi y'itunguru na tomate.", "Koranya byose."],
    benefits: ["Imbaraga nyinshi", "Poroteyine n'ubutare"],
    safety: "Teka amagi neza."
  },
  {
    id: 'r5', title: "Ibijumba n'ibishyimbo", desc: "Ibiryo gakondo birimo intungamubiri.", image: "https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=800&auto=format&fit=crop",
    time: "50 min", servings: "2", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Ibijumba", "Ibishyimbo", "Igitunguru", "Amavuta", "Umunyu"],
    steps: ["Teza ibijumba n'ibishyimbo.", "Vanga n'igitunguru n'amavuta.", "Rya bifumuye."],
    benefits: ["Fiber ifasha mu igogorwa", "Ubutare n'imirire myiza"],
    safety: "Teka ibishyimbo neza kugeza byoroshye."
  },
  {
    id: 'r6', title: "Dodo n'amagi", desc: "Dodo rifite ubutare mwinshi.", image: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Dodo", "Amagi 2", "Igitunguru", "Amavuta"],
    steps: ["Oza dodo.", "Teka dodo n'igitunguru.", "Vanga n'amagi yatetse."],
    benefits: ["Ubutare burinda anemia", "Folake ifasha ubwonko bw'umwana"],
    safety: "Oza dodo mu mazi meza."
  },
  {
    id: 'r7', title: "Igihaza n'ibishyimbo", desc: "Igihaza gikungahaye ku ntungamubiri.", image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=800&auto=format&fit=crop",
    time: "40 min", servings: "2", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Igihaza", "Ibishyimbo", "Amavuta", "Umunyu"],
    steps: ["Teza igihaza n'ibishyimbo.", "Sya igihaza.", "Vanga n'ibishyimbo."],
    benefits: ["Vitamini A", "Fiber n'imbaraga"],
    safety: "Teka neza."
  },
  {
    id: 'r8', title: "Avoka n'umugati", desc: "Ibiryo byoroshye byo mu gitondo.", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=800&auto=format&fit=crop",
    time: "5 min", servings: "1", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Avoka", "Umugati w'umweru", "Umunyu", "Utumatasi"],
    steps: ["Sya avoka.", "Shyira ku mugati.", "Ongeraho utumatasi."],
    benefits: ["Amavuta meza yubaka ubwonko bw'umwana", "Folate"],
    safety: "Koresha umugati mushya."
  },
  {
    id: 'r9', title: "Igitoki n'imboga", desc: "Ibiryo birimo imbaraga n'intungamubiri.", image: "https://images.unsplash.com/photo-1604328698692-f76ea9498e76?q=80&w=800&auto=format&fit=crop",
    time: "30 min", servings: "2", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Igitoki", "Imboga zivanze", "Amavuta", "Umunyu"],
    steps: ["Teza igitoki.", "Teka imboga.", "Vanga byose."],
    benefits: ["Potasiyumu", "Vitamini"],
    safety: "Teka igitoki neza."
  },
  {
    id: 'r10', title: "Isosi y'inyama n'imboga", desc: "Inyama zitanga poroteyine nyinshi.", image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop",
    time: "60 min", servings: "3", audience: "Abatwite", category: "pregnancy",
    ingredients: ["Inyama y'inka cyangwa ihene", "Imboga", "Igitunguru", "Tomate", "Amavuta"],
    steps: ["Teza inyama.", "Korera isosi na tomate n'igitunguru.", "Vanga n'imboga."],
    benefits: ["Ubutare bwinshi", "Poroteyine yubaka umubiri"],
    safety: "Teka inyama neza kugeza yumye."
  },

  // --- BREASTFEEDING (10) ---
  {
    id: 'r11', title: "Igikoma cy'intungamubiri", desc: "Igikoma gikungahaye ku mubiri.", image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Ifu y'amasaka cyangwa uburo", "Amata", "Isukari nke", "Amavuta"],
    steps: ["Vanga ifu n'amazi.", "Teka buhoro.", "Ongeraho amata n'amavuta."],
    benefits: ["Imbaraga", "Kongera amashereka"],
    safety: "Ntukongere isukari nyinshi."
  },
  {
    id: 'r12', title: "Ibishyimbo n'ibirayi", desc: "Ibiryo byoroshye kandi birimo intungamubiri.", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop",
    time: "40 min", servings: "2", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Ibishyimbo", "Ibirayi", "Igitunguru", "Amavuta"],
    steps: ["Teza ibishyimbo n'ibirayi.", "Vanga n'igitunguru."],
    benefits: ["Poroteyine", "Ubutare"],
    safety: "Teka neza."
  },
  {
    id: 'r13', title: "Isombe n'amafi", desc: "Isombe rifasha umubyeyi wonsa.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop",
    time: "35 min", servings: "2", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Amababi y'imyumbati", "Amafi", "Igitunguru", "Amavuta"],
    steps: ["Sya amababi.", "Teka isombe.", "Koraho amafi."],
    benefits: ["Calcium n'ubutare", "Omega-3 mu fi"],
    safety: "Kura amagufwa mu fi."
  },
  {
    id: 'r14', title: "Ibijumba n'amagi", desc: "Ibijumba bitanga imbaraga.", image: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=800&auto=format&fit=crop",
    time: "25 min", servings: "2", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Ibijumba", "Amagi", "Amavuta", "Umunyu"],
    steps: ["Teza ibijumba.", "Teza amagi.", "Vanga byose."],
    benefits: ["Imbaraga", "Poroteyine"],
    safety: "Teka amagi neza."
  },
  {
    id: 'r15', title: "Umuceri n'inyama", desc: "Ibiryo birimo intungamubiri nyinshi.", image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop",
    time: "45 min", servings: "2", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Umuceri", "Inyama", "Imboga", "Amavuta"],
    steps: ["Teza umuceri.", "Teka inyama n'imboga.", "Vanga."],
    benefits: ["Ubutare", "Poroteyine"],
    safety: "Teka inyama neza."
  },
  {
    id: 'r16', title: "Igihaza gitetse", desc: "Igihaza gifasha mu kongera amashereka.", image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=800&auto=format&fit=crop",
    time: "30 min", servings: "1", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Igihaza", "Amavuta", "Umunyu"],
    steps: ["Teza igihaza.", "Shyiramo amavuta n'umunyu."],
    benefits: ["Vitamini A", "Imbaraga"],
    safety: "Teka neza."
  },
  {
    id: 'r17', title: "Imboga zivanze n'amagi", desc: "Imboga nyinshi mu biryo.", image: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Imboga zivanze", "Amagi", "Igitunguru", "Amavuta"],
    steps: ["Teka imboga.", "Vanga n'amagi."],
    benefits: ["Vitamini", "Folate"],
    safety: "Teka amagi neza."
  },
  {
    id: 'r18', title: "Avoka n'imbuto", desc: "Ibiryo byoroshye kandi byiza.", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=800&auto=format&fit=crop",
    time: "5 min", servings: "1", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Avoka", "Imbuto zivanze (papayi, inanasi)"],
    steps: ["Sya avoka.", "Gabanya imbuto.", "Vanga."],
    benefits: ["Amavuta meza", "Vitamini"],
    safety: "Oza imbuto neza."
  },
  {
    id: 'r19', title: "Ifi n'ibirayi", desc: "Ifi irimo intungamubiri nyinshi.", image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=800&auto=format&fit=crop",
    time: "35 min", servings: "2", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Ifi", "Ibirayi", "Imboga", "Amavuta"],
    steps: ["Teza ibirayi.", "Koraho ifi n'imboga."],
    benefits: ["Omega-3", "Imbaraga"],
    safety: "Kura amagufwa mu fi."
  },
  {
    id: 'r20', title: "Amasaka n'amata", desc: "Amasaka atanga imbaraga.", image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Abonsa", category: "breastfeeding",
    ingredients: ["Amasaka", "Amata", "Amavuta", "Isukari nke"],
    steps: ["Teza amasaka.", "Ongeraho amata n'amavuta."],
    benefits: ["Imbaraga", "Calcium"],
    safety: "Ntukongere isukari nyinshi."
  },

  // --- BABY 6-8 MONTHS (10) ---
  {
    id: 'r21', title: "Igihaza giseye", desc: "Ibiryo byoroshye by'umwana.", image: "https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Igihaza", "Amazi"],
    steps: ["Teza igihaza.", "Sya neza.", "Vanga n'amazi make."],
    benefits: ["Vitamini A", "Imbaraga"],
    safety: "Sya neza kugira ngo umwana atarariza."
  },
  {
    id: 'r22', title: "Ibijumba biseye", desc: "Ibijumba byoroshye.", image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Ibijumba", "Amazi"],
    steps: ["Teza ibijumba.", "Sya neza."],
    benefits: ["Imbaraga", "Fiber"],
    safety: "Sya neza."
  },
  {
    id: 'r23', title: "Ibirayi biseye n'imboga", desc: "Ibirayi n'imboga byoroshye.", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop",
    time: "25 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Ibirayi", "Imboga zoroshye"],
    steps: ["Teza ibirayi n'imboga.", "Sya neza."],
    benefits: ["Vitamini", "Imbaraga"],
    safety: "Sya neza cyane."
  },
  {
    id: 'r24', title: "Avoka iseye", desc: "Avoka yoroshye ku mwana.", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=800&auto=format&fit=crop",
    time: "5 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Avoka"],
    steps: ["Sya avoka neza.", "Ha umwana nta munyu."],
    benefits: ["Amavuta meza", "Vitamini"],
    safety: "Ntukongere umunyu."
  },
  {
    id: 'r25', title: "Igikoma cy'intungamubiri", desc: "Igikoma cyoroshye.", image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?q=80&w=800&auto=format&fit=crop",
    time: "15 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Ifu y'amasaka", "Amazi", "Amata"],
    steps: ["Vanga ifu n'amazi.", "Teka buhoro."],
    benefits: ["Imbaraga", "Calcium"],
    safety: "Sya neza."
  },
  {
    id: 'r26', title: "Ibishyimbo bitogosheje", desc: "Ibishyimbo byoroshye.", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop",
    time: "30 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Ibishyimbo", "Amazi"],
    steps: ["Teza ibishyimbo.", "Sya neza."],
    benefits: ["Poroteyine", "Ubutare"],
    safety: "Sya neza kugira ngo umwana atarariza."
  },
  {
    id: 'r27', title: "Imboga ziseywe", desc: "Imboga zoroshye.", image: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Imboga zoroshye", "Amazi"],
    steps: ["Teza imboga.", "Sya neza."],
    benefits: ["Vitamini", "Folate"],
    safety: "Sya neza."
  },
  {
    id: 'r28', title: "Igi riteguwe neza", desc: "Igi ryoroshye.", image: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=800&auto=format&fit=crop",
    time: "15 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Igi", "Amazi"],
    steps: ["Teza igi neza.", "Sya neza."],
    benefits: ["Poroteyine", "Choline"],
    safety: "Teka igi neza kugeza ryumye."
  },
  {
    id: 'r29', title: "Ibitoki biteguwe", desc: "Ibitoki byoroshye.", image: "https://images.unsplash.com/photo-1604328698692-f76ea9498e76?q=80&w=800&auto=format&fit=crop",
    time: "15 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Ibitoki", "Amazi"],
    steps: ["Teza ibitoki.", "Sya neza."],
    benefits: ["Potasiyumu", "Imbaraga"],
    safety: "Sya neza."
  },
  {
    id: 'r30', title: "Ibiryo bivanze", desc: "Imboga n'ibinyamisogwe.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop",
    time: "30 min", servings: "1", audience: "Amezi 6-8", category: "baby_6_8",
    ingredients: ["Imboga", "Ibinyamisogwe", "Amazi"],
    steps: ["Teza byose.", "Sya neza."],
    benefits: ["Vitamini", "Fiber"],
    safety: "Sya neza."
  },

  // --- BABY 9-11 MONTHS (5) ---
  {
    id: 'r31', title: "Ibijumba n'ibishyimbo", desc: "Ibiryo bishyushye kandi byoroshye.", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop",
    time: "40 min", servings: "1", audience: "Amezi 9-11", category: "baby_9_11",
    ingredients: ["Ibijumba", "Ibishyimbo", "Amazi"],
    steps: ["Teza ibijumba n'ibishyimbo.", "Sya gahoro."],
    benefits: ["Poroteyine", "Imbaraga"],
    safety: "Sya neza."
  },
  {
    id: 'r32', title: "Umuceri n'ifi", desc: "Umuceri n'ifi byoroshye.", image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=800&auto=format&fit=crop",
    time: "30 min", servings: "1", audience: "Amezi 9-11", category: "baby_9_11",
    ingredients: ["Umuceri", "Ifi", "Imboga"],
    steps: ["Teza umuceri.", "Kura amagufwa mu fi.", "Vanga n'imboga."],
    benefits: ["Omega-3", "Poroteyine"],
    safety: "Kura amagufwa yose."
  },
  {
    id: 'r33', title: "Amagi n'imboga", desc: "Amagi n'imboga byoroshye.", image: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=800&auto=format&fit=crop",
    time: "20 min", servings: "1", audience: "Amezi 9-11", category: "baby_9_11",
    ingredients: ["Amagi", "Imboga"],
    steps: ["Teza amagi.", "Sya imboga.", "Vanga."],
    benefits: ["Poroteyine", "Vitamini"],
    safety: "Teka amagi neza."
  },
  {
    id: 'r34', title: "Igihaza n'amagi", desc: "Igihaza n'amagi.", image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=800&auto=format&fit=crop",
    time: "25 min", servings: "1", audience: "Amezi 9-11", category: "baby_9_11",
    ingredients: ["Igihaza", "Amagi"],
    steps: ["Teza igihaza.", "Teza amagi.", "Vanga."],
    benefits: ["Vitamini A", "Poroteyine"],
    safety: "Sya neza."
  },
  {
    id: 'r35', title: "Ibitoki n'ibishyimbo", desc: "Ibitoki n'ibishyimbo.", image: "https://images.unsplash.com/photo-1604328698692-f76ea9498e76?q=80&w=800&auto=format&fit=crop",
    time: "30 min", servings: "1", audience: "Amezi 9-11", category: "baby_9_11",
    ingredients: ["Ibitoki", "Ibishyimbo"],
    steps: ["Teza ibitoki n'ibishyimbo.", "Sya gahoro."],
    benefits: ["Imbaraga", "Poroteyine"],
    safety: "Sya neza."
  },

  // --- CHILD 12-24 MONTHS (5) ---
  {
    id: 'r36', title: "Ibiryo by'umuryango", desc: "Ibiryo by'umuryango byoroshye.", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop",
    time: "45 min", servings: "2", audience: "Amezi 12-24", category: "child_12_24",
    ingredients: ["Umuceri", "Ibishyimbo", "Imboga"],
    steps: ["Teza byose.", "Gabanya ibiryo mu duce duto."],
    benefits: ["Indyo yuzuye", "Imbaraga"],
    safety: "Gabanya ibiryo mu duce duto kugira ngo umwana ararize."
  },
  {
    id: 'r37', title: "Inyama n'imboga", desc: "Inyama n'imboga.", image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop",
    time: "50 min", servings: "2", audience: "Amezi 12-24", category: "child_12_24",
    ingredients: ["Inyama", "Imboga"],
    steps: ["Teza inyama.", "Teka imboga.", "Gabanya."],
    benefits: ["Ubutare", "Poroteyine"],
    safety: "Gabanya inyama mu duce duto."
  },
  {
    id: 'r38', title: "Ifi n'umuceri", desc: "Ifi n'umuceri.", image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=800&auto=format&fit=crop",
    time: "35 min", servings: "2", audience: "Amezi 12-24", category: "child_12_24",
    ingredients: ["Ifi", "Umuceri", "Imboga"],
    steps: ["Teza umuceri.", "Kura amagufwa mu fi.", "Vanga."],
    benefits: ["Omega-3", "Imbaraga"],
    safety: "Kura amagufwa yose."
  },
  {
    id: 'r39', title: "Amagi n'umugati", desc: "Amagi n'umugati.", image: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=800&auto=format&fit=crop",
    time: "15 min", servings: "1", audience: "Amezi 12-24", category: "child_12_24",
    ingredients: ["Amagi", "Umugati"],
    steps: ["Teza amagi.", "Gabanya umugati."],
    benefits: ["Poroteyine", "Imbaraga"],
    safety: "Teka amagi neza."
  },
  {
    id: 'r40', title: "Ibijumba n'amata", desc: "Ibijumba n'amata.", image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=800&auto=format&fit=crop",
    time: "25 min", servings: "1", audience: "Amezi 12-24", category: "child_12_24",
    ingredients: ["Ibijumba", "Amata"],
    steps: ["Teza ibijumba.", "Vanga n'amata."],
    benefits: ["Calcium", "Imbaraga"],
    safety: "Koresha amata yatetse."
  }
]

export const ARTICLES = [
  { id: 'a1', title: "Akamaro ko kurya indyo yuzuye", icon: "apple", content: "Indyo yuzuye igizwe n'ibiryo bitandukanye: ibinyampeke, poroteyine, imboga n'imbuto, n'amavuta meza. Ibi bituma umubiri ubona intungamubiri zose zikenewe." },
  { id: 'a2', title: "Ibyo umubyeyi utwite akwiye kurya", icon: "health", content: "Umubyeyi utwite akwiye kurya ibiryo birimo ubutare (nk'ibishyimbo, inyama, imboga), aside folike (nk'imboga z'icyatsi, amagi), na calcium (nk'amata, amafi mato)." },
  { id: 'a3', title: "Akamaro ka poroteyine mu mubiri", icon: "heart", content: "Poroteyine ifasha mu kubaka no gusana umubiri wawe n'ubw'umwana. Uyisanga mu bishyimbo, amagi, inyama, amafi, n'amata." },
  { id: 'a4', title: "Uko umubyeyi yakwirinda kubura amaraso", icon: "blood", content: "Kubura amaraso (anemia) ni ikibazo gikunze kubaho mu batwite. Kurya ibiryo birimo ubutare (nk'umwijima, inyama, ibishyimbo) hamwe n'ibirimo Vitamini C (nk'imbuto) bifasha mu kwinjiza ubutare." },
  { id: 'a5', title: "Akamaro k'imbuto n'imboga", icon: "apple", content: "Imbuto n'imboga zitanga vitamini, imyunyu ngugu, na fiber. Zifasha mu kurinda indwara no mu igogorwa ryiza." },
  { id: 'a6', title: "Akamaro k'amazi mu mubiri", icon: "water", content: "Amazi afasha mu gutwara intungamubiri mu mubiri, mu kubatura umwanda, no mu kurinda kubura amazi. Nywa nibura litiro 2 ku munsi." },
  { id: 'a7', title: "Imirire y'umubyeyi wonsa", icon: "user", content: "Umubyeyi wonsa akeneye kurya neza cyane kuko intungamubiri ziva mu maraso ye zikajya mu mashereka. Ongeza ku biryo byawe kandi unywe amazi menshi." },
  { id: 'a8', title: "Ibiribwa biboneka mu Rwanda", icon: "location", content: "Hari ibiryo byinshi byiza biboneka mu Rwanda: ibishyimbo, isombe, dodo, ibijumba, ibirayi, amagi, n'ifi. Ntibigomba kuba bihenze kugira ngo bibe byiza." },
  { id: 'a9', title: "Uko wategura indyo yuzuye", icon: "list", content: "Ntugomba kugura ibiryo bihenze cyane. Ibishyimbo n'imboga birahagije kugira ngo ubone indyo yuzuye. Tegura ibiryo bitatu ku munsi kandi urye utuntu hagati yabyo." },
  { id: 'a10', title: "Uko wategurira umwana ibiryo", icon: "baby", content: "Karaba intoki mbere yo guteka no mbere yo kugaburira umwana. Koresha amazi meza. Bika ibiryo mu buryo buboneye." },
  { id: 'a11', title: "Ibintu bituma umwana agira imirire mibi", icon: "alert", content: "Kutarya ibiryo bihagije, kurwara kenshi, cyangwa kurya ibiryo bidafite intungamubiri bishobora gutuma umwana agira imirire mibi." },
  { id: 'a12', title: "Uko wamenya ko umwana akura neza", icon: "health", content: "Kurikirana ibiro by'umwana ku kigo nderabuzima ni uburyo bwiza bwo kumenya niba akura neza. Umwana ukura neza aba afite imbaraga kandi afite uruhu rwiza." },
  { id: 'a13', title: "Kugabanya ingaruka zo kubura intungamubiri", icon: "alert", content: "Kurya ibiryo bitandukanye buri munsi, kurya kenshi utuntu duto, no gukurikiza inama z'umuganga bifasha mu kwirinda kubura intungamubiri." },
  { id: 'a14', title: "Imyizerere itari yo ku mirire", icon: "alert", content: "Ntabwo ari ukuri ko amashereka ya mbere (colostrum) ari mabi. Ntabwo ari ukuri ko umwana atagomba kurya amagi. Vugana n'umukozi w'ubuzima ku myizerere yawe." },
  { id: 'a15', title: "Gukomeza konsa nyuma y'amezi 6", icon: "heart", content: "Amashereka akomeza kuba ingenzi nyuma y'amezi 6. Ugomba gutangira guha umwana ibiryo byunganira, ariko ukomeze konsa kugeza ku myaka 2." }
]