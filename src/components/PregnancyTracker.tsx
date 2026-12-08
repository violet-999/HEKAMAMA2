import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { calculatePregnancyDetails, PregnancyProfile } from '../lib/pregnancy'
import { Ico } from './Icons'

export default function PregnancyTracker({ goBack }: { goBack: () => void }) {
  const [profile, setProfile] = useState<PregnancyProfile | null>(null)
  const [content, setContent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [dbError, setDbError] = useState('')

  // Form State
  const [method, setMethod] = useState<'lmp'|'edd'|'confirmed'>('lmp')
  const [lmp, setLmp] = useState('')
  const [edd, setEdd] = useState('')
  const [cWeeks, setCWeeks] = useState('')
  const [cDays, setCDays] = useState('')
  const [cDate, setCDate] = useState('')
  const [facility, setFacility] = useState('')
  const [firstPreg, setFirstPreg] = useState(false)
  const [highRisk, setHighRisk] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const userId = await requireUserId()
      if (!userId) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase.from('pregnancy_profiles').select('*').eq('user_id', userId).single()
      
      if (error && error.code !== 'PGRST116') {
        throw error
      }

      if (data) {
        setProfile(data)
        const details = calculatePregnancyDetails(data)
        const { data: weekContent } = await supabase.from('pregnancy_content').select('*').eq('gestational_week', details.weeks).single()
        setContent(weekContent)
      }
    } catch (err: any) {
      console.error(err)
      setDbError(err.message || 'Habaye ikibazo mu kubona amakuru y\'inda. Reba niba table "pregnancy_profiles" ibaho.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setDbError('')

    try {
      const userId = await requireUserId()
      if (!userId) throw new Error('Ugomba kwinjira mbere.')

      const payload = {
        user_id: userId,
        dating_method: method,
        last_menstrual_period: method === 'lmp' ? lmp : null,
        estimated_due_date: method === 'edd' ? edd : null,
        confirmed_weeks: method === 'confirmed' ? parseInt(cWeeks) : null,
        confirmed_days: method === 'confirmed' ? parseInt(cDays) : null,
        confirmation_date: method === 'confirmed' ? cDate : null,
        healthcare_facility: facility,
        is_first_pregnancy: firstPreg,
        is_high_risk: highRisk,
        updated_at: new Date().toISOString()
      }

      const { error } = await supabase.from('pregnancy_profiles').upsert(payload, { onConflict: 'user_id' })
      if (error) throw error

      setIsEditing(false)
      loadData()
    } catch (err: any) {
      setDbError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Turashakisha...</div>

  if (dbError) {
    return (
      <div className="card" style={{ padding: 32, textAlign: 'center', background: '#fee2e2' }}>
        <h3 style={{ color: '#991b1b' }}>Habaye ikibazo</h3>
        <p style={{ color: '#7f1d1d', fontSize: 14 }}>{dbError}</p>
        <button onClick={goBack} className="btn" style={{ marginTop: 16 }}>Subira Ahabanza</button>
      </div>
    )
  }

  // REGISTRATION FORM
  if (!profile || isEditing) {
    return (
      <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
        <div className="row" style={{ marginBottom: 16 }}>
          <button onClick={goBack} style={{ background: 'transparent', border: 0, color: 'var(--accent)', fontWeight: 'bold' }}>← Subira</button>
          <h2 style={{ margin: 0 }}>Andika amakuru y'inda yawe</h2>
        </div>
        <p className="mu" style={{ fontSize: 13, marginBottom: 16 }}>Aya makuru azadufasha kuguha inyigisho zihuye n'igihe urimo mu nda.</p>
        
        <form onSubmit={handleSave}>
          <label style={{ fontWeight: 'bold', fontSize: 14 }}>Uburyo bwo kubara inda</label>
          <select value={method} onChange={e => setMethod(e.target.value as any)} style={{ marginBottom: 16 }}>
            <option value="lmp">Umunsi wa mbere w'imihango ya nyuma</option>
            <option value="edd">Itariki yategetswe yo kubyara (ku muganga)</option>
            <option value="confirmed">Ibyumweru byemejwe na muganga/Ultrasound</option>
          </select>

          {method === 'lmp' && (
            <>
              <label>Umunsi wa mbere w'imihango</label>
              <input type="date" required value={lmp} onChange={e => setLmp(e.target.value)} />
            </>
          )}

          {method === 'edd' && (
            <>
              <label>Itariki yategetswe yo kubyara</label>
              <input type="date" required value={edd} onChange={e => setEdd(e.target.value)} />
            </>
          )}

          {method === 'confirmed' && (
            <>
              <label>Ibyumweru byemejwe</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="number" placeholder="Ibyumweru" required value={cWeeks} onChange={e => setCWeeks(e.target.value)} />
                <input type="number" placeholder="Iminsi" value={cDays} onChange={e => setCDays(e.target.value)} />
              </div>
              <label>Itariki byemejweho</label>
              <input type="date" required value={cDate} onChange={e => setCDate(e.target.value)} />
            </>
          )}

          <label>Ikigo nderabuzima ukurikira (si itegeko)</label>
          <input type="text" placeholder="Urugero: CHUK, Muhima..." value={facility} onChange={e => setFacility(e.target.value)} />

          <div style={{ display: 'flex', gap: 12, margin: '16px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <input type="checkbox" checked={firstPreg} onChange={e => setFirstPreg(e.target.checked)} style={{ width: 20, height: 20, margin: 0 }} /> Ni inda ya mbere?
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <input type="checkbox" checked={highRisk} onChange={e => setHighRisk(e.target.checked)} style={{ width: 20, height: 20, margin: 0 }} /> Inda ifite ibyago?
            </label>
          </div>

          <button className="btn" disabled={saving} style={{ marginTop: 16 }}>
            {saving ? 'Turabika...' : 'Bika Amakuru'}
          </button>
        </form>
      </div>
    )
  }

  // DASHBOARD VIEW
  const details = calculatePregnancyDetails(profile)

  return (
    <div style={{ paddingBottom: 40 }}>
      <div className="row" style={{ marginBottom: 16 }}>
        <button onClick={goBack} style={{ background: 'transparent', border: 0, color: 'var(--accent)', fontWeight: 'bold' }}>← Subira Ahabanza</button>
        <button onClick={() => setIsEditing(true)} style={{ background: 'var(--surface2)', border: 0, padding: '6px 12px', borderRadius: 8, fontSize: 12 }}>Hindura amakuru</button>
      </div>

      {/* HERO DASHBOARD */}
      <div className="card" style={{ background: 'var(--accent)', color: 'white', borderRadius: 24, padding: 24, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <h2 style={{ fontSize: 22, marginBottom: 8 }}>Urugendo rw'Inda</h2>
        <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 4 }}>
          Ibyumweru {details.weeks} <span style={{ fontSize: 20, fontWeight: 'normal' }}>n'iminsi {details.days}</span>
        </div>
        <p style={{ fontSize: 16, opacity: 0.9, marginBottom: 16 }}>Urimo mu gihembwe cya {details.trimester}</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, background: 'rgba(255,255,255,0.15)', padding: 12, borderRadius: 16 }}>
          <div>
            <span style={{ display: 'block', fontSize: 12, opacity: 0.8 }}>Itariki yo kubyara</span>
            <b>{details.edd || 'Ntizwi'}</b>
          </div>
          <div>
            <span style={{ display: 'block', fontSize: 12, opacity: 0.8 }}>Iminsi isigaye</span>
            <b>{details.daysRemaining} minsi</b>
          </div>
        </div>
      </div>

      {/* 👇 WEEKLY EDUCATION IS NOW FIRST 👇 */}
      {content ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 4px 0', fontSize: 20, color: 'var(--text-dark)' }}>Inyigisho z'icyi cyumweru</h3>
          
          <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
            <h3 style={{ fontSize: 16, marginBottom: 8, color: 'var(--primary)' }}>🧠 Ibyo ugomba kumenya</h3>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>{content.what_to_know}</p>
          </div>
          
          <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
            <h3 style={{ fontSize: 16, marginBottom: 8, color: '#10b981' }}>✅ Ibyo ugomba gukora</h3>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>{content.what_to_do}</p>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
            <h3 style={{ fontSize: 16, marginBottom: 8, color: '#f59e0b' }}>🚫 Ibyo ugomba kwirinda</h3>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>{content.what_to_avoid}</p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 24, marginBottom: 24 }}>
          <p className="mu">Nta nyigisho zihari kuri iki cyumweru.</p>
        </div>
      )}

      {/* 👇 EMERGENCY WARNING IS NOW AFTER 👇 */}
      <div 
        className="card" 
        style={{ 
          background: 'linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%)', 
          border: '2px solid #f56565', 
          borderRadius: 20, 
          padding: 20,
          boxShadow: '0 8px 24px rgba(245, 101, 101, 0.15)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ background: '#f56565', color: 'white', padding: 10, borderRadius: '50%', display: 'flex' }}>
            <span style={{ fontSize: 24 }}>⚠️</span>
          </div>
          <div>
            <h3 style={{ color: '#9b2c2c', margin: 0, fontSize: 20, fontWeight: 800 }}>Menya ibimenyetso by'akaga</h3>
            <p style={{ color: '#c53030', margin: 0, fontSize: 13, fontWeight: 500 }}>Niba ufite kimwe muri ibi, ntutegereze. Jya ku kigo nderabuzima ako kanya.</p>
          </div>
        </div>

        {/* Grid of Danger Signs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
          {[
            { icon: '🩸', text: "Kuva amaraso mu gitsina" },
            { icon: '💧', text: "Amazi ava mu gitsina" },
            { icon: '🤕', text: "Kubabara umutwe bikabije" },
            { icon: '👁️', text: "Kutabona neza (ibikezikezi)" },
            { icon: '🤰', text: "Kubyimba mu maso n'intoki" },
            { icon: '👶', text: "Kugabanuka kw'imigendere y'umwana" },
            { icon: '🤢', text: "Kuruka bikabije" },
            { icon: '🌡️', text: "Umuriro cyangwa imbeho" },
            { icon: '⚡', text: "Igicuri (Kugagara)" }
          ].map((sign, index) => (
            <div 
              key={index} 
              style={{ 
                background: 'white', 
                padding: '12px', 
                borderRadius: 12, 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: 8,
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                border: '1px solid #feb2b2'
              }}
            >
              <span style={{ fontSize: 18, lineHeight: 1 }}>{sign.icon}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#742a2a', lineHeight: 1.3 }}>{sign.text}</span>
            </div>
          ))}
        </div>

        {/* Emergency Call Action */}
        <a 
          href="tel:912" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: 8, 
            background: '#e53e3e', 
            color: 'white', 
            padding: '16px', 
            borderRadius: 16, 
            textDecoration: 'none', 
            fontWeight: 'bold', 
            fontSize: 16,
            boxShadow: '0 4px 12px rgba(229, 62, 62, 0.3)',
            transition: 'transform 0.2s'
          }}
          onClick={(e) => e.currentTarget.style.transform = 'scale(0.97)'}
        >
          <Ico name="sos" size={20} /> Hamagara SAMU 912 cyangwa 114
        </a>
      </div>

    </div>
  )
}