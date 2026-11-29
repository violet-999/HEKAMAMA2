export type Level = 'red' | 'amber' | 'green'
export function classifyBP(s: number, d: number): { level: Level; text: string } {
  if (s >= 160 || d >= 110) return { level: 'red', text: 'Severe range: seek care now' }
  if (s >= 140 || d >= 90) return { level: 'amber', text: 'High: contact your clinic today' }
  return { level: 'green', text: 'In the usual range' }
}
