import { useEffect, useState } from 'react'
import { Ico, Logo } from './Icons'
import ThemeToggle from './ThemeToggle'
import { todayTip } from '../lib/education'
import { supabase } from '../lib/supabase'

export type Tab = 'home' | 'ai' | 'trk' | 'bp' | 'learn' | 'svc' | 'me' | 'admin' | 'challenges'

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
  const [initial, setInitial] = useState<string>('M')
  
  // Challenges State for the Graph
  const [imikoroProgress, setImikoroProgress] = useState(0)
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const userRole = data.user?.user_metadata?.role || 'girl'
      const userName = data.user?.user_metadata?.display_name || 'Mubyeyi'
      
      setRole(userRole)
      setInitial(userName.charAt(0).toUpperCase())

      if (!data.user) return

      // 1. Fetch Cycle Data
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

      // 2. Fetch Challenges Data (Today's progress & Streak)
      const today = new Date().toISOString().split('T')[0]
      
      // Fetch Today's Progress
      supabase.from('daily_challenges')
        .select('hydration_count, hydration_goal, activity_seconds_done, activity_goal_seconds, ate_veggies, ate_protein, ate_meal')
        .eq('user_id', data.user.id)
        .eq('challenge_date', today)
        .single()
        .then(({ data: todayData }) => {
          if (todayData) {
            const hProgress = todayData.hydration_count / todayData.hydration_goal
            const aProgress = todayData.activity_seconds_done / todayData.activity_goal_seconds
            const nProgress = [todayData.ate_veggies, todayData.ate_protein, todayData.ate_meal].filter(Boolean).length / 3
            
            // Average progress (cap at 100%)
            const totalProgress = ((Math.min(hProgress, 1) + Math.min(aProgress, 1) + nProgress) / 3) * 100
            setImikoroProgress(Math.round(totalProgress))
          }
        })

      // Fetch Streak History
      supabase.from('daily_challenges')
        .select('challenge_date, hydration_count, activity_seconds_done, ate_veggies, ate_protein, ate_meal')
        .eq('user_id', data.user.id)
        .order('challenge_date', { ascending: false })
        .limit(60)
        .then(({ data: history }) => {
          if (history && history.length > 0) {
            let currentStreak = 0
            for (let i = 0; i < history.length; i++) {
              const h = history[i]
              const isCompleted = h.hydration_count > 0 || h.activity_seconds_done > 0 || (h.ate_veggies && h.ate_protein && h.ate_meal)
              
              if (i > 0) {
                const prevDate = new Date(history[i - 1].challenge_date)
                const currDate = new Date(h.challenge_date)
                const diffTime = Math.abs(prevDate.getTime() - currDate.getTime())
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                if (diffDays > 1) break // Missed a day
              }

              if (isCompleted) currentStreak++
              else if (i === 0) continue // Today might not be complete yet
              else break
            }
            setStreak(currentStreak)
          }
        })
    })
  }, [])

  const radius = 40
  const circumference = 2 * Math.PI * radius
  const safeCycleDay = Math.max(0, Math.min(cycleDay, 28))
  const strokeDashoffset = circumference - (safeCycleDay / 28) * circumference

  return (
    <>
      {/* Header */}
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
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

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <ThemeToggle />
          <span style={{ fontSize: 44 }}>👩🏾‍⚕️</span>
        </div>
      </div>

      {/* Search */}
      <label className="srch" style={{ display: 'flex', background: 'var(--surface)', padding: '10px 16px', borderRadius: 30, border: '1px solid var(--border)', margin: '16px 0', alignItems: 'center' }}>
        <Ico name="search" size={22} />
        <input placeholder="Baza cyangwa ushake ingingo y’ubuzima…" style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10 }} aria-label="Shakisha" onKeyDown={e => e.key === 'Enter' && go('ai')} />
      </label>

      {/* Role Specific Trackers */}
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

      {/* Daily Tip */}
      <section className="hero poster card" style={{ background: 'var(--accent)', color: 'white', borderRadius: 16, padding: 24, marginBottom: 20 }} aria-label="Inyigisho y’uyu munsi">
        <div className="em" style={{ marginBottom: 12 }}><Logo size={48} white /></div>
        <small className="poster-eyebrow" style={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 12, opacity: 0.9 }}>Inyigisho y’uyu munsi</small>
        <h2 style={{ margin: '8px 0', fontSize: 22 }}>{tip.emoji} {tip.title}</h2>
        <p style={{ margin: 0, lineHeight: 1.5, fontSize: 15 }}>{tip.body}</p>
      </section>

      {/* Services Grid */}
      <div className="row" style={{ marginTop: 20 }}><h3>Serivisi zacu</h3></div>
      <div className="svc" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {SVC.map(([i, t, s, g]) => (
          <button key={t} onClick={() => go(g)} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'inherit' }}>
            <i style={{ color: 'var(--accent)' }}><Ico name={i} size={34} /></i>
            <b style={{ fontSize: 13 }}>{t}</b><small className="mu" style={{ fontSize: 10, textAlign: 'center' }}>{s}</small>
          </button>
        ))}
      </div>

      {/* IMKORO (CHALLENGES) SUMMARY GRAPH */}
      <div className="card" onClick={() => go('challenges')} style={{ cursor: 'pointer', background: 'var(--surface)', marginTop: 24, border: '2px solid var(--accent)' }}>
        <div className="row" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Imikoro y'Uyu Munsi</h3>
          <span style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: 13 }}>Reba byose →</span>
        </div>
        
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {/* RADIAL PROGRESS GRAPH */}
          <div style={{ position: 'relative', width: 80, height: 80 }}>
            <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="40" cy="40" r="34" stroke="var(--surface2)" strokeWidth="8" fill="none" />
              <circle cx="40" cy="40" r="34" stroke="var(--accent)" strokeWidth="8" fill="none" strokeDasharray={2 * Math.PI * 34} strokeDashoffset={(1 - imikoroProgress / 100) * 2 * Math.PI * 34} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: 16 }}>
              {imikoroProgress}%
            </div>
          </div>
          
          <div style={{ flex: 1 }}>
            <p className="mu" style={{ margin: 0, fontSize: 13, lineHeight: 1.4 }}>
              Kora imikoro yawe ya buri munsi kugira ngo wubake ubuzima bwawe n'ubw'umwana wawe.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
              <span style={{ fontSize: 20 }}>🔥</span>
              <b style={{ fontSize: 15, color: 'var(--accent)' }}>{streak > 0 ? `${streak} Iminsi` : 'Tangira Uyu Munsi'}</b>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}