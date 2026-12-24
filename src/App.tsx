import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { getCurrentRole, isAdminRole, isProfessionalRole, isDriverRole, type Role } from './lib/role'
import Home, { Tab } from './components/Home'
import Assistant from './components/Assistant'
import Learn from './components/Learn'
import HomeService from './components/HomeService'
import Profile from './components/Profile'
import BottomNav from './components/BottomNav'
import Sidebar from './components/Sidebar'
import Auth from './components/Auth'
import CycleTracker from './components/CycleTracker'
import Challenges from './components/Challenges'
import PregnancyTracker from './components/PregnancyTracker'
import Nutrition from './components/Nutrition'
import SplashScreen from './components/SplashScreen'
import Landing from './components/Landing'
import ResetPassword from './components/ResetPassword'
import AdminControlCentre from './components/AdminControlCentre'
import ProfessionalDashboard from './components/ProfessionalDashboard'
import DriverDashboard from './components/DriverDashboard'
import ChatWithProfessional from './components/ChatWithProfessional'
import './theme.css'

export default function App() {
  const [showLanding, setShowLanding] = useState(true)
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [role, setRole] = useState<Role | null>(null)
  const [loadingRole, setLoadingRole] = useState(false)
  const [showSplash, setShowSplash] = useState(true)
  const [loadingAuth, setLoadingAuth] = useState(true)
  const [showResetPassword, setShowResetPassword] = useState(false)

  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) {
      setShowResetPassword(true)
      setShowLanding(false)
      setShowSplash(false)
    }

    if (window.location.hash === '#admin') {
      setShowLanding(false)
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoadingAuth(false)
      if (data.session) {
        setLoadingRole(true)
        getCurrentRole().then(r => {
          setRole(r)
          setLoadingRole(false)
        })
      }
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      if (event === 'PASSWORD_RECOVERY') {
        setShowResetPassword(true)
        setShowLanding(false)
        setShowSplash(false)
      }
      if (newSession) {
        setLoadingRole(true)
        getCurrentRole().then(r => {
          setRole(r)
          setLoadingRole(false)
        })
      } else {
        setRole(null)
      }
    })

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

  if (showResetPassword) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <ResetPassword />
      </div>
    )
  }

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

  if (showSplash || loadingAuth || loadingRole) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  if (!session) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <Auth />
      </div>
    )
  }

  // ─── ROLE-BASED DISPATCH ───
  const r = role || 'mother'

  if (isAdminRole(r)) {
    return <AdminControlCentre onSignOut={() => supabase.auth.signOut()} />
  }

  if (isProfessionalRole(r)) {
    return <ProfessionalDashboard onSignOut={() => supabase.auth.signOut()} />
  }

  if (isDriverRole(r)) {
    return <DriverDashboard onSignOut={() => supabase.auth.signOut()} />
  }

  // ─── ORDINARY USER PORTAL ───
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
        {tab === 'chat' && <ChatWithProfessional />}
      </main>
      <BottomNav tab={tab} go={setTab} />
    </div>
  )
}