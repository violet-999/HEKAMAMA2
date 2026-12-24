import kbData from './kb.json'

type KbEntry = { id: string; category: string; urgency: string; questions: string[]; answer: string }
type TriageRule = { id: string; level: string; patterns: string[]; response_rw: string }

const SYNONYMS: Record<string, string[]> = {
  'inda': ['gutwita', 'utwite', 'twite', 'pregnancy'],
  'amaraso': ['kuva amaraso', 'gukuka', 'bleeding', 'blood'],
  'kuruka': ['isereri', 'kuhitwa', 'vomiting', 'nauseous', 'vomit'],
  'ububabare': ['kuribwa', 'kubabara', 'guhinda', 'pain', 'hurt'],
  'umwana': ['uruhinja', 'baby', 'newborn', 'child'],
  'konsa': ['konka', 'amashereka', 'ibere', 'breastfeeding', 'breastfeed'],
  'ukwezi': ['uruzinduko', 'imihango', 'period', 'menstruation', 'cycle'],
  'umuriro': ['gushyuha', 'fever', 'malaria'],
  'umutwe': ['headache', 'kubabara umutwe'],
  'amazi': ['water', 'amazi yacitse'],
  'ibinini': ['imiti', 'medicine', 'pills', 'fer'],
  'kubyara': ['babyara', 'kubagwa', 'birth', 'csection'],
  'agahinda': ['kurira', 'depression', 'stress', 'sad'],
}

const HAPPY_KEYWORDS = ['nishimye', 'byiza cyane', 'natoye', 'nabonye akazi', 'inkuru nziza', 'ndaseka', 'natsinze', 'umunsi mwiza', 'happy', 'good news']
const HAPPY_RESPONSES = [
  'Hahaha! Ndabishimiye cyane! Nkumbwira ibindi byabaye.',
  'Yeeee! Ndaseka cyane n\'ibyishimo! Urakoze kubinsangiza.',
  'Ndishimye cyane kumva ko hari ibintu byiza bikubaho!',
]

// Precision gate: single-word patterns that are too ambiguous to fire alone
const AMBIGUOUS_BY_RULE: Record<string, string[]> = {
  T02_bleeding_pregnancy: ['amaraso', 'kuva', 'blood'],
  T03_severe_headache_vision: ['umutwe', 'isereri'],
  T06_waters_or_labour: ['amazi', 'ibizi'],
  T08_postpartum_infection: ['umunuko', 'agahuyu'],
  T12_leg_swelling_postpartum: ['amaguru'],
  T14_severe_vomiting: ['kuruka', 'gusepfura', 'guhitwa', 'isereri'],
  T15_urinary: ['kunyara'],
  T16_breast_redness: ['ibere'],
}

const SEVERITY_QUALIFIERS = ['cyane', 'kenshi', 'menshi', 'bikabije', 'birabaza', 'birababaza', 'kanya', 'akanya', 'vuba', 'ntabasha', 'sinshobora']
const CONTEXT_WORDS = ['ndatwite', 'utwite', 'twite', 'inda', 'kubyara', 'nyuma yo kubyara', 'umwana', 'uruhinja', 'pregnant', 'baby', 'imihango']
const SELF_HARM_EXPLICIT = ['kwiyahura', 'nshaka gupfa', 'ndishaka gupfa', 'nishaka gupfa', 'kwigirira nabi', 'nibaye ntapfuye', 'sinshaka kubaho', 'kill myself', 'want to die', 'end my life', 'suicide', 'je veux mourir', 'me suicider']

function expandQuery(query: string): string[] {
  const words = query.toLowerCase().replace(/[^\w\sàâçéèêëîïôûùüÿñæœ]/gi, '').split(/\s+/)
  let expanded = [...words]
  words.forEach(word => {
    Object.keys(SYNONYMS).forEach(key => {
      if (word.includes(key) || key.includes(word)) {
        expanded = [...expanded, ...SYNONYMS[key]]
      }
    })
  })
  return Array.from(new Set(expanded))
}

export function processMessage(query: string): { text: string; urgency: string } {
  const q = query.toLowerCase().trim()

  if (q.includes('version') || q.includes('verisiyo') || q.includes('umufasha verisiyo')) {
    return {
      text: "Ndi HekaMama, umufasha wawe mu by'ubuzima bw'ababyeyi n'abana. Nkoreshwa muri HekaMama ngo ngufashe ku byerekeye ubuzima bw'umubyeyi n'umwana. Nshobora kugufasha iki uyu munsi?",
      urgency: 'routine',
    }
  }

  if (HAPPY_KEYWORDS.some(k => q.includes(k))) {
    return { text: HAPPY_RESPONSES[Math.floor(Math.random() * HAPPY_RESPONSES.length)], urgency: 'routine' }
  }

  if (q.includes('muraho') || q.includes('amakuru') || q.includes('bite') || q.includes('hello') || q.includes('hi')) {
    return {
      text: "Muraho! Ndi HekaMama, umufasha wawe mu by'ubuzima bw'ababyeyi n'abana. Ntabwo ndi umuganga, ariko nshobora kuguha inyigisho z'ubuzima. Ni iki nagufasha uyu munsi?",
      urgency: 'routine',
    }
  }

  if (q.includes('urakoze') || q.includes('murakoze') || q.includes('thank you')) {
    return { text: 'Murakoze! Ni ibyishimo kugufasha. Ukomeze wite ku buzima bwawe.', urgency: 'routine' }
  }

  // TRIAGE with precision gate
  const rules = kbData.triage_rules as TriageRule[]
  for (const rule of rules) {
    if (rule.id === 'T01_self_harm') {
      if (SELF_HARM_EXPLICIT.some(p => q.includes(p))) {
        return { text: rule.response_rw, urgency: rule.level }
      }
      continue
    }

    const matched = rule.patterns.filter(p => q.includes(p.toLowerCase()))
    if (matched.length === 0) continue

    const ambiguous = AMBIGUOUS_BY_RULE[rule.id] || []
    const hasSpecificMatch = matched.some(p => !ambiguous.includes(p.toLowerCase()))

    if (hasSpecificMatch) {
      return { text: rule.response_rw, urgency: rule.level }
    }

    const hasConfirmer = SEVERITY_QUALIFIERS.some(w => q.includes(w)) || CONTEXT_WORDS.some(w => q.includes(w))
    if (hasConfirmer) {
      return { text: rule.response_rw, urgency: rule.level }
    }
  }

  // SCORING
  const entries = kbData.entries as KbEntry[]
  let bestMatch: KbEntry | null = null
  let highestScore = 0
  const expandedQueryWords = expandQuery(q)

  for (const entry of entries) {
    let score = 0
    const searchableText = (entry.questions.join(' ') + ' ' + entry.answer + ' ' + entry.category).toLowerCase()
    expandedQueryWords.forEach(word => {
      if (word.length > 2 && searchableText.includes(word)) {
        score += 1
        if (entry.questions.join(' ').toLowerCase().includes(word)) {
          score += 2
        }
      }
    })
    if (score > highestScore) {
      highestScore = score
      bestMatch = entry
    }
  }

  if (bestMatch && highestScore >= 3) {
    return { text: bestMatch.answer, urgency: bestMatch.urgency }
  }

  return {
    text: "Mbabarira, sinzi neza igisubizo kuri iki kibazo. Kugira ngo ntakugirigire inama mbi, nakugira inama yo kubaza umukozi w'ubuzima cyangwa kujya ku kigo nderabuzima kikwegereye. Ntabwo nshobora gusimbura umuganga.",
    urgency: 'routine',
  }
}