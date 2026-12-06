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
import Challenges from './components/Challenges'
import SplashScreen from './components/SplashScreen' 
import './theme.css'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [showSplash, setShowSplash] = useState(true)
  const [loadingAuth, setLoadingAuth] = useState(true)

  useEffect(() => {
    // 1. Check for an existing session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoadingAuth(false)
    })

    // 2. Listen for login/logout events
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      if (!newSession) setTab('home')
    })

    return () => authListener.subscription.unsubscribe()
  }, [])

  // 3. Show Splash Screen while checking auth
  if (showSplash || loadingAuth) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  // 4. THE LOCK: If there is NO session, show ONLY the Auth screen.
  // The rest of the app is completely unmounted and inaccessible.
  if (!session) {
    return (
      <div className="app-shell">
        <Auth />
      </div>
    )
  }

  // 5. Only render the app if the user is authenticated
  if (tab === 'admin') {
    return (
      <div className="app-shell">
        <AdminDashboard goBack={() => setTab('home')} />
      </div>
    )
  }

  if (tab === 'challenges') {
    return (
      <div className="app-shell">
        <Challenges goBack={() => setTab('home')} />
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