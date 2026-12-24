export type Tip = { title: string; body: string; icon: string }

/** A 14-day rotating cycle of mother/girl health education. */
export const TIPS: Tip[] = [
  { icon: 'droplet', title: 'Kunywa amazi ahagije',
    body: "Kunywa nibura litiro 2 z'amazi ku munsi bifasha umubiri wawe gukora neza, cyane cyane iyo utwite cyangwa urimo konsa." },
  { icon: 'leaf', title: "Imboga n'imbuto buri munsi",
    body: "Gerageza kurya imboga cyangwa imbuto kuri buri fungu. Bitanga intungamubiri zikenewe kandi birinda indwara." },
  { icon: 'sparkles', title: 'Gusukura intoki',
    body: "Sukura intoki n'amazi n'isabune mbere yo kurya na nyuma yo kujya mu bwato. Ni uburyo bworoshye bwo kwirinda indwara." },
  { icon: 'moon', title: 'Kuruhuka bihagije',
    body: 'Sinzirira amasaha 7–9 ku munsi. Kuruhuka neza bifasha umubiri wawe kwiyubaka no kurwanya indwara.' },
  { icon: 'activity', title: 'Gutambuka buri munsi',
    body: 'Gutambuka iminota 20 buri munsi bitera umubiri imbaraga kandi bigabanya stress. Tangira buhoro ujye wongera.' },
  { icon: 'heart', title: 'Kwita ku mutima wawe',
    body: "Vugana n'inshuti cyangwa umuryango iyo wumva ubabaye. Kwita ku mutima ni kimwe no kwita ku mubiri." },
  { icon: 'health', title: 'Gusura muganga iyo utwite',
    body: "Jya kwa muganga nibura inshuro 4 mu gihe utwite. Bifasha kumenya niba wowe n'umwana uri muzima." },
  { icon: 'alert-triangle', title: "Ibimenyetso by'akaga",
    body: 'Iyo ubonye amaraso, umutwe uremereye cyane, cyangwa inda ibabaza cyane — jya kwa muganga ako kanya.' },
  { icon: 'egg', title: 'Ibiryo birimo ubutare',
    body: "Ibiryo nk'imboga z'icyatsi, inyama n'amagi birimo ubutare bukomeza umubiri wawe, cyane cyane iyo utwite." },
  { icon: 'ban', title: 'Kugabanya umunyu',
    body: "Kugabanya umunyu mu biryo bifasha kurinda umuvuduko w'amaraso mwinshi. Koresha ibirungo by'umwimerere." },
  { icon: 'baby', title: 'Gusura muganga nyuma yo kubyara',
    body: 'Nyuma yo kubyara, sura muganga nibura inshuro 2 mu mezi 6. Bifasha kureba uko wowe n\'umwana mumeze.' },
  { icon: 'ban', title: 'Kwirinda ibiyobyabwenge',
    body: "Kunywa inzoga nyinshi cyangwa kuyoberwa bishobora kwangiza umwana uri mu nda. Vugana n'umuganga niba ufite ikibazo." },
  { icon: 'syringe', title: "Gukurikirana urukingo",
    body: "Kubahiriza gahunda y'urukingo birinda wowe n'umwana wawe indwara zikomeye." },
  { icon: 'sparkles', title: 'Kwita ku mihango',
    body: "Hindura umwenda w'isukari buri masahe 4–6 kugira ngo wirinde infektion. Koresha amazi meza n'isabune." },
]

/** Pick a tip based on the day of the year — same tip all day, rotates at midnight. */
export function todayTip(date = new Date()): Tip {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0)
  const day = Math.floor((date.getTime() - start) / 86_400_000)
  return TIPS[day % TIPS.length]
}