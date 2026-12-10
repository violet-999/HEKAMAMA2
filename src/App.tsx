import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Home, { Tab } from './components/Home'
import Assistant from './components/Assistant'
import Learn from './components/Learn'
import HomeService from './components/HomeService'
import Profile from './components/Profile'
import BottomNav from './components/BottomNav'
import Sidebar from './components/Sidebar'
import Auth from './components/Auth'
import CycleTracker from './components/CycleTracker'
import AdminDashboard from './components/AdminDashboard'
import Challenges from './components/Challenges'
import PregnancyTracker from './components/PregnancyTracker'
import Nutrition from './components/Nutrition'
import SplashScreen from './components/SplashScreen' 
import Landing from './components/Landing' 
import './theme.css'

export default function App() {
  const [showLanding, setShowLanding] = useState(true)
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [showSplash, setShowSplash] = useState(true)
  const [loadingAuth, setLoadingAuth] = useState(true)
  const [isAdminPortal, setIsAdminPortal] = useState(false)

  useEffect(() => {
    // Check if URL has #admin
    if (window.location.hash === '#admin') {
      setIsAdminPortal(true)
      setShowLanding(false)
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoadingAuth(false)
    })
    
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      if (!newSession) setTab('home')
    })

    // Handle Back Button
    const handlePopState = () => {
      setIsAdminPortal(false)
      setShowLanding(true)
      window.location.hash = ''
    }
    window.addEventListener('popstate', handlePopState)

    return () => {
      authListener.subscription.unsubscribe()
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  // 1. Landing Page First
  if (showLanding) {
    return <Landing onEnter={(mode) => {
      setShowLanding(false)
      // Add history state so the back button works to return to landing
      window.history.pushState({ page: 'app' }, '', '/')
    }} />
  }

  // 2. Splash Screen
  if (showSplash || loadingAuth) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  // 3. Authentication
  if (!session) {
    return <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}><Auth /></div>
  }

  // 4. Dedicated Admin Portal
  if (isAdminPortal) {
    return (
      <div className="app-container" style={{ background: 'var(--bg-main)' }}>
        <main className="main-content" style={{ margin: '0 auto', width: '100%', maxWidth: '1000px' }}>
          <AdminDashboard goBack={() => { window.location.hash = ''; setIsAdminPortal(false); setShowLanding(true) }} />
        </main>
      </div>
    )
  }

  // 5. Full-Screen Views
  if (tab === 'challenges') return <div className="app-container"><Sidebar tab={tab} go={setTab} /><main className="main-content"><Challenges goBack={() => setTab('home')} /></main><BottomNav tab={tab} go={setTab} /></div>
  if (tab === 'pregnancy') return <div className="app-container"><Sidebar tab={tab} go={setTab} /><main className="main-content"><PregnancyTracker goBack={() => setTab('home')} /></main><BottomNav tab={tab} go={setTab} /></div>

  // 6. Main App Shell
  return (
    <div className="app-container">
      <Sidebar tab={tab} go={setTab} />
      <main className="main-content">
        {tab === 'home'    && <Home go={setTab} />}
        {tab === 'ai'      && <Assistant />}
        {tab === 'trk'     && <CycleTracker />}
        {tab === 'bp'      && <Nutrition />} {/* Imirire mapped here for ALL users */}
        {tab === 'learn'   && <Learn />}
        {tab === 'svc'     && <HomeService />}
        {tab === 'me'      && <Profile go={setTab} />}
      </main>
      <BottomNav tab={tab} go={setTab} />
    </div>
  )
}