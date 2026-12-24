import { supabase } from './supabase'
import {
  idbGetAll, idbGet, idbPut, idbDelete, idbClearForUser,
  queueAdd, queueGetAll, queueDelete, type QueueItem,
} from './offlineDb'

export type CycleLog = {
  id: string
  user_id: string
  start_date: string
  end_date: string | null
  flow_intensity?: string | null
  pain_level?: number | null
  notes?: string | null
  updated_at?: string
  _pending?: boolean
}

export type HealthLog = {
  id: string
  user_id: string
  log_date: string
  symptoms: string[]
  mood: string | null
  energy_level: number | null
  discharge_observation: string | null
  sleep_quality: number | null
  notes: string | null
  updated_at?: string
  _pending?: boolean
}

const uuid = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

const isOnline = (): boolean =>
  typeof navigator !== 'undefined' ? navigator.onLine : true

// ─── CYCLES ───

export async function loadCycles(userId: string): Promise<CycleLog[]> {
  let cached: CycleLog[] = []
  try {
    const all = await idbGetAll<CycleLog>('cycles')
    cached = all.filter(c => c.user_id === userId)
  } catch { /* IDB unavailable */ }

  if (isOnline()) {
    try {
      const { data, error } = await supabase
        .from('cycle_logs')
        .select('id, user_id, start_date, end_date, flow_intensity, pain_level, notes, updated_at')
        .eq('user_id', userId)
        .order('start_date', { ascending: false })
      if (!error && data) {
        for (const c of data) {
          try { await idbPut('cycles', c) } catch { /* ignore */ }
        }
        return data as CycleLog[]
      }
    } catch { /* network error → fall back */ }
  }

  return cached.sort((a, b) => b.start_date.localeCompare(a.start_date))
}

export async function upsertCycle(
  userId: string,
  payload: {
    id?: string
    start_date: string
    end_date?: string | null
    flow_intensity?: string | null
    pain_level?: number | null
    notes?: string | null
  }
): Promise<{ data: CycleLog | null; error: any; pending: boolean }> {
  const id = payload.id || uuid()
  const now = new Date().toISOString()
  const record: CycleLog = {
    id,
    user_id: userId,
    start_date: payload.start_date,
    end_date: payload.end_date ?? null,
    flow_intensity: payload.flow_intensity ?? null,
    pain_level: payload.pain_level ?? null,
    notes: payload.notes ?? null,
    updated_at: now,
  }

  try { await idbPut('cycles', record) } catch { /* ignore */ }

  if (isOnline()) {
    try {
      const { data, error } = await supabase
        .from('cycle_logs')
        .upsert({
          id,
          user_id: userId,
          start_date: payload.start_date,
          end_date: payload.end_date ?? null,
          flow_intensity: payload.flow_intensity ?? null,
          pain_level: payload.pain_level ?? null,
          notes: payload.notes ?? null,
        })
        .select()
        .single()

      if (!error && data) {
        try { await idbPut('cycles', data) } catch { /* ignore */ }
        return { data: data as CycleLog, error: null, pending: false }
      }
      if (error) {
        // Unique conflict (same start_date) — surface to caller, don't queue
        if (error.code === '23505' || error.message.includes('unique')) {
          try { await idbDelete('cycles', id) } catch { /* ignore */ }
          return { data: null, error, pending: false }
        }
        // Other errors → queue
        try { await queueAdd({ table: 'cycles', op: 'upsert', payload: record, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
        return { data: { ...record, _pending: true }, error, pending: true }
      }
    } catch {
      try { await queueAdd({ table: 'cycles', op: 'upsert', payload: record, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
      return { data: { ...record, _pending: true }, error: null, pending: true }
    }
  }

  try { await queueAdd({ table: 'cycles', op: 'upsert', payload: record, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
  return { data: { ...record, _pending: true }, error: null, pending: true }
}

export async function deleteCycle(
  userId: string,
  id: string
): Promise<{ error: any; pending: boolean }> {
  try { await idbDelete('cycles', id) } catch { /* ignore */ }

  if (isOnline()) {
    try {
      const { error } = await supabase
        .from('cycle_logs').delete().eq('id', id).eq('user_id', userId)
      if (!error) return { error: null, pending: false }
      try { await queueAdd({ table: 'cycles', op: 'delete', payload: { id, user_id: userId }, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
      return { error, pending: true }
    } catch {
      try { await queueAdd({ table: 'cycles', op: 'delete', payload: { id, user_id: userId }, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
      return { error: null, pending: true }
    }
  }

  try { await queueAdd({ table: 'cycles', op: 'delete', payload: { id, user_id: userId }, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
  return { error: null, pending: true }
}

// ─── HEALTH LOGS ───

export async function loadHealthLogs(userId: string): Promise<HealthLog[]> {
  let cached: HealthLog[] = []
  try {
    const all = await idbGetAll<HealthLog>('health_logs')
    cached = all.filter(h => h.user_id === userId)
  } catch { /* ignore */ }

  if (isOnline()) {
    try {
      const { data, error } = await supabase
        .from('daily_health_logs')
        .select('*')
        .eq('user_id', userId)
        .order('log_date', { ascending: false })
        .limit(90)
      if (!error && data) {
        for (const h of data) {
          try { await idbPut('health_logs', h) } catch { /* ignore */ }
        }
        return data as HealthLog[]
      }
    } catch { /* fall back */ }
  }

  return cached.sort((a, b) => b.log_date.localeCompare(a.log_date))
}

export async function loadHealthLogForDate(
  userId: string,
  date: string
): Promise<HealthLog | null> {
  if (isOnline()) {
    try {
      const { data, error } = await supabase
        .from('daily_health_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('log_date', date)
        .maybeSingle()
      if (!error && data) {
        try { await idbPut('health_logs', data) } catch { /* ignore */ }
        return data as HealthLog
      }
    } catch { /* fall back */ }
  }

  const all = await idbGetAll<HealthLog>('health_logs')
  return all.find(h => h.user_id === userId && h.log_date === date) || null
}

export async function upsertHealthLog(
  userId: string,
  payload: {
    log_date: string
    symptoms: string[]
    mood?: string | null
    energy_level?: number | null
    discharge_observation?: string | null
    sleep_quality?: number | null
    notes?: string | null
  }
): Promise<{ data: HealthLog | null; error: any; pending: boolean }> {
  const id = uuid()
  const now = new Date().toISOString()
  const record: HealthLog = {
    id,
    user_id: userId,
    log_date: payload.log_date,
    symptoms: payload.symptoms || [],
    mood: payload.mood ?? null,
    energy_level: payload.energy_level ?? null,
    discharge_observation: payload.discharge_observation ?? null,
    sleep_quality: payload.sleep_quality ?? null,
    notes: payload.notes ?? null,
    updated_at: now,
  }

  // First clear any previous local entry for the same date
  try {
    const existing = await loadHealthLogForDate(userId, payload.log_date)
    if (existing?.id && existing.id !== record.id) {
      await idbDelete('health_logs', existing.id)
    }
    await idbPut('health_logs', record)
  } catch { /* ignore */ }

  if (isOnline()) {
    try {
      const { data, error } = await supabase
        .from('daily_health_logs')
        .upsert({
          user_id: userId,
          log_date: payload.log_date,
          symptoms: payload.symptoms || [],
          mood: payload.mood ?? null,
          energy_level: payload.energy_level ?? null,
          discharge_observation: payload.discharge_observation ?? null,
          sleep_quality: payload.sleep_quality ?? null,
          notes: payload.notes ?? null,
          updated_at: now,
        }, { onConflict: 'user_id,log_date' })
        .select()
        .single()

      if (!error && data) {
        try { await idbPut('health_logs', data) } catch { /* ignore */ }
        return { data: data as HealthLog, error: null, pending: false }
      }
      if (error) {
        try { await queueAdd({ table: 'health_logs', op: 'upsert', payload: record, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
        return { data: { ...record, _pending: true }, error, pending: true }
      }
    } catch {
      try { await queueAdd({ table: 'health_logs', op: 'upsert', payload: record, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
      return { data: { ...record, _pending: true }, error: null, pending: true }
    }
  }

  try { await queueAdd({ table: 'health_logs', op: 'upsert', payload: record, queued_at: Date.now(), tries: 0 }) } catch { /* ignore */ }
  return { data: { ...record, _pending: true }, error: null, pending: true }
}

// ─── SYNC ENGINE ───

let syncing = false

export async function syncPending(): Promise<{ processed: number; failed: number }> {
  if (syncing || !isOnline()) return { processed: 0, failed: 0 }
  syncing = true
  let processed = 0
  let failed = 0
  try {
    const items = await queueGetAll()
    items.sort((a, b) => a.queued_at - b.queued_at)

    for (const item of items) {
      try {
        if (item.table === 'cycles') {
          if (item.op === 'upsert') {
            const p = item.payload
            const { error } = await supabase.from('cycle_logs').upsert({
              id: p.id,
              user_id: p.user_id,
              start_date: p.start_date,
              end_date: p.end_date,
              flow_intensity: p.flow_intensity,
              pain_level: p.pain_level,
              notes: p.notes,
            })
            if (error && error.code !== '23505') throw error
          } else if (item.op === 'delete') {
            const p = item.payload
            const { error } = await supabase
              .from('cycle_logs').delete().eq('id', p.id).eq('user_id', p.user_id)
            if (error) throw error
          }
        } else if (item.table === 'health_logs') {
          if (item.op === 'upsert') {
            const p = item.payload
            const { error } = await supabase.from('daily_health_logs').upsert({
              user_id: p.user_id,
              log_date: p.log_date,
              symptoms: p.symptoms || [],
              mood: p.mood,
              energy_level: p.energy_level,
              discharge_observation: p.discharge_observation,
              sleep_quality: p.sleep_quality,
              notes: p.notes,
              updated_at: new Date().toISOString(),
            }, { onConflict: 'user_id,log_date' })
            if (error) throw error
          }
        }
        if (item.id !== undefined) await queueDelete(item.id)
        processed++
      } catch {
        failed++
        // Leave in queue for next attempt
      }
    }
  } finally {
    syncing = false
  }
  return { processed, failed }
}

export async function clearUserCache(userId: string): Promise<void> {
  try {
    await idbClearForUser('cycles', userId)
    await idbClearForUser('health_logs', userId)
  } catch { /* ignore */ }
}

export { isOnline }