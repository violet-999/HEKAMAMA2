import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Home, { Tab } from './components/Home'
import Assistant from './components/Assistant'
import Learn from './components/Learn'
import HomeService from './components/HomeService'
import Profile from './components/Profile'
import BottomNav from './components/BottomNav'
import Auth from './components/Auth'
import CycleTracker from './components/CycleTracker'
import './theme.css'

// 'bp' (Inda) is removed
const TAB_ORDER: Tab[] = ['home', 'trk', 'ai', 'svc', 'learn']

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const minSwipeDistance = 60

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }
  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX)
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    const currentIndex = TAB_ORDER.indexOf(tab)
    if (isLeftSwipe && currentIndex < TAB_ORDER.length - 1) setTab(TAB_ORDER[currentIndex + 1])
    if (isRightSwipe && currentIndex > 0) setTab(TAB_ORDER[currentIndex - 1])
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => setSession(session))
    return () => authListener.subscription.unsubscribe()
  }, [])

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-dark)' }}>Turacyakira...</div>

  if (!session) {
    return (
      <div className="app-shell">
        <Auth />
      </div>
    )
  }

  return (
    <div 
      className="app-shell"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {tab === 'home'    && <Home go={setTab} />}
      {tab === 'ai'      && <Assistant />}
      {tab === 'trk'     && <CycleTracker />}
      {tab === 'learn'   && <Learn />}
      {tab === 'svc'     && <HomeService />}
      {tab === 'me'      && <Profile go={setTab} />}

      <BottomNav tab={tab} go={setTab} />
    </div>
  )
}