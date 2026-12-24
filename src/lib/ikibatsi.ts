import { supabase } from './supabase'
import { requireUserId } from './auth'

// ─── TYPES ───
export type ChallengeCategory =
  | 'nutrition_hydration'
  | 'physical_activity'
  | 'rest_wellbeing'
  | 'maternal_education'
  | 'health_monitoring'
  | 'postpartum_care'
  | 'family_birth_prep'

export type Challenge = {
  id: string
  title_rw: string
  title_en: string
  description_rw: string
  description_en: string
  category: ChallengeCategory
  stage: string
  difficulty: 'easy' | 'medium' | 'hard'
  estimated_minutes: number
  points: number
  icon: string
  education_ref: string | null
  restriction_tag: string | null
  is_published: boolean
  sort_order: number
}

export type Completion = {
  challenge_id: string
  challenge_date: string
  points_earned: number
  completed_at: string
}

export type DailySummary = {
  summary_date: string
  challenges_completed: number
  points_earned: number
  goal_met: boolean
  hydration_count: number
  hydration_goal: number
  activity_seconds: number
  activity_goal_seconds: number
  nutrition_items: number
}

export type StreakState = {
  current_streak: number
  longest_streak: number
  total_points: number
  total_days_completed: number
  last_completed_date: string | null
  level: string
  next_level_points: number
}

export type UserContext = {
  userId: string
  role: string
  isPregnant: boolean
  trimester: 1 | 2 | 3 | 0
  weeks: number
  isPostpartum: boolean
  restrictions: string[]
}

// ─── OFFLINE STORAGE ───
const DB_NAME = 'hekamama_ikibatsi'
const DB_VER = 1
const LS_KEY = 'hekamama_ikibatsi_cache_v1'

let dbPromise: Promise<IDBDatabase> | null = null

function openIDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('No IndexedDB'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VER)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('kv')) {
        db.createObjectStore('kv')
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openIDB()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite')
      tx.objectStore('kv').put(value, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
    return
  } catch {
    try {
      localStorage.setItem(`${LS_KEY}:${key}`, JSON.stringify(value))
    } catch { /* ignore */ }
  }
}

async function idbGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openIDB()
    const val = await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction('kv', 'readonly')
      const req = tx.objectStore('kv').get(key)
      req.onsuccess = () => resolve((req.result as T) || null)
      req.onerror = () => reject(req.error)
    })
    return val
  } catch {
    try {
      const raw = localStorage.getItem(`${LS_KEY}:${key}`)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  }
}

// ─── HELPERS ───
export const todayIso = () => new Date().toISOString().slice(0, 10)

export const shiftIso = (iso: string, deltaDays: number) => {
  const d = new Date(iso + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + deltaDays)
  return d.toISOString().slice(0, 10)
}

export const dayDiff = (a: string, b: string) =>
  Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000)

export function levelFromPoints(points: number): { level: string; next: number } {
  if (points >= 1000) return { level: 'Impuguke y’Ikibatsi', next: 1500 }
  if (points >= 500) return { level: 'Intwari', next: 1000 }
  if (points >= 250) return { level: 'Inzobere', next: 500 }
  if (points >= 100) return { level: 'Umuhanga', next: 250 }
  if (points >= 30) return { level: 'Utangira', next: 100 }
  return { level: 'Intangiriro', next: 30 }
}

export function categoryLabel(cat: ChallengeCategory, lang: 'rw' | 'en' = 'rw'): string {
  const map: Record<ChallengeCategory, [string, string]> = {
    nutrition_hydration: ['Imirire n’Amazi', 'Nutrition & Hydration'],
    physical_activity: ['Imyitozo', 'Physical Activity'],
    rest_wellbeing: ['Kuruhuka n’Ubuzima bwo mu Mutwe', 'Rest & Wellbeing'],
    maternal_education: ['Kwiga ku Buzima', 'Maternal Education'],
    health_monitoring: ['Kurikirana Ubuzima', 'Health Monitoring'],
    postpartum_care: ['Kwita ku Mubyeyi', 'Postpartum Care'],
    family_birth_prep: ['Umuryango n’Kwitegura Kubyara', 'Family & Birth Prep'],
  }
  return lang === 'rw' ? map[cat][0] : map[cat][1]
}

export const CATEGORY_ICONS: Record<ChallengeCategory, string> = {
  nutrition_hydration: 'droplet',
  physical_activity: 'activity',
  rest_wellbeing: 'moon',
  maternal_education: 'book',
  health_monitoring: 'stethoscope',
  postpartum_care: 'heart',
  family_birth_prep: 'users',
}

export const CATEGORY_COLORS: Record<ChallengeCategory, string> = {
  nutrition_hydration: '#3B82F6',
  physical_activity: '#10B981',
  rest_wellbeing: '#8B5CF6',
  maternal_education: '#EC4899',
  health_monitoring: '#F59E0B',
  postpartum_care: '#EF4444',
  family_birth_prep: '#6366F1',
}

// ─── PURISTIC STREAK ENGINE ───
export function computeStreakFromSummaries(
  summaries: DailySummary[],
  today: string = todayIso()
): StreakState {
  const metDates = new Set(
    summaries.filter(s => s.goal_met).map(s => s.summary_date)
  )

  const totalPoints = summaries.reduce((sum, s) => sum + (s.points_earned || 0), 0)
  const totalDays = metDates.size

  let currentStreak = 0
  const hasToday = metDates.has(today)
  const yesterday = shiftIso(today, -1)
  const hasYesterday = metDates.has(yesterday)

  if (hasToday) {
    let cursor = today
    while (metDates.has(cursor)) {
      currentStreak++
      cursor = shiftIso(cursor, -1)
    }
  } else if (hasYesterday) {
    let cursor = yesterday
    while (metDates.has(cursor)) {
      currentStreak++
      cursor = shiftIso(cursor, -1)
    }
  }

  // Longest streak walk
  const sorted = Array.from(metDates).sort()
  let longest = 0
  let run = 0
  let prev: string | null = null
  for (const d of sorted) {
    if (prev && dayDiff(d, prev) === 1) run++
    else run = 1
    if (run > longest) longest = run
    prev = d
  }

  const lastDate = sorted.length ? sorted[sorted.length - 1] : null
  const lvl = levelFromPoints(totalPoints)

  return {
    current_streak: currentStreak,
    longest_streak: Math.max(longest, currentStreak),
    total_points: totalPoints,
    total_days_completed: totalDays,
    last_completed_date: lastDate,
    level: lvl.level,
    next_level_points: lvl.next,
  }
}

// ─── USER CONTEXT (personalization) ───
export async function loadUserContext(): Promise<UserContext | null> {
  const uid = await requireUserId()
  if (!uid) return null

  const { data: { user } } = await supabase.auth.getUser()
  const metaRole = user?.user_metadata?.role || 'mother'

  const [pregRes, restrRes] = await Promise.all([
    supabase.from('pregnancy_profiles').select('*').eq('user_id', uid).maybeSingle(),
    supabase.from('user_health_restrictions').select('restriction_code').eq('user_id', uid),
  ])

  let isPregnant = false
  let trimester: 1 | 2 | 3 | 0 = 0
  let weeks = 0
  let isPostpartum = false

  if (pregRes.data) {
    const p: any = pregRes.data
    const lmp = p.last_menstrual_period ? new Date(p.last_menstrual_period) : null
    const edd = p.estimated_due_date ? new Date(p.estimated_due_date) : null
    if (lmp) {
      const totalDays = Math.max(0, Math.floor((Date.now() - lmp.getTime()) / 86400000))
      weeks = Math.floor(totalDays / 7)
      if (weeks <= 42 && weeks >= 0) {
        isPregnant = weeks <= 40
        isPostpartum = weeks > 40
        trimester = weeks < 14 ? 1 : weeks < 28 ? 2 : 3
      }
    } else if (edd) {
      const remainingDays = Math.floor((edd.getTime() - Date.now()) / 86400000)
      const totalDays = 280 - remainingDays
      weeks = Math.floor(totalDays / 7)
      isPregnant = weeks >= 0 && weeks <= 40
      isPostpartum = weeks > 40
      trimester = weeks < 14 ? 1 : weeks < 28 ? 2 : 3
    }
  }

  return {
    userId: uid,
    role: metaRole,
    isPregnant,
    trimester,
    weeks,
    isPostpartum,
    restrictions: (restrRes.data || []).map((r: any) => r.restriction_code),
  }
}

// ─── PERSONALIZATION FILTER ───
export function personalizeChallenges(
  catalog: Challenge[],
  ctx: UserContext | null
): Challenge[] {
  if (!ctx) return catalog.filter(c => c.is_published)

  const restrictions = new Set(ctx.restrictions || [])

  return catalog.filter(c => {
    if (!c.is_published) return false
    if (c.restriction_tag && restrictions.has(c.restriction_tag)) return false

    // Stage filter
    if (c.stage === 'any') return true
    if (c.stage === 'pregnant' && ctx.isPregnant) return true
    if (c.stage === 'trimester_1' && ctx.isPregnant && ctx.trimester === 1) return true
    if (c.stage === 'trimester_2' && ctx.isPregnant && ctx.trimester === 2) return true
    if (c.stage === 'trimester_3' && ctx.isPregnant && ctx.trimester === 3) return true
    if (c.stage === 'postpartum' && ctx.isPostpartum) return true
    if (c.stage === 'girl' && (ctx.role === 'girl' || ctx.role === 'mother')) return true
    if (c.stage === 'husband' && (ctx.role === 'husband' || ctx.role === 'mother')) return true

    // Default: if no pregnancy profile registered, still show 'any' + 'pregnant'? Show any + girl/mother safe
    if (!ctx.isPregnant && !ctx.isPostpartum && c.stage !== 'postpartum') return true
    return false
  })
}

// ─── LOAD STATE ───
export async function loadIkibatsiState(): Promise<{
  context: UserContext | null
  catalog: Challenge[]
  completions: Completion[]
  summaries: DailySummary[]
  streak: StreakState
  legacyToday: any
  pendingSync: number
}> {
  const ctx = await loadUserContext()
  const cachedCatalog = await idbGet<Challenge[]>('catalog')
  const cachedCompletions = (await idbGet<Completion[]>(`completions:${ctx?.userId}`)) || []
  const cachedSummaries = (await idbGet<DailySummary[]>(`summaries:${ctx?.userId}`)) || []
  const pendingQueue = (await idbGet<any[]>(`queue:${ctx?.userId}`)) || []

  let catalog = cachedCatalog || []
  let completions = cachedCompletions
  let summaries = cachedSummaries
  let legacyToday: any = null

  if (ctx && navigator.onLine) {
    try {
      const [catRes, compRes, sumRes, legacyRes] = await Promise.all([
        supabase.from('challenge_catalog').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('user_challenge_completions').select('*').eq('user_id', ctx.userId).order('challenge_date', { ascending: false }).limit(200),
        supabase.from('ikibatsi_daily_summary').select('*').eq('user_id', ctx.userId).order('summary_date', { ascending: false }).limit(60),
        supabase.from('daily_challenges').select('*').eq('user_id', ctx.userId).eq('challenge_date', todayIso()).maybeSingle(),
      ])

      if (catRes.data && catRes.data.length > 0) {
        catalog = catRes.data as Challenge[]
        await idbSet('catalog', catalog)
      }
      if (compRes.data) {
        completions = compRes.data as Completion[]
        await idbSet(`completions:${ctx.userId}`, completions)
      }
      if (sumRes.data) {
        summaries = sumRes.data as DailySummary[]
        await idbSet(`summaries:${ctx.userId}`, summaries)
      }
      if (legacyRes.data) legacyToday = legacyRes.data
    } catch { /* offline fallback */ }
  }

  // Apply pending queue locally
  for (const q of pendingQueue) {
    if (q.type === 'completion') {
      if (!completions.some(c => c.challenge_id === q.payload.challenge_id && c.challenge_date === q.payload.challenge_date)) {
        completions.push(q.payload)
      }
    }
  }

  // If catalog empty, fallback constant
  if (catalog.length === 0) {
    catalog = FALLBACK_CATALOG
  }

  const streak = computeStreakFromSummaries(summaries)
  return { context: ctx, catalog, completions, summaries, streak, legacyToday, pendingSync: pendingQueue.length }
}

// ─── SAVE COMPLETION (OFFLINE-FIRST) ───
export async function toggleChallengeCompletion(
  challenge: Challenge,
  date: string = todayIso()
): Promise<{ ok: boolean; pending: boolean; message?: string }> {
  const uid = await requireUserId()
  if (!uid) return { ok: false, pending: false, message: 'Injira mbere.' }

  const completions = (await idbGet<Completion[]>(`completions:${uid}`)) || []
  const summaries = (await idbGet<DailySummary[]>(`summaries:${uid}`)) || []
  const queue = (await idbGet<any[]>(`queue:${uid}`)) || []

  const existingIdx = completions.findIndex(c => c.challenge_id === challenge.id && c.challenge_date === date)

  let isAdding = true
  if (existingIdx >= 0) {
    // Un-complete
    completions.splice(existingIdx, 1)
    isAdding = false
  } else {
    completions.push({
      challenge_id: challenge.id,
      challenge_date: date,
      points_earned: challenge.points,
      completed_at: new Date().toISOString(),
    })
  }

  // Update summary for this date
  const todayComps = completions.filter(c => c.challenge_date === date)
  const todayPts = todayComps.reduce((s, c) => s + c.points_earned, 0)
  const goalMet = todayComps.length >= 1 || todayPts >= 10

  let summary = summaries.find(s => s.summary_date === date)
  if (!summary) {
    summary = {
      summary_date: date,
      challenges_completed: 0,
      points_earned: 0,
      goal_met: false,
      hydration_count: 0,
      hydration_goal: 8,
      activity_seconds: 0,
      activity_goal_seconds: 900,
      nutrition_items: 0,
    }
    summaries.push(summary)
  }
  summary.challenges_completed = todayComps.length
  summary.points_earned = todayPts
  summary.goal_met = goalMet

  await idbSet(`completions:${uid}`, completions)
  await idbSet(`summaries:${uid}`, summaries)

  const op = {
    type: 'completion',
    action: isAdding ? 'upsert' : 'delete',
    payload: {
      user_id: uid,
      challenge_id: challenge.id,
      challenge_date: date,
      points_earned: challenge.points,
      completed_at: new Date().toISOString(),
    },
  }

  if (navigator.onLine) {
    try {
      if (isAdding) {
        const { error } = await supabase.from('user_challenge_completions').upsert(
          {
            user_id: uid,
            challenge_id: challenge.id,
            challenge_date: date,
            points_earned: challenge.points,
            completed_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,challenge_id,challenge_date' }
        )
        if (error) throw error
      } else {
        const { error } = await supabase.from('user_challenge_completions')
          .delete()
          .eq('user_id', uid)
          .eq('challenge_id', challenge.id)
          .eq('challenge_date', date)
        if (error) throw error
      }

      // Sync summary + streak RPC
      await supabase.from('ikibatsi_daily_summary').upsert({
        user_id: uid,
        summary_date: date,
        challenges_completed: summary.challenges_completed,
        points_earned: summary.points_earned,
        goal_met: summary.goal_met,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,summary_date' })

      await supabase.rpc('ikibatsi_refresh_streak', { p_user_id: uid })
    } catch {
      queue.push(op)
      await idbSet(`queue:${uid}`, queue)
      return { ok: true, pending: true }
    }
  } else {
    queue.push(op)
    await idbSet(`queue:${uid}`, queue)
    return { ok: true, pending: true }
  }

  return { ok: true, pending: false }
}

// ─── SYNC QUEUE ───
export async function syncIkibatsiQueue(): Promise<number> {
  if (!navigator.onLine) return 0
  const uid = await requireUserId()
  if (!uid) return 0

  const queue = (await idbGet<any[]>(`queue:${uid}`)) || []
  if (queue.length === 0) return 0

  const remaining: any[] = []
  let synced = 0

  for (const item of queue) {
    try {
      if (item.type === 'completion') {
        if (item.action === 'upsert') {
          const p = item.payload
          const { error } = await supabase.from('user_challenge_completions').upsert(
            {
              user_id: uid,
              challenge_id: p.challenge_id,
              challenge_date: p.challenge_date,
              points_earned: p.points_earned,
              completed_at: p.completed_at,
            },
            { onConflict: 'user_id,challenge_id,challenge_date' }
          )
          if (error) throw error
        } else {
          const p = item.payload
          const { error } = await supabase.from('user_challenge_completions')
            .delete()
            .eq('user_id', uid)
            .eq('challenge_id', p.challenge_id)
            .eq('challenge_date', p.challenge_date)
          if (error) throw error
        }
        synced++
      }
    } catch {
      remaining.push(item)
    }
  }

  await idbSet(`queue:${uid}`, remaining)
  if (synced > 0) {
    try {
      await supabase.rpc('ikibatsi_refresh_streak', { p_user_id: uid })
    } catch { /* ignore */ }
  }
  return synced
}

// ─── LEGACY DAILY_CHALLENGES SYNC (keeps Home.tsx working) ───
export async function syncLegacyDailyChallenges(
  date: string,
  patch: {
    hydration_count?: number
    hydration_goal?: number
    activity_seconds_done?: number
    activity_goal_seconds?: number
    ate_veggies?: boolean
    ate_protein?: boolean
    ate_meal?: boolean
  }
) {
  const uid = await requireUserId()
  if (!uid) return

  const existing = await supabase.from('daily_challenges').select('*')
    .eq('user_id', uid).eq('challenge_date', date).maybeSingle()

  if (!existing.data) {
    await supabase.from('daily_challenges').insert({
      user_id: uid,
      challenge_date: date,
      hydration_count: 0,
      hydration_goal: 8,
      activity_seconds_done: 0,
      activity_goal_seconds: 900,
      ate_veggies: false,
      ate_protein: false,
      ate_meal: false,
      ...patch,
    })
  } else {
    await supabase.from('daily_challenges').update(patch).eq('id', existing.data.id)
  }
}

// ─── FALLBACK CATALOG (if DB unavailable) ───
export const FALLBACK_CATALOG: Challenge[] = [
  {
    id: 'nut_water', title_rw: 'Kunywa amazi 8', title_en: 'Drink 8 glasses of water',
    description_rw: 'Nywa amakombe umunani y’amazi uyu munsi.', description_en: 'Drink 8 cups of water today.',
    category: 'nutrition_hydration', stage: 'any', difficulty: 'easy', estimated_minutes: 1, points: 10,
    icon: 'droplet', education_ref: 'water', restriction_tag: null, is_published: true, sort_order: 1,
  },
  {
    id: 'nut_veggies', title_rw: 'Imboga cyangwa imbuto', title_en: 'Eat vegetables or fruit',
    description_rw: 'Rya nibura imboga cyangwa imbuto ku ifunguro rimwe.', description_en: 'Eat at least one serving of vegetables or fruit.',
    category: 'nutrition_hydration', stage: 'any', difficulty: 'easy', estimated_minutes: 5, points: 10,
    icon: 'salad', education_ref: 'nutrition', restriction_tag: null, is_published: true, sort_order: 2,
  },
  {
    id: 'act_walk', title_rw: 'Gutambuka iminota 15', title_en: '15-minute gentle walk',
    description_rw: 'Genda gahoro iminota 15.', description_en: 'Take a gentle 15-minute walk.',
    category: 'physical_activity', stage: 'any', difficulty: 'easy', estimated_minutes: 15, points: 15,
    icon: 'activity', education_ref: 'exercise_safe', restriction_tag: 'no_exercise', is_published: true, sort_order: 10,
  },
  {
    id: 'rest_breath', title_rw: 'Guhumeka buhoro', title_en: 'Deep breathing',
    description_rw: 'Hagarika ibintu, humeka buhoro iminota 5.', description_en: 'Pause and take 5 minutes of slow deep breathing.',
    category: 'rest_wellbeing', stage: 'any', difficulty: 'easy', estimated_minutes: 5, points: 10,
    icon: 'moon', education_ref: 'stress_management', restriction_tag: null, is_published: true, sort_order: 20,
  },
  {
    id: 'edu_danger', title_rw: 'Menya ibimenyetso by’akaga', title_en: 'Learn danger signs',
    description_rw: 'Soma ku bimenyetso by’akaga mu gihe cyo gutwita.', description_en: 'Read about danger signs during pregnancy.',
    category: 'maternal_education', stage: 'any', difficulty: 'easy', estimated_minutes: 5, points: 10,
    icon: 'alert-triangle', education_ref: 'danger_signs', restriction_tag: null, is_published: true, sort_order: 30,
  },
  {
    id: 'mon_symptoms', title_rw: 'Kwandika ibimenyetso', title_en: 'Log symptoms',
    description_rw: 'Andika uko wumva umeze uyu munsi.', description_en: 'Log how you feel today.',
    category: 'health_monitoring', stage: 'any', difficulty: 'easy', estimated_minutes: 3, points: 10,
    icon: 'list', education_ref: 'daily_log', restriction_tag: null, is_published: true, sort_order: 40,
  },
]