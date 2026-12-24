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
import ResetPassword from './components/ResetPassword'
import './theme.css'

export default function App() {
  const [showLanding, setShowLanding] = useState(true)
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [showSplash, setShowSplash] = useState(true)
  const [loadingAuth, setLoadingAuth] = useState(true)
  const [showResetPassword, setShowResetPassword] = useState(false)

  useEffect(() => {
    // 0. Detect recovery link FIRST — highest priority
    if (window.location.hash.includes('type=recovery')) {
      setShowResetPassword(true)
      setShowLanding(false)
      setShowSplash(false)
    }

    // 1. #admin hash shortcut
    if (window.location.hash === '#admin') {
      setTab('admin')
      setShowLanding(false)
    }

    // 2. Auth session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoadingAuth(false)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)

      if (event === 'PASSWORD_RECOVERY') {
        setShowResetPassword(true)
        setShowLanding(false)
        setShowSplash(false)
      }

      if (event === 'SIGNED_OUT') {
        if (!showResetPassword) {
          setTab('home')
        }
      }
    })

    // 3. Back button
    const handlePopState = () => {
      if (showResetPassword) return
      setShowLanding(true)
      window.location.hash = ''
      setTab('home')
    }
    window.addEventListener('popstate', handlePopState)

    return () => {
      authListener.subscription.unsubscribe()
      window.removeEventListener('popstate', handlePopState)
    }
  }, [showResetPassword])

  // 0. Password reset takes priority — before landing, splash, or auth
  if (showResetPassword) {
    return (
      <div
        className="app-container"
        style={{ justifyContent: 'center', alignItems: 'center', padding: '24px' }}
      >
        <ResetPassword />
      </div>
    )
  }

  // 1. Landing Page First
  if (showLanding) {
    return (
      <Landing
        onEnter={() => {
          setShowLanding(false)
          window.history.pushState({ page: 'app' }, '', '/')
        }}
      />
    )
  }

  // 2. Splash Screen
  if (showSplash || loadingAuth) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  // 3. Authentication
  if (!session) {
    return (
      <div
        className="app-container"
        style={{ justifyContent: 'center', alignItems: 'center', padding: '24px' }}
      >
        <Auth />
      </div>
    )
  }

  // 4. Dedicated Admin Portal (full-screen, no nav)
  if (tab === 'admin') {
    return (
      <div className="app-container" style={{ background: 'var(--bg-main)' }}>
        <main
          className="main-content"
          style={{ margin: '0 auto', width: '100%', maxWidth: '1000px', padding: '20px' }}
        >
          <AdminDashboard
            goBack={() => {
              window.location.hash = ''
              setTab('home')
            }}
          />
        </main>
      </div>
    )
  }

  // 5. Full-screen views
  if (tab === 'challenges') {
    return (
      <div className="app-container">
        <Sidebar tab={tab} go={setTab} />
        <main className="main-content">
          <Challenges goBack={() => setTab('home')} />
        </main>
        <BottomNav tab={tab} go={setTab} />
      </div>
    )
  }

  if (tab === 'pregnancy') {
    return (
      <div className="app-container">
        <Sidebar tab={tab} go={setTab} />
        <main className="main-content">
          <PregnancyTracker goBack={() => setTab('home')} />
        </main>
        <BottomNav tab={tab} go={setTab} />
      </div>
    )
  }

  // 6. Main app shell
  return (
    <div className="app-container">
      <Sidebar tab={tab} go={setTab} />
      <main className="main-content">
        {tab === 'home' && <Home go={setTab} />}
        {tab === 'ai' && <Assistant />}
        {tab === 'trk' && <CycleTracker />}
        {tab === 'bp' && <Nutrition />}
        {tab === 'learn' && <Learn />}
        {tab === 'svc' && <HomeService />}
        {tab === 'me' && <Profile go={setTab} />}
      </main>
      <BottomNav tab={tab} go={setTab} />
    </div>
  )
}