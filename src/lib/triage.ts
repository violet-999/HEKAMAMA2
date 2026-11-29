import type { Level } from './bp'
const EM = 'Call SAMU 912 or the 114 health line (verify numbers locally) or go to the nearest health facility now. Kinyarwanda: Hamagara 912 cyangwa ujye ku bitaro byegereye ako kanya.'
/** Scripted demo triage. Replace this function with a real AI API call; keep the safety rules. */
export function triage(q: string): { level: Level; text: string } {
  const t = q.toLowerCase()
  if (/suicid|kill myself|hurt myself|end my life|want to die|better off dead/.test(t))
    return { level: 'red', text: 'I am glad you told me. You deserve support from a person right now. Please tell someone near you and do not stay alone. Call the 114 health line or SAMU 912, or go to the nearest health facility.' }
  if (/bleed|not felt|not move|movement|blurr|vision|seizure|convuls|chest pain|breath|waters broke|faint|severe headache/.test(t))
    return { level: 'red', text: 'This may be a danger sign. I cannot diagnose, but do not wait. ' + EM }
  if (/period/.test(t) && /late|missed|irregular/.test(t))
    return { level: 'green', text: 'Periods can be late because of stress, illness, weight change, hormones, being new to menstruating, or pregnancy. See a health worker if you miss 3 periods in a row or have severe pain or very heavy bleeding.' }
  if (/headache|swelling|pain|cramp|fever/.test(t))
    return { level: 'amber', text: 'I cannot tell the cause from a message. In pregnancy, a headache with swelling or vision change needs a same-day check. Contact your clinic or a Community Health Worker.' }
  return { level: 'green', text: 'I give general health education only and I am not a doctor. Tell me more, or browse Learn. If something feels seriously wrong, go to a health facility.' }
}
