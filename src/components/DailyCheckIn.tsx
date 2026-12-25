import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { todayIso } from '../lib/menstrual'
import { Ico } from './Icons'

const SYMPTOMS = [
  { key: 'cramps', label: 'Kubabara', icon: 'fever' },
  { key: 'headache', label: 'Umutwe', icon: 'head' },
  { key: 'back_pain', label: 'Umugongo', icon: 'activity' },
  { key: 'breast_tenderness', label: 'Uburibwe bwo mumabere', icon: 'heart' },
  { key: 'fatigue', label: 'Umunaniro', icon: 'moon' },
  { key: 'nausea', label: 'Isereri', icon: 'alert-circle' },
  { key: 'acne', label: 'Gufurutwa', icon: 'sparkles' },
  { key: 'bloating', label: 'Kubyimba', icon: 'droplet' },
]

const MOODS = [
  { key: 'happy', label: 'Ndshimye', icon: 'sun', color: '#F59E0B' },
  { key: 'sad', label: 'Ndababaye', icon: 'moon', color: '#3B82F6' },
  { key: 'anxious', label: 'Impungenge', icon: 'alert-triangle', color: '#EC4899' },
  { key: 'irritable', label: 'Ndarakaye', icon: 'flame', color: '#EF4444' },
  { key: 'calm', label: 'Ndatuje', icon: 'leaf', color: '#10B981' },
  { key: 'stressed', label: 'Nahangayitse', icon: 'activity', color: '#8B5CF6' },
]

const DISCHARGE = [
  { key: 'none', label: 'Nta yo' },
  { key: 'clear', label: 'Yera, isukuye' },
  { key: 'white', label: 'Yera nka crème' },
  { key: 'yellow', label: 'Umuhondo' },
  { key: 'brown', label: 'Ubwoko bw’amaraso' },
  { key: 'watery', label: 'Amazi' },
]

export default function DailyCheckIn({
  onClose,
  onSaved,
  initialDate,
}: {
  onClose: () => void
  onSaved?: () => void
  initialDate?: string
}) {
  const [date, setDate] = useState(initialDate || todayIso())
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [mood, setMood] = useState<string>('')
  const [energy, setEnergy] = useState<number>(3)
  const [discharge, setDischarge] = useState<string>('')
  const [sleep, setSleep] = useState<number>(3)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      setLoading(true)
      const uid = await requireUserId()
      if (!uid || !alive) { setLoading(false); return }
      const { data } = await supabase
        .from('daily_health_logs')
        .select('*')
        .eq('user_id', uid)
        .eq('log_date', date)
        .maybeSingle()

      if (!alive) return
      if (data) {
        setSymptoms(data.symptoms || [])
        setMood(data.mood || '')
        setEnergy(data.energy_level || 3)
        setDischarge(data.discharge_observation || '')
        setSleep(data.sleep_quality || 3)
        setNotes(data.notes || '')
      } else {
        setSymptoms([])
        setMood('')
        setEnergy(3)
        setDischarge('')
        setSleep(3)
        setNotes('')
      }
      setLoading(false)
    })()
    return () => { alive = false }
  }, [date])

  const toggleSymptom = (key: string) => {
    setSymptoms(prev =>
      prev.includes(key) ? prev.filter(s => s !== key) : [...prev, key]
    )
  }

  const save = async () => {
    setSaving(true)
    setErr('')
    const uid = await requireUserId()
    if (!uid) {
      setErr('Injira mbere.')
      setSaving(false)
      return
    }

    const { error } = await supabase.from('daily_health_logs').upsert(
      {
        user_id: uid,
        log_date: date,
        symptoms,
        mood: mood || null,
        energy_level: energy,
        discharge_observation: discharge || null,
        sleep_quality: sleep,
        notes: notes.trim() || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,log_date' }
    )

    setSaving(false)
    if (error) {
      setErr(error.message)
      return
    }
    onSaved?.()
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.6)',
        zIndex: 300,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '92vh',
          overflowY: 'auto',
          background: 'var(--surface)',
          borderRadius: '24px 24px 0 0',
          padding: '20px 20px 28px',
          boxShadow: '0 -12px 48px rgba(0,0,0,0.25)',
        }}
      >
        {/* Drag handle */}
        <div
          style={{
            width: 44,
            height: 4,
            borderRadius: 2,
            background: 'var(--border-strong)',
            margin: '0 auto 16px',
          }}
        />

        {/* Header */}
        <div className="row" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: 'var(--brand-gradient)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Ico name="heart" size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Check-in y’uyu munsi</h3>
              <p className="mu" style={{ fontSize: 12, margin: 0 }}>Andika uko wumva umeze</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'var(--surface-2)',
              border: 0,
              borderRadius: 10,
              width: 36,
              height: 36,
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: 'var(--text-dark)',
            }}
          >
            <Ico name="x" size={18} />
          </button>
        </div>

        {/* Date */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
            Itariki
          </label>
          <input
            type="date"
            value={date}
            max={todayIso()}
            onChange={e => setDate(e.target.value)}
            style={{ margin: 0 }}
          />
        </div>

        {loading ? (
          <p className="mu" style={{ textAlign: 'center', padding: 24 }}>Turabaza...</p>
        ) : (
          <>
            {/* Symptoms grid */}
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
              Ibimenyetso by’umubiri
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 8,
                marginBottom: 20,
              }}
            >
              {SYMPTOMS.map(s => {
                const on = symptoms.includes(s.key)
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => toggleSymptom(s.key)}
                    style={{
                      padding: '10px 4px',
                      borderRadius: 14,
                      border: on
                        ? '1.5px solid var(--brand-purple)'
                        : '1px solid var(--border)',
                      background: on ? 'var(--primary-light)' : 'var(--surface-2)',
                      color: on ? 'var(--brand-purple)' : 'var(--text-dark)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 5,
                      transition: 'all 0.15s',
                    }}
                  >
                    <Ico name={s.icon} size={16} />
                    <span style={{ fontSize: 10, fontWeight: 700 }}>{s.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Mood grid */}
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
              Uko wumva umeze
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
                marginBottom: 20,
              }}
            >
              {MOODS.map(m => {
                const on = mood === m.key
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMood(on ? '' : m.key)}
                    style={{
                      padding: '10px 6px',
                      borderRadius: 12,
                      border: on ? `1.5px solid ${m.color}` : '1px solid var(--border)',
                      background: on ? `${m.color}18` : 'var(--surface-2)',
                      color: on ? m.color : 'var(--text-dark)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontSize: 11.5,
                      fontWeight: 700,
                      transition: 'all 0.15s',
                    }}
                  >
                    <Ico name={m.icon} size={15} />
                    {m.label}
                  </button>
                )
              })}
            </div>

            {/* Energy + Sleep side by side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  Imbaraga
                </label>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setEnergy(n)}
                      style={{
                        flex: 1,
                        height: 34,
                        borderRadius: 8,
                        border: 0,
                        background:
                          n <= energy
                            ? 'var(--brand-gradient)'
                            : 'var(--surface-2)',
                        color: n <= energy ? '#fff' : 'var(--text-muted)',
                        fontWeight: 800,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  Iburinganiye
                </label>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSleep(n)}
                      style={{
                        flex: 1,
                        height: 34,
                        borderRadius: 8,
                        border: 0,
                        background:
                          n <= sleep
                            ? 'var(--brand-gradient)'
                            : 'var(--surface-2)',
                        color: n <= sleep ? '#fff' : 'var(--text-muted)',
                        fontWeight: 800,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Discharge */}
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
              Ibyo usohora
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
              {DISCHARGE.map(d => {
                const on = discharge === d.key
                return (
                  <button
                    key={d.key}
                    type="button"
                    className={`chip ${on ? 'on' : ''}`}
                    onClick={() => setDischarge(on ? '' : d.key)}
                    style={{ fontSize: 12, padding: '6px 12px' }}
                  >
                    {d.label}
                  </button>
                )
              })}
            </div>

            {/* Notes */}
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              Inyandiko (si itegeko)
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Andika icyo wifuza kwibuka..."
              rows={2}
              style={{ resize: 'vertical', minHeight: 64, marginBottom: 14 }}
            />

            {err && (
              <div className="hauth-banner error" style={{ marginBottom: 12 }}>
                <Ico name="alert-circle" size={16} />
                <span>{err}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn" onClick={save} disabled={saving} style={{ flex: 1 }}>
                <Ico name="check-circle" size={16} />
                {saving ? 'Turabika...' : 'Bika'}
              </button>
              <button
                className="btn secondary"
                onClick={onClose}
                style={{ width: 'auto', paddingInline: 18 }}
              >
                Reka
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}