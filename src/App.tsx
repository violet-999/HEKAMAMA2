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
import SplashScreen from './components/SplashScreen' 
import './theme.css'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [showSplash, setShowSplash] = useState(true)
  const [loadingAuth, setLoadingAuth] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const currentSession = data.session
      setSession(currentSession)
      
      // Auto-route Admins and Professionals to the Admin Dashboard on login
      if (currentSession) {
        const role = currentSession.user?.user_metadata?.role
        const isPro = ['nurse', 'midwife', 'doctor'].includes(role)
        const isAdmin = currentSession.user?.email === 'imheritier9@gmail.com'
        
        if (isPro || isAdmin) {
          setTab('admin')
        }
      }
      
      setLoadingAuth(false)
    })
    
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) setTab('home')
    })
    return () => authListener.subscription.unsubscribe()
  }, [])

  if (showSplash || loadingAuth) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  if (!session) {
    return <div className="app-shell"><Auth /></div>
  }

  // Render Admin Dashboard cleanly (without bottom nav) so they focus on approving
  if (tab === 'admin') {
    return (
      <div className="app-shell">
        <AdminDashboard goBack={() => setTab('home')} />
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