import kbData from './kb.json'

type KbEntry = {
  id: string
  category: string
  urgency: string
  questions: string[]
  answer: string
  escalate: boolean
}

type TriageRule = {
  id: string
  level: string
  patterns: string[]
  response_rw: string
}

// 1. DICTIONARY OF RELATED WORDS (Synonym Expansion)
// This helps the AI understand different ways people speak.
const SYNONYMS: Record<string, string[]> = {
  "inda": ["gutwita", "utwite", "twite", "pregnancy","ndatwite","aratwite"],
  "amaraso": ["kuva amaraso", "gukuka", "bleeding","kuva amaraso menshi","gukuka cyane","kuva"],
  "kuruka": ["isereri", "guhitwa", "vomiting", "nauseous","kunnya","ibikezikezi"],
  "ububabare": ["kuribwa", "kubabara", "guhinda", "pain"],
  "umwana": ["uruhinja", "baby", "newborn"],
  "konsa": ["konka", "amashereka", "ibere", "breastfeeding"],
  "imihango": ["ukwezi", "uruzinduko", "period", "menstruation", "cycle","imihango yanjye"],
  "umuriro": ["gushyuha", "fever", "malariya"],
  "umutwe": ["headache", "kubabara umutwe"],
  "amazi": ["water", "amazi yacitse","amavangingo","amazi y'inda"],
  "ibinini": ["imiti", "medicine", "pills", "fer","umuti"],
  "kubyara": ["babyara", "kubagwa", "birth", "csection","kwibaruka","kubona umwana"],
  "agahinda": ["kurira", "depression", "stress", "sad","stress","guhangayika","guhangayika cyane"],
  "umufasha": ["umugabo", "umugore", "partner", "spouse","umukunzi","umugore wanjye","umugabo wanjye"],
  "ubuzima": ["health", "wellness", "medical"],
}

const HAPPY_KEYWORDS = ["nishimye", "byiza cyane", "natoye", "nabonye akazi", "inkuru nziza", "ndaseka", "natsinze", "umunsi mwiza","hhhh","hahaha","hehehe","ndanezerewe","ndishimye","byiza","urakoze","ndabishimiye"]
const HAPPY_RESPONSES = [
  "Hahaha! Ndabyishimiye cyane! 🥳 Nkumbwira ibindi byabaye.",
  "Yeeee! Ndaseka cyane n'ibyishimo! Urakoze kubinsangiza. 🎉",
  "Ndishimye cyane kumva ko hari ibintu byiza bikubaho! 😊"
]

const CATEGORY_IMAGES: Record<string, string> = {
  "Inda": "/images/pregnancy.jpg",
  "Nyuma yo kubyara": "/images/postpartum.jpg",
  "Konsa": "/images/breastfeeding.jpg",
  "Umwana uvuka": "/images/newborn.jpg",
  "Abakobwa n’imihango": "/images/period.jpg",
  "Umufasha n’umuryango": "/images/partner.jpg",
}

// 2. HELPER FUNCTION: Expand query with related words
function expandQuery(query: string): string[] {
  const words = query.toLowerCase().replace(/[^\w\sàâçéèêëîïôûùüÿñæœ]/gi, '').split(/\s+/)
  let expanded = [...words]

  words.forEach(word => {
    // If the word matches a key in our dictionary, add its synonyms
    Object.keys(SYNONYMS).forEach(key => {
      if (word.includes(key) || key.includes(word)) {
        expanded = [...expanded, ...SYNONYMS[key]]
      }
    })
  })

  return Array.from(new Set(expanded)) // Remove duplicates
}

export function processMessage(query: string): { text: string; urgency: string; image?: string } {
  const q = query.toLowerCase().trim()

  // --- A. CASUAL CHAT & LAUGHING ---
  if (HAPPY_KEYWORDS.some(k => q.includes(k))) {
    const res = HAPPY_RESPONSES[Math.floor(Math.random() * HAPPY_RESPONSES.length)]
    return { text: res, urgency: 'routine' }
  }
  if (q.includes("muraho") || q.includes("amakuru") || q.includes("bite")) {
    return { text: "Muraho mubyeyi! Ndi HekaMama (Impuguke Heritier). Ni iki nagufasha uyu munsi?", urgency: 'routine' }
  }
  if (q.includes("urakoze") || q.includes("murakoze")) {
    return { text: "Murakoze! Ni ibyishimo kugufasha. Ukomeze wite ku buzima bwawe. 😊", urgency: 'routine' }
  }

  // --- B. EMERGENCY TRIAGE (Red / Amber) ---
  const rules = kbData.triage_rules as TriageRule[]
  for (const rule of rules) {
    if (rule.patterns.some(pattern => q.includes(pattern.toLowerCase()))) {
      return { 
        text: rule.response_rw, 
        urgency: rule.level,
        image: '/images/danger.jpg'
      }
    }
  }

  // --- C. SMART SEARCH (Scoring Algorithm) ---
  const entries = kbData.entries as KbEntry[]
  let bestMatch: KbEntry | null = null
  let highestScore = 0

  // Expand user query to include related words
  const expandedQueryWords = expandQuery(q)

  for (const entry of entries) {
    let score = 0
    
    // Combine questions and answer into one searchable text block
    const searchableText = (entry.questions.join(' ') + ' ' + entry.answer + ' ' + entry.category).toLowerCase()
    
    // Give points for every word that matches
    expandedQueryWords.forEach(word => {
      if (word.length > 2 && searchableText.includes(word)) {
        score += 1
        
        // Give extra points if the word is in the exact example questions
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

  // If we found a reasonably good match (score of 3 or more)
  if (bestMatch && highestScore >= 3) {
    return { 
      text: bestMatch.answer, 
      urgency: bestMatch.urgency,
      image: CATEGORY_IMAGES[bestMatch.category] 
    }
  }

  // --- D. FALLBACK ---
  return { 
    text: "Mubyeyi! niki kindi waba ushaka kumenya ku buzima bwawe cyangwa kubuzima bwumwana? Niba ukeneye gusurwa numuganga jya hasi ahanditse servisi uhitemo umuganga agusure murugo.", 
    urgency: 'routine' 
  }
}