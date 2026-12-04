import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

export default function Profile({ go }: { go: (t: any) => void }) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // 🔴 CHANGE THIS TO YOUR EXACT LOGIN EMAIL
  const ADMIN_EMAIL = 'imheritier9@gmail.com' 

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setLoading(false)
    })
  }, [])

  if (loading) return <p className="mu" style={{ textAlign: 'center', marginTop: 40 }}>Turashakisha...</p>
  if (!user) return <p className="mu" style={{ textAlign: 'center', marginTop: 40 }}>Ntabwo winjiye.</p>

  const name = user.user_metadata?.display_name || 'Umukoresha'
  const role = user.user_metadata?.role || 'mother'
  const district = user.user_metadata?.district || 'Rwanda'

  // Role-based configurations
  const roleData: Record<string, { title: string, desc: string, icon: string, color: string }> = {
    mother: { title: 'Umubyeyi', desc: 'Kurikirana inda, umuvuduko w\'amaraso n\'imihango.', icon: 'health', color: '#d946a0' },
    girl: { title: 'Umukobwa', desc: 'Kwiga ku buzima bw\'umubiri wawe n\'imihango.', icon: 'barbie', color: '#d946a0' },
    husband: { title: 'Umugabo', desc: 'Kwiga uko wafasha umugore wawe mu gihe atwite.', icon: 'couple', color: '#3b82f6' },
    nurse: { title: 'Umuganga', desc: 'Gukurikirana abarwayi n\'ibipimo byabo.', icon: 'health', color: '#10b981' },
    midwife: { title: 'Umuforomo', desc: 'Gufasha ababyeyi bari mu nda n\'inyuma yo kubyara.', icon: 'health', color: '#8b5cf6' },
    moto: { title: 'Umushoferi wa Moto', desc: 'Gutwara imiti n\'abaganga mu buryo bwihuse.', icon: 'moto', color: '#f59e0b' },
  }

  const myRole = roleData[role] || roleData.mother

  return (
    <>
      {/* Profile Header */}
      <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: myRole.color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <Ico name={myRole.icon} size={40} />
        </div>
        <h2 style={{ marginBottom: 4 }}>{name}</h2>
        <span className="pill" style={{ background: myRole.color, color: 'white', display: 'inline-block', padding: '4px 12px', borderRadius: 16, fontSize: 12, fontWeight: 'bold' }}>
          {myRole.title}
        </span>
        <p className="mu" style={{ marginTop: 12 }}>{myRole.desc}</p>
        <p className="mu" style={{ fontSize: 12, opacity: 0.7 }}>{user.email} · {district}</p>
      </div>

      {/* Admin Panel Access (Only shows for you) */}
      {user.email === ADMIN_EMAIL && (
        <div className="card" style={{ border: '2px solid var(--accent)', background: 'var(--surface2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Ico name="user" size={24} style={{ color: 'var(--accent)' }} />
            <h3 style={{ margin: 0, color: 'var(--accent)' }}>Admin Access</h3>
          </div>
          <p className="mu" style={{ fontSize: 13 }}>Gucunga abaganga, abaforomo n'abajyanama b'ubuzima.</p>
          <button className="btn" onClick={() => go('admin')} style={{ marginTop: 8 }}>
            Fungura Admin Dashboard
          </button>
        </div>
      )}

      {/* Role-Specific Actions */}
      <div className="card">
        <h3>Ibikorwa Byawe (Actions)</h3>
        
        {(role === 'mother' || role === 'girl') && (
          <>
            <div className="row" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <span>Kurikirana imihango</span> <Ico name="barbie" size={20} />
            </div>
            <div className="row" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <span>Kwandika umuvuduko w'amaraso</span> <Ico name="health" size={20} />
            </div>
          </>
        )}

        {role === 'husband' && (
          <div className="row" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
            <span>Kwiga uko wafasha umugore utwite</span> <Ico name="book" size={20} />
          </div>
        )}

        {(role === 'nurse' || role === 'midwife') && (
          <>
            <div className="row" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <span>Reba abarwayi bawe</span> <Ico name="couple" size={20} />
            </div>
            <div className="row" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <span>Genzura ibipimo byatanzwe</span> <Ico name="health" size={20} />
            </div>
          </>
        )}

        {role === 'moto' && (
          <>
            <div className="row" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <span>Ibikorwa bitegereje (0)</span> <Ico name="moto" size={20} />
            </div>
          </>
        )}
      </div>

      <button 
        className="btn" 
        style={{ background: 'var(--surface2)', color: 'red', border: '1px solid var(--border)', marginTop: 16 }} 
        onClick={() => supabase.auth.signOut()}
      >
        Sohoka (Sign Out)
      </button>
    </>
  )
}