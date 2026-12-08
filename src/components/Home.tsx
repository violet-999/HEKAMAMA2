import { useEffect, useState } from 'react'
import { Ico, Logo } from './Icons'
import ThemeToggle from './ThemeToggle'
import Notifications from './Notifications'
import { todayTip } from '../lib/education'
import { supabase } from '../lib/supabase'
import { calculatePregnancyDetails } from '../lib/pregnancy'

export type Tab = 'home' | 'ai' | 'trk' | 'bp' | 'learn' | 'svc' | 'me' | 'admin' | 'challenges' | 'pregnancy'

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
  const [pregnancy, setPregnancy] = useState<any>(null)

  const [imikoroProgress, setImikoroProgress] = useState(0)
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const userRole = data.user?.user_metadata?.role || 'unknown'
      const userName = data.user?.user_metadata?.display_name || 'Mubyeyi'
      
      setRole(userRole)
      setInitial(userName.charAt(0).toUpperCase())

      if (!data.user) return

      // Fetch Pregnancy Data
      if (userRole === 'mother' || userRole === 'husband') {
        supabase.from('pregnancy_profiles').select('*').eq('user_id', data.user.id).single()
          .then(({ data: preg }) => {
            if (preg) {
              const details = calculatePregnancyDetails(preg)
              setPregnancy({ ...preg, ...details })
            }
          })
      }

      // Fetch Cycle Data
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
              if (diffDays < 0 || diffDays > 28) setCycleDay(1)
              else setCycleDay(diffDays + 1)
            }
          })
      }

      // Fetch Challenges
      const today = new Date().toISOString().split('T')[0]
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
            setImikoroProgress(Math.round(((Math.min(hProgress, 1) + Math.min(aProgress, 1) + nProgress) / 3) * 100))
          }
        })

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
                if (Math.ceil(diffTime / (1000 * 60 * 60 * 24)) > 1) break
              }
              if (isCompleted) currentStreak++
              else if (i === 0) continue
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

  // Calculate Pregnancy Progress %
  const totalDays = pregnancy ? (pregnancy.weeks * 7) + pregnancy.days : 0
  const progressPercent = Math.min((totalDays / 280) * 100, 100)

  return (
    <>
      {/* Header */}
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => go('me')} style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--accent)', borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: 18, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            {initial}
          </button>
          <div>
            <p className="mu" style={{ fontSize: 14, margin: 0 }}>Mwaramutse,</p>
            <h2 style={{ fontSize: 20, margin: 0 }}>Ita ku buzima</h2>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Notifications />
          <ThemeToggle />
        </div>
      </div>

      {/* Search */}
      <label className="srch" style={{ display: 'flex', background: 'var(--surface)', padding: '10px 16px', borderRadius: 30, border: '1px solid var(--border)', margin: '16px 0', alignItems: 'center' }}>
        <Ico name="search" size={22} />
        <input placeholder="Baza cyangwa ushake ingingo y’ubuzima…" style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10 }} aria-label="Shakisha" onKeyDown={e => e.key === 'Enter' && go('ai')} />
      </label>

      {/* 👶 PREGNANCY WIDGET */}
      {(role === 'mother' || role === 'husband') && (
        <div 
          className="card" 
          onClick={() => go('pregnancy')} 
          style={{ cursor: 'pointer', background: 'var(--surface)', border: '2px solid #ec4899', marginBottom: 16 }}
        >
          <div className="row" style={{ marginBottom: 8 }}>
            <h3 style={{ margin: 0, color: '#ec4899' }}>Urugendo rw'Inda</h3>
            <span style={{ fontSize: 20 }}>👶🏾</span>
          </div>
          
          {pregnancy ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <b style={{ fontSize: 16, color: 'var(--text-dark)' }}>Ibyumweru {pregnancy.weeks} n'iminsi {pregnancy.days}</b>
                  <p className="mu" style={{ margin: '4px 0 0', fontSize: 12 }}>Urimo mu gihembwe cya {pregnancy.trimester}</p>
                </div>
                <div style={{ background: 'var(--primary-light)', padding: '6px 12px', borderRadius: 12, fontSize: 12, fontWeight: 'bold', color: 'var(--accent)' }}>
                  Reba urugendo →
                </div>
              </div>

              {/* 👇 PREGNANCY PROGRESS LINE 👇 */}
              <div style={{ position: 'relative', marginTop: 12 }}>
                <div style={{ height: 10, background: 'var(--surface2)', borderRadius: 5, overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      height: '100%', 
                      width: `${progressPercent}%`, 
                      background: 'linear-gradient(90deg, #f472b6, #ec4899)', 
                      borderRadius: 5,
                      transition: 'width 1s ease-in-out'
                    }} 
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: 'var(--muted)', fontWeight: 600 }}>
                  <span>Ibyumweru 0</span>
                  <span>{Math.round(progressPercent)}%</span>
                  <span>Ibyumweru 40</span>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <p className="mu" style={{ margin: '0 0 12px', fontSize: 13 }}>Nta makuru y'inda yawe arandikwa.</p>
              <button className="btn" style={{ padding: '8px 16px', fontSize: 13, background: '#ec4899' }}>Andika inda yawe</button>
            </div>
          )}
        </div>
      )}

      {/* 🌸 CYCLE TRACKER */}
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

      {/* IMKORO GRAPH */}
      <div className="card" onClick={() => go('challenges')} style={{ cursor: 'pointer', background: 'var(--surface)', marginTop: 24, border: '2px solid var(--accent)' }}>
        <div className="row" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Imikoro y'Uyu Munsi</h3>
          <span style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: 13 }}>Reba byose →</span>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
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
            <p className="mu" style={{ margin: 0, fontSize: 13, lineHeight: 1.4 }}>Kora imikoro yawe ya buri munsi kugira ngo wubake ubuzima bwawe n'ubw'umwana wawe.</p>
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