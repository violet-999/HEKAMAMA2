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
import SplashScreen from './components/SplashScreen' 
import './theme.css'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  
  // Splash & Loading states
  const [showSplash, setShowSplash] = useState(true)
  const [loadingAuth, setLoadingAuth] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoadingAuth(false)
    })
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => setSession(session))
    return () => authListener.subscription.unsubscribe()
  }, [])

  // Show Splash Screen while animation is running OR auth is loading
  if (showSplash || loadingAuth) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  if (!session) {
    return (
      <div className="app-shell">
        <Auth />
      </div>
    )
  }

  return (
    <div className="app-shell">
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