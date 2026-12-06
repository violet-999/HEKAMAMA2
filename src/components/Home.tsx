import { useEffect, useState } from 'react'
import { Ico, Logo } from './Icons'
import ThemeToggle from './ThemeToggle'
import { todayTip } from '../lib/education'
import { supabase } from '../lib/supabase'

export type Tab = 'home' | 'ai' | 'trk' | 'bp' | 'learn' | 'svc' | 'me' | 'admin'

const SVC: [string, string, string, Tab][] = [
  ['couple', 'Umufasha', 'Baza icyo ushaka', 'ai'],
  ['barbie', 'Imihango', 'Kurikirana ukwezi', 'trk'],
  ['health', 'Umuvuduko', "W'amaraso", 'bp'],
  ['book',   'Kwiga',    'Inyigisho z’ubuzima', 'learn'],
  ['moto',   'Serivisi', 'Zo mu rugo', 'svc'],
]

export default function Home({ go }: { go: (t: Tab) => void }) {
  const tip = todayTip()
  const [role, setRole] = useState<string>('')
  const [cycleDay, setCycleDay] = useState<number>(1)
  const [initial, setInitial] = useState<string>('M') // Restored initial state

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const userRole = data.user?.user_metadata?.role || 'girl'
      const userName = data.user?.user_metadata?.display_name || 'Mubyeyi'
      
      setRole(userRole)
      setInitial(userName.charAt(0).toUpperCase()) // Set the first letter

      if (userRole === 'girl') {
        supabase.from('cycle_logs')
          .select('start_date')
          .order('start_date', { ascending: false })
          .limit(1)
          .then(({ data: logs }) => {
            if (logs && logs.length > 0) {
              const start = new Date(logs[0].start_date)
              const now = new Date()
              const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 3600 * 24))
              
              if (diffDays < 0 || diffDays > 28) {
                setCycleDay(1)
              } else {
                setCycleDay(diffDays + 1)
              }
            }
          })
      }
    })
  }, [])

  const radius = 40
  const circumference = 2 * Math.PI * radius
  const safeCycleDay = Math.max(0, Math.min(cycleDay, 28))
  const strokeDashoffset = circumference - (safeCycleDay / 28) * circumference

  return (
    <>
      {/* Header with Profile Initial on Top Left */}
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        
        {/* Left Side: Profile Button + Greeting */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button 
            onClick={() => go('me')} 
            style={{ 
              background: 'var(--surface)', 
              border: '1px solid var(--border)', 
              color: 'var(--accent)', 
              borderRadius: '50%', 
              width: 44, 
              height: 44, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontWeight: '800', 
              fontSize: 18,
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}
          >
            {initial}
          </button>
          <div>
            <p className="mu" style={{ fontSize: 14, margin: 0 }}>Mwaramutse,</p>
            <h2 style={{ fontSize: 20, margin: 0 }}>Ita ku buzima</h2>
          </div>
        </div>

        {/* Right Side: Theme Toggle + Emoji */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <ThemeToggle />
          <span style={{ fontSize: 44 }}>👩🏾‍⚕️</span>
        </div>
      </div>

      <label className="srch" style={{ display: 'flex', background: 'var(--surface)', padding: '10px 16px', borderRadius: 30, border: '1px solid var(--border)', margin: '16px 0', alignItems: 'center' }}>
        <Ico name="search" size={22} />
        <input placeholder="Baza cyangwa ushake ingingo y’ubuzima…" style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10 }} aria-label="Shakisha" onKeyDown={e => e.key === 'Enter' && go('ai')} />
      </label>

      {role === 'mother' && (
        <div className="card" style={{ background: 'var(--surface)', borderLeft: '4px solid var(--accent)' }}>
          <h3 style={{ margin: '0 0 8px 0' }}>Inda yawe (Trimester)</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, background: 'var(--surface2)', padding: 12, borderRadius: 8, textAlign: 'center', fontWeight: 'bold' }}>1</div>
            <div style={{ flex: 1, background: 'var(--accent)', color: 'white', padding: 12, borderRadius: 8, textAlign: 'center', fontWeight: 'bold' }}>2</div>
            <div style={{ flex: 1, background: 'var(--surface2)', padding: 12, borderRadius: 8, textAlign: 'center', fontWeight: 'bold' }}>3</div>
          </div>
          <p className="mu" style={{ fontSize: 12, marginTop: 8 }}>Ibi ni ibigereranyo. Koresha ikarita yawe yo kwipimisha inda kumenya igihe nyacyo.</p>
        </div>
      )}

      {role === 'girl' && (
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ position: 'relative', width: 90, height: 90 }}>
            <svg width="90" height="90" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="45" cy="45" r={radius} stroke="var(--surface2)" strokeWidth="8" fill="none" />
              <circle cx="45" cy="45" r={radius} stroke="var(--accent)" strokeWidth="8" fill="none" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 18 }}>
              {cycleDay}/28
            </div>
          </div>
          <div>
            <h3 style={{ margin: '0 0 4px 0' }}>Ukwezi kwawe</h3>
            <p className="mu" style={{ fontSize: 13, margin: 0 }}>Urimo umunsi wa {cycleDay} w'ukwezi kwawe.</p>
          </div>
        </div>
      )}

      <section className="hero poster card" style={{ background: 'var(--accent)', color: 'white', borderRadius: 16, padding: 24, marginBottom: 20 }} aria-label="Inyigisho y’uyu munsi">
        <div className="em" style={{ marginBottom: 12 }}><Logo size={48} white /></div>
        <small className="poster-eyebrow" style={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 12, opacity: 0.9 }}>Inyigisho y’uyu munsi</small>
        <h2 style={{ margin: '8px 0', fontSize: 22 }}>{tip.emoji} {tip.title}</h2>
        <p style={{ margin: 0, lineHeight: 1.5, fontSize: 15 }}>{tip.body}</p>
      </section>

      <div className="row" style={{ marginTop: 20 }}><h3>Serivisi zacu</h3></div>
      <div className="svc" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {SVC.map(([i, t, s, g]) => (
          <button key={t} onClick={() => go(g)} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'inherit' }}>
            <i style={{ color: 'var(--accent)' }}><Ico name={i} size={34} /></i>
            <b style={{ fontSize: 13 }}>{t}</b><small className="mu" style={{ fontSize: 10, textAlign: 'center' }}>{s}</small>
          </button>
        ))}
      </div>
    </>
  )
}