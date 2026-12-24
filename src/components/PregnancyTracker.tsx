import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { calculatePregnancyDetails, type PregnancyProfile } from '../lib/pregnancy'
import { fdRw } from '../lib/cycle'
import { Ico } from './Icons'

// ─── Types ───
type WeekContent = {
  week: number
  trimester: number
  title_rw: string
  baby_dev_rw: string | null
  mother_changes_rw: string | null
  tip_rw: string | null
  icon: string
}

type HealthLog = {
  id: string
  type: 'heart_rate' | 'bp' | 'weight' | 'urine_test' | 'glucose' | 'ultrasound'
  value: any
  source: string
  log_date: string
  notes: string | null
  measured_at: string | null
}

type Appointment = {
  id: string
  appointment_date: string
  appointment_time: string | null
  title: string | null
  location: string | null
  status: string
}

type Screen = 'journey' | 'monitor'

// ─── Constants ───
const MONTH_RANGES = [
  { id: 1, weeks: [1, 4] },
  { id: 2, weeks: [5, 8] },
  { id: 3, weeks: [9, 13] },
  { id: 4, weeks: [14, 17] },
  { id: 5, weeks: [18, 21] },
  { id: 6, weeks: [22, 26] },
  { id: 7, weeks: [27, 30] },
  { id: 8, weeks: [31, 35] },
  { id: 9, weeks: [36, 40] },
]

const LOG_META: Record<
  string,
  { label: string; icon: string; color: string; fields: { key: string; label: string; type: string; placeholder: string; unit?: string }[] }
> = {
  heart_rate: {
    label: 'Umutima',
    icon: 'activity',
    color: '#EC4899',
    fields: [{ key: 'bpm', label: 'Umutima (bpm)', type: 'number', placeholder: '72', unit: 'bpm' }],
  },
  bp: {
    label: 'Umuvuduko',
    icon: 'stethoscope',
    color: '#3B82F6',
    fields: [
      { key: 'systolic', label: 'Systolic (pamusoro)', type: 'number', placeholder: '120', unit: 'mmHg' },
      { key: 'diastolic', label: 'Diastolic (pasi)', type: 'number', placeholder: '80', unit: 'mmHg' },
    ],
  },
  weight: {
    label: 'Ibiro',
    icon: 'scale',
    color: '#10B981',
    fields: [{ key: 'kg', label: 'Ibiro (kg)', type: 'number', placeholder: '65', unit: 'kg' }],
  },
  urine_test: {
    label: 'Ikizamini cy’inkari',
    icon: 'droplet',
    color: '#F59E0B',
    fields: [
      { key: 'protein', label: 'Poroteyine', type: 'text', placeholder: 'negative / trace / +' },
      { key: 'glucose', label: 'Glucose', type: 'text', placeholder: 'negative / +' },
    ],
  },
  glucose: {
    label: 'Glucose',
    icon: 'droplet',
    color: '#8B5CF6',
    fields: [{ key: 'mgdl', label: 'Glucose (mg/dL)', type: 'number', placeholder: '90', unit: 'mg/dL' }],
  },
  ultrasound: {
    label: 'Ultrasound',
    icon: 'image',
    color: '#6366F1',
    fields: [{ key: 'note', label: 'Icyo babonye', type: 'text', placeholder: 'Urugero: umwana ari muzima' }],
  },
}

const TRIMESTER_LABEL: Record<number, string> = {
  1: 'Igice cya 1',
  2: 'Igice cya 2',
  3: 'Igice cya 3',
}

// ─── Component ───
export default function PregnancyTracker({ goBack }: { goBack: () => void }) {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<(PregnancyProfile & { id: string; user_id: string }) | null>(null)
  const [details, setDetails] = useState<ReturnType<typeof calculatePregnancyDetails> | null>(null)
  const [logs, setLogs] = useState<HealthLog[]>([])
  const [weekContent, setWeekContent] = useState<Record<number, WeekContent>>({})
  const [appointments, setAppointments] = useState<Appointment[]>([])

  const [screen, setScreen] = useState<Screen>('journey')
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null)
  const [monitorRange, setMonitorRange] = useState<'weeks' | 'months' | 'trimesters'>('weeks')

  // Modals
  const [logModal, setLogModal] = useState<string | null>(null)
  const [logDate, setLogDate] = useState(new Date().toISOString().slice(0, 10))
  const [logValues, setLogValues] = useState<Record<string, string>>({})
  const [logNotes, setLogNotes] = useState('')
  const [savingLog, setSavingLog] = useState(false)

  const [profileForm, setProfileForm] = useState(false)
  const [pMethod, setPMethod] = useState<'lmp' | 'edd'>('lmp')
  const [pLmp, setPLmp] = useState('')
  const [pEdd, setPEdd] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileErr, setProfileErr] = useState('')

  const [apptForm, setApptForm] = useState(false)
  const [aDate, setADate] = useState('')
  const [aTime, setATime] = useState('')
  const [aTitle, setATitle] = useState('')
  const [aLocation, setALocation] = useState('')
  const [savingAppt, setSavingAppt] = useState(false)

  // ─── Load ───
  const loadAll = async () => {
    setLoading(true)
    const uid = await requireUserId()
    if (!uid) { setLoading(false); return }

    const [profileRes, weeksRes, logsRes, apptsRes] = await Promise.all([
      supabase.from('pregnancy_profiles').select('*').eq('user_id', uid).maybeSingle(),
      supabase.from('pregnancy_weekly_content').select('*').order('week'),
      supabase.from('pregnancy_health_logs').select('*').eq('user_id', uid).order('log_date', { ascending: false }).limit(200),
      supabase.from('pregnancy_appointments').select('*').eq('user_id', uid).order('appointment_date', { ascending: true }).limit(50),
    ])

    const map: Record<number, WeekContent> = {}
    if (weeksRes.data) {
      for (const w of weeksRes.data as WeekContent[]) map[w.week] = w
    }
    setWeekContent(map)

    if (profileRes.data) {
      setProfile(profileRes.data as any)
      setDetails(calculatePregnancyDetails(profileRes.data as any))
    } else {
      setProfile(null)
      setDetails(null)
    }

    if (logsRes.data) setLogs(logsRes.data as HealthLog[])
    if (apptsRes.data) setAppointments(apptsRes.data as Appointment[])
    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  const currentWeek = details?.weeks || 0
  const trimester = details?.trimester || 1
  const progressPercent = details ? Math.min(((details.weeks * 7 + details.days) / 280) * 100, 100) : 0

  // Latest value per log type
  const latestByType = useMemo(() => {
    const map: Record<string, HealthLog> = {}
    for (const l of logs) {
      if (!map[l.type]) map[l.type] = l
    }
    return map
  }, [logs])

  // ─── Save profile ───
  const saveProfile = async () => {
    setProfileErr('')
    if (pMethod === 'lmp' && !pLmp) { setProfileErr('Andika itariki y’imihango ya nyuma.'); return }
    if (pMethod === 'edd' && !pEdd) { setProfileErr('Andika itariki y’ubwiyongere.'); return }

    setSavingProfile(true)
    const uid = await requireUserId()
    if (!uid) { setSavingProfile(false); return }

    const payload: any = {
      user_id: uid,
      dating_method: pMethod,
      last_menstrual_period: pMethod === 'lmp' ? pLmp : null,
      estimated_due_date: pMethod === 'edd' ? pEdd : null,
    }

    const { error } = await supabase.from('pregnancy_profiles').insert(payload)
    setSavingProfile(false)
    if (error) {
      setProfileErr(error.message)
      return
    }
    setProfileForm(false)
    await loadAll()
  }

  // ─── Save health log ───
  const openLogModal = (type: string) => {
    setLogModal(type)
    setLogDate(new Date().toISOString().slice(0, 10))
    setLogValues({})
    setLogNotes('')
  }

  const saveLog = async () => {
    if (!logModal) return
    setSavingLog(true)
    const uid = await requireUserId()
    if (!uid) { setSavingLog(false); return }

    const meta = LOG_META[logModal]
    const value: Record<string, any> = {}
    for (const f of meta.fields) {
      const raw = logValues[f.key] || ''
      value[f.key] = f.type === 'number' ? Number(raw) : raw
    }

    const { error } = await supabase.from('pregnancy_health_logs').insert({
      user_id: uid,
      profile_id: profile?.id || null,
      log_date: logDate,
      type: logModal,
      value,
      source: 'user',
      notes: logNotes.trim() || null,
    })

    setSavingLog(false)
    if (error) { alert(error.message); return }
    setLogModal(null)
    await loadAll()
  }

  // ─── Save appointment ───
  const saveAppointment = async () => {
    if (!aDate) return
    setSavingAppt(true)
    const uid = await requireUserId()
    if (!uid) { setSavingAppt(false); return }

    const { error } = await supabase.from('pregnancy_appointments').insert({
      user_id: uid,
      appointment_date: aDate,
      appointment_time: aTime || null,
      title: aTitle.trim() || 'Isuzuma ry’inda',
      location: aLocation.trim() || null,
    })

    setSavingAppt(false)
    if (error) { alert(error.message); return }
    setApptForm(false)
    setADate(''); setATime(''); setATitle(''); setALocation('')
    await loadAll()
  }

  // ─── Loading ───
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 48 }}>
        <div className="spinner" />
        <p className="mu">Turashakisha...</p>
      </div>
    )
  }

  // ─── No profile → registration form ───
  if (!profile) {
    return (
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <button onClick={goBack} style={backBtnStyle}>
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        <div
          className="card"
          style={{
            background: 'var(--brand-gradient)',
            color: 'white',
            border: 'none',
            padding: 26,
            textAlign: 'center',
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: 68, height: 68, borderRadius: 20,
              background: 'rgba(255,255,255,0.22)',
              display: 'grid', placeItems: 'center',
              margin: '0 auto 14px',
            }}
          >
            <Ico name="baby" size={34} />
          </div>
          <h2 style={{ color: 'white', fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
            Tangira Urugendo rw’Inda
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.88)', fontSize: 13, margin: 0 }}>
            Andika itariki imwe kugira ngo tubone kubara urugendo rwawe.
          </p>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => setPMethod('lmp')}
              className={`chip ${pMethod === 'lmp' ? 'on' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '10px 12px' }}
            >
              <Ico name="calendar" size={14} /> Imihango ya nyuma
            </button>
            <button
              type="button"
              onClick={() => setPMethod('edd')}
              className={`chip ${pMethod === 'edd' ? 'on' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '10px 12px' }}
            >
              <Ico name="baby" size={14} /> Itariki yo kubyara
            </button>
          </div>

          {pMethod === 'lmp' ? (
            <>
              <label>Itariki y’imihango ya nyuma</label>
              <input
                type="date"
                value={pLmp}
                max={new Date().toISOString().slice(0, 10)}
                onChange={e => setPLmp(e.target.value)}
              />
              <p className="mu" style={{ fontSize: 12, marginBottom: 12 }}>
                Umunsi wa mbere w’imihango ya nyuma.
              </p>
            </>
          ) : (
            <>
              <label>Itariki y’ubwiyongere (EDD)</label>
              <input type="date" value={pEdd} onChange={e => setPEdd(e.target.value)} />
              <p className="mu" style={{ fontSize: 12, marginBottom: 12 }}>
                Itariki muganga yaguhaye yo kubyara.
              </p>
            </>
          )}

          {profileErr && (
            <div className="hauth-banner error" style={{ marginBottom: 12 }}>
              <Ico name="alert-circle" size={16} />
              <span>{profileErr}</span>
            </div>
          )}

          <button className="btn" onClick={saveProfile} disabled={savingProfile}>
            {savingProfile ? 'Turabika...' : <><Ico name="check-circle" size={16} /> Tangira Urugendo</>}
          </button>

          <p className="mu" style={{ fontSize: 11, marginTop: 14, textAlign: 'center', lineHeight: 1.5 }}>
            Amakuru yawe ni yihariye. Ntabwo asangizwa n’undi muntu utabishatse.
          </p>
        </div>
      </div>
    )
  }

  // ─── With profile: main screens ───
  const trimesterColor = trimester === 1 ? '#EC4899' : trimester === 2 ? '#8B5CF6' : '#3B82F6'

  // Timeline card
  const renderTimeline = () => (
    <>
      <div className="card" style={{ padding: 16 }}>
        <div className="row" style={{ marginBottom: 12 }}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 800, margin: 0 }}>Ibyumweru 1–40</h3>
            <p className="mu" style={{ fontSize: 11, margin: 0 }}>
              Kanda ku byumweru urebe uko umwana akura
            </p>
          </div>
          <span
            style={{
              fontSize: 11, fontWeight: 800,
              padding: '4px 10px', borderRadius: 999,
              background: `${trimesterColor}20`, color: trimesterColor,
            }}
          >
            {TRIMESTER_LABEL[trimester]}
          </span>
        </div>

        {/* Months */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, scrollbarWidth: 'none' }}>
          {MONTH_RANGES.map(m => {
            const [s, e] = m.weeks
            const isCurrent = currentWeek >= s && currentWeek <= e
            const isSelected = selectedWeek ? selectedWeek >= s && selectedWeek <= e : false
            return (
              <button
                key={m.id}
                onClick={() => setSelectedWeek(s)}
                style={{
                  padding: '8px 14px', borderRadius: 12,
                  border: isSelected ? '1.5px solid var(--brand-purple)' : '1px solid var(--border)',
                  background: isCurrent ? 'var(--brand-gradient)' : 'var(--surface)',
                  color: isCurrent ? 'white' : 'var(--text-dark)',
                  fontWeight: 800, fontSize: 12, whiteSpace: 'nowrap',
                  cursor: 'pointer', flexShrink: 0,
                }}
              >
                Ukwezi {m.id}
              </button>
            )
          })}
        </div>

        {/* Weeks row */}
        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'none' }}>
          {Array.from({ length: 40 }, (_, i) => i + 1).map(w => {
            const isPast = w < currentWeek
            const isCurrent = w === currentWeek
            const isSelected = w === selectedWeek
            return (
              <button
                key={w}
                onClick={() => setSelectedWeek(w)}
                style={{
                  width: 34, height: 48, borderRadius: 10, flexShrink: 0,
                  border: isSelected ? '2px solid var(--brand-purple)' : '1px solid var(--border)',
                  background: isCurrent ? 'var(--brand-gradient)' : isPast ? 'var(--primary-light)' : 'var(--surface-2)',
                  color: isCurrent ? 'white' : isPast ? 'var(--brand-purple)' : 'var(--text-muted)',
                  fontWeight: 800, fontSize: 12, cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
                }}
              >
                {isPast && <Ico name="check" size={10} strokeWidth={3} />}
                {w}
              </button>
            )
          })}
        </div>

        {/* Selected week detail */}
        {selectedWeek && weekContent[selectedWeek] && (
          <div style={{ marginTop: 8, padding: 16, background: 'var(--surface-2)', borderRadius: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div
                style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: 'var(--brand-gradient)', color: '#fff',
                  display: 'grid', placeItems: 'center',
                }}
              >
                <Ico name={weekContent[selectedWeek].icon || 'baby'} size={20} />
              </div>
              <div>
                <p className="mu" style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
                  Ibyumweru {selectedWeek}
                </p>
                <b style={{ fontSize: 15 }}>{weekContent[selectedWeek].title_rw}</b>
              </div>
            </div>
            {weekContent[selectedWeek].baby_dev_rw && (
              <p style={{ fontSize: 13, lineHeight: 1.55, marginBottom: 8 }}>
                <b>Umwana:</b> {weekContent[selectedWeek].baby_dev_rw}
              </p>
            )}
            {weekContent[selectedWeek].mother_changes_rw && (
              <p style={{ fontSize: 13, lineHeight: 1.55, marginBottom: 8 }}>
                <b>Wowe:</b> {weekContent[selectedWeek].mother_changes_rw}
              </p>
            )}
            {weekContent[selectedWeek].tip_rw && (
              <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--brand-purple)', fontWeight: 600, margin: 0 }}>
                <Ico name="sparkles" size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {weekContent[selectedWeek].tip_rw}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  )

  // Health monitor cards
  const renderHealthCards = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {(['heart_rate', 'bp', 'weight', 'glucose', 'urine_test', 'ultrasound'] as const).map(type => {
        const meta = LOG_META[type]
        const latest = latestByType[type]
        const valueStr = latest ? formatLogValue(type, latest.value) : '—'

        return (
          <div key={type} className="card" style={{ padding: 16, marginBottom: 0 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 38, height: 38, borderRadius: 12,
                    background: `${meta.color}18`, color: meta.color,
                    display: 'grid', placeItems: 'center',
                  }}
                >
                  <Ico name={meta.icon} size={18} />
                </div>
                <div>
                  <b style={{ fontSize: 14 }}>{meta.label}</b>
                  {latest && (
                    <p className="mu" style={{ fontSize: 11, margin: 0 }}>
                      {fdRw(latest.log_date)} · {latest.source === 'clinician' ? 'Muganga' : 'Wowe'}
                    </p>
                  )}
                  {!latest && (
                    <p className="mu" style={{ fontSize: 11, margin: 0 }}>Nta gipimo</p>
                  )}
                </div>
              </div>
              <span style={{ fontSize: 18, fontWeight: 800, color: meta.color }}>{valueStr}</span>
            </div>

            <button
              className="btn secondary sm"
              onClick={() => openLogModal(type)}
              style={{ width: 'auto', fontSize: 12 }}
            >
              <Ico name="plus" size={14} /> Ongeraho
            </button>
          </div>
        )
      })}
    </div>
  )

  // Appointments
  const renderAppointments = () => {
    const upcoming = appointments.filter(a => a.status === 'scheduled' && a.appointment_date >= new Date().toISOString().slice(0, 10))
    return (
      <div className="card" style={{ padding: 16 }}>
        <div className="row" style={{ marginBottom: 12 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Amasura (ANC)</h3>
            <p className="mu" style={{ fontSize: 12, margin: 0 }}>{upcoming.length} ari imbere</p>
          </div>
          <button className="btn sm" onClick={() => setApptForm(true)} style={{ width: 'auto' }}>
            <Ico name="plus" size={14} /> Ongeraho
          </button>
        </div>

        {upcoming.length === 0 && (
          <p className="mu" style={{ fontSize: 13, textAlign: 'center', padding: 12 }}>
            Nta masura yateganyijwe.
          </p>
        )}

        {upcoming.slice(0, 3).map(a => (
          <div
            key={a.id}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: 12, background: 'var(--surface-2)',
              borderRadius: 12, marginBottom: 8,
            }}
          >
            <div
              style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'var(--primary-light)', color: 'var(--brand-purple)',
                display: 'grid', placeItems: 'center',
              }}
            >
              <Ico name="calendar" size={18} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 13, display: 'block' }}>{a.title || 'Isuzuma'}</b>
              <p className="mu" style={{ fontSize: 11, margin: 0 }}>
                {fdRw(a.appointment_date)}{a.appointment_time ? ` · ${a.appointment_time.slice(0, 5)}` : ''}
              </p>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // ─── Journey screen ───
  const renderJourney = () => (
    <>
      {/* Progress ring card */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ position: 'relative', width: 88, height: 88, flexShrink: 0 }}>
            <svg width={88} height={88} viewBox="0 0 88 88" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx={44} cy={44} r={36} stroke="var(--surface-2)" strokeWidth={10} fill="none" />
              <circle
                cx={44} cy={44} r={36} stroke="url(#ringGrad)" strokeWidth={10}
                fill="none" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 36}
                strokeDashoffset={2 * Math.PI * 36 * (1 - progressPercent / 100)}
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
              />
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>
              </defs>
            </svg>
            <div
              style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 800, color: 'var(--text-dark)',
              }}
            >
              {Math.round(progressPercent)}%
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <p className="mu" style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
              Intambwe
            </p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 6 }}>
              <span style={{ fontSize: 34, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.03em' }}>
                {details?.weeks}
              </span>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)' }}>
                ibyumweru + {details?.days} iminsi
              </span>
            </div>
            <p className="mu" style={{ fontSize: 12, margin: 0 }}>
              <Ico name="calendar" size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {details?.edd ? fdRw(details.edd) : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Month + Week Timeline */}
      {renderTimeline()}

      {/* Health summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16, marginBottom: 16 }}>
        {(['weight', 'bp', 'heart_rate', 'glucose'] as const).map(type => {
          const meta = LOG_META[type]
          const latest = latestByType[type]
          return (
            <div key={type} className="card" style={{ padding: 14, marginBottom: 0, cursor: 'pointer' }} onClick={() => openLogModal(type)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div
                  style={{
                    width: 30, height: 30, borderRadius: 10,
                    background: `${meta.color}18`, color: meta.color,
                    display: 'grid', placeItems: 'center',
                  }}
                >
                  <Ico name={meta.icon} size={15} />
                </div>
                <span className="mu" style={{ fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {meta.label}
                </span>
              </div>
              <b style={{ fontSize: 17, display: 'block' }}>
                {latest ? formatLogValue(type, latest.value) : '—'}
              </b>
              {latest && (
                <span className="mu" style={{ fontSize: 10.5 }}>{fdRw(latest.log_date)}</span>
              )}
            </div>
          )
        })}
      </div>

      {/* Health record cards */}
      <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Ibyanditswe by’ubuzima</h3>
      {renderHealthCards()}

      {/* Appointments */}
      <div style={{ marginTop: 16 }}>
        {renderAppointments()}
      </div>
    </>
  )

  // ─── Monitor screen ───
  const renderMonitor = () => {
    const rangeWeeks =
      monitorRange === 'weeks'
        ? [Math.max(1, currentWeek - 2), Math.min(40, currentWeek + 2)]
        : monitorRange === 'months'
        ? (() => {
            const m = MONTH_RANGES.find(x => currentWeek >= x.weeks[0] && currentWeek <= x.weeks[1])
            return m ? m.weeks : [1, 4]
          })()
        : trimester === 1
        ? [1, 13]
        : trimester === 2
        ? [14, 27]
        : [28, 40]

    const rangeStart = rangeWeeks[0]
    const rangeEnd = rangeWeeks[1]
    const activeWeek = selectedWeek && selectedWeek >= rangeStart && selectedWeek <= rangeEnd
      ? selectedWeek
      : currentWeek
    const weekData = weekContent[activeWeek]

    return (
      <>
        {/* Segmented nav */}
        <div
          style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 6, marginBottom: 16,
            background: 'var(--surface-2)', padding: 6, borderRadius: 14,
          }}
        >
          {(['weeks', 'months', 'trimesters'] as const).map(r => (
            <button
              key={r}
              onClick={() => setMonitorRange(r)}
              style={{
                padding: '10px 8px', borderRadius: 10, border: 0,
                background: monitorRange === r ? 'var(--brand-gradient)' : 'transparent',
                color: monitorRange === r ? 'white' : 'var(--text-muted)',
                fontWeight: 800, fontSize: 12, cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {r === 'weeks' ? 'Ibyumweru' : r === 'months' ? 'Amezi' : 'Ibyiciro'}
            </button>
          ))}
        </div>

        {/* Baby development card */}
        <div
          className="card"
          style={{
            padding: 20, marginBottom: 16,
            background: 'var(--brand-gradient)', color: 'white', border: 'none',
            position: 'relative', overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute', right: -30, top: -30,
              width: 140, height: 140, borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)',
            }}
          />
          <div style={{ position: 'relative' }}>
            <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0, opacity: 0.85 }}>
              {monitorRange === 'weeks'
                ? `Ibyumweru ${rangeStart}–${rangeEnd}`
                : monitorRange === 'months'
                ? `Ukwezi ${MONTH_RANGES.findIndex(m => m.weeks[0] === rangeStart) + 1}`
                : TRIMESTER_LABEL[trimester]}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10 }}>
              <div
                style={{
                  width: 72, height: 72, borderRadius: 20,
                  background: 'rgba(255,255,255,0.22)',
                  display: 'grid', placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Ico name={weekData?.icon || 'baby'} size={34} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 0.95, letterSpacing: '-0.04em' }}>
                  {activeWeek}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.9 }}>
                  ibyumweru
                </div>
              </div>
            </div>
            {weekData && (
              <>
                <h3 style={{ color: 'white', fontSize: 16, fontWeight: 800, marginTop: 14, marginBottom: 6 }}>
                  {weekData.title_rw}
                </h3>
                {weekData.baby_dev_rw && (
                  <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: 0, opacity: 0.95 }}>
                    {weekData.baby_dev_rw}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Interactive timeline bar */}
        <div className="card" style={{ padding: 16, marginBottom: 16 }}>
          <div className="row" style={{ marginBottom: 10 }}>
            <b style={{ fontSize: 13 }}>Urugendo rwose</b>
            <span className="mu" style={{ fontSize: 11 }}>
              Ibyumweru {rangeStart}–{rangeEnd}
            </span>
          </div>

          <div style={{ position: 'relative', height: 12, background: 'var(--surface-2)', borderRadius: 999, marginBottom: 8 }}>
            <div
              style={{
                position: 'absolute', left: 0, top: 0, bottom: 0,
                width: `${((activeWeek - 1) / 39) * 100}%`,
                background: 'var(--brand-gradient)', borderRadius: 999,
                transition: 'width 0.4s ease',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '50%', left: `${((activeWeek - 1) / 39) * 100}%`,
                transform: 'translate(-50%, -50%)',
                width: 20, height: 20, borderRadius: '50%',
                background: 'white', border: '3px solid var(--brand-purple)',
                boxShadow: '0 2px 8px rgba(139,92,246,0.4)',
              }}
            />
          </div>

          {/* Week selector row */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
            {Array.from({ length: rangeEnd - rangeStart + 1 }, (_, i) => rangeStart + i).map(w => {
              const isActive = w === activeWeek
              const isPast = w < currentWeek
              return (
                <button
                  key={w}
                  onClick={() => setSelectedWeek(w)}
                  style={{
                    padding: '8px 12px', borderRadius: 10, flexShrink: 0,
                    border: isActive ? '2px solid var(--brand-purple)' : '1px solid var(--border)',
                    background: isActive ? 'var(--primary-light)' : isPast ? 'var(--surface-2)' : 'var(--surface)',
                    color: isActive ? 'var(--brand-purple)' : 'var(--text-dark)',
                    fontWeight: 800, fontSize: 12, cursor: 'pointer',
                    minWidth: 44,
                  }}
                >
                  {w}
                </button>
              )
            })}
          </div>
        </div>

        {/* Mother's health monitor */}
        <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Ubuzima bwawe</h3>
        <div style={{ marginBottom: 16 }}>{renderHealthCards()}</div>

        {/* Appointments */}
        {renderAppointments()}
      </>
    )
  }

  // ─── Main render ───
  return (
    <div style={{ maxWidth: 760, margin: '0 auto', paddingBottom: 40 }}>
      <button onClick={goBack} style={backBtnStyle}>
        <Ico name="arrow-left" size={16} /> Subira
      </button>

      {/* Hero */}
      <div
        className="card"
        style={{
          background: 'var(--brand-gradient)', color: 'white', border: 'none',
          padding: 22, marginBottom: 16,
          position: 'relative', overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute', right: -40, top: -40,
            width: 160, height: 160, borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
          }}
        />
        <div style={{ position: 'relative' }}>
          <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0, opacity: 0.85 }}>
            Urugendo rw’Inda
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
            <span style={{ fontSize: 52, fontWeight: 800, lineHeight: 0.9, letterSpacing: '-0.05em' }}>
              {details?.weeks}
            </span>
            <span style={{ fontSize: 16, fontWeight: 800, opacity: 0.95 }}>
              ibyumweru
            </span>
          </div>
          <p style={{ fontSize: 13, margin: '8px 0 0 0', opacity: 0.9 }}>
            + {details?.days} iminsi · {TRIMESTER_LABEL[trimester]}
          </p>
        </div>
      </div>

      {/* Screen tabs */}
      <div className="chips" style={{ marginBottom: 16 }}>
        <button className={`chip ${screen === 'journey' ? 'on' : ''}`} onClick={() => setScreen('journey')}>
          <Ico name="dashboard" size={14} /> Urugendo
        </button>
        <button className={`chip ${screen === 'monitor' ? 'on' : ''}`} onClick={() => setScreen('monitor')}>
          <Ico name="stethoscope" size={14} /> Kubungabunga
        </button>
      </div>

      {screen === 'journey' && renderJourney()}
      {screen === 'monitor' && renderMonitor()}

      {/* Log modal */}
      {logModal && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)',
            zIndex: 300, display: 'flex', alignItems: 'flex-end',
            justifyContent: 'center', backdropFilter: 'blur(4px)',
          }}
          onClick={e => { if (e.target === e.currentTarget) setLogModal(null) }}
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
                {LOG_META[logModal].label}
              </h3>
              <button
                onClick={() => setLogModal(null)}
                style={{ background: 'var(--surface-2)', border: 0, borderRadius: 10, width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <Ico name="x" size={18} />
              </button>
            </div>

            <label>Itariki</label>
            <input
              type="date"
              value={logDate}
              max={new Date().toISOString().slice(0, 10)}
              onChange={e => setLogDate(e.target.value)}
            />

            {LOG_META[logModal].fields.map(f => (
              <div key={f.key}>
                <label>
                  {f.label}{f.unit ? ` (${f.unit})` : ''}
                </label>
                <input
                  type={f.type === 'number' ? 'number' : 'text'}
                  step="any"
                  value={logValues[f.key] || ''}
                  onChange={e => setLogValues({ ...logValues, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                />
              </div>
            ))}

            <label>Inyandiko (si itegeko)</label>
            <textarea
              value={logNotes}
              onChange={e => setLogNotes(e.target.value)}
              placeholder="Urugero: nabaye mu bitaro..."
              rows={2}
              style={{ resize: 'vertical', minHeight: 60 }}
            />

            <p className="mu" style={{ fontSize: 11, margin: '8px 0 14px', lineHeight: 1.5 }}>
              <Ico name="shield" size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Ibi bipimo nibyo wandika wowe — ntibisimbura umuganga.
            </p>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn" onClick={saveLog} disabled={savingLog} style={{ flex: 1 }}>
                {savingLog ? 'Turabika...' : <><Ico name="check-circle" size={16} /> Bika</>}
              </button>
              <button className="btn secondary" onClick={() => setLogModal(null)} style={{ width: 'auto', paddingInline: 18 }}>
                Reka
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Appointment modal */}
      {apptForm && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)',
            zIndex: 300, display: 'flex', alignItems: 'flex-end',
            justifyContent: 'center', backdropFilter: 'blur(4px)',
          }}
          onClick={e => { if (e.target === e.currentTarget) setApptForm(false) }}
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
              <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Ongeraho isura</h3>
              <button
                onClick={() => setApptForm(false)}
                style={{ background: 'var(--surface-2)', border: 0, borderRadius: 10, width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <Ico name="x" size={18} />
              </button>
            </div>

            <label>Itariki</label>
            <input type="date" value={aDate} onChange={e => setADate(e.target.value)} />

            <label>Isaha (si itegeko)</label>
            <input type="time" value={aTime} onChange={e => setATime(e.target.value)} />

            <label>Icyo kizakorwa</label>
            <input value={aTitle} onChange={e => setATitle(e.target.value)} placeholder="Isuzuma ry’inda" />

            <label>Aho biri</label>
            <input value={aLocation} onChange={e => setALocation(e.target.value)} placeholder="Ikigo nderabuzima..." />

            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="btn" onClick={saveAppointment} disabled={savingAppt} style={{ flex: 1 }}>
                {savingAppt ? 'Turabika...' : <><Ico name="check-circle" size={16} /> Bika</>}
              </button>
              <button className="btn secondary" onClick={() => setApptForm(false)} style={{ width: 'auto', paddingInline: 18 }}>
                Reka
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Helpers ───
const backBtnStyle: React.CSSProperties = {
  background: 'transparent', border: 0, color: 'var(--brand-purple)',
  fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6,
  marginBottom: 12, cursor: 'pointer', fontSize: 13, padding: 4,
}

function formatLogValue(type: string, value: any): string {
  if (!value) return '—'
  if (type === 'heart_rate') return value.bpm ? `${value.bpm}` : '—'
  if (type === 'bp') return value.systolic && value.diastolic ? `${value.systolic}/${value.diastolic}` : '—'
  if (type === 'weight') return value.kg ? `${value.kg} kg` : '—'
  if (type === 'glucose') return value.mgdl ? `${value.mgdl}` : '—'
  if (type === 'urine_test') {
    const parts = []
    if (value.protein) parts.push(`P: ${value.protein}`)
    if (value.glucose) parts.push(`G: ${value.glucose}`)
    return parts.join(' · ') || '—'
  }
  if (type === 'ultrasound') return value.note ? 'Yanditswe' : '—'
  return '—'
}