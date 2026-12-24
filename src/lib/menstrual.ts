export type CyclePhase = 'menstruation' | 'follicular' | 'ovulation' | 'luteal'

export type CycleLog = {
  id: string
  start_date: string
  end_date: string | null
  flow_intensity?: string | null
  pain_level?: number | null
  notes?: string | null
}

export type CycleState = {
  hasData: boolean
  currentDay: number | null
  cycleLength: number
  periodLength: number
  phase: CyclePhase | null
  phaseLabel: string
  phaseDescription: string
  phaseColor: string
  nextPeriodDate: string | null
  ovulationDate: string | null
  fertileStart: string | null
  fertileEnd: string | null
  regularity: 'regular' | 'irregular' | 'unknown'
  confidence: 'low' | 'medium' | 'high'
  cyclesAnalyzed: number
  isPeriodDay: boolean
  isOvulationWindow: boolean
  isInFertileWindow: boolean
  daysUntilNextPeriod: number | null
  isOverdue: boolean
}

const DEFAULT_CYCLE = 28
const DEFAULT_PERIOD = 5

export const day = (isoDate: string) =>
  Math.floor(Date.parse(isoDate + 'T00:00:00Z') / 86400000)

export const isoFromDay = (d: number) =>
  new Date(d * 86400000).toISOString().slice(0, 10)

export const todayIso = () => new Date().toISOString().slice(0, 10)

export function calculateCycleState(cycles: CycleLog[], today: Date = new Date()): CycleState {
  const sorted = [...cycles].sort((a, b) => b.start_date.localeCompare(a.start_date))

  const empty: CycleState = {
    hasData: false,
    currentDay: null,
    cycleLength: DEFAULT_CYCLE,
    periodLength: DEFAULT_PERIOD,
    phase: null,
    phaseLabel: '',
    phaseDescription: '',
    phaseColor: '#8B5CF6',
    nextPeriodDate: null,
    ovulationDate: null,
    fertileStart: null,
    fertileEnd: null,
    regularity: 'unknown',
    confidence: 'low',
    cyclesAnalyzed: 0,
    isPeriodDay: false,
    isOvulationWindow: false,
    isInFertileWindow: false,
    daysUntilNextPeriod: null,
    isOverdue: false,
  }

  if (sorted.length === 0) return empty

  // Average cycle from gaps between consecutive starts
  const gaps: number[] = []
  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = day(sorted[i].start_date) - day(sorted[i + 1].start_date)
    if (gap >= 15 && gap <= 60) gaps.push(gap)
  }

  const avgCycle =
    gaps.length > 0
      ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length)
      : DEFAULT_CYCLE

  // Average period length
  const periodLens = sorted
    .filter(c => c.end_date)
    .map(c => day(c.end_date!) - day(c.start_date) + 1)
    .filter(n => n >= 1 && n <= 14)

  const avgPeriod =
    periodLens.length > 0
      ? Math.round(periodLens.reduce((a, b) => a + b, 0) / periodLens.length)
      : DEFAULT_PERIOD

  // Regularity
  let regularity: 'regular' | 'irregular' | 'unknown' = 'unknown'
  if (gaps.length >= 2) {
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length
    const variance = gaps.reduce((s, g) => s + Math.pow(g - mean, 2), 0) / gaps.length
    const stdDev = Math.sqrt(variance)
    regularity = stdDev <= 4 ? 'regular' : 'irregular'
  }

  const confidence: 'low' | 'medium' | 'high' =
    sorted.length >= 4 && regularity === 'regular'
      ? 'high'
      : sorted.length >= 2
      ? 'medium'
      : 'low'

  const todayNum = day(today.toISOString().slice(0, 10))
  const lastStartNum = day(sorted[0].start_date)
  const rawDay = todayNum - lastStartNum + 1

  const isOverdue = rawDay > avgCycle + 7
  const currentDay = rawDay < 1 ? null : isOverdue ? rawDay : rawDay

  // Predictions
  const nextPeriodNum = lastStartNum + avgCycle
  const ovulationNum = nextPeriodNum - 14
  const fertileStartNum = ovulationNum - 5
  const fertileEndNum = ovulationNum + 1

  let phase: CyclePhase | null = null
  let phaseLabel = ''
  let phaseDescription = ''
  let phaseColor = '#8B5CF6'
  let isPeriodDay = false
  let isOvulationWindow = false
  let isInFertileWindow = false

  if (currentDay !== null) {
    const ovDayInCycle = ovulationNum - lastStartNum + 1

    if (currentDay <= avgPeriod) {
      phase = 'menstruation'
      phaseLabel = 'Imihango'
      phaseDescription =
        'Umubiri wawe urimo kwisukura. Ruhuka bihagije, nywa amazi menshi, urye ibiryo birimo ubutare (imboga z’icyatsi, ibishyimbo).'
      phaseColor = '#EF4444'
      isPeriodDay = true
    } else if (currentDay < ovDayInCycle - 1) {
      phase = 'follicular'
      phaseLabel = 'Gukura'
      phaseDescription =
        'Imbaraga zawe ziriyongera. Igihe cyiza cyo gukora imyitozo yoroheje, kwiga, n’ibikorwa biremesha umubiri.'
      phaseColor = '#10B981'
    } else if (currentDay <= ovDayInCycle + 2) {
      phase = 'ovulation'
      phaseLabel = 'Gusama'
      phaseDescription =
        'Igihe gishoboka cyo gusama. Ibi ni ibigereranyo gusa — ntibikwiye kwizigirwa nk’uburyo bwo kuboneza urubyaro.'
      phaseColor = '#F59E0B'
      isOvulationWindow = true
    } else {
      phase = 'luteal'
      phaseLabel = 'Kwitegura'
      phaseDescription =
        'Umubiri witegura imihango itaha. Ushobora kumva unaniwe cyangwa urakaye — ibi ni ibisanzwe.'
      phaseColor = '#3B82F6'
    }

    const dayOfFertileStart = fertileStartNum - lastStartNum + 1
    const dayOfFertileEnd = fertileEndNum - lastStartNum + 1
    isInFertileWindow = currentDay >= dayOfFertileStart && currentDay <= dayOfFertileEnd
  }

  return {
    hasData: true,
    currentDay,
    cycleLength: avgCycle,
    periodLength: avgPeriod,
    phase,
    phaseLabel,
    phaseDescription,
    phaseColor,
    nextPeriodDate: isoFromDay(nextPeriodNum),
    ovulationDate: isoFromDay(ovulationNum),
    fertileStart: isoFromDay(fertileStartNum),
    fertileEnd: isoFromDay(fertileEndNum),
    regularity,
    confidence,
    cyclesAnalyzed: sorted.length,
    isPeriodDay,
    isOvulationWindow,
    isInFertileWindow,
    daysUntilNextPeriod: nextPeriodNum - todayNum,
    isOverdue,
  }
}

const MO = [
  'Mutarama', 'Gashyantare', 'Werurwe', 'Mata', 'Gicurasi', 'Kamena',
  'Nyakanga', 'Kanama', 'Nzeri', 'Ukwakira', 'Ugushyingo', 'Ukuboza',
]

export const fdRw = (s: string) => {
  const [y, m, d] = s.split('-')
  return `${+d} ${MO[+m - 1]} ${y}`
}