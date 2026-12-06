import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Cycle, fdRw } from '../lib/cycle'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

export default function CycleTracker() {
  const [rows, setRows] = useState<Cycle[]>([])
  const [s, setS] = useState('')
  const [e, setE] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(true)
  
  // To show the education content
  const [showEducation, setShowEducation] = useState(false)

  const load = async () => {
    const { data, error } = await supabase.from('cycle_logs').select('id,start_date,end_date').order('start_date', { ascending: false })
    if (error) setErr(error.message)
    else setRows((data as Cycle[]) ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function add(ev: React.FormEvent) {
    ev.preventDefault()
    setErr('')
    if (e && e < s) { setErr('Umunsi wa nyuma ntushobora kuba mbere y’uwa mbere.'); return }
    const userId = await requireUserId()
    if (!userId) { setErr('Injira mbere yo kubika.'); return }

    const { error } = await supabase.from('cycle_logs').insert({ user_id: userId, start_date: s, end_date: e || null })
    if (error) setErr(error.message)
    else { setS(''); setE(''); await load() }
  }

  async function del(id: string) {
    if (!confirm('Urifuza gusiba aya makuru?')) return
    const { error } = await supabase.from('cycle_logs').delete().eq('id', id)
    if (error) setErr(error.message)
    else await load()
  }

  // --- CALCULATE CURRENT PHASE ---
  // We use a standard 28-day cycle for visualization, but note that it varies.
  const latestCycle = rows.length > 0 ? rows[0] : null
  let currentDay = 1
  let cycleLength = 28

  if (latestCycle) {
    const start = new Date(latestCycle.start_date)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 3600 * 24))
    
    // If the cycle passed 35 days without a new log, reset visual to day 1 (overdue)
    if (diffDays >= 0 && diffDays < 35) {
      currentDay = diffDays + 1
    }
  }

  // Determine the phase based on the current day
  const getPhaseData = (day: number) => {
    if (day >= 1 && day <= 5) {
      return { 
        name: 'Imihango (Menstruation)', 
        color: '#ef4444', 
        bg: '#fee2e2',
        desc: 'Umubiri wawe urimo kwisukura. Ni ibisanzwe. Ruhuka, nywa amazi menshi, kandi urye ibiryo birimo ubutare nk\'imboga n\'inyama.' 
      }
    }
    if (day >= 6 && day <= 13) {
      return { 
        name: 'Gukura (Follicular Phase)', 
        color: '#10b981', 
        bg: '#dcfce7',
        desc: 'Imbaraga zawe ziriyongera. Ni igihe cyiza cyo gukora imyitozo, kwiga, n\'ibikorwa biremesha umubiri wawe.' 
      }
    }
    if (day >= 14 && day <= 16) {
      return { 
        name: 'Gusama (Ovulation)', 
        color: '#f59e0b', 
        bg: '#fef3c7',
        desc: 'Ni igihe wakwishimira kwihweza. Ushobora kumva ububabare buciriritse mu nda cyangwa ugahindura uko wiyumva. Ni igihe cyo gusama.' 
      }
    }
    return { 
      name: 'Kwitegura (Luteal Phase)', 
      color: '#3b82f6', 
      bg: '#dbeafe',
      desc: 'Umubiri wawe witegura imihango itaha. Ushobora kumva unaniwe, urakaye, cyangwa ugira ububabare mu mabere. Ibi ni ibisanzwe. Isubize umubiri wawe n\'ubwuzu.' 
    }
  }

  const phase = getPhaseData(currentDay)

  // Circle Math for the Visual Graph
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (Math.min(currentDay, 28) / 28) * circumference

  return (
    <>
      {/* 1. EMPOWERMENT HEADER */}
      <div className="card" style={{ background: 'var(--surface)', textAlign: 'center', padding: '24px 16px' }}>
        <h2 style={{ color: 'var(--accent)', marginBottom: 8 }}>My Cycle, My Health</h2>
        <p style={{ fontSize: 14, lineHeight: 1.6, fontStyle: 'italic', color: 'var(--muted)' }}>
          "Uruzinduko rwawe si itariki gusa kuri kalendari. Ni igice cy'umubiri wawe. Buri kwezi ni amahirwe yo kwimenya neza. Kurikirana imihango yawe, wige uko umubiri wawe ukora."
        </p>
      </div>

      {/* 2. VISUAL CIRCULAR TRACKER (Recreating the image concept) */}
      {latestCycle ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 16px' }}>
          <h3 style={{ marginBottom: 24, color: phase.color }}>{phase.name}</h3>
          
          <div style={{ position: 'relative', width: 200, height: 200, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {/* Background Circle */}
            <svg width="200" height="200" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
              <circle cx="100" cy="100" r={radius} stroke="var(--surface2)" strokeWidth="16" fill="none" />
              {/* Colored Progress Circle */}
              <circle 
                cx="100" cy="100" r={radius} 
                stroke={phase.color} strokeWidth="16" fill="none" 
                strokeDasharray={circumference} 
                strokeDashoffset={strokeDashoffset} 
                strokeLinecap="round" 
                style={{ transition: 'stroke-dashoffset 1s ease' }} 
              />
            </svg>
            
            {/* Inner Text */}
            <div style={{ textAlign: 'center', zIndex: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 'bold', color: 'var(--muted)' }}>Umunsi</span>
              <div style={{ fontSize: 44, fontWeight: 800, color: phase.color, lineHeight: 1 }}>{currentDay}</div>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>muri 28</span>
            </div>
          </div>

          <div style={{ marginTop: 24, textAlign: 'center', background: phase.bg, padding: 16, borderRadius: 12, width: '100%' }}>
            <p style={{ margin: 0, fontSize: 14, color: phase.color, fontWeight: 600, lineHeight: 1.5 }}>
              {phase.desc}
            </p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p className="mu">Tangira wandika imihango yawe ya mbere kugira ngo tube tubashe kubara uruzinduko rwawe.</p>
        </div>
      )}

      {/* 3. NORMAL VS ABNORMAL (Health Protection) */}
      <div className="card" style={{ background: '#fff3cd', border: '1px solid #ffeeba' }}>
        <h4 style={{ margin: '0 0 8px 0', color: '#856404' }}>⚠️ Igihe cyo kwitabaza umuganga</h4>
        <p style={{ margin: 0, fontSize: 13, color: '#856404', lineHeight: 1.5 }}>
          Imihango isanzwe imara iminsi 2 kugeza kuri 7. <br/>
          <b>Jya kwa muganga niba:</b> Uva amaraso menshi cyane (ukoresha impapuro nyinshi mu masaha make), imihango imara iminsi irenga 7, ubabara cyane kuburyo udashobora gukora, cyangwa imihango itaza mu mezi 3.
        </p>
      </div>

      {/* 4. EDUCATION PRINCIPLES */}
      <div className="card">
        <div className="row" onClick={() => setShowEducation(!showEducation)} style={{ cursor: 'pointer' }}>
          <h3 style={{ margin: 0 }}>Inyigisho z'ibanze (5)</h3>
          <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{showEducation ? 'Funga' : 'Fungura'}</span>
        </div>
        
        {showEducation && (
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8 }}>
              <b>1. Menya mbere yo guhanura</b>
              <p className="mu" style={{ margin: '4px 0 0', fontSize: 13 }}>Menya uko umubiri wawe ukora aho kwizera gusa imibare yo kuri kalendari.</p>
            </div>
            <div style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8 }}>
              <b>2. Umubiri wa buri wese ni ukuwabo</b>
              <p className="mu" style={{ margin: '4px 0 0', fontSize: 13 }}>Iminsi 28 ntabwo ari itegeko. Uruzinduko rwa buri muntu ruratandukanye.</p>
            </div>
            <div style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8 }}>
              <b>3. Umubiri wawe uvugana nawe</b>
              <p className="mu" style={{ margin: '4px 0 0', fontSize: 13 }}>Impinduka mu maraso, ububabare n'ibyiyumvo bituma umenya uko ubuzima bwawe buhagaze.</p>
            </div>
            <div style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8 }}>
              <b>4. Ubumenyi bukura ibimwaro</b>
              <p className="mu" style={{ margin: '4px 0 0', fontSize: 13 }}>Imihango ni ibisanzwe. Ntacyo gutinya. Vuga ku mihango yawe ufite icyizere.</p>
            </div>
            <div style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8 }}>
              <b>5. Kurikirana birinda ubuzima</b>
              <p className="mu" style={{ margin: '4px 0 0', fontSize: 13 }}>Menya impinduka zidasanzwe kandi umenye igihe cyo kujya kwa muganga.</p>
            </div>
          </div>
        )}
      </div>

      {/* 5. TRACKING FORM (Keep existing backend logic) */}
      <form className="card" onSubmit={add}>
        <h3>Andika imihango yawe</h3>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>Umunsi wa mbere</label>
        <input type="date" required value={s} onChange={x => setS(x.target.value)} />
        
        <label style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>Umunsi wa nyuma (si itegeko)</label>
        <input type="date" value={e} onChange={x => setE(x.target.value)} />
        
        <button className="btn" style={{ marginTop: 8 }}>Bika amakuru</button>
        {err && <p style={{ color: 'red', fontSize: 13, marginTop: 8 }}>{err}</p>}
      </form>

      {/* 6. HISTORY */}
      <div className="card">
        <h3>Amateka y'imihango</h3>
        {loading && <p className="mu">Turashakisha…</p>}
        {!loading && !rows.length && <p className="mu">Nta makuru arabikwa.</p>}
        
        {rows.map(r => (
          <div className="row" key={r.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <b style={{ fontSize: 14 }}>{fdRw(r.start_date)}</b>
              <p className="mu" style={{ margin: 0, fontSize: 12 }}>
                Kugeza {r.end_date ? fdRw(r.end_date) : 'ikomeje'}
              </p>
            </div>
            <button className="btn sm" style={{ width: 'auto', background: 'transparent', color: 'red', padding: 6 }} onClick={() => del(r.id)}>
              <Ico name="trash" size={18} />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}