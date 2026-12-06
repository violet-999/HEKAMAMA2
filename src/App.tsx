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
import AdminDashboard from './components/AdminDashboard'
import Challenges from './components/Challenges' // 👈 Imported Challenges
import SplashScreen from './components/SplashScreen' 
import './theme.css'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [showSplash, setShowSplash] = useState(true)
  const [loadingAuth, setLoadingAuth] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoadingAuth(false)
    })
    
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      if (!newSession) setTab('home') // Reset to home on logout
    })
    return () => authListener.subscription.unsubscribe()
  }, [])

  if (showSplash || loadingAuth) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  if (!session) {
    return <div className="app-shell"><Auth /></div>
  }

  // Admin Dashboard Route
  if (tab === 'admin') {
    return (
      <div className="app-shell">
        <AdminDashboard goBack={() => setTab('home')} />
      </div>
    )
  }

  // New Challenges Route
  if (tab === 'challenges') {
    return (
      <div className="app-shell">
        <Challenges goBack={() => setTab('home')} />
      </div>
    )
  }

  // Main App Routes
  return (
    <div className="app-shell">
      {tab === 'home'    && <Home go={setTab} />}
      {tab === 'ai'      && <Assistant />}
      {tab === 'trk'     && <CycleTracker />}
      {tab === 'bp'      && <div style={{ padding: 20 }}>Umuvuduko page coming soon...</div>} {/* Replace with your BP component if needed */}
      {tab === 'learn'   && <Learn />}
      {tab === 'svc'     && <HomeService />}
      {tab === 'me'      && <Profile go={setTab} />}

      <BottomNav tab={tab} go={setTab} />
    </div>
  )
}