import { useState } from 'react'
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
import './theme.css'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div className="app-shell" style={{ maxWidth: 600, margin: '0 auto', padding: '16px' }}>
      {tab === 'home'  && <Home go={setTab} />}
      {tab === 'ai'    && <Assistant />}
      {tab === 'trk'   && <CycleTracker />}
      {tab === 'bp'    && <BloodPressure />}
      {tab === 'learn' && <Learn />}
      {tab === 'svc'   && <HomeService />}
      {tab === 'me'    && <Profile />}

      <ChatbotButton go={setTab} />
      <WhatsApp />
      <BottomNav tab={tab} go={setTab} />
    </div>
  )
}