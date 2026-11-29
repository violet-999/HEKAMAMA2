import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './services/supabase'
import Auth from './components/Auth'
import Home, { Tab } from './components/Home'
import CycleTracker from './components/CycleTracker'
import BloodPressure from './components/BloodPressure'
import Assistant from './components/Assistant'
import Learn from './components/Learn'
import WhatsApp from './components/WhatsApp'
import ChatbotButton from './components/ChatbotButton'
const NAV: [Tab, string, string][] = [['home', 'Home', '🏡'], ['ai', 'Assistant', '💬'], ['trk', 'Tracker', '📅'], ['learn', 'Learn', '📖'], ['me', 'Profile', '👤']]
export default function App() {
  const [session, setSession] = useState<Session | null>(null), [ready, setReady] = useState(false)
  const [tab, setTab] = useState<Tab>('home'), [sub, setSub] = useState<'cycle' | 'bp'>('cycle')
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data: s } = supabase.auth.onAuthStateChange((_e, x) => setSession(x))
    return () => s.subscription.unsubscribe()
  }, [])
  if (!ready) return null
  if (!session) return <main><h1>Heka<b>Mama</b></h1><Auth /></main>
  return (
    <main>
      {tab === 'home' && <Home go={setTab} />}
      {tab === 'ai' && <Assistant />}
      {tab === 'trk' && (<>
        <div className="tabs">{([['cycle', 'Cycle'], ['bp', 'Blood pressure']] as const).map(([k, l]) => <button key={k} className={sub === k ? 'on' : ''} onClick={() => setSub(k)}>{l}</button>)}</div>
        {sub === 'cycle' ? <CycleTracker /> : <BloodPressure />}
      </>)}
      {tab === 'learn' && <Learn />}
      {tab === 'me' && (
        <div className="card"><h2>Profile</h2><p className="mu">{session.user.email}</p>
          <p className="mu">Prototype with test data. Not a medical service. Emergency: SAMU 912 / 114 (verify locally).</p>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button></div>
      )}
      <WhatsApp />
      <ChatbotButton go={setTab} />
      <nav className="nav" aria-label="Main"><div>{NAV.map(([k, l, i]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><i>{i}</i>{l}</button>)}</div></nav>
    </main>
  )
}
