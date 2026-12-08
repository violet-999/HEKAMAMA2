export type PregnancyProfile = {
  id?: string
  dating_method: 'lmp' | 'edd' | 'confirmed'
  last_menstrual_period?: string
  estimated_due_date?: string
  confirmed_weeks?: number
  confirmed_days?: number
  confirmation_date?: string
}

export function calculatePregnancyDetails(profile: PregnancyProfile) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let totalDaysPregnant = 0
  let edd: Date | null = null

  if (profile.dating_method === 'lmp' && profile.last_menstrual_period) {
    const lmp = new Date(profile.last_menstrual_period)
    const diffTime = today.getTime() - lmp.getTime()
    totalDaysPregnant = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    // EDD is LMP + 280 days
    edd = new Date(lmp)
    edd.setDate(edd.getDate() + 280)
  } 
  else if (profile.dating_method === 'edd' && profile.estimated_due_date) {
    edd = new Date(profile.estimated_due_date)
    const diffTime = edd.getTime() - today.getTime()
    const daysRemaining = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    totalDaysPregnant = 280 - daysRemaining
  }
  else if (profile.dating_method === 'confirmed' && profile.confirmed_weeks !== undefined && profile.confirmation_date) {
    const confirmDate = new Date(profile.confirmation_date)
    const diffTime = today.getTime() - confirmDate.getTime()
    const daysSinceConfirm = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    const daysAtConfirm = (profile.confirmed_weeks * 7) + (profile.confirmed_days || 0)
    totalDaysPregnant = daysAtConfirm + daysSinceConfirm

    edd = new Date()
    edd.setDate(edd.getDate() + (280 - totalDaysPregnant))
  }

  // Safety bounds
  if (totalDaysPregnant < 0) totalDaysPregnant = 0
  if (totalDaysPregnant > 300) totalDaysPregnant = 300

  const weeks = Math.floor(totalDaysPregnant / 7)
  const days = totalDaysPregnant % 7

  let trimester = 1
  if (weeks >= 14 && weeks < 28) trimester = 2
  if (weeks >= 28) trimester = 3

  return {
    weeks,
    days,
    trimester,
    edd: edd ? edd.toISOString().split('T')[0] : null,
    daysRemaining: Math.max(0, 280 - totalDaysPregnant)
  }
}