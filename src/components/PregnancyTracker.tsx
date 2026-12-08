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

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    try {
      const userId = await requireUserId()
      if (!userId) { setLoading(false); return }

      const { data, error } = await supabase.from('pregnancy_profiles').select('*').eq('user_id', userId).single()
      if (error && error.code !== 'PGRST116') throw error

      if (data) {
        setProfile(data)
        const details = calculatePregnancyDetails(data)
        const { data: weekContent } = await supabase.from('pregnancy_content').select('*').eq('gestational_week', details.weeks).single()
        setContent(weekContent)
      }
    } catch (err: any) {
      setDbError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setDbError('')
    try {
      const userId = await requireUserId()
      if (!userId) throw new Error('Ugomba kwinjira mbere.')

      const payload = {
        user_id: userId, dating_method: method,
        last_menstrual_period: method === 'lmp' ? lmp : null,
        estimated_due_date: method === 'edd' ? edd : null,
        confirmed_weeks: method === 'confirmed' ? parseInt(cWeeks) : null,
        confirmed_days: method === 'confirmed' ? parseInt(cDays) : null,
        confirmation_date: method === 'confirmed' ? cDate : null,
        healthcare_facility: facility, is_first_pregnancy: firstPreg, is_high_risk: highRisk,
        updated_at: new Date().toISOString()
      }

      const { error } = await supabase.from('pregnancy_profiles').upsert(payload, { onConflict: 'user_id' })
      if (error) throw error
      setIsEditing(false); loadData()
    } catch (err: any) {
      setDbError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Turashakisha...</div>
  if (dbError) return <div className="card" style={{ background: 'var(--danger-bg)' }}><p style={{ color: 'var(--danger-text)' }}>{dbError}</p><button onClick={goBack} className="btn">Subira</button></div>

  if (!profile || isEditing) {
    return (
      <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
        <div className="row" style={{ marginBottom: 16 }}>
          <button onClick={goBack} style={{ background: 'transparent', border: 0, color: 'var(--primary)', fontWeight: 'bold', fontSize: 14 }}>← Subira</button>
          <h2 style={{ margin: 0, fontSize: 18 }}>Andika amakuru y'inda yawe</h2>
        </div>
        
        <form onSubmit={handleSave}>
          <label style={{ fontWeight: 'bold', fontSize: 13 }}>Uburyo bwo kubara inda</label>
          <select value={method} onChange={e => setMethod(e.target.value as any)} style={{ marginBottom: 12, fontSize: 14 }}>
            <option value="lmp">Umunsi wa mbere w'imihango ya nyuma</option>
            <option value="edd">Itariki yategetswe yo kubyara</option>
            <option value="confirmed">Ibyumweru byemejwe na muganga</option>
          </select>

          {method === 'lmp' && <><label style={{ fontSize: 13 }}>Umunsi wa mbere w'imihango</label><input type="date" required value={lmp} onChange={e => setLmp(e.target.value)} /></>}
          {method === 'edd' && <><label style={{ fontSize: 13 }}>Itariki yategetswe yo kubyara</label><input type="date" required value={edd} onChange={e => setEdd(e.target.value)} /></>}
          
          {method === 'confirmed' && (
            <>
              <label style={{ fontSize: 13 }}>Ibyumweru byemejwe</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="number" placeholder="Ibyumweru" required value={cWeeks} onChange={e => setCWeeks(e.target.value)} />
                <input type="number" placeholder="Iminsi" value={cDays} onChange={e => setCDays(e.target.value)} />
              </div>
              <label style={{ fontSize: 13 }}>Itariki byemejweho</label>
              <input type="date" required value={cDate} onChange={e => setCDate(e.target.value)} />
            </>
          )}

          <label style={{ fontSize: 13 }}>Ikigo nderabuzima (si itegeko)</label>
          <input type="text" placeholder="CHUK, Muhima..." value={facility} onChange={e => setFacility(e.target.value)} />

          <div style={{ display: 'flex', gap: 12, margin: '12px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <input type="checkbox" checked={firstPreg} onChange={e => setFirstPreg(e.target.checked)} style={{ width: 16, height: 16, margin: 0 }} /> Ni inda ya mbere?
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <input type="checkbox" checked={highRisk} onChange={e => setHighRisk(e.target.checked)} style={{ width: 16, height: 16, margin: 0 }} /> Inda ifite ibyago?
            </label>
          </div>

          <button className="btn" disabled={saving} style={{ marginTop: 12, padding: 12, fontSize: 14 }}>
            {saving ? 'Turabika...' : 'Bika Amakuru'}
          </button>
        </form>
      </div>
    )
  }

  const details = calculatePregnancyDetails(profile)

  return (
    <div style={{ paddingBottom: 40 }}>
      <div className="row" style={{ marginBottom: 16 }}>
        <button onClick={goBack} style={{ background: 'transparent', border: 0, color: 'var(--primary)', fontWeight: 'bold', fontSize: 14 }}>← Subira</button>
        <button onClick={() => setIsEditing(true)} style={{ background: 'var(--surface2)', border: 0, padding: '6px 12px', borderRadius: 8, fontSize: 12 }}>Hindura</button>
      </div>

      <div className="card" style={{ background: 'var(--primary)', color: 'white', borderRadius: 24, padding: 20, textAlign: 'center' }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>Urugendo rw'Inda</h2>
        <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>
          Ibyumweru {details.weeks} <span style={{ fontSize: 16, fontWeight: 'normal' }}>n'iminsi {details.days}</span>
        </div>
        <p style={{ fontSize: 14, opacity: 0.9, marginBottom: 16 }}>Urimo mu gihembwe cya {details.trimester}</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, background: 'rgba(255,255,255,0.15)', padding: 12, borderRadius: 16 }}>
          <div>
            <span style={{ display: 'block', fontSize: 11, opacity: 0.8 }}>Itariki yo kubyara</span>
            <b style={{ fontSize: 14 }}>{details.edd || 'Ntizwi'}</b>
          </div>
          <div>
            <span style={{ display: 'block', fontSize: 11, opacity: 0.8 }}>Iminsi isigaye</span>
            <b style={{ fontSize: 14 }}>{details.daysRemaining} minsi</b>
          </div>
        </div>
      </div>

      {content ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 4px 0', fontSize: 18 }}>Inyigisho z'icyi cyumweru</h3>
          
          <div className="card" style={{ borderLeft: '4px solid var(--primary)', padding: 16 }}>
            <h3 style={{ fontSize: 15, marginBottom: 8, color: 'var(--primary)' }}>🧠 Ibyo ugomba kumenya</h3>
            <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{content.what_to_know}</p>
          </div>
          
          <div className="card" style={{ borderLeft: '4px solid #10b981', padding: 16 }}>
            <h3 style={{ fontSize: 15, marginBottom: 8, color: '#10b981' }}>✅ Ibyo ugomba gukora</h3>
            <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{content.what_to_do}</p>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #f59e0b', padding: 16 }}>
            <h3 style={{ fontSize: 15, marginBottom: 8, color: '#f59e0b' }}>🚫 Ibyo ugomba kwirinda</h3>
            <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{content.what_to_avoid}</p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 24, marginBottom: 24 }}>
          <p className="mu">Nta nyigisho zihari kuri iki cyumweru.</p>
        </div>
      )}

      {/* DANGER SIGNS - Dark Mode Ready */}
      <div 
        className="card" 
        style={{ 
          background: 'var(--danger-bg)', 
          border: `2px solid var(--danger-border)`, 
          borderRadius: 20, 
          padding: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ background: 'var(--danger-border)', color: 'white', padding: 8, borderRadius: '50%', display: 'flex' }}>
             <Ico name="alert" size={20} />
          </div>
          <div>
            <h3 style={{ color: 'var(--danger-text)', margin: 0, fontSize: 18, fontWeight: 800 }}>Menya ibimenyetso by'akaga</h3>
            <p style={{ color: 'var(--danger-text)', margin: 0, fontSize: 12, opacity: 0.8 }}>Niba ufite kimwe muri ibi, jya kwa muganga ako kanya.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 20 }}>
          {[
            { icon: 'blood', text: "Kuva amaraso" },
            { icon: 'water', text: "Amazi ava mu gitsina" },
            { icon: 'head', text: "Umutwe uremereye" },
            { icon: 'eye', text: "Kutabona neza" },
            { icon: 'baby', text: "Umwana ntiyeganyega" },
            { icon: 'fever', text: "Umuriro" }
          ].map((sign, index) => (
            <div 
              key={index} 
              style={{ 
                background: 'var(--surface)', 
                padding: '10px 12px', 
                borderRadius: 12, 
                display: 'flex', 
                alignItems: 'center', 
                gap: 8,
                border: `1px solid var(--danger-border)`
              }}
            >
              <Ico name={sign.icon} size={18} color="var(--danger-text)" />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--danger-text)' }}>{sign.text}</span>
            </div>
          ))}
        </div>

        <a 
          href="tel:912" 
          style={{ 
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, 
            background: 'var(--danger-border)', color: 'white', padding: '14px', 
            borderRadius: 16, textDecoration: 'none', fontWeight: 'bold', fontSize: 14
          }}
        >
          <Ico name="sos" size={20} /> Hamagara 912 / 114
        </a>
      </div>

    </div>
  )
}