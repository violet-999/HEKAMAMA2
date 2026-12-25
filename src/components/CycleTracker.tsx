import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import {
  calculateCycleState,
  fdRw,
  day,
  isoFromDay,
  todayIso,
  type CycleLog,
} from '../lib/menstrual'
import { Ico } from './Icons'
import CycleCircle from './CycleCircle'
import DailyCheckIn from './DailyCheckIn'
import CycleEducation from './CycleEducation'
import ReminderSettings from './ReminderSettings'

type HealthLog = {
  id: string
  log_date: string
  symptoms: string[]
  mood: string | null
  energy_level: number | null
  discharge_observation: string | null
  sleep_quality: number | null
  notes: string | null
}

type Tab = 'overview' | 'log' | 'calendar' | 'history' | 'education' | 'reminders'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'overview',  label: 'Incamake', icon: 'dashboard' },
  { id: 'log',       label: 'Ibyakozwe',  icon: 'list' },
  { id: 'calendar',  label: 'Kalendari',icon: 'calendar' },
  { id: 'history',   label: 'Amateka',icon: 'heart' },
  { id: 'education', label: 'Kwiga',    icon: 'book' },
  { id: 'reminders', label: 'Ibibutsa', icon: 'bell' },
]

export default function CycleTracker() {
  const [tab, setTab] = useState<Tab>('overview')
  const [loading, setLoading] = useState(true)
  const [cycles, setCycles] = useState<CycleLog[]>([])
  const [healthLogs, setHealthLogs] = useState<HealthLog[]>([])

  // Period modal
  const [showPeriodForm, setShowPeriodForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [flow, setFlow] = useState('')
  const [pain, setPain] = useState(3)
  const [notes, setNotes] = useState('')
  const [savingPeriod, setSavingPeriod] = useState(false)
  const [periodErr, setPeriodErr] = useState('')

  // Check-in modal
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [checkInDate, setCheckInDate] = useState<string | undefined>(undefined)

  const loadAll = async (spinner = true) => {
    if (spinner) setLoading(true)
    const uid = await requireUserId()
    if (!uid) { setLoading(false); return }

    const [cyclesRes, healthRes] = await Promise.all([
      supabase
        .from('cycle_logs')
        .select('id, start_date, end_date, flow_intensity, pain_level, notes')
        .eq('user_id', uid)
        .order('start_date', { ascending: false }),
      supabase
        .from('daily_health_logs')
        .select('*')
        .eq('user_id', uid)
        .order('log_date', { ascending: false })
        .limit(90),
    ])

    if (cyclesRes.data) setCycles(cyclesRes.data as CycleLog[])
    if (healthRes.data) setHealthLogs(healthRes.data as HealthLog[])
    if (spinner) setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  const state = useMemo(() => calculateCycleState(cycles), [cycles])

  const openNewPeriod = () => {
    setEditingId(null)
    setStartDate('')
    setEndDate('')
    setFlow('')
    setPain(3)
    setNotes('')
    setPeriodErr('')
    setShowPeriodForm(true)
  }

  const openEdit = (c: CycleLog) => {
    setEditingId(c.id)
    setStartDate(c.start_date)
    setEndDate(c.end_date || '')
    setFlow(c.flow_intensity || '')
    setPain(c.pain_level ?? 3)
    setNotes(c.notes || '')
    setPeriodErr('')
    setShowPeriodForm(true)
  }

  const savePeriod = async () => {
    if (!startDate) { setPeriodErr('Andika umunsi wa mbere.'); return }
    if (endDate && endDate < startDate) {
      setPeriodErr("Umunsi wa nyuma ntushobora kuba mbere y'uwa mbere.")
      return
    }
    setSavingPeriod(true)
    setPeriodErr('')
    const uid = await requireUserId()
    if (!uid) { setPeriodErr('Injira mbere.'); setSavingPeriod(false); return }

    const payload = {
      user_id: uid,
      start_date: startDate,
      end_date: endDate || null,
      flow_intensity: flow || null,
      pain_level: pain,
      notes: notes.trim() || null,
    }

    let error
    if (editingId) {
      ;({ error } = await supabase
        .from('cycle_logs')
        .update(payload)
        .eq('id', editingId)
        .eq('user_id', uid))
    } else {
      ;({ error } = await supabase.from('cycle_logs').insert(payload))
    }

    setSavingPeriod(false)
    if (error) {
      if (error.code === '23505' || error.message.includes('unique')) {
        setPeriodErr('Usanzwe ufite imihango kuri iyi tariki.')
      } else {
        setPeriodErr(error.message)
      }
      return
    }

    setShowPeriodForm(false)
    setEditingId(null)
    loadAll(false)
  }

  const deletePeriod = async (id: string) => {
    if (!confirm('Gusiba aya makuru y’imihango?')) return
    const uid = await requireUserId()
    if (!uid) return
    const { error } = await supabase
      .from('cycle_logs')
      .delete()
      .eq('id', id)
      .eq('user_id', uid)
    if (error) { alert(error.message); return }
    loadAll(false)
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 48 }}>
        <div className="spinner" />
        <p className="mu">Turashakisha...</p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', paddingBottom: 40 }}>
      {/* HERO */}
      <div
        className="card"
        style={{
          background: 'var(--brand-gradient)',
          color: 'white',
          border: 'none',
          padding: '22px 20px',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 46, height: 46, borderRadius: 14,
              background: 'rgba(255,255,255,0.22)',
              display: 'grid', placeItems: 'center', flexShrink: 0,
            }}
          >
            <Ico name="droplet" size={24} />
          </div>
          <div>
            <h1 style={{ color: 'white', fontSize: 19, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
              Abakobwa
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.88)', fontSize: 13, margin: 0 }}>
              Kurikirana imihango yawe n’ubuzima bw’umubiri wawe
            </p>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="chips" style={{ marginBottom: 16 }}>
        {TABS.map(t => (
          <button
            key={t.id}
            type="button"
            className={`chip ${tab === t.id ? 'on' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <Ico name={t.icon} size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <>
          <div className="card" style={{ padding: '24px 16px' }}>
            <CycleCircle state={state} />

            {state.hasData && state.phase && (
              <div
                style={{
                  marginTop: 20, padding: 16, borderRadius: 16,
                  background: `${state.phaseColor}12`,
                  border: `1px solid ${state.phaseColor}30`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span
                    style={{
                      width: 10, height: 10, borderRadius: '50%',
                      background: state.phaseColor,
                      boxShadow: `0 0 0 4px ${state.phaseColor}25`,
                    }}
                  />
                  <b style={{ fontSize: 14, color: state.phaseColor }}>{state.phaseLabel}</b>
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: 0 }}>
                  {state.phaseDescription}
                </p>
              </div>
            )}
          </div>

          {state.hasData && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div className="card" style={{ padding: 16, marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div
                      style={{
                        width: 32, height: 32, borderRadius: 10,
                        background: '#FEE2E2', color: '#EF4444',
                        display: 'grid', placeItems: 'center',
                      }}
                    >
                      <Ico name="calendar" size={16} />
                    </div>
                    <span className="mu" style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>
                      Imihango itaha
                    </span>
                  </div>
                  <b style={{ fontSize: 15, display: 'block' }}>
                    {state.nextPeriodDate ? fdRw(state.nextPeriodDate) : '—'}
                  </b>
                  {state.daysUntilNextPeriod !== null && (
                    <span className="mu" style={{ fontSize: 11.5 }}>
                      {state.daysUntilNextPeriod > 0
                        ? `mu minsi ${state.daysUntilNextPeriod}`
                        : state.daysUntilNextPeriod === 0
                        ? 'Uyu munsi'
                        : `Hashize iminsi ${Math.abs(state.daysUntilNextPeriod)}`}
                    </span>
                  )}
                </div>

                <div className="card" style={{ padding: 16, marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div
                      style={{
                        width: 32, height: 32, borderRadius: 10,
                        background: '#FEF3C7', color: '#F59E0B',
                        display: 'grid', placeItems: 'center',
                      }}
                    >
                      <Ico name="sparkles" size={16} />
                    </div>
                    <span className="mu" style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>
                      Gusama (est.)
                    </span>
                  </div>
                  <b style={{ fontSize: 15, display: 'block' }}>
                    {state.ovulationDate ? fdRw(state.ovulationDate) : '—'}
                  </b>
                  <span className="mu" style={{ fontSize: 11.5 }}>Igereranyo gusa</span>
                </div>
              </div>

              {state.fertileStart && state.fertileEnd && (
                <div
                  className="card"
                  style={{
                    background: 'var(--warning-bg)',
                    border: '1px solid var(--warning)',
                    padding: 14, marginBottom: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <Ico name="alert-triangle" size={15} style={{ color: 'var(--warning-text)' }} />
                    <b style={{ fontSize: 12.5, color: 'var(--warning-text)' }}>
                      Igihe gishoboka cyo gusama
                    </b>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--warning-text)', margin: 0, lineHeight: 1.5 }}>
                    {fdRw(state.fertileStart)} – {fdRw(state.fertileEnd)}. Ni ikigereranyo ntibikwiye kwizigirwa nk’uburyo bwo kuboneza urubyaro, Zirikana gukoresha agakingirizo!.
                  </p>
                </div>
              )}

              <div
                className="card"
                style={{
                  padding: 14, marginBottom: 16,
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', gap: 10,
                }}
              >
                <div>
                  <b style={{ fontSize: 13 }}>Icyizere cy’ibigereranyo</b>
                  <p className="mu" style={{ fontSize: 11, margin: 0 }}>
                    {state.cyclesAnalyzed} cycles ·{' '}
                    {state.regularity === 'regular'
                      ? 'Byisanzwe'
                      : state.regularity === 'irregular'
                      ? 'Bidahorana'
                      : 'Bimenyekana gato'}
                  </p>
                </div>
                <span
                  style={{
                    padding: '4px 12px', borderRadius: 999,
                    fontSize: 11, fontWeight: 800,
                    background:
                      state.confidence === 'high' ? '#DCFCE7'
                      : state.confidence === 'medium' ? '#FEF3C7' : '#F1F5F9',
                    color:
                      state.confidence === 'high' ? '#166534'
                      : state.confidence === 'medium' ? '#92400E' : '#475569',
                  }}
                >
                  {state.confidence === 'high'
                    ? 'Byizewe'
                    : state.confidence === 'medium'
                    ? 'Hagati'
                    : 'Bike'}
                </span>
              </div>
            </>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="btn" onClick={openNewPeriod}>
              <Ico name="plus" size={16} /> Andika imihango
            </button>
            <button
              className="btn secondary"
              onClick={() => { setCheckInDate(undefined); setShowCheckIn(true) }}
            >
              <Ico name="heart" size={16} /> Check-in
            </button>
          </div>
        </>
      )}

      {/* LOG */}
      {tab === 'log' && (
        <>
          <div className="row" style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, margin: 0 }}>Imihango yanditswe ({cycles.length})</h3>
            <button className="btn sm" onClick={openNewPeriod} style={{ width: 'auto' }}>
              <Ico name="plus" size={14} /> Ongeraho
            </button>
          </div>

          {cycles.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <Ico name="calendar" size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
              <p className="mu" style={{ marginBottom: 16 }}>Nta mihango yanditswe.</p>
              <button className="btn" onClick={openNewPeriod} style={{ width: 'auto', margin: '0 auto' }}>
                <Ico name="plus" size={16} /> Andika imihango
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {cycles.map(c => {
                const len = c.end_date ? day(c.end_date) - day(c.start_date) + 1 : null
                return (
                  <div key={c.id} className="card" style={{ padding: 16, marginBottom: 0 }}>
                    <div className="row" style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 38, height: 38, borderRadius: 12,
                            background: '#FEE2E2', color: '#EF4444',
                            display: 'grid', placeItems: 'center',
                          }}
                        >
                          <Ico name="droplet" size={18} />
                        </div>
                        <div>
                          <b style={{ fontSize: 14, display: 'block' }}>{fdRw(c.start_date)}</b>
                          <span className="mu" style={{ fontSize: 12 }}>
                            {c.end_date ? `kugeza ${fdRw(c.end_date)}` : 'Ntirarangiye'}
                            {len ? ` · iminsi ${len}` : ''}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          onClick={() => openEdit(c)}
                          style={{ background: 'var(--surface-2)', border: 0, borderRadius: 8, padding: 8, cursor: 'pointer' }}
                        >
                          <Ico name="edit" size={14} />
                        </button>
                        <button
                          onClick={() => deletePeriod(c.id)}
                          style={{ background: 'var(--danger-bg)', border: 0, borderRadius: 8, padding: 8, cursor: 'pointer', color: 'var(--danger)' }}
                        >
                          <Ico name="trash" size={14} />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {c.flow_intensity && (
                        <span style={tagStyle}>
                          <Ico name="droplet" size={11} /> {c.flow_intensity}
                        </span>
                      )}
                      {c.pain_level != null && c.pain_level > 0 && (
                        <span style={tagStyle}>
                          <Ico name="fever" size={11} /> Ububabare {c.pain_level}/10
                        </span>
                      )}
                    </div>

                    {c.notes && (
                      <p className="mu" style={{ fontSize: 12, marginTop: 10, padding: 10, background: 'var(--surface-2)', borderRadius: 10 }}>
                        {c.notes}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* CALENDAR */}
      {tab === 'calendar' && (
        <CycleCalendar
          state={state}
          cycles={cycles}
          healthLogs={healthLogs}
          onLogCheckIn={(d) => { setCheckInDate(d); setShowCheckIn(true) }}
        />
      )}

      {/* HISTORY */}
      {tab === 'history' && (
        <>
          <div className="row" style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, margin: 0 }}>Daily check-ins ({healthLogs.length})</h3>
            <button
              className="btn sm"
              onClick={() => { setCheckInDate(undefined); setShowCheckIn(true) }}
              style={{ width: 'auto' }}
            >
              <Ico name="plus" size={14} /> Ongeraho
            </button>
          </div>

          {healthLogs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 36 }}>
              <Ico name="heart" size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
              <p className="mu" style={{ marginBottom: 14 }}>Nta check-in yanditswe.</p>
              <button
                className="btn"
                onClick={() => { setCheckInDate(undefined); setShowCheckIn(true) }}
                style={{ width: 'auto', margin: '0 auto' }}
              >
                <Ico name="heart" size={16} /> Kora check-in
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {healthLogs.slice(0, 40).map(h => (
                <div key={h.id} className="card" style={{ padding: 14, marginBottom: 0 }}>
                  <div className="row" style={{ marginBottom: 8 }}>
                    <b style={{ fontSize: 13.5 }}>{fdRw(h.log_date)}</b>
                    <button
                      onClick={() => { setCheckInDate(h.log_date); setShowCheckIn(true) }}
                      style={{ background: 'transparent', border: 0, cursor: 'pointer', color: 'var(--brand-purple)', fontSize: 12, fontWeight: 700 }}
                    >
                      Hindura
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {h.mood && <span style={tagStyle}>{h.mood}</span>}
                    {h.energy_level && (
                      <span style={tagStyle}><Ico name="activity" size={11} /> {h.energy_level}/5</span>
                    )}
                    {h.sleep_quality && (
                      <span style={tagStyle}><Ico name="moon" size={11} /> {h.sleep_quality}/5</span>
                    )}
                    {h.symptoms?.map((s: string) => (
                      <span key={s} style={tagStyle}>{s}</span>
                    ))}
                  </div>
                  {h.notes && <p className="mu" style={{ fontSize: 12, marginTop: 8 }}>{h.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* EDUCATION */}
      {tab === 'education' && <CycleEducation />}

      {/* REMINDERS */}
      {tab === 'reminders' && <ReminderSettings />}

      {/* PERIOD MODAL */}
      {showPeriodForm && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)',
            zIndex: 300, display: 'flex', alignItems: 'flex-end',
            justifyContent: 'center', backdropFilter: 'blur(4px)',
          }}
          onClick={e => { if (e.target === e.currentTarget) setShowPeriodForm(false) }}
        >
          <div
            style={{
              width: '100%', maxWidth: 520, maxHeight: '92vh',
              overflowY: 'auto', background: 'var(--surface)',
              borderRadius: '24px 24px 0 0',
              padding: '20px 20px 28px',
              boxShadow: '0 -12px 48px rgba(0,0,0,0.25)',
            }}
          >
            <div style={{ width: 44, height: 4, borderRadius: 2, background: 'var(--border-strong)', margin: '0 auto 16px' }} />

            <div className="row" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>
                {editingId ? 'Hindura Ukwezi kwawe!' : 'Andika ukwezi'}
              </h3>
              <button
                onClick={() => setShowPeriodForm(false)}
                style={{ background: 'var(--surface-2)', border: 0, borderRadius: 10, width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <Ico name="x" size={18} />
              </button>
            </div>

            <label>Umunsi wa mbere</label>
            <input type="date" value={startDate} max={todayIso()} onChange={e => setStartDate(e.target.value)} />

            <label>Umunsi wa nyuma (si itegeko)</label>
            <input type="date" value={endDate} min={startDate} max={todayIso()} onChange={e => setEndDate(e.target.value)} />

            <label>Ubukana bw’amaraso</label>
            <select value={flow} onChange={e => setFlow(e.target.value)}>
              <option value="">— Hitamo —</option>
              <option value="spotting">Bike cyane (spotting)</option>
              <option value="light">Bike</option>
              <option value="medium">Biringaniye</option>
              <option value="heavy">Byinshi</option>
            </select>

            <label>Ububabare (0–10)</label>
            <input type="range" min={0} max={10} value={pain} onChange={e => setPain(Number(e.target.value))} style={{ padding: 0, marginBottom: 8 }} />
            <p className="mu" style={{ fontSize: 12, marginBottom: 14, textAlign: 'center' }}>
              <b style={{ color: 'var(--brand-purple)' }}>{pain}/10</b>
            </p>

            <label>Inyandiko (si itegeko)</label>
            <textarea
              value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Urugero: narwaye umutwe..."
              rows={2}
              style={{ resize: 'vertical', minHeight: 60, marginBottom: 14 }}
            />

            {periodErr && (
              <div className="hauth-banner error" style={{ marginBottom: 12 }}>
                <Ico name="alert-circle" size={16} />
                <span>{periodErr}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn" onClick={savePeriod} disabled={savingPeriod} style={{ flex: 1 }}>
                {savingPeriod ? 'Turabika...' : <><Ico name="check-circle" size={16} /> Bika</>}
              </button>
              <button className="btn secondary" onClick={() => setShowPeriodForm(false)} style={{ width: 'auto', paddingInline: 18 }}>
                Reka
              </button>
            </div>
          </div>
        </div>
      )}

      {showCheckIn && (
        <DailyCheckIn
          onClose={() => { setShowCheckIn(false); setCheckInDate(undefined) }}
          onSaved={() => loadAll(false)}
          initialDate={checkInDate}
        />
      )}
    </div>
  )
}

const tagStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 4,
  padding: '4px 10px', borderRadius: 999,
  background: 'var(--surface-2)', fontSize: 11,
  fontWeight: 700, textTransform: 'capitalize',
}

// ─── CALENDAR ───
function CycleCalendar({
  state, cycles, healthLogs, onLogCheckIn,
}: {
  state: ReturnType<typeof calculateCycleState>
  cycles: CycleLog[]
  healthLogs: HealthLog[]
  onLogCheckIn: (date: string) => void
}) {
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState<string | null>(todayIso())

  const base = new Date()
  const target = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1)
  const year = target.getFullYear()
  const month = target.getMonth()

  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const monthName = new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  const todayStr = todayIso()

  const recordedPeriodDays = new Set<string>()
  for (const c of cycles) {
    const start = day(c.start_date)
    const end = c.end_date ? day(c.end_date) : start
    for (let d = start; d <= end; d++) recordedPeriodDays.add(isoFromDay(d))
  }

  const healthByDate = new Map<string, HealthLog>()
  for (const h of healthLogs) healthByDate.set(h.log_date, h)

  const predictedPeriodDays = new Set<string>()
  if (state.nextPeriodDate) {
    const start = day(state.nextPeriodDate)
    for (let d = start; d < start + state.periodLength; d++) predictedPeriodDays.add(isoFromDay(d))
  }

  const fertileDays = new Set<string>()
  if (state.fertileStart && state.fertileEnd) {
    const start = day(state.fertileStart)
    const end = day(state.fertileEnd)
    for (let d = start; d <= end; d++) fertileDays.add(isoFromDay(d))
  }

  const ovulationSet = new Set<string>()
  if (state.ovulationDate) ovulationSet.add(state.ovulationDate)

  const cells: (number | null)[] = []
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const styleFor = (iso: string) => {
    if (recordedPeriodDays.has(iso)) return { bg: '#EF4444', fg: '#fff' }
    if (ovulationSet.has(iso)) return { bg: '#F59E0B', fg: '#fff' }
    if (fertileDays.has(iso)) return { bg: '#FEF3C7', fg: '#92400E' }
    if (predictedPeriodDays.has(iso)) return { bg: '#FEE2E2', fg: '#991B1B' }
    return { bg: 'transparent', fg: 'var(--text-dark)' }
  }

  const selectedLog = selectedDate ? healthByDate.get(selectedDate) : undefined

  return (
    <>
      <div className="card" style={{ padding: 16 }}>
        <div className="row" style={{ marginBottom: 14 }}>
          <button
            onClick={() => setMonthOffset(m => m - 1)}
            style={{ background: 'var(--surface-2)', border: 0, borderRadius: 10, width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
          >
            <Ico name="arrow-left" size={16} />
          </button>
          <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0, textTransform: 'capitalize' }}>
            {monthName}
          </h3>
          <button
            onClick={() => setMonthOffset(m => m + 1)}
            style={{ background: 'var(--surface-2)', border: 0, borderRadius: 10, width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
          >
            <Ico name="arrow-right" size={16} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5, marginBottom: 8 }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} style={{ textAlign: 'center', fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', padding: '6px 0' }}>
              {d}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
          {cells.map((d, i) => {
            if (d === null) return <div key={i} />
            const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
            const s = styleFor(iso)
            const isToday = iso === todayStr
            const hasLog = healthByDate.has(iso)
            const isSelected = iso === selectedDate

            return (
              <button
                key={i}
                onClick={() => setSelectedDate(iso)}
                style={{
                  position: 'relative', aspectRatio: '1',
                  borderRadius: 12,
                  border: isToday ? '2px solid var(--brand-purple)' : '1px solid var(--border)',
                  background: s.bg, color: s.fg,
                  fontWeight: 700, fontSize: 13, cursor: 'pointer',
                  display: 'grid', placeItems: 'center',
                  outline: isSelected ? '2px solid var(--brand-purple)' : 'none',
                  outlineOffset: 1,
                }}
              >
                {d}
                {hasLog && (
                  <span
                    style={{
                      position: 'absolute', bottom: 4, left: '50%',
                      transform: 'translateX(-50%)',
                      width: 5, height: 5, borderRadius: '50%',
                      background: s.fg, opacity: 0.85,
                    }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16, fontSize: 11 }}>
          <Legend swatch="#EF4444" label="Yanditswe" />
          <Legend swatch="#FEE2E2" label="Byitezwe" textColor="#991B1B" />
          <Legend swatch="#FEF3C7" label="Fertile" textColor="#92400E" />
          <Legend swatch="#F59E0B" label="Gusama" />
        </div>
      </div>

      {selectedDate && (
        <div className="card" style={{ padding: 16, marginTop: 12 }}>
          <div className="row" style={{ marginBottom: 10 }}>
            <div>
              <b style={{ fontSize: 14 }}>{fdRw(selectedDate)}</b>
              <p className="mu" style={{ fontSize: 12, margin: 0 }}>
                {recordedPeriodDays.has(selectedDate)
                  ? 'Imihango yanditswe'
                  : ovulationSet.has(selectedDate)
                  ? 'Gusama (estimate)'
                  : fertileDays.has(selectedDate)
                  ? 'Igihe cyo gusama (estimate)'
                  : predictedPeriodDays.has(selectedDate)
                  ? 'Imihango itegerejwe (estimate)'
                  : 'Nta makuru'}
              </p>
            </div>
            <button
              className="btn sm"
              onClick={() => onLogCheckIn(selectedDate)}
              style={{ width: 'auto' }}
            >
              <Ico name="heart" size={14} /> {selectedLog ? 'Hindura' : 'Check-in'}
            </button>
          </div>

          {selectedLog && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {selectedLog.mood && <span style={tagStyle}>{selectedLog.mood}</span>}
              {selectedLog.energy_level && (
                <span style={tagStyle}>Imbaraga {selectedLog.energy_level}/5</span>
              )}
              {selectedLog.sleep_quality && (
                <span style={tagStyle}>Sleep {selectedLog.sleep_quality}/5</span>
              )}
              {selectedLog.symptoms?.map((sym: string) => (
                <span key={sym} style={tagStyle}>{sym}</span>
              ))}
            </div>
          )}
          {selectedLog?.notes && (
            <p className="mu" style={{ fontSize: 12, marginTop: 8 }}>{selectedLog.notes}</p>
          )}
        </div>
      )}
    </>
  )
}

function Legend({ swatch, label, textColor }: { swatch: string; label: string; textColor?: string }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 14, height: 14, borderRadius: 4, background: swatch, border: '1px solid var(--border)' }} />
      <span style={{ fontSize: 11, fontWeight: 600, color: textColor || 'var(--text-muted)' }}>{label}</span>
    </div>
  )
}