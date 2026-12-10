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
  ['apple', 'Imirire', 'Inyigisho z\'imirire', 'bp'], // Mapped here
  ['book', 'Kwiga', 'Inyigisho z\'ubuzima', 'learn'],
  ['moto', 'Serivisi', 'Zo mu rugo', 'svc'],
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

      if (userRole === 'mother' || userRole === 'husband') {
        supabase.from('pregnancy_profiles').select('*').eq('user_id', data.user.id).single()
          .then(({ data: preg }) => {
            if (preg) {
              const details = calculatePregnancyDetails(preg)
              setPregnancy({ ...preg, ...details })
            }
          })
      }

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
  const totalDays = pregnancy ? (pregnancy.weeks * 7) + pregnancy.days : 0
  const progressPercent = Math.min((totalDays / 280) * 100, 100)

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => go('me')} style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--primary)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: 16 }}>
            {initial}
          </button>
          <div>
            <p className="mu" style={{ fontSize: 12, margin: 0 }}>Mwaramutse,</p>
            <h2 style={{ fontSize: 16, margin: 0 }}>Ita ku buzima</h2>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Notifications />
          <ThemeToggle />
        </div>
      </div>

      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          <label className="srch" style={{ display: 'flex', background: 'var(--surface)', padding: '10px 16px', borderRadius: 30, border: '1px solid var(--border)', alignItems: 'center' }}>
            <Ico name="search" size={18} color="var(--text-muted)" />
            <input placeholder="Shakisha ingingo..." style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10, fontSize: 13 }} />
          </label>

          {(role === 'mother' || role === 'husband') && (
            <div className="card" onClick={() => go('pregnancy')} style={{ cursor: 'pointer', background: 'var(--pastel-lavender)', border: 'none', padding: 16 }}>
              <div className="row" style={{ marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>Urugendo rw'Inda</h3>
                <span style={{ fontSize: 18 }}>👶🏾</span>
              </div>
              {pregnancy ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <b style={{ fontSize: 14 }}>Ibyumweru {pregnancy.weeks} n'iminsi {pregnancy.days}</b>
                    <div style={{ background: 'white', padding: '4px 10px', borderRadius: 10, fontSize: 11, fontWeight: 'bold' }}>Reba →</div>
                  </div>
                  <div style={{ height: 8, background: 'rgba(255,255,255,0.6)', borderRadius: 5, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--primary)', borderRadius: 5 }} />
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <p className="mu" style={{ fontSize: 12, marginBottom: 10 }}>Nta makuru y'inda yawe arandikwa.</p>
                  <button className="btn" style={{ padding: '8px 16px', width: 'auto', margin: '0 auto', background: 'var(--primary)', fontSize: 13 }}>
                    Tangira Urugendo
                  </button>
                </div>
              )}
            </div>
          )}

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 16 }}>
            <Logo size={28} />
            <small className="mu" style={{ textTransform: 'uppercase', fontSize: 10 }}>Inyigisho y’uyu munsi</small>
            <h2 style={{ fontSize: 16, margin: '2px 0' }}>{tip.emoji} {tip.title}</h2>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{tip.body}</p>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h3 style={{ marginBottom: 10, fontSize: 15 }}>Serivisi zacu</h3>
            <div className="services-grid">
              {SVC.map(([i, t, s, g]) => (
                <button key={t} onClick={() => go(g)} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'inherit' }}>
                  <i style={{ color: 'var(--primary)', background: 'var(--primary-light)', padding: 8, borderRadius: '50%' }}><Ico name={i} size={18} /></i>
                  <b style={{ fontSize: 11 }}>{t}</b>
                  <small className="mu" style={{ fontSize: 9, textAlign: 'center' }}>{s}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="card" onClick={() => go('challenges')} style={{ cursor: 'pointer', background: 'var(--pastel-green)', border: 'none', padding: 16 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>Imikoro</h3>
              <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: 11 }}>Reba →</span>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 50, height: 50 }}>
                <svg width="50" height="50" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="25" cy="25" r="21" stroke="rgba(255,255,255,0.5)" strokeWidth="5" fill="none" />
                  <circle cx="25" cy="25" r="21" stroke="var(--primary)" strokeWidth="5" fill="none" strokeDasharray={2 * Math.PI * 21} strokeDashoffset={(1 - imikoroProgress / 100) * 2 * Math.PI * 21} strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: 12 }}>
                  {imikoroProgress}%
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <p className="mu" style={{ margin: 0, fontSize: 11, lineHeight: 1.3 }}>Kora imikoro yawe buri munsi.</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <span style={{ fontSize: 16 }}>🔥</span>
                  <b style={{ fontSize: 13 }}>{streak > 0 ? `${streak} Iminsi` : 'Tangira'}</b>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}