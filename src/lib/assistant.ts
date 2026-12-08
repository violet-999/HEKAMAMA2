import kbData from './kb.json'

type KbEntry = {
  id: string
  category: string
  urgency: string
  questions: string[]
  answer: string
}

type TriageRule = {
  id: string
  level: string
  patterns: string[]
  response_rw: string
}

// 1. DICTIONARY OF RELATED WORDS (Synonym Expansion)
const SYNONYMS: Record<string, string[]> = {
  "inda": ["gutwita", "utwite", "twite", "pregnancy"],
  "amaraso": ["kuva amaraso", "gukuka", "bleeding", "blood"],
  "kuruka": ["isereri", "kuhitwa", "vomiting", "nauseous", "vomit"],
  "ububabare": ["kuribwa", "kubabara", "guhinda", "pain", "hurt"],
  "umwana": ["uruhinja", "baby", "newborn", "child"],
  "konsa": ["konka", "amashereka", "ibere", "breastfeeding", "breastfeed"],
  "ukwezi": ["uruzinduko", "imihango", "period", "menstruation", "cycle"],
  "umuriro": ["gushyuha", "fever", "malaria"],
  "umutwe": ["headache", "kubabara umutwe"],
  "amazi": ["water", "amazi yacitse"],
  "ibinini": ["imiti", "medicine", "pills", "fer"],
  "kubyara": ["babyara", "kubagwa", "birth", "csection"],
  "agahinda": ["kurira", "depression", "stress", "sad"]
}

const HAPPY_KEYWORDS = ["nishimye", "byiza cyane", "natoye", "nabonye akazi", "inkuru nziza", "ndaseka", "natsinze", "umunsi mwiza", "happy", "good news"]
const HAPPY_RESPONSES = [
  "Hahaha! Ndabishimiye cyane! 🥳 Nkumbwira ibindi byabaye.",
  "Yeeee! Ndaseka cyane n'ibyishimo! Urakoze kubinsangiza. 🎉",
  "Ndishimye cyane kumva ko hari ibintu byiza bikubaho! 😊"
]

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

  // --- VERSION CHECK ---
  if (q.includes("version") || q.includes("verisiyo") || q.includes("umufasha verisiyo")) {
    return { 
      text: "Ndi Impuguke Heritier, verisiyo ya UMUFASA. Nkoreshwa muri HekaMama ngo ngufashe ku byerekeye ubuzima bw'umubyeyi n'umwana. Nshobora kugufasha iki uyu munsi?", 
      urgency: 'routine' 
    }
  }

  // --- A. CASUAL CHAT & LAUGHING ---
  if (HAPPY_KEYWORDS.some(k => q.includes(k))) {
    const res = HAPPY_RESPONSES[Math.floor(Math.random() * HAPPY_RESPONSES.length)]
    return { text: res, urgency: 'routine' }
  }

  // Greetings (Neutral, not assuming pregnancy)
  if (q.includes("muraho") || q.includes("amakuru") || q.includes("bite") || q.includes("hello") || q.includes("hi")) {
    return { 
      text: "Muraho! Ndi HekaMama, umufasha wawe mu by'ubuzima bw'ababyeyi n'abana. Ntabwo ndi umuganga, ariko nshobora kuguha inyigisho z'ubuzima. Ni iki nagufasha uyu munsi?", 
      urgency: 'routine' 
    }
  }
  
  if (q.includes("urakoze") || q.includes("murakoze") || q.includes("thank you")) {
    return { text: "Murakoze! Ni ibyishimo kugufasha. Ukomeze wite ku buzima bwawe. 😊", urgency: 'routine' }
  }

  // --- B. EMERGENCY TRIAGE (Red / Amber) ---
  const rules = kbData.triage_rules as TriageRule[]
  for (const rule of rules) {
    if (rule.patterns.some(pattern => q.includes(pattern.toLowerCase()))) {
      return { 
        text: rule.response_rw, 
        urgency: rule.level
      }
    }
  }

  // --- C. SMART SEARCH (Scoring Algorithm) ---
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
    return { 
      text: bestMatch.answer, 
      urgency: bestMatch.urgency
    }
  }

  // --- D. FALLBACK (Strict Medical Safety) ---
  // If it doesn't know, it must not guess.
  return { 
    text: "Mbabarira, sinzi neza igisubizo kuri iki kibazo. Kugira ngo ntakugirira inama mbi, nakugira inama yo kubaza umukozi w'ubuzima cyangwa kujya ku kigo nderabuzima kikwegereye. Ntabwo nshobora gusimbura umuganga.", 
    urgency: 'routine' 
  }
}