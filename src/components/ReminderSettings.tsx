import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

export default function ReminderSettings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const [periodReminders, setPeriodReminders] = useState(true)
  const [checkinReminders, setCheckinReminders] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setSupported(false)
      setLoading(false)
      return
    }
    setPermission(Notification.permission)

    ;(async () => {
      const uid = await requireUserId()
      if (!uid) { setLoading(false); return }
      const { data } = await supabase
        .from('cycle_settings')
        .select('period_reminders, checkin_reminders')
        .eq('user_id', uid)
        .maybeSingle()
      if (data) {
        setPeriodReminders(data.period_reminders ?? true)
        setCheckinReminders(data.checkin_reminders ?? false)
      }
      setLoading(false)
    })()
  }, [])

  const requestPermission = async () => {
    if (!supported) return
    try {
      const p = await Notification.requestPermission()
      setPermission(p)
      if (p === 'granted') {
        setMsg('Wemeye kumenyeshwa.')
        setTimeout(() => setMsg(''), 3000)
      } else if (p === 'denied') {
        setErr('Wanze kumenyeshwa. Ushobora kubyemeza muri Settings za browser yawe.')
      }
    } catch {
      setErr('Habaye ikibazo.')
    }
  }

  const save = async () => {
    setSaving(true)
    setMsg('')
    setErr('')
    const uid = await requireUserId()
    if (!uid) { setErr('Injira mbere.'); setSaving(false); return }

    const { error } = await supabase.from('cycle_settings').upsert(
      {
        user_id: uid,
        period_reminders: periodReminders,
        checkin_reminders: checkinReminders,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )

    setSaving(false)
    if (error) setErr(error.message)
    else {
      setMsg('Igenamiterere ryabitswe!')
      setTimeout(() => setMsg(''), 3000)
    }
  }

  const sendTest = () => {
    if (permission !== 'granted') return
    try {
      new Notification('HekaMama', {
        body: 'Ubu ni ubutumwa bw’igerageza.',
      })
    } catch { /* ignore */ }
  }

  if (loading) return <p className="mu" style={{ padding: 20 }}>Turashakisha...</p>

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 14,
            background: 'var(--brand-gradient)',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Ico name="bell" size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Ibintu byo kwibukirwa</h3>
          <p className="mu" style={{ fontSize: 12, margin: 0 }}>Hitamo uko wifuza kwibukirwa</p>
        </div>
      </div>

      {msg && (
        <div className="hauth-banner success" style={{ marginBottom: 12 }}>
          <Ico name="check-circle" size={16} />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="hauth-banner error" style={{ marginBottom: 12 }}>
          <Ico name="alert-circle" size={16} />
          <span>{err}</span>
        </div>
      )}

      {supported && permission !== 'granted' && (
        <div
          style={{
            padding: 14,
            borderRadius: 14,
            marginBottom: 16,
            background: 'var(--primary-light)',
            border: '1px solid var(--border)',
          }}
        >
          <p className="mu" style={{ fontSize: 13, marginBottom: 10, lineHeight: 1.5 }}>
            Ugomba kwemera ko browser ikumenyesha ibutsa. Amakuru yawe yihariye ntazigaragara mu butumwa.
          </p>
          <button className="btn sm" onClick={requestPermission} style={{ width: 'auto' }}>
            <Ico name="bell" size={14} /> Emeza kumenyeshwa
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', margin: 0 }}>
          <input
            type="checkbox"
            checked={periodReminders}
            onChange={e => setPeriodReminders(e.target.checked)}
            style={{ width: 18, height: 18, margin: 0 }}
          />
          <span style={{ fontSize: 14, fontWeight: 600 }}>Kubukiriza imihango itegerejwe</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', margin: 0 }}>
          <input
            type="checkbox"
            checked={checkinReminders}
            onChange={e => setCheckinReminders(e.target.checked)}
            style={{ width: 18, height: 18, margin: 0 }}
          />
          <span style={{ fontSize: 14, fontWeight: 600 }}>Kubukiriza daily check-in</span>
        </label>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn" onClick={save} disabled={saving} style={{ flex: 1 }}>
          <Ico name="check-circle" size={16} /> {saving ? 'Turabika...' : 'Bika'}
        </button>
        {permission === 'granted' && (
          <button className="btn secondary" onClick={sendTest} style={{ width: 'auto' }}>
            <Ico name="bell" size={16} /> Gerageza
          </button>
        )}
      </div>
    </div>
  )
}