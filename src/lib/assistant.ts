import { ANC_KNOWLEDGE, CHAT_KNOWLEDGE } from './knowledgeBase'

export function processMessage(query: string): { text: string; urgency: string } {
  const q = query.toLowerCase().trim()

  // 1. Check for Greetings
  if (CHAT_KNOWLEDGE.greetings.some(g => q.includes(g))) {
    const res = CHAT_KNOWLEDGE.greeting_responses[Math.floor(Math.random() * CHAT_KNOWLEDGE.greeting_responses.length)]
    return { text: res, urgency: 'routine' }
  }

  // 2. Check for Thanks
  if (CHAT_KNOWLEDGE.thanks.some(t => q.includes(t))) {
    return { text: CHAT_KNOWLEDGE.thanks_responses[0], urgency: 'routine' }
  }

  // 3. Emergency Fast-Track (Danger Signs)
  const emergencyKeywords = ['amaraso', 'ibise', 'umutwe uremereye', 'kuzungera', 'kuruka cyane', 'kubyimba', 'ntiyanyeganyega', 'umuriro', 'inda ibabaza','umutwe','kuribwa mu nda','guhinda umushyitsi','gukonja cyane','ibise','guhinda umushyitsi','kubyimba mu maso','kubyimba mu biganza']
  if (emergencyKeywords.some(k => q.includes(k))) {
    const danger = ANC_KNOWLEDGE.find(k => k.id === 'ANC-003')
    if (danger) return { text: danger.answer_rw, urgency: 'emergency' }
  }

  // 4. Search Knowledge Base for best match
  // We score entries based on how many words from the user's query match the question examples
  let bestMatch = null
  let highestScore = 0

  for (const entry of ANC_KNOWLEDGE) {
    let score = 0
    const keywords = entry.question_examples.join(' ').toLowerCase() + ' ' + entry.topic.replace(/_/g, ' ')
    const qWords = q.split(/\s+/)
    
    qWords.forEach(word => {
      if (word.length > 2 && keywords.includes(word)) score += 1
    })

    if (score > highestScore) {
      highestScore = score
      bestMatch = entry
    }
  }

  // If we found a good match (score > 1), return it
  if (bestMatch && highestScore > 1) {
    return { text: bestMatch.answer_rw, urgency: bestMatch.urgency }
  }

  // 5. Fallback
  return { text: CHAT_KNOWLEDGE.fallback, urgency: 'routine' }
}