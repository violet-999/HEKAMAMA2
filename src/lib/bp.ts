export function classifyBP(systolic: number, diastolic: number) {
  if (systolic >= 180 || diastolic >= 120) return { level: 'red', text: 'Byihutirwa cyane' }
  if (systolic >= 140 || diastolic >= 90) return { level: 'orange', text: 'Umuvuduko mwinshi' }
  if (systolic >= 120 || diastolic >= 80) return { level: 'yellow', text: 'Witegereze' }
  if (systolic < 90 || diastolic < 60) return { level: 'yellow', text: 'Umuvuduko muke' }
  return { level: 'green', text: 'Ni mwiza' }
}