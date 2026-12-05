import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Home, { Tab } from './components/Home'
import Assistant from './components/Assistant'
import CycleTracker from './components/CycleTracker'
import BloodPressure from './components/BloodPressure'
import Learn from './components/Learn'
import HomeService from './components/HomeService'
import Profile from './components/Profile'
import BottomNav from './components/BottomNav'
import ChatbotButton from './components/ChatbotButton'
import WhatsApp from './components/WhatsApp'
import Auth from './components/Auth'
import AdminDashboard from './components/AdminDashboard'
import SplashScreen from './components/SplashScreen'
import './theme.css'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--fg)' }}>
        Turacyakira...
      </div>
    )
  }

  // IF NOT LOGGED IN, SHOW AUTH PAGE ONLY
  if (!session) {
    return (
      // Added 200px bottom padding
      <div className="app-shell" style={{ maxWidth: 600, margin: '0 auto', padding: '16px 16px 200px 16px' }}>
        <Auth />
      </div>
    )
  }

  // IF LOGGED IN, SHOW THE FULL APP
  return (
    // Added 200px bottom padding
    <div className="app-shell" style={{ maxWidth: 600, margin: '0 auto', padding: '16px 16px 200px 16px' }}>
      
      {tab === 'home'  && <Home go={setTab} />}
      {tab === 'ai'    && <Assistant />}
      {tab === 'trk'   && <CycleTracker />}
      {tab === 'bp'    && <BloodPressure />}
      {tab === 'learn' && <Learn />}
      {tab === 'svc'   && <HomeService />}
      {tab === 'me'    && <Profile go={setTab} />}
      {tab === 'admin' && <AdminDashboard />}

      <ChatbotButton go={setTab} tab={tab} />
      <WhatsApp />
      
      {tab !== 'admin' && <BottomNav tab={tab} go={setTab} />}
      
    </div>
  )
}