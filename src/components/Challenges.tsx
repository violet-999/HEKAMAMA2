import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  categoryLabel,
  computeStreakFromSummaries,
  dayDiff,
  loadIkibatsiState,
  personalizeChallenges,
  shiftIso,
  syncIkibatsiQueue,
  syncLegacyDailyChallenges,
  todayIso,
  toggleChallengeCompletion,
  type Challenge,
  type ChallengeCategory,
  type Completion,
  type DailySummary,
  type StreakState,
  type UserContext,
} from '../lib/ikibatsi'
import { Ico } from './Icons'

const ALL_CATS: { id: 'all' | ChallengeCategory; labelRw: string; icon: string }[] = [
  { id: 'all', labelRw: 'Byose', icon: 'sparkles' },
  { id: 'nutrition_hydration', labelRw: 'Imirire', icon: 'droplet' },
  { id: 'physical_activity', labelRw: 'Imyitozo', icon: 'activity' },
  { id: 'rest_wellbeing', labelRw: 'Kuruhuka', icon: 'moon' },
  { id: 'maternal_education', labelRw: 'Kwiga', icon: 'book' },
  { id: 'health_monitoring', labelRw: 'Ubuzima', icon: 'stethoscope' },
  { id: 'postpartum_care', labelRw: 'Nyuma yo kubyara', icon: 'heart' },
  { id: 'family_birth_prep', labelRw: 'Umuryango', icon: 'users' },
]

const RESTRICTION_LABELS: Record<string, string> = {
  no_exercise: 'Ntukore imyitozo ikomeye',
  pelvic_rest: 'Kuruhuka mu nda',
  hypertension: 'Umuvuduko w’amaraso',
  gestational_diabetes: 'Diyabete y’inda',
  bleeding: 'Kuva amaraso',
  post_csection: 'Nyuma yo kubagwa',
}

export default function Challenges({ goBack }: { goBack: () => void }) {
  const [loading, setLoading] = useState(true)
  const [ctx, setCtx] = useState<UserContext | null>(null)
  const [catalog, setCatalog] = useState<Challenge[]>([])
  const [completions, setCompletions] = useState<Completion[]>([])
  const [summaries, setSummaries] = useState<DailySummary[]>([])
  const [streak, setStreak] = useState<StreakState>({
    current_streak: 0,
    longest_streak: 0,
    total_points: 0,
    total_days_completed: 0,
    last_completed_date: null,
    level: 'Intangiriro',
    next_level_points: 30,
  })
  const [legacy, setLegacy] = useState<any>(null)

  const [lang, setLang] = useState<'rw' | 'en'>('rw')
  const [activeCategory, setActiveCategory] = useState<'all' | ChallengeCategory>('all')
  const [pendingSync, setPendingSync] = useState(0)
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true)

  // Timer state
  const [timeLeft, setTimeLeft] = useState(0)
  const timerRef = useRef<any>(null)

  // Toast
  const [toast, setToast] = useState<string | null>(null)

  const loadAll = async (showSpinner = true) => {
    if (showSpinner) setLoading(true)
    const state = await loadIkibatsiState()
    setCtx(state.context)
    setCatalog(state.catalog)
    setCompletions(state.completions)
    setSummaries(state.summaries)
    setStreak(state.streak)
    setLegacy(state.legacyToday)
    setPendingSync(state.pendingSync)
    if (showSpinner) setLoading(false)
  }

  useEffect(() => {
    loadAll()
    const onOnline = () => { setOnline(true); syncIkibatsiQueue().then(n => { if (n > 0) loadAll(false) }) }
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  // Sync legacy timer effect
  useEffect(() => {
    const lc = legacy
    if (lc?.activity_is_running && lc?.activity_started_at) {
      const started = new Date(lc.activity_started_at).getTime()
      const target = (lc.activity_goal_seconds || 900) * 1000

      const tick = () => {
        const elapsed = Date.now() - started
        const remaining = Math.max(0, target - elapsed)
        setTimeLeft(Math.ceil(remaining / 1000))
        if (remaining === 0) {
          clearInterval(timerRef.current)
          handleActivityComplete()
        }
      }
      tick()
      timerRef.current = setInterval(tick, 1000)
    } else if (lc) {
      setTimeLeft(Math.max(0, (lc.activity_goal_seconds || 900) - (lc.activity_seconds_done || 0)))
    }
    return () => clearInterval(timerRef.current)
  }, [legacy])

  const today = todayIso()

  const personalized = useMemo(
    () => personalizeChallenges(catalog, ctx),
    [catalog, ctx]
  )

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return personalized
    return personalized.filter(c => c.category === activeCategory)
  }, [personalized, activeCategory])

  const completedTodayIds = useMemo(
    () => new Set(completions.filter(c => c.challenge_date === today).map(c => c.challenge_id)),
    [completions, today]
  )

  const todaySummary = summaries.find(s => s.summary_date === today)
  const todayPoints = todaySummary?.points_earned || 0
  const todayCompletedCount = completedTodayIds.size
  const goalMet = todayCompletedCount >= 1 || todayPoints >= 10

  const hasRestrictions = (ctx?.restrictions?.length || 0) > 0

  // Weekly 7-day strip (last 7 days ending today)
  const last7 = useMemo(() => {
    const days: { iso: string; label: string; done: boolean; today: boolean }[] = []
    const dayNamesRw = ['Cyg', 'Mbe', 'Kab', 'Gat', 'Kan', 'Gtn', 'Cyu']
    for (let i = 6; i >= 0; i--) {
      const d = shiftIso(today, -i)
      const s = summaries.find(x => x.summary_date === d)
      const done = Boolean(s?.goal_met)
      const dateObj = new Date(d + 'T00:00:00Z')
      const dow = dateObj.getUTCDay() === 0 ? 6 : dateObj.getUTCDay() - 1
      days.push({ iso: d, label: dayNamesRw[dow] || 'D', done, today: d === today })
    }
    return days
  }, [summaries, today])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2400)
  }

  const handleToggleChallenge = async (c: Challenge) => {
    const res = await toggleChallengeCompletion(c, today)
    if (!res.ok) {
      alert(res.message || 'Habaye ikibazo.')
      return
    }
    if (res.pending) {
      setPendingSync(p => p + 1)
      showToast('Byabitswe kuri iyi telefone — bizasubizwa vuba.')
    } else {
      showToast(completedTodayIds.has(c.id) ? 'Byakuweho' : `Byakozwe! +${c.points} Ikibatsi`)
    }

    // Refresh local summaries & streak from local state
    const state = await loadIkibatsiState()
    setCompletions(state.completions)
    setSummaries(state.summaries)
    setStreak(state.streak)
    setPendingSync(state.pendingSync)
  }

  // ─── Legacy: Hydration ───
  const addWater = async () => {
    const uid = await requireUserId()
    if (!uid) return
    const cur = legacy?.hydration_count || 0
    const goal = legacy?.hydration_goal || 8
    if (cur >= goal) return
    await syncLegacyDailyChallenges(today, {
      hydration_count: cur + 1,
      hydration_goal: goal,
    })
    const nextVal = cur + 1
    setLegacy((prev: any) => ({ ...(prev || {}), hydration_count: nextVal, hydration_goal: goal }))
    if (nextVal >= goal) {
      showToast('Amazi yuzuye! +10 Ikibatsi')
    }
  }

  // ─── Legacy: Activity Timer ───
  const toggleTimer = async () => {
    const uid = await requireUserId()
    if (!uid) return
    const isRunning = legacy?.activity_is_running
    const goalSec = legacy?.activity_goal_seconds || 900

    if (isRunning) {
      clearInterval(timerRef.current)
      const elapsed = Math.max(0, goalSec - timeLeft)
      await syncLegacyDailyChallenges(today, {
        activity_seconds_done: elapsed,
        activity_goal_seconds: goalSec,
      })
      setLegacy((prev: any) => ({ ...prev, activity_is_running: false, activity_seconds_done: elapsed }))
    } else {
      // FIXED: resume from saved elapsed seconds
      const done = legacy?.activity_seconds_done || 0
      const startedAt = new Date(Date.now() - done * 1000).toISOString()
      await syncLegacyDailyChallenges(today, {
        activity_goal_seconds: goalSec,
      })
      await supabase.from('daily_challenges').update({
        activity_is_running: true,
        activity_started_at: startedAt,
      }).eq('user_id', uid).eq('challenge_date', today)
      setLegacy((prev: any) => ({ ...prev, activity_is_running: true, activity_started_at: startedAt, activity_goal_seconds: goalSec }))
    }
  }

  const handleActivityComplete = async () => {
    const uid = await requireUserId()
    if (!uid) return
    const goalSec = legacy?.activity_goal_seconds || 900
    await syncLegacyDailyChallenges(today, { activity_seconds_done: goalSec })
    await supabase.from('daily_challenges').update({ activity_is_running: false }).eq('user_id', uid).eq('challenge_date', today)
    setLegacy((prev: any) => ({ ...prev, activity_is_running: false, activity_seconds_done: goalSec }))
    showToast('Umukoro wo gukora imyitozo warangiye! +15 Ikibatsi')
  }

  const resetTimer = async () => {
    clearInterval(timerRef.current)
    const uid = await requireUserId()
    if (!uid) return
    await syncLegacyDailyChallenges(today, { activity_seconds_done: 0 })
    await supabase.from('daily_challenges').update({
      activity_is_running: false,
      activity_started_at: null,
    }).eq('user_id', uid).eq('challenge_date', today)
    setLegacy((prev: any) => ({ ...prev, activity_is_running: false, activity_seconds_done: 0, activity_started_at: null }))
  }

  // ─── Legacy: Nutrition ───
  const toggleNutrition = async (field: 'ate_veggies' | 'ate_protein' | 'ate_meal') => {
    const cur = Boolean(legacy?.[field])
    await syncLegacyDailyChallenges(today, { [field]: !cur })
    setLegacy((prev: any) => ({ ...(prev || {}), [field]: !cur }))
  }

  const manualSync = async () => {
    const n = await syncIkibatsiQueue()
    if (n > 0) {
      showToast(`Byasubijwe: ${n}`)
      loadAll(false)
    } else {
      showToast('Byose birasubijwe!')
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 760, margin: '0 auto', paddingBottom: 40 }}>
        <div className="ikibatsi-card" style={{ height: 190, opacity: 0.6 }} />
        <div className="card" style={{ height: 90, opacity: 0.5 }} />
        <div className="card" style={{ height: 90, opacity: 0.4 }} />
        <p className="mu" style={{ textAlign: 'center', marginTop: 16 }}>Turashakisha Ikibatsi...</p>
      </div>
    )
  }

  const levelProgress =
    streak.next_level_points > 0
      ? Math.min(100, Math.round((streak.total_points / streak.next_level_points) * 100))
      : 100

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', paddingBottom: 48 }}>
      {/* Top bar */}
      <div className="row" style={{ marginBottom: 14 }}>
        <button
          onClick={goBack}
          style={{
            background: 'var(--surface-glass)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--glass-border)',
            color: 'var(--brand-purple)',
            fontWeight: 800,
            padding: '8px 14px',
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            onClick={() => setLang(l => (l === 'rw' ? 'en' : 'rw'))}
            className="liquid-pill"
            style={{ cursor: 'pointer', border: '1px solid var(--glass-border)', color: 'var(--text-dark)' }}
          >
            {lang === 'rw' ? 'RW' : 'EN'}
          </button>
          {!online && (
            <span className="liquid-pill" style={{ color: '#92400E', background: '#FEF3C7' }}>
              <Ico name="wifi-off" size={13} /> Offline
            </span>
          )}
          {online && pendingSync > 0 && (
            <button onClick={manualSync} className="liquid-pill" style={{ cursor: 'pointer', color: 'var(--brand-purple)' }}>
              <Ico name="refresh" size={13} /> Sync ({pendingSync})
            </button>
          )}
        </div>
      </div>

      {/* ─── LIQUID GLASS IKIBATSI HERO ─── */}
      <div className="ikibatsi-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, position: 'relative', zIndex: 2 }}>
          {/* Liquid Flame Orb */}
          <div className={`liquid-flame-orb ${streak.current_streak >= 1 ? 'lit' : ''}`}>
            <Ico name="flame" size={36} filled={streak.current_streak >= 1} strokeWidth={2} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: 'var(--brand-purple)',
                }}
              >
                Ikibatsi
              </span>
              <span
                className="liquid-pill"
                style={{ padding: '3px 10px', fontSize: 10.5, color: 'var(--brand-purple)' }}
              >
                <Ico name="trophy" size={11} /> {streak.level}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span
                style={{
                  fontSize: 46,
                  fontWeight: 800,
                  lineHeight: 0.95,
                  letterSpacing: '-0.04em',
                  background: 'var(--brand-gradient)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {streak.current_streak}
              </span>
              <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-dark)' }}>
                {streak.current_streak === 1 ? 'umunsi' : 'iminsi'}
              </span>
            </div>

            <p className="mu" style={{ fontSize: 12.5, marginTop: 4, fontWeight: 600 }}>
              {streak.current_streak === 0
                ? lang === 'rw'
                  ? 'Kora umukoro umwe uyu munsi utangire Ikibatsi cyawe.'
                  : 'Complete one challenge today to start your streak.'
                : goalMet
                ? lang === 'rw'
                  ? 'Ikibatsi cyaka! Ukomeje kwita ku buzima bwawe.'
                  : 'Streak is lit! Keep caring for your health.'
                : lang === 'rw'
                ? 'Kora umukoro umwe uyu munsi kugumya Ikibatsi.'
                : 'Complete one challenge today to keep your streak.'}
            </p>
          </div>
        </div>

        {/* Points + level bar */}
        <div style={{ marginTop: 18, position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Ico name="award" size={14} style={{ color: 'var(--brand-purple)' }} />
              {streak.total_points} amanota
            </span>
            <span className="mu" style={{ fontWeight: 700 }}>
              Inzira: {streak.next_level_points} pts
            </span>
          </div>
          <div style={{ height: 9, borderRadius: 999, background: 'rgba(255,255,255,0.55)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.7)' }}>
            <div
              style={{
                height: '100%',
                width: `${levelProgress}%`,
                background: 'var(--brand-gradient)',
                borderRadius: 999,
                transition: 'width 0.6s var(--ease-out)',
              }}
            />
          </div>
        </div>

        {/* 7-day liquid bubbles */}
        <div style={{ display: 'flex', gap: 6, marginTop: 16, position: 'relative', zIndex: 2 }}>
          {last7.map(d => (
            <div key={d.iso} className={`day-bubble ${d.done ? 'done' : ''} ${d.today ? 'today' : ''}`}>
              <span style={{ fontSize: 10, opacity: 0.85 }}>{d.label}</span>
              {d.done ? (
                <Ico name="check" size={14} strokeWidth={3} />
              ) : (
                <span style={{ fontSize: 10, opacity: 0.6 }}>·</span>
              )}
            </div>
          ))}
        </div>

        {/* Quick stats row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            marginTop: 16,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div className="liquid-pill" style={{ justifyContent: 'center', padding: '8px 6px', fontSize: 11.5 }}>
            <Ico name="flame" size={13} style={{ color: '#EC4899' }} />
            Longest: {streak.longest_streak}
          </div>
          <div className="liquid-pill" style={{ justifyContent: 'center', padding: '8px 6px', fontSize: 11.5 }}>
            <Ico name="calendar" size={13} style={{ color: '#8B5CF6' }} />
            Iminsi: {streak.total_days_completed}
          </div>
          <div className="liquid-pill" style={{ justifyContent: 'center', padding: '8px 6px', fontSize: 11.5 }}>
            <Ico name="check-circle" size={13} style={{ color: '#10B981' }} />
            Uyu munsi: {todayCompletedCount}
          </div>
        </div>
      </div>

      {/* Restrictions notice */}
      {hasRestrictions && (
        <div
          className="liquid-glass"
          style={{
            padding: 14,
            marginBottom: 16,
            borderColor: 'rgba(245,158,11,0.45)',
            background: 'var(--warning-bg)',
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', position: 'relative', zIndex: 2 }}>
            <Ico name="shield-check" size={18} style={{ color: 'var(--warning-text)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <b style={{ fontSize: 13, color: 'var(--warning-text)', display: 'block', marginBottom: 3 }}>
                Imikoro yaguhinduriwe kubera ubuzima bwawe
              </b>
              <p style={{ fontSize: 12, color: 'var(--warning-text)', margin: 0, lineHeight: 1.45 }}>
                {ctx?.restrictions.map(r => RESTRICTION_LABELS[r] || r).join(' · ')} — imikoro idahuye n’ibi ntiyerekanwa.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── CORE HABITS (Liquid glass trio) ─── */}
      <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Inzira z’ibanze</h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 20 }}>
        {/* HYDRATION */}
        <div className="liquid-glass" style={{ padding: 18 }}>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: '#DBEAFE', color: '#3B82F6', display: 'grid', placeItems: 'center' }}>
                  <Ico name="droplet" size={16} />
                </span>
                {lang === 'rw' ? 'Kunywa Amazi' : 'Hydration'}
              </span>
              <b style={{ color: '#3B82F6', fontSize: 14 }}>
                {legacy?.hydration_count || 0}/{legacy?.hydration_goal || 8}
              </b>
            </div>

            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 14 }}>
              {Array.from({ length: legacy?.hydration_goal || 8 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 22,
                    height: 30,
                    borderRadius: '0 0 8px 8px',
                    background: i < (legacy?.hydration_count || 0)
                      ? 'linear-gradient(180deg, #60A5FA 0%, #3B82F6 100%)'
                      : 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    transition: 'all 0.25s ease',
                  }}
                />
              ))}
            </div>

            <button
              className="btn sm"
              onClick={addWater}
              disabled={(legacy?.hydration_count || 0) >= (legacy?.hydration_goal || 8)}
              style={{ width: '100%' }}
            >
              {(legacy?.hydration_count || 0) >= (legacy?.hydration_goal || 8)
                ? lang === 'rw' ? 'Byarangiye' : 'Completed'
                : `+1 ${lang === 'rw' ? 'Ikikombe' : 'Glass'}`}
            </button>
          </div>
        </div>

        {/* ACTIVITY TIMER */}
        <div className="liquid-glass" style={{ padding: 18 }}>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div className="row" style={{ marginBottom: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: '#EDE9FE', color: '#8B5CF6', display: 'grid', placeItems: 'center' }}>
                  <Ico name="activity" size={16} />
                </span>
                {lang === 'rw' ? 'Imyitozo' : 'Activity'}
              </span>
              <span className="mu" style={{ fontSize: 11 }}>15 min</span>
            </div>

            <div style={{ textAlign: 'center', margin: '12px 0' }}>
              <div style={{ fontSize: 38, fontWeight: 800, color: 'var(--brand-purple)', fontFamily: 'monospace', letterSpacing: '-1px' }}>
                {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn sm"
                onClick={toggleTimer}
                style={{
                  flex: 1,
                  background: legacy?.activity_is_running ? '#F59E0B' : undefined,
                }}
              >
                <Ico name={legacy?.activity_is_running ? 'pause' : 'play'} size={14} />
                {legacy?.activity_is_running
                  ? lang === 'rw' ? 'Hagarika' : 'Pause'
                  : timeLeft === (legacy?.activity_goal_seconds || 900)
                  ? lang === 'rw' ? 'Tangira' : 'Start'
                  : lang === 'rw' ? 'Komeza' : 'Resume'}
              </button>
              <button className="btn secondary sm" onClick={resetTimer} style={{ width: 'auto' }}>
                <Ico name="refresh" size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* NUTRITION */}
        <div className="liquid-glass" style={{ padding: 18 }}>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div className="row" style={{ marginBottom: 12 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: '#DCFCE7', color: '#10B981', display: 'grid', placeItems: 'center' }}>
                  <Ico name="salad" size={16} />
                </span>
                {lang === 'rw' ? 'Indyo Yuzuye' : 'Nutrition'}
              </span>
              <b style={{ color: '#10B981', fontSize: 14 }}>
                {[legacy?.ate_veggies, legacy?.ate_protein, legacy?.ate_meal].filter(Boolean).length}/3
              </b>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { id: 'ate_veggies' as const, rw: 'Imboga cyangwa imbuto', en: 'Vegetables or fruit' },
                { id: 'ate_protein' as const, rw: 'Poroteyine', en: 'Protein' },
                { id: 'ate_meal' as const, rw: 'Ifunguro ryuzuye', en: 'Full meal' },
              ].map(item => {
                const on = Boolean(legacy?.[item.id])
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleNutrition(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 12px',
                      borderRadius: 12,
                      border: on ? '1.5px solid #10B981' : '1px solid var(--border)',
                      background: on ? 'rgba(16,185,129,0.12)' : 'var(--surface)',
                      color: on ? '#166534' : 'var(--text-dark)',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        border: '2px solid var(--border)',
                        background: on ? '#10B981' : 'transparent',
                        color: '#fff',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {on && <Ico name="check" size={12} strokeWidth={3} />}
                    </span>
                    {lang === 'rw' ? item.rw : item.en}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ─── DAILY CHALLENGES ─── */}
      <div className="row" style={{ marginBottom: 10 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
          {lang === 'rw' ? 'Imikoro y’uyu munsi' : "Today's Challenges"} ({filtered.length})
        </h3>
        <span className="mu" style={{ fontSize: 12 }}>
          {todayCompletedCount}/{personalized.length} {lang === 'rw' ? 'byakozwe' : 'done'}
        </span>
      </div>

      {/* Category chips */}
      <div className="chips" style={{ marginBottom: 14 }}>
        {ALL_CATS.map(cat => (
          <button
            key={cat.id}
            type="button"
            className={`chip ${activeCategory === cat.id ? 'on' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <Ico name={cat.icon} size={14} /> {cat.labelRw}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <Ico name="sparkles" size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 10px' }} />
          <p className="mu">
            {lang === 'rw'
              ? 'Nta mikoro ibonetse kuri iki cyiciro.'
              : 'No challenges found in this category.'}
          </p>
        </div>
      )}

      {/* Challenge cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(c => {
          const done = completedTodayIds.has(c.id)
          const color = CATEGORY_COLORS[c.category]
          const catIcon = CATEGORY_ICONS[c.category]

          return (
            <div
              key={c.id}
              className="liquid-glass"
              style={{
                padding: 16,
                borderRadius: 20,
                borderColor: done ? `${color}66` : undefined,
                background: done ? `${color}12` : undefined,
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ position: 'relative', zIndex: 2 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  {/* Icon badge */}
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: `${color}20`,
                      color,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Ico name={c.icon || catIcon} size={22} />
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: `${color}20`,
                          color,
                        }}
                      >
                        {categoryLabel(c.category, lang)}
                      </span>
                      <span className="mu" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Ico name="clock" size={11} /> {c.estimated_minutes} min
                      </span>
                      <span className="mu" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Ico name="award" size={11} /> +{c.points}
                      </span>
                    </div>

                    <b style={{ fontSize: 15, display: 'block', marginBottom: 4 }}>
                      {lang === 'rw' ? c.title_rw : c.title_en}
                    </b>
                    <p className="mu" style={{ fontSize: 13, lineHeight: 1.45, margin: 0 }}>
                      {lang === 'rw' ? c.description_rw : c.description_en}
                    </p>
                  </div>

                  {/* Toggle button */}
                  <button
                    type="button"
                    onClick={() => handleToggleChallenge(c)}
                    aria-label={done ? 'Undo completion' : 'Complete challenge'}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      border: done ? 0 : '2px solid var(--border-strong)',
                      background: done ? 'var(--brand-gradient)' : 'var(--surface)',
                      color: done ? '#fff' : 'var(--text-muted)',
                      display: 'grid',
                      placeItems: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      boxShadow: done ? 'var(--shadow-glow)' : 'none',
                      transition: 'all 0.25s var(--ease-spring)',
                    }}
                  >
                    <Ico name="check" size={18} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 92,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 400,
            padding: '12px 20px',
            borderRadius: 999,
            background: 'var(--brand-gradient)',
            color: '#fff',
            fontWeight: 800,
            fontSize: 13,
            boxShadow: 'var(--shadow-lg)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            animation: 'hkSlideUp 0.25s var(--ease-out)',
          }}
        >
          <Ico name="sparkles" size={15} />
          {toast}
        </div>
      )}
    </div>
  )
}