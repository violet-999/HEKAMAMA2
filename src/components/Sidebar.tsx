import { useEffect, useState } from 'react'
import { Ico } from './Icons'
import { supabase } from '../lib/supabase'
import type { Tab } from './Home'

const ITEMS: [Tab, string, string][] = [
  ['home', 'home', 'Ahabanza'],
  ['trk', 'barbie', 'Abakobwa'],
  ['bp', 'apple', 'Imirire'], // 👈 Renamed & New Icon
  ['ai', 'couple', 'Umufasha'],
  ['svc', 'moto', 'Serivisi'],
  ['learn', 'book', 'Kwiga'],
  ['me', 'user', 'Umwirondoro'],
]

export default function Sidebar({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  const [initial, setInitial] = useState('H')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const userName = data.user?.user_metadata?.display_name || 'Heka'
      setInitial(userName.charAt(0).toUpperCase())
    })
  }, [])

  return (
    <nav className="sidebar" aria-label="Sidebar Navigation">
      
      {/* User Initial & Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
        <div style={{ 
          width: 40, height: 40, 
          background: 'var(--primary)', 
          borderRadius: '50%', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          color: 'white', fontWeight: '800', fontSize: 18 
        }}>
          {initial}
        </div>
        <h2 style={{ fontSize: 20, color: 'white', margin: 0 }}>HekaMama</h2>
      </div>

      {/* Navigation Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        {ITEMS.map(([t, ico, label]) => (
          <button
            key={t}
            onClick={() => go(t)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
              borderRadius: 12, border: 'none', cursor: 'pointer',
              background: tab === t ? 'var(--sidebar-hover)' : 'transparent',
              color: tab === t ? 'white' : '#9CA3AF',
              fontWeight: tab === t ? '600' : '500',
              fontSize: 15,
              transition: 'all 0.2s',
              textAlign: 'left'
            }}
          >
            <Ico name={ico} size={22} style={{ color: tab === t ? 'var(--primary)' : 'inherit' }} />
            {label}
          </button>
        ))}
      </div>
    </nav>
  )
}