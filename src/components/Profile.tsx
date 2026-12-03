import { Logo } from './Icons'
import { supabase } from '../lib/supabase'
import { useEffect, useState } from 'react'

export default function Profile() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  return (
    <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
      <Logo size={80} />
      <h2 style={{ marginBottom: 4 }}>{user?.user_metadata?.display_name || 'Umwirondoro'}</h2>
      <p className="mu">{user?.email || 'Ntabwo winjiye'}</p>
      <button className="btn" style={{ marginTop: 24, background: 'var(--surface2)', color: 'red' }} onClick={() => supabase.auth.signOut()}>
        Sohoka (Sign Out)
      </button>
    </div>
  )
}