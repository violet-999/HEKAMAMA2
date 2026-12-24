import { useEffect, useState } from 'react'
import { Ico, Logo } from './Icons'
import ThemeToggle from './ThemeToggle'
import Notifications from './Notifications'
import { todayTip } from '../lib/education'
import { supabase } from '../lib/supabase'
import { calculatePregnancyDetails } from '../lib/pregnancy'
import { fdRw } from '../lib/cycle'

export type Tab =
  | 'home' | 'ai' | 'trk' | 'bp' | 'learn' | 'svc' | 'me'
  | 'admin' | 'challenges' | 'pregnancy' | 'chat'

const SVC: [string, string, string, Tab][] = [
  ['couple', 'Umufasha', 'Baza icyo ushaka', 'ai'],
  ['chat',   'Inzobere', 'Vugana n’umuganga', 'chat'],
  ['barbie', 'Imihango', 'Kurikirana ukwezi', 'trk'],
  ['apple',  'Imirire', "Inyigisho z'imirire", 'bp'],
  ['book',   'Kwiga', "Inyigisho z'ubuzima", 'learn'],
  ['moto',   'Serivisi', 'Zo mu rugo', 'svc'],
]

export default function Home({ go }: { go: (t: Tab) => void }) {
  const tip = todayTip()
  const [role, setRole] = useState<string>('')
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
        supabase.from('pregnancy_profiles').select('*').eq('user_id', data.user.id).maybeSingle()
          .then(({ data: preg }) => {
            if (preg) {
              try {
                const details = calculatePregnancyDetails(preg)
                setPregnancy({ ...preg, ...details })
              } catch { /* swallow */ }
            }
          })
      }

      const today = new Date().toISOString().split('T')[0]
      supabase.from('daily_challenges')
        .select('hydration_count, hydration_goal, activity_seconds_done, activity_goal_seconds, ate_veggies, ate_protein, ate_meal')
        .eq('user_id', data.user.id)
        .eq('challenge_date', today)
        .maybeSingle()
        .then(({ data: todayData }) => {
          if (todayData) {
            const hProgress = (todayData.hydration_count || 0) / (todayData.hydration_goal || 8)
            const aProgress = (todayData.activity_seconds_done || 0) / (todayData.activity_goal_seconds || 900)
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

  const totalDays = pregnancy ? (pregnancy.weeks * 7) + pregnancy.days : 0
  const progressPercent = Math.min((totalDays / 280) * 100, 100)

  return (
    <>
      <div className="row" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => go('me')}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--primary)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}
          >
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
          <label className="srch">
            <Ico name="search" size={18} color="var(--text-muted)" />
            <input placeholder="Shakisha ingingo..." style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10, fontSize: 13 }} />
          </label>

          {(role === 'mother' || role === 'husband') && pregnancy && (
            <div
              className="card interactive"
              onClick={() => go('pregnancy')}
              style={{ background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 50%, #3B82F6 100%)', border: 'none', padding: 22, color: 'white' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(255,255,255,0.22)', display: 'grid', placeItems: 'center' }}>
                  <Ico name="baby" size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0, opacity: 0.85 }}>Urugendo rw’Inda</p>
                  <p style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Ibyumweru {pregnancy.weeks} + {pregnancy.days} iminsi</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 68, fontWeight: 800, lineHeight: 0.9, letterSpacing: '-0.05em' }}>{pregnancy.weeks}</span>
                <span style={{ fontSize: 15, fontWeight: 700, opacity: 0.9, paddingBottom: 8 }}>ibyumweru</span>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, fontWeight: 700 }}>
                  <span>Intambwe</span>
                  <span>{Math.round(progressPercent)}%</span>
                </div>
                <div style={{ height: 8, background: 'rgba(255,255,255,0.25)', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progressPercent}%`, background: 'white', borderRadius: 999 }} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Ico name="calendar" size={14} />
                  {pregnancy.edd ? fdRw(pregnancy.edd) : '—'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Reba urugendo <Ico name="arrow-right" size={14} />
                </span>
              </div>
            </div>
          )}

          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 16 }}>
            <Logo size={28} />
            <small className="mu" style={{ textTransform: 'uppercase', fontSize: 10 }}>Inyigisho y’uyu munsi</small>
            <h2 style={{ fontSize: 16, margin: '2px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico name={tip.icon} size={18} style={{ color: 'var(--brand-purple)' }} />
              {tip.title}
            </h2>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{tip.body}</p>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h3 style={{ marginBottom: 10, fontSize: 15 }}>Serivisi zacu</h3>
            <div className="services-grid">
              {SVC.map(([i, t, s, g]) => (
                <button
                  key={t}
                  onClick={() => go(g)}
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'inherit' }}
                >
                  <i style={{ color: 'var(--brand-purple)', background: 'var(--primary-light)', padding: 8, borderRadius: '50%' }}><Ico name={i} size={18} /></i>
                  <b style={{ fontSize: 11 }}>{t}</b>
                  <small className="mu" style={{ fontSize: 9, textAlign: 'center' }}>{s}</small>
                </button>
              ))}
            </div>
          </div>

          <div
            className="card interactive"
            onClick={() => go('challenges')}
            style={{ background: 'linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)', border: 'none', padding: 20 }}
          >
            <div className="row" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>Imikoro</h3>
              <span style={{ color: '#059669', fontWeight: 800, fontSize: 11 }}>Reba →</span>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 56, height: 56 }}>
                <svg width="56" height="56" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="28" cy="28" r="22" stroke="rgba(255,255,255,0.5)" strokeWidth="6" fill="none" />
                  <circle cx="28" cy="28" r="22" stroke="url(#g1)" strokeWidth="6" fill="none"
                    strokeDasharray={2 * Math.PI * 22}
                    strokeDashoffset={(1 - imikoroProgress / 100) * 2 * Math.PI * 22}
                    strokeLinecap="round" />
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>
                  {imikoroProgress}%
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <p className="mu" style={{ margin: 0, fontSize: 12 }}>Kora imikoro yawe buri munsi.</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <Ico name="flame" size={16} style={{ color: streak > 0 ? '#F59E0B' : 'var(--text-muted)' }} />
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