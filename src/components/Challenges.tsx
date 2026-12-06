import { useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

export default function Challenges({ goBack }: { goBack: () => void }) {
  const [loading, setLoading] = useState(true)
  const [todayData, setTodayData] = useState<any>(null)
  const [streak, setStreak] = useState(0)
  
  // Timer local state
  const [timeLeft, setTimeLeft] = useState(0)
  const timerRef = useRef<any>(null)
  
  // Fetch today's data & calculate streak
  const loadData = async () => {
    const userId = await requireUserId()
    if (!userId) return

    const today = new Date().toISOString().split('T')[0]

    // 1. Get or create today's record
    let { data: current } = await supabase
      .from('daily_challenges')
      .select('*')
      .eq('user_id', userId)
      .eq('challenge_date', today)
      .single()

    if (!current) {
      const { data: newRecord } = await supabase
        .from('daily_challenges')
        .insert({ user_id: userId, challenge_date: today })
        .select()
        .single()
      current = newRecord
    }
    setTodayData(current)

    // 2. Calculate Streak (fetch last 60 days)
    const { data: history } = await supabase
      .from('daily_challenges')
      .select('challenge_date, hydration_count, activity_seconds_done, ate_veggies, ate_protein, ate_meal')
      .eq('user_id', userId)
      .order('challenge_date', { ascending: false })
      .limit(60)

    if (history) {
      let currentStreak = 0
      // Check if today or yesterday has activity
      for (let i = 0; i < history.length; i++) {
        const h = history[i]
        const isCompleted = h.hydration_count > 0 || h.activity_seconds_done > 0 || (h.ate_veggies && h.ate_protein && h.ate_meal)
        
        // If there's a gap of more than 1 day, break the streak
        if (i > 0) {
          const prevDate = new Date(history[i - 1].challenge_date)
          const currDate = new Date(h.challenge_date)
          const diffTime = Math.abs(prevDate.getTime() - currDate.getTime())
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
          if (diffDays > 1) break // Missed a day
        }

        if (isCompleted) currentStreak++
        else if (i === 0) continue // Today might not be complete yet, don't break streak
        else break
      }
      setStreak(currentStreak)
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  // --- TIMER LOGIC (Timestamp Based) ---
  useEffect(() => {
    if (todayData?.activity_is_running && todayData?.activity_started_at) {
      const started = new Date(todayData.activity_started_at).getTime()
      const target = todayData.activity_goal_seconds * 1000
      
      const updateTimer = () => {
        const now = new Date().getTime()
        const elapsed = now - started
        const remaining = Math.max(0, target - elapsed)
        
        setTimeLeft(Math.ceil(remaining / 1000))

        if (remaining === 0) {
          clearInterval(timerRef.current)
          handleTimerComplete()
        }
      }

      updateTimer()
      timerRef.current = setInterval(updateTimer, 1000)
    } else {
      setTimeLeft(todayData?.activity_goal_seconds - todayData?.activity_seconds_done || 0)
    }

    return () => clearInterval(timerRef.current)
  }, [todayData])

  const toggleTimer = async () => {
    if (todayData.activity_is_running) {
      // PAUSE
      clearInterval(timerRef.current)
      const elapsed = todayData.activity_goal_seconds - timeLeft
      await supabase.from('daily_challenges').update({
        activity_is_running: false,
        activity_seconds_done: elapsed
      }).eq('id', todayData.id)
      setTodayData({ ...todayData, activity_is_running: false, activity_seconds_done: elapsed })
    } else {
      // START/RESUME
      const now = new Date().toISOString()
      await supabase.from('daily_challenges').update({
        activity_is_running: true,
        activity_started_at: now
      }).eq('id', todayData.id)
      setTodayData({ ...todayData, activity_is_running: true, activity_started_at: now })
    }
  }

  const handleTimerComplete = async () => {
    await supabase.from('daily_challenges').update({
      activity_is_running: false,
      activity_seconds_done: todayData.activity_goal_seconds
    }).eq('id', todayData.id)
    setTodayData({ ...todayData, activity_is_running: false, activity_seconds_done: todayData.activity_goal_seconds })
    alert("Umukoro wo gukora imyitozo warangiye! (Activity challenge complete!)")
  }

  const resetTimer = async () => {
    clearInterval(timerRef.current)
    await supabase.from('daily_challenges').update({
      activity_is_running: false,
      activity_seconds_done: 0,
      activity_started_at: null
    }).eq('id', todayData.id)
    setTodayData({ ...todayData, activity_is_running: false, activity_seconds_done: 0, activity_started_at: null })
  }

  // --- OTHER CHALLENGES ---
  const addWater = async () => {
    if (todayData.hydration_count >= todayData.hydration_goal) return
    const newCount = todayData.hydration_count + 1
    await supabase.from('daily_challenges').update({ hydration_count: newCount }).eq('id', todayData.id)
    setTodayData({ ...todayData, hydration_count: newCount })
    loadData() // Recalculate streak
  }

  const toggleNutrition = async (field: string) => {
    const newVal = !todayData[field]
    await supabase.from('daily_challenges').update({ [field]: newVal }).eq('id', todayData.id)
    setTodayData({ ...todayData, [field]: newVal })
    loadData()
  }

  if (loading || !todayData) return <div style={{ padding: 40, textAlign: 'center' }}>Turashakisha...</div>

  const nutritionCount = [todayData.ate_veggies, todayData.ate_protein, todayData.ate_meal].filter(Boolean).length
  const todayCompleted = todayData.hydration_count > 0 || todayData.activity_seconds_done > 0 || nutritionCount > 0
  const isFlameLit = streak >= 2 || (streak === 1 && todayCompleted)

  return (
    <div style={{ paddingBottom: 40 }}>
      <div className="row" style={{ marginBottom: 24 }}>
        <button onClick={goBack} style={{ background: 'transparent', border: 0, color: 'var(--accent)', fontWeight: 'bold' }}>← Subira</button>
        <h2 style={{ margin: 0 }}>Imikoro y'Uyu Munsi</h2>
      </div>

      {/* IKIBATSI STREAK HEADER */}
      <div className="card" style={{ textAlign: 'center', background: isFlameLit ? 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)' : 'var(--surface)' }}>
        <div style={{ fontSize: 60, filter: isFlameLit ? 'drop-shadow(0 0 15px #ff4500)' : 'grayscale(100%) opacity(0.5)', transition: 'all 0.5s' }}>
          🔥
        </div>
        <h2 style={{ color: isFlameLit ? '#d946a0' : 'var(--muted)', marginTop: 8 }}>{streak} Iminsi</h2>
        <p className="mu" style={{ margin: 0, fontSize: 13 }}>
          {isFlameLit ? "IKIBATSI cyaka! Ukomeje kwita ku buzima bwawe." : "Kora umukoro umwe uyu munsi kugira ngo utangire IKIBATSI."}
        </p>
      </div>

      {/* CHALLENGE 1: HYDRATION */}
      <div className="card">
        <div className="row" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>💧 Kunywa Amazi</h3>
          <span style={{ fontWeight: 'bold', color: '#3b82f6' }}>{todayData.hydration_count}/{todayData.hydration_goal}</span>
        </div>
        <p className="mu" style={{ fontSize: 13, marginBottom: 16 }}>Kunywa amazi ahagije bifasha umubiri wawe. Kanda +1 buri gihe unyoye.</p>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 16 }}>
          {Array.from({ length: todayData.hydration_goal }).map((_, i) => (
            <div key={i} style={{ width: 30, height: 40, borderRadius: '0 0 10px 10px', background: i < todayData.hydration_count ? '#3b82f6' : 'var(--surface2)', border: '1px solid var(--border)', transition: 'all 0.3s' }} />
          ))}
        </div>
        <button className="btn" onClick={addWater} disabled={todayData.hydration_count >= todayData.hydration_goal}>
          {todayData.hydration_count >= todayData.hydration_goal ? 'Byarangiye' : '+ 1 Ikikombe'}
        </button>
      </div>

      {/* CHALLENGE 2: PHYSICAL ACTIVITY */}
      <div className="card">
        <h3 style={{ margin: '0 0 12px 0' }}>🚶🏾‍♀️ Gukora Ibyoroheje</h3>
        <p className="mu" style={{ fontSize: 13, marginBottom: 16 }}>Genda gahoro cyangwa kora imyitozo yoroheje ku minota 15. Niba utameze neza, ruhuka gusa.</p>
        
        <div style={{ textAlign: 'center', margin: '24px 0' }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--accent)', fontFamily: 'monospace' }}>
            {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={toggleTimer} style={{ flex: 1, background: todayData.activity_is_running ? '#f59e0b' : 'var(--accent)' }}>
            {todayData.activity_is_running ? 'Hagarika (Pause)' : (timeLeft === todayData.activity_goal_seconds ? 'Tangira' : 'Komeza')}
          </button>
          <button className="btn" onClick={resetTimer} style={{ width: 'auto', background: 'var(--surface2)', color: 'var(--text-dark)' }}>
            <Ico name="trash" size={20} />
          </button>
        </div>
      </div>

      {/* CHALLENGE 3: NUTRITION */}
      <div className="card">
        <div className="row" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>🥗 Indyo Yuzuye</h3>
          <span style={{ fontWeight: 'bold', color: '#10b981' }}>{nutritionCount}/3</span>
        </div>
        <p className="mu" style={{ fontSize: 13, marginBottom: 16 }}>Hitamo ibiryo bikungahaye ku ntungamubiri uyu munsi.</p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { id: 'ate_veggies', label: 'Nariye imboga cyangwa imbuto' },
            { id: 'ate_protein', label: 'Nariye ibiryo birimo poroteyine (amagi, ibishyimbo, inyama)' },
            { id: 'ate_meal', label: 'Nariye ifunguro risanzwe ryuzuye' }
          ].map(item => (
            <div key={item.id} onClick={() => toggleNutrition(item.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', padding: 12, background: todayData[item.id] ? '#dcfce7' : 'var(--surface2)', borderRadius: 8, border: todayData[item.id] ? '1px solid #10b981' : '1px solid transparent', transition: 'all 0.2s' }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: todayData[item.id] ? '#10b981' : 'transparent', color: 'white' }}>
                {todayData[item.id] && <Ico name="check" size={14} />}
              </div>
              <span style={{ fontSize: 14, fontWeight: 500, color: todayData[item.id] ? '#166534' : 'inherit' }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}